---
title: När AI möter etablerade utvecklingsorganisationer
subtitle: Mot en mer verksamhetscentrerad programvaruutveckling
summary: >
  Utifrån mina erfarenheter av programvaruutveckling och
  mitt eget utforskande av AI reflekterar jag kring vad
  tekniken skulle kunna bidra med i etablerade utvecklingsteam
  och befintliga programvarusystem. Jag utforskar möjligheterna
  till förändrade arbetssätt, ökad verksamhetsförståelse och
  tydligare ansvarsområden, samt de tekniska, organisatoriska
  och mänskliga utmaningar som en sådan omställning kan innebära.
published: 2026-12-07
author: "Marina Sundström"
topics: [AI and development, Software engineering]
tags: [Agile, Organization]
language: sv
---

## Introduktion

Den här artikeln är resultatet av en tids reflektion kring mina erfarenheter inom programvaruutvecklingsbranschen och de insikter jag har fått genom att utforska och använda AI i mina egna projekt.

I takt med att AI har förändrat mitt eget sätt att utveckla programvara har jag också börjat reflektera över mina tidigare yrkeserfarenheter i ett nytt ljus. Det har väckt tankar kring hur vi bedriver och organiserar utvecklingsarbetet, hur utvecklarrollen skulle kunna förändras och vilka möjligheter och utmaningar vi står inför som bransch.

Jag har ännu inte haft möjlighet att utforska dessa nya arbetssätt i en etablerad utvecklingsorganisation. Artikeln är därför ett försök att utifrån mina samlade erfarenheter resonera kring hur AI skulle kunna påverka programvaruutvecklingen framöver, men också kring vilken utveckling jag själv skulle vilja se.

## Jag som utvecklare 

Som utvecklare har jag alltid uppskattat att arbeta nära verksamheten, tillsammans med kollegor och produktspecialister mot gemensamma mål. Det som motiverar mig är inte enbart programmeringen i sig, utan att förstå helheten och vad vi tillsammans försöker åstadkomma.

Jag har med tiden också blivit något av en generalist i mitt sätt att närma mig programvaruutveckling. Det har sin grund både i den breda roll som systemutvecklare som formade mig tidigt i karriären och i mitt långvariga intresse för att på egen hand utforska och utveckla programvara, för att lära mig nya saker och av ren nyfikenhet. I takt med att jag har breddat min tekniska kompetens har jag också blivit tryggare i min förmåga att självständigt utforska problem, utforma lösningar och omsätta idéer i praktiken.

Mitt intresse för programvaruutveckling sträcker sig också bortom själva utvecklandet av programvara. Jag har länge intresserat mig för hur vi bedriver och organiserar utvecklingsarbetet, hur våra verktyg formar våra arbetssätt och hur den tekniska utvecklingen öppnar för nya sätt att arbeta.

De senaste åren har jag dock ofta befunnit mig i vad jag skulle beskriva som kodcentrerade utvecklingsteam. Man får en user story som ska omsättas i kod, men verksamhetsfokuset och de konkreta, gemensamma målen har ofta hamnat i skymundan.

Samtidigt har förståelsen för verksamheten i stor utsträckning förväntats växa fram genom informella relationer. I tider av organisatorisk osäkerhet och förändring har förutsättningarna för att etablera dessa relationer inte alltid funnits.

Genom mitt eget utforskande av AI har jag börjat fundera över hur tekniken skulle kunna skapa förutsättningar för en mer verksamhetscentrerad programvaruutveckling. Ett arbetssätt som ligger nära det jag själv uppskattar och som jag tror att även andra utvecklare skulle kunna finna meningsfullt.

## Vad är AI?

AI, eller artificiell intelligens, är vetenskapligt sett ett brett begrepp. När många tänker på AI går tankarna kanske till science fiction och föreställningar om maskiner med eget medvetande och förmåga att fatta självständiga beslut. Mardrömsscenariot med Skynet i Terminator är ett sådant exempel. Dessa föreställningar förknippas ofta med det som kallas *Artificial General Intelligence* (AGI), även om generell intelligens inte nödvändigtvis förutsätter medvetande.

