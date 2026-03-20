/* Sidebar Info-Karten */

// Info-Karten mit Datumsinfos befüllen (Desktop-Sidebar + Mobile-Bereich)
function renderSidebarInfoCards() {
  var sidebarContainer = document.getElementById("sidebar-info-cards");
  var mobileContainer = document.getElementById("mobile-info-cards");
  var targets = [sidebarContainer, mobileContainer].filter(Boolean);
  if (targets.length === 0) return;

  var weekdayNames = [
    "Sonntag", "Montag", "Dienstag", "Mittwoch",
    "Donnerstag", "Freitag", "Samstag"
  ];

  var targetDate;
  if (selectedDay) {
    targetDate = new Date(selectedDay.year, selectedDay.month - 1, selectedDay.day);
  } else {
    targetDate = new Date();
  }

  var dayNumber = targetDate.getDate();
  var monthIndex = targetDate.getMonth();
  var fullYear = targetDate.getFullYear();
  var weekdayName = weekdayNames[targetDate.getDay()];
  var monthName = monthNames[monthIndex];
  var weekdayOccurrence = Math.ceil(dayNumber / 7);
  var holidayName = getHolidayName(fullYear, monthIndex + 1, dayNumber);
  var daysInMonth = getDaysInMonth(fullYear, monthIndex + 1);

  var card1 = buildInfoCard("Datum", dayNumber + ". " + monthName + " " + fullYear);
  var card2 = buildInfoCard("Wochentag", weekdayName);
  var card3 = buildInfoCard("Im Monat", weekdayOccurrence + ". " + weekdayName + " im " + monthName);
  var card4 = buildInfoCard("Feiertag", holidayName ? holidayName : "Kein Feiertag");
  var card5 = buildInfoCard("Kalendermonat", monthName + " " + fullYear + "\n" + daysInMonth + " Tage");

  var card6 = buildJapanEventsCard();

  var cardsHtml = card1 + card2 + card3 + card4 + card5 + card6;
  for (var t = 0; t < targets.length; t++) {
    targets[t].innerHTML = cardsHtml;
  }
}

function updateSidebarJapanCard() {
  if (!document.getElementById("sidebar-info-cards") && !document.getElementById("mobile-info-cards")) return;
  renderSidebarInfoCards();
}

// Eine Info-Karte bauen
function buildInfoCard(label, value) {
  return (
    "<div class='sidebar__info-card'>" +
    "<span class='sidebar__info-card-label'>" + label + "</span>" +
    "<span class='sidebar__info-card-value'>" + value + "</span>" +
    "</div>"
  );
}

// Japanische Ereignisse – mit Ladebalken während des Ladens
function buildJapanEventsCard() {
  var label = "Japanische Ereignisse";
  if (typeof lastJapanEventsCount === "undefined" || lastJapanEventsCount < 0) {
    return (
      "<div class='sidebar__info-card sidebar__info-card--loading'>" +
      "<span class='sidebar__info-card-label'>" + label + "</span>" +
      "<div class='sidebar__info-card-loading'>" +
      "<div class='sidebar__info-card-loading-bar'></div>" +
      "</div>" +
      "</div>"
    );
  }
  var value = lastJapanEventsCount === 0 ? "keine" : String(lastJapanEventsCount);
  return buildInfoCard(label, value);
}
