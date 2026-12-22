// Paste into Miniflux Settings > Preferences > Custom JS.

(() => {
  const content = document.querySelector(".entry-content");
  const actions = document.querySelector(".entry-actions ul");
  if (!content || !actions || !window.speechSynthesis ||
      !window.SpeechSynthesisUtterance || actions.querySelector(".entry-speech-button")) {
    return;
  }

  const speech = window.speechSynthesis;
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "entry-speech-button";
  const status = document.createElement("span");
  status.className = "entry-speech-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  item.append(button, status);

  const rates = [1, 1.25, 1.5, 2];
  // Keep the familiar labels/storage values, but use gentler speech-rate steps.
  const speechRates = [1, 1.10, 1.20, 1.35];
  const storageKey = `miniflux:read-aloud:${window.location.pathname}${window.location.search}`;
  let progress = { signature: "", offset: 0, rate: 1 };
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey));
    if (saved && typeof saved.signature === "string" &&
        Number.isSafeInteger(saved.offset) && saved.offset >= 0) {
      progress = { signature: saved.signature, offset: saved.offset,
        rate: rates.includes(saved.rate) ? saved.rate : 1 };
    }
  } catch {
    // Storage can be disabled or full; in-page resume still works.
  }
  let rateIndex = rates.indexOf(progress.rate);

  function saveProgress() {
    progress.rate = rates[rateIndex];
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      // Do not interrupt speech if the browser refuses persistent storage.
    }
  }

  // A non-cryptographic text fingerprint detects changed/fetched article text
  // without storing the article itself in localStorage.
  function textSignature(text) {
    let hash = 0;
    for (let i = 0; i < text.length; i++) hash = (Math.imul(hash, 31) + text.charCodeAt(i)) | 0;
    return `${text.length}:${hash}`;
  }
  const speedItem = document.createElement("li");
  speedItem.className = "entry-speech-speed-item";
  const speedButton = document.createElement("button");
  speedButton.type = "button";
  speedButton.className = "entry-speech-speed";
  speedItem.append(speedButton);
  actions.append(item, speedItem);

  function updateSpeed() {
    const rate = String(rates[rateIndex]).replace(".", ",");
    const next = String(rates[(rateIndex + 1) % rates.length]).replace(".", ",");
    speedButton.textContent = `${rate}×`;
    const label = `Vorlesegeschwindigkeit: ${rate}-fach. Zu ${next}-fach wechseln`;
    speedButton.title = label;
    speedButton.setAttribute("aria-label", label);
  }

  speedButton.addEventListener("click", () => {
    rateIndex = (rateIndex + 1) % rates.length;
    saveProgress();
    updateSpeed();
    status.textContent = `Geschwindigkeit ${String(rates[rateIndex]).replace(".", ",")}-fach ab dem nächsten Textabschnitt.`;
  });
  updateSpeed();

  let playing = false;
  let generation = 0;
  // Keep the current utterance alive until Safari has finished speaking it.
  let utterance = null;

  function updateButton() {
    const label = playing ? "Vorlesen stoppen" :
      progress.offset > 0 ? "Artikel weiter vorlesen" : "Artikel vorlesen";
    button.title = label;
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-pressed", String(playing));
    // Do not leave keyboard focus on a control that is about to be hidden.
    if (!playing && document.activeElement === speedButton) button.focus();
    speedItem.hidden = !playing;
    // Avoid HTML parsing sinks: Miniflux can enforce Trusted Types via CSP.
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "icon");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", playing ? "M6 6h12v12H6z" : "M8 5v14l11-7z");
    svg.append(path);
    button.replaceChildren(svg);
  }

  function stop() {
    generation++;
    playing = false;
    saveProgress();
    speech.cancel();
    utterance = null;
    updateButton();
  }

  // Bound every utterance, including unusually long words/URLs. Prefer sentence
  // boundaries, then whitespace. Array.from avoids splitting Unicode characters.
  function splitText(text) {
    const characters = Array.from(text.replace(/\s+/gu, " ").trim());
    const chunks = [];
    for (let offset = 0; offset < characters.length;) {
      let size = Math.min(240, characters.length - offset);
      if (offset + size < characters.length) {
        const candidate = characters.slice(offset, offset + size).join("");
        const boundaries = [...candidate.matchAll(/[.!?…][\s]|[;:][\s]/gu)];
        const last = boundaries[boundaries.length - 1];
        const sentenceEnd = last
          ? Array.from(candidate.slice(0, last.index + last[0].length)).length
          : 0;
        const space = characters.slice(offset, offset + size).lastIndexOf(" ");
        if (sentenceEnd >= 80) size = sentenceEnd;
        else if (space > 0) size = space + 1;
      }
      const chunk = characters.slice(offset, offset + size).join("").trim();
      if (chunk) chunks.push(chunk);
      offset += size;
    }
    return chunks;
  }

  button.addEventListener("click", () => {
    if (playing) {
      stop();
      status.textContent = "Vorlesen gestoppt.";
      return;
    }

    // Read the current rendered text, including content fetched after page load.
    const text = (content.innerText || "").replace(/\s+/gu, " ").trim();
    if (!text) {
      status.textContent = "Kein Artikeltext zum Vorlesen vorhanden.";
      return;
    }

    stop();
    const signature = textSignature(text);
    if (progress.signature !== signature || progress.offset >= text.length) {
      progress.signature = signature;
      progress.offset = 0;
    }
    const resumeOffset = progress.offset;
    // Speech boundary indices and String.slice both use UTF-16 offsets.
    let searchOffset = resumeOffset;
    const chunks = splitText(text.slice(resumeOffset)).map((chunk) => {
      const start = text.indexOf(chunk, searchOffset);
      searchOffset = start + chunk.length;
      return { text: chunk, start };
    });
    const currentGeneration = generation;
    const language = content.closest("[lang]")?.lang || navigator.language || "de-DE";
    playing = true;
    updateButton();
    status.textContent = resumeOffset > 0 ? "Vorlesen wird fortgesetzt." : "Artikel wird vorgelesen.";
    let index = 0;

    function speakNext() {
      if (currentGeneration !== generation) return;
      if (index === chunks.length) {
        progress.offset = 0;
        saveProgress();
        playing = false;
        utterance = null;
        updateButton();
        status.textContent = "Artikel vollständig vorgelesen.";
        return;
      }

      const chunk = chunks[index++];
      progress.offset = chunk.start;
      saveProgress();
      utterance = new SpeechSynthesisUtterance(chunk.text);
      utterance.lang = language;
      // Apply changes at chunk boundaries, without skipping or repeating text.
      utterance.rate = speechRates[rateIndex];
      // Voices can become available asynchronously; look them up for each chunk.
      const voices = speech.getVoices();
      const matching = voices.filter((voice) =>
        voice.lang.toLowerCase().replace(/_/g, "-").split("-")[0] ===
        language.toLowerCase().split("-")[0]);
      const voice = matching.find((voice) => voice.lang.toLowerCase() === language.toLowerCase()) ||
        matching.find((voice) => voice.default) || matching[0];
      if (voice) utterance.voice = voice;
      utterance.onboundary = (event) => {
        if (currentGeneration !== generation) return;
        if (Number.isInteger(event.charIndex) && event.charIndex >= 0 &&
            event.charIndex < chunk.text.length) {
          // Resume at the last reported word/sentence, never beyond unheard text.
          progress.offset = chunk.start + event.charIndex;
        }
      };
      utterance.onend = speakNext;
      utterance.onerror = () => {
        if (currentGeneration !== generation) return;
        stop();
        status.textContent = "Vorlesen wurde unterbrochen. Bitte erneut starten.";
      };
      try {
        speech.speak(utterance);
      } catch {
        stop();
        status.textContent = "Vorlesen konnte nicht gestartet werden.";
      }
    }

    // The first utterance is started directly within the user gesture.
    speakNext();
  });

  window.addEventListener("pagehide", stop);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") saveProgress();
  });
  updateButton();
})();

const activePage = document.querySelector("#header-menu li.active [data-page]")?.dataset.page;

for (const element of document.querySelectorAll(".elevator")) {
  const label = element.textContent.trim();
  if (label && !element.hasAttribute("aria-label")) {
    element.setAttribute("aria-label", label);
  }

  for (const node of element.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      node.remove();
    }
  }
}

for (const element of document.querySelectorAll(
  ".page-footer, .category-item:not(.category-has-unread)",
)) {
  element.remove();
}

if (activePage === "history" || activePage === "unread") {
  document.querySelectorAll(".pagination-top").forEach((element) => element.remove());
}

for (const element of document.querySelectorAll(
  ".pagination-top, .pagination-bottom, .pagination-entry-top, .pagination-entry-bottom",
)) {
  if (!element.querySelector(".pagination a")) {
    element.remove();
  }
}
