---
title: Mina erfarenheter av Azure
summary: >
  I denna artikel berättar jag om min resa som systemutvecklare
  med Azure, från mina första experiment till mina erfarenheter
  av att bygga molnbaserade och distribuerade system, både i
  yrkeslivet och genom egna projekt.
published: 2026-12-06
author: "Marina Sundström"
topics: [Software architecture, Distributed systems]
tags: [Azure, Cloud]
language: sv
cv:
  YourBrand cloud rewrite: "independent:yourbrand-cloud"
  Turistguide för Windows Phone: "independent:tour-guide"
---

Jag är systemutvecklare och har under många år arbetat med Azure, både i yrkeslivet och genom egna projekt. Mitt intresse ligger framför allt i att bygga system och förstå hur molntjänster kan nyttjas som delar av en systemarkitektur.

I den här artikeln berättar jag om mina erfarenheter, från de första experimenten fram till idag, för att ge potentiella arbetsgivare, rekryterare och andra intresserade en bild av mina kunskaper.

## Bakgrund

Jag har inga Azure-certifieringar och skulle inte beskriva mig som Azure-specialist, men har genom praktisk erfarenhet förvärvat en god generell förståelse för plattformen.

I yrkeslivet har jag arbetat med distribuerade system och integrationer mellan produkter och tjänster, ofta utan att själv ansvara för den underliggande infrastrukturen.

Det som kanske särskiljer min erfarenhet är växelverkan mellan yrkeslivet och mina egna projekt. Jag har omsatt lärdomar från arbetet i egna lösningar och tagit med mig kunskaper tillbaka in i yrkeslivet. Min nyfikenhet har fått mig att utforska teknik även utanför ramarna för min utvecklarroll.

## Min första kontakt med Azure (2012–2013)

Jag började utforska Azure, eller Windows Azure som det hette då, runt 2012–2013. Microsoft hade uppdaterat användargränssnittet för att följa Metro-stilen och introducerat nya tjänster för att underlätta utvecklingen av backends för Windows Phone-appar. Det väckte mitt intresse eftersom jag själv hade en Windows Phone.

Jag minns att jag gick igenom Microsofts guide för Azure Mobile Services, där man fick lära sig att bygga en backend i en hostad Node.js-miljö. Backend-as-a-Service (BaaS) var ett populärt koncept vid den här tiden. Man kunde skriva JavaScript för CRUD-operationer direkt i Azure-portalen.

Så här kunde en insert-operation implementeras:

```javascript
function insert(item, user, request) {
    item.userId = user.userId;
    request.execute();
}
```

Mobile Services erbjöd en abstraktion för att hantera data i tabeller utan att man behövde arbeta direkt mot den underliggande SQL-databasen. Jag minns dock att det var ganska klöddigt att arbeta med deras JavaScript-API.

> Man ska komma ihåg att detta var precis när den moderna webbutvecklingen började ta form. Node.js var fortfarande en relativt ung teknik och TypeScript hade introducerats så sent som hösten 2012.

Jag tyckte framför allt om att utforska programvarudesign och bygga appar med Metro-gränssnittet. Modern webbutveckling, särskilt interaktivitet på klientsidan, var däremot relativt nytt för mig, även om jag tidigare arbetat med ASP.NET Web Forms.

Kort därefter började jag utforska Windows Azure Web Sites, en föregångare till dagens Azure App Service.

Under 2013, efter högskolan och medan jag sökte jobb, utvecklade jag en turistguide för Windows Phone 8 som använde geofencing för att presentera information baserat på användarens geografiska position. Till appen utvecklade jag en backend i ASP.NET MVC med en SQL Server-databas.

Jag visade till och med upp projektet på en arbetsintervju. Det blev aldrig något mer av det, men det var nog mitt första riktiga molnprojekt.

Därefter hamnade fokuset på jobb och annat.

## Min återintroduktion till Azure (2015)

