// Let optional sections finish registering before collecting the visible links.
document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".header");
  const menu = header.querySelector(".menu-toggle");
  const links = [...header.querySelectorAll("#links a:not([hidden]), .contact-button")];
  const sections = links.map(link => document.querySelector(link.hash));
  menu.hidden = false;

  function setMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    header.classList.toggle("open", open);
  }

  menu.addEventListener("click", () => setMenu(!header.classList.contains("open")));
  document.addEventListener("click", event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener("focusin", event => {
    if (!header.contains(event.target)) setMenu(false);
  });
  header.addEventListener("keydown", event => {
    if (event.key === "Escape" && header.classList.contains("open")) {
      setMenu(false);
      menu.focus();
    }
  });
  matchMedia("(max-width: 760px)").addEventListener("change", () => setMenu(false));

  let active;
  function update() {
    const atBottom = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1;
    const marker = Math.max(header.offsetHeight + 1, innerHeight * 0.3);
    let index = sections.findLastIndex(section => section.getBoundingClientRect().top <= marker);
    if (atBottom) {
      // Two anchors can share a scroll position on tall screens.
      const requested = links.findIndex(link => link.hash === location.hash);
      index = requested >= 0 && sections[requested].getBoundingClientRect().top >= header.offsetHeight - 2
        ? requested : sections.length - 1;
    }
    header.classList.toggle("scrolled", scrollY > 20);
    if (links[index] === active) return;
    active?.removeAttribute("aria-current");
    active = links[index];
    active?.setAttribute("aria-current", "location");
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("hashchange", update);
  window.addEventListener("resize", update);
  update();
});
