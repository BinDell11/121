// ==========================================
// DB - база данных
// ==========================================
// ==========================================
// Register Service Worker для PWA
// ==========================================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registered:', registration.scope);
      })
      .catch(error => {
        console.log('SW registration failed:', error);
      });
  });
}
const DB = {
    KEY: 'smart_dashboard_v3',
    
    defaultHabits: [
      { id: 'h1', name: 'Вода', icon: '💧', target: 8, current: 0, unit: 'стак.', type: 'counter', streak: 0, history: [], color: '#5ac8fa', points: 10, reminder: '' },
      { id: 'h2', name: 'Шаги', icon: '🚶', target: 10000, current: 0, unit: 'шагов', type: 'counter', streak: 0, history: [], color: '#34c759', points: 15, reminder: '' },
      { id: 'h3', name: 'Чтение', icon: '📚', target: 30, current: 0, unit: 'мин', type: 'counter', streak: 0, history: [], color: '#ff9f0a', points: 10, reminder: '21:00' },
      { id: 'h4', name: 'Тренажёрка', icon: '🏋️', target: 1, current: 0, unit: '', type: 'bool', streak: 0, history: [], color: '#ff453a', points: 20, reminder: '' },
      { id: 'h5', name: 'Сон', icon: '😴', target: 8, current: 0, unit: 'часов', type: 'counter', streak: 0, history: [], color: '#bf5af2', points: 10, reminder: '22:30' },
      { id: 'h6', name: 'Питание', icon: '🥗', target: 1, current: 0, unit: '', type: 'bool', streak: 0, history: [], color: '#34c759', points: 10, reminder: '' },
      { id: 'h7', name: 'Медитация', icon: '🧘', target: 10, current: 0, unit: 'мин', type: 'counter', streak: 0, history: [], color: '#0a84ff', points: 10, reminder: '07:00' },
      { id: 'h8', name: 'Витамины', icon: '💊', target: 1, current: 0, unit: '', type: 'bool', streak: 0, history: [], color: '#ff9f0a', points: 5, reminder: '09:00' },
    ],
  
    defaults: {
      user: { id: 'u1', name: 'Пользователь', avatar: '😎', avatarImg: null, level: 1, xp: 0, age: 25, theme: 'dark', notifications: true, sound: true, createdAt: Date.now() },
      tasks: [],
      notes: [],
      habits: [],
      messages: [],
      settings: { notifications: true, sound: true },
      lastReset: ''
    },
  
    init() {
      this.defaults.habits = JSON.parse(JSON.stringify(this.defaultHabits));
      this.load();
      this.checkReset();
      this.seedData();
    },
  
    load() {
      try {
        const saved = localStorage.getItem(this.KEY);
        if (!saved) {
          this.state = JSON.parse(JSON.stringify(this.defaults));
          return;
        }
        this.state = JSON.parse(saved);
        if (!this.state.habits) this.state.habits = JSON.parse(JSON.stringify(this.defaultHabits));
        if (!this.state.lastReset) this.state.lastReset = this.today();
        if (!this.state.messages) this.state.messages = [];
        if (!this.state.user.createdAt) this.state.user.createdAt = Date.now();
        if (this.state.user.age === undefined) this.state.user.age = 25;
        this.state.habits.forEach(h => { if (h.reminder === undefined) h.reminder = ''; });
      } catch {
        this.state = JSON.parse(JSON.stringify(this.defaults));
      }
    },
  
    save() {
      try {
        localStorage.setItem(this.KEY, JSON.stringify(this.state));
      } catch (e) {
        console.warn('Storage full', e);
      }
    },
  
    today() {
      return new Date().toISOString().slice(0, 10);
    },
  
    uid() {
      return Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    },
  
    checkReset() {
      const today = this.today();
      if (this.state.lastReset !== today) {
        this.state.habits.forEach(h => {
          const wasDone = h.current >= h.target;
          if (wasDone) {
            h.streak = (h.streak || 0) + 1;
            h.history.push(this.state.lastReset);
          } else {
            h.streak = 0;
          }
          if (h.history.length > 60) h.history = h.history.slice(-60);
          h.current = 0;
        });
        this.state.lastReset = today;
        this.save();
      }
    },
  
    seedData() {
      if (!this.state.tasks.length) {
        this.add('tasks', { title: 'Сделать презентацию', desc: 'Слайды для встречи', category: 'Работа', deadline: '2026-04-10', priority: 'high', done: false, points: 20, remind: true, remindTime: '2026-04-10T09:00' });
        this.add('tasks', { title: 'Купить продукты', desc: 'Молоко, хлеб, яйца', category: 'Личное', deadline: '2026-04-08', priority: 'med', done: false, points: 10, remind: false, remindTime: '' });
        this.add('tasks', { title: 'Утренняя пробежка', desc: '5 км в парке', category: 'Здоровье', deadline: '2026-04-09', priority: 'low', done: true, points: 15, remind: false, remindTime: '' });
      }
      if (!this.state.notes.length) {
        this.add('notes', { title: 'Идеи проекта', text: 'PWA-трекер продуктивности с геймификацией', tags: ['идеи', 'работа'], color: '#0a84ff', points: 5 });
        this.add('notes', { title: 'Список книг', text: 'Atomic Habits, Deep Work, Pragmatic Programmer', tags: ['книги'], color: '#bf5af2', points: 5 });
        this.add('notes', { title: 'Рецепт смузи', text: 'Банан, шпинат, миндальное молоко, протеин.', tags: ['здоровье'], color: '#34c759', points: 5 });
      }
      if (!this.state.messages.length) {
        this.state.messages.push({ id: 'm0', type: 'achievement', text: '🎉 Добро пожаловать в Smart Dashboard!', read: false, timestamp: Date.now() - 3600000 });
        this.state.messages.push({ id: 'm1', type: 'streak', text: '🔥 Начни выполнять привычки чтобы набрать стрик!', read: false, timestamp: Date.now() - 7200000 });
        this.save();
      }
    },
  
    get(type) {
      return type ? this.state[type] : this.state;
    },
  
    set(type, value) {
      this.state[type] = value;
      this.save();
    },
  
    add(type, item) {
      item.id = item.id || this.uid();
      item.created = item.created || Date.now();
      this.state[type].unshift(item);
      this.save();
      return item;
    },
  
    delete(type, id) {
      this.state[type] = this.state[type].filter(x => x.id !== id);
      this.save();
    },
  
    update(type, id, patch) {
      const idx = this.state[type].findIndex(x => x.id === id);
      if (idx !== -1) {
        Object.assign(this.state[type][idx], patch);
        this.save();
      }
    },
  
    addXP(points) {
      const prevLevel = this.state.user.level;
      this.state.user.xp += points;
      while (this.state.user.xp >= this.state.user.level * 100) {
        this.state.user.xp -= this.state.user.level * 100;
        this.state.user.level++;
      }
      this.save();
      if (this.state.user.level > prevLevel) {
        this.addMessage('level', `🎉 Новый уровень ${this.state.user.level}! Продолжай в том же духе!`);
        return { leveledUp: true, level: this.state.user.level };
      }
      return { leveledUp: false };
    },
  
    addMessage(type, text) {
      this.state.messages.unshift({ id: this.uid(), type, text, read: false, timestamp: Date.now() });
      if (this.state.messages.length > 50) this.state.messages = this.state.messages.slice(0, 50);
      this.save();
    },
  
    markAllRead() {
      this.state.messages.forEach(m => m.read = true);
      this.save();
    },
  
    clearMessages() {
      this.state.messages = [];
      this.save();
    }
  };
  
  // ==========================================
  // Utils - утилиты
  // ==========================================
  const Utils = {
    fmtDate(d) {
      if (!d) return '';
      return new Date(d).toLocaleDateString('ru', { day: 'numeric', month: 'short' });
    },
  
    fmtTime(ts) {
      const d = new Date(ts);
      return d.toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' });
    },
  
    fmtAgo(ts) {
      const m = Math.floor((Date.now() - ts) / 60000);
      if (m < 1) return 'только что';
      if (m < 60) return `${m} мин назад`;
      const h = Math.floor(m / 60);
      if (h < 24) return `${h} ч назад`;
      return `${Math.floor(h / 24)} дн назад`;
    },
  
    debounce(fn, ms) {
      let timeout;
      return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => fn(...args), ms);
      };
    }
  };
  
  const NOTE_COLORS = ['#0a84ff', '#34c759', '#ff9f0a', '#ff453a', '#bf5af2', '#ff2d55', '#5ac8fa', '#ff6b35'];
  const HABIT_ICONS = ['💧', '🚶', '📚', '🏋️', '😴', '🥗', '🧘', '💊', '🎯', '🏃', '🚴', '🧹', '💻', '🎵', '🌿', '🛁'];
  const PROFILE_EMOJIS = ['😎', '🚀', '🦊', '🐺', '🦁', '👾', '🎯', '⚡', '🌙', '🔥', '🎮', '🧙', '🦸', '🐉', '🌈', '💎'];
  const MSG_COLORS = { level: '#ff9f0a', streak: '#ff453a', notif: '#0a84ff', achievement: '#bf5af2', default: '#34c759' };
  const MSG_ICONS = { level: '🎉', streak: '🔥', notif: '⏰', achievement: '🏆' };
  
  // ==========================================
  // UI - интерфейс
  // ==========================================
  const UI = {
    init() {
      this.bindGlobalEvents();
    },
  
    bindGlobalEvents() {
      document.getElementById('modal-overlay').addEventListener('click', (e) => {
        if (e.target === document.getElementById('modal-overlay')) this.closeModal();
      });
  
      document.getElementById('fab').addEventListener('click', () => {
        const event = new CustomEvent('fab-click', { detail: { view: Router.current } });
        document.dispatchEvent(event);
      });
    },
  
    openModal(html) {
      const content = document.getElementById('modal-content');
      content.innerHTML = '<div class="modal-handle"></div>' + html;
      document.getElementById('modal-overlay').classList.add('open');
    },
  
    closeModal() {
      document.getElementById('modal-overlay').classList.remove('open');
    },
  
    showToast(message, points = null) {
      const toast = document.getElementById('toast');
      toast.textContent = message + (points ? ` +${points} XP` : '');
      toast.classList.add('show');
      clearTimeout(toast._t);
      toast._t = setTimeout(() => toast.classList.remove('show'), 2400);
    },
  
    updateBadge(count) {
      const badge = document.getElementById('notif-badge');
      badge.classList.toggle('show', count > 0);
    }
  };
  
  // ==========================================
  // Theme - тема
  // ==========================================
  const Theme = {
    init() {
      const theme = DB.get('user').theme || 'dark';
      this.apply(theme);
      document.getElementById('theme-btn').addEventListener('click', () => this.toggle());
    },
  
    toggle() {
      const user = DB.get('user');
      user.theme = user.theme === 'dark' ? 'light' : 'dark';
      DB.set('user', user);
      this.apply(user.theme);
    },
  
    apply(theme) {
      document.getElementById('phone').classList.toggle('light', theme === 'light');
      document.getElementById('theme-btn').textContent = theme === 'dark' ? '🌙' : '☀️';
    }
  };
  
  // ==========================================
  // Notifications - уведомления
  // ==========================================
  const Notifications = {
    permission: 'default',
  
    async init() {
      if (!('Notification' in window)) return;
      this.permission = Notification.permission;
      if (this.permission === 'default' && DB.get('user').notifications) {
        this.permission = await Notification.requestPermission();
      }
      this.updateBadge();
      this.scheduleChecks();
      this.bindEvents();
    },
  
    bindEvents() {
      document.getElementById('notif-btn').addEventListener('click', () => this.openPanel());
      document.getElementById('notif-close').addEventListener('click', () => this.closePanel());
      document.getElementById('notif-clear-all').addEventListener('click', () => {
        DB.clearMessages();
        this.closePanel();
        UI.showToast('Уведомления очищены');
      });
    },
  
    updateBadge() {
      const unread = DB.get('messages').filter(m => !m.read).length;
      UI.updateBadge(unread);
    },
  
    openPanel() {
      const msgs = DB.get('messages');
      const list = document.getElementById('notif-list');
      list.innerHTML = msgs.length
        ? msgs.map(m => this.msgHTML(m)).join('')
        : '<div class="msg-empty" style="padding-top:40px">🔔<br><br>Уведомлений нет</div>';
      document.getElementById('notif-panel').classList.add('open');
      DB.markAllRead();
      this.updateBadge();
    },
  
    closePanel() {
      document.getElementById('notif-panel').classList.remove('open');
    },
  
    msgHTML(m) {
      const color = MSG_COLORS[m.type] || MSG_COLORS.default;
      return `
        <div class="msg-item" style="border-bottom:1px solid var(--border);padding:14px 0">
          <div class="msg-icon-wrap" style="background:${color}22">${MSG_ICONS[m.type] || '💬'}</div>
          <div class="msg-body"><div class="msg-text">${m.text}</div><div class="msg-time">${Utils.fmtAgo(m.timestamp)}</div></div>
          ${!m.read ? '<div class="msg-unread-dot"></div>' : ''}
        </div>
      `;
    },
  
    scheduleChecks() {
      setInterval(() => {
        const now = new Date();
        DB.get('tasks').filter(t => !t.done && t.remind && t.remindTime).forEach(t => {
          const dt = new Date(t.remindTime);
          const diff = (dt - now) / 60000;
          if (diff > 0 && diff <= 1) {
            this.send(`Задача: ${t.title}`, 'Время выполнить задачу!', '⏰');
            DB.update('tasks', t.id, { remind: false });
          }
        });
      }, 60000);
    },
  
    send(title, body, icon = '🔔') {
      DB.addMessage('notif', `${icon} ${title}${body ? ': ' + body : ''}`);
      if (this.permission === 'granted' && DB.get('user').notifications) {
        try { new Notification(title, { body, icon: '/favicon.ico' }); } catch (e) {}
      }
      this.updateBadge();
    },
  
    triggerLevelUp(level) {
      this.send(`Уровень ${level}!`, 'Ты достиг нового уровня в Smart Dashboard', '🎉');
    },
  
    triggerStreak(habit, days) {
      const msg = `🔥 ${days} дней стрика по "${habit}"!`;
      DB.addMessage('streak', msg);
      if (this.permission === 'granted' && DB.get('user').notifications) {
        try { new Notification('Стрик!', { body: msg }); } catch (e) {}
      }
    }
  };
  
  // ==========================================
  // Router - роутер
  // ==========================================
  const Router = {
    current: 'tasks',
    modules: {},
    titles: { tasks: 'Задачи', notes: 'Заметки', habits: 'Привычки', tracker: 'Трекер', profile: 'Профиль' },
  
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
  
  // ==========================================
  // Tasks Module
  // ==========================================
  const TasksModule = {
    filter: 'all',
  
    render() {
      const el = document.getElementById('view-tasks');
      const tasks = DB.get('tasks');
      const filtered = tasks.filter(t => 
        this.filter === 'all' ? true : this.filter === 'active' ? !t.done : t.done
      );
  
      el.innerHTML = `
        <div class="chips">
          <button class="chip ${this.filter === 'all' ? 'active' : ''}" data-f="all">Все (${tasks.length})</button>
          <button class="chip ${this.filter === 'active' ? 'active' : ''}" data-f="active">Активные (${tasks.filter(t => !t.done).length})</button>
          <button class="chip ${this.filter === 'done' ? 'active' : ''}" data-f="done">Готово (${tasks.filter(t => t.done).length})</button>
        </div>
        <div class="card" id="task-list">
          ${filtered.length ? filtered.map(t => this.taskHTML(t)).join('') : '<div class="empty"><div class="empty-icon">🎉</div><div class="empty-text">Нет задач</div></div>'}
        </div>
      `;
  
      el.querySelectorAll('[data-f]').forEach(b => 
        b.addEventListener('click', () => { this.filter = b.dataset.f; this.render(); })
      );
      el.querySelectorAll('.task-cb').forEach(cb => 
        cb.addEventListener('click', () => this.toggleTask(cb.dataset.id))
      );
      el.querySelectorAll('.task-del').forEach(b => 
        b.addEventListener('click', () => { DB.delete('tasks', b.dataset.id); this.render(); })
      );
    },
  
    taskHTML(t) {
      const cats = { 'Работа': '🏢', 'Личное': '🏠', 'Здоровье': '💪' };
      return `
        <div class="task-item">
          <button class="task-cb ${t.done ? 'done' : ''}" data-id="${t.id}">${t.done ? '✓' : ''}</button>
          <div class="task-info">
            <div class="task-title ${t.done ? 'done' : ''}">${t.title}</div>
            <div class="task-meta">
              <span class="priority ${t.priority}"></span>
              <span class="task-cat">${cats[t.category] || ''} ${t.category}</span>
              ${t.deadline ? `<span class="task-deadline">📅 ${Utils.fmtDate(t.deadline)}</span>` : ''}
              ${t.remind ? '<span style="font-size:11px;color:var(--accent2)">⏰</span>' : ''}
              <span class="task-pts">+${t.points} XP</span>
            </div>
          </div>
          <button class="task-del" data-id="${t.id}">🗑</button>
        </div>
      `;
    },
  
    toggleTask(id) {
      const task = DB.get('tasks').find(t => t.id === id);
      if (!task) return;
      
      DB.update('tasks', id, { done: !task.done });
      
      if (!task.done) {
        const result = DB.addXP(task.points);
        UI.showToast('Задача выполнена!', task.points);
        if (result.leveledUp) Notifications.triggerLevelUp(result.level);
      }
      this.render();
    },
  
    showAdd() {
      UI.openModal(`
        <div class="modal-title">Новая задача</div>
        <div class="input-group"><label class="input-label">Название</label><input class="input" id="t-title" placeholder="Что нужно сделать?"></div>
        <div class="input-group"><label class="input-label">Описание</label><textarea class="input" id="t-desc" placeholder="Подробности..."></textarea></div>
        <div class="input-group"><label class="input-label">Категория</label>
          <select class="input select" id="t-cat"><option>Работа</option><option>Личное</option><option>Здоровье</option></select></div>
        <div class="input-group"><label class="input-label">Приоритет</label>
          <select class="input select" id="t-prio">
            <option value="high">🔴 Высокий</option>
            <option value="med" selected>🟡 Средний</option>
            <option value="low">🟢 Низкий</option>
          </select></div>
        <div class="input-group"><label class="input-label">Дедлайн</label><input type="date" class="input" id="t-deadline"></div>
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;padding:12px;background:var(--surface2);border-radius:var(--radius-sm)">
          <label class="premium-toggle"><input type="checkbox" id="t-remind"><span class="pt-slider"></span></label>
          <span style="font-size:14px;color:var(--text)">⏰ Напомнить</span>
        </div>
        <div class="input-group" id="t-remind-time-wrap" style="display:none">
          <label class="input-label">Время напоминания</label>
          <input type="datetime-local" class="input" id="t-remind-time">
        </div>
        <button class="btn btn-primary btn-full" id="t-save">Добавить задачу</button>
      `);
  
      document.getElementById('t-remind').addEventListener('change', e => {
        document.getElementById('t-remind-time-wrap').style.display = e.target.checked ? '' : 'none';
      });
  
      document.getElementById('t-save').addEventListener('click', () => {
        const title = document.getElementById('t-title').value.trim();
        if (!title) return;
        
        const prio = document.getElementById('t-prio').value;
        DB.add('tasks', {
          title,
          desc: document.getElementById('t-desc').value,
          category: document.getElementById('t-cat').value,
          deadline: document.getElementById('t-deadline').value,
          priority: prio,
          done: false,
          points: prio === 'high' ? 20 : prio === 'med' ? 10 : 5,
          remind: document.getElementById('t-remind').checked,
          remindTime: document.getElementById('t-remind-time').value
        });
        UI.closeModal();
        this.render();
        UI.showToast('Задача добавлена!');
      });
    }
  };
  
  document.addEventListener('fab-click', (e) => {
    if (e.detail.view === 'tasks') TasksModule.showAdd();
  });
  
  // ==========================================
  // Notes Module
  // ==========================================
  const NotesModule = {
    search: '',
  
    render() {
      const el = document.getElementById('view-notes');
      let notes = DB.get('notes');
      
      if (this.search) {
        const q = this.search.toLowerCase();
        notes = notes.filter(n => 
          n.title.toLowerCase().includes(q) || 
          n.text.toLowerCase().includes(q) || 
          n.tags.some(t => t.includes(q))
        );
      }
  
      el.innerHTML = `
        <div class="input-group"><input class="input" id="notes-search" placeholder="🔍 Поиск..." value="${this.search}"></div>
        ${notes.length ? `<div class="notes-grid">${notes.map(n => this.noteHTML(n)).join('')}</div>` : 
          '<div class="empty"><div class="empty-icon">📝</div><div class="empty-text">Нет заметок</div></div>'}
      `;
  
      document.getElementById('notes-search').addEventListener('input', e => {
        this.search = e.target.value;
        this.render();
      });
      
      el.querySelectorAll('.note-del').forEach(b => 
        b.addEventListener('click', (e) => { e.stopPropagation(); DB.delete('notes', b.dataset.id); this.render(); })
      );
    },
  
    noteHTML(n) {
      return `
        <div class="note-card" style="background:${n.color}22;border-color:${n.color}44">
          <button class="note-del" data-id="${n.id}">✕</button>
          <div class="note-card-title" style="color:${n.color}">${n.title}</div>
          <div class="note-card-text">${n.text}</div>
          ${n.tags.length ? `<div class="note-tags">${n.tags.map(t => `<span class="note-tag" style="background:${n.color}33">${t}</span>`).join('')}</div>` : ''}
        </div>
      `;
    },
  
    showAdd() {
      let selColor = NOTE_COLORS[0];
      
      UI.openModal(`
        <div class="modal-title">Новая заметка</div>
        <div class="input-group"><label class="input-label">Заголовок</label><input class="input" id="n-title" placeholder="Название"></div>
        <div class="input-group"><label class="input-label">Текст</label><textarea class="input" id="n-text" placeholder="Содержание..."></textarea></div>
        <div class="input-group"><label class="input-label">Теги (через запятую)</label><input class="input" id="n-tags" placeholder="работа, идеи"></div>
        <div class="input-group"><label class="input-label">Цвет</label>
          <div class="color-picker" id="n-colors">
            ${NOTE_COLORS.map((c, i) => `<div class="color-dot ${i === 0 ? 'selected' : ''}" style="background:${c}" data-c="${c}"></div>`).join('')}
          </div>
        </div>
        <button class="btn btn-primary btn-full" id="n-save">Сохранить заметку</button>
      `);
  
      document.querySelectorAll('#modal-content .color-dot').forEach(d => 
        d.addEventListener('click', () => {
          selColor = d.dataset.c;
          document.querySelectorAll('#modal-content .color-dot').forEach(x => x.classList.remove('selected'));
          d.classList.add('selected');
        })
      );
  
      document.getElementById('n-save').addEventListener('click', () => {
        const title = document.getElementById('n-title').value.trim();
        if (!title) return;
        
        DB.add('notes', {
          title,
          text: document.getElementById('n-text').value,
          tags: document.getElementById('n-tags').value.split(',').map(t => t.trim()).filter(Boolean),
          color: selColor,
          points: 5
        });
        const result = DB.addXP(5);
        UI.closeModal();
        this.render();
        UI.showToast('Заметка создана!', 5);
        if (result.leveledUp) Notifications.triggerLevelUp(result.level);
      });
    }
  };
  
  document.addEventListener('fab-click', (e) => {
    if (e.detail.view === 'notes') NotesModule.showAdd();
  });
  
  // ==========================================
  // Habits Module
  // ==========================================
  const HabitsModule = {
    longPressTimer: null,
  
    render() {
      const el = document.getElementById('view-habits');
      const habits = DB.get('habits');
      
      el.innerHTML = `
        <div class="habits-grid" id="habits-grid">${habits.map(h => this.habitHTML(h)).join('')}</div>
        <button class="add-habit-btn" id="add-habit-btn">＋ Добавить свою привычку</button>
        ${this.calendarHTML(habits)}
      `;
  
      this.bindEvents();
    },
  
    habitHTML(h) {
      const pct = Math.min(100, h.target > 0 ? (h.current / h.target) * 100 : 0);
      const done = h.current >= h.target;
      const dispVal = h.type === 'bool' ? (done ? '✓' : '—') : h.current;
      const dispTarget = h.type === 'bool' ? '' : `/ ${h.target} ${h.unit}`;
  
      return `
        <div class="habit-card ${done ? 'done-today' : ''}" data-id="${h.id}" data-type="${h.type}">
          <span class="habit-streak">${h.streak > 0 ? `<span class="streak-fire">🔥</span>${h.streak}` : ''}</span>
          <span class="habit-icon">${h.icon}</span>
          <div class="habit-name">${h.name}</div>
          <div class="habit-prog-wrap">
            <div class="habit-prog-bar" style="width:${pct}%;background:linear-gradient(90deg,${h.color}88,${h.color})"></div>
          </div>
          <div class="habit-vals">
            <span class="habit-current" style="color:${h.color}">${dispVal}</span>
            <span class="habit-target">${dispTarget}</span>
          </div>
          <button class="habit-del" data-id="${h.id}">🗑</button>
        </div>
      `;
    },
  
    bindEvents() {
      document.querySelectorAll('.habit-card').forEach(card => {
        const id = card.dataset.id, type = card.dataset.type;
        
        card.addEventListener('click', (e) => {
          if (e.target.classList.contains('habit-del')) return;
          this.increment(id, type === 'bool' ? null : 1);
          const ring = document.createElement('div');
          ring.className = 'habit-tap-ring';
          card.appendChild(ring);
          setTimeout(() => ring.remove(), 350);
        });
  
        card.addEventListener('pointerdown', (e) => {
          if (e.target.classList.contains('habit-del')) return;
          this.longPressTimer = setTimeout(() => this.showSetValue(id), 600);
        });
        
        card.addEventListener('pointerup', () => clearTimeout(this.longPressTimer));
        card.addEventListener('pointerleave', () => clearTimeout(this.longPressTimer));
      });
  
      document.querySelectorAll('.habit-del').forEach(btn => 
        btn.addEventListener('click', (e) => { e.stopPropagation(); DB.delete('habits', btn.dataset.id); this.render(); })
      );
  
      document.getElementById('add-habit-btn').addEventListener('click', () => this.showAdd());
    },
  
    increment(id, delta) {
      const h = DB.get('habits').find(x => x.id === id);
      if (!h) return;
  
      const wasDone = h.current >= h.target;
      const newVal = h.type === 'bool' 
        ? (h.current >= h.target ? 0 : h.target)
        : Math.min(h.target * 2, h.current + (delta || 1));
      
      DB.update('habits', id, { current: newVal });
      const isDone = newVal >= h.target;
  
      if (!wasDone && isDone) {
        const result = DB.addXP(h.points);
        UI.showToast(`${h.icon} ${h.name} выполнено!`, h.points);
        if (result.leveledUp) Notifications.triggerLevelUp(result.level);
        if ((h.streak + 1) % 7 === 0) Notifications.triggerStreak(h.name, h.streak + 1);
      }
      this.render();
    },
  
    showSetValue(id) {
      const h = DB.get('habits').find(x => x.id === id);
      if (!h || h.type === 'bool') return;
      let val = h.current;
      
      UI.openModal(`
        <div class="modal-title">${h.icon} ${h.name}</div>
        <div class="num-row">
          <button class="num-btn" id="nv-minus">−</button>
          <div class="num-val" id="nv-val">${val}</div>
          <button class="num-btn" id="nv-plus">＋</button>
        </div>
        <div class="num-unit">${h.unit} / цель: ${h.target}</div>
        <div style="margin-top:20px;display:flex;gap:10px">
          <button class="btn btn-ghost btn-full" id="nv-cancel">Отмена</button>
          <button class="btn btn-primary btn-full" id="nv-ok">Сохранить</button>
        </div>
      `);
  
      const vEl = document.getElementById('nv-val');
      document.getElementById('nv-minus').addEventListener('click', () => {
        val = Math.max(0, val - 1);
        vEl.textContent = val;
      });
      document.getElementById('nv-plus').addEventListener('click', () => {
        val = Math.min(h.target * 2, val + 1);
        vEl.textContent = val;
      });
      document.getElementById('nv-cancel').addEventListener('click', () => UI.closeModal());
      document.getElementById('nv-ok').addEventListener('click', () => {
        const wasDone = h.current >= h.target;
        DB.update('habits', id, { current: val });
        if (!wasDone && val >= h.target) {
          const result = DB.addXP(h.points);
          UI.showToast(`${h.icon} ${h.name} выполнено!`, h.points);
          if (result.leveledUp) Notifications.triggerLevelUp(result.level);
        }
        UI.closeModal();
        this.render();
      });
    },
  
    showAdd() {
      let selIcon = HABIT_ICONS[0], selColor = '#34c759';
      
      UI.openModal(`
        <div class="modal-title">Новая привычка</div>
        <div class="input-group"><label class="input-label">Иконка</label>
          <div class="icon-picker">${HABIT_ICONS.map((ic, i) => `<div class="icon-opt ${i === 0 ? 'selected' : ''}" data-ic="${ic}">${ic}</div>`).join('')}</div>
        </div>
        <div class="input-group"><label class="input-label">Название</label><input class="input" id="h-name" placeholder="Название привычки"></div>
        <div class="input-group"><label class="input-label">Тип</label>
          <select class="input select" id="h-type">
            <option value="counter">Счётчик</option>
            <option value="bool">Да / Нет</option>
          </select>
        </div>
        <div class="input-group" id="h-target-wrap"><label class="input-label">Цель</label>
          <input type="number" class="input" id="h-target" placeholder="10" min="1"></div>
        <div class="input-group"><label class="input-label">Единицы</label>
          <input class="input" id="h-unit" placeholder="стак., мин, км..."></div>
        <div class="input-group"><label class="input-label">⏰ Напоминание (время)</label>
          <input type="time" class="input" id="h-reminder"></div>
        <div class="input-group"><label class="input-label">Цвет</label>
          <div class="color-picker">${NOTE_COLORS.map((c, i) => `<div class="color-dot ${i === 0 ? 'selected' : ''}" data-c="${c}" style="background:${c}"></div>`).join('')}</div>
        </div>
        <button class="btn btn-primary btn-full" id="h-save">Добавить привычку</button>
      `);
  
      document.querySelectorAll('#modal-content .icon-opt').forEach(d => 
        d.addEventListener('click', () => {
          selIcon = d.dataset.ic;
          document.querySelectorAll('#modal-content .icon-opt').forEach(x => x.classList.remove('selected'));
          d.classList.add('selected');
        })
      );
  
      document.querySelectorAll('#modal-content .color-dot').forEach(d => 
        d.addEventListener('click', () => {
          selColor = d.dataset.c;
          document.querySelectorAll('#modal-content .color-dot').forEach(x => x.classList.remove('selected'));
          d.classList.add('selected');
        })
      );
  
      document.getElementById('h-type').addEventListener('change', e => {
        document.getElementById('h-target-wrap').style.display = e.target.value === 'bool' ? 'none' : '';
      });
  
      document.getElementById('h-save').addEventListener('click', () => {
        const name = document.getElementById('h-name').value.trim();
        if (!name) return;
        
        const type = document.getElementById('h-type').value;
        DB.add('habits', {
          name,
          icon: selIcon,
          target: type === 'bool' ? 1 : parseInt(document.getElementById('h-target').value) || 1,
          current: 0,
          unit: document.getElementById('h-unit').value.trim(),
          type,
          streak: 0,
          history: [],
          color: selColor,
          points: 10,
          reminder: document.getElementById('h-reminder').value
        });
        UI.closeModal();
        this.render();
        UI.showToast('Привычка добавлена!');
      });
    },
  
    calendarHTML(habits) {
      if (!habits.length) return '';
      const allDates = new Set(habits.flatMap(h => h.history));
      const today = new Date();
      const days = [];
      
      for (let i = 29; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        days.push(d.toISOString().slice(0, 10));
      }
      
      const wd = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
      
      return `
        <div class="card">
          <div style="font-size:14px;font-weight:600;color:var(--text2);margin-bottom:10px">📅 История за 30 дней</div>
          <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px">
            ${wd.map(d => `<div style="font-size:9px;color:var(--text3);text-align:center;padding-bottom:3px">${d}</div>`).join('')}
            ${days.map(d => {
              const isToday = d === DB.today(), done = allDates.has(d);
              return `<div style="aspect-ratio:1;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:600;background:${done ? 'var(--accent)' : 'var(--surface2)'};color:${done ? '#000' : 'var(--text3)'};${isToday ? 'outline:2px solid var(--accent);outline-offset:1px' : ''}">${new Date(d).getDate()}</div>`;
            }).join('')}
          </div>
        </div>
      `;
    }
  };
  
  document.addEventListener('fab-click', (e) => {
    if (e.detail.view === 'habits') HabitsModule.showAdd();
  });
  
  // ==========================================
  // Tracker Module
  // ==========================================
  const TrackerModule = {
    render() {
      const user = DB.get('user');
      const tasks = DB.get('tasks'), notes = DB.get('notes'), habits = DB.get('habits');
      
      const taskXP = tasks.filter(t => t.done).reduce((s, t) => s + t.points, 0);
      const noteXP = notes.length * 5;
      const habitXP = habits.reduce((s, h) => s + (h.streak * (h.points || 10)), 0);
      const totalXP = taskXP + noteXP + habitXP;
      const xpNeeded = user.level * 100;
      const pct = Math.min(100, (user.xp / xpNeeded) * 100).toFixed(0);
      
      const weekData = this.getWeekData(tasks, habits);
      const donutData = [
        { label: 'Задачи', val: taskXP, color: '#34c759' },
        { label: 'Заметки', val: noteXP, color: '#0a84ff' },
        { label: 'Привычки', val: habitXP, color: '#ff9f0a' }
      ];
      
      const el = document.getElementById('view-tracker');
      const maxAct = Math.max(...weekData.map(d => d.v), 1);
      const dTotal = totalXP || 1;
      const topHabits = [...habits].sort((a, b) => b.streak - a.streak).slice(0, 4);
  
      el.innerHTML = `
        <div class="card" style="background:linear-gradient(135deg,#1a2a1a,var(--surface))">
          <div style="text-align:center;margin-bottom:12px">
            <div style="font-size:44px">${user.avatarImg ? `<img src="${user.avatarImg}" style="width:60px;height:60px;border-radius:50%;object-fit:cover">` : user.avatar}</div>
            <div style="font-size:18px;font-weight:700;color:var(--text);margin-top:6px">${user.name}</div>
            <div style="color:var(--accent);font-size:13px;margin-top:2px">Уровень ${user.level} · ${user.xp}/${xpNeeded} XP</div>
          </div>
          <div class="xp-bar-wrap"><div class="xp-bar" style="width:${pct}%"></div></div>
          <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text3);margin-top:4px">
            <span>${user.xp} XP</span><span>${xpNeeded} XP до ур.${user.level + 1}</span>
          </div>
        </div>
        
        <div class="stat-grid">
          <div class="stat-card"><div class="stat-val">${totalXP}</div><div class="stat-lbl">Всего XP</div></div>
          <div class="stat-card"><div class="stat-val">${tasks.filter(t => t.done).length}</div><div class="stat-lbl">Задач</div></div>
          <div class="stat-card"><div class="stat-val">${notes.length}</div><div class="stat-lbl">Заметок</div></div>
          <div class="stat-card"><div class="stat-val">${habits.filter(h => h.streak > 0).length}</div><div class="stat-lbl">Стриков</div></div>
        </div>
        
        <div class="card">
          <div style="font-size:15px;font-weight:600;color:var(--text);margin-bottom:14px">🥧 Распределение XP</div>
          <div style="display:flex;align-items:center;gap:16px">
            ${this.donutSVG(donutData, dTotal)}
            <div style="flex:1">${donutData.map(d => `
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
                <span class="leg-dot" style="background:${d.color}"></span>
                <div style="flex:1">
                  <div style="font-size:12px;color:var(--text2)">${d.label}</div>
                  <div class="xp-bar-wrap" style="margin:3px 0 0"><div class="xp-bar" style="width:${(d.val / dTotal * 100).toFixed(0)}%;background:${d.color}"></div></div>
                </div>
                <span style="font-size:12px;font-weight:600;color:var(--text)">${d.val}</span>
              </div>
            `).join('')}</div>
          </div>
        </div>
        
        <div class="card">
          <div style="font-size:15px;font-weight:600;color:var(--text);margin-bottom:14px">📈 Активность за неделю</div>
          <div class="week-chart">${weekData.map(d => `
            <div class="week-bar-wrap">
              <div class="week-bar-bg"><div class="week-bar-fill" style="height:${(d.v / maxAct * 100).toFixed(0)}%;background:linear-gradient(180deg,var(--accent),#28a745)"></div></div>
              <div class="week-bar-label">${d.label}</div>
            </div>
          `).join('')}</div>
        </div>
        
        <div class="card">
          <div style="font-size:15px;font-weight:600;color:var(--text);margin-bottom:8px">🏆 Топ привычек</div>
          ${topHabits.length ? topHabits.map((h, i) => `
            <div class="top-habit-row">
              <div style="font-size:13px;color:var(--text3);width:16px">${i + 1}</div>
              <div style="font-size:22px">${h.icon}</div>
              <div style="flex:1">
                <div style="font-size:14px;font-weight:500;color:var(--text)">${h.name}</div>
                <div style="font-size:11px;color:var(--text2)">${h.streak} дн. подряд</div>
              </div>
              <div style="font-size:18px">${h.streak > 0 ? '🔥' : '—'}</div>
            </div>
          `).join('') : '<div style="color:var(--text3);font-size:14px;padding:8px 0">Пока нет данных</div>'}
        </div>
        
        <div class="card">
          <div style="font-size:15px;font-weight:600;color:var(--text);margin-bottom:12px">📋 Прогресс задач</div>
          ${['Работа', 'Личное', 'Здоровье'].map(cat => {
            const ct = tasks.filter(t => t.category === cat), cd = ct.filter(t => t.done).length;
            const p = ct.length ? Math.round(cd / ct.length * 100) : 0;
            const icons = { 'Работа': '🏢', 'Личное': '🏠', 'Здоровье': '💪' };
            return `
              <div style="margin-bottom:14px">
                <div style="display:flex;justify-content:space-between;margin-bottom:6px">
                  <span style="font-size:13px;color:var(--text2)">${icons[cat]} ${cat}</span>
                  <span style="font-size:13px;color:var(--accent)">${cd}/${ct.length}</span>
                </div>
                <div class="xp-bar-wrap"><div class="xp-bar" style="width:${p}%;background:linear-gradient(90deg,var(--accent2),var(--accent))"></div></div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    },
  
    donutSVG(data, total) {
      const r = 44, cx = 60, cy = 60, stroke = 14, circ = 2 * Math.PI * r;
      let off = 0;
      const segs = data.map(d => {
        const dash = (d.val / total) * circ;
        const s = { color: d.color, dash, gap: circ - dash, offset: off };
        off += dash;
        return s;
      });
      
      return `
        <div class="donut-wrap">
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--surface2)" stroke-width="${stroke}"/>
            ${segs.filter(s => s.dash > 0).map(s => `
              <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="${stroke}" 
                stroke-dasharray="${s.dash.toFixed(2)} ${s.gap.toFixed(2)}" stroke-dashoffset="${-s.offset.toFixed(2)}"/>
            `).join('')}
          </svg>
          <div class="donut-label"><span class="donut-total">${total}</span><span class="donut-sub">XP</span></div>
        </div>
      `;
    },
  
    getWeekData(tasks, habits) {
      const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
      const today = new Date();
      
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(today);
        d.setDate(d.getDate() - (6 - i));
        const key = d.toISOString().slice(0, 10);
        const tDone = tasks.filter(t => t.done && t.created && new Date(t.created).toISOString().slice(0, 10) === key).length;
        const hDone = habits.filter(h => h.history.includes(key)).length;
        return { label: days[(d.getDay() + 6) % 7], v: tDone * 2 + hDone };
      });
    }
  };
  
  // ==========================================
  // Profile Module
  // ==========================================
  const ProfileModule = {
    render() {
      const user = DB.get('user');
      const tasks = DB.get('tasks'), notes = DB.get('notes'), habits = DB.get('habits'), msgs = DB.get('messages');
      const xpNeeded = user.level * 100;
      const pct = Math.min(100, (user.xp / xpNeeded) * 100).toFixed(0);
      const daysInApp = Math.max(1, Math.floor((Date.now() - (user.createdAt || Date.now())) / 86400000) + 1);
      const unreadCount = msgs.filter(m => !m.read).length;
      const avatarContent = user.avatarImg
        ? `<img src="${user.avatarImg}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`
        : `<span style="font-size:36px">${user.avatar}</span>`;
  
      const el = document.getElementById('view-profile');
      el.innerHTML = `
        <div class="profile-hero">
          <div class="avatar-wrap" id="avatar-wrap">
            <div class="avatar-ring" id="avatar-ring">
              <div class="avatar-inner" id="avatar-inner">${avatarContent}</div>
            </div>
            <div class="avatar-edit-btn" id="avatar-edit-btn">✏️</div>
            <input type="file" id="avatar-input" accept="image/*" style="display:none">
          </div>
          <div class="profile-name-display" id="profile-name-display">${user.name}</div>
          <div class="profile-level-display">Уровень ${user.level} · ${user.xp} XP</div>
          <div class="profile-xp-section">
            <div class="xp-bar-wrap"><div class="xp-bar" style="width:${pct}%"></div></div>
            <div class="xp-label-row"><span>${user.xp} XP</span><span>${xpNeeded} XP до ур.${user.level + 1}</span></div>
          </div>
          <button class="btn btn-ghost btn-sm" id="edit-profile-btn" style="margin-top:14px">✏️ Редактировать профиль</button>
        </div>
  
        <div class="pstats-row">
          <div class="pstat"><div class="pstat-val">${tasks.length}</div><div class="pstat-lbl">Задач</div></div>
          <div class="pstat"><div class="pstat-val">${notes.length}</div><div class="pstat-lbl">Заметок</div></div>
          <div class="pstat"><div class="pstat-val">${habits.length}</div><div class="pstat-lbl">Привычек</div></div>
          <div class="pstat"><div class="pstat-val">${daysInApp}</div><div class="pstat-lbl">Дней</div></div>
        </div>
  
        <div class="setting-section">
          <div class="setting-section-title" style="display:flex;justify-content:space-between;align-items:center">
            <span>Сообщения</span>
            ${unreadCount > 0 ? `<span style="background:var(--danger);color:#fff;font-size:10px;padding:2px 8px;border-radius:10px;font-weight:700">${unreadCount} новых</span>` : ''}
          </div>
          ${msgs.length ? msgs.slice(0, 5).map(m => this.msgHTML(m)).join('') : '<div class="msg-empty">Нет сообщений</div>'}
          ${msgs.length > 5 ? `<div style="padding:12px 16px;text-align:center"><button class="btn btn-ghost btn-sm" id="show-all-msgs">Все сообщения (${msgs.length})</button></div>` : ''}
        </div>
  
        <div class="setting-section">
          <div class="setting-section-title">Вид</div>
          <div class="setting-row">
            <div class="setting-row-left">
              <div class="setting-icon" style="background:#1a1a2e">${user.theme === 'dark' ? '🌙' : '☀️'}</div>
              <div><div class="setting-label">Тёмная тема</div><div class="setting-sublabel" id="theme-sublabel">${user.theme === 'dark' ? 'Включена' : 'Выключена'}</div></div>
            </div>
            <label class="premium-toggle"><input type="checkbox" id="s-theme" ${user.theme === 'dark' ? 'checked' : ''}><span class="pt-slider"></span></label>
          </div>
        </div>
  
        <div class="setting-section">
          <div class="setting-section-title">Уведомления</div>
          <div class="setting-row">
            <div class="setting-row-left">
              <div class="setting-icon" style="background:#1a2030">🔔</div>
              <div><div class="setting-label">Push-уведомления</div><div class="setting-sublabel">${Notifications.permission === 'granted' ? 'Разрешены' : 'Нажмите для разрешения'}</div></div>
            </div>
            <label class="premium-toggle"><input type="checkbox" id="s-notif" ${user.notifications ? 'checked' : ''}><span class="pt-slider"></span></label>
          </div>
          <div class="setting-row">
            <div class="setting-row-left">
              <div class="setting-icon" style="background:#1a2030">🔊</div>
              <div><div class="setting-label">Звуки</div></div>
            </div>
            <label class="premium-toggle"><input type="checkbox" id="s-sound" ${user.sound ? 'checked' : ''}><span class="pt-slider"></span></label>
          </div>
          ${Notifications.permission !== 'granted' ? `<div style="padding:12px 16px"><button class="btn btn-primary btn-sm btn-full" id="req-notif-btn">Разрешить уведомления</button></div>` : ''}
        </div>
  
        <div class="setting-section">
          <div class="setting-section-title">Личное</div>
          <div class="setting-row">
            <div class="setting-row-left">
              <div class="setting-icon" style="background:#1a2020">🎂</div>
              <div><div class="setting-label">Возраст</div><div class="setting-sublabel age-val-display">${user.age || 25} лет</div></div>
            </div>
          </div>
          <div class="age-slider-row">
            <input type="range" class="age-slider" id="age-slider" min="10" max="80" value="${user.age || 25}">
          </div>
        </div>
  
        <div class="setting-section" style="margin-bottom:24px">
          <div class="setting-section-title">Данные</div>
          <div class="setting-row" style="cursor:pointer" id="export-btn">
            <div class="setting-row-left">
              <div class="setting-icon" style="background:#1a2030">📤</div>
              <div><div class="setting-label">Экспорт данных</div></div>
            </div>
            <span style="color:var(--text3)">›</span>
          </div>
          <div class="setting-row" style="cursor:pointer" id="reset-btn">
            <div class="setting-row-left">
              <div class="setting-icon" style="background:#2a1a1a">🗑</div>
              <div><div class="setting-label" style="color:var(--danger)">Сбросить все данные</div></div>
            </div>
            <span style="color:var(--text3)">›</span>
          </div>
        </div>
      `;
  
      // Events
      document.getElementById('avatar-edit-btn').addEventListener('click', () => this.showEditAvatar());
      document.getElementById('edit-profile-btn').addEventListener('click', () => this.showEditProfile());
      
      document.getElementById('s-theme').addEventListener('change', e => {
        const u = DB.get('user');
        u.theme = e.target.checked ? 'dark' : 'light';
        DB.set('user', u);
        Theme.apply(u.theme);
        document.getElementById('theme-sublabel').textContent = e.target.checked ? 'Включена' : 'Выключена';
      });
      
      document.getElementById('s-notif').addEventListener('change', e => {
        const u = DB.get('user');
        u.notifications = e.target.checked;
        DB.set('user', u);
        if (e.target.checked && Notifications.permission !== 'granted') Notifications.requestPerm();
      });
      
      document.getElementById('s-sound').addEventListener('change', e => {
        const u = DB.get('user');
        u.sound = e.target.checked;
        DB.set('user', u);
      });
  
      const ageSlider = document.getElementById('age-slider');
      ageSlider.addEventListener('input', e => {
        document.querySelector('.age-val-display').textContent = e.target.value + ' лет';
      });
      ageSlider.addEventListener('change', e => {
        const u = DB.get('user');
        u.age = parseInt(e.target.value);
        DB.set('user', u);
      });
  
      document.getElementById('export-btn').addEventListener('click', () => this.exportData());
      document.getElementById('reset-btn').addEventListener('click', () => {
        if (confirm('Удалить все данные? Это действие нельзя отменить.')) {
          localStorage.clear();
          location.reload();
        }
      });
  
      const reqBtn = document.getElementById('req-notif-btn');
      if (reqBtn) reqBtn.addEventListener('click', () => Notifications.requestPerm().then(() => this.render()));
  
      const showAllBtn = document.getElementById('show-all-msgs');
      if (showAllBtn) showAllBtn.addEventListener('click', () => this.showAllMessages());
  
      DB.markAllRead();
      Notifications.updateBadge();
    },
  
    msgHTML(m) {
      const color = MSG_COLORS[m.type] || MSG_COLORS.default;
      return `
        <div class="msg-item ${m.read ? '' : 'unread'}">
          <div class="msg-icon-wrap" style="background:${color}22">${MSG_ICONS[m.type] || '💬'}</div>
          <div class="msg-body"><div class="msg-text">${m.text}</div><div class="msg-time">${Utils.fmtAgo(m.timestamp)}</div></div>
          ${!m.read ? '<div class="msg-unread-dot"></div>' : ''}
        </div>
      `;
    },
  
    showAllMessages() {
      const msgs = DB.get('messages');
      UI.openModal(`
        <div class="modal-title">Все сообщения</div>
        ${msgs.length ? msgs.map(m => this.msgHTML(m)).join('') : '<div class="msg-empty">Нет сообщений</div>'}
        <button class="btn btn-ghost btn-full" style="margin-top:16px" id="ma-close">Закрыть</button>
      `);
      document.getElementById('ma-close').addEventListener('click', () => UI.closeModal());
    },
  
    showEditProfile() {
      const user = DB.get('user');
      UI.openModal(`
        <div class="modal-title">Редактировать профиль</div>
        <div class="input-group"><label class="input-label">Никнейм</label>
          <input class="input" id="ep-name" value="${user.name}" placeholder="Ваше имя"></div>
        <div style="display:flex;gap:10px">
          <button class="btn btn-ghost btn-full" id="ep-cancel">Отмена</button>
          <button class="btn btn-primary btn-full" id="ep-save">Сохранить</button>
        </div>
      `);
  
      document.getElementById('ep-cancel').addEventListener('click', () => UI.closeModal());
      document.getElementById('ep-save').addEventListener('click', () => {
        const name = document.getElementById('ep-name').value.trim();
        if (!name) return;
        const u = DB.get('user');
        u.name = name;
        DB.set('user', u);
        UI.closeModal();
        this.render();
        UI.showToast('Профиль обновлён!');
      });
    },
  
    showEditAvatar() {
      const user = DB.get('user');
      let selEmoji = user.avatar;
  
      UI.openModal(`
        <div class="modal-title">Аватар</div>
        <div class="input-group"><label class="input-label">Загрузить фото</label>
          <button class="btn btn-ghost btn-full" id="upload-avatar-btn">📷 Выбрать из галереи</button>
          <input type="file" id="avatar-file-input" accept="image/*" style="display:none">
        </div>
        <div class="input-group"><label class="input-label">Или выбрать эмодзи</label>
          <div class="avatar-emoji-grid">
            ${PROFILE_EMOJIS.map(e => `<div class="avatar-emoji-opt ${e === selEmoji ? 'selected' : ''}" data-e="${e}">${e}</div>`).join('')}
          </div>
        </div>
        <div style="display:flex;gap:10px">
          <button class="btn btn-ghost btn-full" id="av-cancel">Отмена</button>
                  <button class="btn btn-primary btn-full" id="av-save">Сохранить</button>
      </div>
    `);

    document.querySelectorAll('.avatar-emoji-opt').forEach(d => 
      d.addEventListener('click', () => {
        selEmoji = d.dataset.e;
        document.querySelectorAll('.avatar-emoji-opt').forEach(x => x.classList.remove('selected'));
        d.classList.add('selected');
      })
    );

    document.getElementById('upload-avatar-btn').addEventListener('click', () => 
      document.getElementById('avatar-file-input').click()
    );

    document.getElementById('avatar-file-input').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const u = DB.get('user');
        u.avatarImg = ev.target.result;
        u.avatar = selEmoji;
        DB.set('user', u);
        UI.closeModal();
        this.render();
        setTimeout(() => {
          const ring = document.getElementById('avatar-ring');
          if (ring) { ring.classList.add('pulse'); setTimeout(() => ring.classList.remove('pulse'), 5000); }
        }, 100);
        UI.showToast('Аватар обновлён!');
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('av-cancel').addEventListener('click', () => UI.closeModal());
    document.getElementById('av-save').addEventListener('click', () => {
      const u = DB.get('user');
      u.avatar = selEmoji;
      u.avatarImg = null;
      DB.set('user', u);
      UI.closeModal();
      this.render();
      UI.showToast('Аватар обновлён!');
    });
  },

  exportData() {
    const data = JSON.stringify(DB.get(), null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smart-dashboard-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    UI.showToast('Данные экспортированы!');
  }
};

// ==========================================
// Service Worker Registration
// ==========================================
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(err => console.log('SW failed:', err));
}

// ==========================================
// Initialize App
// ==========================================
DB.init();
UI.init();
Theme.init();
Notifications.init();
Router.init();

Router.register('tasks', TasksModule);
Router.register('notes', NotesModule);
Router.register('habits', HabitsModule);
Router.register('tracker', TrackerModule);
Router.register('profile', ProfileModule);

// Start with tasks
TasksModule.render();