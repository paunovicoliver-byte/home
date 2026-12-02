# Sale Weeks Januar 2027: Landingpage und Kaufpfade (Prototyp)

Hauptseite plus fünf Kaufpfade für mobilezone.ch, aufgebaut nach dem Briefing «Kundenführung Sales Weeks Januar 2027».
Alle Angebote stammen aus `0127_Katalog_Sale_De.pdf`. Der Katalog ist **nicht** die Preisfreigabe.

Ansehen: `sales-weeks/index.html` im Browser öffnen (funktioniert auch lokal ohne Server).

| Seite | Datei | Inhalt |
|---|---|---|
| Hub `/sales-weeks` | `index.html` | Kampagnenkopf, 5 Kaufabsichten, Top-Deals, jusit & Apfelkiste, Hilfe, FAQ |
| Handy ohne Abo `/handys` | `handys/` | 8 Geräte + 4 jusit; Filter Apple/Samsung/Google/Budget/Tablets/Gebraucht, «Nur verfügbare» |
| Handy mit Abo `/handy-mit-abo` | `handy-mit-abo/` | 3 Swisscom-Bundles: Gerät, Raten, Abopreis, Folgepreis, Aktivierung, Bonus je Kanal, Total 24 Mt. |
| Nur Abo `/handyabos` | `handyabos/` | Salt Europe Max, TalkTalk ALL IN; nach Bedarf filterbar; gleiche Vergleichszeilen |
| Internet & TV `/internet-tv` | `internet-tv/` | Swisscom blue Internet L & blue TV L; Internet-only getrennt (leer → Hinweis) |
| Zubehör `/zubehoer` | `zubehoer/` | Audio, Smartwatches, Laden & Schutz, Home; Apfelkiste als eigener Block nach Themen + Gutschein |

## So ist es gebaut

- `assets/offers.js`: **die eine Angebotsliste**. Preise, Konditionen, Fussnoten, Ziel-URLs, Top-Deals. Nur hier ändern.
- `assets/sale.js`: rendert alle Seiten aus der Liste, Filter, Phasen, Tracking.
- `assets/sale.css`: Gestaltung; Farben und Schriften oben unter `:root` ans CI anpassen.

**Freigabe pro Angebot:** Ein Angebot mit `pending: '…'` wird Kunden nie gezeigt.
Zum Freigeben die `pending`-Zeile löschen. Mit `soldOut: true` wird es als ausverkauft markiert und zeigt Ersatzangebote.

**Prüfmodus:** `?pruefen` an die URL hängen. Zeigt auch nicht freigegebene Angebote (gelb markiert, mit Grund),
fehlende Ziel-URLs und die Katalogseite jedes Angebots.

**Phasen (URL bleibt gleich):** Vor dem 11.01. Zeitraum + Link auf reguläre Angebote; ab 11.01. Sale;
nach dem 24.01. Sale-Preise, Banner und Gutschein weg, Links auf aktuelle Aktionen. Der Apfelkiste-Gutschein
verschwindet nach dem 17.01. Im Prototyp steht `previewBar: true`: unten erscheint eine Leiste zum Umschalten,
und es wird «Aktion läuft» angezeigt. **Vor Livegang `previewBar: false` setzen**, dann entscheidet das Datum.

**Deep Links / QR / Anzeigen:** `handys/?filter=apple`, `handys/?filter=gebraucht`, `handyabos/?filter=europa`,
`zubehoer/#apfelkiste`, `…/#<angebots-id>` (hebt die Karte hervor).

**Tracking (`dataLayer`):** `sale_view`, `sale_click` (link_type intent/topdeal/offer/service/nav, sale_intent, offer_id),
`sale_external_click` (jusit.ch, apfelkiste.ch, getrennt zählen, nicht als Abschluss), `sale_filter`.
Einstiegsquelle aus `utm_source`/`utm_campaign` oder Referrer als `entry_source`. Läuft über GTM/Consent wie bisher.

## Vor Launch offen (aus Katalog und Briefing)

**Nicht übernommen / zurückgehalten**
- Deckblatt: «-47%*» und Fussnote Salt Europe Data **03.08.–16.08.2026**. Kein Maximalrabatt im Kopf verwendet.
- «SALE bis zum 16.08.2026»-Stempel auf S. 3–19: August-Reste im Layout.
- Sunrise S. 14–15: Fussnoten August 2026, Home-Label abweichend (Up Home L vs. Karte); im PDF zudem überdeckt. **Nicht eingebaut.**
- Wingo S. 18 Galaxy S26 FE: sichtbar «statt 7299.95», Fussnote 729.95. → `pending`
- Wingo S. 19 Pixel 11 Pro: sichtbar 649.95 statt 1'0499.95, Fussnote 649.– statt 1'049.–. → `pending`
- Wingo Internet Red S. 19: Fussnote ist die Swisscom-Fussnote. → `pending`
- Wingo-Guthaben gilt laut Fussnote nur **ohne Gerät**: bei Wingo-Bundles kein Bonus angezeigt.
- Swisscom blue Mobile L und Wingo Red als reines Abo: laut Briefing erst nach Freigabe → `pending`.
- FLEXRATE-Beispiel iPhone 18 Pro Max 42.36/Mt., Total 974.25: Laufzeit fehlt. Darum keine Rate gezeigt.

**Zu klären**
- Rückseite: Platzhalter «Headline!» über dem TalkTalk-Angebot.
- TalkTalk ALL IN: «Unlimitierte Daten im Ausland» ohne Länderliste.
- Swisscom-Bundles: Mindestvertragsdauer steht nicht in der Fussnote (nur «Rabatt 24 Monate»).
- Briefing nennt «iPhone 16 ohne Abo» als Top-Deal; der Katalog hat iPhone 16e und iPhone 17. Eingesetzt: iPhone 16e.
- Apple Watch SE 3 (229.95) und fast alle Apfelkiste-Produkte haben keinen Streichpreis: als «Regulärer Preis» bzw. ohne Sale-Badge.
- Deckblatt-PDF enthält eine Notiz «Orlik nicht vergessen :-)» über dem Titelbild.

**Technisch vor Livegang**
- In `offers.js` für jedes Angebot `url` setzen (Produkt-/Bundle-Detailseite), dazu `jusit.url`, `apfelkiste.url`,
  `services.shopFinderUrl`, `services.flexrateUrl`, `campaign.afterSaleLinks`, ggf. `catalogPdf`.
- Produktbilder: Karten zeigen Platzhalter-Icons; Bilder aus dem Shop-PIM einsetzen.
- `noindex` im `<head>` entfernen, `previewBar: false`.
- FR/IT: Texte liegen in HTML und `sale.js`/`offers.js`; Übersetzung inkl. Buttons und Konditionen.
- Bestehende CMS-Routen, Weiterleitungen und Sprachversionen prüfen; Seiten als Direkteinstieg testen.
