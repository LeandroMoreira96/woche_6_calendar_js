/* Wikipedia-Events laden */

/* JAPAN-FILTER KEYWORDS */
// Normale Keywords (Substring-Match) – streng historisch/geografisch + kulturelle Exporte
var japanKeywords = [
  // Nation & Geografie
  "japan", "nippon", "nihon", "tokio", "tokyo", "kyōto", "kyoto",
  "osaka", "nagasaki", "hiroshima", "hokkaido", "okinawa", "yokohama",
  "sapporo", "nagoya", "fukushima", "kamakura", "shikoku", "kyushu", "honshu",
  "kōbe", "hyōgo", // "kobe" ohne Makron bleibt draußen wegen Kobe Bryant

  // Herrscher, Militär & Politik
  "samurai", "shogun", "shogunat", "shogunate", "bakufu", "daimyo", "ronin",
  "tenno", "tennō", "kaiser von japan", "kaiserreich japan", "kaiserliche japanische armee",
  "kempeitai", // ninja, shinobi, kamikaze entfernt (Popkultur/Zweckentfremdung)

  // Epochen & Dynastien
  "tokugawa", "meiji", "sengoku", "ashikaga", "muromachi", "heian",
  "fujiwara", "minamoto", "taisho", "taishō", "showa", "shōwa", "heisei", "reiwa",

  // Historische Figuren
  "oda nobunaga", "toyotomi", "hideyoshi", "ieyasu", "mutsuhito", "hirohito", "akihito",

  // Traditionelle Gesellschaft & Religion
  "shinto", "shintō", "bushido", "ryukyu", "yakuza", "zaibatsu", "keiretsu",

  // Kultur, Kunst & globale Exporte
  "sushi", "matcha", "origami", "bonsai", "haiku", "kabuki", "geisha", "washoku", "sumo"
];

// Kurze Keywords nur mit Wortgrenze – sonst z.B. "sake" in "Massaker" (verhindert False Positives)
var japanKeywordsWholeWord = [
  "edo",
  "taira",
  "fuji", // Verhindert Treffer in "Refugium"
  "yen",  // Verhindert Treffer in "Sayen", "Bayern"
  "koto", // Verhindert Treffer in "Dekokoto"
  "sake", // Verhindert Treffer in "Massaker" !!!
  "nara", // Verhindert Treffer in "Szenario" etc.
  "ainu"  // Sicher ist sicher bei 4 Buchstaben
];


/* REQUEST-COUNTER + CACHE + DEBOUNCE */
var currentRequestId = 0;
var eventsCache = {};
var lastJapanEventsCount = -1;
var lastIsShowingJapan = false;
// 150ms warten bevor Request abgeschickt
var historyDebounceTimer = null;

