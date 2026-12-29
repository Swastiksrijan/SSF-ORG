/* Swastik Srijan Foundation — Founder's Vision */
(function () {
  "use strict";

  const nav = document.getElementById("nav");
  const embedded = new URLSearchParams(window.location.search).get("embed") === "1";

  const reportHeight = () => {
    if (!embedded || window.parent === window) return;
    const height = Math.ceil(Math.max(
      document.documentElement.scrollHeight,
      document.body ? document.body.scrollHeight : 0
    ));
    window.parent.postMessage({ type: "ssf-founders-vision-height", height }, window.location.origin);
  };

  if (embedded) {
    window.addEventListener("load", reportHeight);
    window.addEventListener("resize", reportHeight);
    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(reportHeight);
      resizeObserver.observe(document.documentElement);
      if (document.body) resizeObserver.observe(document.body);
    }
    if ("MutationObserver" in window) {
      const mutationObserver = new MutationObserver(reportHeight);
      mutationObserver.observe(document.documentElement, { childList: true, subtree: true, attributes: true });
    }
    requestAnimationFrame(reportHeight);
  }
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --- Sticky nav: become solid after leaving the hero --- */
  const onScroll = () => {
    if (!nav) return;
    if (window.scrollY > 40) nav.classList.add("is-solid");
    else nav.classList.remove("is-solid");
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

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
