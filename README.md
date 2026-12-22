# Modern MiniFlux Theme

A Miniflux theme in the Feedbin look with light and dark color schemes. The single-column layout is preserved; articles get a typographically optimized reading view and a floating action bar.

## Installation

1. Log in to Miniflux and open **Settings → Preferences**.
2. Copy the entire contents of [`theme.css`](theme.css) into the **Custom CSS** field.
3. Optionally, copy the entire contents of [`theme.js`](theme.js) into the **Custom JS** field. The JavaScript removes redundant pagination and certain hidden elements from the page and adds a read-aloud button to article actions in supported browsers; the theme also works without this script.
4. Save the changes and reload Miniflux.

The theme follows the browser's system setting for light and dark mode (`prefers-color-scheme`). It uses modern CSS features such as `:has()` and `color-mix()`; a current browser is recommended. Appearance and selectors may vary depending on the Miniflux version.

## Read aloud

### Quick start

1. Update both Custom CSS and Custom JS with the current versions of `theme.css` and `theme.js`, save, and reload Miniflux.
2. Open an article and click the **play icon** in the floating action bar to start reading aloud.
3. Use the **speed button** shown during playback to cycle through the available speed levels.
4. Click the **stop icon** to stop. Click play again to continue from the saved position, even after reloading the article in the same browser.

### Playback and saved progress

With Custom JS enabled, article pages show a play button in the floating action bar (`.entry-actions`). Click it to read the current article text aloud; click the stop icon to stop. Starting again resumes at the saved position. Long articles are split into short chunks and read sequentially without truncating the article. Leaving the page stops playback.

While reading, a speed button appears immediately to the right of the stop button. Click to cycle through **1× → 1.25× → 1.5× → 2×**. These are display labels for gently increasing speed levels: the actual Web Speech API rates are **1.00, 1.10, 1.20, and 1.35**, respectively. Actual pacing depends on the system voice. Changes apply from the next short text chunk, without skipping or repeating content. The selected speed and reading position are saved per article in this browser's localStorage, including across reloads. If storage is unavailable, they are kept only for the current page. No article text is stored. Position tracking uses word/sentence boundary events when supplied by the voice; otherwise the current short chunk is repeated on resume so that no text is skipped. Completing an article resets the position to the beginning. Changed article text (for example after fetching full content) also resets the position. These settings are local to the browser and do not sync between devices. Storage is scoped to the article URL, not the Miniflux account; accounts using the same browser and origin share it for identical URLs.

This uses the browser's Web Speech API and available system voices, not Safari's built-in “Listen to Page” feature. The voice language follows the article/page's `lang` attribute (or the browser language if absent); if a feed supplies no article language, the page language may not match the article. No external speech service is integrated, though voice processing depends on the browser and selected system voice. The button is hidden in browsers without API support.

Safari on iOS may interrupt playback in the background or when the screen is locked. Chunking avoids very long individual speech requests, but cannot guarantee uninterrupted playback under these conditions. If speech fails, an accessible status message is provided and the button returns to its initial state.

## Notes

- Categories without unread entries, article attachments, tags, and article navigation are hidden. Some actions are only visible as icons.
- The optional JavaScript removes, among other things, categories without unread entries from the DOM. To undo this, remove the script from the settings and reload the page.
- The theme overrides many Miniflux styles. If you see display problems, check whether your own CSS or browser extensions conflict with it.
- To uninstall, remove the inserted CSS and, if applicable, JavaScript code from the settings, save, and reload the page.

## Files

- [`theme.css`](theme.css) – stylesheet to insert into Miniflux
- [`theme.js`](theme.js) – optional JavaScript to insert into Miniflux
