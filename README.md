# Formkamp

Et treningsspill som nettapp: slå ukens boss med treningsminutter, gå opp i nivå, løs dagens utfordringer og tjen mynter til egne belønninger. Har intervalltimer, skrittlogging og GPS-tur.

## Personvern
- All fremgang lagres bare i nettleseren på telefonen (localStorage). Ingen server, ingen konto.
- GPS-posisjoner brukes bare i minnet for å regne ut avstand, og blir aldri lagret eller sendt noe sted. Bare total distanse (km) lagres.
- En Content-Security-Policy (`connect-src 'none'`) gjør at nettleseren blokkerer all utgående datatrafikk fra appen.
- Skrifter ligger i `fonts/`, så appen kontakter ingen tredjeparter.
- All kode ligger i `app.js`; CSP tillater bare skript fra appens egen adresse, så innsmuglet kode i siden kjøres ikke.
- Alle data som lastes inn (også sikkerhetskopier) renses strengt: ukjente felt forkastes, tall begrenses, tekst vises alltid som tekst.
- Lenker kan ikke endre data. Skritt fra snarveien hentes bare når du selv trykker «Lim inn fra snarvei», og utklippstavlen tømmes etterpå.
- Appen viser ingenting hvis en annen nettside prøver å legge den inn i en ramme.
- «Slett alle data» under Profil fjerner alt fra telefonen.

## Installere på iPhone
Åpne siden i Safari → Del → Legg til på Hjem-skjerm.
