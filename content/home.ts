// Teksten van de homepage (/). Alles hieronder mag je vrij aanpassen; de opmaak volgt vanzelf.
import type { MaandStap } from '@/components/product/Visuals'

export const hero = {
  title: ['Schrijf meer content voor je klanten.', 'Werk aan hun vindbaarheid in AI\u00a0en\u00a0Google.'],
  description: 'Meten, plannen en schrijven in één platform voor marketingbureaus.',
  // Regel onder de knoppen: het eerste woord in het wit, de rest in grijs.
  link: { label: 'Bekijk', titel: 'hoe Orbit werkt', href: '/werkwijze' },
}

// Citaat onder de twee beelden, boven de drie nagebouwde schermen. De tekst staat tussen aanhalingstekens
// en licht woord voor woord op tijdens het scrollen. Daaronder de naam en functie van wie het zegt, met een
// rond portret. Zet `foto` op het pad van de foto in /public (bijvoorbeeld '/images/jan-willem-koopman.jpg');
// zolang dat leeg is, staan de initialen in de cirkel.
export const statement = {
  citaat: 'Onderzoek en schrijven kosten bureaus veel tijd, en een groot deel daarvan kan AI overnemen. Ik bouw Orbit zodat marketeers die tijd weer aan hun klanten besteden.',
  naam: 'Jan-Willem Koopman',
  functie: 'oprichter van Orbit',
  foto: '',
}

// Twee beelden direct onder het blok voor bureaus, elk met een titel, een korte uitleg en een link. Links het
// account van het bureau (/beheer), rechts de maand van één klant van meten tot hermeten (/werkwijze).
// De links wijzen direct naar de pagina en niet naar de oude adressen /agency en /product, die alleen
// nog doorsturen.
export type Uitgelicht = { titel: string; tekst: string; link: string; href: string; alt: string }

export const uitgelicht: Uitgelicht[] = [
  {
    titel: 'Al je klanten in één overzicht',
    tekst: 'Zie per klant welke teksten klaarstaan, welke vragen nog bij de klant liggen en wat je team moet oppakken.',
    link: 'Bekijk het klantenoverzicht',
    href: '/werkwijze',
    alt: 'Het werkoverzicht van Bureau Noordwind: bedrijven onder elkaar met hun zichtbaarheid in AI, de maandmeting en wat er klaarstaat om te starten.',
  },
  {
    titel: 'Meten, schrijven en opnieuw meten',
    tekst: 'Orbit meet waar AI je klant noemt en zet gemiste onderwerpen in een contentplan. Jij publiceert de pagina\u2019s die Orbit schrijft, daarna meet Orbit opnieuw.',
    link: 'Bekijk de werkwijze',
    href: '/werkwijze',
    alt: "De maand van een klant: meten is klaar, twintig pagina's zijn gepland, elf zijn geschreven en zeven gepubliceerd. Hermeten volgt. Er wachten twee vragen op de klant.",
  },
]

// De stappen in het rechterbeeld: hoe ver de maand van de klant is. Publiceren loopt al terwijl er
// nog geschreven wordt, daarom staan beide stappen op 'now'.
export const uitgelichtStappen: MaandStap[] = [
  { l: 'Meten', s: '1 okt', st: 'done' },
  { l: 'Plannen', s: "20 pagina's", st: 'done' },
  { l: 'Schrijven', s: '11 van 20', st: 'now' },
  { l: 'Publiceren', s: '7 van 20', st: 'now' },
  { l: 'Hermeten', s: '', st: 'todo' },
]

// Vier voordelen voor marketingbureaus, direct onder de AI-logo's en boven de twee beelden.
// Erboven een kop (links) en een korte uitleg (rechts); per voordeel een eigen icoon met titel.
export const uspIntro = {
  title: 'Meer werk verzetten voor je klanten',
  description: 'Orbit onderzoekt je klant, meet of AI hem noemt en schrijft pagina\u2019s over de vragen waar hij nog ontbreekt. Jij houdt tijd over voor advies.',
}

