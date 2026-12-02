# Adventní kalendář 2026

Responzivní český adventní kalendář s 24 okénky, e-mailovým přihlášením přes Supabase a serverovou kontrolou odemykání v 00:05 Europe/Prague.

## Co je hotové
- 24 interaktivních okének, mobilní layout, animace a modal s kupónem.
- Přihlášení e-mailem bez hesla.
- Každý uživatel má vlastní evidenci otevřených okének.
- Kupóny se neposílají do prohlížeče před otevřením okénka.
- Otevření ověřuje čas databáze, ne hodiny zařízení.
- Opakované otevření stejného dne vrací stejný kupón.

> Důležité: ochrana platí pro jeden Supabase účet. Veřejný web nemůže spolehlivě zabránit člověku vytvořit si další e-mailový účet. Pokud chceš striktně jeden kalendář na osobu, bude potřeba ověřování identity nebo pozvánky. Také nelze zabránit tomu, aby uživatel sdílel už zobrazený kupón.

## 1. Vytvoř Supabase projekt
1. Otevři https://supabase.com/ a vytvoř bezplatný projekt.
2. V projektu otevři **SQL Editor → New query**.
3. Vlož celý obsah souboru `supabase/schema.sql` a spusť ho.
4. V **Project Settings → API** zkopíruj Project URL a `anon` / publishable key.
5. Otevři `app.js` a nahraď:
   - `DOPLN_SUPABASE_URL` adresou projektu
   - `DOPLN_SUPABASE_ANON_KEY` veřejným anon/publishable klíčem
6. V Supabase otevři **Authentication → URL Configuration**:
   - Site URL: URL tvého nasazeného webu
   - Redirect URLs: přidej také lokální adresu pro testování, například `http://localhost:8000/**`
7. V **Authentication → Providers → Email** ponech Email OTP zapnuté. Pro ostrý provoz nastav SMTP, jinak mohou být limity vestavěného odesílání nízké.

## 2. Vlož 24 nabídek
Otevři `supabase/coupons-seed.sql`, zkopíruj jeho obsah do SQL Editoru v Supabase a spusť. Tento soubor je záměrně v `.gitignore`, aby se kódy nedostaly do veřejného GitHub repozitáře. Před spuštěním si můžeš upravit jednotlivé nabídky.

## 3. Nahraj na GitHub
1. Vytvoř nový prázdný repozitář na https://github.com/new
2. Nahraj všechny soubory projektu kromě `supabase/coupons-seed.sql`.
3. Ověř, že `app.js` obsahuje Supabase URL a anon key. Anon key je veřejný klíč určený do klienta; bezpečnost zajišťují RLS a SQL funkce.
4. Doporučené: zapni GitHub Pages v **Settings → Pages → Deploy from a branch → main / root**.

## 4. Testování
- Otevři web, přihlas se e-mailem a klikni na dnešní dostupné okénko.
- Zkus změnit datum/čas počítače: serverové RPC musí budoucí den odmítnout.
- Zkus otevřít stejné okénko znovu: dostaneš stejnou nabídku.
- Otestuj druhý účet: bude mít vlastní historii.

## 5. Důležité k roku
Tato verze je připravena pro prosinec 2026. Pro další rok změň `YEAR` v `app.js` a v SQL funkci `make_timestamp(2026, 12, ...)` na nový rok. Aktualizuj také nabídky a jejich platnost.

## Nasazení přes Cloudflare Pages (alternativa)
GitHub Pages je vhodný pro statický frontend. Můžeš také propojit GitHub repo s Cloudflare Pages; push do repozitáře pak automaticky nasazuje změny. Viz https://developers.cloudflare.com/pages/get-started/git-integration/.

## Prameny nabídek
Kupóny a akce byly dohledány 2. 12. 2026. Kódy a dostupnost se mohou změnit; před ostrým zveřejněním doporučuji každý kód ručně otestovat:
- Tipli: https://www.tipli.cz/slevy
- OvěřenéSlevy: https://www.overene-slevy.cz/
- Kuponuj: https://www.kuponuj.cz/
- Zlevňovač: https://zlevnovac.cz/dnesni-slevy

## Soukromí
E-mail se používá pro autentizaci. Nezapínej veřejné zobrazování e-mailů ani nevytvářej tabulku s osobními údaji. Přidej vlastní zásady ochrany osobních údajů, pokud bude kalendář veřejný.
