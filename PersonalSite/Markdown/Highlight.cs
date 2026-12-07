using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.JSInterop;

using Microsoft.JSInterop;

namespace PersonalSite.Markdown;

public sealed class Highlight(IJSRuntime jsRuntime) : IAsyncDisposable
{
    private IJSObjectReference? module;

    public async Task InitAsync()
    {
        module ??= await jsRuntime.InvokeAsync<IJSObjectReference>(
            "import", "./js/highlight-init.js");

        await module.InvokeVoidAsync("initHighlight");
    }

    public async ValueTask DisposeAsync()
    {
        if (module is not null)
        {
            await module.DisposeAsync();
        }
    }
}