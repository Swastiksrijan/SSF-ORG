/* Swastik Srijan Foundation — Founder's Vision */
(function () {
  "use strict";

  const nav = document.getElementById("nav");
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --- Sticky nav: become solid after leaving the hero --- */
  const onScroll = () => {
    if (window.scrollY > 40) nav.classList.add("is-solid");
    else nav.classList.remove("is-solid");
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });


  /* --- Site navigation: mobile panel + collapsible submenus --- */
  const burger = document.getElementById("navBurger");
  const siteNav = document.getElementById("siteNav");
  if (burger && siteNav) {
    const setOpen = (open) => {
      siteNav.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      if (open) nav.classList.add("is-solid");
    };
    burger.addEventListener("click", () => setOpen(!siteNav.classList.contains("is-open")));
    siteNav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  }

  document.querySelectorAll(".sub-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const li = btn.closest(".has-sub");
      const open = li.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  /* --- Reveal on scroll (staggered via inline --d) --- */
  const reveals = document.querySelectorAll(".reveal");
  if (prefersReduced || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  }

  /* --- Subtle pointer parallax on the hero glow --- */
  const glow = document.querySelector(".hero__glow");
  if (glow && !prefersReduced && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("pointermove", (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 18;
      const y = (e.clientY / window.innerHeight - 0.5) * 18;
      glow.style.transform = `translate(${x}px, ${y}px)`;
    }, { passive: true });
  }
})();