Inom teknikbranschen används AI också som ett brett marknadsföringsbegrepp för tekniker som innefattar algoritmer som löser problem på ett, ur användarens perspektiv, smart eller intelligent sätt.

När vi idag i vardagen pratar om AI syftar vi ofta på *generativ AI*, och i synnerhet stora språkmodeller (*Large Language Models*, LLM). Dessa modeller kan ta emot instruktioner i naturligt språk och generera svar som människor kan tolka och använda. Vi kan exempelvis be AI att skriva en berättelse, sammanställa information från olika källor eller generera programkod. Andra generativa modeller kan skapa bilder, ljud och video utifrån våra instruktioner.

Genom sin förmåga att bearbeta och tolka språk kan AI nyttjas inom en rad olika tillämpningar som marknaden just nu håller på att utforska. AI kan möjliggöra nya former av mänsklig interaktion i användargränssnitt, användas för att bearbeta information i bakomliggande system och hjälpa oss att utveckla och felsöka programvarulösningar.

Genom att kombinera språkmodeller med olika verktyg kan vi dessutom ge AI möjlighet att inhämta information, interagera med system och utföra uppgifter.

## Sätt att använda AI inom programvaruutveckling

När det kommer till programvaruutveckling finns det olika sätt att använda AI, beroende på hur vi interagerar med tekniken och i vilken utsträckning vi delegerar arbetet till den.

Jag vill här göra en distinktion mellan två övergripande arbetssätt: AI-assisterad utveckling och agentdriven utveckling.

### AI-assisterad utveckling

Vid AI-assisterad utveckling använder utvecklaren AI som ett stöd i sitt arbete. Det kan handla om att inhämta kunskap, resonera kring problem, utforska alternativa lösningar, generera kod eller få hjälp med felsökning.

Utvecklaren driver själv det praktiska arbetet och avgör hur det som AI genererar ska användas. Interaktionen kan exempelvis ske genom en konversation med en språkmodell eller genom AI-funktionalitet som är integrerad i utvecklingsmiljön.

### Agentdriven utveckling

Vid agentdriven utveckling delegerar utvecklaren i större utsträckning själva utförandet till AI-agenter.

En agent kan ges tillgång till en kodbas och olika verktyg för att självständigt inhämta information, analysera befintlig kod, modifiera filer, bygga programvara och utföra tester. Den kan arbeta iterativt med en uppgift och anpassa sitt arbete utifrån de resultat den får tillbaka.

Utvecklarens arbete handlar då i större utsträckning om att formulera problem, tillhandahålla kontext, vägleda arbetet och verifiera resultatet.

Det finns ingen skarp gräns mellan dessa arbetssätt. Agentdriven utveckling kan i en bredare bemärkelse också betraktas som AI-assisterad utveckling. I praktiken kan vi växla mellan olika sätt att använda AI beroende på uppgiftens karaktär och vilken grad av kontroll vi vill ha över utförandet.

## Arbetsflöden med AI

Det arbetsflöde som de flesta förmodligen förknippar med AI är att man skriver en fråga eller instruktion i en **chatt** och får ett svar tillbaka. Genom en konversation kan man successivt förtydliga sina tankar, ställa följdfrågor och bearbeta det som AI genererar.

När man **arbetar med agenter** sker interaktionen på ett liknande sätt, men istället för att enbart generera ett svar kan agenten också utföra arbete. Den rapporterar löpande vad den gör och man kan ge återkoppling, förtydliga instruktioner och styra processen medan arbetet pågår.

Man kan likna det vid en form av parprogrammering där man som utvecklare styr arbetets riktning, medan agenten i större utsträckning står för det praktiska utförandet.

En agent kan arbeta lokalt på din dator, med tillgång till kodbasen, utvecklingsmiljön och de verktyg som finns installerade där. Den kan också arbeta i en isolerad miljö i molnet, där den har tillgång till en egen uppsättning verktyg och resurser. Beroende på vilka verktyg och behörigheter agenten har kan den exempelvis modifiera filer, exekvera kommandon, bygga programvara och utföra tester.

