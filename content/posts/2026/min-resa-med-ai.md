---
title: Min resa med AI
subtitle: Från utforskande till ett förändrat arbetssätt
summary: >
  En personlig berättelse om hur jag genom mina egna
  projekt har utforskat AI och successivt förändrat
  mitt sätt att utveckla programvara.
published: 2026-12-05
# image: /assets/accesscontrol.jpg
author: "Marina Sundström"
topics: [AI and development, Career and personal experiences]
language: sv
---

Sedan jag började använda AI sommaren 2024 har mitt sätt att utveckla programvara förändrats. Genom mina egna projekt har jag utforskat teknikens möjligheter och utvecklat nya arbetssätt. I den här artikeln vill jag berätta om min resa, vad jag har byggt och hur erfarenheterna längs vägen har format mitt sätt att arbeta idag.

## Min utvecklarbakgrund

Jag började programmera långt innan jag gjorde det professionellt. Under mitt yrkesliv har jag arbetat både som konsult och på produktbolag, vilket gett mig möjlighet att sätta mig in i olika verksamheter och tillägna mig kunskap inom många områden.

Viljan att förstå hur saker fungerar har alltid varit en drivkraft för mig. Att någon annan redan har byggt något har sällan varit ett skäl för mig att avstå från att bygga något liknande själv. Genom att försöka återskapa något lär jag mig hur det fungerar och vilka avvägningar som ligger bakom. När min förståelse växer börjar jag också se möjligheter att tillföra något eget.

Att få arbeta tillsammans med människor som brinner för det de gör har påverkat mig mycket som utvecklare. Jag försöker förstå varför något behövs, vilken nytta det kan tillföra och sätta mig in i användarens situation, oavsett om jag modellerar en verksamhetsprocess, utvecklar ett tekniskt verktyg eller utformar ett användargränssnitt.

Mitt arbetssätt är iterativt och utforskande. Till skillnad från det mer processdrivna arbetssätt som jag ofta har mött i branschen ser jag utveckling inte enbart som ett sätt att realisera en redan formulerad idé, utan också som en process genom vilken idén utvecklas.

Redan långt innan AI brukade jag ta promenader för att tänka kring det jag utvecklade. Ofta handlade det om hur jag skulle betrakta ett problem snarare än hur jag skulle implementera en specifik lösning.

Ett av mina egna projekt, YourBrand, har nu pågått i fem år. Det förenar mitt teknikintresse med min vilja att förstå olika domäner och verksamheter. Här har jag experimenterat med arkitektur, domänmodellering och användarupplevelse, parallellt med att jag fått nya erfarenheter i mitt yrkesliv.

Med tiden har jag upplevt att mycket av implementationen blir repetitiv. När man väl förstår de tekniska mönstren vill man istället kunna fokusera på affärslogiken, systemets beteende och användarupplevelsen. AI har gett mig större utrymme att göra just det.

## Mitt utforskande av AI

Jag introducerades för AI på jobbet 2023 genom en kollega som använde det i sina egna projekt. Det var dock inte förrän sommaren 2024, då jag var jobbsökande och kom i kontakt med en annan person som använde AI, som jag själv började prova.

Till en början använde jag ChatGPT för att ställa faktafrågor, söka information och få hjälp med att formulera mina tankar. Så småningom började jag även använda det för att förstå olika verksamheter och processer. Jag upptäckte att jag kunde be ChatGPT att uttrycka den kunskapen i form av C#-kod.

Integrationen med Visual Studio Code gjorde det senare möjligt för ChatGPT att ta del av och redigera aktiva filer. Jag började nu se möjligheterna att förverkliga projekt som jag länge hade drömt om.

## Mitt första projekt med AI – Checked Exceptions

Under min tid på Telavox 2023 hade jag arbetat med Java och fått erfarenhet av språkfunktionen *checked exceptions*, där utvecklaren måste deklarera eller hantera vissa typer av undantag.

Jag hade länge varit intresserad av Roslyn och C#:s kompilator-API:er. Att bygga en kodanalysator med motsvarande funktionalitet blev ett konkret användningsfall för att utforska dem. Jag började med ett enklare projekt för att bekanta mig med API:erna innan jag påbörjade utvecklingen av Checked Exceptions.

I mitt projekt används attributet `Throws` för att deklarera vilka undantag en medlem kan kasta. Analysatorn följer kodflöden genom bland annat `try`- och `catch`-satser för att avgöra vilka undantag som hanteras och vilka som ska rapporteras som ohanterade.

