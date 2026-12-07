(() => {
  const nav = document.querySelector('.bollo-section-nav');
  if (!nav) return;

  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  let activeLink;
  let pending = false;

  function updateNavigation() {
    pending = false;
    const marker = nav.clientWidth === nav.scrollWidth && innerWidth > 760
      ? 110
      : nav.getBoundingClientRect().bottom + 40;
    let index = 0;
    for (const [offset, section] of sections.entries()) {
      if (section.getBoundingClientRect().top <= marker) index = offset;
    }

    const nextLink = links[index];
    if (nextLink === activeLink) return;
    activeLink?.removeAttribute('aria-current');
    nextLink.setAttribute('aria-current', 'location');
    activeLink = nextLink;

    if (nav.scrollWidth > nav.clientWidth) {
      const bounds = nav.getBoundingClientRect();
      const linkBounds = nextLink.getBoundingClientRect();
      if (linkBounds.left < bounds.left || linkBounds.right > bounds.right) {
        nav.scrollLeft += linkBounds.left - bounds.left - 20;
      }
    }
  }

  function scheduleNavigation() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(updateNavigation);
  }

  addEventListener('scroll', scheduleNavigation, { passive: true });
  addEventListener('resize', scheduleNavigation);
  updateNavigation();

  if (!('IntersectionObserver' in window)) return;

  const videos = [...document.querySelectorAll('.bollo-story video')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  const autoPlaying = new Set();

  function updateVideo(video) {
    if (document.hidden || !visible.has(video)) {
      autoPlaying.delete(video);
      video.pause();
      return;
    }
    if (motion.matches || !video.paused) return;

    autoPlaying.add(video);
    video.play().then(() => {
      if (document.hidden || !visible.has(video)) video.pause();
    }).catch(() => autoPlaying.delete(video));
  }

  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting, intersectionRatio} of entries) {
      if (isIntersecting && intersectionRatio >= 0.25) visible.add(target);
      else visible.delete(target);
      updateVideo(target);
    }
  }, {threshold: 0.25});

  for (const video of videos) {
    video.addEventListener('pause', () => autoPlaying.delete(video));
    observer.observe(video);
  }

  document.addEventListener('visibilitychange', () => videos.forEach(updateVideo));
  motion.addEventListener('change', () => {
    if (motion.matches) for (const video of autoPlaying) video.pause();
    else videos.forEach(updateVideo);
  });
  addEventListener('pagehide', () => videos.forEach(video => video.pause()));
})();