AI behöver inte nödvändigtvis få detaljerade instruktioner om hur varje enskilt moment ska utföras. När något inte uttryckligen har specificerats kan AI göra egna antaganden utifrån den kontext som finns tillgänglig. Det innebär också att man som utvecklare behöver vara uppmärksam på vilka antaganden som görs och vilka beslut som delegeras till agenten.

Genom att formulera mål, snarare än detaljerade instruktioner, kan man låta agenten arbeta mer självständigt. Med tillgång till relevanta verktyg och återkoppling, exempelvis från kompilatorer och automatiserade tester, kan agenten iterativt arbeta mot ett önskat resultat.

Graden av självständighet kan därmed anpassas efter uppgiftens karaktär och hur mycket kontroll man som utvecklare vill ha över processen.

## Vad kan AI hjälpa till med?

Genom mitt eget utforskande av AI har jag successivt upptäckt hur tekniken kan användas i olika delar av utvecklingsprocessen. Det handlar inte enbart om att generera kod, utan om allt från kunskapsinhämtning och problemförståelse till implementation, kvalitetssäkring och vidareutveckling av befintliga lösningar.

I min tidigare artikel [Min resa med AI](/articles/min-resa-med-ai) beskriver jag hur mitt sätt att använda AI har utvecklats genom arbetet med mina egna projekt.

### Kunskapsinhämtning och lärande

AI kan fungera som ett stöd när man behöver sätta sig in i ett nytt tekniskt område, en ny teknik eller ett befintligt programvarusystem.

Genom dialog med AI kan man successivt bygga upp sin förståelse, ställa följdfrågor och relatera ny kunskap till sådant man redan känner till. Man kan också använda AI för att analysera befintlig kod och dokumentation, identifiera samband och förstå hur olika delar av ett system samverkar.

Detta är något jag själv har haft stor nytta av när jag har utforskat tekniska områden som jag tidigare haft begränsad erfarenhet av, exempelvis kompilatorteknik och utveckling av exekveringsmiljöer.

Det förutsätter dock ett aktivt förhållningssätt till kunskapsinhämtningen. Att AI kan ge oss ett svar innebär inte nödvändigtvis att vi har tillägnat oss kunskapen eller att svaret är korrekt.

### Problemförståelse och utforskande av lösningar

AI kan fungera som ett bollplank när man försöker förstå ett problem och resonera kring hur det skulle kunna lösas.

Man kan diskutera olika designalternativ, identifiera potentiella problem och resonera kring vilka konsekvenser olika tekniska beslut kan få. Med hjälp av agenter kan man dessutom omsätta idéer i prototyper och praktiskt utvärdera olika lösningar.

När det praktiska arbetet med att ta fram en implementation blir mindre tidskrävande förändras också förutsättningarna för ett utforskande arbetssätt. Man kan i större utsträckning prova sig fram, utvärdera resultatet och ompröva tidigare beslut.

Detta har varit en central del av mitt eget arbetssätt, inte minst i utvecklingen av programmeringsspråket Raven.

### Implementation och vidareutveckling

Med hjälp av AI-agenter kan man delegera stora delar av det praktiska implementationsarbetet.

Det kan handla om allt från mindre, avgränsade förändringar till implementation av funktionalitet som berör flera delar av ett programvarusystem.

AI kan också hjälpa utvecklaren att arbeta inom tekniska områden där den egna erfarenheten är mer begränsad. Det innebär inte att behovet av teknisk kunskap försvinner, men det kan sänka tröskeln för att arbeta över traditionella tekniska gränser.

I mina egna projekt har detta gett mig möjlighet att utveckla relativt omfattande programvarusystem på egen hand och lägga mer fokus på lösningarnas funktionalitet, utformning och helhet.

### Felsökning, testning och kvalitetssäkring

