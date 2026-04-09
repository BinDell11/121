import { DB } from '../db.js';
import { UI } from './ui.js';

export const Notifications = {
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

  async requestPerm() {
    if (!('Notification' in window)) {
      UI.showToast('Браузер не поддерживает уведомления');
      return;
    }
    this.permission = await Notification.requestPermission();
    if (this.permission === 'granted') {
      UI.showToast('Уведомления включены! 🔔');
    } else {
      UI.showToast('Уведомления отклонены');
    }
  },

  send(title, body, icon = '🔔') {
    DB.addMessage('notif', `${icon} ${title}${body ? ': ' + body : ''}`);
    
    if (this.permission === 'granted' && DB.get('user').notifications) {
      try {
        new Notification(title, { body, icon: '/favicon.ico' });
      } catch (e) {}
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
      try {
        new Notification('Стрик!', { body: msg });
      } catch (e) {}
    }
  },

  updateBadge() {
    const unread = DB.get('messages').filter(m => !m.read).length;
    UI.updateBadge(unread);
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
    const colors = { level: '#ff9f0a', streak: '#ff453a', notif: '#0a84ff', achievement: '#bf5af2', default: '#34c759' };
    const icons = { level: '🎉', streak: '🔥', notif: '⏰', achievement: '🏆' };
    const color = colors[m.type] || colors.default;
    
    return `
      <div class="msg-item" style="border-bottom:1px solid var(--border);padding:14px 0">
        <div class="msg-icon-wrap" style="background:${color}22">${icons[m.type] || '💬'}</div>
        <div class="msg-body"><div class="msg-text">${m.text}</div><div class="msg-time">${Utils.fmtAgo(m.timestamp)}</div></div>
        ${!m.read ? '<div class="msg-unread-dot"></div>' : ''}
      </div>
    `;
  }
};