/* Mobile: 2 Seiten (Kalender | Ereignisse) + Info-Modal */

function scrollToMobileCalendar() {
  var container = document.getElementById("mobile-scroll-container");
  if (container) container.scrollTop = 0;
}

function scrollToMobileEvents() {
  var page = document.getElementById("mobile-page-events");
  var container = document.getElementById("mobile-scroll-container");
  if (page && container) container.scrollTop = page.offsetTop;
}

/* Scroll: weicher Stopp, kein Ruckeln beim Hochscrollen durch lange Ereignisse */
(function() {
  var container = document.getElementById("mobile-scroll-container");
  var page2 = document.getElementById("mobile-page-events");
  if (!container || !page2) return;

  var page2Top = 0;
  var isSnapping = false;
  var scrollEndTimer = null;

  function updatePage2Top() {
    page2Top = page2.offsetTop;
  }

  function snapToPage(targetTop) {
    if (isSnapping) return;
    isSnapping = true;
    container.scrollTop = targetTop;
    requestAnimationFrame(function() {
      requestAnimationFrame(function() { isSnapping = false; });
    });
  }

  function snapToNearest() {
    updatePage2Top();
    var top = container.scrollTop;
    if (top < page2Top / 2) {
      snapToPage(0);
    } else {
      snapToPage(page2Top);
    }
  }

  /* Erst wenn Scroll aus ist – dann zur Seite 1 oder 2 springen */
  function scheduleSnapOnScrollEnd() {
    if (scrollEndTimer) clearTimeout(scrollEndTimer);
    scrollEndTimer = setTimeout(function() {
      scrollEndTimer = null;
      if (isSnapping) return;
    updatePage2Top();
    var top = container.scrollTop;
    if (top > 20 && top < page2Top - 20) {
      snapToNearest();
    }
    }, 150);  // 150ms warten bis Scroll aus
  }

  container.addEventListener("scroll", function() {
    scheduleSnapOnScrollEnd();
  }, { passive: true });

  if ("onscrollend" in window) {
    container.addEventListener("scrollend", function() {
      if (scrollEndTimer) clearTimeout(scrollEndTimer);
      scrollEndTimer = null;
      if (isSnapping) return;
      updatePage2Top();
      var top = container.scrollTop;
      if (top > 10 && top < page2Top - 10) snapToNearest();
    }, { passive: true });
  }

  /* Touch: Seitenwechsel nur nach Gestenende, nicht während Momentum */
  var touchStartY = 0;
  var touchStartScrollTop = 0;

  container.addEventListener("touchstart", function(e) {
    touchStartY = e.touches[0].clientY;
    touchStartScrollTop = container.scrollTop;
    updatePage2Top();
  }, { passive: true });

  container.addEventListener("touchend", function(e) {
    var touchEndY = e.changedTouches[0].clientY;
    var deltaY = touchStartY - touchEndY;
    updatePage2Top();

    if (Math.abs(deltaY) < 50) return;

    var onPage1 = touchStartScrollTop < page2Top / 2;
    var atTopOfPage2 = touchStartScrollTop >= page2Top - 10 && touchStartScrollTop <= page2Top + 60;

    if (deltaY > 50 && onPage1) {
      snapToPage(page2Top);
    } else if (deltaY < -50 && atTopOfPage2) {
      snapToPage(0);
    }
  }, { passive: true });

  /* Wheel: Seitenwechsel nur am Stopp-Punkt */
  container.addEventListener("wheel", function(e) {
    updatePage2Top();
    var top = container.scrollTop;
    var onPage1 = top < page2Top / 2;
    var atTopOfPage2 = top >= page2Top - 10 && top <= page2Top + 60;

    if (e.deltaY > 25 && onPage1) {
      e.preventDefault();
      snapToPage(page2Top);
    } else if (e.deltaY < -25 && atTopOfPage2) {
      e.preventDefault();
      snapToPage(0);
    }
  }, { passive: false });
})();

function openMobileInfoModal() {
  var modal = document.getElementById("mobile-info-modal");
  if (modal) {
    modal.classList.add("mobile-info-modal--visible");
    document.addEventListener("keydown", closeOnEscape);
  }
}

function closeMobileInfoModal() {
  var modal = document.getElementById("mobile-info-modal");
  if (modal) {
    modal.classList.remove("mobile-info-modal--visible");
    document.removeEventListener("keydown", closeOnEscape);
  }
}

function closeOnEscape(e) {
  if (e.key === "Escape") closeMobileInfoModal();
}