AI kan användas för att identifiera potentiella buggar, analysera felmeddelanden och undersöka orsakerna till problem i befintliga lösningar.

En agent kan också ges i uppgift att skriva och utföra tester, analysera resultaten och iterativt åtgärda de problem som identifieras.

Genom att formulera tydliga mål och ge agenten tillgång till verktyg som kan verifiera resultatet kan delar av detta arbete utföras relativt självständigt.

Jag har själv använt detta arbetssätt för att successivt stabilisera mina lösningar, förbättra testtäckningen och identifiera problem som annars hade kunnat vara tidskrävande att undersöka manuellt.

### Underhåll och kontinuerliga förbättringar

I ett befintligt programvarusystem finns det ofta behov av förbättringar som inte är direkt kopplade till utvecklingen av ny funktionalitet.

Det kan exempelvis handla om att refaktorera kod, åtgärda teknisk skuld, uppdatera beroenden, förbättra prestanda eller underhålla dokumentation.

Detta är arbete som i många organisationer behöver konkurrera om tid och resurser med utvecklingen av ny funktionalitet.

Med hjälp av AI skulle delar av detta arbete kunna bedrivas mer kontinuerligt, förutsatt att förändringarna kan verifieras och att det finns ett tydligt ansvar för lösningens långsiktiga kvalitet.

## Hur AI skulle kunna förändra utvecklingsprocessen

Om vi utgår från att AI kan bidra till en betydande produktivitetsökning inom programvaruutveckling blir nästa fråga hur vi som organisationer kan ta vara på den.

De arbetssätt och organisatoriska strukturer vi har idag har till stor del vuxit fram under andra tekniska förutsättningar. Hur vi planerar, bryter ned och fördelar arbetet har bland annat formats av den tid och arbetsinsats som krävs för att utveckla programvara.

När AI förändrar dessa förutsättningar tror jag att vi också behöver fundera över hur vi organiserar utvecklingsarbetet.

I mitt eget arbete med AI har jag kunnat arbeta i allt kortare cykler mellan problemformulering, utforskande, implementation och utvärdering. Utvecklingsprocessen formas i stor utsträckning av den kunskap jag tillägnar mig och de insikter som uppstår under arbetets gång.

Det har fått mig att fundera över hur ett motsvarande arbetssätt skulle kunna fungera i ett utvecklingsteam.

Istället för att i förväg bryta ned utvecklingsarbetet i enskilda implementationsuppgifter skulle man i större utsträckning kunna utgå från gemensamma mål och tydliga ansvarsområden. Utvecklarna skulle sedan, med hjälp av AI och i samarbete med varandra, kunna utforska hur dessa mål bäst kan uppnås.

Det skulle kunna innebära en förskjutning från att organisera själva utförandet av arbetet till att skapa förutsättningar för utvecklarna att bedriva det.

En sådan förändring skulle också kunna ge utvecklarna större utrymme att fokusera på verksamheten och programvarans helhet, snarare än på produktionen av kod som sådan.

## Är teknisk kompetens fortfarande relevant?

En fråga som ofta uppstår i diskussionen kring AI är huruvida teknisk kompetens fortfarande är relevant. Idag kan människor med begränsade eller inga tidigare kunskaper inom programmering utveckla fungerande programvara med hjälp av AI.

Det är i sig en fantastisk möjlighet. Men att generera en till synes fungerande programvara är inte detsamma som att utveckla en mogen och långsiktigt förvaltningsbar lösning. En etablerad programvara representerar ofta många års ackumulerad kunskap, användaråterkoppling och tekniska avvägningar. AI förändrar inte behovet av långsiktigt mänskligt engagemang och ägarskap.

Om man har en seriös ambition med det man bygger tror jag att man också behöver investera sig själv i det. Man behöver bygga upp en förståelse för lösningen, dess egenskaper och de beslut som ligger till grund för dess utformning. Det är inte något man helt och hållet kan delegera till AI.

Man behöver förstå den domän man arbetar inom, men också ha en förståelse för programvaruarkitektur, designprinciper och den teknik som används.

