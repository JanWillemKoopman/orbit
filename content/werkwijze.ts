// Teksten van de pagina Werkwijze (/werkwijze): een hero, een introductie, een overzicht van de tien stappen
// en per stap een titel, een pakkende regel (aanloop, groot) en een korte toelichting (tekst, klein).
//
// Elke stap zegt drie dingen: wat er gebeurt, wie het doet (jij, je klant of Orbit) en wat het je bureau
// oplevert. Wat hier staat, doet de app nu al en is nagelopen in de procesdocumentatie en de code van
// orbit-engine: het onderzoek van ongeveer tien minuten, Klant onboarding, dertig vragen per onderwerp met
// herhalingen en een marge, het contentplan met contentmix, hooguit acht vragen per pagina, de deellink
// zonder account, de controles in code, kopiëren en live melden, de hermeting na 14 en 28 dagen en het
// maandverslag, de dertien kernvragen van Klant onboarding, de maandmeting (een schakelaar, standaard uit),
// waarom concurrenten wel genoemd worden, de voorgestelde links vanaf bestaande pagina's en de kijker. Er staan
// geen verzonnen cijfers of tijdwinst in. Het voorbeeld, Lindeman Warmte, is het fictieve doorlopende voorbeeld
// uit de procesdocumentatie en staat ook in de beelden op de homepage; 'Stel dat' in stap 1 maakt dat duidelijk.

// `wie` staat als label naast het nummer van de stap: wie het werk in deze stap doet.
export type Wie = 'Orbit' | 'Jij' | 'Je klant' | 'Jij en je klant'
export type Stap = { nr: number; wie: Wie; id: string; titel: string; aanloop: string; tekst: string }

// `title` is de korte naam van de pagina; `zoektitel` en `description` staan in de zoekresultaten en bij een
// gedeelde link. Richtlijn: de titel hooguit 60 tekens, de omschrijving hooguit 158.
export const meta = {
  title: 'Werkwijze',
  zoektitel: 'Zo werkt Orbit: van AI-meting tot maandverslag in 10 stappen',
  description:
    'Onderzoek van je klant in tien minuten, een meting in ChatGPT, een contentplan, pagina’s en elke maand een verslag met de naam van je bureau.',
}

export const hero = {
  eyebrow: 'Werkwijze',
  title: 'Een nieuwe klant in Orbit, stap voor stap',
}

// Introductie tussen de hero en het overzicht: het vetgedrukte deel in het wit, de rest in grijs.
export const intro = {
  strong: 'Orbit doet het onderzoek, de metingen en het schrijfwerk.',
  rest: 'Jij kiest de onderwerpen en keurt de teksten goed. Je klant vult aan wat alleen het bedrijf zelf weet.',
}

// Kop boven het overzicht van de tien stappen, direct onder de introductie.
// Het overzicht is in twee groepen verdeeld, zoals de kringloop in de app: stap 1 tot en met 3 doe je één
// keer per klant, stap 4 tot en met 10 elke maand opnieuw. `tot` is het nummer van de laatste stap van de groep.
export const overzicht = {
  titel: 'De tien stappen',
  groepen: [
    { titel: 'Eén keer per klant', tot: 3 },
    { titel: 'Elke maand', tot: 10 },
  ],
}

