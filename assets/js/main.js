/* 자스트기획 — interactions */
(function () {
  "use strict";

  var doc = document;

  /* ---------------- mobile navigation ---------------- */
  var navToggle = doc.querySelector("[data-nav-toggle]");
  var siteNav = doc.getElementById("site-nav");

  function closeNav() {
    doc.body.classList.remove("nav-open");
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "메뉴 열기");
    }
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      var open = doc.body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    });
  }

  if (siteNav) {
    siteNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        closeNav();
      }
    });
  }

  doc.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeNav();
    }
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 900) {
      closeNav();
    }
  });

  /* ---------------- sticky header shadow ---------------- */
  var header = doc.querySelector("[data-header]");
  if (header) {
    var onScrollHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScrollHeader();
    window.addEventListener("scroll", onScrollHeader, { passive: true });
  }

  /* ---------------- reading progress ---------------- */
  var progress = doc.querySelector("[data-progress]");
  if (progress) {
    var updateProgress = function () {
      var height = doc.documentElement.scrollHeight - window.innerHeight;
      var ratio = height > 0 ? window.scrollY / height : 0;
      ratio = Math.min(1, Math.max(0, ratio));
      progress.style.width = (ratio * 100).toFixed(2) + "%";
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
  }

  /* ---------------- table of contents ---------------- */
  var toc = doc.querySelector("[data-toc]");
  var postBody = doc.querySelector("[data-post-body]");
  if (toc && postBody) {
    var list = toc.querySelector("ol");
    var heads = postBody.querySelectorAll("h2, h3");
    var count = 0;

    Array.prototype.forEach.call(heads, function (head, index) {
      if (!head.id) {
        head.id = "section-" + (index + 1);
      }
      var item = doc.createElement("li");
      item.className = head.tagName === "H3" ? "toc-h3" : "toc-h2";
      var link = doc.createElement("a");
      link.href = "#" + head.id;
      link.textContent = head.textContent.replace(/^\s+|\s+$/g, "");
      item.appendChild(link);
      list.appendChild(item);
      count += 1;
    });

    if (count > 1) {
      toc.hidden = false;
      if (window.innerWidth >= 900) {
        toc.setAttribute("open", "");
      }
    }
  }

  /* ---------------- responsive tables ---------------- */
  if (postBody) {
    Array.prototype.forEach.call(postBody.querySelectorAll("table"), function (table) {
      if (table.parentNode && table.parentNode.classList.contains("table-scroll")) {
        return;
      }
      var wrap = doc.createElement("div");
      wrap.className = "table-scroll";
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    });
  }

  /* ---------------- share / copy link ---------------- */
  Array.prototype.forEach.call(doc.querySelectorAll("[data-copy-link]"), function (btn) {
    var original = btn.getAttribute("data-label") || btn.textContent;

    var done = function () {
      btn.textContent = "링크를 복사했습니다";
      btn.classList.add("is-copied");
      window.setTimeout(function () {
        btn.textContent = original;
        btn.classList.remove("is-copied");
      }, 1800);
    };

    btn.addEventListener("click", function () {
      var url = window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () {
          fallbackCopy(url, done);
        });
      } else {
        fallbackCopy(url, done);
      }
    });
  });

  function fallbackCopy(text, done) {
    var area = doc.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "absolute";
    area.style.left = "-9999px";
    doc.body.appendChild(area);
    area.select();
    try {
      doc.execCommand("copy");
      done();
    } catch (error) {
      btnSafeWarn();
    }
    doc.body.removeChild(area);
  }

  function btnSafeWarn() {
    /* copying is a convenience; nothing else to do when the browser refuses */
  }

  /* ---------------- post filters ---------------- */
  var filterBar = doc.querySelector("[data-filters]");
  if (filterBar) {
    var cards = doc.querySelectorAll(".post-card[data-category]");
    var emptyNote = doc.querySelector("[data-empty]");

    var applyFilter = function (value) {
      var shown = 0;
      Array.prototype.forEach.call(cards, function (card) {
        var match = value === "all" || card.getAttribute("data-category") === value;
        card.hidden = !match;
        if (match) {
          shown += 1;
        }
      });
      if (emptyNote) {
        emptyNote.hidden = shown !== 0;
      }
      Array.prototype.forEach.call(filterBar.querySelectorAll("[data-filter]"), function (btn) {
        btn.classList.toggle("is-active", btn.getAttribute("data-filter") === value);
        btn.setAttribute("aria-pressed", btn.getAttribute("data-filter") === value ? "true" : "false");
      });
    };

    filterBar.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-filter]");
      if (!btn) {
        return;
      }
      var value = btn.getAttribute("data-filter");
      applyFilter(value);
      try {
        var url = new URL(window.location.href);
        if (value === "all") {
          url.searchParams.delete("category");
        } else {
          url.searchParams.set("category", value);
        }
        window.history.replaceState({}, "", url);
      } catch (error) {
        /* history is optional */
      }
    });

    var params = new URLSearchParams(window.location.search);
    var initial = params.get("category");
    if (initial && filterBar.querySelector('[data-filter="' + initial + '"]')) {
      applyFilter(initial);
    }
  }

  /* ---------------- reveal on scroll ---------------- */
  var revealTargets = doc.querySelectorAll("[data-reveal]");
  if (revealTargets.length) {
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
      );

      Array.prototype.forEach.call(revealTargets, function (el) {
        el.classList.add("reveal");
        observer.observe(el);
      });
    }
  }
})();
