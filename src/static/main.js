(function () {
  document.documentElement.classList.remove("no-js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile menu: full height panel, links arrive one by one (60ms step, 400ms cap).
  var body = document.body;
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("mobile-menu");
  if (toggle && menu) {
    var links = menu.querySelectorAll("a");
    var step = Math.min(60, links.length > 1 ? 400 / (links.length - 1) : 60);
    links.forEach(function (a, i) { a.style.transitionDelay = (reduce ? 0 : i * step) + "ms"; });
    var setOpen = function (open) {
      body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Đóng menu" : "Mở menu");
      menu.setAttribute("aria-hidden", String(!open));
      document.documentElement.style.overflow = open ? "hidden" : "";
    };
    toggle.addEventListener("click", function () { setOpen(!body.classList.contains("menu-open")); });
    links.forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
  }

  // Scroll reveals, once per section.
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  // Tagline reveal: each word lights up as it crosses a line at 60% of the viewport.
  var tagline = document.querySelector("[data-tagline]");
  if (tagline) {
    var words = tagline.textContent.trim().split(/\s+/);
    tagline.innerHTML = "";
    words.forEach(function (w, i) {
      var s = document.createElement("span");
      s.className = "word";
      s.textContent = w;
      tagline.appendChild(s);
      if (i < words.length - 1) tagline.appendChild(document.createTextNode(" "));
    });
    var spans = tagline.querySelectorAll(".word");
    if (reduce || !("IntersectionObserver" in window)) {
      spans.forEach(function (s) { s.classList.add("is-on"); });
    } else {
      var wio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { en.target.classList.toggle("is-on", en.isIntersecting || en.boundingClientRect.top < 0); });
      }, { rootMargin: "0px 0px -40% 0px" });
      spans.forEach(function (s) { wio.observe(s); });
    }
  }

  // Branch filter and search.
  var finder = document.querySelector("[data-branch-finder]");
  if (finder) {
    var chips = finder.querySelectorAll(".chip");
    var input = finder.querySelector("input[type=search]");
    var regions = document.querySelectorAll("[data-region]");
    var empty = document.getElementById("branch-empty");
    var current = "all";
    var norm = function (s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d"); };
    var apply = function () {
      var q = norm(input.value.trim());
      var shown = 0;
      regions.forEach(function (r) {
        var inRegion = current === "all" || r.getAttribute("data-region") === current;
        var visible = 0;
        r.querySelectorAll("[data-branch]").forEach(function (b) {
          var ok = inRegion && (!q || norm(b.getAttribute("data-branch")).indexOf(q) !== -1);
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
    var pre = finder.querySelector('[data-filter="' + hash + '"]');
    if (pre) pre.click();
  }

  // Booking form: validate, then show a ready message and the branch phone.
  var form = document.getElementById("booking-form");
  if (form) {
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
      var label = opt.textContent;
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
      var done = function () { copy.querySelector("span").textContent = "Đã sao chép"; setTimeout(function () { copy.querySelector("span").textContent = "Sao chép nội dung"; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { copy.querySelector("span").textContent = "Không sao chép được, hãy bôi đen để chép"; });
    });
  }
})();