Runt 2015 återupptog jag mitt utforskande av Azure i samband med introduktionen av den nya Azure-portalen. Jag var imponerad av hur plattformen hade utvecklats.

Jag experimenterade med att skapa och konfigurera resurser, framför allt Web Apps för webbapplikationer utvecklade i C# samt SQL-databaser. Jag kan även ha satt upp publicering via Visual Studio Online (numera Azure DevOps). Mitt utforskande sträckte sig dock inte mycket längre än så.

Jag hade ännu ingen enhetlig bild av molnet och dess möjligheter. Även om tekniken intresserade mig såg jag ingen direkt vinning med att använda Azure i mina egna projekt.

På min dåvarande arbetsplats använde vi inte heller några molntjänster. Användningen av molnet var fortfarande ganska ifrågasatt, inte minst när det gällde datasäkerhet och kontrollen över den egna informationen.

## Tidig exponering i yrkeslivet (2016)

Min första kontakt med Azure i yrkeslivet var 2016, då jag fick se hur en Silverlight-applikation publicerades på Azure. Byggsystemet producerade ett paket som laddades upp via Azure-portalen. Det var inget mer avancerat än så.

## Egna experiment med IoT (2017–2018)

Under min tid som konsult på Axis 2017 kom jag i kontakt med IoT (Internet of Things) genom arbetet med deras system för passerkontroll. Det inspirerade mig att påbörja ett eget projekt, Access Control, där jag ville utforska utvecklingen av distribuerade system och lära mig mer om Azure.

Jag satte ihop egen hårdvara kring en Raspberry Pi, med bland annat en magnetsensor och en RFID-läsare, för att simulera en dörrvakt. Med erfarenheterna från Axis som utgångspunkt modellerade jag domänen och utvecklade mjukvaran i C# och .NET.

Till detta utvecklade jag ett webbgränssnitt i Blazor, en separat webbtjänst i ASP.NET Core och en mobilapp i Xamarin.Forms.

Händelser från dörrvakten sparades i en databas och presenterades i en händelselogg som uppdaterades i realtid genom SignalR. Via webbgränssnittet och mobilappen kunde man administrera systemet samt larma på och av. Webbtjänsten skickade även pushnotiser till mobilappen om dörren öppnades utan att först ha avlarmats.

Jag satte själv upp och konfigurerade resurserna i Azure:

- **Azure Web Apps** – för att hosta webbgränssnittet och webbtjänsten.
- **Azure IoT Hub** – för att ansluta och kommunicera med Raspberry Pi.
- **Azure Event Hubs** – för att förmedla händelser från Raspberry Pi till webbtjänsten.
- **Azure Notification Hubs** – för att skicka pushnotiser till mobilappen.

Till skillnad från mina tidigare experiment använde jag här flera Azure-tjänster som samverkande delar av ett distribuerat system.

I efterhand har jag insett att Azure Service Bus hade kunnat vara ett bättre val för delar av meddelandehanteringen. Event Hubs är främst avsett för insamling och strömning av stora mängder händelsedata, medan Service Bus lämpar sig bättre för tillförlitlig meddelandekommunikation mellan tjänster. Den distinktionen hade jag inte riktigt förstått vid den här tiden.

Under 2019 publicerade jag projektet som öppen källkod på GitHub och dokumenterade hur hårdvaran och molntjänsterna skulle konfigureras.

Jag återvände till projektet 2021, då jag uppgraderade det till .NET 5, omstrukturerade koden enligt principerna för Clean Architecture och introducerade Microsoft Tye för lokal orkestrering av tjänsterna. Det var ett tidigt steg i mitt utforskande av hur man kan förbättra utvecklarupplevelsen i distribuerade system.