// Per voordeel een titel met uitleg, op desktop en mobiel. Het type Usp (korte en lange titel) gebruikt /agencies nog.
export type Usp = { kort: string; titel: string; uitleg: string }

export type UspIcoon = 'terugkerend' | 'productie' | 'impact' | 'copy'

export const usps: { titel: string; uitleg: string; icoon: UspIcoon }[] = [
  {
    titel: 'Een maandelijkse dienst erbij',
    icoon: 'terugkerend',
    uitleg: 'Bied AI-zichtbaarheid aan onder je eigen naam, met elke maand metingen, nieuwe content en een rapportage voor je klant.',
  },
  {
    titel: 'Meer content met hetzelfde team',
    icoon: 'productie',
    uitleg: 'Orbit neemt onderzoek en schrijfwerk uit handen. Je team bepaalt de richting, beoordeelt de teksten en adviseert de klant.',
  },
  {
    titel: 'Resultaten om te bespreken',
    icoon: 'impact',
    uitleg: 'Laat je klant zien hoe vaak AI hem noemt en hoeveel klikken uit Google je nieuwe pagina\u2019s krijgen.',
  },
  {
    titel: 'Teksten die bij je klant passen',
    icoon: 'copy',
    uitleg: 'Orbit schrijft met de kennis en de schrijfstijl van je klant. Geen tekst die net zo goed bij een concurrent had kunnen staan.',
  },
]

// Eigen regel onder de vier voordelen: een smal limegroen blok over white label, dat alle vier ondersteunt.
// Rechts een tekstlink naar /agencies, zoals de link onder de hero: het eerste woord in het wit, de rest in grijs.
export const whiteLabel = {
  titel: 'In de huisstijl van je bureau',
  tekst: 'Je klanten zien jouw logo, kleuren en lettertype, niet die van Orbit. White label is standaard inbegrepen.',
  link: { label: 'Bekijk', titel: 'Orbit voor bureaus', href: '/agencies' },
}

// Sectie over de kwaliteit van de content, onder de drie nagebouwde schermen: kop (links) en uitleg
// (rechts), daaronder twee beelden van de pagina Kwaliteit naast elkaar. De bijschriften van de beelden
// komen uit content/kwaliteit.ts, zodat ze op beide pagina's hetzelfde zijn.
export const kwaliteit = {
  title: 'Teksten met de kennis van je klant',
  description: 'Orbit haalt informatie uit de website, documenten en antwoorden van je klant. Noemt een tekst een bedrag, termijn of garantie zonder bron, dan markeert Orbit die zin voordat jij de tekst goedkeurt.',
  link: { label: 'Bekijk hoe Orbit teksten controleert', href: '/kwaliteit' },
}

// Het blok met drie nagebouwde schermen onder de tussenzin: alleen het bijschrift linksonder.
export const showcase = {
  title: 'Weet wat er klaarstaat en wat nog nodig is',
  description: 'Orbit houdt per klant de onderwerpen, de planning en de openstaande vragen bij. Je ziet wanneer de volgende pagina verschijnt en waar je team op wacht.',
}

