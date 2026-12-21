const projectFilters = document.querySelectorAll('[data-project-filter]');
const projectCards = document.querySelectorAll('[data-project-category]');
projectFilters.forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.projectFilter;
  let count = 0;
  projectCards.forEach(card => {
    card.hidden = category !== 'todos' && card.dataset.projectCategory !== category;
    if (!card.hidden) count++;
  });
  projectFilters.forEach(filter => {
    const selected = filter === button;
    filter.classList.toggle('active', selected);
    filter.setAttribute('aria-pressed', String(selected));
  });
  document.getElementById('project-count').textContent = `${count} ${count === 1 ? 'solución' : 'soluciones'}`;
}));
