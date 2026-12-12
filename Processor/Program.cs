using System.Threading.Channels;

var root = Directory.Exists("content") ? Directory.GetCurrentDirectory() : Path.GetFullPath("..");
var content = Path.Combine(root, "content");
if (args.Contains("--skill-coverage"))
{
    SkillCoverage.Print(Path.Combine(content, "pages", "resume.json"));
    return;
}

var processor = new ContentProcessor(content, Path.Combine(root, "PersonalSite", "wwwroot"));

if (!args.Contains("--watch"))
{
    processor.Refresh();
    return;
}

using var cancellation = new CancellationTokenSource();
var token = cancellation.Token;
var changes = Channel.CreateUnbounded<string?>(new() { SingleReader = true });
using var watcher = new FileSystemWatcher(content)
{
    IncludeSubdirectories = true,
    NotifyFilter = NotifyFilters.FileName | NotifyFilters.DirectoryName |
                   NotifyFilters.LastWrite | NotifyFilters.Size
};

void Queue(string path)
{
    if (processor.IsRelevant(path)) changes.Writer.TryWrite(path);
}

watcher.Created += (_, e) => Queue(e.FullPath);
watcher.Changed += (_, e) =>
{
    // Some platforms also report a directory modification for every file save.
    if (!Directory.Exists(e.FullPath)) Queue(e.FullPath);
};
watcher.Deleted += (_, e) => Queue(e.FullPath);
watcher.Renamed += (_, e) =>
{
    Queue(e.OldFullPath);
    Queue(e.FullPath);
};
watcher.Error += (_, e) =>
{
    Console.Error.WriteLine($"Watcher error: {e.GetException().Message}");
    changes.Writer.TryWrite(null); // Events may have been lost. Reconcile from disk.
};
Console.CancelKeyPress += (_, e) =>
{
    e.Cancel = true;
    cancellation.Cancel();
};

watcher.EnableRaisingEvents = true;
Console.WriteLine($"Watching {content}. Press Ctrl+C to stop.");
// FSEvents can be delayed or dropped on macOS. Check inexpensive file stamps
// alongside native events; the latter also catch saves preserving timestamps.
var poll = OperatingSystem.IsMacOS() || Environment.GetEnvironmentVariable("DOTNET_USE_POLLING_FILE_WATCHER") == "1"
    ? PollAsync() : Task.CompletedTask;
changes.Writer.TryWrite(null);
var refresh = false;
try
{
    while (await changes.Reader.WaitToReadAsync(token))
    {
        var paths = new HashSet<string>();
        // Allow a short batch for atomic saves without waiting indefinitely for quiet.
        if (changes.Reader.TryPeek(out var first) && first is not null)
            await Task.Delay(60, token);
        while (changes.Reader.TryRead(out var path))
        {
            if (path is null) refresh = true;
            else paths.Add(path);
        }

        for (var attempt = 0; ; attempt++)
        {
            try
            {
                if (refresh) processor.Refresh();
                else processor.Update(paths);
                refresh = false;
                break;
            }
            catch (IOException) when (attempt < 2)
            {
                // Editors can briefly lock or replace the file during a save.
                await Task.Delay(75, token);
            }
            catch (Exception ex)
            {
                Console.Error.WriteLine($"Content processing failed: {ex.Message}");
                refresh = true;
                break;
            }
        }
    }
}
catch (OperationCanceledException) when (token.IsCancellationRequested)
{
    Console.WriteLine("Stopped watching content.");
}
finally
{
    cancellation.Cancel();
    await poll;
}

async Task PollAsync()
{
    using var timer = new PeriodicTimer(TimeSpan.FromMilliseconds(125));
    Dictionary<string, (DateTime Modified, long Length)>? previous = null;
    try
    {
        do
        {
            try
            {
                var current = processor.Snapshot();
                if (previous is not null)
                {
                    foreach (var (file, stamp) in current)
                        if (!previous.TryGetValue(file, out var old) || old != stamp) Queue(file);
                    foreach (var file in previous.Keys)
                        if (!current.ContainsKey(file)) Queue(file);
                }
                previous = current;
            }
            catch (IOException)
            {
                // A rename during enumeration will be picked up on the next tick.
            }
        } while (await timer.WaitForNextTickAsync(token));
    }
    catch (OperationCanceledException) when (token.IsCancellationRequested) { }
}
