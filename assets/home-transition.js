/* Home → Work or Information: the name drifts from the centre to the corner,
   then the page opens with the name already in place and its content fading in. */
(() => {
  const DURATION = 750;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const entry = document.querySelector('.home-entry');

  // Work or Information: soft arrival, only when coming from the animation.
  if (!entry) {
    let arriving = false;
    try {
      arriving = sessionStorage.getItem('from-home') === '1';
      sessionStorage.removeItem('from-home');
    } catch (e) {}
    const main = document.querySelector('main');
    if (arriving && !calm && main) {
      main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
    }
    return;
  }

  const title = entry.querySelector('h1');
  const corner = document.querySelector('.home-corner-name');
  let running = [];

  const links = [entry, ...document.querySelectorAll('.top-bar .right a')];
  const animated = !calm && !!title.animate;

  const travelTo = href => {
    if (running.length) return;

    const from = title.getBoundingClientRect();
    const to = corner.getBoundingClientRect();
    const dx = to.left - from.left;
    const dy = (to.top + to.height / 2) - (from.top + from.height / 2);
    const scale = to.width / from.width;
    const timing = { duration: DURATION, easing: 'cubic-bezier(.45,.05,.2,1)', fill: 'forwards' };
    const fade = { duration: DURATION * .35, delay: DURATION * .45, easing: 'linear', fill: 'both' };

    title.style.transformOrigin = corner.style.transformOrigin = 'left center';
    const travel = title.animate([
      { transform: 'none' },
      { transform: `translate(${dx}px, ${dy}px) scale(${scale})` }
    ], timing);
    running = [
      travel,
      title.animate([{ opacity: 1 }, { opacity: 0 }], fade),
      corner.animate([
        { transform: `translate(${-dx}px, ${-dy}px) scale(${1 / scale})` },
        { transform: 'none' }
      ], timing),
      corner.animate([{ opacity: 0 }, { opacity: 1 }], fade)
    ];
    travel.onfinish = () => {
      try { sessionStorage.setItem('from-home', '1'); } catch (e) {}
      location.href = href;
    };
  };
  links.forEach(link => link.addEventListener('click', event => {
    if (!animated || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    travelTo(link.href);
  }));

  // Scrolling down (wheel, trackpad, swipe or keys) also opens Work.
  const openWork = () => {
    if (animated) travelTo(entry.href);
    else location.href = entry.href;
  };
  let scrolled = 0;
  let lastWheel = 0;
  addEventListener('wheel', event => {
    if (event.ctrlKey) return; // zoom gesture
    if (event.timeStamp - lastWheel > 250 || event.deltaY < 0) scrolled = 0;
    lastWheel = event.timeStamp;
    // Firefox may report lines instead of pixels.
    scrolled += Math.max(0, event.deltaY) * (event.deltaMode ? 30 : 1);
    if (scrolled > 20) openWork();
  }, { passive: true });

  let touchY = null;
  addEventListener('touchstart', event => {
    touchY = event.touches.length === 1 ? event.touches[0].clientY : null;
  }, { passive: true });
  addEventListener('touchmove', event => {
    if (touchY === null || event.touches.length !== 1) return;
    if (touchY - event.touches[0].clientY > 40) {
      touchY = null;
      openWork();
    }
  }, { passive: true });

  addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'PageDown') openWork();
  });

  // Returning with the browser's back button: put the name back in the centre.
  addEventListener('pageshow', event => {
    if (!event.persisted) return;
    running.forEach(animation => animation.cancel());
    running = [];
    scrolled = 0;
  });
})();
