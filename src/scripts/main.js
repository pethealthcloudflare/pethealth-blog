(function () {
  var root = document.documentElement;
  root.className = root.className.replace("no-js", "js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Short status line in the top right corner (theme switch, copied link).
  var toastEl = document.querySelector("[data-toast]");
  var toastTimer;
  var toast = function (msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 4000);
  };

  // Same folding as fold() in src/lib/posts.ts: lower case, no diacritics, đ to d, punctuation to spaces.
  var fold = function (s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim();
  };

  // Theme: the head script in Base.astro picks it before first paint and exposes window.phTheme.
  (function () {
    var theme = window.phTheme;
    if (!theme) return;
    var NAMES = { light: "sáng", dark: "tối" };
    var two = function (n) { return (n < 10 ? "0" : "") + n; };
    var hhmm = function (d) { return two(d.getHours()) + ":" + two(d.getMinutes()); };
    // Only the UTC offset: Windows in Vietnam often reports the zone name as Asia/Bangkok, which reads as wrong.
    var off = -new Date().getTimezoneOffset();
    var where = "UTC" + (off < 0 ? "-" : "+") + Math.floor(Math.abs(off) / 60) + (Math.abs(off) % 60 ? ":" + two(Math.abs(off) % 60) : "");
    var toggles = document.querySelectorAll(".theme-toggle");
    var prefs = document.querySelectorAll("[data-theme-pref] button");
    var note = document.querySelector("[data-theme-note]");
    var timer;

    var render = function () {
      var t = theme.apply();
      var saved = theme.read();
      var label = t === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối";
      toggles.forEach(function (b) { b.setAttribute("aria-label", label); b.setAttribute("title", label); });
      var mode = saved && !saved.until ? saved.theme : "auto";
      prefs.forEach(function (b) { b.setAttribute("aria-pressed", String(b.value === mode)); });
      if (note) {
        if (!saved) note.textContent = "Đang dùng giao diện " + NAMES[t] + " theo giờ trên máy của bạn (" + where + "): sáng từ 06:00, tối từ 18:00.";
        else if (saved.until) note.textContent = "Đang dùng giao diện " + NAMES[t] + " đến " + hhmm(new Date(saved.until)) + ", sau đó tự đổi theo giờ (" + where + ").";
        else note.textContent = "Đang cố định giao diện " + NAMES[t] + ". Chọn Tự động để đổi theo giờ (" + where + ").";
      }
      // Wake up at the next 06:00 or 18:00 (or when a temporary choice ends) and switch on time.
      clearTimeout(timer);
      var at = saved && saved.until ? saved.until : theme.next().getTime();
      timer = setTimeout(render, Math.max(1000, Math.min(at - theme.now().getTime() + 1000, 86400000)));
    };

    var change = function () {
      if (document.startViewTransition && !reduce) document.startViewTransition(render);
      else render();
    };

    toggles.forEach(function (b) {
      b.addEventListener("click", function () {
        var saved = theme.read();
        var target = theme.current() === "dark" ? "light" : "dark";
        var msg;
        if (saved && !saved.until) {
          theme.write({ theme: target, until: null });
          msg = "Đã chuyển sang giao diện " + NAMES[target] + ". Giao diện đang cố định, chọn Tự động ở cuối trang để đổi theo giờ.";
        } else if (target === theme.auto()) {
          theme.write(null);
          msg = "Đã trở lại giao diện tự động theo giờ: sáng từ 06:00, tối từ 18:00.";
        } else {
          var until = theme.next();
          theme.write({ theme: target, until: until.getTime() });
          msg = "Đã chuyển sang giao diện " + NAMES[target] + " đến " + hhmm(until) + ", sau đó tự động theo giờ.";
        }
        change();
        toast(msg);
      });
    });

    prefs.forEach(function (b) {
      b.addEventListener("click", function () {
        theme.write(b.value === "auto" ? null : { theme: b.value, until: null });
        change();
        toast(b.value === "auto" ? "Đã bật giao diện tự động theo giờ: sáng từ 06:00, tối từ 18:00." : "Đã cố định giao diện " + NAMES[b.value] + ".");
      });
    });

    window.addEventListener("storage", function (e) { if (e.key === "ph-theme") render(); });
    document.addEventListener("visibilitychange", function () { if (!document.hidden) render(); });
    render();

    var badge = document.querySelector("[data-test-badge]");
    var h = theme.testHour();
    if (badge && h !== null) {
      badge.textContent = "Đang xem thử lúc " + two(h) + ":00. ";
      var real = document.createElement("a");
      real.href = location.pathname + "?gio=off";
      real.textContent = "Dùng giờ thật";
      badge.appendChild(real);
      badge.hidden = false;
    }
  })();

  // Mobile menu: full height panel, links arrive one by one (60ms step, 400ms cap).
  (function () {
    var body = document.body;
    var toggle = document.querySelector(".menu-toggle");
    var menu = document.getElementById("mobile-menu");
    if (!toggle || !menu) return;
    var links = menu.querySelectorAll("a");
    var step = Math.min(60, links.length > 1 ? 400 / (links.length - 1) : 60);
    links.forEach(function (a, i) { a.style.transitionDelay = (reduce ? 0 : i * step) + "ms"; });
    var setOpen = function (open) {
      body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Đóng menu" : "Mở menu");
      menu.setAttribute("aria-hidden", String(!open));
      root.style.overflow = open ? "hidden" : "";
    };
    toggle.addEventListener("click", function () { setOpen(!body.classList.contains("menu-open")); });
    links.forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
  })();

  // Scroll reveals, once per section.
  (function () {
    var reveals = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      reveals.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      // Things that enter together (a row of cards) arrive one after another, at most 5 steps.
      var k = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.style.setProperty("--i", String(Math.min(k++, 5)));
        en.target.classList.add("is-in");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  })();

  // Tagline: words light up in reading order while the block moves from 85% to 40% of the viewport.
  // One scroll listener, throttled to one update per frame.
  (function () {
    var tagline = document.querySelector("[data-tagline]");
    if (!tagline) return;
    var spans = [];
    Array.prototype.slice.call(tagline.childNodes).forEach(function (node) {
      if (node.nodeType !== 3) return; // keep the <br> line breaks from the markup
      var frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var s = document.createElement("span");
        s.className = "word";
        s.textContent = part;
        frag.appendChild(s);
        spans.push(s);
      });
      tagline.replaceChild(frag, node);
    });
    if (reduce) {
      spans.forEach(function (s) { s.classList.add("is-on"); });
      return;
    }
    var queued = false;
    var paint = function () {
      queued = false;
      var r = tagline.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.85 - r.top) / (vh * 0.45 + r.height);
      var lit = Math.round(Math.max(0, Math.min(1, p)) * spans.length);
      spans.forEach(function (s, i) { s.classList.toggle("is-on", i < lit); });
    };
    var queue = function () { if (!queued) { queued = true; requestAnimationFrame(paint); } };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    paint();
  })();

  // Article: reading progress bar, share and copy link.
  (function () {
    var bar = document.querySelector("[data-progress]");
    var body = document.querySelector(".article-body");
    if (bar && body) {
      var queued = false;
      var paint = function () {
        queued = false;
        var r = body.getBoundingClientRect();
        var p = (window.innerHeight * 0.5 - r.top) / Math.max(1, r.height);
        bar.style.transform = "scaleX(" + Math.max(0, Math.min(1, p)) + ")";
      };
      var queue = function () { if (!queued) { queued = true; requestAnimationFrame(paint); } };
      window.addEventListener("scroll", queue, { passive: true });
      window.addEventListener("resize", queue);
      paint();
    }
    var share = document.querySelector("[data-share]");
    if (share && navigator.share) {
      share.hidden = false;
      share.addEventListener("click", function () {
        navigator.share({ title: document.title, url: share.getAttribute("data-share") }).catch(function () {});
      });
    }
    document.querySelectorAll("[data-copy-link]").forEach(function (b) {
      b.addEventListener("click", function () {
        var fail = function () { toast("Không sao chép được. Hãy chép đường dẫn trên thanh địa chỉ."); };
        if (!navigator.clipboard) { fail(); return; }
        navigator.clipboard.writeText(b.getAttribute("data-copy-link")).then(function () { toast("Đã sao chép đường dẫn bài viết."); }, fail);
      });
    });
  })();

  // Post list: topic chips and search, without diacritics. On /kien-thuc/ the choice is kept in the URL.
  (function () {
    var bar = document.querySelector("[data-post-filter]");
    var list = document.querySelector("[data-post-list]");
    if (!bar || !list) return;
    var posts = list.querySelectorAll("[data-post]");
    var chips = bar.querySelectorAll(".chip[data-topic]");
    var search = document.querySelector("[data-post-search]");
    var note = document.querySelector("[data-filter-note]");
    var empty = document.querySelector("[data-filter-empty]");
    var reset = document.querySelector("[data-filter-reset]");
    var syncUrl = bar.hasAttribute("data-sync-url");
    var topic = "all";
    if (syncUrl) {
      var params = new URLSearchParams(location.search);
      var wanted = params.get("chu-de");
      chips.forEach(function (c) { if (c.getAttribute("data-topic") === wanted) topic = wanted; });
      if (search) search.value = params.get("q") || "";
    }
    var started = false;
    // Replay the rise on a card that the filter (re)shows: drop the class, force a reflow, add it back.
    var showIn = function (p, i) {
      p.classList.add("is-in");
      p.classList.remove("is-shown");
      void p.offsetWidth;
      p.style.setProperty("--i", String(Math.min(i, 6)));
      p.classList.add("is-shown");
    };
    // all: animate every card left on screen (chip, reset); otherwise only the ones that come back (typing).
    var run = function (all) {
      var n = 0;
      var raw = search ? search.value.trim() : "";
      var words = fold(raw).split(" ").filter(Boolean);
      var label = "";
      chips.forEach(function (c) {
        var on = c.getAttribute("data-topic") === topic;
        c.setAttribute("aria-pressed", String(on));
        if (on) label = c.getAttribute("data-label") || "";
      });
      var shown = 0;
      posts.forEach(function (p) {
        var text = p.getAttribute("data-search") || "";
        var ok = (topic === "all" || p.getAttribute("data-topic") === topic) &&
          words.every(function (w) { return text.indexOf(w) !== -1; });
        if (ok && topic === "all" && !words.length && p.hasAttribute("data-default-hidden")) ok = false;
        var was = p.hidden;
        p.hidden = !ok;
        if (ok) shown++;
        if (ok && started && (all === true || was)) showIn(p, n++);
      });
      if (empty) empty.hidden = shown > 0;
      if (note) {
        var parts = [];
        if (topic !== "all") parts.push("chủ đề " + label);
        if (words.length) parts.push("từ khóa “" + raw + "”");
        note.textContent = parts.length ? shown + " bài khớp " + parts.join(" và ") + "." : "";
      }
      if (syncUrl && window.history.replaceState) {
        var p2 = new URLSearchParams(location.search);
        if (topic === "all") p2.delete("chu-de"); else p2.set("chu-de", topic);
        if (raw) p2.set("q", raw); else p2.delete("q");
        var qs = p2.toString();
        history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
      }
    };
    chips.forEach(function (c) {
      c.addEventListener("click", function () { topic = c.getAttribute("data-topic"); run(true); });
    });
    if (search) {
      search.addEventListener("input", run);
      if (search.form) search.form.addEventListener("submit", function (e) { e.preventDefault(); run(); });
    }
    if (reset) reset.addEventListener("click", function () {
      topic = "all";
      if (search) search.value = "";
      run(true);
      (search || chips[0]).focus();
    });
    run();
    started = true;
  })();

  // Branch filter and search.
  (function () {
    var finder = document.querySelector("[data-branch-finder]");
    if (!finder) return;
    var chips = finder.querySelectorAll(".chip");
    var input = finder.querySelector("input[type=search]");
    var regions = document.querySelectorAll("[data-region]");
    var empty = document.getElementById("branch-empty");
    var current = "all";
    var apply = function () {
      var q = fold(input.value);
      var shown = 0;
      regions.forEach(function (r) {
        var inRegion = current === "all" || r.getAttribute("data-region") === current;
        var visible = 0;
        r.querySelectorAll("[data-branch]").forEach(function (b) {
          var ok = inRegion && (!q || fold(b.getAttribute("data-branch")).indexOf(q) !== -1);
          b.hidden = !ok;
          if (ok) visible++;
        });
        r.hidden = visible === 0;
        shown += visible;
      });
      empty.hidden = shown !== 0;
    };
    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        current = c.getAttribute("data-filter");
        chips.forEach(function (x) { x.setAttribute("aria-pressed", String(x === c)); });
        apply();
      });
    });
    input.addEventListener("input", apply);
    var reset = document.getElementById("branch-reset");
    if (reset) reset.addEventListener("click", function () { input.value = ""; chips[0].click(); input.focus(); });
    var hash = location.hash.replace("#", "");
    chips.forEach(function (c) { if (hash && c.getAttribute("data-filter") === hash) c.click(); });
  })();

  // Booking form: validate, then show a ready message and the branch phone.
  (function () {
    var form = document.getElementById("booking-form");
    if (!form) return;
    var out = document.getElementById("booking-result");
    var setErr = function (name, on) {
      var f = form.querySelector('[data-field="' + name + '"]');
      if (f) f.classList.toggle("has-error", on);
      return on;
    };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var name = (d.get("name") || "").trim();
      var phone = (d.get("phone") || "").replace(/[\s.]/g, "");
      var branch = d.get("branch") || "";
      var bad = false;
      bad = setErr("name", name.length < 2) || bad;
      bad = setErr("phone", !/^(\+84|0)\d{9,10}$/.test(phone)) || bad;
      bad = setErr("branch", !branch) || bad;
      bad = setErr("pet", !d.get("pet")) || bad;
      if (bad) { var first = form.querySelector(".has-error input, .has-error select"); if (first) first.focus(); return; }
      var opt = form.querySelector('select[name=branch] option[value="' + branch + '"]');
      var tel = opt.getAttribute("data-tel");
      var label = opt.textContent.trim();
      var lines = [
        "Đặt lịch PetHealth " + label,
        "Chủ nuôi: " + name + ", SĐT " + phone,
        "Bé: " + d.get("pet") + (d.get("pet_name") ? " (" + d.get("pet_name").trim() + ")" : ""),
        "Nhu cầu: " + d.get("need"),
        "Ngày mong muốn: " + (d.get("date") || "chưa chọn")
      ];
      if ((d.get("note") || "").trim()) lines.push("Ghi chú: " + d.get("note").trim());
      out.querySelector("pre").textContent = lines.join("\n");
      out.querySelector("[data-call]").href = "tel:" + tel;
      out.querySelector("[data-call-label]").textContent = "Gọi " + label;
      out.hidden = false;
      out.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
    });
    form.querySelectorAll("input, select").forEach(function (el) {
      el.addEventListener("input", function () { var f = el.closest(".field"); if (f) f.classList.remove("has-error"); });
    });
    var copy = document.querySelector("[data-copy]");
    if (copy) copy.addEventListener("click", function () {
      var text = out.querySelector("pre").textContent;
      var span = copy.querySelector("span");
      var done = function () { span.textContent = "Đã sao chép"; setTimeout(function () { span.textContent = "Sao chép nội dung"; }, 2000); };
      var fail = function () { span.textContent = "Không sao chép được, hãy bôi đen để chép"; };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fail);
      else fail();
    });
  })();
})();
