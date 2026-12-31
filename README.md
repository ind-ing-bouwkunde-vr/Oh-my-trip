# Oh my trip
Reisplanner voor eender welke reis. Gewone webpagina zonder bouwstap: zet alle bestanden op een webserver (GitHub Pages volstaat).
- `app.js` schermen en gegevens, `uitleg.js` alle instructies, `checklist.js` checklist per land en voorbeeldreis, `cloud.js` samen plannen (Firebase), `sw.js` werken zonder internet.
- Bij elke wijziging: `CACHE` in `sw.js` ophogen.
- Zonder account staan reizen in localStorage (`omt.*`). Online reizen: Firestore `calendars/{cid}` met `app:'reis'`.
