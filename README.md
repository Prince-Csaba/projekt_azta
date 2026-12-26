# Azta ... kurva!

Közös, magyar nyelvű oldal kedvenceknek, terveknek, ajándékoknak és fogadásoknak.

## Indítás

Node.js és npm szükséges. A belépés szerveroldali működést igényel, nem statikus tárhelyet.

```bash
npm install
```

A projekt gyökerében hozz létre egy `.env.local` fájlt az alábbi változókkal:

```env
SITE_PASSWORD="ide-ird-a-sajat-kozos-jelszavatokat"
SESSION_SECRET="ide-ird-a-kulon-veletlen-munkamenet-titkot"
```

Az értékeket cseréld ki: a közös jelszó legalább 16 és legfeljebb 512 karakter legyen, a munkamenet titka pedig legalább 32 bájtos, véletlenszerű érték. Utóbbit például ezzel generálhatod a saját terminálodban:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

A titkokat ne oszd meg, és ne töltsd fel a repositoryba. A `.env.local` fájlt a Git figyelmen kívül hagyja.

Ezután `npm run dev`, majd [localhost:3000](http://localhost:3000). A helyi fejlesztői szerver memóriában számolja a próbálkozásokat; újraindításkor ez a számláló törlődik.

## Telepítés Netlifyra

- A repository legyen **privát**, mert a személyes tartalom a forráskódban található.
- A `SITE_PASSWORD` és a `SESSION_SECRET` változót a Netlify felületén, a projekt környezeti változóinál add meg, a szerveroldali futtatás számára is elérhetőként, majd telepítsd újra az oldalt.
- A Netlify Blobs tárolja a közös próbálkozásszámlálót. A Netlify-környezetnek hozzá kell férnie ehhez a tárhelyhez; ha nem, a belépés nem enged tovább.
- A publikálás után ellenőrizd inkognitóablakban, hogy a főoldal belépésre irányít, és hibás jelszóval nem látható a tartalom. Ellenőrizd az összes korábbi deploy és előnézet láthatóságát is: egy korábban nyilvános verzió ettől nem lesz automatikusan védett.

## Jelenlegi állapot

Az oldal közös jelszóval érhető el. Öt hibás próbálkozás után a belépés 15 percre közösen zárolódik; emiatt más is átmenetileg kizárhat benneteket. A bejelentkezési süti a böngésző bezárásáig él, de egyes böngészők munkamenet-visszaállításkor megőrizhetik; a szerver legfeljebb hét napig fogadja el. A Kilépés gomb törli a sütit. Ha minden korábbi munkamenetet érvényteleníteni szeretnél, cseréld le a `SESSION_SECRET` értékét és telepítsd újra az oldalt.

Az ajándékok és fogadások kártyáinak nyitott állapota nem kerül mentésre. A képek a `public` mappából továbbra is nyilvánosan elérhetők. A Firebase nincs bekötve.

Ellenőrzés: `npm run lint`, `npm test` és `npm run test:integration`. Az integrációs teszt helyettesített tárhellyel fut; a Netlify éles környezetében történő ellenőrzést nem helyettesíti.
