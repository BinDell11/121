export const Utils = {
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
    },
  
    uid() {
      return Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    }
  };
  
  // Константы
  export const NOTE_COLORS = ['#0a84ff', '#34c759', '#ff9f0a', '#ff453a', '#bf5af2', '#ff2d55', '#5ac8fa', '#ff6b35'];
  export const HABIT_ICONS = ['💧', '🚶', '📚', '🏋️', '😴', '🥗', '🧘', '💊', '🎯', '🏃', '🚴', '🧹', '💻', '🎵', '🌿', '🛁'];
  export const PROFILE_EMOJIS = ['😎', '🚀', '🦊', '🐺', '🦁', '👾', '🎯', '⚡', '🌙', '🔥', '🎮', '🧙', '🦸', '🐉', '🌈', '💎'];