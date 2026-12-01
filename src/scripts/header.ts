import { getMotionState } from './state';

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => !el.hasAttribute('hidden') && el.offsetParent !== null);
}

export function initChrome(): void {
  const nav = document.querySelector<HTMLElement>('[data-site-nav]');
  const openBtn = document.querySelector<HTMLButtonElement>('[data-menu-open]');
  const closeBtn = document.querySelector<HTMLButtonElement>('[data-menu-close]');
  const drawer = document.querySelector<HTMLElement>('[data-mobile-menu]');
  const main = document.querySelector<HTMLElement>('main');
  const footer = document.querySelector<HTMLElement>('footer');
  const hero = document.getElementById('hero');

  let lastScrollY = window.scrollY;
  let drawerOpen = false;

  const setBackgroundInert = (inert: boolean) => {
    if (main) main.inert = inert;
    if (footer) footer.inert = inert;
    if (nav) nav.inert = inert;
  };

  const openMenu = () => {
    if (!drawer || !openBtn || drawerOpen) return;
    drawerOpen = true;
    drawer.classList.add('is-entering');
    drawer.hidden = false;
    openBtn.setAttribute('aria-expanded', 'true');
    setBackgroundInert(true);
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
      drawer.classList.remove('is-entering');
    });
    closeBtn?.focus();
  };

  const closeMenu = (restoreFocus = true) => {
    if (!drawer || !openBtn || !drawerOpen) return;
    drawerOpen = false;
    drawer.hidden = true;
    drawer.classList.remove('is-entering');
    openBtn.setAttribute('aria-expanded', 'false');
    setBackgroundInert(false);
    document.body.style.overflow = '';
    if (restoreFocus) {
      openBtn.focus();
    }
  };

  openBtn?.addEventListener('click', openMenu);
  closeBtn?.addEventListener('click', () => closeMenu(true));

  drawer?.addEventListener('click', (event) => {
    const target = event.target;
    if (target instanceof HTMLElement && target.closest('a[href]')) {
      closeMenu(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!drawerOpen || !drawer) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu(true);
      return;
    }

    if (event.key === 'Tab') {
      const focusables = getFocusableElements(drawer);
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  const desktopNavMq = window.matchMedia('(min-width: 1024px) and (min-height: 500px)');
  desktopNavMq.addEventListener('change', (e) => {
    if (e.matches && drawerOpen) {
      closeMenu(false);
    }
  });

  const updateNavChrome = () => {
    if (!nav) return;
    const currentY = window.scrollY;
    const reduced = getMotionState() === 'reduced';
    const heroBottom = hero ? hero.offsetTop + hero.offsetHeight - 80 : 320;

    nav.classList.toggle('is-compact', currentY > Math.max(120, heroBottom));

    if (drawerOpen || reduced || currentY <= 80) {
      nav.classList.remove('is-hidden');
      lastScrollY = currentY;
      return;
    }

    if (currentY > lastScrollY + 8) {
      nav.classList.add('is-hidden');
    } else if (currentY < lastScrollY - 8) {
      nav.classList.remove('is-hidden');
    }

    lastScrollY = currentY;
  };

  window.addEventListener('scroll', updateNavChrome, { passive: true });
  updateNavChrome();

  // Track active section in both desktop SiteNav (Vermilion) and Cobalt MobileMenu (Marigold)
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-target]'));
  if (navLinks.length > 0 && 'IntersectionObserver' in window) {
    const ids = Array.from(
      new Set(navLinks.map((link) => link.dataset.navTarget).filter((id): id is string => Boolean(id)))
    );
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const setActive = (activeId: string) => {
      navLinks.forEach((link) => {
        const isCurrent = link.dataset.navTarget === activeId;
        link.classList.toggle('is-active', isCurrent);
        if (isCurrent) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    sections.forEach((section) => observer.observe(section));
  }
}

initChrome();