Det innebär inte nödvändigtvis att man behöver behärska varje programmeringsspråk eller varje teknisk detalj i implementationen. Med hjälp av AI kan man arbeta med tekniker och programmeringsspråk som man själv har begränsad praktisk erfarenhet av, samtidigt som man utifrån sin bredare tekniska kompetens kan resonera kring lösningens utformning och egenskaper.

Jag tror därför inte att teknisk kompetens blir mindre relevant, men att dess betydelse och karaktär kan förändras. Förmågan att förstå system, tillägna sig ny kunskap, göra tekniska avvägningar och bedöma det som AI producerar kan komma att spela en allt större roll.

AI kan också vara ett verktyg för att successivt förvärva den kompetens man saknar. Det förutsätter dock att man själv har ett intresse av att förstå det man utvecklar, snarare än att enbart förlita sig på att AI kan producera ett fungerande resultat.

## Vem organiserar utvecklingsarbetet?

En farhåga jag har är att organisationer som introducerar AI inom programvaruutveckling kommer att uppleva ett ökat behov av att styra och strukturera utvecklingsarbetet. När det blir möjligt att åstadkomma betydligt mer på kortare tid uppstår också frågor kring vad verksamheten faktiskt behöver och hur den ökade utvecklingskapaciteten bäst kan utnyttjas.

I flera av de utvecklingsmiljöer jag har arbetat i har projektledaren, ibland även i rollen som scrum master, i praktiken haft ett ansvar för att se till att utvecklarna har arbetsuppgifter och att deras tid används på ett så effektivt sätt som möjligt.

Jag tror att detta delvis är en naturlig konsekvens av hur utvecklarrollen har formats. Om utvecklarna inte är särskilt integrerade i verksamheten och huvudsakligen arbetar utifrån tilldelade uppgifter är det inte självklart att de själva har förutsättningar att identifiera vad som behöver göras härnäst.

En centraliserad backlog, där prioriteringen i praktiken huvudsakligen hanteras av projektledaren, kan också bidra till att förstärka detta beroende. Även om teamet formellt har möjlighet att påverka prioriteringen innebär det inte nödvändigtvis att utvecklarna aktivt deltar i den.

När man däremot har en god förståelse för verksamheten, dess behov och de gemensamma målen blir det lättare att orientera sig i utvecklingsarbetet och identifiera var man själv kan bidra bäst.

### Förutsättningarna för självständighet

Redan idag efterfrågar många arbetsgivare utvecklare som är självständiga och självgående. Det finns en förväntan på att man som utvecklare ska kunna orientera sig i organisationen, förstå sin roll och identifiera var man bäst kan bidra, även när de organisatoriska strukturerna inte är helt tydliga.

Min erfarenhet är att detta i stor utsträckning förutsätter en fungerande informell organisation. Genom relationer med kollegor och andra personer inom verksamheten förvärvar man successivt den kunskap och förståelse som krävs för att kunna agera självständigt.

De senaste årens uppsägningar, omorganisationer och organisatoriska osäkerhet har dock förändrat dessa förutsättningar. I avsaknad av en stabil formell organisation har de informella strukturerna inte alltid kunnat fylla sin funktion när det gäller att introducera och integrera nya medarbetare.

Det har därmed kunnat uppstå en situation där utvecklare förväntas vara självgående utan att ha fått möjlighet att förvärva den verksamhetskunskap och förståelse för det organisatoriska sammanhang som självständigheten förutsätter.

Jag tror att detta är viktigt att ha i åtanke när vi diskuterar hur utvecklare skulle kunna ta ett större ansvar för organiseringen av sitt arbete med hjälp av AI. Det räcker inte att ge människor nya verktyg och ett större mandat om de samtidigt saknar det sammanhang inom vilket de förväntas agera.

### Förändrade förutsättningar för planering och prioritering

En annan aspekt av att arbeta med AI är att utvecklingskapaciteten inte nödvändigtvis är konstant. I mitt eget arbete har exempelvis användningskvoter påverkat hur mycket jag har kunnat använda AI-agenter under en given tidsperiod.

