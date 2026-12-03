# Gainz

Telepíthető edzésnapló (PWA). Az edzésadatok csak a telefonon tárolódnak, ebben a tárhelyben nincsenek.

- Telepítés iPhone-ra: nyisd meg az oldalt Safariban, Megosztás, majd Főképernyőhöz adás.
- Frissítés: a fájlok módosítása után az app a következő online megnyitáskor veszi át az új verziót.
- Betűk: Barlow (SIL OFL). 3D: three.js (MIT). Vonalkód: zxing-wasm (MIT). Termékadatok: Open Food Facts (ODbL).

## Értesítések
A `.github/workflows/notify.yml` küldi őket, az üzenetek a `push/messages.json` fájlban vannak.
A `GAINZ_PUSH` titkot az appban készített kóddal kell kitölteni. A titok soha ne kerüljön fájlba.
