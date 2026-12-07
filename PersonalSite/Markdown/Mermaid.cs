using Microsoft.JSInterop;

namespace PersonalSite.Markdown;

public sealed class Mermaid(IJSRuntime jsRuntime) : IAsyncDisposable
{
    private IJSObjectReference? module;

    public async Task InitAsync()
    {
        module ??= await jsRuntime.InvokeAsync<IJSObjectReference>(
            "import", "./js/mermaid-init.js");

        await module.InvokeVoidAsync("init");
    }

    public async ValueTask DisposeAsync()
    {
        if (module is not null)
        {
            await module.DisposeAsync();
        }
    }
}