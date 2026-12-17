import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { NAV_CONFIG } from '../config';
import { useTheme } from '../context/ThemeContext';
import { SITE_CONTENT } from '../data/content';
import ShaktiLogo from './ShaktiLogo';

export default function Navbar({ lenisRef, hiddenForLoader = false }) {
  const { showNavLinks } = useTheme();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isHome = pathname === '/';

  const [pastHero, setPastHero] = useState(!isHome);
  const [hidden, setHidden] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const lastScrollY = useRef(0);
  const anchorScrollY = useRef(0);
  const lastDirection = useRef(0); // 1 = down, -1 = up, 0 = none

  useEffect(() => {
    setMobileMenuOpen(false);
    setHidden(false);
    setPastHero(!isHome);
  }, [isHome, pathname]);

  useEffect(() => {
    const computeHeroThreshold = () => {
      const heroSkyEl = document.getElementById('hero-sky');
      if (heroSkyEl) {
        return Math.max(heroSkyEl.offsetHeight - 56, 200);
      }
      const heroEl = document.getElementById('hero');
      if (heroEl) {
        return Math.max(heroEl.offsetHeight - 72, 240);
      }
      return Math.round(window.innerHeight * 0.65);
    };

    const onScroll = () => {
      const currentY = window.scrollY || window.pageYOffset || 0;
      const threshold = isHome ? computeHeroThreshold() : 0;
      const isPast = !isHome || currentY > threshold;

      setPastHero(isPast);

      const stepDelta = currentY - lastScrollY.current;
      const dir = stepDelta > 0 ? 1 : stepDelta < 0 ? -1 : lastDirection.current;
      if (dir !== 0 && dir !== lastDirection.current) {
        anchorScrollY.current = lastScrollY.current;
        lastDirection.current = dir;
      }

      if (!isPast || mobileMenuOpen) {
        setHidden(false);
        anchorScrollY.current = currentY;
      } else {
        const cumDelta = currentY - anchorScrollY.current;
        if (cumDelta > NAV_CONFIG.hideThresholdPx) {
          setHidden(true);
          anchorScrollY.current = currentY;
        } else if (cumDelta < -NAV_CONFIG.hideThresholdPx) {
          setHidden(false);
          anchorScrollY.current = currentY;
        }
      }

      lastScrollY.current = currentY;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome, mobileMenuOpen]);

  const handleSectionLink = (event, sectionId) => {
    event.preventDefault();
    setMobileMenuOpen(false);

    const scrollToTarget = () => {
      const target = document.getElementById(sectionId);
      if (!target) return;

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (lenisRef?.current && !prefersReduced) {
        lenisRef.current.scrollTo(target, { offset: -24 });
      } else {
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    };

    if (!isHome) {
      navigate(`/#${sectionId}`);
      requestAnimationFrame(() => setTimeout(scrollToTarget, 60));
    } else {
      scrollToTarget();
    }
  };

  const handleBrandClick = (event) => {
    setMobileMenuOpen(false);
    if (isHome) {
      event.preventDefault();
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (lenisRef?.current && !prefersReduced) {
        lenisRef.current.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    }
  };

  return (
    <header
      aria-hidden={hiddenForLoader}
      className={[
        'fixed inset-x-0 top-0 z-[70] transition-[transform,opacity] duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
        hiddenForLoader
          ? 'pointer-events-none opacity-0 -translate-y-4'
          : hidden
            ? '-translate-y-full focus-within:translate-y-0 opacity-100'
            : 'translate-y-0 opacity-100',
      ].join(' ')}
    >
      <div
        className={[
          'transition-colors duration-300',
          pastHero || mobileMenuOpen
            ? 'border-b border-hairline bg-[var(--theme-nav-sticky-bg)] backdrop-blur-md text-ink'
            : 'border-b border-transparent bg-transparent text-[var(--theme-nav-hero-text)]',
        ].join(' ')}
      >
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10"
        >
          {/* Left: Circular S-mark + Brand Name */}
          <Link
            to="/"
            onClick={handleBrandClick}
            className="group inline-flex items-center gap-2.5 text-sm font-medium tracking-tight whitespace-nowrap hover:opacity-80 transition-opacity"
          >
            <ShaktiLogo className="h-7 w-7 shrink-0 transition-transform duration-300 group-hover:scale-105" />
            <span>{SITE_CONTENT.nav.brandLabel}</span>
          </Link>

          {/* Center: Work / Process / About (tablet & desktop) */}
          {showNavLinks && (
            <ul className="hidden sm:flex items-center gap-7 text-[13px]">
              {SITE_CONTENT.nav.links.map((item) => (
                <li key={item.sectionId}>
                  <a
                    href={item.href}
                    onClick={(e) => handleSectionLink(e, item.sectionId)}
                    className="hover:opacity-65 transition-opacity py-1"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          )}

          {/* Right: Contact (tablet & desktop) */}
          <div className="hidden sm:flex items-center">
            <a
              href={SITE_CONTENT.nav.contactCta.href}
              onClick={(e) => handleSectionLink(e, SITE_CONTENT.nav.contactCta.sectionId)}
              className="label-mono text-[11px] px-3 py-1.5 rounded-full border border-current/25 hover:border-current transition-colors"
            >
              {SITE_CONTENT.nav.contactCta.label}
            </a>
          </div>

          {/* Mobile Menu Toggle or Direct Contact (< 640px) */}
          {showNavLinks ? (
            <button
              type="button"
              className="sm:hidden label-mono text-[11px] px-3 py-1.5 rounded-full border border-current/25"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? 'Close' : 'Menu'}
            </button>
          ) : (
            <a
              href={SITE_CONTENT.nav.contactCta.href}
              onClick={(e) => handleSectionLink(e, SITE_CONTENT.nav.contactCta.sectionId)}
              className="sm:hidden label-mono text-[11px] px-3 py-1.5 rounded-full border border-current/25"
            >
              {SITE_CONTENT.nav.contactCta.label}
            </a>
          )}
        </nav>

        {/* Mobile Drawer */}
        {showNavLinks && mobileMenuOpen && (
          <div
            id="mobile-nav-drawer"
            className="sm:hidden border-t border-hairline bg-bg text-ink px-4 py-4"
          >
            <ul className="flex flex-col gap-3 text-base">
              {SITE_CONTENT.nav.links.map((item) => (
                <li key={item.sectionId}>
                  <a
                    href={item.href}
                    onClick={(e) => handleSectionLink(e, item.sectionId)}
                    className="block py-1 hover:text-accent transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li className="pt-2 border-t border-hairline">
                <a
                  href={SITE_CONTENT.nav.contactCta.href}
                  onClick={(e) => handleSectionLink(e, SITE_CONTENT.nav.contactCta.sectionId)}
                  className="inline-block py-1 font-medium text-accent"
                >
                  {SITE_CONTENT.nav.contactCta.label}
                </a>
              </li>
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}
