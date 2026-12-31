# Oh my trip
Reisplanner voor eender welke reis. Gewone webpagina zonder bouwstap: zet alle bestanden op een webserver (GitHub Pages volstaat).
- `app.js` schermen en gegevens, `uitleg.js` alle instructies, `checklist.js` checklist per land en voorbeeldreis, `cloud.js` samen plannen (Firebase), `sw.js` werken zonder internet.
- Bij elke wijziging: `CACHE` in `sw.js` ophogen.
- Zonder account staan reizen in localStorage (`omt.*`). Online reizen: Firestore `calendars/{cid}` met `app:'reis'`.

Fotoboek: `foto.js` bewaart de originele foto's onaangeroerd in IndexedDB op het toestel (nooit op een server), leest datum en plaats uit de foto en schrijft en leest de zip. `boek.css` is de opmaak van het boek, ook voor het gedownloade bestand. `scene.js` bevat de tekening per soort reis.
