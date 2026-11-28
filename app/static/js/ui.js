(function () {
  var root = document.documentElement;
  var themeBtn = document.querySelector("[data-theme-toggle]");
  var xrayBtn = document.querySelector("[data-xray-toggle]");
  var sfxBtn = document.querySelector("[data-sfx-toggle]");
  var activeAppEl = document.getElementById("os-active-app");
  var clockEl = document.getElementById("os-clock");
  var toastEl = document.getElementById("os-toast");

  // Subtle Web Audio API SFX (macOS-style micro feedback)
  var sfxOn = true;
  var audioCtx = null;
  function playSfx(kind) {
    if (!sfxOn) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var now = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      if (kind === "open") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.08);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
        osc.start(now); osc.stop(now + 0.12);
      } else if (kind === "close") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.08);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
        osc.start(now); osc.stop(now + 0.11);
      } else if (kind === "success") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523, now);
        osc.frequency.setValueAtTime(659, now + 0.07);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
        osc.start(now); osc.stop(now + 0.21);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(560, now);
        gain.gain.setValueAtTime(0.025, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        osc.start(now); osc.stop(now + 0.06);
      }
    } catch (e) {}
  }

  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2400);
  }

  function updateClock() {
    if (!clockEl) return;
    var d = new Date();
    var hh = String(d.getHours()).padStart(2, "0");
    var mm = String(d.getMinutes()).padStart(2, "0");
    clockEl.textContent = hh + ":" + mm;
  }
  updateClock();
  setInterval(updateClock, 30000);

  function syncButtons() {
    var dark = root.classList.contains("dark");
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
      themeBtn.innerHTML = dark
        ? '<svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
        : '<svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
    if (xrayBtn) xrayBtn.setAttribute("aria-pressed", root.classList.contains("xray-active") ? "true" : "false");
    if (sfxBtn) sfxBtn.setAttribute("aria-pressed", sfxOn ? "true" : "false");
  }

  if (themeBtn) themeBtn.addEventListener("click", function () {
    var nextDark = !root.classList.contains("dark");
    root.classList.toggle("dark", nextDark);
    try { localStorage.setItem("cross_theme", nextDark ? "dark" : "light"); } catch (e) {}
    playSfx("click");
    syncButtons();
  });
  if (xrayBtn) xrayBtn.addEventListener("click", function () {
    root.classList.toggle("xray-active");
    playSfx("click");
    syncButtons();
  });
  if (sfxBtn) sfxBtn.addEventListener("click", function () {
    sfxOn = !sfxOn;
    if (sfxOn) playSfx("click");
    syncButtons();
  });
  syncButtons();

  // ─── macOS Window Manager ───
  var zCounter = 62;
  var windows = {};
  var openOrder = [];
  var appNames = {
    products: "Products.app",
    scope: "ScopeBuilder.app",
    capabilities: "Capabilities.app",
    process: "Process.sh",
    quote: "QuoteMail.app"
  };

  function syncDockState(activeId) {
    document.querySelectorAll("#os-dock [data-os-open]").forEach(function (btn) {
      var id = btn.getAttribute("data-os-open");
      var w = windows[id];
      var isOpen = w && w.opened;
      var isActive = id === activeId && w && !w.el.hidden;
      btn.classList.toggle("is-open", !!isOpen);
      btn.classList.toggle("is-active", !!isActive);
    });
    if (activeAppEl) activeAppEl.textContent = activeId && appNames[activeId] ? appNames[activeId] : "CrossOS";
  }

  function focusWindow(id) {
    var w = windows[id];
    if (!w) return;
    zCounter += 1;
    w.el.style.zIndex = String(zCounter);
    var zBadge = w.el.querySelector("[data-os-z]");
    if (zBadge) zBadge.textContent = "z:" + zCounter;
    Object.keys(windows).forEach(function (k) {
      windows[k].el.classList.toggle("is-focused", k === id);
    });
    openOrder = openOrder.filter(function (x) { return x !== id; });
    openOrder.push(id);
    syncDockState(id);
  }

  function positionDefault(w) {
    if (w.positioned) return;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var dw = Math.min(Number(w.el.getAttribute("data-default-w")) || 740, vw - 40);
    var dh = Math.min(Number(w.el.getAttribute("data-default-h")) || 520, vh - 165);
    var dx = Math.min(Number(w.el.getAttribute("data-default-x")) || 80, Math.max(16, vw - dw - 20));
    var dy = Math.max(66, Math.min(Number(w.el.getAttribute("data-default-y")) || 76, Math.max(66, vh - dh - 96)));
    w.el.style.width = dw + "px";
    w.el.style.height = dh + "px";
    w.el.style.left = dx + "px";
    w.el.style.top = dy + "px";
    w.positioned = true;
  }

  function openWindow(id) {
    var w = windows[id];
    if (!w) return;
    positionDefault(w);
    w.opened = true;
    w.el.hidden = false;
    focusWindow(id);
    playSfx("open");
  }

  function closeWindow(id, minimizeOnly) {
    var w = windows[id];
    if (!w) return;
    w.el.hidden = true;
    if (!minimizeOnly) {
      w.opened = false;
      w.el.classList.remove("is-max");
    }
    openOrder = openOrder.filter(function (x) { return x !== id; });
    var topId = openOrder.length ? openOrder[openOrder.length - 1] : null;
    if (topId) focusWindow(topId); else syncDockState(null);
    playSfx("close");
  }

  document.querySelectorAll("[data-os-window]").forEach(function (el) {
    var id = el.getAttribute("data-os-window");
    windows[id] = { el: el, opened: false, positioned: false };
    el.addEventListener("pointerdown", function () { focusWindow(id); });

    var bar = el.querySelector("[data-os-drag]");
    if (bar) {
      var dragging = false, startX = 0, startY = 0, origL = 0, origT = 0;
      bar.addEventListener("dblclick", function (e) {
        if (e.target.closest("button")) return;
        el.classList.toggle("is-max");
        playSfx("click");
      });
      bar.addEventListener("pointerdown", function (e) {
        if (window.innerWidth < 1024 || e.target.closest("button") || el.classList.contains("is-max")) return;
        dragging = true;
        focusWindow(id);
        startX = e.clientX;
        startY = e.clientY;
        var rect = el.getBoundingClientRect();
        origL = rect.left;
        origT = rect.top;
        bar.setPointerCapture(e.pointerId);
      });
      bar.addEventListener("pointermove", function (e) {
        if (!dragging) return;
        var nextL = Math.max(-el.offsetWidth + 140, Math.min(window.innerWidth - 140, origL + (e.clientX - startX)));
        var nextT = Math.max(52, Math.min(window.innerHeight - 110, origT + (e.clientY - startY)));
        el.style.left = nextL + "px";
        el.style.top = nextT + "px";
      });
      bar.addEventListener("pointerup", function () { dragging = false; });
      bar.addEventListener("pointercancel", function () { dragging = false; });
    }
  });

  document.querySelectorAll("[data-os-open]").forEach(function (btn) {
    btn.addEventListener("click", function () { openWindow(btn.getAttribute("data-os-open")); });
  });
  document.querySelectorAll("[data-os-close]").forEach(function (btn) {
    btn.addEventListener("click", function () { closeWindow(btn.getAttribute("data-os-close"), false); });
  });
  document.querySelectorAll("[data-os-min]").forEach(function (btn) {
    btn.addEventListener("click", function () { closeWindow(btn.getAttribute("data-os-min"), true); });
  });
  document.querySelectorAll("[data-os-max]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var w = windows[btn.getAttribute("data-os-max")];
      if (w) { w.el.classList.toggle("is-max"); focusWindow(btn.getAttribute("data-os-max")); playSfx("click"); }
    });
  });
  document.querySelectorAll("[data-os-desktop]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      Object.keys(windows).forEach(function (id) {
        if (windows[id].opened) windows[id].el.hidden = true;
      });
      openOrder = [];
      syncDockState(null);
      playSfx("click");
    });
  });
  document.querySelectorAll("[data-os-nav]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      playSfx("click");
      window.location.href = btn.getAttribute("data-os-nav");
    });
  });
  document.querySelectorAll("[data-os-ext]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      playSfx("click");
      window.open(btn.getAttribute("data-os-ext"), "_blank", "noopener");
    });
  });

  // ─── macOS Dock Magnification Physics ───
  var dock = document.getElementById("os-dock");
  if (dock && window.matchMedia("(pointer: fine)").matches) {
    var dockIcons = Array.prototype.slice.call(dock.querySelectorAll(".os-dock__icon"));
    dock.addEventListener("mousemove", function (e) {
      if (window.innerWidth <= 700) return;
      var mx = e.clientX;
      dockIcons.forEach(function (icon) {
        var r = icon.getBoundingClientRect();
        var dist = Math.abs(mx - (r.left + r.width / 2));
        var size = dist < 130 ? 46 + 20 * Math.cos((dist / 130) * (Math.PI / 2)) : 46;
        icon.style.setProperty("--dock-size", size.toFixed(1) + "px");
      });
    });
    dock.addEventListener("mouseleave", function () {
      dockIcons.forEach(function (icon) { icon.style.setProperty("--dock-size", "46px"); });
    });
  }

  // ─── Process.sh Interactive Terminal Simulation ───
  var termBox = document.querySelector(".os-term");
  if (termBox) {
    var runBtn = termBox.querySelector("[data-term-run]");
    var logEl = termBox.querySelector("[data-term-log]");
    var stepEls = termBox.querySelectorAll("[data-term-step]");
    var isVi = termBox.getAttribute("data-term-locale") === "vi";
    var termTimers = [];
    var phases = isVi ? [
      { cmd: "crosstech consult --brief incoming.md", logs: ["[OK] Tiếp nhận yêu cầu & phân tích nghiệp vụ", "[OK] Gửi phạm vi + báo giá cố định trong 48h"] },
      { cmd: "crosstech scope --lock --no-hidden-fees", logs: ["[OK] Chốt danh sách tính năng & mốc bàn giao", "[OK] Hợp đồng linh hoạt, không ràng buộc dài hạn"] },
      { cmd: "crosstech sprint --cadence 2w --deploy staging", logs: ["[OK] Sprint 1: MVP chạy thật trên staging", "[OK] Demo trực tiếp, review tiến độ hàng tuần"] },
      { cmd: "crosstech release --qa-gate pass --handover", logs: ["[OK] QA hồi quy 100% pass, bàn giao full source code", "[OK] Publish Web / App Store / Google Play"] },
      { cmd: "crosstech warranty --months 12 --sla 4h", logs: ["[OK] Kích hoạt bảo hành code miễn phí 12 tháng", "✓ DONE: Sản phẩm đã sẵn sàng phục vụ người dùng!"] }
    ] : [
      { cmd: "crosstech consult --brief incoming.md", logs: ["[OK] Brief analyzed by Hanoi tech leads", "[OK] Concrete scope & fixed quote sent within 48h"] },
      { cmd: "crosstech scope --lock --no-lockin", logs: ["[OK] Milestones & deliverables signed off", "[OK] Zero hidden fees, 15-day cancel notice"] },
      { cmd: "crosstech sprint --cadence 2w --deploy staging", logs: ["[OK] Sprint 1: Working MVP live on staging", "[OK] Transparent weekly builds & code reviews"] },
      { cmd: "crosstech release --qa-gate pass --handover", logs: ["[OK] Automated & manual QA passed, full source handover", "[OK] Published to Web / App Store / Google Play"] },
      { cmd: "crosstech warranty --months 12 --sla 4h", logs: ["[OK] 12-month free code warranty activated", "✓ DONE: Product shipped to production!"] }
    ];

    if (runBtn) {
      runBtn.addEventListener("click", function () {
        termTimers.forEach(clearTimeout);
        termTimers = [];
        runBtn.disabled = true;
        stepEls.forEach(function (s) { s.classList.remove("is-running", "is-done"); });
        logEl.textContent = "$ ./launch-product.sh --studio crosstech-edu --mode full-cycle";
        playSfx("open");
        var delay = 260;
        phases.forEach(function (p, idx) {
          termTimers.push(setTimeout(function () {
            stepEls[idx].classList.add("is-running");
            logEl.textContent += "\n\n[0" + (idx + 1) + "] $ " + p.cmd;
            logEl.scrollTop = logEl.scrollHeight;
            playSfx("click");
          }, delay));
          delay += 380;
          p.logs.forEach(function (line, li) {
            termTimers.push(setTimeout(function () {
              logEl.textContent += "\n    " + line;
              logEl.scrollTop = logEl.scrollHeight;
              if (li === p.logs.length - 1) {
                stepEls[idx].classList.remove("is-running");
                stepEls[idx].classList.add("is-done");
                if (idx === phases.length - 1) {
                  runBtn.disabled = false;
                  playSfx("success");
                }
              }
            }, delay));
            delay += 320;
          });
        });
      });
    }
  }

  // ─── QuoteMail Actions ───
  document.querySelectorAll("[data-os-copy-email]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var email = btn.getAttribute("data-os-copy-email");
      if (navigator.clipboard) navigator.clipboard.writeText(email).catch(function () {});
      playSfx("success");
      showToast("Copied: " + email);
    });
  });
  document.querySelectorAll("[data-os-mailto]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var email = btn.getAttribute("data-os-mailto");
      var subj = (document.getElementById("os-quote-subject") || {}).value || "";
      var body = (document.getElementById("os-quote-body") || {}).value || "";
      playSfx("success");
      window.location.href = "mailto:" + email + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
    });
  });

  // ─── Interactive MVP Scope Estimators (both inline & ScopeBuilder.app) ───
  document.querySelectorAll("[data-scope-estimator]").forEach(function (box) {
    var platforms = box.querySelectorAll("[data-platform]");
    var chips = box.querySelectorAll(".scope-chip");
    var outBudget = box.querySelector("[data-scope-budget]");
    var outWeeks = box.querySelector("[data-scope-weeks]");
    var outSprints = box.querySelector("[data-scope-sprints]");
    var sendQuoteBtn = box.querySelector("[data-os-send-quote]");
    var unitLabel = box.getAttribute("data-unit") || "";
    var weekUnit = box.getAttribute("data-week-unit") || "weeks";
    var sprintTpl = box.getAttribute("data-sprint-tpl") || "{n} sprints";
    var numFmt = box.getAttribute("data-fmt") || "en";

    function fmt(n) { return numFmt === "en" ? n.toLocaleString("en-US") : String(n); }

    function getState() {
      var activeP = box.querySelector('[data-platform][aria-pressed="true"]') || platforms[0];
      var minW = Number(activeP.getAttribute("data-min-w")) || 3;
      var maxW = Number(activeP.getAttribute("data-max-w")) || 5;
      var minB = Number(activeP.getAttribute("data-min-b")) || 0;
      var maxB = Number(activeP.getAttribute("data-max-b")) || 0;
      var extraW = 0;
      var picked = [];
      chips.forEach(function (c) {
        if (c.getAttribute("aria-pressed") === "true") {
          extraW += Number(c.getAttribute("data-w")) || 0;
          minB += Number(c.getAttribute("data-min-b")) || 0;
          maxB += Number(c.getAttribute("data-max-b")) || 0;
          picked.push(c.textContent.trim());
        }
      });
      var finalMinW = Math.round(minW + extraW * 0.75);
      var finalMaxW = Math.round(maxW + extraW);
      var sprints = Math.max(2, Math.ceil(finalMinW / 2));
      return {
        platform: activeP.getAttribute("data-label") || activeP.textContent.trim(),
        modules: picked,
        budget: fmt(minB) + "–" + fmt(maxB) + " " + unitLabel,
        weeks: finalMinW + "–" + finalMaxW + " " + weekUnit,
        sprints: sprintTpl.replace("{n}", String(sprints))
      };
    }

    function recalc() {
      var st = getState();
      if (outBudget) outBudget.textContent = st.budget;
      if (outWeeks) outWeeks.textContent = st.weeks;
      if (outSprints) outSprints.textContent = st.sprints;
    }

    platforms.forEach(function (btn) {
      btn.addEventListener("click", function () {
        platforms.forEach(function (p) { p.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", "true");
        playSfx("click");
        recalc();
      });
    });
    chips.forEach(function (btn) {
      btn.addEventListener("click", function () {
        btn.setAttribute("aria-pressed", btn.getAttribute("aria-pressed") === "true" ? "false" : "true");
        playSfx("click");
        recalc();
      });
    });
    if (sendQuoteBtn) {
      sendQuoteBtn.addEventListener("click", function () {
        var st = getState();
        var subjEl = document.getElementById("os-quote-subject");
        var bodyEl = document.getElementById("os-quote-body");
        if (subjEl) subjEl.value = "ScopeBuilder · " + st.platform + " (" + st.budget + ")";
        if (bodyEl) bodyEl.value = "Platform: " + st.platform + "\nModules: " + (st.modules.join(", ") || "Core") + "\nTimeline: " + st.weeks + " (" + st.sprints + ")\nBudget: " + st.budget;
        openWindow("quote");
        playSfx("success");
        showToast("Scope loaded into QuoteMail.app");
      });
    }
    recalc();
  });

  // ─── Kigo English Desktop Widget Interactive Lesson Switcher ───
  document.querySelectorAll("[data-kigo-widget]").forEach(function (kw) {
    var img = kw.querySelector("[data-kigo-img]");
    var phrase = kw.querySelector("[data-kigo-phrase]");
    var meta = kw.querySelector("[data-kigo-meta]");
    var tabs = kw.querySelectorAll(".kigo-tab");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) { t.setAttribute("aria-pressed", "false"); });
        tab.setAttribute("aria-pressed", "true");
        if (img) img.src = tab.getAttribute("data-kigo-src") || img.src;
        if (phrase) phrase.textContent = tab.getAttribute("data-kigo-text") || "";
        if (meta) meta.textContent = tab.getAttribute("data-kigo-sub") || "";
        playSfx("click");
      });
    });
  });

  // ─── Spotlight Cmd/Ctrl + K ───
  var backdrop = document.getElementById("spotlight");
  var input = document.getElementById("spotlight-input");
  var list = document.getElementById("spotlight-list");
  var openBtns = document.querySelectorAll("[data-spotlight-open]");
  var closeBtn = document.querySelector("[data-spotlight-close]");
  var dataEl = document.getElementById("spotlight-data");
  var items = [];
  if (dataEl) {
    try { items = JSON.parse(dataEl.textContent || "[]"); } catch (e) {}
  }
  var emptyMsg = (backdrop && backdrop.getAttribute("data-empty")) || "No results";
  var activeIdx = 0;

  function renderList(q) {
    if (!list) return;
    var norm = (q || "").trim().toLowerCase();
    var matched = items.filter(function (it) {
      return !norm || it.t.toLowerCase().indexOf(norm) !== -1 || it.c.toLowerCase().indexOf(norm) !== -1;
    }).slice(0, 12);
    activeIdx = 0;
    if (!matched.length) {
      list.innerHTML = '<li class="spotlight-empty">' + emptyMsg + "</li>";
      return;
    }
    list.innerHTML = matched.map(function (it, i) {
      return '<li class="spotlight-item' + (i === 0 ? " is-active" : "") + '"><a href="' + it.u + '"><span>' + it.t.replace(/</g, "&lt;") + '</span><span class="spotlight-item__cat">' + it.c.replace(/</g, "&lt;") + "</span></a></li>";
    }).join("");
  }

  function openSpotlight() {
    if (!backdrop || !input) return;
    backdrop.hidden = false;
    input.value = "";
    renderList("");
    playSfx("open");
    setTimeout(function () { input.focus(); }, 20);
  }

  function closeSpotlight() {
    if (!backdrop) return;
    backdrop.hidden = true;
  }

  openBtns.forEach(function (b) { b.addEventListener("click", openSpotlight); });
  if (closeBtn) closeBtn.addEventListener("click", closeSpotlight);
  if (backdrop) backdrop.addEventListener("click", function (e) { if (e.target === backdrop) closeSpotlight(); });
  if (input) {
    input.addEventListener("input", function () { renderList(input.value); });
    input.addEventListener("keydown", function (e) {
      var rows = list ? list.querySelectorAll(".spotlight-item") : [];
      if (!rows.length) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        rows[activeIdx].classList.remove("is-active");
        activeIdx = (activeIdx + 1) % rows.length;
        rows[activeIdx].classList.add("is-active");
        rows[activeIdx].scrollIntoView({ block: "nearest" });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        rows[activeIdx].classList.remove("is-active");
        activeIdx = (activeIdx - 1 + rows.length) % rows.length;
        rows[activeIdx].classList.add("is-active");
        rows[activeIdx].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter") {
        var link = rows[activeIdx].querySelector("a");
        if (link) { e.preventDefault(); closeSpotlight(); window.location.href = link.getAttribute("href"); }
      }
    });
  }

  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (backdrop && !backdrop.hidden) closeSpotlight(); else openSpotlight();
    } else if (e.key === "Escape") {
      if (backdrop && !backdrop.hidden) {
        closeSpotlight();
      } else if (openOrder.length) {
        closeWindow(openOrder[openOrder.length - 1], false);
      }
    }
  });
})();
