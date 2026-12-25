function sections(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>("main > section")];
}

function currentIndex(list: HTMLElement[]): number {
  const line = window.innerHeight / 3;
  return Math.max(0, list.findLastIndex((section) => section.getBoundingClientRect().top <= line));
}

// A section taller than the window scrolls normally until its end is on screen.
function hasMoreToShow(section: HTMLElement, down: boolean): boolean {
  const { top, bottom, height } = section.getBoundingClientRect();
  if (height <= window.innerHeight + 1) return false;
  return down ? bottom > window.innerHeight + 1 : top < -1;
}

export function startPageSnap(): () => void {
  function onWheel(event: WheelEvent) {
    if (event.ctrlKey) return;
    if ((event.target as Element).closest("[data-prevent-page-scroll]")) return;

    const list = sections();
    const current = currentIndex(list);
    const down = event.deltaY > 0;
    if (hasMoreToShow(list[current], down)) return;

    event.preventDefault();
    const next = Math.max(0, Math.min(list.length - 1, current + (down ? 1 : -1)));
    if (next !== current) list[next].scrollIntoView({ behavior: "smooth", block: down ? "start" : "end" });
  }

  window.addEventListener("wheel", onWheel, { passive: false });
  return () => window.removeEventListener("wheel", onWheel);
}
