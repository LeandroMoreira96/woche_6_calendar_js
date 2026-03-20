/* Kalender Hauptlogik */

/* KALENDERZUSTAND */
var todayDate = new Date();
var currentMonth = todayDate.getMonth() + 1;
var currentYear = todayDate.getFullYear();

// Feiertage anzeigen (per Button umschaltbar)
var showHolidays = true;

// null = heute
var selectedDay = null;


/* KALENDER HTML GENERIEREN – Monatszeile + Pfeile getrennt vom abgerundeten Grid */
function generateCalendarHtml(withNavigation) {
  var totalDays = getDaysInMonth(currentYear, currentMonth);
  var startDay = getFirstWeekdayOfMonth(currentYear, currentMonth);

  var headerHtml = "";
  if (withNavigation) {
    headerHtml = "<div class='calendar-header-flex'>" +
      "<button onclick='goToPreviousMonth()' class='calendar-nav-button'>◀</button>" +
      "<span class='month-header month-header--clickable' onclick='openDatePicker(event)' title='Datum auswählen'>" + monthNames[currentMonth - 1] + " " + currentYear + "</span>" +
      "<button onclick='goToNextMonth()' class='calendar-nav-button'>▶</button>" +
      "</div>";
  } else {
    headerHtml = "<div class='calendar-header-simple'>" + monthNames[currentMonth - 1] + " " + currentYear + "</div>";
  }

  var gridHtml = "<tr><th>Mo</th><th>Di</th><th>Mi</th><th>Do</th><th>Fr</th>" +
          "<th class='saturday'>Sa</th><th class='sunday'>So</th></tr>";

  var row = "";
  var dayNumber = 1;

  for (var cellIndex = 0; cellIndex < 42; cellIndex++) {  // 6 Zeilen × 7 Tage = 42 Zellen
    var isSaturday = (cellIndex % 7 === 5);
    var isSunday = (cellIndex % 7 === 6);

    if (cellIndex < startDay) {
      var emptyCss = "empty-cell";
      if (isSaturday) emptyCss += " saturday";
      if (isSunday) emptyCss += " sunday";
      row += "<td class='" + emptyCss + "'>&nbsp;</td>";
    } else if (dayNumber <= totalDays) {
      var classes = [];
      if (isSaturday) classes.push("saturday");
      if (isSunday) classes.push("sunday");
      if (isToday(currentYear, currentMonth, dayNumber) && !selectedDay) {
        classes.push("today");
      }
      if (selectedDay && selectedDay.year === currentYear &&
          selectedDay.month === currentMonth && selectedDay.day === dayNumber) {
        classes.push("selected");
      }
      var holidayName = getHolidayName(currentYear, currentMonth, dayNumber);
      if (holidayName && showHolidays) classes.push("holiday");

      var classAttribute = classes.length > 0 ? " class='" + classes.join(" ") + "'" : "";
      var titleAttribute = (holidayName && showHolidays) ? " title='" + holidayName + "'" : "";
      var onclickAttribute = withNavigation ? " onclick='selectDay(" + dayNumber + ")'" : "";

      row += "<td" + classAttribute + titleAttribute + onclickAttribute + ">" + dayNumber + "</td>";
      dayNumber++;
    } else {
      var emptyCss = "empty-cell";
      if (isSaturday) emptyCss += " saturday";
      if (isSunday) emptyCss += " sunday";
      row += "<td class='" + emptyCss + "'>&nbsp;</td>";
    }

    if ((cellIndex + 1) % 7 === 0) {
      gridHtml += "<tr>" + row + "</tr>";
      row = "";
    }
  }

  return { header: headerHtml, grid: gridHtml };
}

/* INFO-TEXT FÜR HAUPTBEREICH */
function generateInfoText() {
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

  var targetWeekdayName = weekdayNames[targetDate.getDay()];
  var targetMonthName = monthNames[targetDate.getMonth()];
  var targetDayNumber = targetDate.getDate();
  var targetFullYear = targetDate.getFullYear();
  var fullDateText = targetDayNumber + ". " + targetMonthName + " " + targetFullYear;
  var weekdayOccurrenceInMonth = Math.ceil(targetDayNumber / 7) + ".";  // Woche im Monat (1–5)

  return (
    "Der " + fullDateText +
    " ist ein " + targetWeekdayName +
    " und zwar der " + weekdayOccurrenceInMonth + " " + targetWeekdayName +
    " im Monat " + targetMonthName +
    " des Jahres " + targetFullYear + "."
  );
}

