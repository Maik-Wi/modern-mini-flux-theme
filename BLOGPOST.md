# Modern MiniFlux Theme: Artikel jetzt vorlesen lassen

Das Modern MiniFlux Theme hat eine neue Vorlesefunktion: Ein Klick auf das Play-Symbol in der schwebenden Aktionsleiste genügt, und der aktuelle Artikel wird vorgelesen. Während der Wiedergabe lässt sich das Tempo in vier Stufen anpassen.

Praktisch für längere Texte: Leseposition und gewählte Geschwindigkeit werden lokal im Browser gespeichert. Nach einem Stopp oder dem erneuten Öffnen des Artikels könnt ihr dort weiterhören. Je nach Systemstimme kann dabei der zuletzt begonnene Textabschnitt wiederholt werden.

Die Funktion nutzt die Web Speech API und die verfügbaren Systemstimmen. Ein zusätzlicher Sprachdienst ist nicht integriert; die Sprachverarbeitung hängt vom Browser und der gewählten Stimme ab. Unter iOS kann die Wiedergabe im Hintergrund oder bei gesperrtem Bildschirm unterbrochen werden.

**So aktiviert ihr die Neuerung:** Die aktuellen Inhalte von `theme.css` und `theme.js` in Miniflux unter **Einstellungen → Einstellungen (Preferences)** in die Felder **Custom CSS** und **Custom JS** übernehmen, speichern und die Seite neu laden. In unterstützten Browsern erscheint der Play-Button anschließend in der Artikelansicht.