export const stappen: Stap[] = [
  {
    nr: 1,
    wie: 'Orbit',
    id: 'klant-toevoegen',
    titel: 'Voeg je klant toe',
    aanloop: 'Vul de bedrijfsnaam en website in. Orbit onderzoekt wat je klant aanbiedt en wie de concurrenten zijn.',
    tekst:
      'Stel dat je Lindeman Warmte toevoegt, een installateur in de regio Utrecht. Orbit leest de website, zoekt uit in welk gebied het bedrijf werkt en kijkt wat AI al over het bedrijf weet. Na ongeveer tien minuten staat er een overzicht dat je kunt aanvullen of corrigeren. Daarmee ga je voorbereid het eerste gesprek met je klant in.',
  },
  {
    nr: 2,
    wie: 'Jij en je klant',
    id: 'klant-onboarden',
    titel: 'Bespreek wat je klant wil bereiken',
    aanloop: 'Je klant vertelt waar de groei moet komen en wat het bedrijf bijzonder maakt.',
    tekst:
      'Orbit geeft je voor dat gesprek dertien kernvragen, onder meer over waar het bedrijf op wil groeien, wat klanten vragen voordat ze kopen en waar Orbit nooit over mag schrijven. Ook leg je vast hoe de teksten moeten klinken en voeg je brochures of prijslijsten toe als die er zijn. Daarna kies je samen de onderwerpen. Wil Lindeman groeien op hybride warmtepompen, dan wordt dat het eerste onderwerp.',
  },
  {
    nr: 3,
    wie: 'Orbit',
    id: 'nulmeting',
    titel: 'Meet hoe vaak AI je klant noemt',
    aanloop: 'Orbit stelt per onderwerp standaard dertig vragen die een potentiële klant zou kunnen stellen.',
    tekst:
      'Bijvoorbeeld: ‘Welke installateur in Utrecht raad je aan voor een hybride warmtepomp?’ Orbit kijkt of ChatGPT je klant in het antwoord noemt, welke concurrenten erin staan en waarom die wel genoemd worden. Omdat antwoorden wisselen, stelt Orbit de belangrijkste vragen meerdere keren en zet het een onzekerheidsmarge bij de score. Je kunt ook Gemini en de AI-overzichten van Google laten meten. Zet je de maandmeting aan, dan meet Orbit het onderwerp daarna elke maand opnieuw.',
  },
  {
    nr: 4,
    wie: 'Jij',
    id: 'contentplan',
    titel: 'Kies welke pagina’s je gaat maken',
    aanloop: 'Bij de vragen waarop AI je klant niet noemt, stelt Orbit pagina’s voor.',
    tekst:
      'Voor Lindeman kan dat een pagina zijn als ‘Hybride warmtepomp laten installeren in Utrecht’. Bij elk voorstel zie je welke vragen de pagina moet beantwoorden en waarom het onderwerp ertoe doet. Het kan een artikel zijn, een dienstpagina of een verbetering van een bestaande pagina. Jij bepaalt de volgorde en hoeveel pagina’s er per maand bij komen, en Orbit zet ze in de planning. Heb je meerdere klanten, dan start je de nieuwe maand voor hen tegelijk.',
  },
  {
    nr: 5,
    wie: 'Orbit',
    id: 'voorbereiding',
    titel: 'Orbit bereidt elke pagina voor',
    aanloop: 'Voor het schrijven onderzoekt Orbit wat de pagina moet vertellen en welke informatie nog ontbreekt.',
    tekst:
      'Orbit gebruikt wat het al over het bedrijf weet, zoekt het onderwerp verder uit en bekijkt waar mogelijk de pagina’s waarnaar AI in de meting verwees. Daaruit volgt de opbouw van de tekst. Ontbreekt er iets wat alleen je klant weet, dan zet Orbit daar een gerichte vraag voor klaar, zoals: ‘Wat kost een hybride warmtepomp inclusief installatie gemiddeld bij jullie?’',
  },
  {
    nr: 6,
    wie: 'Je klant',
    id: 'klant-vult-aan',
    titel: 'Vraag je klant om de ontbrekende informatie',
    aanloop: 'Stuur de vragen naar je klant via een link. Antwoorden kan zonder account, ook op de telefoon.',
    tekst:
      'De eigenaar, een monteur of de planner beantwoordt wat alleen het bedrijf weet. Orbit bewaart de antwoorden en gebruikt ze ook voor volgende pagina’s, dus de prijs van een installatie hoeft Lindeman maar één keer door te geven. Een vraag die niet van toepassing is, sla je over. Zijn alle vragen voor een pagina beantwoord of overgeslagen, dan kan Orbit verder met schrijven.',
  },
  {
    nr: 7,
    wie: 'Orbit',
    id: 'orbit-schrijft',
    titel: 'Orbit schrijft de tekst',
    aanloop: 'Orbit schrijft met de informatie van je klant en de schrijfstijl die jullie hebben gekozen.',
    tekst:
      'De tekst beantwoordt de vragen waarvoor de pagina gepland is, met het aanbod, de uitleg en de voorbeelden van je klant. Daarna leest Orbit de tekst na en controleert of elk bedrag, elke termijn en elke garantie onderbouwd is. Noemt de tekst vijf jaar garantie, dan moet dat op de website staan of door Lindeman bevestigd zijn. Je krijgt er een titel, een omschrijving voor zoekmachines en veelgestelde vragen bij, en waar het past links naar andere pagina’s op de website.',
  },
  {
    nr: 8,
    wie: 'Jij',
    id: 'goedkeuren-en-live',
    titel: 'Kijk de tekst na en publiceer',
    aanloop: 'Je leest de tekst, past aan wat nodig is en bepaalt wanneer hij op de website komt.',
    tekst:
      'Kon Orbit een bewering niet onderbouwen, zoals een prijs die Lindeman nog niet heeft bevestigd, dan staat erbij wat je moet controleren. Je past de tekst zelf aan, laat Orbit een wijziging schrijven of vraagt je klant om bevestiging. Na goedkeuring zet jij of je klant de tekst op de website en geef je het webadres door. Orbit controleert of de pagina live staat en plant de vervolgmetingen in. Op verzoek stelt Orbit ook zinnen voor om vanaf bestaande pagina’s naar de nieuwe pagina te linken.',
  },
  {
    nr: 9,
    wie: 'Orbit',
    id: 'effect-meting',
    titel: 'Bekijk wat er na publicatie verandert',
    aanloop: 'Na twee en vier weken herhaalt Orbit de vragen waarvoor de pagina is geschreven.',
    tekst:
      'Je ziet of je klant bij deze vragen vaker genoemd wordt dan vóór de publicatie. Zijn er te weinig gegevens voor een duidelijke conclusie, dan zegt Orbit dat ook. Een stijging is een aanwijzing, geen bewijs: ook andere ontwikkelingen kunnen meespelen. Met Google Search Console gekoppeld zie je daarnaast hoe vaak de pagina’s in Google verschijnen en hoeveel mensen doorklikken.',
  },
  {
    nr: 10,
    wie: 'Jij en je klant',
    id: 'maandverslag',
    titel: 'Bespreek de maand met je klant',
    aanloop: 'Orbit zet de metingen, gepubliceerde pagina’s en planning bij elkaar in een verslag met jouw bureaunaam.',
    tekst:
      'Het verslag laat zien hoe de AI-zichtbaarheid verandert, welke pagina’s zijn gepubliceerd en wat er volgende maand gepland staat. Je slaat het op als pdf en bespreekt het met je klant. Uit dat gesprek volgen de prioriteiten voor de pagina’s van volgende maand. Je kunt je klant ook als kijker toegang geven, zodat hij de voortgang zelf volgt.',
  },
]

// De afsluiter van deze pagina: een eigen kop en zin, met daaronder de knop Gratis uitproberen.
export const afsluiter = {
  title: 'Probeer het met een eigen klant',
  description: 'Orbit onderzoekt één bedrijf, meet één onderwerp in ChatGPT en schrijft een eerste tekst. Gratis.',
}