/* Feiertage in Liste füllen (Desktop = <br>, Mobile = <div>) */
function renderHolidaysToList(element, isMobile) {
  if (!element) return;

  var mobileTitle = isMobile ? document.getElementById("mobile-holiday-title") : null;

  if (!showHolidays) {
    if (isMobile && mobileTitle) {
      mobileTitle.style.display = "none";
      element.innerHTML = "<span class='mobile-holiday-hidden-msg'>Feiertage sind ausgeblendet. Zum Anzeigen bitte einblenden.</span>";
      element.style.display = "";
      element.classList.add("mobile-holiday-list--hidden");
    } else {
      element.innerHTML = "";
      element.style.display = "none";
    }
    return;
  }

  if (isMobile && mobileTitle) {
    mobileTitle.style.display = "";
  }
  element.style.display = "";
  element.classList.remove("mobile-holiday-list--hidden");

  var holidaysInCurrentMonth = collectHolidaysInMonth(currentYear, currentMonth);
  if (holidaysInCurrentMonth.length === 0) {
    element.innerHTML = "<em class='mobile-holiday-list__empty'>Keine Feiertage in " + monthNames[currentMonth - 1] + " " + currentYear + "</em>";
  } else {
    var listHtml = "";
    if (isMobile) {
      for (var day = 1; day <= getDaysInMonth(currentYear, currentMonth); day++) {
        var name = getHolidayName(currentYear, currentMonth, day);
        if (name) {
          listHtml += "<div class='mobile-holiday-item'>" + day + ". " + monthNames[currentMonth - 1] + " – " + name + "</div>";
        }
      }
    } else {
      for (var i = 0; i < holidaysInCurrentMonth.length; i++) {
        listHtml += holidaysInCurrentMonth[i] + "<br>";
      }
    }
    element.innerHTML = listHtml;
  }
}

/* HAUPT-RENDER */
function renderCurrentView() {
  renderCalendar();
}

function renderCalendar() {
  var parts = generateCalendarHtml(true);

  var mainCalendarElement = document.getElementById("calendar-area");
  if (mainCalendarElement) {
    mainCalendarElement.innerHTML =
      "<div class='calendar-header-cell'>" + parts.header + "</div>" +
      "<div class='calendar-grid-wrapper'>" +
      "<table class='calendar calendar--main'><thead>" +
      parts.grid + "</thead><tbody></tbody></table>" +
      "</div>";
  }

  renderSidebarInfoCards();

  document.title = "Kalender: " + monthNames[currentMonth - 1] + " " + currentYear;

  var contentMonthYearElement = document.getElementById("content-month-year");
  var contentIntroElement = document.getElementById("content-intro");

  if (contentMonthYearElement) {
    contentMonthYearElement.textContent = monthNames[currentMonth - 1] + " " + currentYear;
  }
  /* Intro leer – Infos in Sidebar */
  if (contentIntroElement) {
    contentIntroElement.textContent = "";
  }

  renderHolidaysToList(document.getElementById("holiday-list"), false);
  renderHolidaysToList(document.getElementById("mobile-holiday-list"), true);

  setMonthBackground(currentMonth);
  setCalendarRollBackground(currentMonth);
  switchMonthAnimation(currentMonth);
}

/* MONATSNAVIGATION */
function goToNextMonth() {
  var hadSelection = (selectedDay !== null);
  selectedDay = null;
  currentMonth++;

  if (currentMonth > 12) {
    currentMonth = 1;
    currentYear++;
    loadHolidaysFromApi();
  } else {
    renderCurrentView();
  }

  if (hadSelection) {
    updateHistoryTitle();
    loadHistoricalEvents();
  }
}

function goToPreviousMonth() {
  var hadSelection = (selectedDay !== null);
  selectedDay = null;
  currentMonth--;

  if (currentMonth < 1) {
    currentMonth = 12;
    currentYear--;
    loadHolidaysFromApi();
  } else {
    renderCurrentView();
  }

  if (hadSelection) {
    updateHistoryTitle();
    loadHistoricalEvents();
  }
}

/* BUNDESLAND & FEIERTAGE TOGGLE */
function changeStateSelection() {
  var stateSelectElement = document.getElementById("state-select");
  if (!stateSelectElement) return;

  selectedState = stateSelectElement.value;
  renderCurrentView();
}

function toggleHolidays() {
  showHolidays = !showHolidays;

  var holidayButtonElement = document.getElementById("holiday-button");
  if (holidayButtonElement) {
    holidayButtonElement.textContent = showHolidays
      ? "Feiertage ausblenden"
      : "Feiertage einblenden";
  }

  renderCurrentView();
}

/* TAG AUSWÄHLEN & HEUTE */
function selectDay(day) {
  if (isToday(currentYear, currentMonth, day)) {
    selectedDay = null;
  } else {
    selectedDay = { year: currentYear, month: currentMonth, day: day };
  }

  renderCurrentView();

  var targetMonth = selectedDay ? selectedDay.month : (new Date().getMonth() + 1);
  var targetDay = selectedDay ? selectedDay.day : new Date().getDate();

  updateHistoryTitle(targetMonth, targetDay);

  clearTimeout(historyDebounceTimer);
  historyDebounceTimer = setTimeout(function() {
    loadHistoricalEvents(targetMonth, targetDay);
  }, 150);
}