Det innebär att man behöver vara selektiv i hur man använder de resurser som finns tillgängliga och kunna anpassa sitt arbete efter rådande förutsättningar. När tillgången till agenter är begränsad kan man istället ägna tid åt exempelvis kunskapsinhämtning, verksamhetsdialog, granskning eller manuell utveckling.

Om ansvaret för att optimera utvecklarnas tid huvudsakligen ligger hos projektledaren tror jag att detta skulle kunna göra dennes uppgift ännu mer komplex.

Samtidigt uppstår kontinuerligt nya insikter och möjligheter när utvecklare arbetar med AI. Det kan handla om förbättringar av befintlig funktionalitet, tekniska problem som behöver åtgärdas eller alternativa sätt att tillgodose verksamhetens behov.

Jag tror därför att det finns anledning att ompröva hur vi organiserar och prioriterar utvecklingsarbetet.

### Mot en ökad självorganisering

Genom en djupare integration med verksamheten, tydliga gemensamma mål, definierade ansvarsområden och mandat tror jag att utvecklarna i större utsträckning själva skulle kunna identifiera, prioritera och koordinera sitt arbete.

Det förutsätter dock att utvecklarna ges möjlighet att förvärva den verksamhetskunskap som krävs. Som jag tidigare varit inne på har de senaste årens organisatoriska osäkerhet och förändringar inte alltid gett förutsättningar för detta, särskilt i organisationer där kunskapsöverföringen i stor utsträckning bygger på informella relationer.

Projektledningens fokus skulle i större utsträckning kunna ligga på att skapa förutsättningar för samarbete, koordinera arbetet med verksamheten och undanröja organisatoriska hinder, snarare än att kontinuerligt strukturera och fördela utvecklarnas arbetsuppgifter.

Det handlar inte om att frikoppla utvecklarna från verksamhetens mål och prioriteringar, utan om att i mindre utsträckning göra utvecklingsarbetet beroende av verksamhetens och projektledningens förmåga att kontinuerligt definiera nya arbetsuppgifter.

Det är också här jag ser en möjlighet för AI att bidra till en ökad agilitet i utvecklingsteamen. Inte genom att effektivisera efterlevnaden av en befintlig process, utan genom att ge utvecklarna bättre förutsättningar att själva anpassa arbetet efter rådande förutsättningar och de insikter som uppstår under utvecklingens gång.

## Skapa gemensam förståelse bortom koden

Om vi ska kunna ta tillvara de möjligheter som AI erbjuder tror jag att vi också behöver ompröva vår syn på vad som utgör produktivt utvecklingsarbete.

Vi behöver acceptera att en betydande del av utvecklarens arbetstid inte nödvändigtvis går åt till att skriva eller generera kod. Istället skulle mer tid kunna ägnas åt att tillsammans med kollegor och produktspecialister skapa en gemensam förståelse för verksamheten, produkten och de mål och syften som driver utvecklingsarbetet.

Det kan handla om att diskutera verksamhetens behov, resonera kring systemdesign och tillsammans utforska alternativa lösningar.

Resultatet av detta arbete behöver inte alltid vara kod. Det kan lika gärna vara en domänmodell, ett diagram, en skiss av ett användargränssnitt, en beskrivning av ett arbetsflöde eller någon annan form av prototyp som hjälper oss att konkretisera våra tankar och skapa en gemensam förståelse för vad vi vill åstadkomma.

Med hjälp av AI kan vi sedan relativt snabbt omsätta dessa idéer i fungerande implementationer när det finns anledning att göra det. Vi kan utvärdera resultatet tillsammans och låta de insikter vi får forma det fortsatta arbetet.

När AI gör det möjligt för enskilda utvecklare att arbeta snabbare tror jag att det blir allt viktigare att investera tid i den gemensamma förståelsen. Annars riskerar den individuella produktiviteten att öka snabbare än teamets förmåga att samordna sitt arbete.

