document.addEventListener('DOMContentLoaded', () => {
  const projects = {
    'coding-air-draw.html': {
      label: 'FINAL PROJECT', course: 'Effective Coding with AI, Pt. 2 · 15-114',
      tools: 'Three.js, MediaPipe, JavaScript, WebGL'
    },
    'coding-crossy-road.html': {
      label: 'COURSE PROJECT', course: 'Coding with AI · 15-113',
      tools: 'JavaScript, HTML Canvas'
    },
    'coding-orchestra-panic.html': {
      label: 'COURSE PROJECT', course: 'Effective Coding with AI, Pt. 2 · 15-114',
      tools: 'JavaScript, MediaPipe, Web Audio API'
    },
    'coding-robot-draw.html': {
      label: 'COURSE PROJECT', course: 'Effective Coding with AI, Pt. 2 · 15-114',
      tools: 'Grasshopper, GhPython, RAPID, RobotStudio, ABB IRB 120'
    },
    'coding-rolling-sky.html': {
      label: 'COURSE PROJECT', course: 'Effective Coding with AI, Pt. 2 · 15-114',
      tools: 'JavaScript, HTML Canvas, Local Storage'
    },
    'coding-spotify.html': {
      label: 'COURSE PROJECT', course: 'Coding with AI · 15-113',
      tools: 'Python, Pygame, Spotify Web API'
    },
    'coding-thesis-orbit.html': {
      label: 'COURSE PROJECT', course: 'Effective Coding with AI, Pt. 2 · 15-114',
      tools: 'Three.js, Semantic Search, KiltHub Data'
    },
    'coding-vanishing-point.html': {
      label: 'COURSE PROJECT', course: 'Effective Coding with AI, Pt. 2 · 15-114',
      tools: 'React Native, Expo, Camera API'
    }
  };

  const name = location.pathname.split('/').pop();
  const data = projects[name];
  const article = document.querySelector('.coding-copy');
  if (!data || !article || article.querySelector('.coding-project-info')) return;

  const meta = article.querySelector('.coding-meta');
  const title = article.querySelector('h1');
  const paragraphs = [...article.querySelectorAll(':scope > p:not(.coding-meta)')];
  const headings = [...article.querySelectorAll(':scope > h2')];

  if (meta) meta.textContent = data.label;

  const info = document.createElement('div');
  info.className = 'coding-project-info';
  info.innerHTML = `<p><strong>Course//</strong> ${data.course}</p><p><strong>Semester//</strong> Fall 2026</p><p><strong>Team//</strong> Diego Serna</p><p><strong>Tools//</strong> ${data.tools}</p>`;

  const label = document.createElement('p');
  label.className = 'coding-description-label';
  label.textContent = 'PROJECT DESCRIPTION';

  const description = document.createElement('div');
  description.className = 'coding-description';
  paragraphs.forEach((paragraph) => description.appendChild(paragraph));
  headings.forEach((heading) => heading.remove());

  title.after(info, label, description);
});
