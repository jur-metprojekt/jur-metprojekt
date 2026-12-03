/* ===== 1. DANE POCZĄTKOWE ===== */
const DOMENA = 'https://jur-met.com'; /* JEDYNE miejsce zmiany domeny: popraw i uruchom: node tools/build.mjs */
const usl = (id, name, desc) => ({ id, name, desc, time: '', price: '', img: '', badge: '', nowe: false, btn: 'telefon', hidden: false });
const qa = (id, q, a) => ({ id, q, a, hidden: false });
const tx = (id, title, desc) => ({ id, title, desc, hidden: false });
const ph = (id, caption, cat) => ({ id, img: '', caption, cat, hidden: false });
const sec = (id, label, title, lead, visible = true) => ({ id, label, title, lead, visible, inMenu: true });
const DEFAULTS = {
  v: 1,
  seo: {
    domain: DOMENA,
    title: 'Obróbka metali Wschowa | Jur-met Jakub Jurkowski',
    desc: 'Toczenie, frezowanie, dłutowanie, szlifowanie i spawanie MAG/TIG w Hetmanicach k. Wschowy. Części na wymiar od 1 sztuki, wysyłka w całej Polsce. Zadzwoń.'
  },
  hero: {
    kicker: 'Hetmanice koło Wschowy · od 2018 roku',
    title: 'Obróbka metali i spawanie\u00a0– *Wschowa*',
    lead: 'Tam, gdzie kończy się standard, zaczyna się nasza precyzja. Dorabiamy części na wymiar – od jednej sztuki, dla firm i klientów indywidualnych z całej Polski.',
    footer: 'Obróbka metali i spawanie'
  },
  slides: [
    { id: 's1', img: '', caption: 'toczenie wałka na tokarce w warsztacie Jur-met', hidden: false },
    { id: 's2', img: '', caption: 'spawanie metodą TIG elementu ze stali nierdzewnej', hidden: false },
    { id: 's3', img: '', caption: 'gotowe tuleje i sworznie dorobione na wymiar', hidden: false }
  ],
  atuty: [tx('a1', 'Od 1 sztuki', 'prototypy i serie'), tx('a2', 'Na wzór lub rysunek', 'PDF, DXF, szkic'), tx('a3', 'Wysyłka kurierem', 'cała Polska')],
  about: {
    text: 'Jur-Met to lokalny warsztat **obróbki metali i usług ślusarsko-spawalniczych** w Hetmanicach koło Wschowy, działający nieprzerwanie od 2018 roku. Specjalizujemy się w precyzyjnej obróbce skrawaniem oraz spawaniu metodami MAG i TIG.\n\nPracujemy dla zakładów produkcyjnych i przemysłowych, firm budowlanych i transportowych, gospodarstw rolnych (nowe części do maszyn, ciągników i turów), warsztatów mechanicznych oraz klientów indywidualnych.\n\nObrabiamy stal czarną i gatunkową, nierdzewną oraz kwasoodporną, aluminium, mosiądz, brąz, a także tworzywa sztuczne, np. poliamid i teflon.',
    img1: '', alt1: 'warsztat Jur-met w Hetmanicach z maszynami do obróbki metali',
    img2: '', alt2: 'pomiar gotowego detalu suwmiarką'
  },
  wyroznij: [
    tx('w1', 'Nowe części pod wymiar', 'Sworznie, tuleje, wałki i nietypowe elementy konstrukcyjne według dokumentacji technicznej lub dostarczonego wzoru.'),
    tx('w2', 'Cały proces w jednym miejscu', 'Obróbka skrawaniem i spawanie MAG/TIG w jednym warsztacie, bez angażowania podwykonawców.'),
    tx('w3', 'Od sztuki po serie', 'Zamówienia jednostkowe dla klientów indywidualnych i rolników oraz powtarzalne serie dla firm.'),
    tx('w4', 'Solidne rzemiosło', 'Dokładność wykonania, krótkie terminy oraz uczciwa, rzetelna wycena.')
  ],
  uslugi: [
    usl('u1', 'Toczenie', 'Wałki, tuleje, sworznie i flansze toczone na wymiar. Toczymy także tarcze hamulcowe.'),
    usl('u2', 'Frezowanie', 'Frezowanie detali ze stali, metali nieżelaznych i tworzyw sztucznych według rysunku lub wzoru.'),
    usl('u3', 'Dłutowanie', 'Dłutowanie rowków wpustowych w tulejach, piastach i kołach.'),
    usl('u4', 'Szlifowanie', 'Szlifowanie powierzchni wymagających dokładnego wymiaru i gładkości.'),
    usl('u5', 'Wiercenie', 'Wykonywanie otworów w nowych i dostarczonych elementach.'),
    usl('u6', 'Spawanie MAG i TIG', 'Usługi spawalnicze i ślusarskie: łączenie elementów ze stali, w tym nierdzewnej, oraz innych metali.'),
    usl('u7', 'Dorabianie części na zamówienie', 'Nowe części do maszyn rolniczych i budowlanych, ładowaczy czołowych, turów i minikoparek – na wzór zużytego elementu.')
  ],
  kroki: [
    tx('k1', 'Zapytanie i dokumentacja', 'Przesyłają Państwo rysunek techniczny (np. PDF, DXF), szkic z wymiarami, zdjęcie albo dostarczają zużytą lub wzorcową część. Prosimy też o rodzaj materiału i liczbę sztuk.'),
    tx('k2', 'Analiza i wycena', 'Dobieramy gatunek materiału i technologię, a następnie przedstawiamy koszt oraz termin realizacji.'),
    tx('k3', 'Produkcja i kontrola', 'Wykonujemy detal na naszych maszynach i sprawdzamy zgodność wymiarów z dokumentacją.'),
    tx('k4', 'Odbiór lub wysyłka', 'Gotowe elementy można odebrać w zakładzie koło Wschowy albo wysyłamy je kurierem na terenie całej Polski.')
  ],
  uslugiNote: 'Każdy element wykonujemy na indywidualne zamówienie. Nie sprzedajemy gotowych części katalogowych i nie wykonujemy wielkogabarytowych konstrukcji stalowych (np. całych hal).',
  cennik: [], cennikNote: '',
  promocje: [], aktualnosci: [],
  galeria: [
    ph('g1', 'Sworznie i tuleje dorobione na wymiar', 'Toczenie'), ph('g2', 'Wałek wykonany według wzoru', 'Toczenie'),
    ph('g3', 'Element po frezowaniu', 'Frezowanie'), ph('g4', 'Rowek wpustowy po dłutowaniu', 'Dłutowanie'),
    ph('g5', 'Spoina wykonana metodą TIG', 'Spawanie'), ph('g6', 'Naprawiony element maszyny rolniczej', 'Spawanie')
  ],
  faq: [
    qa('f1', 'Nie mam profesjonalnego rysunku CAD. Czy mogę zamówić część na podstawie wzoru lub odręcznego szkicu?', 'Tak. Możemy wykonać nowy detal na podstawie dostarczonej przez Państwa zużytej części (na wzór) lub czytelnego szkicu z naniesionymi najważniejszymi wymiarami.'),
    qa('f2', 'Czy wysyłają Państwo gotowe części poza okolice Wschowy?', 'Tak, współpracujemy z klientami z całej Polski. Gotowe elementy solidnie pakujemy i wysyłamy firmą kurierską pod wskazany adres.'),
    qa('f3', 'Czy wykonują Państwo detale z materiału powierzonego przez klienta?', 'Tak, pracujemy zarówno na własnym, certyfikowanym materiale, jak i na materiale powierzonym przez zleceniodawcę.'),
    qa('f4', 'Czy wykonują Państwo pojedyncze sztuki, czy tylko duże serie?', 'Realizujemy zamówienia już od jednej sztuki – wykonujemy zarówno pojedyncze części zamienne i prototypy, jak i powtarzalne serie detali dla firm.'),
    qa('f5', 'Co przygotować do wyceny?', 'Najlepiej rysunek techniczny, szkic z wymiarami lub zdjęcie poglądowe oraz informację o materiale i liczbie sztuk.')
  ],
  hours: [1, 2, 3, 4, 5, 6, 0].map(d => ({ d, open: d >= 1 && d <= 5, from: '06:00', to: '14:00' })),
  special: [],
  contact: {
    phone: '+48 721 936 049', whatsapp: '+48 721 936 049', sms: true, email: '', messenger: '',
    street: 'Hetmanice 20', zip: '67-400', city: 'Wschowa', district: '', booking: '',
    facebook: 'https://www.facebook.com/profile.php?id=100089737249590', instagram: '', google: '', reviews: '',
    area: 'Cała Polska – wysyłka kurierem', lead: 'Najszybciej: telefon lub WhatsApp. Zdjęcie części, szkic albo rysunek prosimy wysłać na WhatsApp.'
  },
  info: { parking: '[DO UZUPEŁNIENIA]', payment: '[DO UZUPEŁNIENIA]', access: '[DO UZUPEŁNIENIA]', pickup: 'Odbiór osobisty w zakładzie w Hetmanicach lub wysyłka kurierem na terenie całej Polski.', rules: '' },
  company: {
    name: 'Jur-met Jakub Jurkowski', nip: '[NIP DO UZUPEŁNIENIA]', rodoEmail: '[E-MAIL DO UZUPEŁNIENIA]',
    clause: 'Administratorem danych jest {firma}, {adres}, NIP: {nip}. Dane przetwarzamy w celu odpowiedzi na wiadomość (art. 6 ust. 1 lit. b lub f RODO), do zakończenia korespondencji, nie dłużej niż 12 miesięcy. Powierzamy je dostawcom hostingu (Cloudflare) i poczty elektronicznej. Przysługuje Państwu prawo dostępu, sprostowania, usunięcia, ograniczenia przetwarzania, sprzeciwu, przenoszenia danych oraz skargi do Prezesa UODO.',
    policy: '**Administrator danych**\n\nAdministratorem danych jest {firma}, {adres}, NIP: {nip}. Kontakt: telefon {telefon}, e-mail: {email}.\n\n**Cele i podstawy**\n\nOdpowiedź na telefon, SMS, wiadomość lub zapytanie oraz przygotowanie wyceny: art. 6 ust. 1 lit. b RODO (działania przed zawarciem umowy) lub lit. f (prawnie uzasadniony interes – odpowiedź na wiadomość). Realizacja i rozliczenie zamówienia: art. 6 ust. 1 lit. b i c RODO.\n\n**Odbiorcy**\n\nCloudflare (hosting strony), dostawca poczty elektronicznej, firmy kurierskie (przy wysyłce), biuro rachunkowe. Kontakt przez WhatsApp lub Facebook odbywa się na zasadach tych usług (Meta).\n\n**Przekazywanie poza EOG**\n\nDostawcy mogą przetwarzać dane poza Europejskim Obszarem Gospodarczym na podstawie standardowych klauzul umownych lub programu Data Privacy Framework.\n\n**Okres przechowywania**\n\nKorespondencja: do jej zakończenia, nie dłużej niż 12 miesięcy. Dokumenty rozliczeniowe: przez okres wymagany przepisami.\n\n**Państwa prawa**\n\nDostęp do danych, sprostowanie, usunięcie, ograniczenie przetwarzania, sprzeciw, przenoszenie danych oraz skarga do Prezesa Urzędu Ochrony Danych Osobowych.\n\n**Pliki cookies**\n\nStrona używa wyłącznie niezbędnego pliku cookie sesji panelu administratora oraz pamięci przeglądarki na ustawienia strony. Nie stosujemy analityki ani pikseli śledzących. Mapa Google ładuje się dopiero po kliknięciu i wtedy Google może zapisywać własne pliki cookies.'
  },
  form: { on: false, turnstile: '' },
  look: { reveal: true, cursor: false, bg: false, transitions: true },
  sections: [
    sec('o-nas', 'O firmie', 'Warsztat obróbki metali w Hetmanicach', 'Rzemiosło, dokładność i uczciwa wycena.'),
    sec('uslugi', 'Usługi', 'Obróbka skrawaniem i usługi spawalnicze', 'Toczenie, frezowanie i dorabianie części na wymiar – dla przemysłu, budownictwa, transportu i rolnictwa.'),
    sec('promocje', 'Promocje', 'Aktualne promocje', ''),
    sec('aktualnosci', 'Aktualności', 'Aktualności z warsztatu', ''),
    sec('cennik', 'Cennik', 'Cennik', '', false),
    sec('realizacje', 'Realizacje', 'Nasze realizacje', 'Przykłady części i prac wykonanych w warsztacie.'),
    sec('faq', 'Pytania', 'Najczęstsze pytania', 'O dorabianiu części, materiałach i wysyłce.'),
    sec('godziny', 'Godziny', 'Godziny otwarcia', ''),
    sec('kontakt', 'Kontakt', 'Kontakt i wycena', 'Prosimy o telefon, SMS lub wiadomość na WhatsApp.'),
    sec('dojazd', 'Dojazd', 'Mapa i dojazd – Hetmanice koło Wschowy', 'Odbiór części na miejscu lub wysyłka kurierem w całej Polsce.')
  ],
  languages: [{ code: 'pl', name: 'Polski', on: true }],
  i18n: {}
};
