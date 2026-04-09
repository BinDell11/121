import { DB } from './db.js';
import { Router } from './core/router.js';
import { UI } from './core/ui.js';
import { Theme } from './core/theme.js';
import { Notifications } from './core/notifications.js';
import { Utils } from './core/utils.js';

import { TasksModule } from './modules/tasks/tasks.js';
import { NotesModule } from './modules/notes/notes.js';
import { HabitsModule } from './modules/habits/habits.js';
import { TrackerModule } from './modules/tracker/tracker.js';
import { ProfileModule } from './modules/profile/profile.js';

const App = {
  async init() {
    // Инициализация ядра
    DB.init();
    Theme.init();
    UI.init();
    Router.init();
    Notifications.init();
    
    // Регистрация модулей
    Router.register('tasks', TasksModule);
    Router.register('notes', NotesModule);
    Router.register('habits', HabitsModule);
    Router.register('tracker', TrackerModule);
    Router.register('profile', ProfileModule);

    // Регистрация Service Worker
    if ('serviceWorker' in navigator) {
      try {
        const reg = await navigator.serviceWorker.register('./serviceWorker.js');
        console.log('SW registered:', reg.scope);
      } catch (err) {
        console.log('SW registration failed:', err);
      }
    }

    // Стартовый модуль
    Router.go('tasks');
  }
};

App.init();