using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace PersonalSite.Pages.Articles;

public partial class TableOfContents : IAsyncDisposable
{
    [Inject] private IJSRuntime JS { get; set; } = null!;

    private IJSObjectReference? module;
    private IJSObjectReference? navigation;
    private bool disposed;

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (!firstRender)
            return;

        // The Markdown headings must be in the DOM before the links are built.
        var imported = await JS.InvokeAsync<IJSObjectReference>("import",
            "./Pages/Articles/TableOfContents.razor.js");

        if (disposed)
        {
            await imported.DisposeAsync();
            return;
        }

        module = imported;
        navigation = await module.InvokeAsync<IJSObjectReference?>("init");
        if (disposed)
            await ReleaseNavigationAsync();
    }

    private async ValueTask ReleaseNavigationAsync()
    {
        if (navigation is null)
            return;

        var current = navigation;
        navigation = null;
        await current.InvokeVoidAsync("dispose");
        await current.DisposeAsync();
    }

    public async ValueTask DisposeAsync()
    {
        disposed = true;
        await ReleaseNavigationAsync();
        if (module is not null)
            await module.DisposeAsync();
    }
}
