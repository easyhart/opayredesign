/* OPay redesign concept – interactions (vanilla JS) */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Mobile navigation */
  var burger = $(".burger"), menu = $("#menu"), header = $(".nav-wrap");
  function setMenu(open) {
    menu.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  window.addEventListener("scroll", function () { header.classList.toggle("scrolled", window.scrollY > 8); }, { passive: true });

  /* Features carousel: dots are built from how many cards fit on screen */
  var track = $("#track"), dots = $("#dots"), cards = $$(".fc", track), per = 1, pages = 1;
  function step() { return cards[0].offsetWidth + 18; }
  function buildDots() {
    per = Math.max(1, Math.round(track.clientWidth / step()));
    pages = Math.ceil(cards.length / per);
    dots.innerHTML = "";
    for (var i = 0; i < pages; i++) {
      var b = document.createElement("button");
      b.setAttribute("aria-label", "Go to slide " + (i + 1));
      b.dataset.i = i; dots.appendChild(b);
    }
    sync();
  }
  function sync() {
    var end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    var idx = end ? pages - 1 : Math.round(track.scrollLeft / (step() * per));
    $$("button", dots).forEach(function (b, i) { b.setAttribute("aria-current", i === idx); });
  }
  dots.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var first = Math.min(b.dataset.i * per, cards.length - per);
    track.scrollTo({ left: first * step(), behavior: "smooth" });
  });
  track.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", buildDots);
  buildDots();

  /* FAQ accordion (one open at a time) */
  var FAQ = [
    ["What is Opay and How does it works?", "Opay is a mobile-based financial services platform that helps you send and receive money, pay bills, buy airtime, save and even access loans-all in one app."],
    ["Is Opay safe to use?", "Yes. Your data is stored and encrypted using strong cryptography, systems are scanned daily against security threats, and OPay is compliant with PCI DSS. Transactions are always encrypted and secured."],
    ["How do i contact Opay customer support", "Visit the in-app customer service center, message us on official social media, or call 0700 8888 328 or 020 18888 328 for App & Card queries (0700 8888 329 or 020 18888 329 for POS Business queries)."]
  ];
  var acc = $("#acc");
  acc.innerHTML = FAQ.map(function (f, i) {
    return '<div class="fi' + (i === 0 ? " open" : "") + '"><h3><button aria-expanded="' + (i === 0) + '" aria-controls="fa' + i + '">' + f[0] +
      '<span class="ico" aria-hidden="true"></span></button></h3><div class="fa" id="fa' + i + '" role="region"><div>' + f[1] + "</div></div></div>";
  }).join("");
  acc.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var item = b.closest(".fi"), open = !item.classList.contains("open");
    $$(".fi", acc).forEach(function (x) {
      var o = x === item && open;
      x.classList.toggle("open", o);
      $("button", x).setAttribute("aria-expanded", o);
    });
  });

  /* Scroll reveal + active nav link */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: .12 });
    $$(".rv").forEach(function (el) { io.observe(el); });
    var links = $$(".menu a:not(.btn)");
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["features", "about", "testimonials", "faq"].forEach(function (id) { var s = document.getElementById(id); if (s) so.observe(s); });
  } else { $$(".rv").forEach(function (el) { el.classList.add("in"); }); }
})();