Vid den här tidpunkten skrev jag fortfarande huvuddelen av koden själv. När jag fastnade eller upptäckte en bugg skickade jag in koden tillsammans med en beskrivning av problemet till ChatGPT. Jag applicerade sedan lösningsförslagen själv eller diskuterade alternativa lösningar. När det var möjligt använde jag integrationen med Visual Studio Code för att ge ChatGPT mer kontext.

Efter ungefär en månad hade jag en fungerande kodanalysator som hanterade de flesta av de fall jag hade föresatt mig att lösa. ChatGPT hjälpte mig även att ta fram dokumentation och sätta upp GitHub Actions för automatiserad publicering till NuGet.

Det var här jag verkligen insåg hur givande AI var för mig. Jag kunde kombinera lärande med praktisk utveckling och samtidigt förverkliga en idé som jag länge hade haft.

Mot slutet av 2024 experimenterade jag även med ChatGPT i YourBrand, bland annat vid utformningen av en modul för möten och mötesprocedurer samt generering av Blazor-komponenter med MudBlazor.

Erfarenheterna från Checked Exceptions gav mig samtidigt motivation att ge mig på ett betydligt mer ambitiöst projekt.

## Raven – ett eget programmeringsspråk

Mot slutet av 2024 påbörjade jag utvecklingen av Raven, mitt eget programmeringsspråk för .NET. Jag hade tidigare byggt kompilatorer och länge velat konstruera ett språk med en kompilator vars arkitektur påminde om Roslyn. För mig, som är intresserad av arkitektur och API-design, kändes det som en naturlig fortsättning.

Till en början använde jag samma metodik som med Checked Exceptions. Jag ställde frågor om Roslyn, diskuterade arkitektur och integrerade kodförslag från ChatGPT. Jag byggde även verktyg för att undersöka syntaxträd och resultatet av den semantiska bindningen, vilket hjälpte mig att verifiera kompilatorns beteende under utvecklingen.

Raven började med en C-liknande syntax, men jag övergick snart till typannotationer eftersom jag föredrog att låta namnet på det som deklareras komma först. Under en lång period förändrades språkets utformning radikalt när jag prövade nya idéer.

Idag skulle jag beskriva Raven som ett språk med en Swift-liknande syntax, en dos C#, typunioner med Rust-liknande syntax och vissa influenser från Kotlin. Jag hade knappt arbetat med flera av dessa språk tidigare, utan lärde mig om dem genom mitt utforskande tillsammans med AI.

Parallellt med språkdesignen har jag lagt stor vikt vid kompilatorns interna struktur och dess omfattande publika API.

## Övergången till agentbaserad utveckling

Under 2025 började jag använda molnbaserade kodande agenter genom Codex i ChatGPT, framför allt i Raven och MyServiceBus.

Istället för att själv överföra kod mellan chatten och utvecklingsmiljön kunde jag ge agenten uppgifter som den utförde direkt mot kodbasen. Jag kunde arbeta med flera uppgifter i separata chattar och få tillbaka ändringar i form av pull requests.

Jag kunde dessutom styra arbetet från telefonen. Mina promenader blev därmed också en del av utvecklingsprocessen. Jag kunde resonera kring ett problem, formulera en uppgift och låta agenten arbeta medan jag fortsatte promenera.

I takt med att Ravens kodbas växte upptäckte jag en av de stora fördelarna med agenter: möjligheten att genomföra förändringar som berör många delar av ett komplext system.

När jag beskriver hur en språkfunktion ska bete sig kan agenten undersöka vilka delar av kompilatorn som behöver förändras, från parsning och semantisk bindning till kodgenerering och det publika API:et. Jag behöver inte själv kartlägga varje implementationsdetalj innan arbetet påbörjas.

En viktig förutsättning är automatiserad testning. Jag har med hjälp av agenter byggt upp en omfattande testsvit och tagit fram instruktioner och så kallade *skills* för hur kompilatorn ska felsökas. Agenten kan skriva nya tester och köra befintliga för att upptäcka regressioner och tidigare oupptäckta buggar.

AI har hjälpt mig att implementera avancerade funktioner som generering av tillståndsmaskiner för asynkron kod (*async state machines*). Att få det rätt krävde dock många uppgifter och iterationer.

Jag insåg att värdet av AI inte enbart låg i kodgenereringen, utan också i automatiseringen av själva utvecklingsprocessen. Det minskade den kognitiva belastning jag tidigare upplevt när jag utvecklat större system på egen hand.

## MyServiceBus – ett ramverk för asynkron kommunikation

