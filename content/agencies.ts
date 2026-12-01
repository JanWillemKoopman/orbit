// Teksten van de pagina Agencies (/agencies), de verkooppagina voor de eigenaar van een marketingbureau.
// De homepage vertelt wat Orbit is, /werkwijze hoe een maand verloopt; deze pagina vertelt waarom Orbit
// voor een bureau is gemaakt.
// Het verhaal in één lijn: je klanten vragen al naar AI-zichtbaarheid, maak er een vaste dienst van onder
// je eigen naam (white label), draai die voor al je klanten zonder extra mensen (werkoverzicht), laat je
// klant meekijken en aanleveren (kijker en deellink) en houd grip op de AI-kosten (AI tegen kostprijs,
// je tarief bepaal je zelf). De woordkeus sluit aan op het blogartikel van de oprichter
// (content/posts/ai-zichtbaarheid-als-maandelijkse-dienst.md): Orbit is geen tracker maar het hele traject,
// GEO als terugkerende dienst, de kennis van de ondernemer als basis, en tijd voor de relatie met de klant.
//
// Elke belofte hier bestaat in de app en is nagelopen in de code van orbit-engine: het design per bureau
// (lib/klantdesign), het werkoverzicht en de handelingen voor meerdere bedrijven (lib/portfolio,
// /api/beheer/bulk), kijkers en hun rechten (lib/kijker-rechten), de deellink, de kosten per bedrijf en de
// maandlimiet (lib/verbruik, lib/maandlimiet-regels) en de vakkennis per branche binnen één bureau
// (lib/kennis/marktkennis). De tools die in de wacht staan, komen niet voor. Er staat bewust geen bedrag per klant
// in: dat hangt af van hoeveel er gemeten en geschreven wordt.

import type { Usp } from './home'

// `title` is de korte naam van de pagina; `zoektitel` en `description` staan in de zoekresultaten en bij een
// gedeelde link. Richtlijn: de titel hooguit 60 tekens, de omschrijving hooguit 158.
export const meta = {
  title: 'Voor bureaus',
  zoektitel: 'AI-zichtbaarheid als vaste dienst van je bureau – Orbit',
  description:
    'Lever AI-zichtbaarheid als maandelijkse dienst: metingen, nieuwe pagina’s en een maandverslag, in de huisstijl van je bureau. AI tegen kostprijs.',
}

export const hero = {
  eyebrow: 'Voor bureaus',
  title: 'Maak AI-zichtbaarheid een vaste dienst van je bureau.',
}

// Het blok direct onder de hero: de kern van het aanbod in één alinea, met vier voordelen die elk
// terugkomen als sectie verderop. Op desktop de korte titel met een regel uitleg, op mobiel de lange titel.
export const usp: { titel: string; tekst: string; demo: string; punten: Usp[] } = {
  titel: 'AI-zichtbaarheid voor al je klanten, vanuit één account.',
  tekst:
    'Orbit meet hoe vaak ChatGPT en andere AI-assistenten je klanten noemen, stelt pagina’s voor en schrijft ze. Jij levert dat als maandelijkse dienst onder de naam van je bureau, en je team houdt tijd over voor het gesprek met de klant.',
  demo: 'Probeer Orbit gratis',
  punten: [
    {
      kort: 'Je eigen huisstijl',
      titel: 'In de huisstijl van je bureau',
      uitleg: 'Je team en je klanten werken in een omgeving met het logo en de kleuren van je bureau.',
    },
    {
      kort: 'Al je klanten',
      titel: 'Al je klanten in één overzicht',
      uitleg: 'Voeg onbeperkt klanten toe en start het schrijfwerk voor meerdere klanten tegelijk.',
    },
    {
      kort: 'Samen met je klant',
      titel: 'Haal de kennis bij je klant op',
      uitleg: 'Je klant vult informatie aan via een link, zonder account. Meekijken kan ook.',
    },
    {
      kort: 'Kosten en tarieven',
      titel: 'Jij bepaalt wat je klant betaalt',
      uitleg: 'Je betaalt het AI-gebruik tegen kostprijs. Wat je klant betaalt, bepaal je zelf.',
    },
  ],
}

// White label: de sectie die het verschil maakt voor een bureau en daarom vooraan staat. Een intro en het
// grote beeld met drie huisstijlen.
export const whitelabel = {
  id: 'whitelabel',
  label: 'Jouw huisstijl',
  titel: 'Orbit in de huisstijl van je bureau.',
  tekst:
    'We kijken naar de website van je bureau en vertalen die huisstijl naar Orbit: je logo, je kleuren, je lettertype en de vorm van knoppen en kaarten. Je klant herkent jouw bureau zodra hij inlogt. Het inrichten doen wij, zonder extra kosten.',
  beeld: {
    titel: 'Zo kan Orbit eruitzien voor jouw bureau',
    tekst: 'Hetzelfde scherm in de huisstijl van drie verschillende bureaus.',
    alt: 'Hetzelfde werkoverzicht drie keer, in de huisstijl van drie bureaus: warm donker met een schreefletter, wit met fel oranje en marineblauw met geel.',
  },
}

// Het werkoverzicht: een intro met een link naar /werkwijze en het grote scherm met twaalf klanten.
export const overzicht = {
  id: 'overzicht',
  label: 'Overzicht',
  titel: 'Zie in één scherm waar het werk wacht.',
  tekst:
    'Per klant zie je of er nog vragen openstaan, welke teksten je kunt nakijken en wat klaar is om te publiceren. Het geplande schrijfwerk start je voor meerdere klanten tegelijk, zonder steeds van klantomgeving te wisselen.',
  link: { label: 'Bekijk hoe je met Orbit werkt', href: '/werkwijze' },
  beeld: {
    titel: 'Dit staat er voor je team klaar',
    tekst: 'Het werk dat het langst wacht, staat bovenaan. Voordat je nieuwe teksten laat schrijven, zie je het aantal pagina’s en de geschatte kosten.',
    alt: 'Het scherm Alle bedrijven van een bureau: twaalf klanten onder elkaar met hun zichtbaarheid in AI, de maandmeting, wat er te starten is, wat er wacht en sinds wanneer, en de kosten van de afgelopen dertig dagen. Vier klanten zijn aangevinkt om de maand tegelijk te starten.',
  },
}

