export const DB = {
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
  
    state: null,
  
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
        // Миграции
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
  
    query(type, fn) {
      return this.state[type].filter(fn);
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