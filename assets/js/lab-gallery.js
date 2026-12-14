document.querySelectorAll('[data-lab-gallery]').forEach(gallery => {
  const track = gallery.querySelector('.lab-gallery-track');
  const controls = gallery.querySelector('[data-gallery-controls]');
  const slides = [...track.children];
  if (!controls || slides.length < 2) return;
  const buttons = [...controls.querySelectorAll('button')];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const currentIndex = () => Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
  const update = () => {
    const index = currentIndex();
    buttons[0].setAttribute('aria-disabled', String(index === 0));
    buttons[1].setAttribute('aria-disabled', String(index === slides.length - 1));
  };
  const go = index => {
    const next = Math.max(0, Math.min(slides.length - 1, index));
    track.scrollTo({left: next * track.clientWidth, behavior: motion.matches ? 'auto' : 'smooth'});
  };
  buttons.forEach(button => button.addEventListener('click', () => {
    if (button.getAttribute('aria-disabled') !== 'true') go(currentIndex() + Number(button.dataset.step));
  }));
  track.addEventListener('keydown', event => {
    const destinations = {ArrowLeft: currentIndex()-1, ArrowRight: currentIndex()+1, Home: 0, End: slides.length-1};
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    go(destinations[event.key]);
  });
  track.addEventListener('scroll', update, {passive: true});
  new ResizeObserver(update).observe(track);
  controls.hidden = false;
  update();
});