function goToToday() {
  var now = new Date();
  var todayMonth = now.getMonth() + 1;
  var todayYear = now.getFullYear();

  var yearChanged = (currentYear !== todayYear);
  var alreadyThere = (currentMonth === todayMonth && currentYear === todayYear && !selectedDay);

  selectedDay = null;
  currentMonth = todayMonth;
  currentYear = todayYear;

  if (alreadyThere) return;

  if (yearChanged) {
    loadHolidaysFromApi();
  } else {
    renderCurrentView();
  }

  updateHistoryTitle();
  loadHistoricalEvents();
}

/* DATUMSAUSWAHL (Jahr → Monat → Tag) */
function openDatePicker(event) {
  event.stopPropagation();
  var overlay = document.getElementById("date-picker-overlay");
  var yearSelect = document.getElementById("date-picker-year");
  var monthSelect = document.getElementById("date-picker-month");
  var daySelect = document.getElementById("date-picker-day");
  if (!overlay || !yearSelect || !monthSelect || !daySelect) return;

  var today = new Date();
  var minYear = 1900;
  var maxYear = today.getFullYear() + 10;

  yearSelect.innerHTML = "";
  for (var y = maxYear; y >= minYear; y--) {
    var opt = document.createElement("option");
    opt.value = y;
    opt.textContent = y;
    if (y === currentYear) opt.selected = true;
    yearSelect.appendChild(opt);
  }

  monthSelect.innerHTML = "";
  for (var m = 1; m <= 12; m++) {
    var opt = document.createElement("option");
    opt.value = m;
    opt.textContent = monthNames[m - 1];
    if (m === currentMonth) opt.selected = true;
    monthSelect.appendChild(opt);
  }

  updateDatePickerDayOptions();

  var selDay = selectedDay && selectedDay.year === currentYear && selectedDay.month === currentMonth ? selectedDay.day : null;
  daySelect.value = selDay ? String(selDay) : "";

  overlay.classList.add("date-picker--visible");
  document.addEventListener("keydown", datePickerEscapeHandler);
}

function datePickerEscapeHandler(e) {
  if (e.key === "Escape") {
    closeDatePicker();
    document.removeEventListener("keydown", datePickerEscapeHandler);
  }
}

function updateDatePickerDayOptions() {
  var yearSelect = document.getElementById("date-picker-year");
  var monthSelect = document.getElementById("date-picker-month");
  var daySelect = document.getElementById("date-picker-day");
  if (!yearSelect || !monthSelect || !daySelect) return;

  var y = parseInt(yearSelect.value, 10);
  var m = parseInt(monthSelect.value, 10);
  var totalDays = getDaysInMonth(y, m);
  var currentVal = daySelect.value;

  daySelect.innerHTML = "<option value=\"\">– Kein Tag –</option>";
  for (var d = 1; d <= totalDays; d++) {
    var opt = document.createElement("option");
    opt.value = d;
    opt.textContent = d;
    if (d === parseInt(currentVal, 10)) opt.selected = true;
    daySelect.appendChild(opt);
  }
  if (!currentVal || parseInt(currentVal, 10) > totalDays) daySelect.value = "";
}

function closeDatePicker() {
  var overlay = document.getElementById("date-picker-overlay");
  if (overlay) overlay.classList.remove("date-picker--visible");
  document.removeEventListener("keydown", datePickerEscapeHandler);
}

function closeDatePickerOnBackdrop(event) {
  if (event.target.id === "date-picker-overlay") closeDatePicker();
}

function applyDatePicker() {
  var yearSelect = document.getElementById("date-picker-year");
  var monthSelect = document.getElementById("date-picker-month");
  var daySelect = document.getElementById("date-picker-day");
  if (!yearSelect || !monthSelect || !daySelect) return;

  var y = parseInt(yearSelect.value, 10);
  var m = parseInt(monthSelect.value, 10);
  var dVal = daySelect.value;
  var d = dVal ? parseInt(dVal, 10) : null;

  var yearChanged = (currentYear !== y);
  currentYear = y;
  currentMonth = m;

  if (yearChanged) loadHolidaysFromApi();

  if (d) {
    selectedDay = { year: y, month: m, day: d };
    updateHistoryTitle(m, d);
    loadHistoricalEvents(m, d);
  } else {
    selectedDay = null;
    updateHistoryTitle();
    loadHistoricalEvents();
  }

  closeDatePicker();
  renderCurrentView();
}

/* ANSICHT UMSCHALTEN (Monatsansicht) */
function setViewMode(mode) {
  if (mode !== "month") return;
  var btnMonth = document.getElementById("view-month");
  if (btnMonth) btnMonth.classList.add("sidebar__view-btn--active");
  renderCalendar();
}

/* START */
window.onload = function() {
  renderCurrentView();
  loadHolidaysFromApi();
  updateHistoryTitle();
  loadHistoricalEvents();
};
