(() => {
  const categories = {
    'shade-structures': ['architecture', 'computation'],
    'ai-personal-research': ['ai'],
    'urban-analysis': ['architecture', 'computation'],
    'tusa-bamboo-roof': ['architecture', 'computation'],
    'rec-residence': ['architecture'],
    're-existence': ['architecture', 'computation'],
    'roof-uv': ['architecture'],
    'tfstairs': ['computation'],
    'surface-restaurant': ['architecture', 'computation'],
    'tt-house': ['architecture'],
    'parametric-ramp': ['computation'],
    'd-house': ['architecture'],
    'tree-of-liberty': ['architecture'],
    'desk': ['architecture'],
    'ensamble': ['architecture'],
    'parametric-nest': ['computation'],
  };
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const items = [...document.querySelectorAll('.work-item')];
  const gallery = document.querySelector('.gallery-wrap');
  const galleryGrid = document.querySelector('.gallery');
  const message = document.querySelector('.archive-message');
  const topicMenu = document.querySelector('.work-filter-menu');
  const summary = topicMenu.querySelector('summary');

  buttons.forEach((button) => {
    button.setAttribute('aria-label', button.textContent.trim());
  });
  const priority = [
    'list-project/robotic-bottle-drawing.html',
    'list-project/bottle-pattern-studio.html',
    'list-project/muscle-memory.html',
    'list-project/shade-structures.html',
    'list-project/ai-personal-research.html',
    'list-project/urban-analysis.html',
    'list-project/scripting-a3.html',
    'list-project/robotic-nested-vessels.html',
    'list-project/coding-air-draw.html',
    'list-project/hybrid-bodies.html',
    'list-project/scripting-midterm.html',
    'list-project/scripting-a1.html',
    'list-project/scripting-a22.html',
    'list-project/scripting-a4.html',
    'list-project/scripting-a5.html',
    'list-project/coding-thesis-orbit.html',
    'list-project/coding-vanishing-point.html',
    'list-project/tusa-bamboo-roof.html', 'list-project/rec-residence.html', 'list-project/re-existence.html',
    'list-project/roof-uv.html', 'list-project/tfstairs.html', 'list-project/surface-restaurant.html',
    'list-project/tt-house.html',
    'list-project/parametric-ramp.html', 'list-project/d-house.html',
    'list-project/tree-of-liberty.html', 'list-project/desk.html', 'list-project/ensamble.html',
    'list-project/parametric-nest.html',
  ];
  const order = new Map(priority.map((href, index) => [href, index]));
  items.sort((a, b) => {
    const aHref = a.querySelector('a').getAttribute('href');
    const bHref = b.querySelector('a').getAttribute('href');
    return (order.get(aHref) ?? 999) - (order.get(bHref) ?? 999);
  });
  document.querySelectorAll('.gallery-page').forEach(page => page.remove());
  const archivedPaths = new Set([
    'list-project/d-house.html',
    'list-project/roof-uv.html',
    'list-project/desk.html',
    'list-project/tt-house.html',
    'list-project/scripting-a22.html',
    'list-project/scripting-a4.html',
    'list-project/ensamble.html',
    'list-project/parametric-ramp.html',
    'list-project/tree-of-liberty.html',
  ]);
  const archive = document.createElement('details');
  archive.className = 'archived-projects';
  const archiveHeading = document.createElement('summary');
  archiveHeading.textContent = 'Archive';
  const archiveGrid = document.createElement('div');
  archiveGrid.className = 'gallery';
  archiveGrid.setAttribute('role', 'list');
  archiveGrid.setAttribute('aria-label', 'Archived projects');
  archive.append(archiveHeading, archiveGrid);
  gallery.after(archive);
  let activeNumber = 0;
  let archivedNumber = 0;
  items.forEach((item, index) => {
    const isArchived = archivedPaths.has(item.querySelector('a').getAttribute('href'));
    item.dataset.archived = String(isArchived);
    const number = isArchived ? ++archivedNumber : ++activeNumber;
    const caption = item.querySelector('figcaption');
    const title = caption.textContent.replace(/^\[\d+\]\s*/, '');
    item.dataset.projectTitle = title;
    item.dataset.globalNumber = String(number);
    caption.textContent = `[${String(number).padStart(2, '0')}] ${title}`;
    (isArchived ? archiveGrid : galleryGrid).appendChild(item);
  });
  document.querySelectorAll('.thumb img').forEach(image => { image.loading = 'lazy'; });
  buttons.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    archive.hidden = filter !== 'all';
    buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    let count = 0;
    items.forEach(item => {
      if (item.dataset.archived === 'true') return;
      item.classList.remove('filter-enter');
      const id = item.querySelector('a').getAttribute('href').match(/([^/]+)\.html$/)?.[1];
      const tags = item.dataset.categories?.split(' ') || categories[id] || [];
      item.hidden = filter !== 'all' && !tags.includes(filter);
      if (!item.hidden) {
        item.style.setProperty('--filter-index', count);
        void item.offsetWidth;
        item.classList.add('filter-enter');
        count += 1;
        const number = filter === 'all' ? Number(item.dataset.globalNumber) : count;
        item.querySelector('figcaption').textContent = `[${String(number).padStart(2, '0')}] ${item.dataset.projectTitle}`;
      }
    });
    gallery.hidden = count === 0;
    message.hidden = count !== 0;
    message.textContent = count ? '' : 'Projects will be added here soon.';
  }));
  buttons.find(button => button.dataset.filter === 'all').click();
  topicMenu.addEventListener('keydown', event => {
    if (event.key === 'Escape') { topicMenu.open = false; summary.focus(); }
  });
})();
