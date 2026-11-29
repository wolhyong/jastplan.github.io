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
      var wrap;
      if (table.parentNode && table.parentNode.classList.contains("table-scroll")) {
        wrap = table.parentNode;
      } else {
        wrap = doc.createElement("div");
        wrap.className = "table-scroll";
        table.parentNode.insertBefore(wrap, table);
        wrap.appendChild(table);
      }

      var next = wrap.nextElementSibling;
      if (!next || !next.classList.contains("table-hint")) {
        var hint = doc.createElement("p");
        hint.className = "table-hint";
        hint.textContent = "표는 옆으로 넘겨 볼 수 있습니다";
        wrap.parentNode.insertBefore(hint, wrap.nextSibling);
      }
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

  /* ---------------- portfolio filters ---------------- */
  var workFilterBar = doc.querySelector("[data-work-filters]");
  if (workFilterBar) {
    var workCards = doc.querySelectorAll(".work-card[data-category]");
    var workEmpty = doc.querySelector("[data-work-empty]");

    var applyWorkFilter = function (value) {
      var shown = 0;
      Array.prototype.forEach.call(workCards, function (card) {
        var match = value === "all" || card.getAttribute("data-category") === value;
        card.hidden = !match;
        if (match) {
          shown += 1;
        }
      });
      if (workEmpty) {
        workEmpty.hidden = shown !== 0;
      }
      Array.prototype.forEach.call(workFilterBar.querySelectorAll("[data-work-filter]"), function (btn) {
        var on = btn.getAttribute("data-work-filter") === value;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
    };

    workFilterBar.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-work-filter]");
      if (!btn) {
        return;
      }
      var value = btn.getAttribute("data-work-filter");
      applyWorkFilter(value);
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

    var workParams = new URLSearchParams(window.location.search);
    var workInitial = workParams.get("category");
    if (workInitial && workFilterBar.querySelector('[data-work-filter="' + workInitial + '"]')) {
      applyWorkFilter(workInitial);
    }
  }

  /* ---------------- portfolio lightbox ---------------- */
  var lightbox = doc.querySelector("[data-lightbox]");
  if (lightbox) {
    var dataScript = doc.getElementById("portfolio-data");
    var assetBase = dataScript ? dataScript.getAttribute("data-base") || "" : "";
    var works = [];
    try {
      works = JSON.parse(dataScript ? dataScript.textContent : "[]");
    } catch (error) {
      works = [];
    }

    var lbImage = lightbox.querySelector("[data-lightbox-image]");
    var lbTitle = lightbox.querySelector("[data-lightbox-title]");
    var lbDesc = lightbox.querySelector("[data-lightbox-desc]");
    var lbIndustry = lightbox.querySelector("[data-lightbox-industry]");
    var lbDesign = lightbox.querySelector("[data-lightbox-design]");
    var lbPeriod = lightbox.querySelector("[data-lightbox-period]");
    var lbCategory = lightbox.querySelector("[data-lightbox-category]");
    var lbSource = lightbox.querySelector("[data-lightbox-source]");
    var lbCaption = lightbox.querySelector("[data-lightbox-caption]");
    var lbCount = lightbox.querySelector("[data-lightbox-count]");
    var lbPrev = lightbox.querySelector("[data-lightbox-prev]");
    var lbNext = lightbox.querySelector("[data-lightbox-next]");
    var lbClose = lightbox.querySelector(".lightbox-close");

    var state = { work: 0, image: 0 };
    var lastFocused = null;

    var renderImage = function () {
      var work = works[state.work];
      if (!work || !work.images || !work.images.length) {
        return;
      }
      var image = work.images[state.image];
      lbImage.src = assetBase + image.src;
      lbImage.alt = image.alt || work.title;
      lbCaption.textContent = image.caption || "";
      var many = work.images.length > 1;
      lbCount.textContent = many ? state.image + 1 + " / " + work.images.length : "";
      lbPrev.hidden = !many;
      lbNext.hidden = !many;
      lbPrev.disabled = state.image === 0;
      lbNext.disabled = state.image === work.images.length - 1;
      lbPrev.style.opacity = state.image === 0 ? "0.35" : "1";
      lbNext.style.opacity = state.image === work.images.length - 1 ? "0.35" : "1";
    };

    var renderWork = function () {
      var work = works[state.work];
      if (!work) {
        return;
      }
      lbTitle.textContent = work.title;
      lbDesc.textContent = work.desc;
      lbIndustry.textContent = work.industry;
      lbDesign.textContent = work.design;
      lbPeriod.textContent = work.period;
      lbCategory.textContent = work.category;
      if (work.source_url) {
        lbSource.href = work.source_url;
        lbSource.hidden = false;
      } else {
        lbSource.hidden = true;
      }
      renderImage();
    };

    var openWork = function (index, imageIndex) {
      state.work = index;
      state.image = imageIndex || 0;
      lastFocused = doc.activeElement;
      lightbox.hidden = false;
      lightbox.setAttribute("aria-hidden", "false");
      doc.body.classList.add("lightbox-open");
      renderWork();
      if (lbClose) {
        lbClose.focus();
      }
    };

    var closeWork = function () {
      lightbox.hidden = true;
      lightbox.setAttribute("aria-hidden", "true");
      doc.body.classList.remove("lightbox-open");
      lbImage.removeAttribute("src");
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    };

    var stepImage = function (delta) {
      var work = works[state.work];
      if (!work || work.images.length < 2) {
        return;
      }
      var next = state.image + delta;
      if (next < 0 || next >= work.images.length) {
        return;
      }
      state.image = next;
      renderImage();
    };

    Array.prototype.forEach.call(doc.querySelectorAll("[data-work]"), function (btn) {
      btn.addEventListener("click", function () {
        openWork(parseInt(btn.getAttribute("data-work"), 10), 0);
      });
    });

    Array.prototype.forEach.call(lightbox.querySelectorAll("[data-lightbox-close]"), function (el) {
      el.addEventListener("click", closeWork);
    });

    if (lbPrev) {
      lbPrev.addEventListener("click", function () {
        stepImage(-1);
      });
    }
    if (lbNext) {
      lbNext.addEventListener("click", function () {
        stepImage(1);
      });
    }

    doc.addEventListener("keydown", function (event) {
      if (lightbox.hidden) {
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        closeWork();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepImage(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepImage(-1);
      }
    });
  }

})();
