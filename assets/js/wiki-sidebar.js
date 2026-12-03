(() => {
  const sidebar = document.querySelector("#R-sidebar");
  if (!sidebar) return;

  const opener = document.querySelector(".topbar-button-sidebar > button");
  const closer = sidebar.querySelector(".wiki-sidebar-close");

  if (opener && closer) {
    opener.setAttribute("aria-controls", sidebar.id);
    const updateDrawerState = () => {
      opener.setAttribute("aria-expanded", String(document.body.classList.contains("sidebar-flyout")));
    };
    updateDrawerState();
    new MutationObserver(updateDrawerState).observe(document.body, { attributeFilter: ["class"] });

    const closeDrawer = () => {
      window.closeNav();
      opener.focus({ preventScroll: true });
    };
    closer.addEventListener("click", closeDrawer);
    sidebar.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || opener.getAttribute("aria-expanded") !== "true" || !opener.getClientRects().length) return;
      event.stopPropagation();
      closeDrawer();
    });
  }

  sidebar.querySelectorAll(":is(.R-shortcutmenu-main, .R-shortcutmenu-homelinks) li.active > a")
    .forEach((link) => link.setAttribute("aria-current", "page"));

  const tree = sidebar.querySelector(".R-shortcutmenu-main");
  if (!tree) return;

  tree.setAttribute("role", "navigation");
  tree.setAttribute("aria-label", "站点目录");

  const sectionControl = 'input[type="checkbox"][aria-controls]';
  const storagePrefix = `${window.relearn.absBaseUri}/wiki-sidebar/`;

  function restoreBranches() {
    try {
      for (const control of tree.querySelectorAll(sectionControl)) {
        const saved = sessionStorage.getItem(storagePrefix + control.id);
        const expanded = control.parentElement.matches(".parent, .active")
          || (saved === null ? control.defaultChecked : saved === "true");

        // Relearn records the original value while search opens a matching branch.
        if (control.classList.contains("menu-marked")) {
          control.dataset.checked = String(expanded);
        } else if (control.checked !== expanded) {
          control.checked = expanded;
          control.dispatchEvent(new Event("change"));
        }
      }
    } catch {
      // Storage may be unavailable. The native checkboxes still expand and collapse.
    }
  }

  restoreBranches();
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) restoreBranches();
  });

  tree.addEventListener("change", ({ target }) => {
    if (!target.matches(sectionControl)) return;

    const expanded = String(target.checked);
    if (target.classList.contains("menu-marked")) target.dataset.checked = expanded;

    try {
      sessionStorage.setItem(storagePrefix + target.id, expanded);
    } catch {
      // The current page continues to use the checkbox state.
    }
  });
})();
