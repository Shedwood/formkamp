# Formkamp

Et treningsspill som nettapp: slå ukens boss med treningsminutter, gå opp i nivå, løs dagens utfordringer og tjen mynter til egne belønninger. Har intervalltimer, skrittlogging og GPS-tur.

## Personvern
- All fremgang lagres bare i nettleseren på telefonen (localStorage). Ingen server, ingen konto.
- GPS-posisjoner brukes bare i minnet for å regne ut avstand, og blir aldri lagret eller sendt noe sted. Bare total distanse (km) lagres.
- En Content-Security-Policy (`connect-src 'none'`) gjør at nettleseren blokkerer all utgående datatrafikk fra appen.
- Skrifter ligger i `fonts/`, så appen kontakter ingen tredjeparter.

## Installere på iPhone
Åpne siden i Safari → Del → Legg til på Hjem-skjerm.
