/*
 * Sale Weeks Januar 2027: die EINE Angebotsliste.
 *
 * Alle Preise und Konditionen stammen aus 0127_Katalog_Sale_De.pdf (Seitenangabe in `src`).
 * Der Katalog ist Grundlage, NICHT die Preisfreigabe. Vor Launch pro Angebot bestätigen:
 * Variante, Verfügbarkeit, Preis/Konditionen, Vorteil je Abschlusskanal, Gültigkeit, Ziel-URL.
 *
 * Felder
 *   id       stabiler Schlüssel (Tracking, Anker, Deep Links)
 *   price    Sale-Preis in CHF        was   Vergleichspreis («statt»), leer = kein Rabatt
 *   url      Produkt-/Angebotsdetailseite auf mobilezone.ch. Leer = Fallback auf Anker der Unterseite,
 *            im Prüfmodus als «Ziel-URL fehlt» markiert.
 *   pending  Text = Angebot NICHT freigegeben. Wird Kunden nie gezeigt, nur im Prüfmodus (?pruefen).
 *   soldOut  true = ausverkauft: Karte wird ans Ende gestellt und zeigt Ersatzangebote.
 */
window.SALE = {
  campaign: {
    name: 'Sale Weeks',
    start: '2027-01-11T00:00:00+01:00',
    end: '2027-01-24T23:59:59+01:00',
    label: '11.–24. Januar 2027',
    // Hub und Folgeaktion nach Ablauf (URL bleibt gleich, Inhalte wechseln).
    hubUrl: 'https://www.mobilezone.ch/de/sales-weeks',
    afterSaleLinks: [
      { label: 'Aktuelle Handy-Angebote', href: 'https://www.mobilezone.ch/de/' },
      { label: 'Handyabos vergleichen', href: 'https://www.mobilezone.ch/de/' }
    ],
    catalogPdf: '', // optional: Link auf den PDF-Katalog. Leer = Link wird nicht angezeigt.
    // Vorschau-Leiste (Phase umschalten, Prüfmodus). Vor dem Livegang auf false setzen.
    previewBar: true
  },

  services: {
    sellUrl: 'https://www.mobilezone.ch/de/handy-verkaufen',
    shopFinderUrl: '',
    flexrateUrl: ''
  },

  /* ---------------- Handy & Tablet ohne Abo (Katalog S. 2–4) ---------------- */
  devices: [
    { id: 'iphone-16e', brand: 'Apple', name: 'iPhone 16e', spec: '128 GB', type: 'phone', price: 549.95, was: 629.95, src: 'S. 2', flexrate: true },
    { id: 'iphone-17', brand: 'Apple', name: 'iPhone 17', spec: '256 GB', type: 'phone', price: 849.95, was: 899.95, src: 'S. 2', flexrate: true },
    { id: 'ipad-11', brand: 'Apple', name: 'iPad 11 (2025)', spec: 'WiFi, 128 GB', type: 'tablet', price: 399.95, was: 429.95, src: 'S. 2' },
    { id: 'galaxy-z-flip8', brand: 'Samsung', name: 'Galaxy Z Flip8', spec: '256 GB, 5G', type: 'phone', price: 699.95, was: 1149.95, src: 'S. 3', flexrate: true },
    { id: 'galaxy-a37', brand: 'Samsung', name: 'Galaxy A37', spec: '128 GB', type: 'phone', price: 299, was: 379, src: 'S. 3', budget: true },
    { id: 'galaxy-tab-a11', brand: 'Samsung', name: 'Galaxy Tab A11', spec: '128 GB, LTE', type: 'tablet', price: 199.95, was: 219.95, src: 'S. 3', budget: true },
    { id: 'pixel-11-pro', brand: 'Google', name: 'Pixel 11 Pro', spec: '256 GB, 5G', type: 'phone', price: 799, was: 1049, src: 'S. 4', flexrate: true },
    { id: 'pixel-10a', brand: 'Google', name: 'Pixel 10a', spec: '128 GB, 5G', type: 'phone', price: 399, was: 599, src: 'S. 4', budget: true }
  ],

  /* ---------------- jusit: gebraucht (Katalog S. 5) ---------------- */
  jusit: {
    url: '', // Ziel: kaufbarer jusit-Bestand. Falls jusit.ch: external auf true lassen.
    external: true,
    items: [
      { id: 'jusit-iphone-13', brand: 'Apple', name: 'iPhone 13', spec: 'gebraucht, geprüft', type: 'phone', from: true, price: 249, was: 399, src: 'S. 5' },
      { id: 'jusit-iphone-14', brand: 'Apple', name: 'iPhone 14', spec: 'gebraucht, geprüft', type: 'phone', from: true, price: 349, was: 469, src: 'S. 5' },
      { id: 'jusit-galaxy-s26-fe', brand: 'Samsung', name: 'Galaxy S26 FE', spec: 'gebraucht, geprüft', type: 'phone', from: true, price: 449, was: 599, src: 'S. 5' },
      { id: 'jusit-galaxy-tab-s8', brand: 'Samsung', name: 'Galaxy Tab S8 5G', spec: 'gebraucht, geprüft', type: 'tablet', from: true, price: 299, was: 459, src: 'S. 5' }
    ]
  },

  /* ---------------- Handy mit Abo (Katalog S. 12–13, 18–19) ---------------- */
  plans: {
    'swisscom-blue-mobile-l': {
      provider: 'Swisscom', name: 'blue Mobile L', price: 69.90, was: 101.80, months: 24,
      activation: { fee: 59.90, waived: true },
      ch: ['Unlimitierte Daten', 'Unlimitierte Anrufe'],
      abroad: ['Unlimitierte Anrufe in EU/UK/CH', 'Unlimitierte Daten in EU/UK', '10 GB/Jahr in USA, Kanada, Balkan und Türkei'],
      credit: { withDevice: true, shop: 'CHF 100.– mobilezone-Guthaben bei Abschluss im Shop', online: 'CHF 100.– mobilezone-Gutschein bei Online-Abschluss' },
      src: 'S. 12'
    },
    'wingo-red': {
      provider: 'Wingo', name: 'Wingo Red', price: 25.95, was: 79, months: 24,
      activation: { fee: 59, waived: true },
      ch: ['Unlimitierte Daten', 'Unlimitierte Anrufe'],
      abroad: ['4 GB Surfen in der EU, UK, US, Kanada und Türkei'],
      credit: { withDevice: false, shop: 'CHF 100.– mobilezone-Guthaben bei Abschluss ohne Gerät im Shop', online: 'CHF 100.– mobilezone-Gutschein bei Online-Abschluss ohne Gerät' },
      src: 'S. 18'
    }
  },

  bundles: [
    { id: 'galaxy-s26-blue-mobile-l', brand: 'Samsung', name: 'Galaxy S26', spec: '256 GB, alle Farben', plan: 'swisscom-blue-mobile-l',
      price: 299.95, was: 899, firstRate: 13.60, rate: 12.45, src: 'S. 12' },
    { id: 'pixel-11-blue-mobile-l', brand: 'Google', name: 'Pixel 11', spec: '256 GB, alle Farben', plan: 'swisscom-blue-mobile-l',
      price: 399.95, was: 899.95, firstRate: 17, rate: 16.65, src: 'S. 13' },
    { id: 'iphone-18-pro-blue-mobile-l', brand: 'Apple', name: 'iPhone 18 Pro', spec: '256 GB, alle Farben', plan: 'swisscom-blue-mobile-l',
      price: 899.95, was: 1199.95, firstRate: 38.60, rate: 37.45, src: 'S. 13' },
    { id: 'galaxy-s26-fe-wingo-red', brand: 'Samsung', name: 'Galaxy S26 FE', spec: '256 GB, alle Farben', plan: 'wingo-red',
      price: 199.95, was: 729.95, firstRate: 9.05, rate: 8.30, src: 'S. 18',
      pending: 'Katalog S. 18 zeigt «statt 7299.95», Fussnote 729.95. Guthaben-Fussnote gilt nur «ohne Gerät»: Vorteil für Bundle klären.' },
    { id: 'pixel-11-pro-wingo-red', brand: 'Google', name: 'Pixel 11 Pro', spec: '256 GB, alle Farben', plan: 'wingo-red',
      price: 649, was: 1049, firstRate: 28, rate: 27, src: 'S. 19',
      pending: 'Sichtbar 649.95 statt 1\'0499.95, Fussnote 649.– statt 1\'049.–. Rabatt -38% passt zu keinem der Werte.' }
  ],

  /* ---------------- Nur Abo (Katalog S. 12, 16, 18, Rückseite) ---------------- */
  simOnly: [
    { id: 'salt-europe-max', provider: 'Salt', name: 'Salt Europe Max', need: ['europa', 'reisen'],
      price: 34.95, was: 106.95, months: 24, minTerm: 24,
      activation: { fee: 59.95, waived: false },
      data: 'Unlimitiert', calls: 'Unlimitiert',
      roaming: '40 GB Highspeed in der Europe Zone · 10 GB Highspeed in der Travel Zone (u.a. Türkei & Thailand)',
      roamingCalls: 'Unlimitiert in Europa/US/Kanada',
      extra: 'CHF 100.– mobilezone-Guthaben (Shop) bzw. -Gutschein (online)',
      src: 'S. 16' },
    { id: 'talktalk-all-in', provider: 'TalkTalk', name: 'TalkTalk ALL IN', need: ['reisen', 'europa'], from: true,
      price: 29.95, was: 102.95, months: 24,
      activation: { fee: 49, waived: true },
      data: 'Unlimitiert', calls: 'Unlimitiert',
      roaming: 'Unlimitierte Daten im Ausland',
      roamingCalls: 'Unlimitierte Anrufe ins und im Ausland',
      extra: '1. Jahr TCS-Cyberschutzbrief geschenkt (Wert CHF 101.–/Jahr)',
      note: 'Länderzone für «Ausland» vor Launch ergänzen (Katalog nennt keine Länder).',
      src: 'Rückseite' },
    { id: 'swisscom-blue-mobile-l-sim', provider: 'Swisscom', name: 'blue Mobile L', need: ['schweiz', 'europa'],
      price: 69.90, was: 101.80, months: 24,
      activation: { fee: 59.90, waived: true },
      data: 'Unlimitiert', calls: 'Unlimitiert',
      roaming: 'Unlimitierte Daten in EU/UK · 10 GB/Jahr in USA, Kanada, Balkan und Türkei',
      roamingCalls: 'Unlimitiert in EU/UK/CH',
      extra: 'CHF 100.– mobilezone-Guthaben (Shop) bzw. -Gutschein (online)',
      src: 'S. 12',
      pending: 'Laut Briefing nur Salt und TalkTalk als Nur-Abo-Beispiele; Swisscom ohne Gerät separat freigeben.' },
    { id: 'wingo-red-sim', provider: 'Wingo', name: 'Wingo Red', need: ['schweiz'],
      price: 25.95, was: 79, months: 24,
      activation: { fee: 59, waived: true },
      data: 'Unlimitiert', calls: 'Unlimitiert',
      roaming: '4 GB in EU, UK, US, Kanada und Türkei',
      roamingCalls: '–',
      extra: 'CHF 100.– mobilezone-Guthaben (Shop) bzw. -Gutschein (online), nur ohne Gerät',
      src: 'S. 18',
      pending: 'Wingo-Seiten S. 18–19 noch in Korrektur (Fussnoten/Preise). Erst nach Freigabe zeigen.' }
  ],

  /* ---------------- Internet & TV (Katalog S. 13, 19; Sunrise S. 15 ausgeschlossen) ---------------- */
  home: [
    { id: 'swisscom-blue-internet-tv-l', provider: 'Swisscom', name: 'blue Internet L & blue TV L', kind: 'tv',
      price: 79.80, was: 127.60, months: 24,
      activation: { fee: 99.90, waived: true },
      features: ['Internet bis zu 10 Gbit/s', '330+ TV-Sender', '7 Tage Replay', "2'000 h Aufnahmen"],
      extra: 'CHF 100.– mobilezone-Guthaben (Shop) bzw. -Gutschein (online)',
      src: 'S. 13' },
    { id: 'wingo-internet-red', provider: 'Wingo', name: 'Wingo Internet Red', kind: 'internet',
      price: 39.95, was: 74, months: 24,
      activation: { fee: 0, waived: true },
      features: ['Internet bis zu 500 Mbit/s', 'Festnetz: 60 Min. Anrufe'],
      src: 'S. 19',
      pending: 'Fussnote S. 19 beschreibt das Swisscom-Angebot. Laut Briefing bis zur Korrektur nicht bewerben.' }
  ],

  /* ---------------- Zubehör (Katalog S. 2–4, 6–7) ---------------- */
  accessories: [
    { id: 'airpods-pro-3', brand: 'Apple', name: 'AirPods Pro 3', spec: 'Bluetooth Headset', group: 'audio', price: 184.95, was: 219.95, src: 'S. 2' },
    { id: 'galaxy-buds4-pro', brand: 'Samsung', name: 'Galaxy Buds4 Pro', spec: 'Bluetooth Kopfhörer', group: 'audio', price: 169, was: 219, src: 'S. 3' },
    { id: 'pixel-buds-pro', brand: 'Google', name: 'Pixel Buds Pro', spec: 'Bluetooth Kopfhörer', group: 'audio', price: 99, was: 199, src: 'S. 4' },
    { id: 'pixel-buds-2a', brand: 'Google', name: 'Pixel Buds 2a', spec: 'Bluetooth Kopfhörer', group: 'audio', price: 99.90, was: 199.90, src: 'S. 4' },
    { id: 'sony-wh-ch720n', brand: 'Sony', name: 'WH-CH720N', spec: 'Bluetooth Headset', group: 'audio', price: 79.95, was: 149, src: 'S. 6' },
    { id: 'mondo-freestyle', brand: 'Mondo', name: 'Freestyle', spec: 'Bluetooth Headset', group: 'audio', price: 59.95, was: 79.95, src: 'S. 6' },
    { id: 'itstyle-anc-odissey', brand: 'ITSTYLE', name: 'ANC Odissey', spec: 'Bluetooth Headset', group: 'audio', price: 29.95, was: 49.95, src: 'S. 6' },
    { id: 'itstyle-anc-vision', brand: 'ITSTYLE', name: 'ANC Vision', spec: 'Bluetooth Headset', group: 'audio', price: 24.95, was: 49.95, src: 'S. 6' },
    { id: 'nowgo-f8', brand: 'NowGo', name: 'F8 Outdoor', spec: 'Bluetooth Speaker', group: 'audio', price: 99.95, was: 149.95, src: 'S. 6' },
    { id: 'freshnrebel-bold-l3', brand: "Fresh 'n Rebel", name: 'BOLD L3', spec: 'Bluetooth Speaker, wasserdicht', group: 'audio', price: 119.95, was: 149.95, src: 'S. 6' },
    { id: 'abyx-dab', brand: 'ABYX', name: 'DAB Radio', spec: 'Digitalradio', group: 'audio', price: 89.95, was: 139.95, src: 'S. 6' },

    { id: 'apple-watch-se-3', brand: 'Apple', name: 'Watch SE 3 (2026)', spec: 'GPS, 40 mm', group: 'watch', price: 229.95, src: 'S. 2' },
    { id: 'galaxy-watch-ultra2', brand: 'Samsung', name: 'Galaxy Watch Ultra2', spec: 'LTE, 47 mm', group: 'watch', price: 549.95, was: 649.95, src: 'S. 3' },
    { id: 'pixel-watch-4', brand: 'Google', name: 'Pixel Watch 4', spec: 'WiFi, 45 mm', group: 'watch', price: 299, was: 409, src: 'S. 4' },
    { id: 'ksix-hero-2', brand: 'KSIX', name: 'HERO 2', spec: 'Smartwatch', group: 'watch', price: 49.95, was: 99.95, src: 'S. 7' },
    { id: 'ksix-core-3', brand: 'KSIX', name: 'CORE 3', spec: 'Smartwatch', group: 'watch', price: 49.95, was: 99.95, src: 'S. 7' },
    { id: 'ksix-iria', brand: 'KSIX', name: 'IRIA', spec: 'Smartwatch, 2 Farben', group: 'watch', price: 59.95, was: 129.95, src: 'S. 7' },
    { id: 'ksix-serena', brand: 'KSIX', name: 'Serena', spec: 'Smartband', group: 'watch', price: 59.95, was: 129.95, src: 'S. 7' },
    { id: 'ksix-elite', brand: 'KSIX', name: 'ELITE', spec: 'Smartwatch', group: 'watch', price: 59.95, was: 129.95, src: 'S. 7' },
    { id: 'ksix-horizon', brand: 'KSIX', name: 'HORIZON', spec: 'Smartwatch', group: 'watch', price: 59.95, was: 129.95, src: 'S. 7' },
    { id: 'ksix-lia', brand: 'KSIX', name: 'LIA', spec: 'Smartwatch', group: 'watch', price: 59.95, was: 129.95, src: 'S. 7' },
    { id: 'tcl-movetime-mt46x', brand: 'TCL', name: 'Movetime Family Watch MT46X', spec: 'Kinder-Smartwatch', group: 'watch', price: 79.95, was: 169.95, src: 'S. 7' },

    { id: 'airtag-2', brand: 'Apple', name: 'AirTag (2. Gen.)', spec: 'Tracker', group: 'charge', price: 24.95, was: 29.95, src: 'S. 2' },
    { id: 'pixelsnap-ringstand', brand: 'Google', name: 'Pixelsnap Ringstand', spec: 'Magnetisch', group: 'charge', price: 19.95, was: 29.95, src: 'S. 4' },

    { id: 'tcl-projector-c1', brand: 'TCL', name: 'Projector C1', spec: 'Mini-Beamer', group: 'home', price: 179.95, was: 249.95, src: 'S. 6' }
  ],

  /* ---------------- Apfelkiste (Katalog S. 8–11): neu im Sortiment, meist ohne Rabatt ---------------- */
  apfelkiste: {
    url: '',           // Apfelkiste-Sortiment auf mobilezone.ch
    externalUrl: 'https://www.apfelkiste.ch',
    voucher: { code: 'MZ10AB50', value: 10, min: 50, until: '2027-01-17T23:59:59+01:00',
      terms: 'Gültig bis 17.01.2027 auf apfelkiste.ch ab einem Einkauf von CHF 50.–. Ausgenommen sind Apfelkiste-Gutscheine sowie Produkte der Marke LEGO. Nicht kumulierbar mit anderen Aktionen und Rabatten.' },
    items: [
      { id: 'ak-charging-cable', name: 'Kisten Trends Data & Charging Cable', spec: 'USB-C auf USB-C, 1 m', theme: 'handy', price: 19.95, was: 24.95 },
      { id: 'ak-usb-c-spinner', name: 'Kisten Basics USB-C Spinner', spec: 'Ladekabel', theme: 'handy', price: 19.95, was: 24.95 },
      { id: 'ak-powerbank', name: 'Kisten Classic Magnetische Powerbank', spec: "10'000 / 5'000 mAh", theme: 'handy', price: 29.95, upTo: true },
      { id: 'ak-cable-clip', name: 'AK Kisten Basics Magnetic Cable Organizer Clip', spec: '10er-Pack', theme: 'handy', price: 14.95 },
      { id: 'ak-phone-strap', name: 'AK Kisten Trends Cotton Phone Strap', spec: 'Handykette', theme: 'handy', price: 24.95 },
      { id: 'ak-phone-patch', name: 'AK Kisten Trends Universal Phone Patch', spec: 'Einlege-Pad für Handyketten', theme: 'handy', price: 9.95 },
      { id: 'ak-rfid-bag', name: 'Paladin Phone Shield RFID Blocking Bag', spec: 'Schutz vor fremden Lesegeräten', theme: 'handy', price: 29.95 },
      { id: 'ak-rfid-card', name: 'Paladin NFC/RFID Blocker Card', spec: 'Kreditkartenschutz', theme: 'handy', price: 12.95 },
      { id: 'ak-webcam-cover', name: 'AK Kisten Basics Webcam Cover', spec: '3er-Pack', theme: 'handy', price: 8.95 },

      { id: 'ak-smart-calendar', name: 'Kisten Classic Digitaler Smart Calendar', spec: '10.1 Zoll', theme: 'licht', price: 119.95 },
      { id: 'ak-sunset-lamp', name: 'AK Kisten Basics Sunset Projector Lamp', spec: 'USB', theme: 'licht', price: 26.95 },
      { id: 'ak-led-strip', name: 'AK Kisten Basics LED Light Strip', spec: '3 m, 180 LEDs RGB', theme: 'licht', price: 34.95 },
      { id: 'ak-night-light', name: 'Esmée Magnetic Wireless LED Night Light', spec: '3er-Pack', theme: 'licht', price: 14.95 },

      { id: 'ak-cat-collar', name: 'AK Kisten Basics Cat Collar AirTag Holder', spec: 'mit Reflektor & Glöckchen', theme: 'haushalt', price: 13.95 },
      { id: 'ak-lint-balls', name: 'AK Kisten Basics Lint Balls Pet Hair Remover', spec: '3er-Pack', theme: 'haushalt', price: 9.95 },
      { id: 'ak-pet-brush', name: 'AK Kisten Basics Self Cleaning Pet Brush', spec: 'Selbstreinigende Fellbürste', theme: 'haushalt', price: 14.95 },
      { id: 'ak-drip-stop', name: 'AK Kisten Basics Wine Pourer Drip Stop', spec: '2er-Pack', theme: 'haushalt', price: 4.95 },
      { id: 'ak-cutting-board', name: 'AK Kisten Basics Stainless Steel Cutting Board', spec: '30 × 20 cm', theme: 'haushalt', price: 14.95 },
      { id: 'ak-spray-bottle', name: 'AK Kisten Basics Spray Bottle', spec: 'Öl/Essig, 200 ml', theme: 'haushalt', price: 14.95 },
      { id: 'ak-windscreen', name: 'Werkstein Magnetic Windscreen Cover', spec: 'UV/Regen/Winter', theme: 'haushalt', price: 39.95 },
      { id: 'ak-car-brush', name: 'AK Kisten Basics Universal Car Cleaning Brush', spec: 'Auto-Reinigungsbürste', theme: 'haushalt', price: 9.95 },

      { id: 'ak-drawing-board', name: 'AK Kisten Basics Dimmable LED Drawing Board', spec: 'A4', theme: 'kids', price: 29.95 },
      { id: 'ak-lcd-tablet', name: 'AK Kisten Basics Reusable LCD Writing Tablet', spec: '22 × 14.5 cm', theme: 'kids', price: 22.95 },
      { id: 'ak-flying-ball', name: 'I AM CREATIVE Kids Flying Ball Toy', spec: 'mit LED-Lichtern', theme: 'kids', price: 14.95 },
      { id: 'ak-kite', name: 'I AM CREATIVE Kite Set', spec: 'inkl. Zubehör', theme: 'kids', price: 9.95 },
      { id: 'ak-squishy', name: 'Apfelkiste Squishy Square Duck Face', spec: '', theme: 'kids', price: 12.95 },
      { id: 'ak-id-wristband', name: "AK Kisten Basics Children's Emergency ID Wristband", spec: '8er-Pack', theme: 'kids', price: 8.95 },
      { id: 'ak-edge-protector', name: 'AK Kisten Basics Child Safety Edge Protector', spec: '10er-Pack', theme: 'kids', price: 12.95 },
      { id: 'ak-safety-lock', name: 'AK Kisten Basics Child Safety Lock Cabinet', spec: '10er-Pack', theme: 'kids', price: 16.95 }
    ]
  },

  /* ---------------- Services (Katalog S. 17) ---------------- */
  sellExample: { device: 'iPhone 16 Pro', spec: '128 GB, leichte Gebrauchsspuren', amount: 400 },
  flexrateExample: { device: 'Apple iPhone 18 Pro Max', monthly: 42.36, total: 974.25, was: 1299, months: null,
    pending: 'Laufzeit fehlt im Katalog (974.25 / 42.36 ≈ 23 Monate). Rate nur mit Laufzeit und Gesamtpreis zeigen.' },

  /* Redaktionelle Top-Deals auf dem Hub: je Kaufpfad höchstens eins. */
  topDeals: ['iphone-16e', 'salt-europe-max', 'galaxy-s26-blue-mobile-l', 'swisscom-blue-internet-tv-l', 'sony-wh-ch720n']
};

