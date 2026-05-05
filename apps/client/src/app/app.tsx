import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import styles from './app.module.scss';

import Header from './layout/header/header';
import Sidebar from './layout/sidebar/sidebar';
import Footer from './layout/footer/footer';

const App: React.FC = () => {
  const location = useLocation();

  const routes: Record<string, { title: string; description: string }> = {
    '/supervised-learning': {
      title: 'Навчання з учителем',
      description:
        'Класифікація образів із застосуванням багатошарового перцептрона',
    },
    '/continuous-hopfield': {
      title: 'Неперервна мережа Гопфілда',
      description:
        "Відтворення образів із застосуванням неперервної моделі асоціативної пам'яті",
    },
    '/tsp': {
      title: 'Задача комівояжера',
      description:
        'Пошук оптимального маршруту із застосуванням генетичного алгоритму',
    },
    '/q-learning': {
      title: 'Q-навчання',
      description:
        'Пошук оптимальної стратегії в сітковому світі за допомогою Q-навчання',
    },
  };

  const currentPath = location.pathname === '/' ? '/supervised-learning' : location.pathname;
  const pageName = routes[currentPath] || {
    title: 'Невідома сторінка',
    description: '',
  };

  return (
    <div className={styles['app-layout']}>
      <div className={styles['main-container']}>
        <Header pageTitle={pageName.title} />

        <Outlet />

        <Footer centerContent={null} />
      </div>

      <Sidebar pages={routes} />
    </div>
  );
};

export default App;
