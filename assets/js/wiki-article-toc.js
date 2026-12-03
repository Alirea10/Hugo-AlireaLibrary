(() => {
  const reader = document.getElementById("R-body-inner");
  const article = reader?.querySelector(".wiki-operator");
  if (!article) return;

  const mobile = article.querySelector(".wiki-operator-toc-mobile");
  const linkSelector = 'a[href^="#"]';
  const sections = new Map();

  function linkedHeading(link) {
    const fragment = link.hash.slice(1);
    let id = fragment;
    try {
      id = decodeURIComponent(fragment);
    } catch {
      // A legacy fragment may contain a literal percent sign.
    }
    const heading = document.getElementById(id);
    return article.contains(heading) ? heading : null;
  }

  article.querySelectorAll(`:is(.wiki-operator-toc, .wiki-operator-toc-mobile) ${linkSelector}`).forEach((link) => {
    const heading = linkedHeading(link);
    if (!heading) return;
    if (!sections.has(heading)) sections.set(heading, []);
    sections.get(heading).push(link);
  });
  if (!sections.size) return;

  function revealLink(link) {
    const list = link.closest("nav");
    if (!list?.clientHeight) return;

    const row = link.getBoundingClientRect();
    const panel = list.getBoundingClientRect();
    if (row.top < panel.top) list.scrollTop += row.top - panel.top;
    else if (row.bottom > panel.bottom) list.scrollTop += row.bottom - panel.bottom;
  }

  let current;
  let frame = 0;

  function updateLocation() {
    frame = 0;
    const bounds = reader.getBoundingClientRect();
    const scrollEnd = reader.scrollHeight - reader.clientHeight;
    const atEnd = scrollEnd > 0 && reader.scrollTop >= scrollEnd - 1;
    const readingLine = atEnd ? bounds.bottom : bounds.top + 32;
    let active;

    for (const heading of sections.keys()) {
      const position = heading.getBoundingClientRect();
      if (!position.height) continue;
      if (position.top > readingLine) break;
      active = heading;
    }

    if (active === current) return;
    sections.get(current)?.forEach((link) => link.removeAttribute("aria-current"));
    sections.get(active)?.forEach((link) => {
      link.setAttribute("aria-current", "location");
      revealLink(link);
    });
    current = active;
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(updateLocation);
  }

  reader.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("hashchange", scheduleUpdate);
  window.addEventListener("resize", scheduleUpdate);
  new ResizeObserver(scheduleUpdate).observe(article);
  scheduleUpdate();

  mobile?.addEventListener("toggle", () => {
    if (mobile.open) sections.get(current)?.forEach(revealLink);
  });

  mobile?.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target.closest(linkSelector);
    const heading = link && linkedHeading(link);
    if (!heading) return;

    mobile.open = false;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  });
})();
