using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace PersonalSite.Pages.Articles;

public partial class TableOfContents : IAsyncDisposable
{
    [Parameter] public string Title { get; set; } = "On this page";
    [Parameter] public string? DynamicContentSelector { get; set; }
    [Parameter] public int MinimumSections { get; set; } = 1;

    private ElementReference panel;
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
        navigation = await module.InvokeAsync<IJSObjectReference?>("init", panel, DynamicContentSelector, MinimumSections);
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