Jag ser här en möjlighet att göra programvaruutvecklingen till en mer gemensam och utforskande process, där utvecklarna tillsammans med verksamheten formar lösningen, snarare än att var och en sitter isolerad och implementerar tilldelade arbetsuppgifter.

Det förutsätter dock att organisationen också värdesätter detta arbete och inte enbart betraktar mängden producerad kod eller antalet slutförda arbetsuppgifter som ett mått på produktivitet.

## Ett utvecklardrivet införande av AI

Jag tror att införandet av AI i utvecklingsarbetet i stor utsträckning behöver drivas av utvecklarna själva.

Snarare än att organisationen på förhand definierar hur AI ska användas skulle utvecklarna kunna ges förutsättningar att utforska tekniken, utvärdera olika arbetssätt och tillsammans identifiera hur den kan bidra till deras gemensamma arbete.

Alla utvecklare behöver inte använda AI på samma sätt eller i samma utsträckning. Vi har olika kompetenser, erfarenheter, drivkrafter och förhållningssätt till programvaruutveckling. Det som fungerar väl för en person behöver inte nödvändigtvis fungera lika väl för en annan.

Genom att dela erfarenheter och diskutera vad som fungerar skulle teamet successivt kunna utveckla gemensamma arbetssätt. Organisationens roll blir då att skapa förutsättningar för detta utforskande och etablera de ramar som behövs för att säkerställa kvalitet, säkerhet och ansvar.

Det ligger nära det jag tidigare resonerat kring när det gäller organiseringen av utvecklingsarbetet. Om vi vill skapa mer självorganiserande och agila utvecklingsteam behöver vi också ge dem inflytande över hur de använder sina verktyg och utvecklar sina arbetsprocesser.

Jag tror därför att även införandet av AI behöver vara en iterativ och utforskande process, där arbetssättet växer fram genom praktiska erfarenheter snarare än genom en på förhand definierad metodik.

## Från teknisk specialisering till verksamhetsorientering

Programvaruutvecklingsbranschen är idag i stor utsträckning organiserad kring teknisk specialisering. Utvecklare kategoriseras utifrån programmeringsspråk, ramverk och tekniska plattformar. Detta är särskilt påtagligt inom konsultbranschen, där kompetens behöver matchas mot specifika behov.

Min upplevelse är att arbetsgivare under de senaste åren har blivit mer specifika i sina kompetenskrav. I en stabil organisation med goda förutsättningar för att integrera nya medarbetare tror jag att det finns större utrymme för generalister att successivt forma sin roll utifrån verksamhetens behov.

Vi har tidigare sett hur tekniska abstraktioner har förändrat vårt sätt att utveckla programvara. Verktyg som React och Angular har exempelvis gjort det möjligt att lägga mindre fokus på de bakomliggande mekanismerna för interaktivitet och istället fokusera på användargränssnittets beteende.

Jag ser en liknande, men betydligt mer omfattande, möjlighet med AI. Min upplevelse är att utvecklare ofta tenderar att betrakta verksamheten genom koden, delvis som en konsekvens av den kognitiva belastning som implementationsarbetet innebär. Genom att delegera delar av detta arbete till AI kan vi i större utsträckning resonera kring problemen på en högre abstraktionsnivå och ägna mer uppmärksamhet åt att förstå dem.

Samtidigt sänker AI trösklarna mellan olika tekniska kompetensområden. Genom att följa och granska det arbete som AI utför kan man successivt tillägna sig ny kunskap och utveckla en bredare teknisk kompetens.

Det innebär inte att behovet av tekniska specialister försvinner. Däremot skulle specialiseringen i större utsträckning kunna handla om kunskap och ansvar, snarare än om vem som praktiskt kan utföra en viss typ av implementation.

Jag tror att detta också skulle kunna göra programvaruutvecklingen till ett mer socialt arbete, där en större del av utvecklarens uppmärksamhet riktas mot verksamheten och dialogen med de människor vars behov programvaran ska tillgodose.

## Yrkesidentitet och olika drivkrafter

