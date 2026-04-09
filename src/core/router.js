import { UI } from './ui.js';

export const Router = {
  current: 'tasks',
  modules: {},
  titles: {
    tasks: 'Задачи',
    notes: 'Заметки',
    habits: 'Привычки',
    tracker: 'Трекер',
    profile: 'Профиль'
  },

  init() {
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => this.go(btn.dataset.view));
    });
  },

  register(name, module) {
    this.modules[name] = module;
  },

  go(view) {
    if (view === this.current) return;
    
    const prev = document.getElementById('view-' + this.current);
    const next = document.getElementById('view-' + view);
    
    prev.classList.add('exit');
    setTimeout(() => prev.classList.remove('active', 'exit'), 280);
    
    next.classList.add('active');
    this.current = view;
    
    document.getElementById('header-title').textContent = this.titles[view];
    document.querySelectorAll('.nav-item').forEach(el => 
      el.classList.toggle('active', el.dataset.view === view)
    );
    
    const fab = document.getElementById('fab');
    fab.style.display = ['tasks', 'notes', 'habits'].includes(view) ? 'flex' : 'none';
    
    this.modules[view]?.render();
  }
};