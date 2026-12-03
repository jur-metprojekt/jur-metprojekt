# Jur-met – strona z panelem (instrukcja wdrożenia)

Paczka: `strona/` – to wgrywamy na Cloudflare Pages; `narzedzia/` – przebudowa strony.

## 1. Publikacja (z funkcjami – nie przez przeciąganie plików w przeglądarce)
Panel (folder `functions/`) działa po wdrożeniu przez GitHub albo Wrangler.
- GitHub: wrzuć zawartość `strona/` do repozytorium, w Cloudflare: Workers & Pages → Create → Pages → Connect to Git. Build command: puste, output: `/`.
- albo: `cd strona && npx wrangler pages deploy . --project-name jur-met`

## 2. KV
Storage & Databases → KV → Create namespace (np. `jurmet-tresci`). Projekt Pages → Settings → Bindings → Add → KV namespace, **nazwa zmiennej: TRESCI**.

## 3. Logowanie
Login: `admin`, hasło startowe: `demo1`. Hasło zmienia się w panelu: Ustawienia → Zmiana hasła (min. 10 znaków).
Nie trzeba ustawiać żadnych zmiennych w Cloudflare; wymagane jest tylko jednorazowe powiązanie KV `TRESCI` (pkt 2).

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
Strona jest ukryta przed Google (noindex). Włączenie: Panel → Firma → SEO, po podmianie zdjęć i treści.
Jeśli w KV są już zapisane treści z poprzedniej wersji, mają pierwszeństwo: Panel → Kopia zapasowa → Przywróć treści początkowe.