// Sectie over resultaten, direct boven de veelgestelde vragen: kop (links) en uitleg (rechts) en twee
// beelden naast elkaar. Links het maandverslag met de nadruk op wat er gepubliceerd is, rechts de
// resultaten: zichtbaarheid in AI en klikken uit Search Console, per pagina vanaf zijn eigen
// publicatiedag. Alles wat hier staat, doet Orbit nu al. Verkeer betekent hier klikken uit Google;
// conversie en omzet meet Orbit niet en staan er daarom niet in.
export const resultaat = {
  title: 'Laat zien hoe je klant ervoor staat',
  description: 'Orbit meet de AI-zichtbaarheid van je klant voor en na publicatie. Koppel Google Search Console en je ziet ook hoeveel klikken je Orbit-pagina\u2019s krijgen.',
  beelden: [
    {
      titel: 'Je maandrapport staat klaar',
      tekst: 'Per klant zie je wat er is gepubliceerd, hoe de AI-zichtbaarheid verandert en wat er volgende maand gepland staat. Het verslag staat op naam van je bureau en gaat als pdf naar je klant.',
      alt: 'De maandrapportage van september: twintig pagina\'s gepubliceerd, alle twintig uit het contentplan, elk met de datum waarop hij live ging. Volgende maand staan twintig pagina\'s gepland.',
    },
    {
      titel: 'Volg ook je eerdere pagina\u2019s',
      tekst: 'Ook na de publicatiemaand blijf je zien hoeveel Google-verkeer je Orbit-pagina\u2019s krijgen. De telling begint voor elke pagina op de publicatiedag. Je ziet welke onderwerpen blijven trekken en welke pagina\u2019s wegzakken.',
      alt: 'De resultaten: zichtbaarheid in AI 41 procent, de ronde ervoor 32 procent. 24.694 klikken uit Google in september, 110 procent meer dan in januari. Een grafiek met een stip per maand laat de klikken met kleine dipjes stijgen van 11.740 in januari naar 24.694 in september.',
    },
  ],
}

export type FeatureLink = { label: string; href: string }
// De afsluiter onderaan de homepage: dezelfde als op de andere pagina's (content/aanmelden.ts). /werkwijze heeft een eigen tekst.
export { afsluiter as prefooter } from './aanmelden'

// Het vragenblok onderaan de homepage. Elke vraag klapt open; de volgorde hier is de volgorde op
// de pagina. De antwoorden noemen alleen wat Orbit nu al doet.
export type FaqItem = { question: string; answer: string }
export const faq: { title: string; items: FaqItem[] } = {
  title: 'Veelgestelde vragen',
  items: [
    {
      question: 'Wat kost Orbit?',
      answer: 'Je start gratis met je eerste klant: Orbit onderzoekt het bedrijf, meet één onderwerp en schrijft een eerste pagina. Wil je verder, dan spreken we een prijs af voor het platform en het AI-gebruik die past bij jouw bureau.',
    },
    {
      question: 'Kan ik Orbit onder mijn eigen merk aanbieden?',
      answer: 'Ja. Je richt Orbit in met het logo, de kleuren en het lettertype van je bureau. Je klant ziet jouw merk, Orbit blijft op de achtergrond.',
    },
    {
      question: 'Hoeveel tijd bespaart mijn team met Orbit?',
      answer: 'Orbit doet het grootste deel van het onderzoek, de metingen, de planning en het schrijfwerk. Je team besteedt zijn tijd aan beoordelen en advies, en kan zo meer klanten aan.',
    },
    {
      question: 'Hoe betrouwbaar zijn de AI-metingen?',
      answer: 'Orbit meet met een vaste set relevante vragen, herhaalt de belangrijkste vragen en houdt rekening met schommelingen in AI-antwoorden. Je kunt de antwoorden terugzien en ziet bij iedere score een onzekerheidsmarge. Zo zie je of een verandering echt is of binnen de normale schommeling valt.',
    },
    {
      question: 'Welke AI-platformen meet Orbit?',
      answer: 'Orbit meet standaard in ChatGPT, met Gemini en Google AI Overviews als aanvullende meetkanalen. Je ziet per kanaal bij welke vragen je klant wordt genoemd en welke concurrenten daar zichtbaar zijn.',
    },
    {
      question: 'Hoe laat ik mijn klanten zien wat het oplevert?',
      answer: 'Met een maandverslag op naam van jouw bureau laat je zien welke pagina’s zijn gepubliceerd en hoe de AI-zichtbaarheid verandert. Orbit meet na publicatie opnieuw, zodat je met cijfers kunt laten zien wat er is veranderd. Je kunt klanten ook toegang geven om zelf hun voortgang te volgen.',
    },
  ],
}
