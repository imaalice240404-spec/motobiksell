import { listenOnce, markInitialized, query, queryAll } from "./utils.js";

const mobileNavigationQuery = window.matchMedia("(max-width: 1023.98px)");

function setCurrentPageLink(links) {
  const currentPath = window.location.pathname.endsWith("/")
    ? `${window.location.pathname}index.html`
    : window.location.pathname;

  links.forEach((link) => {
    const target = new URL(link.href, window.location.href);
    const isCurrentPage = target.pathname === currentPath && !target.hash;

    if (isCurrentPage) {
      link.setAttribute("aria-current", "page");
    } else if (link.getAttribute("aria-current") === "page") {
      link.removeAttribute("aria-current");
    }
  });
}

export function initNavigation() {
  const toggle = query("#menuToggle");
  const navigation = query("#primaryNavigation");
  if (!toggle || !navigation || !navigation.id) return false;

  const controlsId = toggle.getAttribute("aria-controls");
  if (controlsId && controlsId !== navigation.id) return false;
  if (!markInitialized(toggle, "navigation-controller")) return false;

  const links = queryAll("a[href]", navigation);
  let isOpen = false;

  const setOpen = (nextOpen, restoreFocus = false) => {
    const mobile = mobileNavigationQuery.matches;
    isOpen = mobile && nextOpen;
    toggle.setAttribute("aria-expanded", String(isOpen));
    navigation.classList.toggle("is-open", isOpen);

    if (isOpen) {
      navigation.removeAttribute("inert");
      navigation.setAttribute("aria-hidden", "false");
    } else if (mobile) {
      navigation.setAttribute("inert", "");
      navigation.setAttribute("aria-hidden", "true");
    } else {
      navigation.removeAttribute("inert");
      navigation.removeAttribute("aria-hidden");
    }

    if (restoreFocus && mobile) {
      toggle.focus({ preventScroll: true });
    }
  };

  setCurrentPageLink(links);
  setOpen(false);

  listenOnce(toggle, "click", "navigation-toggle", () => {
    setOpen(!isOpen, isOpen);
  });

  listenOnce(toggle, "keydown", "navigation-arrow-keys", (event) => {
    if (!mobileNavigationQuery.matches || !["ArrowDown", "ArrowUp"].includes(event.key)) return;

    event.preventDefault();
    setOpen(true);
    const destination = event.key === "ArrowDown" ? links[0] : links.at(-1);
    destination?.focus();
  });

  listenOnce(navigation, "click", "navigation-link", (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest("a[href]");
    if (!link) return;

    const destination = new URL(link.href, window.location.href);
    const samePageAnchor = destination.origin === window.location.origin
      && destination.pathname === window.location.pathname
      && destination.hash;

    if (samePageAnchor) {
      const target = document.getElementById(destination.hash.slice(1));
      setOpen(false);

      if (target) {
        window.requestAnimationFrame(() => {
          if (!target.matches("a, button, input, select, textarea, [tabindex]")) {
            target.setAttribute("tabindex", "-1");
          }
          target.focus({ preventScroll: true });
        });
      } else {
        setOpen(false, true);
      }

      return;
    }

    setOpen(false, true);
  });

  listenOnce(document, "pointerdown", "navigation-outside-click", (event) => {
    if (!isOpen || !(event.target instanceof Node)) return;
    if (navigation.contains(event.target) || toggle.contains(event.target)) return;
    setOpen(false);
  });

  listenOnce(document, "keydown", "navigation-escape", (event) => {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      setOpen(false, true);
    }
  });

  listenOnce(mobileNavigationQuery, "change", "navigation-breakpoint", () => {
    const focusIsInNavigation = navigation.contains(document.activeElement);
    setOpen(false, focusIsInNavigation);
  });

  document.documentElement.classList.add("navigation-ready");
  return true;
}
