import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PROJECTS } from '../data/content';

export default function WorkDetailPage({ lenisRef }) {
  const { slug } = useParams();
  const projectIndex = PROJECTS.findIndex((item) => item.slug === slug);
  const project = projectIndex >= 0 ? PROJECTS[projectIndex] : null;
  const nextProject =
    projectIndex >= 0
      ? PROJECTS[(projectIndex + 1) % PROJECTS.length]
      : PROJECTS[0];

  const [zoomedImage, setZoomedImage] = useState(null);
  const closeBtnRef = useRef(null);
  const lastTriggerRef = useRef(null);

  useEffect(() => {
    setZoomedImage(null);
  }, [slug]);

  // Pause smooth scrolling & handle Escape + focus restoration when lightbox is open
  useEffect(() => {
    if (!zoomedImage) {
      lenisRef?.current?.start?.();
      return undefined;
    }

    lenisRef?.current?.stop?.();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const raf = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setZoomedImage(null);
        lastTriggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      lenisRef?.current?.start?.();
    };
  }, [zoomedImage, lenisRef]);

  const openZoom = (image, triggerEl) => {
    lastTriggerRef.current = triggerEl;
    setZoomedImage(image);
  };

  const closeZoom = () => {
    setZoomedImage(null);
    lastTriggerRef.current?.focus();
  };

  if (!project) {
    return (
      <main className="mx-auto flex min-h-[75vh] max-w-4xl flex-col items-start justify-center px-4 pt-24 pb-16 sm:px-6">
        <p className="label-mono text-xs text-muted">404 — Not Found</p>
        <h1 className="font-editorial mt-3 text-4xl text-ink sm:text-5xl">
          Project not found
        </h1>
        <Link
          to="/#work"
          className="label-mono mt-6 inline-block rounded-full bg-chip-bg px-4 py-2 text-xs text-chip-text hover:bg-chip-active-bg hover:text-chip-active-text transition-colors"
        >
          ← Back to Work
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 pt-24 pb-20 sm:px-6 lg:px-10">
      {/* Back pill with smooth fill sweep and continuous left-gliding arrow */}
      <Link
        to="/#work"
        className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full border border-hairline bg-bg-soft px-4 py-2 text-ink transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-x-1 active:scale-[0.98]"
      >
        <span
          aria-hidden="true"
          style={{ backgroundImage: 'var(--theme-chip-hover-gradient)' }}
          className="pointer-events-none absolute inset-0 translate-y-full rounded-full opacity-0 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100"
        />

        <span
          aria-hidden="true"
          className="relative z-10 flex h-4 w-5 items-center overflow-hidden"
        >
          <svg
            viewBox="0 0 20 16"
            fill="none"
            className="h-4 w-5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-5"
          >
            <path
              d="M7.5 3L2.5 8L7.5 13M3 8H17.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <svg
            viewBox="0 0 20 16"
            fill="none"
            className="absolute inset-0 h-4 w-5 shrink-0 translate-x-5 text-chip-active-text transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0"
          >
            <path
              d="M7.5 3L2.5 8L7.5 13M3 8H17.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>

        <span className="label-mono relative z-10 text-xs transition-colors duration-300 group-hover:text-chip-active-text">
          Back
        </span>
      </Link>

      {/* Project Title & Metadata */}
      <header className="mt-6 border-b border-hairline pb-8">
        <p className="label-mono text-xs text-accent">{project.category}</p>
        <h1 className="font-editorial mt-2 text-5xl text-ink sm:text-6xl lg:text-7xl">
          {project.title}
        </h1>

        <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-hairline pt-6 text-sm sm:grid-cols-4">
          <div>
            <dt className="label-mono text-[10px] text-muted">Client</dt>
            <dd className="mt-1.5 text-ink">{project.client}</dd>
          </div>
          <div>
            <dt className="label-mono text-[10px] text-muted">Year</dt>
            <dd className="mt-1.5 text-ink">{project.year}</dd>
          </div>
          <div>
            <dt className="label-mono text-[10px] text-muted">Role</dt>
            <dd className="mt-1.5 text-ink">{project.role}</dd>
          </div>
          <div>
            <dt className="label-mono text-[10px] text-muted">Tools</dt>
            <dd className="mt-1.5 text-ink">{project.tools.join(', ')}</dd>
          </div>
        </dl>
      </header>

      {/* Large Uncropped Cover */}
      <div className="mt-10">
        <button
          type="button"
          onClick={(e) => openZoom(project.cover, e.currentTarget)}
          aria-label={`Zoom ${project.cover.alt}`}
          className="group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl border border-hairline bg-bg-soft p-4 sm:p-8"
        >
          <img
            src={project.cover.src}
            alt={project.cover.alt}
            width={project.cover.width}
            height={project.cover.height}
            decoding="async"
            className="mx-auto aspect-[4/5] max-h-[78vh] w-full max-w-[62vh] rounded-xl object-contain transition-transform duration-500 ease-out group-hover:scale-[1.015]"
          />
          <span className="label-mono pointer-events-none hidden sm:inline-block absolute right-4 bottom-4 rounded-full border border-hairline bg-bg/95 px-3 py-1 text-[10px] text-ink opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            Click to zoom
          </span>
        </button>
      </div>

      {/* Problem, Idea, Final Design */}
      <section
        aria-label="Project overview"
        className="mt-14 grid grid-cols-1 gap-8 border-b border-hairline pb-14 md:grid-cols-3 lg:gap-12"
      >
        <div>
          <h2 className="label-mono text-xs text-accent">Problem</h2>
          <p className="mt-3 text-base leading-relaxed text-ink">
            {project.problem}
          </p>
        </div>
        <div>
          <h2 className="label-mono text-xs text-accent">Idea</h2>
          <p className="mt-3 text-base leading-relaxed text-ink">
            {project.idea}
          </p>
        </div>
        <div>
          <h2 className="label-mono text-xs text-accent">Final design</h2>
          <p className="mt-3 text-base leading-relaxed text-ink">
            {project.finalDesign}
          </p>
        </div>
      </section>

      {/* Full-Width Gallery with Click-to-Zoom */}
      <section aria-label="Project gallery" className="mt-14 space-y-8">
        {project.gallery.map((item, idx) => (
          <figure key={`${item.src}-${idx}`}>
            <button
              type="button"
              onClick={(e) => openZoom(item, e.currentTarget)}
              aria-label={`Zoom ${item.alt}`}
              className="group relative block aspect-[16/10] w-full cursor-zoom-in overflow-hidden rounded-2xl border border-hairline bg-bg-soft"
            >
              <img
                src={item.src}
                alt={item.alt}
                width={item.width}
                height={item.height}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.015]"
              />
              <span className="label-mono pointer-events-none hidden sm:inline-block absolute right-4 bottom-4 rounded-full border border-hairline bg-bg/95 px-3 py-1.5 text-[10px] text-ink opacity-0 shadow-sm transition-opacity duration-200 group-hover:opacity-100">
                Click to zoom
              </span>
            </button>
            <div className="mt-3 flex items-baseline justify-between gap-4">
              {item.caption && (
                <figcaption className="label-mono text-[11px] text-muted">
                  {item.caption}
                </figcaption>
              )}
              <span className="label-mono shrink-0 text-[10px] text-muted sm:hidden">
                Tap image to zoom
              </span>
            </div>
          </figure>
        ))}
      </section>

      {/* Next Project Card */}
      <section
        aria-label="Next project"
        className="mt-20 border-t border-hairline pt-12"
      >
        <p className="label-mono text-xs text-muted">Next project</p>
        <Link
          to={`/work/${nextProject.slug}`}
          className="group mt-5 flex flex-col justify-between gap-6 rounded-2xl border border-hairline bg-bg-soft p-5 transition-transform duration-300 ease-out hover:-translate-y-1 sm:flex-row sm:items-center sm:p-7"
        >
          <div>
            <p className="label-mono text-[11px] text-accent">
              {nextProject.category} · {nextProject.year}
            </p>
            <h2 className="font-editorial mt-2 text-4xl text-ink sm:text-5xl group-hover:text-accent transition-colors">
              {nextProject.title}
            </h2>
            <span className="label-mono mt-4 inline-flex items-center gap-2 text-xs text-muted group-hover:text-ink transition-colors">
              View case study →
            </span>
          </div>

          <div className="aspect-[4/5] w-full max-w-[180px] shrink-0 overflow-hidden rounded-xl bg-band sm:w-40">
            <img
              src={nextProject.cover.src}
              alt={nextProject.cover.alt}
              width={nextProject.cover.width}
              height={nextProject.cover.height}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          </div>
        </Link>
      </section>

      {/* Lightbox Zoom Modal */}
      {zoomedImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoomedImage.alt}
          onClick={closeZoom}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/85 p-4 backdrop-blur-sm sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-full max-w-6xl flex-col items-center"
          >
            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeZoom}
              aria-label="Close zoomed image"
              className="label-mono mb-3 cursor-pointer self-end rounded-full bg-bg px-4 py-1.5 text-[11px] text-ink shadow-sm hover:bg-chip-bg transition-colors"
            >
              Close ×
            </button>

            <img
              src={zoomedImage.src}
              alt={zoomedImage.alt}
              width={zoomedImage.width}
              height={zoomedImage.height}
              className="h-auto max-h-[82vh] w-auto max-w-full rounded-2xl bg-bg-soft object-contain"
            />

            {zoomedImage.caption && (
              <p className="label-mono mt-3 text-center text-[11px] text-bg/85">
                {zoomedImage.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