/* Konditionen (Fussnoten) gemäss Katalog, wortnah. Werden unter den Angeboten der jeweiligen Seite gezeigt. */
window.SALE.terms = {
  devices: 'Gültig vom 11.01. bis 24.01.2027. Nur solange Vorrat. Preise in CHF inkl. MWST.',
  jusit: 'jusit: geprüfte, wiederaufbereitete Gebrauchtgeräte. «ab»-Preise abhängig von Zustand und Speicher. Gültig vom 11.01. bis 24.01.2027, nur solange Vorrat.',
  'swisscom-blue-mobile-l': 'Gültig vom 11.01. bis 24.01.2027 bei Neuabschluss eines Swisscom blue Mobile L (CHF 69.90/Monat statt CHF 101.80) für 24 Monate. Mit einem Samsung Galaxy S26 256GB (alle Farben): Gesamtkaufpreis CHF 299.95 statt CHF 899.–, zahlbar einmalig oder in 24 monatlichen Raten: erste Rate CHF 13.60, danach 23 Raten à CHF 12.45. Mit einem Google Pixel 11 256GB (alle Farben): Gesamtkaufpreis CHF 399.95 statt CHF 899.95, zahlbar einmalig oder in 24 monatlichen Raten: erste Rate CHF 17.–, danach 23 Raten à CHF 16.65. Mit einem Apple iPhone 18 Pro 256GB (alle Farben): Gesamtkaufpreis CHF 899.95 statt CHF 1\'199.95, zahlbar einmalig oder in 24 monatlichen Raten: erste Rate CHF 38.60, danach 23 Raten à CHF 37.45. Ratenzahlung zins- und gebührenfrei. Der Rabatt von CHF 31.90 wird monatlich auf der Rechnung gutgeschrieben. Der Rabatt verfällt nach 24 Monaten. Zusätzlich CHF 100.– mobilezone-Guthaben geschenkt bei Abschluss im Shop; ein allfälliges Restguthaben ist als mobilezone-Gutschein erhältlich. Bei Online-Abschluss wird ein mobilezone-Gutschein im Wert von CHF 100.– ausgestellt. Keine Barauszahlung. Aktivierungsgebühr von CHF 59.90 geschenkt.',
  'wingo-red': 'Gültig vom 11.01. bis 24.01.2027 bei Neuabschluss eines Wingo Red (CHF 25.95/Monat statt CHF 79.–) für 24 Monate. Der Rabatt von CHF 53.05 wird monatlich auf der Rechnung gutgeschrieben. Der Rabatt verfällt nach 24 Monaten. Zusätzlich CHF 100.– mobilezone-Guthaben geschenkt bei Abschluss ohne Gerät im Shop; ein allfälliges Restguthaben ist als mobilezone-Gutschein erhältlich. Bei Online-Abschluss ohne Gerät wird ein mobilezone-Gutschein im Wert von CHF 100.– ausgestellt. Keine Barauszahlung. Aktivierungsgebühr von CHF 59.– geschenkt.',
  'salt-europe-max': 'Gültig vom 11.01.2027 bis 24.01.2027 bei Neuabschluss von Salt Europe Max (CHF 34.95/Monat statt 106.95) für 24 Monate. Der Rabatt von CHF 72.– wird pro Monat auf der Rechnung gutgeschrieben. Exkl. Aktivierungsgebühr von CHF 59.95. Zusätzlich CHF 100.– mobilezone-Guthaben geschenkt bei Abschluss im Shop; ein allfälliges Restguthaben ist als mobilezone-Gutschein erhältlich. Bei Online-Abschluss wird ein mobilezone-Gutschein im Wert von CHF 100.– ausgestellt. Keine Barauszahlung. Mindestvertragsdauer 24 Monate.',
  'talktalk-all-in': 'Gültig vom 11.01. bis 24.01.2027 bei Neuabschluss eines TalkTalk ALL IN Abos (CHF 29.95 pro Monat statt 102.95 pro Monat) für 24 Monate. Der Rabatt von CHF 73.– wird pro Monat auf der Rechnung gutgeschrieben. Nach 24 Monaten entfällt der Rabatt. Zusätzlich gibt es im ersten Jahr den TCS-Cyberschutzbrief im Wert von CHF 101.–/Jahr geschenkt. Zusätzlich Aktivierungsgebühr geschenkt im Wert von CHF 49.–.',
  'swisscom-blue-internet-tv-l': 'Gültig vom 11.01. bis 24.01.2027 bei Neuabschluss eines Swisscom blue Internet L & blue TV L (CHF 79.80/Monat statt CHF 127.60) für 24 Monate. Der Rabatt von CHF 47.80 wird monatlich auf der Rechnung gutgeschrieben. Nach 24 Monaten entfällt der Rabatt. Zusätzlich CHF 100.– mobilezone-Guthaben geschenkt bei Abschluss im Shop; ein allfälliges Restguthaben ist als mobilezone-Gutschein erhältlich. Bei Online-Abschluss wird ein mobilezone-Gutschein im Wert von CHF 100.– ausgestellt. Keine Barauszahlung. Aktivierungsgebühr von CHF 99.90 geschenkt.'
};