Parallellt med Raven har jag arbetat med MyServiceBus, ett ramverk för asynkron meddelandebaserad kommunikation mellan tjänster i distribuerade system. Ramverket bygger på koncepten *producer* och *consumer*, där producenter skickar meddelanden och konsumenter tar emot och behandlar dem. Redan under min tid på Telavox hade jag försökt bygga en liknande abstraktion i Java, då helt utan AI.

MyServiceBus blev en omstart av den idén, med inspiration från MassTransit, som hade gått över till en kommersiell licensmodell. Jag valde att utveckla både en Java- och en C#-version med ambitionen att i viss mån vara kompatibel med MassTransit. Med tiden har även experimentellt stöd för Kotlin tillkommit. Tanken är att kunna använda ramverket som ersättning för MassTransit i mina egna projekt, exempelvis YourBrand.

Till en början använde jag Checked Exceptions för att åstadkomma ett liknande sätt att hantera undantag i C# och Java. När jag senare omprövade det designbeslutet tog jag hjälp av en agent för att avlägsna lösningen.

I det här projektet började jag också använda agenter med tillgång till kommandoradsverktyg för att sätta upp testmiljöer i molnet och verifiera stödet för Azure Service Bus och Amazon SQS. Min användning av AI omfattade därmed inte längre bara själva kodbasen, utan även infrastrukturen runt omkring den.

## CloudShell – från en enkel runner till en hostingplattform

CloudShell började som en enkel runner med inspiration från Microsoft Aspire (då .NET Aspire). Jag ville använda Blazor och Fluent UI, precis som Aspire, men hade egna idéer kring användargränssnittet.

Under utvecklingens gång växte ambitionerna. Jag började föreställa mig CloudShell som ett slags *Cloud OS*, med inspiration från Azure, som skulle kunna köras i den egna infrastrukturen och anpassas efter verksamhetens behov.

Arkitekturen växte fram med en tydlig separation mellan användargränssnittet och tjänsten som ansvarar för orkestreringen. Möjligheten att utöka plattformen med egna resurstyper och tillhörande vyer blev en viktig del av designen.

I CloudShell har jag lagt särskilt stor vikt vid användarupplevelsen. Genom att låta agenter omsätta mina idéer i praktiken har jag kunnat prova olika lösningar, själv använda dem och förfina dem utifrån nya insikter.

Mina projekt har också kommit att bidra till varandras utveckling. Bland exempelprogrammen för CloudShell finns applikationer skrivna i Raven. Genom att kombinera projekten får jag konkreta användningsfall som ger upphov till nya idéer och förbättringar. En ny språkfunktion i Raven kan exempelvis öppna upp för förbättringar i CloudShell eller MyServiceBus, samtidigt som behoven i dessa projekt kan påverka utvecklingen av Raven.

Jag hade förmodligen inte kunnat utveckla en produkt av den här omfattningen på egen hand under så kort tid utan AI.

## Mina senaste projekt

### NeoCLR och bootstrapping av Raven

Efter att ha arbetat länge med Raven började jag känna mig begränsad av .NET som underliggande plattform. Det ledde till NeoCLR, ett projekt där jag utvecklar en egen .NET-liknande utvecklingsplattform med Raven som programmeringsspråk.

I skrivande stund arbetar jag även med *bootstrapping* av Raven, vilket innebär att jag skriver om kompilatorn från C# till Raven självt. Genom att använda språket för att implementera sin egen kompilator kan jag identifiera brister, stabilisera implementationen och verifiera att språket fungerar i praktiken på .NET.

Det är en lärorik men tidskrävande process som också inneburit en hel del kostnader i form av AI-prenumerationer och extra krediter. Att kunna delegera stora delar av implementationen innebär inte att utvecklingen blir vare sig enkel eller billig.

### IP-telefoni och ett bokningssystem

Nyligen började jag experimentera med IP-telefoni och smarta telefonväxlar. Samtidigt utforskade jag olika AI-API:er för att förstå hur jag skulle kunna bygga egna AI-drivna system.

Det började som två separata tekniska experiment, men efter hand såg jag möjligheter att kombinera dem. Jag utvecklade en telefonväxel där man kan modellera samtalsflöden, spela upp meddelanden och genom taligenkänning och AI extrahera information från det som sägs.

Ur detta växte idén om ett bokningssystem integrerat med telefonväxeln, som skulle kunna bli en produkt för mindre verksamheter.

Det är ett typiskt exempel på hur mina projekt kommer till. Jag börjar med att utforska något som intresserar mig och upptäcker längs vägen hur kunskapen kan omsättas i något användbart. Här har AI dessutom blivit en del av själva produktens funktionalitet.