Jag har tidigare skrivit om projektet i artikeln [Project Highlight: Access Control](https://www.sundstrom.dev/articles/access-control).

## YourBrand (2021)

Mitt sidoprojekt YourBrand, som började ta form under 2021, har haft stor betydelse för min utveckling som systemutvecklare. Det bestod ursprungligen av flera separata projekt för bland annat produktkatalog, försäljning, ekonomi och projekthantering, som successivt växte samman till en större verksamhetsplattform med tillhörande e-handel.

Genom YourBrand har jag utforskat programvaruarkitektur, design, domänmodellering och användarupplevelse utifrån konkreta verksamhetsscenarier. Att modellera en verksamhet har också varit ett sätt för mig att förstå hur den fungerar.

Det var genom detta projekt som jag lärde mig att bygga distribuerade, meddelandedrivna system, med särskilt fokus på händelsedriven arkitektur (Event-Driven Architecture). Jag lärde mig även att arbeta med Docker och RabbitMQ, och började använda MassTransit för kommunikationen mellan tjänster.

Under 2022 bröt jag ut e-handelsdelarna i ett separat projekt, [eShop](https://github.com/marinasundstrom/eshop), där jag vidareutvecklade bland annat produktkatalog, orderhantering, kundrelationer och lagerhantering.

Den [aktuella kodbasen för YourBrand](https://github.com/marinasundstrom/yourbrand) innehåller återigen de olika verksamhetsmodulerna, tillsammans med många av de förbättringar jag gjort genom åren.

## Ett hackathon med Azure (2022)

Under 2022 började jag arbeta på ett större konsultbolag. Innan jag kastades in i ett omfattande kundprojekt, som konsultbolaget var med och drev, deltog jag i ett internt hackathon.

Inför detta hade företaget anordnat en serie workshops om Azure. Jag började precis i tid för den sista, som var en introduktion till **Azure Functions**.

Serverless functions var fortfarande ett populärt koncept, inte minst på grund av kostnadsmodellen. Mycket av diskussionen kring molnarkitektur handlade då om mikrotjänster och serverless. Jag såg dock ingen konkret användning för Azure Functions i den typ av systemutveckling jag själv hade riktat in mig på.

Under hackathonet var ett av kraven att använda någon Azure-tjänst. Trots de utmaningar vi stötte på lyckades mitt team leverera en fungerande helhetslösning.

Med kod och erfarenheter från YourBrand kunde jag bidra med stommen till en webbapplikation i Blazor med MudBlazor, som en annan person i teamet sedan gjorde ett bra jobb med att vidareutveckla.

Själv satte jag upp en ASP.NET Core-applikation i **Azure App Service** med en tillhörande **SQL-databas**. Vi använde även **Azure Active Directory (numera Microsoft Entra ID)** för autentisering.

Vi vann faktiskt hackathonet, mycket tack vare att vi imponerade med att ha utvecklat och satt upp en fungerande end-to-end-lösning i Azure på bara två dagar.

## Azure i ett större kundprojekt (2022)

Kort därefter började jag arbeta i det kundprojekt där jag skulle få min första mer omfattande yrkeserfarenhet av att utveckla mot Azure.

Mitt team ansvarade för en tjänst i ett större system. Vår frontend i Angular och backend i ASP.NET Core hostades i Azure. Jag hade själv tillgång till Azure-portalen, om än med begränsade behörigheter.

Det var ett förnyelseprojekt med ambitionen att bygga ett nytt system baserat på en mikrotjänstarkitektur. Det fanns gemensamma tjänster för exempelvis kunddata, liksom tjänster som kontinuerligt importerade data från befintliga system.

För den asynkrona kommunikationen mellan tjänsterna användes **Azure Service Bus**, med MassTransit som abstraktionslager i applikationskoden. Tack vare YourBrand var både den meddelandedrivna arkitekturen och MassTransit sedan tidigare bekanta för mig. Det nya var att använda Azure Service Bus i stället för RabbitMQ som underliggande infrastruktur.

Jag minns att jag hade viss kritik mot hur enformigt tjänsterna var strukturerade. I efterhand har jag dock fått en större förståelse för värdet av standardisering i större leveransprojekt. En gemensam och igenkännbar struktur underlättar vidareutvecklingen och gör det enklare för utvecklare att röra sig mellan team och tjänster. Jag har senare kunnat se hur jag själv efterliknat detta i YourBrand, på gott och ont.

En annan utmaning var att utveckling och felsökning av tjänsterna ofta krävde tillgång till data från testmiljön. För att köra en lokal instans av vår applikation i samverkan med andra tjänster behövde man ansluta till testmiljöns Service Bus. Det fanns möjlighet att mocka data på tjänstenivå, men det var inget jag lyckades utforska närmare inom ramen för uppdraget.

Detta fick mig att börja fundera mer på utvecklarupplevelsen i distribuerade system.

## CDON (2022)

Under anställningsprocessen på CDON fick jag möjlighet att visa upp mitt sidoprojekt [eShop](https://github.com/marinasundstrom/eshop), en specialiserad version av YourBrand med fokus på e-handel. Projektet byggde på en tjänsteorienterad arkitektur med bland annat produktkatalog, orderhantering, kundrelationer och lagerhantering, samt ett administrationsgränssnitt i Blazor.

Jag började på CDON i slutet av november 2022 och blev kort därefter uppsagd i samband med ett varsel. Under den korta tid jag var där hann jag dock få en hel del erfarenhet av hur de använde Azure.

Deras system byggde på en arkitektur med så kallade *refiners*, implementerade med **Azure Functions**. Tanken var att bearbetningen av produktdata skedde genom en pipeline där varje funktion hade ett specifikt ansvar, exempelvis att berika en produkt med ytterligare information.

Jag fick göra ändringar i några av dessa funktioner för att tillgängliggöra ny information från datateamet på produktsidan.

Arkitekturen hade tagits fram av ett externt konsultbolag och kritiserades internt eftersom ny funktionalitet ofta krävde ändringar på flera ställen och komplicerade deployment. Det visade mig hur en tekniskt elegant arkitektur kan vara svår att vidareutveckla i en organisation som rör sig så snabbt som CDON. Numera bygger deras lösning inte längre på denna arkitektur.

Det var också vid den här tiden som jag började reflektera över mina egna kunskaper inom Azure. Jag såg hur utvecklare arbetade mot olika Azure-tjänster utan att nödvändigtvis själva konfigurera dem. Jag ville förstå mer av infrastrukturen bakom applikationerna och själv kunna sätta upp de resurser som behövdes.

Detta ledde till att jag senare tog mig an att skriva om YourBrand med Azure som målplattform.

## YourBrand skrivs om för Azure (2023)

Under min tid på Telavox upptäckte jag hur man med GitHub Actions kunde automatisera publiceringen till Azure Container Apps och köra applikationer i stort sett kostnadsfritt vid låg belastning. Efter att ha experimenterat med detta ägnade jag sommarledigheten åt att skriva om e-handelsscenariot i YourBrand med Azure som målplattform.

Jag utgick från mitt tidigare eShop-projekt, men valde att bygga upp en ny lösning med modernare teknik och bättre förutsättningar för molndrift.

Systemet bestod av en försäljningssite, ett administrationsgränssnitt och separata tjänster för bland annat produktkatalog, kundvagnar och försäljning. Dessa kördes som **Azure Container Apps** med tillhörande resurser:

- **Azure SQL Database** – för datalagring.
- **Azure Service Bus** – för asynkron kommunikation mellan tjänsterna.
- **Azure Blob Storage** – för objektlagring.
- **Microsoft Entra ID** – för identitetshantering och autentisering.
- **Azure Container Registry** – för lagring av Docker-images.
- **Azure App Configuration** – för centraliserad konfiguration.
- **Azure Key Vault** – för hantering av hemligheter.

En viktig aspekt var att behålla en fungerande lokal utvecklingsmiljö som var oberoende av Azure. MassTransit gjorde det exempelvis möjligt att använda RabbitMQ lokalt och Azure Service Bus i molnet.

Jag satte upp CI/CD med GitHub Actions för att bygga Docker-images och publicera dem till Azure Container Apps. Varje tjänst hade ett eget workflow, som kunde köras när filer i dess katalog ändrades.

En stor del av arbetet handlade om att konfigurera identiteter och behörigheter mellan resurserna. Jag använde systemtilldelade Managed Identities och tilldelade roller för åtkomst till bland annat Container Registry, Service Bus, Key Vault och databaserna. Det gav mig en betydligt bättre förståelse för hur identitetshantering och åtkomstkontroll fungerar i Azure.

Jag konfigurerade även automatisk skalning så att instanser bara kördes när de behövdes, inklusive skalningsregler baserade på meddelanden i Azure Service Bus.

När jag behövde sätta upp resurserna på nytt fick jag anledning att dokumentera konfigurationen. Jag började också utforska **Bicep** för att definiera infrastrukturen som kod (Infrastructure as Code), och experimenterade med mallar för att skapa resurser. Mycket av konfigurationen skedde dock fortfarande manuellt, vilket samtidigt gav mig en bättre förståelse för resursernas beroenden.

Jag fick också återigen uppleva hur programvarudesign kan påverka ett systems beteende och därmed dess driftskostnader. En funktion som jag hade implementerat för att regelbundet polla en databas ledde till oväntat höga kostnader. Microsoft var tillmötesgående och skrev av merparten av kostnaden, som annars hade blivit betydande för ett sidoprojekt. Det är en erfarenhet som gjort mig mer uppmärksam på kostnadskonsekvenserna av olika designval i molnet.

Projektet blev ett omfattande experiment, men jag insåg efter hand att det skulle kräva mycket arbete att återskapa all funktionalitet från eShop. Kostnaderna för att köra hela systemet i Azure var också svåra att motivera för ett sidoprojekt.

Under 2024 valde jag därför att återgå till den ursprungliga YourBrand-kodbasen och successivt föra tillbaka funktionalitet från de andra projekten.

Den [Azure-anpassade versionen av YourBrand](https://github.com/marinasundstrom/yourbrand_new_old) finns fortfarande tillgänglig på GitHub, tillsammans med dokumentation för hur miljön konfigurerades och driftsattes.

## Insikter kring Developer Experience

Erfarenheterna från kundprojektet 2022 fick mig att reflektera över vikten av en god utvecklarupplevelse (Developer Experience, DX) i distribuerade system.

I YourBrand införde jag Docker Compose och Service Discovery för att skapa en väldefinierad lokal utvecklingsmiljö, oberoende av gemensamma testmiljöer.

Verktyg som Docker, Microsoft Aspire och Bicep gör det enklare att definiera reproducerbara miljöer, minska behovet av manuell konfiguration och korta tiden för onboarding av nya utvecklare.

Tydliga ansvarsområden, informationsägarskap och väldefinierade gränssnitt gör det dessutom enklare att mocka externa beroenden.

En god utvecklarupplevelse är alltså inte bara en fråga om infrastruktur och verktyg, utan också om programvaruarkitektur och design.

## Var befinner jag mig idag?

Jag har erfarenhet av att utveckla mot befintlig molninfrastruktur i större verksamheter och att självständigt sätta upp, konfigurera och driftsätta distribuerade system i Azure.

Mina praktiska erfarenheter omfattar applikationshosting, meddelandehantering, datalagring, identitetshantering, containerisering, automatiserad deployment och skalning.

Framför allt har jag fått en förståelse för värdet av hanterade molntjänster och hur arkitektoniska val påverkar underhållbarhet, utvecklarupplevelse och driftskostnader. Det är kunskaper jag tar med mig när jag bygger nya system och utforskar nya delar av plattformen.