/* WIKIPEDIA API LADEN */
// Events holen, Japan-Filter, sonst 5 globale
function loadHistoricalEvents(optionalMonth, optionalDay) {
  var today = new Date();
  var targetMonth = optionalMonth || (today.getMonth() + 1);
  var targetDay = optionalDay || today.getDate();

  // Monat-Tag für API-URL (MM-DD)
  var mm = targetMonth < 10 ? "0" + targetMonth : "" + targetMonth;
  var dd = targetDay < 10 ? "0" + targetDay : "" + targetDay;
  var cacheKey = mm + "-" + dd;

  // Aus Cache? Dann nichts neu laden
  if (eventsCache[cacheKey]) {
    var cached = eventsCache[cacheKey];
    lastJapanEventsCount = cached.japanCount;
    lastIsShowingJapan = cached.isShowingJapan;
    renderHistoryEvents(cached.events);
    updateHistoryTitleWithJapan(optionalMonth, optionalDay, cached.japanCount, cached.isShowingJapan, !!cached.isCompletelyEmpty);
    if (typeof updateSidebarJapanCard === "function") updateSidebarJapanCard();
    return;
  }

  currentRequestId++;
  var thisRequestId = currentRequestId;

  lastJapanEventsCount = -1;
  if (typeof updateSidebarJapanCard === "function") updateSidebarJapanCard();

  // Lade-Symbol anzeigen (drehender Kreis)
  showLoadingIndicator();

  var apiUrl = "https://de.wikipedia.org/api/rest_v1/feed/onthisday/events/" + mm + "/" + dd;

  fetch(apiUrl)
    .then(function(response) {
      if (!response.ok) {
        throw new Error("API Status-Code: " + response.status);
      }
      return response.json();
    })
    .then(function(data) {
      // Alte API-Antwort ignorieren, wenn User schon weitergeklickt hat
      if (thisRequestId !== currentRequestId) return;

      var allEvents;
      if (Array.isArray(data)) {
        allEvents = data;
      } else if (data.events) {
        allEvents = data.events;
      } else {
        allEvents = [];
      }

      if (allEvents.length === 0) {
        var noResults = [{
          year: "",
          text: "Keine historischen Ereignisse für diesen Tag verzeichnet."
        }];
        lastJapanEventsCount = 0;
        lastIsShowingJapan = false;
        eventsCache[cacheKey] = { events: noResults, japanCount: 0, isShowingJapan: false, isCompletelyEmpty: true };
        renderHistoryEvents(noResults);
        updateHistoryTitleWithJapan(optionalMonth, optionalDay, 0, false, true);
        if (typeof updateSidebarJapanCard === "function") updateSidebarJapanCard();
        return;
      }

      var cleanEvents = convertToCleanEvents(allEvents);
      var japanEvents = filterJapanEvents(cleanEvents);
      var japanCount = japanEvents.length;
      var selected;
      var isShowingJapan;
      if (japanEvents.length > 0) {
        var shuffled = shuffleArray(japanEvents);
        selected = shuffled.slice(0, 5);
        isShowingJapan = true;
      } else {
        var shuffled = shuffleArray(cleanEvents);
        selected = shuffled.slice(0, 5);
        isShowingJapan = false;
      }

      lastJapanEventsCount = japanCount;
      lastIsShowingJapan = isShowingJapan;
      eventsCache[cacheKey] = { events: selected, japanCount: japanCount, isShowingJapan: isShowingJapan, isCompletelyEmpty: false };
      renderHistoryEvents(selected);
      updateHistoryTitleWithJapan(optionalMonth, optionalDay, japanCount, isShowingJapan, false);
      if (typeof updateSidebarJapanCard === "function") updateSidebarJapanCard();
    })
    .catch(function(error) {
      if (thisRequestId !== currentRequestId) return;
      console.log("Wikipedia API konnte nicht geladen werden:", error);
      lastJapanEventsCount = -1;
      lastIsShowingJapan = false;
      renderHistoryEvents([{
        year: "",
        text: "Ereignisse konnten aufgrund eines Netzwerkfehlers nicht geladen werden."
      }]);
      updateHistoryTitleWithJapan(targetMonth, targetDay, -1, false, false);
      if (typeof updateSidebarJapanCard === "function") updateSidebarJapanCard();
    });
}


/* LADEANIMATION (SPINNER + PUNKTE) */
function showLoadingIndicator() {
  var container = document.getElementById("history-events-list");
  if (!container) return;
  var hintEl = document.getElementById("history-japan-hint");
  var nonJapanEl = document.getElementById("history-non-japan-hint");
  var mobileHintEl = document.getElementById("mobile-japan-events-hint");
  if (hintEl) { hintEl.style.display = "none"; }
  if (nonJapanEl) { nonJapanEl.style.display = "none"; }
  if (mobileHintEl) {
    mobileHintEl.innerHTML = "<span class='mobile-japan-events-hint__spinner'></span><span>Lade Ereignisse …</span>";
    mobileHintEl.classList.add("mobile-japan-events-hint--loading");
  }

  container.innerHTML =
    "<li class='history-loader'>" +
    "<div class='history-loader__spinner'></div>" +
    "<div class='history-loader__text'>Lade Ereignisse" +
    "<span class='history-loader__dots'>" +
    "<span>.</span><span>.</span><span>.</span>" +
    "</span></div>" +
    "</li>";
}