## Mitt arbetssätt idag

En av de stora vinsterna med AI för mig som utvecklar på egen hand är att jag har fått en partner att resonera med. Mitt arbetssätt påminner i många avseenden om parprogrammering, där jag kan diskutera problem, bolla idéer och utvärdera olika lösningar tillsammans med AI.

Även när jag låter en agent arbeta självständigt med implementationen är det jag som håller ihop helheten, styr riktningen och följer upp resultatet. Jag kan ifrågasätta lösningar, bidra med egna idéer och ompröva tidigare beslut under arbetets gång.

Under det senaste året har jag i allt större utsträckning gått över till att köra agenter lokalt på min dator och styra arbetet genom ChatGPT-appen på telefonen. Jag följer fortfarande ofta agentens arbete medan jag är ute och promenerar.

Jag har också börjat arbeta mer målorienterat. Istället för att alltid formulera enskilda uppgifter kan jag sätta upp ett övergripande mål och låta agenten arbeta sig igenom de uppgifter som krävs, samtidigt som jag ger återkoppling och vid behov justerar riktningen.

Det har även blivit lättare att arbeta parallellt genom att koordinera uppgifter som berör samma kodbas eller isolera arbetet i separata Git worktrees.

Flera av mina projekt har jag utvecklat parallellt under flera år, och många finns idag publicerade som open source. Dokumentation, webbsidor, paketering och automatiserade publiceringsflöden har varit naturliga delar av arbetet med att göra dem tillgängliga och användbara för andra.

För mig handlar mjukvaruutveckling om hela produktens livscykel – från idé och tekniskt utforskande till implementation, publicering och fortsatt utveckling. AI har gett mig bättre förutsättningar att arbeta med den helheten som enskild utvecklare.

## Att hitta en balans

En av mina stora utmaningar har varit att hantera situationer där jag förbrukat min veckokvot för Codex och behövt vänta på att den återställs. När man vant sig vid en viss utvecklingstakt kan det vara frustrerande.

Det har samtidigt fått mig att reflektera över mitt arbetssätt. Jag kan fortfarande skriva kod själv och återfinna glädjen i det. Jag kan också fortsätta använda ChatGPT som bollplank för att utforska idéer, fördjupa min förståelse och planera kommande förändringar.

Jag tror att det är viktigt att hitta en balans mellan att själv programmera, resonera tillsammans med AI och låta agenter arbeta självständigt.

Det är en balans som även branschen behöver hitta. Om vi ensidigt fokuserar på att maximera produktionstakten med hjälp av agenter riskerar vi att förvandla utvecklingsarbetet till en kodfabrik.

Vi behöver fortfarande ägna tid åt att diskutera, förstå och planera det vi bygger. Den tid vi sparar på implementationen behöver inte nödvändigtvis användas till att producera ännu mer kod.

## Från egna projekt till utveckling i team

Trots mina erfarenheter av kodande agenter är jag mer försiktig med att låta dem göra omfattande förändringar i en befintlig kodbas som YourBrand, där många tidigare designbeslut och samband behöver beaktas.

Jag kan föreställa mig hur jag skulle använda AI taktiskt i ett befintligt system, genom att först förstå dess struktur, identifiera problem och införa tester, för att sedan gå vidare till riktade refaktoriseringar, buggfixar och ny funktionalitet.

Att utveckla på egen hand är dock inte samma sak som att utveckla tillsammans med andra. I mina egna projekt kan jag ompröva beslut och förändra riktningen när jag får nya insikter.

I ett team behöver man också koordinera arbetet och nå en gemensam förståelse för de problem som ska lösas. När implementationen går snabbare kan just detta bli en flaskhals.

En viktig fråga framöver är därför hur vi kan integrera AI i våra gemensamma utvecklingsprocesser, så att tekniken inte bara effektiviserar implementationen utan också hjälper oss att förstå och utveckla det vi bygger tillsammans.

## Avslutande tankar

När jag ser tillbaka på min resa med AI är det framför allt den kunskap jag har tillägnat mig och de nya områden jag har kunnat ge mig in på som jag värdesätter. Jag har kunnat förverkliga idéer och ta mig an projekt som tidigare hade varit svåra att genomföra på egen hand.

Mitt grundläggande förhållningssätt till mjukvaruutveckling har egentligen inte förändrats. Jag drivs fortfarande av viljan att förstå hur saker fungerar, att utforska olika lösningar och att bygga något som kan vara till nytta.

Det som har förändrats är mina förutsättningar att göra det.