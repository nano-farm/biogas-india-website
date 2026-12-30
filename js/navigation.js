(function () {
  const toggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");
  if (!toggle || !nav) return;

  function setOpen(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  toggle.addEventListener("click", function () {
    setOpen(!nav.classList.contains("is-open"));
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      setOpen(false);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setOpen(false);
  });

  const sectionIds = ["home", "introduction", "plants", "experience", "how-it-works", "components", "applications", "learning", "faq", "about"];
  const navForSection = {
    home: "home",
    introduction: "home",
    plants: "plants",
    experience: "plants",
    "how-it-works": "how-it-works",
    components: "how-it-works",
    applications: "applications",
    learning: "learning",
    faq: "learning",
    about: "about",
  };
  const links = Array.from(nav.querySelectorAll('.nav-list a[href^="#"]'));

  function markCurrent() {
    const fromTop = window.scrollY + Math.max(140, window.innerHeight * 0.28);
    let current = "home";
    sectionIds.forEach(function (id) {
      const section = document.getElementById(id);
      if (!section) return;
      const top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= fromTop) current = id;
    });
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) current = "about";
    const navId = navForSection[current] || "home";
    links.forEach(function (link) {
      const match = link.getAttribute("href") === "#" + navId;
      if (match) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  window.addEventListener("scroll", markCurrent, { passive: true });
  markCurrent();
})();
