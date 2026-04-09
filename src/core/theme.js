import { DB } from '../db.js';

export const Theme = {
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