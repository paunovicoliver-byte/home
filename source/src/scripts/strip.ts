/** Previous/next buttons for sideways strips ([data-strip]); scrolling itself is native. */
export function initStrips() {
  document.querySelectorAll<HTMLElement>('[data-strip]').forEach((list) => {
    const section = list.closest('section') ?? document;
    const prev = section.querySelector<HTMLButtonElement>('[data-strip-prev]');
    const next = section.querySelector<HTMLButtonElement>('[data-strip-next]');
    const step = () => (list.firstElementChild as HTMLElement | null)?.offsetWidth ?? list.clientWidth * 0.8;
    const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    const update = () => {
      if (prev) prev.disabled = list.scrollLeft <= 2;
      if (next) next.disabled = list.scrollLeft + list.clientWidth >= list.scrollWidth - 2;
    };
    prev?.addEventListener('click', () => list.scrollBy({ left: -step(), behavior: smooth }));
    next?.addEventListener('click', () => list.scrollBy({ left: step(), behavior: smooth }));
    list.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    addEventListener('resize', update, { passive: true });
    update();
  });
}