/* JAPAN-FILTER */
function filterJapanEvents(cleanEvents) {
  var filtered = [];

  for (var i = 0; i < cleanEvents.length; i++) {
    var eventText = cleanEvents[i].text;
    var eventTextLower = eventText.toLowerCase();
    var isJapan = false;

    for (var k = 0; k < japanKeywords.length; k++) {
      if (eventTextLower.indexOf(japanKeywords[k]) !== -1) {
        isJapan = true;
        break;
      }
    }
    if (!isJapan) {
      for (var w = 0; w < japanKeywordsWholeWord.length; w++) {
        var re = new RegExp("\\b" + japanKeywordsWholeWord[w].replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
        if (re.test(eventText)) {
          isJapan = true;
          break;
        }
      }
    }
    if (isJapan) filtered.push(cleanEvents[i]);
  }

  return filtered;
}


/* EVENTS FORMAT */
// API → { year, text }
function convertToCleanEvents(allEvents) {
  var clean = [];

  for (var i = 0; i < allEvents.length; i++) {
    clean.push({
      year: allEvents[i].year || "",
      text: allEvents[i].text || ""
    });
  }

  return clean;
}


/* TITEL SETZEN & ZWISCHEN JAPAN/WELTWEIT DIFFERENZIEREN */
function updateHistoryTitle(optionalMonth, optionalDay) {
  updateHistoryTitleWithJapan(optionalMonth, optionalDay, lastJapanEventsCount, lastIsShowingJapan, false);
}

function updateHistoryTitleWithJapan(optionalMonth, optionalDay, japanCount, isShowingJapan, isCompletelyEmpty) {
  var titleEl = document.getElementById("history-title");
  var hintEl = document.getElementById("history-japan-hint");
  var nonJapanEl = document.getElementById("history-non-japan-hint");
  if (!titleEl) return;

  var today = new Date();
  var dayNumber = optionalDay || today.getDate();
  var monthIndex = optionalMonth ? (optionalMonth - 1) : today.getMonth();
  var monthName = monthNames[monthIndex];

  titleEl.textContent = "Historische Ereignisse am " + dayNumber + ". " + monthName;

  /* Fehlerfall oder Netzwerk-Abbruch – Lade-Zustand anzeigen */
  if (japanCount === -1) {
    if (hintEl) hintEl.style.display = "none";
    if (nonJapanEl) nonJapanEl.style.display = "none";
    var mobileHintElErr = document.getElementById("mobile-japan-events-hint");
    if (mobileHintElErr) {
      mobileHintElErr.innerHTML = "<span class='mobile-japan-events-hint__spinner'></span><span>Lade Ereignisse …</span>";
      mobileHintElErr.classList.add("mobile-japan-events-hint--loading");
    }
    return;
  }

  /* Erfolgsfall: UI-Texte differenziert darstellen */
  if (hintEl) {
    if (japanCount === 0) {
      hintEl.textContent = "(Keine Japan-Ereignisse gefunden)";
      hintEl.style.color = "#a0a0a0";
      hintEl.style.display = "";
    } else {
      var plural = japanCount === 1 ? "japanisches Ereignis" : "japanische Ereignisse";
      hintEl.textContent = "(" + japanCount + " " + plural + " gefunden)";
      hintEl.style.color = "";
      hintEl.style.display = "";
    }
  }

  if (nonJapanEl) {
    if (isShowingJapan === false && japanCount === 0 && !isCompletelyEmpty) {
      nonJapanEl.textContent = "Zeige stattdessen weltweite historische Ereignisse:";
      nonJapanEl.style.display = "block";
      nonJapanEl.style.marginTop = "8px";
    } else {
      nonJapanEl.style.display = "none";
    }
  }

  /* Mobile: Hinweis über "Zu den Ereignissen"-Button – immer sichtbar */
  var mobileHintEl = document.getElementById("mobile-japan-events-hint");
  if (mobileHintEl) {
    mobileHintEl.classList.remove("mobile-japan-events-hint--loading");
    if (japanCount === 0) {
      mobileHintEl.textContent = "(Keine Japan-Ereignisse) Zeige stattdessen weltweite Ereignisse";
    } else if (japanCount === 1) {
      mobileHintEl.textContent = "1 japanisches Ereignis geladen";
    } else {
      mobileHintEl.textContent = japanCount + " japanische Ereignisse geladen";
    }
  }
}


/* EVENTS RENDERN */
function renderHistoryEvents(eventsArray) {
  var historyContainer = document.getElementById("history-events-list");
  if (!historyContainer) return;

  var htmlString = "";
  for (var i = 0; i < eventsArray.length; i++) {
    var eventItem = eventsArray[i];
    if (eventItem.year) {
      htmlString += "<li><strong>" + eventItem.year + ":</strong> " + eventItem.text + "</li>";
    } else {
      htmlString += "<li>" + eventItem.text + "</li>";
    }
  }

  historyContainer.innerHTML = htmlString;
}

// shuffleArray aus utils.js
