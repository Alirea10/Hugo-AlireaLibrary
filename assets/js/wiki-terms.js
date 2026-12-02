(() => {
  const termSelector = "button.wiki-term";
  const terms = document.querySelectorAll(termSelector);
  if (!terms.length || typeof HTMLElement.prototype.showPopover !== "function") return;

  terms.forEach((term) => term.removeAttribute("title"));

  let active;
  let closeTimer;
  let positionFrame;
  let prtsEnemyStun;

  async function readPrtsEnemyStun() {
    const url = new URL("https://prts.wiki/api.php");
    url.search = new URLSearchParams({
      action: "parse",
      text: "{{异常效果|晕眩}}",
      contentmodel: "wikitext",
      prop: "text",
      format: "json",
      formatversion: "2",
      origin: "*",
    });
    const response = await fetch(url, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return;
    const { parse } = await response.json();
    if (typeof parse?.text !== "string") return;

    const fragment = document.createElement("template");
    fragment.innerHTML = parse.text;
    const tooltip = fragment.content.querySelector(".mc-tooltips > span");
    if (tooltip?.querySelector("code")?.textContent !== "STUN") return;
    const effect = tooltip.textContent.match(/（无法(攻击)、(释放技能)、阻挡敌人类单位；敌人类单位(无法移动)）/u);
    if (effect) return `敌人${effect[3]}、${effect[1]}或${effect[2]}，仍可被我方阻挡。`;
  }

  function updatePrtsTerm(definition) {
    if (definition.dataset.prtsTerm !== "enemy-stun" || definition.dataset.prtsSynced) return;
    prtsEnemyStun ??= readPrtsEnemyStun().catch(() => undefined);
    prtsEnemyStun.then((summary) => {
      if (!summary || definition.dataset.prtsSynced) return;
      definition.dataset.prtsSynced = "true";
      definition.querySelector(".wiki-term-text").textContent = summary;
      definition.querySelector(".wiki-term-source").textContent = "PRTS 原文 · 已在线核对";
      schedulePosition();
    });
  }

  function close() {
    clearTimeout(closeTimer);
    if (!active) return;
    const { definition } = active;
    active = undefined;
    if (definition.matches(":popover-open")) definition.hidePopover();
  }

  function position() {
    if (!active?.definition.matches(":popover-open")) return;

    const { term, definition } = active;
    const anchor = term.getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    if (!anchor.width || !anchor.height || anchor.bottom <= 0 || anchor.top >= clientHeight) {
      close();
      return;
    }

    const { width, height } = definition.getBoundingClientRect();
    const edge = 10;
    const gap = 6;
    const centered = anchor.left + (anchor.width - width) / 2;
    const left = Math.max(edge, Math.min(centered, clientWidth - width - edge));
    const below = anchor.bottom + gap;
    const above = anchor.top - height - gap;
    const top = below + height <= clientHeight - edge ? below : Math.max(edge, above);
    definition.style.inset = `${top}px auto auto ${left}px`;
    definition.style.margin = "0";
  }

  function schedulePosition() {
    if (!active || positionFrame) return;
    positionFrame = requestAnimationFrame(() => {
      positionFrame = undefined;
      position();
    });
  }

  function open(term, pinned = false) {
    clearTimeout(closeTimer);
    if (active?.term === term && active.definition.matches(":popover-open")) {
      active.pinned ||= pinned;
      return;
    }

    const definition = document.getElementById(term.getAttribute("popovertarget"));
    if (!definition) return;
    close();
    active = { term, definition, pinned };
    definition.showPopover({ source: term });
    schedulePosition();
    updatePrtsTerm(definition);
  }

  function scheduleClose() {
    clearTimeout(closeTimer);
    if (!active || active.pinned) return;
    closeTimer = setTimeout(() => {
      if (!active || active.pinned) return;
      if (active.term.matches(":hover, :focus-visible") || active.definition.matches(":hover, :focus-within")) return;
      close();
    }, 180);
  }

  document.addEventListener("click", (event) => {
    const term = event.target.closest?.(termSelector);
    if (!term) return;
    event.preventDefault();
    if (active?.term === term && active.pinned && active.definition.matches(":popover-open")) {
      close();
    } else {
      open(term, true);
    }
  });

  document.addEventListener("pointerover", (event) => {
    if (event.pointerType !== "mouse") return;
    const term = event.target.closest?.(termSelector);
    if (term && !active?.pinned) open(term);
  });

  document.addEventListener("pointerout", (event) => {
    if (!active || event.pointerType !== "mouse") return;
    if (active.term.contains(event.target) || active.definition.contains(event.target)) scheduleClose();
  });

  document.addEventListener("focusin", (event) => {
    const term = event.target;
    if (term.matches?.(termSelector)) {
      requestAnimationFrame(() => {
        if (document.activeElement === term && !active?.pinned) open(term);
      });
    }
  });

  document.addEventListener("focusout", (event) => {
    if (!active || (active.term !== event.target && !active.definition.contains(event.target))) return;
    if (active.definition.contains(event.relatedTarget)) return;
    if (active.pinned && event.relatedTarget) {
      close();
    } else {
      scheduleClose();
    }
  });

  // The browser still handles Escape and clicks outside the popover.
  document.addEventListener("toggle", (event) => {
    if (active?.definition === event.target && event.newState === "closed") active = undefined;
  }, true);
  document.addEventListener("scroll", schedulePosition, true);
  window.addEventListener("resize", schedulePosition);
})();
