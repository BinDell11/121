import { Utils } from './utils.js';

export const UI = {
  init() {
    this.bindGlobalEvents();
  },

  bindGlobalEvents() {
    // Modal close on overlay click
    document.getElementById('modal-overlay').addEventListener('click', (e) => {
      if (e.target === document.getElementById('modal-overlay')) {
        this.closeModal();
      }
    });

    // FAB click
    document.getElementById('fab').addEventListener('click', () => {
      const event = new CustomEvent('fab-click', { detail: { view: this.current } });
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

  updateModalContent(html) {
    document.getElementById('modal-content').innerHTML = '<div class="modal-handle"></div>' + html;
  },

  showToast(message, points = null) {
    const toast = document.getElementById('toast');
    toast.textContent = message + (points ? ` +${points} XP` : '');
    toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove('show'), 2400);
  },

  openNotifPanel() {
    document.getElementById('notif-panel').classList.add('open');
  },

  closeNotifPanel() {
    document.getElementById('notif-panel').classList.remove('open');
  },

  updateBadge(count) {
    const badge = document.getElementById('notif-badge');
    badge.classList.toggle('show', count > 0);
  }
};