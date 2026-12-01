-- Rode draad van de video: de pagina over vloerverwarming met een warmtepomp (fictief voorbeeldbedrijf).
update content_pieces set body_markdown = $md$Vloerverwarming en een warmtepomp horen bij elkaar. Hier de vragen die we er aan de keukentafel het vaakst over krijgen.

## Werkt vloerverwarming goed met een warmtepomp?

Ja. Vloerverwarming verwarmt een groot oppervlak, daardoor is water van 30 tot 35 graden genoeg. Op die lage temperatuur werkt een warmtepomp het zuinigst.

## Welke vloer kan erop?

Tegels en pvc werken het best. Parket kan ook, als het geschikt is voor vloerverwarming.

## Wat kost infrezen?

Infrezen kost bij ons tussen de € 40 en € 50 per vierkante meter, inclusief het dichtsmeren van de sleuven. Op het infreeswerk geven we tien jaar garantie.

## Kan ik ermee koelen?

Met een warmtepomp die kan koelen wel, een paar graden. Het is geen airco.

## Meer weten?

Bel of mail ons, of plan een huisbezoek. We komen langs in de regio 's-Hertogenbosch, Heusden en Vught en vertellen je eerlijk wat er in jouw huis kan.$md$,
  controle_json = jsonb_build_object('ongedekt', '[]'::jsonb, 'verboden', '[]'::jsonb, 'herschreven', false,
    'gele_zinnen', jsonb_build_array('Op het infreeswerk geven we tien jaar garantie.'),
    'gele_redenen', jsonb_build_array(jsonb_build_object('zin', 'Op het infreeswerk geven we tien jaar garantie.', 'reden', 'Een gegeven uit algemene vakkennis staat er als belofte van het bedrijf.')),
    'bevestigd', jsonb_build_array('Op het infreeswerk geven we tien jaar garantie.'))
where id = '8efbaa50-8905-bcfe-86db-376edb2ce1b6';

-- De hermeting: vier doelvragen, vóór publicatie nul keer genoemd. De marge en het verschil blijven leeg,
-- zodat de app ze zelf uitrekent (lib/pipeline/impact-math.ts); met 0 naar 3 en 0 naar 4 van de 4 komt
-- die zelf op "gestegen". Met drie vragen zou 1 naar 3 binnen de toevalsmarge vallen.
update content_impact set target_total = 4, target_before_mentioned = 0, target_after_mentioned = 3, target_delta = null, delta_threshold = null,
  verdict = 'gestegen', target_cited_own_page = true
where content_piece_id = '8efbaa50-8905-bcfe-86db-376edb2ce1b6' and wave = 1;
insert into content_impact (content_piece_id, analysis_id, wave, target_total, target_before_mentioned, target_after_mentioned, control_total, control_before_mentioned, control_after_mentioned, verdict, computed_at, target_cited_own_page)
select content_piece_id, analysis_id, 2, 4, 0, 4, control_total, control_before_mentioned, control_after_mentioned, 'gestegen', '2026-10-27 07:10:00+00', true
from content_impact where content_piece_id = '8efbaa50-8905-bcfe-86db-376edb2ce1b6' and wave = 1
on conflict do nothing;
update kans_bewijs set vragen_gemeten = 4, vragen_genoemd = 0, toelichting = 'Bij 4 van de 4 vragen noemde ChatGPT andere bedrijven en niet Vlijmhoek Installatietechniek.'
where kans_id = '2c02b126-8a9f-c948-798b-2e3c83a50f84';

-- Geplande pagina's horen bij hun onderwerp, anders zegt het contentplan dat ze nergens aan hangen.
update planned_pages pp set topic_id = (select id from profile_topics t where t.analysis_id = pp.source_analysis_id limit 1)
where topic_id is null and source_analysis_id is not null;

-- Het demo-account heeft de rondleiding gezien, en het bureau een (ongeldige) sleutel, zodat er geen
-- meldingen over ontbrekende instellingen in beeld komen. Er wordt nooit iets mee aangeroepen: het
-- voorbeeldbedrijf staat op is_demo en de lokale opzet draait geen werker.
update auth.users set raw_user_meta_data = raw_user_meta_data || jsonb_build_object('rondleiding_gezien_op', now()::text)
where id = 'dfc47b56-e82f-4224-a9ac-8aa284ae3130';
select public.bureau_sleutel_zetten('c5b7efbf-84ed-489a-a6f1-25a39df5ad09', 'OPENAI_API_KEY', 'demo-lokaal-ongeldige-sleutel');

insert into fact_requests (profile_id, question, reason, status, scope, content_piece_ids, kind, answer_type, created_at)
values ('8e1c646f-f1bc-068b-768b-91c2b9c8c352', 'Wat kost infrezen per vierkante meter bij jullie, ongeveer?', 'Voor de pagina "Vragen over vloerverwarming met een warmtepomp". Klanten willen weten waar ze aan toe zijn.', 'open', 'pagina', '{8efbaa50-8905-bcfe-86db-376edb2ce1b6}', 'aanvulling', 'bedrag', '2026-09-10 08:00:00+00')
on conflict do nothing;
insert into vraaglinks (profile_id, token, gemaakt_door, antwoorden_voor) values ('8e1c646f-f1bc-068b-768b-91c2b9c8c352', 'videoDemoLinkVlijmhoekVloerverwarming01', 'dfc47b56-e82f-4224-a9ac-8aa284ae3130', '2026-12-12') on conflict do nothing;