Vi behöver också ta hänsyn till att utvecklare har olika drivkrafter och förhållningssätt till sitt yrke.

För många är själva programmeringen en central del av yrkesidentiteten. Det är i det praktiska hantverket som man finner glädje, mening och yrkesstolthet. Alla delar inte nödvändigtvis min ambition att förflytta fokus från programmeringen till verksamheten och lösningen som helhet.

Min upplevelse av svenska arbetsmiljöer är också att människors känsla av tillhörighet ofta är nära förknippad med den funktion de fyller i organisationen. När AI förändrar denna funktion kan det därför också påverka människors känsla av betydelse, tillhörighet och värdighet.

Vi behöver ha förståelse för att det kan finnas ett motstånd mot en sådan förändring. Det som för vissa upplevs som en möjlighet kan för andra upplevas som en förlust.

Samtidigt innebär inte all användning av AI att man överlåter implementationen till agenter. Som jag tidigare beskrivit finns det olika sätt att använda tekniken och olika grader av delegering.

Jag tror därför att det är viktigt att utvecklarna själva får möjlighet att utforska tekniken och hitta meningsfulla sätt att använda den, både individuellt och tillsammans med sina kollegor.

## En parallell till införandet av agila arbetssätt

Jag ser vissa paralleller mellan införandet av AI och införandet av agila arbetssätt inom programvaruutveckling.

För mig är agilitet inte i första hand en fråga om att följa en viss metodik eller ett visst ramverk. Jag ser det snarare som en kvalitativ egenskap hos ett team och dess sätt att arbeta – dess förmåga att anpassa sig till förändrade förutsättningar, ny kunskap och de insikter som uppstår under utvecklingsarbetets gång.

Min erfarenhet är att organisationer kan anamma agila metoder och begrepp utan att för den skull förändra de underliggande strukturer som styr hur arbetet organiseras och hur beslut fattas.

Jag tror att vi riskerar att möta en liknande utmaning vid införandet av AI. Vi kan introducera tekniken och effektivisera det befintliga arbetssättet utan att egentligen ta tillvara möjligheten att förändra det.

Samtidigt ser jag en möjlighet för AI att skapa bättre förutsättningar för just den anpassningsförmåga som agil programvaruutveckling eftersträvar. När det blir enklare att utforska lösningar, utvärdera resultat och ompröva tidigare beslut skulle utvecklingsarbetet i större utsträckning kunna formas av den kunskap som uppstår under arbetets gång.

Det förutsätter dock att utvecklingsteamen också har ett organisatoriskt handlingsutrymme att göra det.

## Avslutande reflektioner

Genom mitt eget utforskande av AI har jag fått möjlighet att utveckla ett arbetssätt som ligger nära det sätt jag länge har velat arbeta på som utvecklare.

För mig ligger den stora potentialen med AI inte enbart i att vi kan utveckla programvara snabbare, utan i att vi kan förändra vad vi ägnar vår tid och uppmärksamhet åt. Vi skulle kunna komma närmare verksamheten, fördjupa vår kunskap och tillsammans utforska och utveckla lösningar utifrån gemensamma mål.

Min förhoppning är att AI ska bidra till en mer verksamhetscentrerad programvaruutveckling, där teknisk kompetens, mänskligt samarbete och förståelse för helheten får en allt större betydelse.

Det är dock inte ett självklart utfall. AI kan lika gärna komma att förstärka befintliga arbetssätt och organisatoriska strukturer som att skapa förutsättningar för nya.

Jag tror därför att vi behöver närma oss införandet av AI med ett utforskande förhållningssätt. Vi behöver ge utvecklarna utrymme att tillsammans upptäcka teknikens möjligheter och successivt forma sina arbetssätt utifrån de erfarenheter de gör.

Kanske är den mest intressanta frågan inte hur mycket mer kod vi kan producera med hjälp av AI, utan vad vi tillsammans kan åstadkomma när produktionen av kod inte längre behöver stå i centrum för utvecklingsarbetet.