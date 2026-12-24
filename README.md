# Miminko – jídlo a spánek

iPhone aplikace (PWA) pro záznam krmení, spánku a nemoci (teplota, podané léky) miminka. Hlídá pravidelné dávky antibiotik. Umí PDF export pro lékaře. Bez přihlašování, funguje i offline.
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

## Upozornění (push) – jednorázové nastavení serveru
Připomínky rozesílá funkce `functions/index.js` (běží každou minutu). Potřebuje tarif **Blaze**
(zadání karty; při takhle malém provozu se vejde do bezplatných limitů).

1. https://console.firebase.google.com → projekt **miminko** → vlevo dole **Upgrade** → **Blaze**.
   Doporučení: v Google Cloud Billing si nastav rozpočet s upozorněním (např. 1 €).
2. Otevři https://shell.cloud.google.com (přihlášený stejným Google účtem) a vlož:
   ```
   git clone https://github.com/metujeganggang-ux/Miminko && cd Miminko
   npx -y firebase-tools@latest login --no-localhost
   npx -y firebase-tools@latest deploy --only functions,firestore --project miminko-d391b
   ```
   Při `login` otevři odkaz, přihlas se a vlož kód zpět. Deploy trvá pár minut;
   na otázky o zapnutí API odpověz **Y**.
3. Do 1–2 minut po nasazení funkce sama vytvoří klíče. Pak v aplikaci:
   Nastavení → Budík a upozornění → **Upozornění v tomto telefonu** (aplikace musí být otevřená z ikony na ploše).

Deploy přepíše i pravidla Firestore souborem `firestore.rules` (jsou v něm i připomínky).

## Antibiotika
Nemoc (teploměr nahoře) → **Nastavit antibiotika**. Rozpis dávek je v dokumentu rodiny (`families/{kód}`, pole `courses`),
podaná dávka je běžný záznam nemoci (`abx`, `abxN`). Aplikace předem uloží připomínku pro každou budoucí dávku do `reminders`
a po zápisu dávky ji zruší. Pravidla ani serverová funkce se kvůli tomu nemění.
