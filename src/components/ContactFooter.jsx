import { SITE_CONTENT } from '../data/content';

export default function ContactFooter({ lenisRef }) {
  const { contact, footer } = SITE_CONTENT;

  const handleBackToTop = (event) => {
    event.preventDefault();
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (lenisRef?.current && !prefersReduced) {
      lenisRef.current.scrollTo(0);
    } else {
      window.scrollTo({
        top: 0,
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
    }
  };

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="rounded-t-[2.25rem] bg-panel-bg px-4 pt-16 pb-28 text-panel-text sm:rounded-t-[3rem] sm:px-6 sm:pt-24 sm:pb-24 lg:px-10 [&_*]:focus-visible:outline-white"
    >
      <div className="mx-auto max-w-7xl">
        <p className="label-mono text-xs text-panel-muted">Contact</p>

        <h2
          id="contact-heading"
          className="font-editorial mt-4 max-w-3xl text-4xl sm:text-6xl lg:text-7xl"
        >
          <span className="block font-bold">{contact.headlineStart}</span>
          <span className="block font-bold">{contact.headlineItalic}</span>
        </h2>

        {/* Big Email Link + WhatsApp + Socials */}
        <div className="mt-10 flex flex-col items-start gap-8 border-b border-white/15 pb-14 lg:flex-row lg:items-end lg:justify-between">
          <a
            href={`mailto:${contact.email}`}
            className="font-editorial break-all text-2xl underline decoration-white/35 decoration-1 underline-offset-8 transition-opacity hover:opacity-80 sm:break-normal sm:text-4xl lg:text-5xl"
          >
            {contact.email}
          </a>

          <div className="flex flex-wrap items-center gap-6">
            {contact.whatsappUrl && (
              <a
                href={contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="label-mono group relative inline-flex items-center py-1 text-xs text-panel-muted transition-colors hover:text-panel-text"
              >
                <span>{contact.whatsappLabel}</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-panel-text opacity-0 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-hover:opacity-100"
                />
              </a>
            )}

            {contact.socials.map((social) =>
              social.featured ? (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="label-mono inline-flex items-center rounded-full bg-panel-text px-5 py-2.5 text-xs font-medium text-panel-bg transition-transform hover:-translate-y-0.5"
                >
                  {social.label}
                </a>
              ) : (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="label-mono group relative inline-flex items-center py-1 text-xs text-panel-muted transition-colors hover:text-panel-text"
                >
                  <span>{social.label}</span>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-panel-text opacity-0 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-hover:opacity-100"
                  />
                </a>
              )
            )}
          </div>
        </div>

        {/* Footer Bottom Bar */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-6 text-xs text-panel-muted">
          <img
            src="/shakti-logo.png"
            alt={`${footer.wordmark} — where design meets power`}
            width={535}
            height={212}
            loading="lazy"
            decoding="async"
            className="h-20 w-auto select-none object-contain sm:h-24 lg:h-28"
          />
          <span className="label-mono text-[11px]">{footer.copyright}</span>
          <a
            href="#hero"
            onClick={handleBackToTop}
            className="label-mono inline-flex items-center gap-1.5 text-[11px] text-panel-text transition-opacity hover:opacity-75"
          >
            {footer.backToTopLabel} <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
