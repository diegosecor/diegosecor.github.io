document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('.lightbox')) return;

  const overlay = document.createElement('div');
  overlay.className = 'project-lightbox';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = '<button class="project-lightbox-close" type="button" aria-label="Close image">&times;</button><img alt="Enlarged project image">';
  document.body.appendChild(overlay);

  const enlarged = overlay.querySelector('img');
  const closeButton = overlay.querySelector('button');

  const close = () => {
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
  };

  const open = (image) => {
    enlarged.src = image.currentSrc || image.src;
    enlarged.alt = image.alt || 'Enlarged project image';
    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    closeButton.focus();
  };

  document.querySelectorAll('figure img, .coding-media > img, .project-media > img, .images-sidebar img').forEach((image) => {
    const link = image.closest('a');
    image.classList.add('project-zoom-trigger');
    image.tabIndex = 0;

    if (link) {
      link.removeAttribute('target');
      link.addEventListener('click', (event) => {
        event.preventDefault();
        open(image);
      });
    } else {
      image.addEventListener('click', () => open(image));
    }

    image.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open(image);
      }
    });
  });

  overlay.addEventListener('click', (event) => {
    if (event.target === overlay || event.target === closeButton) close();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && overlay.classList.contains('active')) close();
  });
});
