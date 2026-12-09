"use client";

import { useEffect, useRef, useState, type FocusEvent } from "react";
import { HiOutlineArrowLeft, HiOutlineArrowRight } from "react-icons/hi";
import WorkCard, { type WorkItem } from "./WorkCard";

const arrowButton =
  "grid size-10 place-items-center rounded-md border border-[var(--line)] text-[var(--text-2)] transition-colors hover:border-[var(--accent-ring)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] disabled:pointer-events-none disabled:opacity-40";

// The work cards in a horizontal track. Native scrolling with snap points
// does the swiping (touch, trackpad, and tabbing to a card's link all move
// it); the arrows only call scrollTo. Each slide is a little narrower than
// the track so the next card peeks in, which is the main hint that there
// is more to see.
export default function WorkSlider({ items }: { items: WorkItem[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const count = items.length;

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;

    // The active slide is the one whose left edge is nearest the scroll
    // position. The last slide can never reach the left edge (it is
    // narrower than the track), so the far end of the scroll counts as it.
    const update = () => {
      frame = 0;
      const slides = Array.from(track.children) as HTMLElement[];
      if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 2) {
        setActive(slides.length - 1);
        return;
      }
      const origin = slides[0]?.offsetLeft ?? 0;
      let nearest = 0;
      slides.forEach((slide, i) => {
        const gap = Math.abs(slide.offsetLeft - origin - track.scrollLeft);
        const best = Math.abs(slides[nearest].offsetLeft - origin - track.scrollLeft);
        if (gap < best) nearest = i;
      });
      setActive(nearest);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const goTo = (index: number) => {
    const track = trackRef.current;
    const slides = track ? (Array.from(track.children) as HTMLElement[]) : [];
    const target = slides[index];
    if (!track || !target) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: target.offsetLeft - slides[0].offsetLeft, behavior: reduceMotion ? "auto" : "smooth" });
  };

  // Tabbing to a button in the peeking card would leave it half hidden under
  // the fade (the browser counts it as already in view), so focus moves the
  // track to that card.
  const onFocus = (e: FocusEvent<HTMLDivElement>) => {
    const slides = Array.from(e.currentTarget.children);
    const index = slides.findIndex((slide) => slide.contains(e.target));
    if (index >= 0 && index !== active) goTo(index);
  };

  // Fade the track's edge only on a side with more to scroll, so the peeking
  // card trails off instead of ending in a hard cut, and the card in view is
  // never faded.
  const fade = (more: boolean) => (more ? "transparent" : "#000");
  const mask = `linear-gradient(to right, ${fade(active > 0)} 0, #000 48px, #000 calc(100% - 48px), ${fade(active < count - 1)} 100%)`;

  return (
    <div role="region" aria-roledescription="carousel" aria-labelledby="work-heading">
      <header className="fade-in-block [animation-delay:1000ms] mb-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <h2
          id="work-heading"
          className="text-balance font-display text-[clamp(1.4rem,2.6vw,1.8rem)] font-normal text-[var(--text)]"
        >
          Recent work
        </h2>

        {count > 1 && (
          <div className="flex items-center gap-2.5">
            <p aria-live="polite" className="mr-1.5 font-mono text-[12px] tabular-nums text-[var(--text-3)]">
              {active + 1} of {count}
            </p>
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              disabled={active === 0}
              aria-label="Previous project"
              className={arrowButton}
            >
              <HiOutlineArrowLeft aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              disabled={active === count - 1}
              aria-label="Next project"
              className={arrowButton}
            >
              <HiOutlineArrowRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        )}
      </header>

      {/* The track's padding, offset by an equal negative margin, leaves room
          for the cards' focus ring and border light, which overflow:auto
          would otherwise clip. */}
      <div
        ref={trackRef}
        onFocus={onFocus}
        style={count > 1 ? { maskImage: mask, WebkitMaskImage: mask } : undefined}
        className="no-scrollbar -m-2 flex snap-x snap-mandatory scroll-px-2 gap-5 overflow-x-auto overscroll-x-contain p-2 sm:gap-6"
      >
        {items.map((item, index) => (
          <div
            key={item.title}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${count}: ${item.title}`}
            className={`grid shrink-0 snap-start ${count > 1 ? "w-[88%]" : "w-full"}`}
          >
            <WorkCard item={item} index={index} />
          </div>
        ))}
      </div>
    </div>
  );
}
