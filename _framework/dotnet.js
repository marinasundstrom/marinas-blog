//! Licensed to the .NET Foundation under one or more agreements.
//! The .NET Foundation licenses this file to you under the MIT license.

const e=()=>(async()=>{try{return new WebAssembly.Module(Uint8Array.from(atob("AGFzbQEAAAABBAFgAAADAgEAChABDgACaR9AAQMAAAsACxoL"),e=>e.codePointAt(0))),!0}catch(e){return!1}})(),o=async()=>WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,15,1,13,0,65,1,253,15,65,2,253,15,253,128,2,11])),t=async()=>WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11])),n=Symbol.for("wasm promise_control");function r(e,o){let t=null;const r=new Promise(function(n,r){t={isDone:!1,promise:null,resolve:o=>{t.isDone||(t.isDone=!0,n(o),e&&e())},reject:e=>{t.isDone||(t.isDone=!0,r(e),o&&o())}}});t.promise=r;const s=r;return s[n]=t,{promise:s,promise_control:t}}function s(e){return e[n]}function i(e){e&&function(e){return void 0!==e[n]}(e)||We(!1,"Promise is not controllable")}const a="__mono_message__",l=["debug","log","trace","warn","info","error"],c="MONO_WASM: ";let d,u,f,m,g,p;function h(e){m=e}function b(e){if(ke.diagnosticTracing){const o="function"==typeof e?e():e;console.debug(c+o)}}function w(e,...o){console.info(c+e,...o)}function y(e,...o){console.info(e,...o)}function v(e,...o){console.warn(c+e,...o)}function _(e,...o){if(o&&o.length>0&&o[0]&&"object"==typeof o[0]){if(o[0].silent)return;if(o[0].toString)return void console.error(c+e,o[0].toString())}console.error(c+e,...o)}function A(e,o,t){return function(...n){try{let r=n[0];if(void 0===r)r="undefined";else if(null===r)r="null";else if("function"==typeof r)r=r.toString();else if("string"!=typeof r)try{r=JSON.stringify(r)}catch(e){r=r.toString()}o(t?JSON.stringify({method:e,payload:r,arguments:n.slice(1)}):[e+r,...n.slice(1)])}catch(e){f.error(`proxyConsole failed: ${e}`)}}}function x(e,o,t){u=o,m=e,f={...o};const n=`${t}/console`.replace("https://","wss://").replace("http://","ws://");d=new WebSocket(n),d.addEventListener("error",R),d.addEventListener("close",j),function(){for(const e of l)u[e]=A(`console.${e}`,E,!0)}()}function T(e){let o=30;const t=()=>{d?0==d.bufferedAmount||0==o?(e&&y(e),function(){for(const e of l)u[e]=A(`console.${e}`,f.log,!1)}(),d.removeEventListener("error",R),d.removeEventListener("close",j),d.close(1e3,e),d=void 0):(o--,globalThis.setTimeout(t,100)):e&&f&&f.log(e)};t()}function E(e){d&&d.readyState===WebSocket.OPEN?d.send(e):f.log(e)}function R(e){f.error(`[${m}] proxy console websocket error: ${e}`,e)}function j(e){f.debug(`[${m}] proxy console websocket closed: ${e}`,e)}function D(){ke.preferredIcuAsset=C(ke.config);let e="invariant"==ke.config.globalizationMode;if(!e)if(ke.preferredIcuAsset)ke.diagnosticTracing&&b("ICU data archive(s) available, disabling invariant mode");else{if("custom"===ke.config.globalizationMode||"all"===ke.config.globalizationMode||"sharded"===ke.config.globalizationMode){const e="invariant globalization mode is inactive and no ICU data archives are available";throw _(`ERROR: ${e}`),new Error(e)}ke.diagnosticTracing&&b("ICU data archive(s) not available, using invariant globalization mode"),e=!0,ke.preferredIcuAsset=null}const o="DOTNET_SYSTEM_GLOBALIZATION_INVARIANT",t=ke.config.environmentVariables;if(void 0===t[o]&&e&&(t[o]="1"),void 0===t.TZ)try{const e=Intl.DateTimeFormat().resolvedOptions().timeZone||null;e&&(t.TZ=e)}catch(e){w("failed to detect timezone, will fallback to UTC")}}function C(e){var o;if((null===(o=e.resources)||void 0===o?void 0:o.icu)&&"invariant"!=e.globalizationMode){const o=e.applicationCulture||(Me?globalThis.navigator&&globalThis.navigator.languages&&globalThis.navigator.languages[0]:Intl.DateTimeFormat().resolvedOptions().locale);e.applicationCulture||(e.applicationCulture=o);const t=e.resources.icu;let n=null;if("custom"===e.globalizationMode){if(t.length>=1)return t[0].name}else o&&"all"!==e.globalizationMode?"sharded"===e.globalizationMode&&(n=function(e){const o=e.split("-")[0];return"en"===o||["fr","fr-FR","it","it-IT","de","de-DE","es","es-ES"].includes(e)?"icudt_EFIGS.dat":["zh","ko","ja"].includes(o)?"icudt_CJK.dat":"icudt_no_CJK.dat"}(o)):n="icudt.dat";if(n)for(let e=0;e<t.length;e++){const o=t[e];if(o.virtualPath===n)return o.name}}return e.globalizationMode="invariant",null}(new Date).valueOf();const M=class{constructor(e){this.url=e}toString(){return this.url}};async function S(e){if(Se&&"function"!=typeof globalThis.atob){const e="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";globalThis.atob=o=>{const t=String(o).replace(/=+$/,"");let n="";for(let o=0,r=0,s=0;s<t.length;s++){const i=e.indexOf(t.charAt(s));-1!==i&&(r=o%4?64*r+i:i,o++%4&&(n+=String.fromCharCode(255&r>>(-2*o&6))))}return n}}if(Re){const e=await import(/*! webpackIgnore: true */"process"),o=14;if(e.versions.node.split(".")[0]<o)throw new Error(`NodeJS at '${e.execPath}' has too low version '${e.versions.node}', please use at least ${o}.`)}const o=/*! webpackIgnore: true */import.meta.url,t=o.indexOf("?");var n;if(t>0&&(ke.modulesUniqueQuery=o.substring(t)),ke.scriptUrl=o.replace(/\\/g,"/").replace(/[?#].*/,""),ke.scriptDirectory=(n=ke.scriptUrl).slice(0,n.lastIndexOf("/"))+"/",ke.locateFile=e=>"URL"in globalThis&&globalThis.URL!==M?new URL(e,ke.scriptDirectory).toString():I(e)?e:ke.scriptDirectory+e,ke.fetch_like=U,ke.out=console.log,ke.err=console.error,ke.onDownloadResourceProgress=e.onDownloadResourceProgress,Me&&globalThis.navigator){const e=globalThis.navigator,o=e.userAgentData&&e.userAgentData.brands;o&&o.length>0?ke.isChromium=o.some(e=>"Google Chrome"===e.brand||"Microsoft Edge"===e.brand||"Chromium"===e.brand):e.userAgent&&(ke.isChromium=e.userAgent.includes("Chrome"),ke.isFirefox=e.userAgent.includes("Firefox"))}void 0===globalThis.URL&&(globalThis.URL=M)}async function U(e,o){try{const t="function"==typeof globalThis.fetch;if(Re){const n=e.startsWith("file://");if(!n&&t)return globalThis.fetch(e,o||{credentials:"same-origin"});g||(p=await import(/*! webpackIgnore: true */"url"),g=await import(/*! webpackIgnore: true */"fs")),n&&(e=p.fileURLToPath(e));const r=await g.promises.readFile(e);return{ok:!0,headers:{length:0,get:()=>null},url:e,arrayBuffer:()=>r,json:()=>JSON.parse(r),text:()=>{throw new Error("NotImplementedException")}}}if(t)return globalThis.fetch(e,o||{credentials:"same-origin"});if("function"==typeof read)return{ok:!0,url:e,headers:{length:0,get:()=>null},arrayBuffer:()=>new Uint8Array(read(e,"binary")),json:()=>JSON.parse(read(e,"utf8")),text:()=>read(e,"utf8")}}catch(o){return{ok:!1,url:e,status:500,headers:{length:0,get:()=>null},statusText:"ERR28: "+o,arrayBuffer:()=>{throw o},json:()=>{throw o},text:()=>{throw o}}}throw new Error("No fetch implementation available")}const P=/^[a-zA-Z][a-zA-Z\d+\-.]*?:\/\//,k=/[a-zA-Z]:[\\/]/;function I(e){return Re||Se?e.startsWith("/")||e.startsWith("\\")||-1!==e.indexOf("///")||k.test(e):P.test(e)}let O,$=0;const L=[],N=[],z=new Map,F={"js-module-runtime":!0,"js-module-dotnet":!0,"js-module-native":!0,"js-module-diagnostics":!0},W={...F,"js-module-library-initializer":!0},V={...F,dotnetwasm:!0,heap:!0,manifest:!0},B={...W,manifest:!0},J={...W,dotnetwasm:!0},H={dotnetwasm:!0,symbols:!0},Q={...W,dotnetwasm:!0,symbols:!0},q={symbols:!0};function G(e){return!("icu"==e.behavior&&e.name!=ke.preferredIcuAsset)}function Z(e,o,t){null!=o||(o=[]),We(1==o.length,`Expect to have one ${t} asset in resources`);const n=o[0];return n.behavior=t,K(n),e.push(n),n}function K(e){V[e.behavior]&&z.set(e.behavior,e)}function X(e){We(V[e],`Unknown single asset behavior ${e}`);const o=z.get(e);if(o&&!o.resolvedUrl)if(o.resolvedUrl=ke.locateFile(o.name),F[o.behavior]){const e=me(o);e?("string"!=typeof e&&We(!1,"loadBootResource response for 'dotnetjs' type should be a URL string"),o.resolvedUrl=e):o.resolvedUrl=le(o.resolvedUrl,o.behavior)}else if("dotnetwasm"!==o.behavior)throw new Error(`Unknown single asset behavior ${e}`);return o}function Y(e){const o=X(e);return We(o,`Single asset for ${e} not found`),o}let ee=!1;async function oe(){if(!ee){ee=!0,ke.diagnosticTracing&&b("mono_download_assets");try{const e=[],o=[],t=(e,o)=>{!Q[e.behavior]&&G(e)&&ke.expected_instantiated_assets_count++,!J[e.behavior]&&G(e)&&(ke.expected_downloaded_assets_count++,o.push(se(e)))};for(const o of L)t(o,e);for(const e of N)t(e,o);ke.allDownloadsQueued.promise_control.resolve(),Promise.all([...e,...o]).then(()=>{ke.allDownloadsFinished.promise_control.resolve()}).catch(e=>{throw ke.err("Error in mono_download_assets: "+e),Xe(1,e),e}),await ke.runtimeModuleLoaded.promise;const n=async e=>{const o=await e;if(H[o.behavior])return"symbols"===o.behavior&&(await Pe.instantiate_symbols_asset(o),ge(o)),void++ke.actual_downloaded_assets_count;if(o.buffer){if(!Q[o.behavior]){o.buffer&&"object"==typeof o.buffer||We(!1,"asset buffer must be array-like or buffer-like or promise of these"),"string"!=typeof o.resolvedUrl&&We(!1,"resolvedUrl must be string");const e=o.resolvedUrl,t=await o.buffer,n=new Uint8Array(t);ge(o),await Pe.beforeOnRuntimeInitialized.promise,await Pe.afterInstantiateWasm.promise,Pe.instantiate_asset(o,e,n)}}else o.isOptional||We(!1,"Expected asset to have the downloaded buffer"),!J[o.behavior]&&G(o)&&ke.expected_downloaded_assets_count--,!Q[o.behavior]&&G(o)&&ke.expected_instantiated_assets_count--},r=[],s=[];for(const o of e)r.push(n(o));for(const e of o)s.push(n(e));Promise.all(r).then(()=>{Ce||Pe.coreAssetsInMemory.promise_control.resolve()}).catch(e=>{throw ke.err("Error in mono_download_assets: "+e),Xe(1,e),e}),Promise.all(s).then(async()=>{Ce||(await Pe.coreAssetsInMemory.promise,Pe.allAssetsInMemory.promise_control.resolve())}).catch(e=>{throw ke.err("Error in mono_download_assets: "+e),Xe(1,e),e})}catch(e){throw ke.err("Error in mono_download_assets: "+e),e}}}let te=!1;function ne(){if(te)return;te=!0;const e=ke.config,o=[];if(e.assets)for(const o of e.assets)"object"!=typeof o&&We(!1,`asset must be object, it was ${typeof o} : ${o}`),"string"!=typeof o.behavior&&We(!1,"asset behavior must be known string"),"string"!=typeof o.name&&We(!1,"asset name must be string"),o.resolvedUrl&&"string"!=typeof o.resolvedUrl&&We(!1,"asset resolvedUrl could be string"),o.hash&&"string"!=typeof o.hash&&We(!1,"asset resolvedUrl could be string"),o.pendingDownload&&"object"!=typeof o.pendingDownload&&We(!1,"asset pendingDownload could be object"),o.isCore?L.push(o):N.push(o),K(o);else if(e.resources){const t=e.resources;t.wasmNative||We(!1,"resources.wasmNative must be defined"),t.jsModuleNative||We(!1,"resources.jsModuleNative must be defined"),t.jsModuleRuntime||We(!1,"resources.jsModuleRuntime must be defined"),Z(N,t.wasmNative,"dotnetwasm"),Z(o,t.jsModuleNative,"js-module-native"),Z(o,t.jsModuleRuntime,"js-module-runtime"),t.jsModuleDiagnostics&&Z(o,t.jsModuleDiagnostics,"js-module-diagnostics");const n=(e,o,t)=>{const n=e;n.behavior=o,t?(n.isCore=!0,L.push(n)):N.push(n)};if(t.coreAssembly)for(let e=0;e<t.coreAssembly.length;e++)n(t.coreAssembly[e],"assembly",!0);if(t.assembly)for(let e=0;e<t.assembly.length;e++)n(t.assembly[e],"assembly",!t.coreAssembly);if(0!=e.debugLevel&&ke.isDebuggingSupported()){if(t.corePdb)for(let e=0;e<t.corePdb.length;e++)n(t.corePdb[e],"pdb",!0);if(t.pdb)for(let e=0;e<t.pdb.length;e++)n(t.pdb[e],"pdb",!t.corePdb)}if(e.loadAllSatelliteResources&&t.satelliteResources)for(const e in t.satelliteResources)for(let o=0;o<t.satelliteResources[e].length;o++){const r=t.satelliteResources[e][o];r.culture=e,n(r,"resource",!t.coreAssembly)}if(t.coreVfs)for(let e=0;e<t.coreVfs.length;e++)n(t.coreVfs[e],"vfs",!0);if(t.vfs)for(let e=0;e<t.vfs.length;e++)n(t.vfs[e],"vfs",!t.coreVfs);const r=C(e);if(r&&t.icu)for(let e=0;e<t.icu.length;e++){const o=t.icu[e];o.name===r&&n(o,"icu",!1)}if(t.wasmSymbols)for(let e=0;e<t.wasmSymbols.length;e++)n(t.wasmSymbols[e],"symbols",!1)}if(e.appsettings)for(let o=0;o<e.appsettings.length;o++){const t=e.appsettings[o],n=pe(t);"appsettings.json"!==n&&n!==`appsettings.${e.applicationEnvironment}.json`||N.push({name:t,behavior:"vfs",cache:"no-cache",useCredentials:!0})}e.assets=[...L,...N,...o]}async function re(e){const o=await se(e);return await o.pendingDownloadInternal.response,o.buffer}async function se(e){try{return await ie(e)}catch(o){if(!ke.enableDownloadRetry)throw o;if(Se||Re)throw o;if(e.pendingDownload&&e.pendingDownloadInternal==e.pendingDownload)throw o;if(e.resolvedUrl&&-1!=e.resolvedUrl.indexOf("file://"))throw o;const t="force-cache"===e.cache;if(o&&404==o.status&&!t)throw o;t&&(e.cache="reload"),e.pendingDownloadInternal=void 0,await ke.allDownloadsQueued.promise;try{return ke.diagnosticTracing&&b(`Retrying download '${e.name}'`),await ie(e)}catch(o){if(t&&o instanceof Error&&"status"in o&&404===o.status)throw o;return e.pendingDownloadInternal=void 0,await new Promise(e=>globalThis.setTimeout(e,100)),ke.diagnosticTracing&&b(`Retrying download (2) '${e.name}' after delay`),await ie(e)}}}async function ie(e){for(;O;)await O.promise;try{++$,$==ke.maxParallelDownloads&&(ke.diagnosticTracing&&b("Throttling further parallel downloads"),O=r());const o=await async function(e){if(e.pendingDownload&&(e.pendingDownloadInternal=e.pendingDownload),e.pendingDownloadInternal&&e.pendingDownloadInternal.response)return e.pendingDownloadInternal.response;if(e.buffer){const o=await e.buffer;return e.resolvedUrl||(e.resolvedUrl="undefined://"+e.name),e.pendingDownloadInternal={url:e.resolvedUrl,name:e.name,response:Promise.resolve({ok:!0,arrayBuffer:()=>o,json:()=>JSON.parse(new TextDecoder("utf-8").decode(o)),text:()=>new TextDecoder("utf-8").decode(o),headers:{get:()=>{}}})},e.pendingDownloadInternal.response}const o=e.loadRemote&&ke.config.remoteSources?ke.config.remoteSources:[""];let t;for(let n of o){n=n.trim(),"./"===n&&(n="");const o=ae(e,n);e.name===o?ke.diagnosticTracing&&b(`Attempting to download '${o}'`):ke.diagnosticTracing&&b(`Attempting to download '${o}' for ${e.name}`);try{e.resolvedUrl=o;const n=ue(e);if(e.pendingDownloadInternal=n,t=await n.response,!t||!t.ok)continue;return t}catch(e){t||(t={ok:!1,url:o,status:0,statusText:""+e});continue}}const n=e.isOptional||e.name.match(/\.pdb$/)&&ke.config.ignorePdbLoadErrors;if(t||We(!1,`Response undefined ${e.name}`),!n){const o=new Error(`download '${t.url}' for ${e.name} failed ${t.status} ${t.statusText}`);throw o.status=t.status,o}w(`optional download '${t.url}' for ${e.name} failed ${t.status} ${t.statusText}`)}(e);if(!o)return e;const t=("force-cache"===e.cache||"reload"===e.cache)&&"vfs"!==e.behavior&&"symbols"!==e.behavior;if(t&&"0"===o.headers.get("Content-Length"))throw new Error(`Failed to load resource '${e.name}': empty response`);if(H[e.behavior])return e;const n=await o.arrayBuffer();if(t&&0===n.byteLength)throw new Error(`Failed to load resource '${e.name}': empty response`);return e.buffer=n,++ke.actual_downloaded_assets_count,e}finally{if(--$,O&&$==ke.maxParallelDownloads-1){ke.diagnosticTracing&&b("Resuming more parallel downloads");const e=O;O=void 0,e.promise_control.resolve()}}}function ae(e,o){let t;return null==o&&We(!1,`sourcePrefix must be provided for ${e.name}`),e.resolvedUrl?t=e.resolvedUrl:(t=""===o?"assembly"===e.behavior||"pdb"===e.behavior?e.name:"resource"===e.behavior&&e.culture&&""!==e.culture?`${e.culture}/${e.name}`:e.name:o+e.name,t=le(ke.locateFile(t),e.behavior)),t&&"string"==typeof t||We(!1,"attemptUrl need to be path or url string"),t}function le(e,o){return ke.modulesUniqueQuery&&B[o]&&(e+=ke.modulesUniqueQuery),e}const ce=new Set,de=new Set;function ue(e){try{e.resolvedUrl||We(!1,"Request's resolvedUrl must be set");const o=function(e){let o=e.resolvedUrl;if(ke.loadBootResource){const t=me(e);if(t instanceof Promise)return t;"string"==typeof t&&(o=t)}const t={};return e.cache?t.cache=e.cache:ke.config.disableNoCacheFetch||(t.cache="no-cache"),e.useCredentials?t.credentials="include":!ke.config.disableIntegrityCheck&&e.hash&&(t.integrity=e.hash),ke.fetch_like(o,t)}(e),t={name:e.name,url:e.resolvedUrl,response:o};return de.add(e.name),t.response=t.response.then(o=>{var t;return ce.has(e.name)||("assembly"==e.behavior&&ke.loadedAssemblies.push(e.name),null===(t=ke.onDownloadResourceProgress)||void 0===t||t.call(ke,ce.size+1,de.size),ce.add(e.name)),o}),t}catch(o){const t={ok:!1,url:e.resolvedUrl,status:500,statusText:"ERR29: "+o,arrayBuffer:()=>{throw o},json:()=>{throw o}};return{name:e.name,url:e.resolvedUrl,response:Promise.resolve(t)}}}const fe={resource:"assembly",assembly:"assembly",pdb:"pdb",icu:"globalization",vfs:"configuration",manifest:"manifest",dotnetwasm:"dotnetwasm","js-module-dotnet":"dotnetjs","js-module-native":"dotnetjs","js-module-runtime":"dotnetjs"};function me(e){var o;if(ke.loadBootResource){const t=null!==(o=e.hash)&&void 0!==o?o:"",n=e.resolvedUrl,r=fe[e.behavior];if(r){const o=ke.loadBootResource(r,e.name,n,t,e.behavior);return"string"==typeof o?function(e){return"string"!=typeof e&&We(!1,"url must be a string"),!I(e)&&0!==e.indexOf("./")&&0!==e.indexOf("../")&&globalThis.URL&&globalThis.document&&globalThis.document.baseURI&&(e=new URL(e,globalThis.document.baseURI).toString()),e}(o):o}}}function ge(e){e.pendingDownloadInternal=null,e.pendingDownload=null,e.buffer=null,e.moduleExports=null}function pe(e){let o=e.lastIndexOf("/");return o>=0&&o++,e.substring(o)}async function he(e){e&&await Promise.all((null!=e?e:[]).map(e=>async function(e){try{const o=e.name;if(!e.moduleExports){const t=le(ke.locateFile(o),"js-module-library-initializer");ke.diagnosticTracing&&b(`Attempting to import '${t}' for ${e}`),e.moduleExports=await import(/*! webpackIgnore: true */t)}ke.libraryInitializers.push({scriptName:o,exports:e.moduleExports})}catch(o){v(`Failed to import library initializer '${e}': ${o}`)}}(e)))}async function be(e,o){if(!ke.libraryInitializers)return;const t=[];for(let n=0;n<ke.libraryInitializers.length;n++){const r=ke.libraryInitializers[n];r.exports[e]&&t.push(we(r.scriptName,e,()=>r.exports[e](...o)))}await Promise.all(t)}async function we(e,o,t){try{await t()}catch(t){throw v(`Failed to invoke '${o}' on library initializer '${e}': ${t}`),Xe(1,t),t}}function ye(e,o){if(e===o)return e;const t={...o};return void 0!==t.assets&&t.assets!==e.assets&&(t.assets=[...e.assets||[],...t.assets||[]]),void 0!==t.resources&&(t.resources=_e(e.resources||{assembly:[],jsModuleNative:[],jsModuleRuntime:[],wasmNative:[]},t.resources)),void 0!==t.environmentVariables&&(t.environmentVariables={...e.environmentVariables||{},...t.environmentVariables||{}}),void 0!==t.runtimeOptions&&t.runtimeOptions!==e.runtimeOptions&&(t.runtimeOptions=[...e.runtimeOptions||[],...t.runtimeOptions||[]]),Object.assign(e,t)}function ve(e,o){if(e===o)return e;const t={...o};return t.config&&(e.config||(e.config={}),t.config=ye(e.config,t.config)),Object.assign(e,t)}function _e(e,o){if(e===o)return e;const t={...o};return void 0!==t.coreAssembly&&(t.coreAssembly=[...e.coreAssembly||[],...t.coreAssembly||[]]),void 0!==t.assembly&&(t.assembly=[...e.assembly||[],...t.assembly||[]]),void 0!==t.lazyAssembly&&(t.lazyAssembly=[...e.lazyAssembly||[],...t.lazyAssembly||[]]),void 0!==t.corePdb&&(t.corePdb=[...e.corePdb||[],...t.corePdb||[]]),void 0!==t.pdb&&(t.pdb=[...e.pdb||[],...t.pdb||[]]),void 0!==t.jsModuleNative&&(t.jsModuleNative=[...e.jsModuleNative||[],...t.jsModuleNative||[]]),void 0!==t.jsModuleDiagnostics&&(t.jsModuleDiagnostics=[...e.jsModuleDiagnostics||[],...t.jsModuleDiagnostics||[]]),void 0!==t.jsModuleRuntime&&(t.jsModuleRuntime=[...e.jsModuleRuntime||[],...t.jsModuleRuntime||[]]),void 0!==t.wasmSymbols&&(t.wasmSymbols=[...e.wasmSymbols||[],...t.wasmSymbols||[]]),void 0!==t.wasmNative&&(t.wasmNative=[...e.wasmNative||[],...t.wasmNative||[]]),void 0!==t.icu&&(t.icu=[...e.icu||[],...t.icu||[]]),void 0!==t.satelliteResources&&(t.satelliteResources=function(e,o){if(e===o)return e;for(const t in o)e[t]=[...e[t]||[],...o[t]||[]];return e}(e.satelliteResources||{},t.satelliteResources||{})),void 0!==t.modulesAfterConfigLoaded&&(t.modulesAfterConfigLoaded=[...e.modulesAfterConfigLoaded||[],...t.modulesAfterConfigLoaded||[]]),void 0!==t.modulesAfterRuntimeReady&&(t.modulesAfterRuntimeReady=[...e.modulesAfterRuntimeReady||[],...t.modulesAfterRuntimeReady||[]]),void 0!==t.extensions&&(t.extensions={...e.extensions||{},...t.extensions||{}}),void 0!==t.vfs&&(t.vfs=[...e.vfs||[],...t.vfs||[]]),Object.assign(e,t)}function Ae(){const e=ke.config;if(e.environmentVariables=e.environmentVariables||{},e.runtimeOptions=e.runtimeOptions||[],e.resources=e.resources||{assembly:[],jsModuleNative:[],jsModuleRuntime:[],wasmNative:[],vfs:[],satelliteResources:{}},e.assets){ke.diagnosticTracing&&b("config.assets is deprecated, use config.resources instead");for(const o of e.assets){const t={};switch(o.behavior){case"assembly":t.assembly=[o];break;case"pdb":t.pdb=[o];break;case"resource":t.satelliteResources={},t.satelliteResources[o.culture]=[o];break;case"icu":t.icu=[o];break;case"symbols":t.wasmSymbols=[o];break;case"vfs":t.vfs=[o];break;case"dotnetwasm":t.wasmNative=[o];break;case"js-module-runtime":t.jsModuleRuntime=[o];break;case"js-module-native":t.jsModuleNative=[o];break;case"js-module-diagnostics":t.jsModuleDiagnostics=[o];break;case"js-module-dotnet":break;default:throw new Error(`Unexpected behavior ${o.behavior} of asset ${o.name}`)}_e(e.resources,t)}}e.debugLevel,void 0===e.virtualWorkingDirectory&&(e.virtualWorkingDirectory=Ue),e.applicationEnvironment||(e.applicationEnvironment="Production"),e.applicationCulture&&(e.environmentVariables.LANG=`${e.applicationCulture}.UTF-8`),Pe.diagnosticTracing=ke.diagnosticTracing=!!e.diagnosticTracing,Pe.waitForDebugger=e.waitForDebugger,ke.maxParallelDownloads=e.maxParallelDownloads||ke.maxParallelDownloads,ke.enableDownloadRetry=void 0!==e.enableDownloadRetry?e.enableDownloadRetry:ke.enableDownloadRetry}let xe=!1;async function Te(e){var o;if(xe)await ke.afterConfigLoaded.promise;else try{if(xe=!0,Ae(),await he(null===(o=ke.config.resources)||void 0===o?void 0:o.modulesAfterConfigLoaded),await be("onRuntimeConfigLoaded",[ke.config]),e.onConfigLoaded)try{await e.onConfigLoaded(ke.config,Oe),Ae()}catch(e){throw _("onConfigLoaded() failed",e),e}Ae(),ke.afterConfigLoaded.promise_control.resolve(ke.config)}catch(o){const t=`Failed to initialize config ${o} ${null==o?void 0:o.stack}`;throw ke.config=e.config=Object.assign(ke.config,{message:t,error:o,isError:!0}),Xe(1,new Error(t)),o}}function Ee(){return!!globalThis.navigator&&(ke.isChromium||ke.isFirefox)}"function"==typeof importScripts&&(globalThis.dotnetSidecar=!0);const Re="object"==typeof process&&"object"==typeof process.versions&&"string"==typeof process.versions.node,je="function"==typeof importScripts,De=je&&"undefined"!=typeof dotnetSidecar,Ce=je&&!De,Me="object"==typeof window||je&&!Re,Se=!Me&&!Re,Ue="/";let Pe={},ke={},Ie={},Oe={},$e={},Le=!1;const Ne={},ze={config:Ne},Fe={mono:{},binding:{},internal:$e,module:ze,loaderHelpers:ke,runtimeHelpers:Pe,diagnosticHelpers:Ie,api:Oe};function We(e,o){if(e)return;const t="Assert failed: "+("function"==typeof o?o():o),n=new Error(t);_(t,n),Pe.nativeAbort(n)}function Ve(){return void 0!==ke.exitCode}function Be(){return Pe.runtimeReady&&!Ve()}function Je(){Ve()&&We(!1,`.NET runtime already exited with ${ke.exitCode} ${ke.exitReason}. You can use dotnet.runMain() which doesn't exit the runtime.`),Pe.runtimeReady||We(!1,".NET runtime didn't start yet. Please call dotnet.create() first.")}function He(){Me&&(globalThis.addEventListener("unhandledrejection",eo),globalThis.addEventListener("error",oo))}let Qe,qe;function Ge(){Qe=ze.onAbort,qe=ze.onExit,ze.onAbort=Ke,ze.onExit=Ze}function Ze(e){qe&&qe(e),Xe(e,ke.exitReason)}function Ke(e){Qe&&Qe(e||ke.exitReason),Xe(1,e||ke.exitReason)}function Xe(e,o){var t;const n=o&&"object"==typeof o;e=n&&"number"==typeof o.status?o.status:void 0===e?-1:e;const r=n&&"string"==typeof o.message?o.message:""+o;(o=n?o:Pe.ExitStatus?function(e,o){const t=new Pe.ExitStatus(e);return t.message=o,t.toString=()=>o,t}(e,r):new Error("Exit with code "+e+" "+r)).status=e,o.message||(o.message=r);const s=""+(o.stack||(new Error).stack);try{Object.defineProperty(o,"stack",{get:()=>s})}catch(e){}const i=!!o.silent;if(o.silent=!0,Ve())ke.diagnosticTracing&&b("mono_exit called after exit");else{try{ze.onAbort==Ke&&(ze.onAbort=Qe),ze.onExit==Ze&&(ze.onExit=qe),Me&&(globalThis.removeEventListener("unhandledrejection",eo),globalThis.removeEventListener("error",oo)),Pe.runtimeReady?(Pe.jiterpreter_dump_stats&&Pe.jiterpreter_dump_stats(!1),0===e&&(null===(t=ke.config)||void 0===t?void 0:t.interopCleanupOnExit)&&Pe.forceDisposeProxies(!0,!0)):(ke.diagnosticTracing&&b(`abort_startup, reason: ${o}`),function(e){ke.allDownloadsQueued.promise_control.reject(e),ke.allDownloadsFinished.promise_control.reject(e),ke.afterConfigLoaded.promise_control.reject(e),ke.wasmCompilePromise.promise_control.reject(e),ke.runtimeModuleLoaded.promise_control.reject(e),Pe.dotnetReady&&(Pe.dotnetReady.promise_control.reject(e),Pe.afterInstantiateWasm.promise_control.reject(e),Pe.afterPreRun.promise_control.reject(e),Pe.beforeOnRuntimeInitialized.promise_control.reject(e),Pe.afterOnRuntimeInitialized.promise_control.reject(e),Pe.afterPostRun.promise_control.reject(e))}(o))}catch(e){v("mono_exit A failed",e)}try{i||(function(e,o){if(0!==e&&o){const e=Pe.ExitStatus&&o instanceof Pe.ExitStatus?b:_;"string"==typeof o?e(o):(void 0===o.stack&&(o.stack=(new Error).stack+""),o.message?e(Pe.stringify_as_error_with_stack?Pe.stringify_as_error_with_stack(o.message+"\n"+o.stack):o.message+"\n"+o.stack):e(JSON.stringify(o)))}!Ce&&ke.config&&(ke.config.logExitCode?ke.config.forwardConsole?T("WASM EXIT "+e):y("WASM EXIT "+e):ke.config.forwardConsole&&T())}(e,o),function(e){if(Me&&!Ce&&ke.config&&ke.config.appendElementOnExit&&document){const o=document.createElement("label");o.id="tests_done",0!==e&&(o.style.background="red"),o.innerHTML=""+e,document.body.appendChild(o)}}(e))}catch(e){v("mono_exit B failed",e)}ke.exitCode=e,ke.exitReason||(ke.exitReason=o),!Ce&&Pe.runtimeReady&&ze.runtimeKeepalivePop()}if(ke.config&&ke.config.asyncFlushOnExit&&0===e)throw(async()=>{try{await async function(){if(Re)try{const e=await import(/*! webpackIgnore: true */"process"),o=e=>new Promise((o,t)=>{e.on("error",t),e.end("","utf8",o)}),t=o(e.stderr),n=o(e.stdout);let r;const s=new Promise(e=>{r=setTimeout(()=>e("timeout"),1e3)});await Promise.race([Promise.all([n,t]),s]),clearTimeout(r)}catch(e){_(`flushing std* streams failed: ${e}`)}}()}finally{Ye(e,o)}})(),o;Ye(e,o)}function Ye(e,o){if(Pe.runtimeReady&&Pe.nativeExit)try{Pe.nativeExit(e)}catch(e){!Pe.ExitStatus||e instanceof Pe.ExitStatus||v("set_exit_code_and_quit_now failed: "+e.toString())}if(0!==e||!Me)throw Re?process.exit(e):Pe.quit&&Pe.quit(e,o),o}function eo(e){to(e,e.reason,"rejection")}function oo(e){to(e,e.error,"error")}function to(e,o,t){e.preventDefault();try{o||(o=new Error("Unhandled "+t)),void 0===o.stack&&(o.stack=(new Error).stack),o.stack=o.stack+"",o.silent||(_("Unhandled error:",o),Xe(1,o))}catch(e){}}!function(n){if(Le)throw new Error("Loader module already loaded");Le=!0,Pe=n.runtimeHelpers,ke=n.loaderHelpers,Ie=n.diagnosticHelpers,Oe=n.api,$e=n.internal,Object.assign(Oe,{INTERNAL:$e,invokeLibraryInitializers:be}),Object.assign(n.module,{config:ye(Ne,{environmentVariables:{}})});const a={mono_wasm_bindings_is_ready:!1,config:n.module.config,diagnosticTracing:!1,nativeAbort:e=>{throw e||new Error("abort")},nativeExit:e=>{throw new Error("exit:"+e)}},l={gitHash:"d203efbcc95e6e682202de9bfe890a1bfd20a3f9",config:n.module.config,diagnosticTracing:!1,maxParallelDownloads:16,enableDownloadRetry:!0,_loaded_files:[],loadedFiles:[],loadedAssemblies:[],libraryInitializers:[],workerNextNumber:1,actual_downloaded_assets_count:0,actual_instantiated_assets_count:0,expected_downloaded_assets_count:0,expected_instantiated_assets_count:0,afterConfigLoaded:r(),allDownloadsQueued:r(),allDownloadsFinished:r(),wasmCompilePromise:r(),runtimeModuleLoaded:r(),loadingWorkers:r(),is_exited:Ve,is_runtime_running:Be,assert_runtime_running:Je,mono_exit:Xe,createPromiseController:r,getPromiseController:s,assertIsControllablePromise:i,mono_download_assets:oe,resolve_single_asset_path:Y,setup_proxy_console:x,set_thread_prefix:h,installUnhandledErrorHandler:He,retrieve_asset_download:re,invokeLibraryInitializers:be,isDebuggingSupported:Ee,exceptionsFinal:e,simd:t,relaxedSimd:o};Object.assign(Pe,a),Object.assign(ke,l)}(Fe);let no,ro,so,io=!1,ao=!1;async function lo(e){if(!ao){if(ao=!0,Me&&ke.config.forwardConsole&&void 0!==globalThis.WebSocket&&x("main",globalThis.console,globalThis.location.origin),ze||We(!1,"Null moduleConfig"),ke.config||We(!1,"Null moduleConfig.config"),"function"==typeof e){const o=e(Fe.api);if(o.ready)throw new Error("Module.ready couldn't be redefined.");Object.assign(ze,o),ve(ze,o)}else{if("object"!=typeof e)throw new Error("Can't use moduleFactory callback of createDotnetRuntime function.");ve(ze,e)}await S(ze)}}async function co(e){return await lo(e),ke.config.exitOnUnhandledError&&He(),Ge(),async function(){var e;await Te(ze),ne();const o=uo();(async function(){try{const e=Y("dotnetwasm");await se(e),e&&e.pendingDownloadInternal&&e.pendingDownloadInternal.response||We(!1,"Can't load dotnet.native.wasm");const o=await e.pendingDownloadInternal.response,t=o.headers&&o.headers.get?o.headers.get("Content-Type"):void 0;let n;if("function"==typeof WebAssembly.compileStreaming&&"application/wasm"===t)n=await WebAssembly.compileStreaming(o);else{Me&&"application/wasm"!==t&&v('WebAssembly resource does not have the expected content type "application/wasm", so falling back to slower ArrayBuffer instantiation.');const e=await o.arrayBuffer();ke.diagnosticTracing&&b("instantiate_wasm_module buffered"),n=Se?await Promise.resolve(new WebAssembly.Module(e)):await WebAssembly.compile(e)}e.pendingDownloadInternal=null,e.pendingDownload=null,e.buffer=null,e.moduleExports=null,ke.wasmCompilePromise.promise_control.resolve(n)}catch(e){ke.wasmCompilePromise.promise_control.reject(e)}})(),setTimeout(async()=>{try{D(),await oe()}catch(e){Xe(1,e)}},0);const t=await Promise.all(o);return await fo(t),await Pe.dotnetReady.promise,await he(null===(e=ke.config.resources)||void 0===e?void 0:e.modulesAfterRuntimeReady),await be("onRuntimeReady",[Fe.api]),Oe}()}function uo(){const e=Y("js-module-runtime"),o=Y("js-module-native");if(no&&ro)return[no,ro,so];"object"==typeof e.moduleExports?no=e.moduleExports:(ke.diagnosticTracing&&b(`Attempting to import '${e.resolvedUrl}' for ${e.name}`),no=import(/*! webpackIgnore: true */e.resolvedUrl)),"object"==typeof o.moduleExports?ro=o.moduleExports:(ke.diagnosticTracing&&b(`Attempting to import '${o.resolvedUrl}' for ${o.name}`),ro=import(/*! webpackIgnore: true */o.resolvedUrl));const t=X("js-module-diagnostics");return t&&("object"==typeof t.moduleExports?so=t.moduleExports:(ke.diagnosticTracing&&b(`Attempting to import '${t.resolvedUrl}' for ${t.name}`),so=import(/*! webpackIgnore: true */t.resolvedUrl))),[no,ro,so]}async function fo(e){const{initializeExports:o,initializeReplacements:t,configureRuntimeStartup:n,configureEmscriptenStartup:r,configureWorkerStartup:s,setRuntimeGlobals:i,passEmscriptenInternals:a}=e[0],{default:l}=e[1],c=e[2];i(Fe),o(Fe),c&&c.setRuntimeGlobals(Fe),await n(ze),ke.runtimeModuleLoaded.promise_control.resolve(),l(()=>(Object.assign(ze,{__dotnet_runtime:{initializeReplacements:t,configureEmscriptenStartup:r,configureWorkerStartup:s,passEmscriptenInternals:a}}),ze)).catch(e=>{if(e.message&&e.message.toLowerCase().includes("out of memory"))throw new Error(".NET runtime has failed to start, because too much memory was requested. Please decrease the memory by adjusting EmccMaximumHeapSize.");throw e})}Ce&&async function(){(function(){const e=new MessageChannel,o=e.port1,t=e.port2;o.addEventListener("message",e=>{!function(e){const o=JSON.parse(e.config),t=JSON.parse(e.monoThreadInfo);ze.config=o,ze.wasmModule=e.wasmModule,ze.wasmMemory=e.wasmMemory,ze.handlers=e.handlers,io?ke.diagnosticTracing&&b("mono config already received"):(ye(ke.config,o),Pe.monoThreadInfo=t,Ae(),ke.diagnosticTracing&&b("mono config received"),io=!0,ke.afterConfigLoaded.promise_control.resolve(ke.config),Me&&o.forwardConsole&&void 0!==globalThis.WebSocket&&ke.setup_proxy_console("worker-idle",console,globalThis.location.origin))}(e.data),o.close(),t.close()},{once:!0}),o.start(),self.postMessage({[a]:{monoCmd:"preload",port:t}},[t])})(),await ke.afterConfigLoaded.promise,function(){const e=ke.config;e.assets||We(!1,"config.assets must be defined");for(const o of e.assets)K(o),q[o.behavior]&&N.push(o)}();const e=uo(),o=await Promise.all(e);return globalThis.name="em-pthread",await fo(o),ke.config.exitOnUnhandledError&&He(),Ge(),Me&&ke.config.forwardConsole&&void 0!==globalThis.WebSocket&&x("main",globalThis.console,globalThis.location.origin),await S(ze),await oe(),self.dispatchEvent(new MessageEvent("message",{data:{cmd:1,handlers:ze.handlers,wasmMemory:ze.wasmMemory,wasmModule:ze.wasmModule}})),ze}().catch(e=>Xe(1,e));const mo=new class{withModuleConfig(e){try{return ve(ze,e),this}catch(e){throw Xe(1,e),e}}withInterpreterPgo(e,o){try{return ye(Ne,{interpreterPgo:e,interpreterPgoSaveDelay:o}),Ne.runtimeOptions?Ne.runtimeOptions.push("--interp-pgo-recording"):Ne.runtimeOptions=["--interp-pgo-recording"],this}catch(e){throw Xe(1,e),e}}withConfig(e){try{return ye(Ne,e),this}catch(e){throw Xe(1,e),e}}withConfigSrc(e){return this}withVirtualWorkingDirectory(e){try{return e&&"string"==typeof e||We(!1,"must be directory path"),ye(Ne,{virtualWorkingDirectory:e}),this}catch(e){throw Xe(1,e),e}}withEnvironmentVariable(e,o){try{const t={};return t[e]=o,ye(Ne,{environmentVariables:t}),this}catch(e){throw Xe(1,e),e}}withEnvironmentVariables(e){try{return e&&"object"==typeof e||We(!1,"must be dictionary object"),ye(Ne,{environmentVariables:e}),this}catch(e){throw Xe(1,e),e}}withDiagnosticTracing(e){try{return"boolean"!=typeof e&&We(!1,"must be boolean"),ye(Ne,{diagnosticTracing:e}),this}catch(e){throw Xe(1,e),e}}withDebugging(e){try{return null!=e&&"number"==typeof e||We(!1,"must be number"),ye(Ne,{debugLevel:e}),this}catch(e){throw Xe(1,e),e}}withApplicationArguments(...e){try{return e&&Array.isArray(e)||We(!1,"must be array of strings"),ye(Ne,{applicationArguments:e}),this}catch(e){throw Xe(1,e),e}}withRuntimeOptions(e){try{return e&&Array.isArray(e)||We(!1,"must be array of strings"),Ne.runtimeOptions?Ne.runtimeOptions.push(...e):Ne.runtimeOptions=e,this}catch(e){throw Xe(1,e),e}}withMainAssembly(e){try{return ye(Ne,{mainAssemblyName:e}),this}catch(e){throw Xe(1,e),e}}withApplicationArgumentsFromQuery(){try{if(!globalThis.window)throw new Error("Missing window to the query parameters from");if(void 0===globalThis.URLSearchParams)throw new Error("URLSearchParams is supported");const e=new URLSearchParams(globalThis.window.location.search).getAll("arg");return this.withApplicationArguments(...e)}catch(e){throw Xe(1,e),e}}withApplicationEnvironment(e){try{return ye(Ne,{applicationEnvironment:e}),this}catch(e){throw Xe(1,e),e}}withApplicationCulture(e){try{return ye(Ne,{applicationCulture:e}),this}catch(e){throw Xe(1,e),e}}withResourceLoader(e){try{return ke.loadBootResource=e,this}catch(e){throw Xe(1,e),e}}async download(){try{await async function(){lo(ze),await Te(ze),ne(),D(),oe(),await ke.allDownloadsFinished.promise}()}catch(e){throw Xe(1,e),e}}async create(){try{return this.instance||(this.instance=await async function(){return await co(ze),Fe.api}()),this.instance}catch(e){throw Xe(1,e),e}}run(){return this.runMainAndExit()}async runMainAndExit(){try{return ze.config||We(!1,"Null moduleConfig.config"),this.instance||await this.create(),this.instance.runMainAndExit()}catch(e){throw Xe(1,e),e}}async runMain(){try{return ze.config||We(!1,"Null moduleConfig.config"),this.instance||await this.create(),this.instance.runMain()}catch(e){throw Xe(1,e),e}}},go=Xe,po=co;Se||"function"==typeof globalThis.URL||We(!1,"This browser/engine doesn't support URL API. Please use a modern version."),"function"!=typeof globalThis.BigInt64Array&&We(!1,"This browser/engine doesn't support BigInt64Array API. Please use a modern version. See also https://learn.microsoft.com/aspnet/core/blazor/supported-platforms"),globalThis.performance&&"function"==typeof globalThis.performance.now||We(!1,"This browser/engine doesn't support performance.now. Please use a modern version."),Se||globalThis.crypto&&"object"==typeof globalThis.crypto.subtle||We(!1,"This engine doesn't support crypto.subtle. Please use a modern version."),Se||globalThis.crypto&&"function"==typeof globalThis.crypto.getRandomValues||We(!1,"This engine doesn't support crypto.getRandomValues. Please use a modern version."),Re&&"function"!=typeof process.exit&&We(!1,"This engine doesn't support process.exit. Please use a modern version."),mo.withConfig(/*json-start*/{
  "mainAssemblyName": "PersonalSite",
  "resources": {
    "hash": "sha256-YoWH2HdYApJ4fu2NvE9s/PdzlnZHRjIQdFNBq372DWo=",
    "jsModuleNative": [
      {
        "name": "dotnet.native.mm8jiasz8d.js"
      }
    ],
    "jsModuleRuntime": [
      {
        "name": "dotnet.runtime.er77secmon.js"
      }
    ],
    "wasmNative": [
      {
        "name": "dotnet.native.itupef1xyp.wasm",
        "hash": "sha256-RiKkGJiJ7ToGjcCnPQlFV+6F4C7j/Z6J5iSICLxXiOE=",
        "cache": "force-cache"
      }
    ],
    "icu": [
      {
        "virtualPath": "icudt.dat",
        "name": "icudt.g3en5r9teb.dat",
        "hash": "sha256-5BfhzgOGQRjWj996AOsK8ZD97vgGxXD5Ucoy9h+kBH8=",
        "cache": "force-cache"
      }
    ],
    "coreAssembly": [
      {
        "payloadSize": 2302544,
        "virtualPath": "System.Private.CoreLib.wasm",
        "name": "System.Private.CoreLib.mbk1j5cmt6.wasm",
        "hash": "sha256-IoRw271nSMAWMSpE5oLjiJMWHGhRs/B8hGFcT3ccWuQ=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 47184,
        "virtualPath": "System.Runtime.InteropServices.JavaScript.wasm",
        "name": "System.Runtime.InteropServices.JavaScript.bvsl0is161.wasm",
        "hash": "sha256-mfICq3ADh1j+jaTTy7/dOkHK5oAmvE4BZfnYI1MYRVE=",
        "cache": "force-cache"
      }
    ],
    "assembly": [
      {
        "payloadSize": 484944,
        "virtualPath": "AngleSharp.Css.wasm",
        "name": "AngleSharp.Css.7anz5vge00.wasm",
        "hash": "sha256-YR4ESZEbNF608S5LqHYRoHMtxcddFevL9ZI2zWsC+vY=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 704080,
        "virtualPath": "AngleSharp.wasm",
        "name": "AngleSharp.0vesyn4rdv.wasm",
        "hash": "sha256-PFg2WlHWYVYTC/4HpMIdaUf5fKAZLtFQetnWA52A2Dc=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 17488,
        "virtualPath": "Blazor-Analytics.wasm",
        "name": "Blazor-Analytics.t7fbmpcpt9.wasm",
        "hash": "sha256-NwQw9KDydquLYv64on80IgWlTiiSdVhowk0+t3oRIlY=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 23120,
        "virtualPath": "Blazored.LocalStorage.wasm",
        "name": "Blazored.LocalStorage.offcwqxbbb.wasm",
        "hash": "sha256-3I4ZL2mATB/9RjM7dY4bos5HQAdwn1SoOyjGg4ScQgQ=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 73296,
        "virtualPath": "HtmlSanitizer.wasm",
        "name": "HtmlSanitizer.wjstizb0ky.wasm",
        "hash": "sha256-NFwnSCtQfzKehMBvZajUp+7fiXqkMWa5lA6+vtvq/R8=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 398416,
        "virtualPath": "Humanizer.wasm",
        "name": "Humanizer.qixfxkvdf4.wasm",
        "hash": "sha256-chjp+PIfl111C8gSjqaCy9Ych7F6/18IGiIhlZirIwA=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 332368,
        "virtualPath": "Markdig.wasm",
        "name": "Markdig.iiv4znu7yh.wasm",
        "hash": "sha256-itdWiPhjyaxVbTulCBgR0S+aLH7I+1S+O6f9IV7oa1A=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 16976,
        "virtualPath": "Markdown.wasm",
        "name": "Markdown.llsxnrluy5.wasm",
        "hash": "sha256-CaJCnh2qXAQnIwRchty4UQW1p3YidwoLXRmmV9qZ18M=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 20048,
        "virtualPath": "Microsoft.AspNetCore.Components.Forms.wasm",
        "name": "Microsoft.AspNetCore.Components.Forms.6fhno5bl7x.wasm",
        "hash": "sha256-8vMYQoe0WtkVbPBJGd/7JIZPJ+SDQdRBNdfqALduC2Q=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 90704,
        "virtualPath": "Microsoft.AspNetCore.Components.Web.wasm",
        "name": "Microsoft.AspNetCore.Components.Web.dlleqhyoao.wasm",
        "hash": "sha256-Lz3m3yK/Cj7JxPk5tryoAVRM3+dSM1er4C7BzZGjt2c=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 141392,
        "virtualPath": "Microsoft.AspNetCore.Components.WebAssembly.wasm",
        "name": "Microsoft.AspNetCore.Components.WebAssembly.n1hb5blxb1.wasm",
        "hash": "sha256-9RNxjW13pQ/trkCY/0GynXg/7lBqA7pFRVXrcim9eMs=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 301648,
        "virtualPath": "Microsoft.AspNetCore.Components.wasm",
        "name": "Microsoft.AspNetCore.Components.4roenzxtr6.wasm",
        "hash": "sha256-0KdNw7CghqNBCSGnHtVdI8tJLNZC0INstJ9fSe8Jmhc=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 10832,
        "virtualPath": "Microsoft.AspNetCore.WebUtilities.wasm",
        "name": "Microsoft.AspNetCore.WebUtilities.2h3gobln2d.wasm",
        "hash": "sha256-lqkB0A+R9y59n3N4oD6Ywf4kn4z3c6fIThaf7jhmuaU=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 6224,
        "virtualPath": "Microsoft.Extensions.Configuration.Abstractions.wasm",
        "name": "Microsoft.Extensions.Configuration.Abstractions.z7z8hsnayi.wasm",
        "hash": "sha256-T/VGMuVihpdiiH1aLLFtwsOVfNTjaeA0zbwM/XfL74M=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 12880,
        "virtualPath": "Microsoft.Extensions.Configuration.EnvironmentVariables.wasm",
        "name": "Microsoft.Extensions.Configuration.EnvironmentVariables.vaqacjgd1g.wasm",
        "hash": "sha256-WWSvU1JDlu+bkUC9QASXcgI6FBxn6nqhoi+goYlADAM=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 9808,
        "virtualPath": "Microsoft.Extensions.Configuration.Json.wasm",
        "name": "Microsoft.Extensions.Configuration.Json.q81lkglnox.wasm",
        "hash": "sha256-it2ZhBMdA01nWq87yJoqpIh2zzD4VlW5qVKw+RKqPzw=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 8784,
        "virtualPath": "Microsoft.Extensions.Configuration.wasm",
        "name": "Microsoft.Extensions.Configuration.e6rfa9mvfw.wasm",
        "hash": "sha256-qprAZs11QknnNWs31jrjGmWxdUsXL6dZqWOH/WHzx8s=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 30288,
        "virtualPath": "Microsoft.Extensions.DependencyInjection.Abstractions.wasm",
        "name": "Microsoft.Extensions.DependencyInjection.Abstractions.3yzu7y6xjb.wasm",
        "hash": "sha256-e+AyscckM9IorqRkITewnByXyeXt9na0NPF855mCRJo=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 55376,
        "virtualPath": "Microsoft.Extensions.DependencyInjection.wasm",
        "name": "Microsoft.Extensions.DependencyInjection.3z688wg7ki.wasm",
        "hash": "sha256-seKHGSZYg7rbuxH3lTVhWMxHspKjoLJKX+PgGNv359E=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 8272,
        "virtualPath": "Microsoft.Extensions.Diagnostics.Abstractions.wasm",
        "name": "Microsoft.Extensions.Diagnostics.Abstractions.ynojphq9gf.wasm",
        "hash": "sha256-noDH3V6fbKZJe4jRA+a/Q2r1DsNI+7EidGOBWf+/FBg=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 14928,
        "virtualPath": "Microsoft.Extensions.Diagnostics.wasm",
        "name": "Microsoft.Extensions.Diagnostics.es1aeztafo.wasm",
        "hash": "sha256-jrG0mdpst0h6GpNSYnKL6CGIpoqljOAai75Nx5vueow=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 5200,
        "virtualPath": "Microsoft.Extensions.Hosting.Abstractions.wasm",
        "name": "Microsoft.Extensions.Hosting.Abstractions.f6dwizjluz.wasm",
        "hash": "sha256-tzgcC4bqfOw+S7DO8Ly5eLYIoJyU5XUjA93ddAzZ23A=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 30800,
        "virtualPath": "Microsoft.Extensions.Logging.Abstractions.wasm",
        "name": "Microsoft.Extensions.Logging.Abstractions.73vavdaxiz.wasm",
        "hash": "sha256-HZG4u8updiSiAUdp5s3KejnHfbYwk+w0D2rHER4LJfc=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 17488,
        "virtualPath": "Microsoft.Extensions.Logging.wasm",
        "name": "Microsoft.Extensions.Logging.ksbw1ccply.wasm",
        "hash": "sha256-TKvpCqOYjJqprbYn0eluY84Nj1RMWjYf/0zCA25CcB0=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 27216,
        "virtualPath": "Microsoft.Extensions.Options.wasm",
        "name": "Microsoft.Extensions.Options.p1pt8ri1ah.wasm",
        "hash": "sha256-8yeT6n3gSUjr0pXFsCYxCkzC6NpsYkSIxzpLyYoSMhk=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 16976,
        "virtualPath": "Microsoft.Extensions.Primitives.wasm",
        "name": "Microsoft.Extensions.Primitives.iswyf519b6.wasm",
        "hash": "sha256-gs0gz5VAh5QKDTrOM/EUk8RbqENfBRp7i2TcvXydPnA=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 11856,
        "virtualPath": "Microsoft.JSInterop.WebAssembly.wasm",
        "name": "Microsoft.JSInterop.WebAssembly.kthmj8ue8z.wasm",
        "hash": "sha256-uHbb5b7vnE0GwS6Qws3ipDRp2E0UWNZ9G2JJrz8Au4U=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 47696,
        "virtualPath": "Microsoft.JSInterop.wasm",
        "name": "Microsoft.JSInterop.x07x55u912.wasm",
        "hash": "sha256-L+XFg0Ege3T53gM82kSYWMjBOAcR0kFl7pZPql5Lzfo=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 238160,
        "virtualPath": "PersonalSite.wasm",
        "name": "PersonalSite.ycbta6jaqh.wasm",
        "hash": "sha256-wrBfZ7De3qQaga+3LcjAYUE6mOqPa5oLfK0T15aGFuY=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 8784,
        "virtualPath": "ReadTimeEstimator.wasm",
        "name": "ReadTimeEstimator.87hp9u0hpx.wasm",
        "hash": "sha256-rLso+hf84FXO5LChLYM7MO1puctJ/dOyOXtuU395c/Y=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 5712,
        "virtualPath": "System.Collections.Concurrent.wasm",
        "name": "System.Collections.Concurrent.jrc0z8n95j.wasm",
        "hash": "sha256-YeytcUdsRTz/sQOz4CAHajK9fLaxhENCE2bjbjDt4bY=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 74832,
        "virtualPath": "System.Collections.Immutable.wasm",
        "name": "System.Collections.Immutable.icvc54plqt.wasm",
        "hash": "sha256-TlEa/xQQ/fq3rG3aDgTHrpbD/UPoV7fnb5s60alIcKY=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 7760,
        "virtualPath": "System.Collections.NonGeneric.wasm",
        "name": "System.Collections.NonGeneric.uwx485kyxb.wasm",
        "hash": "sha256-Un8Lllqnvou8PYdiMEVFK/iWbIYottV63IW+VAGfVvA=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 9808,
        "virtualPath": "System.Collections.Specialized.wasm",
        "name": "System.Collections.Specialized.bby6yiw9de.wasm",
        "hash": "sha256-Nx1zo+dYE6oOX5YdfeWqLzZe7Yej0his1uKnK17YYws=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 44624,
        "virtualPath": "System.Collections.wasm",
        "name": "System.Collections.ju4nylczmp.wasm",
        "hash": "sha256-S85ohm7Sodx3Hry5rvbAJbGHxcKgRkKDy5fw/JbitsY=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 5200,
        "virtualPath": "System.ComponentModel.Annotations.wasm",
        "name": "System.ComponentModel.Annotations.tpmx3sqr42.wasm",
        "hash": "sha256-QSQTMT57j9EuNhZSr6x8lbCsgXyye3LUhDpjPJj5WCw=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 7760,
        "virtualPath": "System.ComponentModel.Primitives.wasm",
        "name": "System.ComponentModel.Primitives.t0ct8twihc.wasm",
        "hash": "sha256-4wHG2aeqG+3t+81VZiELL2o/QWkWMpXrDDcGoJS+WAU=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 87120,
        "virtualPath": "System.ComponentModel.TypeConverter.wasm",
        "name": "System.ComponentModel.TypeConverter.htl777d369.wasm",
        "hash": "sha256-Nd2bOncbzZ5WlesL0mDN8lXRQrh/QJjcWjl6cZMxJEs=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 4688,
        "virtualPath": "System.ComponentModel.wasm",
        "name": "System.ComponentModel.9yeicdpx8z.wasm",
        "hash": "sha256-Mcx91C6MoSRxqSXkWc05syLtsK4l+Elsqyn4RH+Irao=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 13904,
        "virtualPath": "System.Console.wasm",
        "name": "System.Console.n0fid7833i.wasm",
        "hash": "sha256-efocDj1nf0HWjrKaRimlEiLvvKGeAhGoHfP7Io7kElo=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 154704,
        "virtualPath": "System.Diagnostics.DiagnosticSource.wasm",
        "name": "System.Diagnostics.DiagnosticSource.uwq7fv9x2r.wasm",
        "hash": "sha256-AmF0X7XPVzXzL3qpErZCDZrYvxY8wTeMWbb4mmC3Ges=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 5712,
        "virtualPath": "System.IO.Pipelines.wasm",
        "name": "System.IO.Pipelines.b3ldvk867i.wasm",
        "hash": "sha256-+QS6iv9GZUTOhcowOLsE80ufg4lxwptdh1LzVje1kB4=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 358480,
        "virtualPath": "System.Linq.Expressions.wasm",
        "name": "System.Linq.Expressions.oznekhhuc2.wasm",
        "hash": "sha256-DIcg2vKxdPjD9RmFXLigJh+qkPs7qrqSOctGDkidb04=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 76368,
        "virtualPath": "System.Linq.wasm",
        "name": "System.Linq.hnfcpgge72.wasm",
        "hash": "sha256-w6xU2CIzJBX50cU5D/kbYI2gfWcNm1HexXMIVk/0JSM=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 14928,
        "virtualPath": "System.Memory.wasm",
        "name": "System.Memory.elrl0p4yov.wasm",
        "hash": "sha256-8kIOoy9E36Mn/cgNCVA+nTPIkQOLm2+eckefw0xwpHQ=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 17488,
        "virtualPath": "System.Net.Http.Json.wasm",
        "name": "System.Net.Http.Json.sepafq6qky.wasm",
        "hash": "sha256-JJY14oTtXVYUeztR/jQ3+n5HfmStI5n2VBhLWZTYkW4=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 177232,
        "virtualPath": "System.Net.Http.wasm",
        "name": "System.Net.Http.l3zse7y3ob.wasm",
        "hash": "sha256-scr0VpkwA/cNSsz1k8LUcm0tCrYMoib3M747EGN8yAE=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 27216,
        "virtualPath": "System.Net.Primitives.wasm",
        "name": "System.Net.Primitives.tb5m1ynkvq.wasm",
        "hash": "sha256-eZ3hEwe4mf5AFYHgfByC2RD3E77qP5eurigb/jpfijU=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 9808,
        "virtualPath": "System.ObjectModel.wasm",
        "name": "System.ObjectModel.hnbg4ckkr4.wasm",
        "hash": "sha256-A+2o+bIbJPSfOFk86uYmbXVqJmz80RhnJQtkGGSMQV0=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 68688,
        "virtualPath": "System.Private.Uri.wasm",
        "name": "System.Private.Uri.szzrzgg9fu.wasm",
        "hash": "sha256-CI6YTW21TWaCYdOn5jRVvP4qWkDOVKrxoOaf49y3nG4=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 417360,
        "virtualPath": "System.Private.Xml.wasm",
        "name": "System.Private.Xml.rdig71k0n3.wasm",
        "hash": "sha256-Dwya39/WFmg1HvqPqLcHh0xp5MAlh2OW+GgMgZMXP0Y=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 5200,
        "virtualPath": "System.Runtime.Serialization.Primitives.wasm",
        "name": "System.Runtime.Serialization.Primitives.94h71lcc06.wasm",
        "hash": "sha256-l9jJOR2HFv7NJ3h9DC3syw5+Bv8v+JuNvn5dqbZMnx8=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 11344,
        "virtualPath": "System.Runtime.wasm",
        "name": "System.Runtime.xd2wxpewc9.wasm",
        "hash": "sha256-FXlpm2FZ4c9dY6DVNOtsS+ZtHoAOILHvd4ctF/RIfO4=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 21072,
        "virtualPath": "System.Security.Cryptography.wasm",
        "name": "System.Security.Cryptography.sjdptj152i.wasm",
        "hash": "sha256-2MkTDve1wS8LgttznvWx/vI5OcGkmWEPvP50O0uZJKg=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 698448,
        "virtualPath": "System.Text.Encoding.CodePages.wasm",
        "name": "System.Text.Encoding.CodePages.3gw7yk2dhi.wasm",
        "hash": "sha256-/c0dWP53H97wctGwWVsMnfLg9qKcf+iuZCjzqT6o6Us=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 4688,
        "virtualPath": "System.Text.Encoding.Extensions.wasm",
        "name": "System.Text.Encoding.Extensions.ek17p6am4s.wasm",
        "hash": "sha256-UkvWt6U5g82ZxB0jiqo49x8EjOK7LF1Y/umwDrschRI=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 30800,
        "virtualPath": "System.Text.Encodings.Web.wasm",
        "name": "System.Text.Encodings.Web.y7p5j764rk.wasm",
        "hash": "sha256-7t3jbo4AiU54mzGwJLxplYVO1JzirfsqICPt424N6H8=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 457808,
        "virtualPath": "System.Text.Json.wasm",
        "name": "System.Text.Json.y3uiucayyy.wasm",
        "hash": "sha256-7hZTe+GpBechDKIRkoN+rejHNVREsb4VKg9q1huT/uU=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 263760,
        "virtualPath": "System.Text.RegularExpressions.wasm",
        "name": "System.Text.RegularExpressions.65ansiq1hc.wasm",
        "hash": "sha256-5mg7e8MC/r6YkYz6u3l0S/q1tfbib7vIpKEJv+I9JDc=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 4688,
        "virtualPath": "System.Threading.Tasks.Extensions.wasm",
        "name": "System.Threading.Tasks.Extensions.fn2cak7rca.wasm",
        "hash": "sha256-a+JbN3/yWCw0tdOLynL7MBGnKbhU/CL5OkYMKg2umnE=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 4688,
        "virtualPath": "System.Threading.wasm",
        "name": "System.Threading.vnvunghj9l.wasm",
        "hash": "sha256-y4I5g+JnXoQUdIFhRoBLWfVaUDLKDpXjHJIGIMnK5wY=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 4688,
        "virtualPath": "System.Xml.ReaderWriter.wasm",
        "name": "System.Xml.ReaderWriter.kh3ytmmkib.wasm",
        "hash": "sha256-2AQQR/SMwC3cqDtabqu7BbUUC1SrK2r2i84AXDmvC2I=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 4688,
        "virtualPath": "System.Xml.XPath.wasm",
        "name": "System.Xml.XPath.ubjp0sf9j1.wasm",
        "hash": "sha256-5rFaifX6NzGmxh8fCiNa9EBQFS2KyIb0xcxLEduw7R8=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 4688,
        "virtualPath": "System.wasm",
        "name": "System.39daekcuv4.wasm",
        "hash": "sha256-acAtsL5QPwyqiXCwBuouC6GznfXzdKlfi7qBwOaZJyA=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 299600,
        "virtualPath": "YamlDotNet.wasm",
        "name": "YamlDotNet.3d3zbc3zfg.wasm",
        "hash": "sha256-OXnetdyd2kyZ5k/M16W/FZulcedKBwDVIxrWdAQs5CI=",
        "cache": "force-cache"
      },
      {
        "payloadSize": 6224,
        "virtualPath": "netstandard.wasm",
        "name": "netstandard.wkzsqbcjy3.wasm",
        "hash": "sha256-4HbqK1dDs1jMXEYIDEf/uCklH8eRpqlN1in2DW5MKuE=",
        "cache": "force-cache"
      }
    ],
    "satelliteResources": {
      "af": [
        {
          "payloadSize": 7760,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.73vb5lizga.wasm",
          "hash": "sha256-I+uRq2ffxoZxfYbnsnEvswovFKUsFB5lPFXWb+wStqo=",
          "cache": "force-cache"
        }
      ],
      "ar": [
        {
          "payloadSize": 12880,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.ju5f4ioqtw.wasm",
          "hash": "sha256-pSgmsgHpRWDRaXTRnm7HVIDP9bvBToIY0HzBzu1JUu8=",
          "cache": "force-cache"
        }
      ],
      "az": [
        {
          "payloadSize": 7760,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.zesjqrxyuy.wasm",
          "hash": "sha256-m0zjuwaV8V9INRwQat9tvB7L+XBrFRXxSt6Av06XNag=",
          "cache": "force-cache"
        }
      ],
      "bg": [
        {
          "payloadSize": 9296,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.awoqyu1knp.wasm",
          "hash": "sha256-iqrwC1hsbvVM5TAc6bvtI49J0mEf1dc+2/F8gDMf9ro=",
          "cache": "force-cache"
        }
      ],
      "bn": [
        {
          "payloadSize": 8272,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.tvvz5jq9d8.wasm",
          "hash": "sha256-10LX7sjWSXfwgJ/3GLgCRG6nMyupSUeG5fKQaHjtcGg=",
          "cache": "force-cache"
        }
      ],
      "ca": [
        {
          "payloadSize": 19024,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.96ftgv0aui.wasm",
          "hash": "sha256-EV5Nh6Oym1ltkjU3MThnXF4zVHXNb3nCzAbP5B1XoBM=",
          "cache": "force-cache"
        }
      ],
      "cs": [
        {
          "payloadSize": 9808,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.q5ijv0j9a1.wasm",
          "hash": "sha256-Ui5L7/pl3++dpHgkzo6D3qg9dXgt2kLZ6go0bHzUmqw=",
          "cache": "force-cache"
        }
      ],
      "da": [
        {
          "payloadSize": 8784,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.m4du50ky4x.wasm",
          "hash": "sha256-9oJfYcOVb74w+qrfjmrEldlChY9StLWic2VUJm+Xfus=",
          "cache": "force-cache"
        }
      ],
      "de": [
        {
          "payloadSize": 10832,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.m9w543mvas.wasm",
          "hash": "sha256-msJJehnxTnUmdN+EP6aWpT505LBa9KFzJoPoEel/CvM=",
          "cache": "force-cache"
        }
      ],
      "el": [
        {
          "payloadSize": 8784,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.4p7zdrkub4.wasm",
          "hash": "sha256-SLW2MupO6hfyOxK0P3jPOCXhfApipnbgrvjcX0naFdw=",
          "cache": "force-cache"
        }
      ],
      "es": [
        {
          "payloadSize": 19024,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.jsemw82qq2.wasm",
          "hash": "sha256-Y9RLqbFZ564pNo0Stw+1ECy5tenid1chZt6TcTxx9lo=",
          "cache": "force-cache"
        }
      ],
      "fa": [
        {
          "payloadSize": 8272,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.kme61if0ui.wasm",
          "hash": "sha256-jKilu6vVWb0eH0DtBYkro9WBK7HJ7wymjjS0QwtiRrQ=",
          "cache": "force-cache"
        }
      ],
      "fi": [
        {
          "payloadSize": 6736,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.zb34yzqrwu.wasm",
          "hash": "sha256-Iejw7aRxieLqWitoUOKM2wnl0FMKd7TrIFwCmuG0zPg=",
          "cache": "force-cache"
        }
      ],
      "fil": [
        {
          "payloadSize": 15952,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.p6e15tml0d.wasm",
          "hash": "sha256-EVdgwq+vm5s/JzfcfBBXxMO7SwADsDdxhhZaJhKFW9c=",
          "cache": "force-cache"
        }
      ],
      "fr": [
        {
          "payloadSize": 10832,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.wbjtbr250f.wasm",
          "hash": "sha256-HJ6vGRtS6v9rl9afQTXmGE8IxT5LSjdrlcnSXvnoqnw=",
          "cache": "force-cache"
        }
      ],
      "he": [
        {
          "payloadSize": 12368,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.c3no0yb1ln.wasm",
          "hash": "sha256-6EIwsKHJuOMoOnZVnVo7s98stThCtMvTlECXnrciL2g=",
          "cache": "force-cache"
        }
      ],
      "hr": [
        {
          "payloadSize": 9808,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.qn7wac0mff.wasm",
          "hash": "sha256-OpfEzDZzbMamnO7HM1qI1ibLz5hAOPmpd8LfAw/QpmY=",
          "cache": "force-cache"
        }
      ],
      "hu": [
        {
          "payloadSize": 18512,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.3dtxco5zs9.wasm",
          "hash": "sha256-GfGmMCBz+7bYHsN64HwiPeaI2sg8FklsI3uLwze8ozg=",
          "cache": "force-cache"
        }
      ],
      "hy": [
        {
          "payloadSize": 8272,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.6s03rk0lsh.wasm",
          "hash": "sha256-tjGGC9XUtYlyvVTk5s9zBCGADYFB+ddKjTSfKAszK8Y=",
          "cache": "force-cache"
        }
      ],
      "id": [
        {
          "payloadSize": 8272,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.2m5tuyticv.wasm",
          "hash": "sha256-VkhjyBPuFwv372B5n572NnuV1Od/rAmvZ8tWaILs7r0=",
          "cache": "force-cache"
        }
      ],
      "is": [
        {
          "payloadSize": 14928,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.7aebgaeu1i.wasm",
          "hash": "sha256-8QrsNuNndYDw/NzOieKtxEWHElZxNEpozxF2yEyUh8o=",
          "cache": "force-cache"
        }
      ],
      "it": [
        {
          "payloadSize": 8784,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.fo68xv7znv.wasm",
          "hash": "sha256-z6CcnjSBuDcwICjDI/6NYSbFZgnTPjZ2QbeGjOUAAq8=",
          "cache": "force-cache"
        }
      ],
      "ja": [
        {
          "payloadSize": 7760,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.oygeldx5o8.wasm",
          "hash": "sha256-YCavMGXOR50gO5iG7MC/qesvMcuGv/clFeIQkX2kPtg=",
          "cache": "force-cache"
        }
      ],
      "ko": [
        {
          "payloadSize": 14928,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.oparj4zj5d.wasm",
          "hash": "sha256-/OErjG4opptm6pgccSKrcFGHIfaXxciOFObesq6nz0U=",
          "cache": "force-cache"
        }
      ],
      "ku": [
        {
          "payloadSize": 18000,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.ooupqarphd.wasm",
          "hash": "sha256-mBk3xH2v934kXylMLpP6MABS3OoNdn0kQhHJhui3Ng8=",
          "cache": "force-cache"
        }
      ],
      "lb": [
        {
          "payloadSize": 9808,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.fv9qoely0s.wasm",
          "hash": "sha256-hWtQQ3fBHprMsPToTZC0ZkLv+JoVjF1Xe3Wq6jflruI=",
          "cache": "force-cache"
        }
      ],
      "lt": [
        {
          "payloadSize": 12880,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.x9jjxbwslc.wasm",
          "hash": "sha256-VbXWBdOUFjNtYnez5j2cf1+hB+/0JUHDhUFY1NVp30U=",
          "cache": "force-cache"
        }
      ],
      "lv": [
        {
          "payloadSize": 15440,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.2kkfo35bjo.wasm",
          "hash": "sha256-0ikd9lzufrgtUi2i67XwXXY/odCVSsZEYv2iz6N4yhM=",
          "cache": "force-cache"
        }
      ],
      "ms": [
        {
          "payloadSize": 15440,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.u1vdmtmzqs.wasm",
          "hash": "sha256-jpdV7azx0N7rQS8DFTy2HmOF4YLxYzYs4QnMlL9TT3M=",
          "cache": "force-cache"
        }
      ],
      "mt": [
        {
          "payloadSize": 18000,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.737vequolh.wasm",
          "hash": "sha256-o4tUB3bP3r59dOPNMYkdvg9lnmL4Q4PfjaBdwVYshOk=",
          "cache": "force-cache"
        }
      ],
      "nb": [
        {
          "payloadSize": 8784,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.z5t6nx9j4u.wasm",
          "hash": "sha256-2TsMdYVQpY3gUrQLK8qB1eEA7Kbx9kZa+wlVtlKnqIk=",
          "cache": "force-cache"
        }
      ],
      "nl": [
        {
          "payloadSize": 7760,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.q4a672pup4.wasm",
          "hash": "sha256-yjdKPNFa9HUlpv7tHxls65d4PwO9nop218NYeYvvBmk=",
          "cache": "force-cache"
        }
      ],
      "pl": [
        {
          "payloadSize": 10320,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.277mc21smp.wasm",
          "hash": "sha256-Ek4Pe0cC/v/784RZV6a3+gWA1H9UVZfIaUNOuYcyKRs=",
          "cache": "force-cache"
        }
      ],
      "pt-BR": [
        {
          "payloadSize": 19024,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.6eygdgrjln.wasm",
          "hash": "sha256-4hDGUDpFiGWDciVxEb/G9asoTWu4rCd9r0A3NLl7CnU=",
          "cache": "force-cache"
        }
      ],
      "pt": [
        {
          "payloadSize": 19024,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.e4h6at00os.wasm",
          "hash": "sha256-0oXeiFefqReHtporMVrT49F2dxW+ktryJuUdRz5v6q8=",
          "cache": "force-cache"
        }
      ],
      "ro": [
        {
          "payloadSize": 7760,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.qz7fu9dfh0.wasm",
          "hash": "sha256-yvf5fVpeFSeoIOuB0tUO5r3nmUXL45R9ZHDP4E3+d6c=",
          "cache": "force-cache"
        }
      ],
      "ru": [
        {
          "payloadSize": 20560,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.5j9fmnyvr2.wasm",
          "hash": "sha256-/69v7nP4xFDSjmihkVnvapSX3FVCgFrCYRnGi+vuBUc=",
          "cache": "force-cache"
        }
      ],
      "sk": [
        {
          "payloadSize": 9808,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.csk47xzsk9.wasm",
          "hash": "sha256-PP1bD/ZJouIjf+TOU9vOjZftkge1L3gmQAtlgJjx620=",
          "cache": "force-cache"
        }
      ],
      "sl": [
        {
          "payloadSize": 12368,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.swvr4hiqdn.wasm",
          "hash": "sha256-TOLJ3yGN9QQcW7IUTdKEwKPYTDyVdhpZHHwXCPPE8G8=",
          "cache": "force-cache"
        }
      ],
      "sr-Latn": [
        {
          "payloadSize": 9808,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.wg74jxg3ib.wasm",
          "hash": "sha256-0NUCpdjAX1A0+uth2NizIC6qg06EGXkQpedE3Z6KFIE=",
          "cache": "force-cache"
        }
      ],
      "sr": [
        {
          "payloadSize": 10320,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.yu9xstn5hy.wasm",
          "hash": "sha256-KpBk43ZeQMcAKZRlFwZeeuwr04fisTKbhZn4vLJn22E=",
          "cache": "force-cache"
        }
      ],
      "sv": [
        {
          "payloadSize": 7760,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.1s12s63jyp.wasm",
          "hash": "sha256-gdng6n9AappyfvpyDtEL73RXZA14Sp3FGXo7VRMc58M=",
          "cache": "force-cache"
        }
      ],
      "th": [
        {
          "payloadSize": 17488,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.jv5l7e3vcy.wasm",
          "hash": "sha256-/18yGKKCYHt3BT2pvhIMYExGMzx3RlEf1kj6IKBGG2o=",
          "cache": "force-cache"
        }
      ],
      "tr": [
        {
          "payloadSize": 7760,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.shvp3s6cn0.wasm",
          "hash": "sha256-sJ6172fd3ZRaiB9XvSQYoks5vaxvo8G/CpHS8jukJwY=",
          "cache": "force-cache"
        }
      ],
      "uk": [
        {
          "payloadSize": 13904,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.p8b37bj2lh.wasm",
          "hash": "sha256-V4EBkIVWAjfdDbyxuvvVce4CJBGfdx6QtmKHlArNtv4=",
          "cache": "force-cache"
        }
      ],
      "uz-Cyrl-UZ": [
        {
          "payloadSize": 8272,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.bkv7bcly4x.wasm",
          "hash": "sha256-iwa4uyKbAiQ5rPipz7LjuL7KCU2fmvzDtB9y08PrCag=",
          "cache": "force-cache"
        }
      ],
      "uz-Latn-UZ": [
        {
          "payloadSize": 7760,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.j2nxei3upg.wasm",
          "hash": "sha256-C/n/UkCx7LxxEbYrc1gYhO0MOrQEkncVAK5Vavswn7M=",
          "cache": "force-cache"
        }
      ],
      "vi": [
        {
          "payloadSize": 8272,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.dzdv907wof.wasm",
          "hash": "sha256-d46NnpBGMxKZk7EXJ9Pf26VTPInNzvTBeeUyYvl3ZXo=",
          "cache": "force-cache"
        }
      ],
      "zh-CN": [
        {
          "payloadSize": 7760,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.noqdw01m1w.wasm",
          "hash": "sha256-qYe4FCeRwVb5HylGK3nZ72VVZmeof2B4VFU3NYFyfuE=",
          "cache": "force-cache"
        }
      ],
      "zh-Hans": [
        {
          "payloadSize": 7760,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.qt00e9xmvg.wasm",
          "hash": "sha256-0tkfng3yYkKk7iODiWTIuuIJRqKgGiJgsd62ma9mkHU=",
          "cache": "force-cache"
        }
      ],
      "zh-Hant": [
        {
          "payloadSize": 7760,
          "virtualPath": "Humanizer.resources.wasm",
          "name": "Humanizer.resources.wja5yo5rfq.wasm",
          "hash": "sha256-VGmCK/x7LcPtpIGCD+6XoPoEWLCrjUs9NPM53tWzHIg=",
          "cache": "force-cache"
        }
      ]
    },
    "libraryInitializers": [
      {
        "name": "BlazorWasmPreRendering.Build.9609fvaqjm.lib.module.js"
      }
    ],
    "modulesAfterConfigLoaded": [
      {
        "name": "../BlazorWasmPreRendering.Build.9609fvaqjm.lib.module.js"
      }
    ]
  },
  "debugLevel": 0,
  "globalizationMode": "all",
  "extensions": {
    "blazor": {}
  },
  "runtimeConfig": {
    "runtimeOptions": {
      "configProperties": {
        "Microsoft.AspNetCore.Components.Routing.RegexConstraintSupport": false,
        "Microsoft.Extensions.DependencyInjection.VerifyOpenGenericServiceTrimmability": true,
        "System.ComponentModel.DefaultValueAttribute.IsSupported": false,
        "System.ComponentModel.Design.IDesignerHost.IsSupported": false,
        "System.ComponentModel.TypeConverter.EnableUnsafeBinaryFormatterInDesigntimeLicenseContextSerialization": false,
        "System.ComponentModel.TypeDescriptor.IsComObjectDescriptorSupported": false,
        "System.Data.DataSet.XmlSerializationIsSupported": false,
        "System.Diagnostics.Debugger.IsSupported": false,
        "System.Diagnostics.Metrics.Meter.IsSupported": true,
        "System.Diagnostics.Tracing.EventSource.IsSupported": true,
        "System.GC.Server": true,
        "System.Globalization.Invariant": false,
        "System.TimeZoneInfo.Invariant": false,
        "System.Linq.Enumerable.IsSizeOptimized": true,
        "System.Net.Http.EnableActivityPropagation": true,
        "System.Net.Http.WasmEnableStreamingResponse": true,
        "System.Net.SocketsHttpHandler.Http3Support": false,
        "System.Reflection.Metadata.MetadataUpdater.IsSupported": false,
        "System.Resources.ResourceManager.AllowCustomResourceTypes": false,
        "System.Resources.UseSystemResourceKeys": true,
        "System.Runtime.CompilerServices.RuntimeFeature.IsDynamicCodeSupported": true,
        "System.Runtime.InteropServices.BuiltInComInterop.IsSupported": false,
        "System.Runtime.InteropServices.EnableConsumingManagedCodeFromNativeHosting": false,
        "System.Runtime.InteropServices.EnableCppCLIHostActivation": false,
        "System.Runtime.InteropServices.Marshalling.EnableGeneratedComInterfaceComImportInterop": false,
        "System.Runtime.Serialization.EnableUnsafeBinaryFormatterSerialization": false,
        "System.StartupHookProvider.IsSupported": false,
        "System.Text.Encoding.EnableUnsafeUTF7Encoding": false,
        "System.Text.Json.JsonSerializer.IsReflectionEnabledByDefault": true,
        "System.Threading.Thread.EnableAutoreleasePool": false,
        "Microsoft.AspNetCore.Components.Endpoints.NavigationManager.DisableThrowNavigationException": false,
        "System.Diagnostics.StackTrace.IsLineNumberSupported": false,
        "System.Runtime.CompilerServices.RuntimeFeature.IsMultithreadingSupported": false
      }
    }
  }
}/*json-end*/);export{po as default,mo as dotnet,go as exit};
