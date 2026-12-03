"use client";

import { useEffect, useRef, useState } from "react";

// The repeated items provide a runway for scrolling across the end of the list.
function measureRail(element: HTMLUListElement, count: number) {
  const first = element.children[0].getBoundingClientRect().left;
  return {
    step: element.children[1].getBoundingClientRect().left - first,
    cycle: element.children[count].getBoundingClientRect().left - first,
  };
}

type Playback = { interval: number } | { pixelsPerSecond: number };

export function useAutoRail(count: number, playback: Playback) {
  const rail = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [hidden, setHidden] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const interval = "interval" in playback ? playback.interval : 0;
  const speed = "pixelsPerSecond" in playback ? playback.pixelsPerSecond : 0;
  const running = !paused && !reduced && !hidden && !hovered && !focused;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReduced(media.matches);
    const updateVisibility = () => setHidden(document.hidden);

    updateMotion();
    updateVisibility();
    media.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      media.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  useEffect(() => {
    const element = rail.current;
    if (!element || !interval) return;

    let settle: number;
    const onScroll = () => {
      const { step, cycle } = measureRail(element, count);
      if (!step) return;
      setActive(Math.round(element.scrollLeft / step) % count);
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        // The copy and the real list are in the same visual position at this point.
        if (element.scrollLeft >= cycle - 1) {
          element.scrollTo({ left: element.scrollLeft - cycle, behavior: "instant" });
        }
      }, 120);
    };
    const resize = new ResizeObserver(onScroll);
    resize.observe(element);
    element.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(settle);
      resize.disconnect();
      element.removeEventListener("scroll", onScroll);
    };
  }, [count, interval]);

  useEffect(() => {
    const element = rail.current;
    if (!element || !running) return;

    if (interval) {
      const timer = window.setInterval(() => moveRail(element, count, 1, false), interval);
      return () => window.clearInterval(timer);
    }

    let { cycle } = measureRail(element, count);
    let offset = element.scrollLeft;
    let previous: number | undefined;
    let frame: number;
    const resize = new ResizeObserver(() => {
      cycle = measureRail(element, count).cycle;
      offset = element.scrollLeft;
    });
    resize.observe(element);
    const advance = (now: number) => {
      if (previous !== undefined && cycle > 0) {
        offset = (offset + speed * Math.min(now - previous, 50) / 1000) % cycle;
        element.scrollTo({ left: offset, behavior: "instant" });
      }
      previous = now;
      frame = window.requestAnimationFrame(advance);
    };
    frame = window.requestAnimationFrame(advance);
    return () => {
      resize.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [count, interval, running, speed]);

  function navigate(direction: -1 | 1) {
    const element = rail.current;
    if (!element) return;
    setPaused(true);
    moveRail(element, count, direction, reduced);
  }

  return { rail, active, paused, running, navigate, setPaused, setHovered, setFocused };
}

function moveRail(element: HTMLUListElement, count: number, direction: -1 | 1, reduced: boolean) {
  const { step, cycle } = measureRail(element, count);
  if (!step) return;

  const position = Math.round(element.scrollLeft / step);
  const index = position % count;
  if (direction === -1 && index === 0 && position === 0) {
    element.scrollTo({ left: cycle, behavior: "instant" });
  } else if (position > index && (index > 0 || direction === 1)) {
    element.scrollTo({ left: index * step, behavior: "instant" });
  }

  const anchor = direction === -1 && index === 0 ? count : index;
  element.scrollTo({
    left: (anchor + direction) * step,
    behavior: reduced ? "instant" : "smooth",
  });
}
