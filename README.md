# Jur-met – strona z panelem (instrukcja wdrożenia)

Paczka: `strona/` – to wgrywamy na Cloudflare Pages; `narzedzia/` – hash hasła i przebudowa strony.

## 1. Publikacja (z funkcjami – nie przez przeciąganie plików w przeglądarce)
Panel (folder `functions/`) działa po wdrożeniu przez GitHub albo Wrangler.
- GitHub: wrzuć zawartość `strona/` do repozytorium, w Cloudflare: Workers & Pages → Create → Pages → Connect to Git. Build command: puste, output: `/`.
- albo: `cd strona && npx wrangler pages deploy . --project-name jur-met`

## 2. KV
Storage & Databases → KV → Create namespace (np. `jurmet-tresci`). Projekt Pages → Settings → Bindings → Add → KV namespace, **nazwa zmiennej: TRESCI**.

## 3. Hasło
    cd narzedzia
    node hash.mjs
Wynikowe `ADMIN_PASSWORD_HASH` i `SESSION_SECRET` dodaj w Settings → Variables and Secrets (typ Secret). Potem ponów wdrożenie (Retry deployment).
Po zmianie hasła w panelu obowiązuje hash zapisany w KV. Zapomniane hasło: usuń w KV klucz `auth:hash` i ustaw nowy ADMIN_PASSWORD_HASH.

## 4. Domena
Strona ma ustawiony adres https://jur-met.com (jeszcze do kupienia). Inny adres: zmień `DOMENA` w `narzedzia/src/data.js`, uruchom `node build.mjs`. W panelu: Firma → SEO → Adres domeny.
Domenę podpinasz w Pages → Custom domains. HTTPS: włącz „Always Use HTTPS”.

## 5. Formularz (domyślnie wyłączony)
Zmienne: `RESEND_API_KEY`, `CONTACT_FROM` (zweryfikowany nadawca w Resend), `CONTACT_TO`; opcjonalnie `TURNSTILE_SECRET` i klucz witryny w panelu (wtedy dodaj też skrypt Turnstile w build.mjs i uzupełnij politykę prywatności o Resend/Turnstile).
Włączenie: Panel → Firma → Dane firmy / RODO.

## 6. Google Search Console
1. search.google.com/search-console → Dodaj usługę → Domena `jur-met.com` → dodaj rekord TXT w DNS Cloudflare.
2. Mapy witryny → wpisz `sitemap.xml` → Prześlij.
3. Sprawdzenie adresu → wklej adres strony → Poproś o zindeksowanie.

## Uwaga
`index.html` zawiera treści początkowe. Zmiany z panelu są w KV i nakładają się po wczytaniu strony. Po przebudowie przez build.mjs treści z panelu nadal mają pierwszeństwo.

## Wersja ze zdjęciami (poglądowa)
Zdjęcia są wczytywane bezpośrednio z images.pexels.com (lista w ZDJECIA.md). Promocje, aktualności, część FAQ, informacje praktyczne, dni specjalne i ukryty cennik to treści przykładowe.
Strona ma pasek „Wersja poglądowa” i noindex. Wyłączenie: Panel → Firma → SEO – dopiero po podmianie zdjęć i treści.
Jeśli w KV są już zapisane treści z poprzedniej wersji, mają pierwszeństwo: Panel → Kopia zapasowa → Przywróć treści początkowe.