// Grote tussenzin tussen het werkoverzicht en de twee secties: het vetgedrukte deel in het wit, de rest in
// grijs, en de woorden lichten op tijdens het scrollen.
export const statement = {
  strong: 'Vroeg of laat vraagt een klant of hij in ChatGPT te vinden is.',
  rest: 'Met Orbit beantwoord je die vraag en maak je er een vaste maanddienst van. Orbit doet het meeste onderzoek en schrijfwerk, je team voert het gesprek met de klant.',
}

// Twee secties met een illustratie en tekst naast elkaar; de tweede is gespiegeld.
export const secties = [
  {
    id: 'samenwerken',
    label: 'Samenwerken met je klant',
    titel: 'Gebruik wat je klant over zijn bedrijf weet.',
    tekst:
      'Een goede tekst vertelt ook wat niet op de website staat. Daarom vraagt Orbit je klant bijvoorbeeld naar prijzen, de werkwijze of een recente opdracht. Je stuurt de vragen via een link en Orbit gebruikt de antwoorden bij het schrijven. Wil je klant de voortgang volgen, dan geef je hem toegang tot zijn eigen bedrijf in Orbit.',
    punten: [
      'Je klant heeft alleen toegang tot het eigen bedrijf',
      'Jij bepaalt of je klant informatie mag aanvullen en teksten mag goedkeuren',
      'Vragen beantwoorden kan zonder account, via een link',
      'Alleen je team kan betaald werk starten',
    ],
    alt: 'De instellingen voor wat je klant mag: vragen beantwoorden, materiaal toevoegen, gele zinnen bevestigen en een pagina goedkeuren staan aan, een pagina zelf bewerken staat uit. Ervoor een telefoon waarop de klant zonder account een vraag over zijn prijs beantwoordt.',
  },
  {
    id: 'kosten',
    label: 'Kosten',
    titel: 'Je bepaalt zelf de prijs van je dienst.',
    tekst:
      'Het AI-gebruik loopt via de eigen API key van je bureau, bij OpenAI en eventueel Gemini. Je betaalt de kostprijs, zonder opslag van Orbit, en hoeveel dat is hangt af van hoeveel je meet en laat schrijven. Voor het platform maak je een afspraak met ons. Wat je klanten voor je dienst betalen, bepaal je zelf.',
    punten: [
      'Geen opslag van Orbit op je AI-gebruik',
      'Inzicht in de AI-kosten per klant, met een maandelijks kostenoverzicht',
      'Zelf een maandlimiet instellen en vooraf de geschatte kosten bekijken',
    ],
    alt: 'Het tabblad Kosten van een bureau: de AI-kosten van deze maand naast de maandlimiet, een verwachting voor volgende maand en de kosten per bedrijf. Ervoor de geschatte kosten voordat je nieuwe pagina’s voor meerdere bedrijven tegelijk laat schrijven.',
  },
]

// Raster met zes korte punten onderaan: wat er verder voor een bureau geregeld is. `icoon` is een naam uit
// components/product/ui.tsx.
export const verder = {
  id: 'verder',
  titel: 'Gebouwd voor teams met meerdere klanten.',
  tekst: 'Wat er verder geregeld is als je voor veel klanten tegelijk werkt.',
  punten: [
    {
      icoon: 'slot',
      titel: 'Een eigen omgeving voor je bureau',
      tekst: 'Je klantgegevens, teksten en resultaten zijn afgeschermd van andere bureaus die Orbit gebruiken.',
    },
    {
      icoon: 'mensen',
      titel: 'Toegang voor je team en klanten',
      tekst: 'Nodig collega’s uit om mee te werken. Klanten krijgen alleen toegang tot de bedrijven die je aan hen toewijst.',
    },
    {
      icoon: 'merk',
      titel: 'Snel ingelezen in een nieuwe klant',
      tekst: 'Vul de bedrijfsnaam en website in. Na ongeveer tien minuten staat het eerste onderzoek naar aanbod, werkgebied en concurrenten klaar.',
    },
    {
      icoon: 'pdf',
      titel: 'Rapportages met je bureaunaam',
      tekst: 'Deel maandelijks de metingen, gepubliceerde pagina’s en planning met je klant. Het verslag kun je opslaan als pdf.',
    },
    {
      icoon: 'boek',
      titel: 'Bouw kennis op van een branche',
      tekst: 'Werk je voor meerdere installateurs, dan kan Orbit de vakkennis die je al hebt gecontroleerd opnieuw gebruiken. Andere bureaus zien die kennis niet.',
    },
    {
      icoon: 'wereld',
      titel: 'Gemaakt voor de Nederlandse markt',
      tekst: 'Je werkt in het Nederlands en krijgt Nederlandse teksten. Orbit houdt bij onderzoek en metingen rekening met de plaatsen en regio’s waar je klant actief is.',
    },
  ],
}

// De afsluiter van deze pagina: een eigen kop en zin, met daaronder de knop Gratis uitproberen.
export const afsluiter = {
  title: 'Probeer Orbit met een van je klanten',
  description: 'Orbit onderzoekt één klant, meet één onderwerp in ChatGPT en schrijft een eerste tekst. Gratis, zonder eigen API key.',
}
