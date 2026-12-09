# Miminko – jídlo a spánek

iPhone aplikace (PWA) pro záznam krmení, spánku a nemoci (teplota, podané léky) miminka. Umí PDF export pro lékaře. Bez přihlašování, funguje i offline.
Volitelně sdílení dat mezi více telefony přes „kód rodiny“ (Firebase Firestore).

Adresa: https://metujeganggang-ux.github.io/Miminko/

## Instalace na iPhone
Otevři adresu v **Safari** → Sdílet → **Přidat na plochu**.

## Zapnutí sdílení (jednorázově)
1. https://console.firebase.google.com → **Create a project** (Analytics není potřeba).
2. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable**.
3. **Build → Firestore Database → Create database** (lokace `eur3`, *production mode*).
4. Ve Firestore na kartě **Rules** nahraď obsah souborem `firestore.rules` a dej **Publish**.
5. **Project settings (ozubené kolo) → Your apps → Web (</>)** → zaregistruj aplikaci
   a zkopíruj objekt `firebaseConfig` do `config.js` (`window.MIMINKO_FIREBASE = { ... }`).

## Soubory
- `index.html` – celá aplikace
- `config.js` – připojení k Firebase (není tajné, data chrání pravidla a kód rodiny)
- `firebase.js` – Firebase SDK (sbalený lokálně, aby fungoval offline)
- `firestore.rules` – bezpečnostní pravidla databáze
- `sw.js` – offline režim
- `pdf/` – knihovna jsPDF a písmo Roboto (s češtinou) pro PDF pro lékaře
