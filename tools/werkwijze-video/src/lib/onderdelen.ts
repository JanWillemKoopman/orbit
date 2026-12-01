// De vastgelegde onderdelen van ORBIT ENGINE (scripts/onderdelen.mjs). Eén import per bestand, zodat webpack ze bundelt.

import aanZetVragen from "../onderdelen/aan-zet-vragen.json";
import actiebalk from "../onderdelen/actiebalk.json";
import adresMelden from "../onderdelen/adres-melden.json";
import bedrijven from "../onderdelen/bedrijven.json";
import cijferAlle from "../onderdelen/cijfer-alle.json";
import dezeMaand from "../onderdelen/deze-maand.json";
import effect from "../onderdelen/effect.json";
import geleZinnen from "../onderdelen/gele-zinnen.json";
import nieuwFormulier from "../onderdelen/nieuw-formulier.json";
import onboardingGroei from "../onderdelen/onboarding-groei.json";
import onboardingVoortgang from "../onderdelen/onboarding-voortgang.json";
import onderzoek from "../onderdelen/onderzoek.json";
import plaatsen from "../onderdelen/plaatsen.json";
import planDecember from "../onderdelen/plan-december.json";
import standbalkGoedkeuren from "../onderdelen/standbalk-goedkeuren.json";
import standbalkLive from "../onderdelen/standbalk-live.json";
import standbalkVragen from "../onderdelen/standbalk-vragen.json";
import tekst from "../onderdelen/tekst.json";
import verslagCijfer from "../onderdelen/verslag-cijfer.json";
import verslagKop from "../onderdelen/verslag-kop.json";
import vragenActueel from "../onderdelen/vragen-actueel.json";
import vragenNul from "../onderdelen/vragen-nul.json";
import vragenlink from "../onderdelen/vragenlink.json";
import vragenlinkKop from "../onderdelen/vragenlink-kop.json";
import waarom from "../onderdelen/waarom.json";

export type OnderdeelData = { bron: string; html: string; breedte: number; hoogte: number; htmlKlasse: string };
export const ONDERDELEN = {
  "aan-zet-vragen": aanZetVragen,
  "actiebalk": actiebalk,
  "adres-melden": adresMelden,
  "bedrijven": bedrijven,
  "cijfer-alle": cijferAlle,
  "deze-maand": dezeMaand,
  "effect": effect,
  "gele-zinnen": geleZinnen,
  "nieuw-formulier": nieuwFormulier,
  "onboarding-groei": onboardingGroei,
  "onboarding-voortgang": onboardingVoortgang,
  "onderzoek": onderzoek,
  "plaatsen": plaatsen,
  "plan-december": planDecember,
  "standbalk-goedkeuren": standbalkGoedkeuren,
  "standbalk-live": standbalkLive,
  "standbalk-vragen": standbalkVragen,
  "tekst": tekst,
  "verslag-cijfer": verslagCijfer,
  "verslag-kop": verslagKop,
  "vragen-actueel": vragenActueel,
  "vragen-nul": vragenNul,
  "vragenlink": vragenlink,
  "vragenlink-kop": vragenlinkKop,
  "waarom": waarom,
} satisfies Record<string, OnderdeelData>;
export type OnderdeelNaam = keyof typeof ONDERDELEN;
