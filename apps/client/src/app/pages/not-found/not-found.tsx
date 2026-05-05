import React from 'react';
import { Link } from 'react-router-dom';
import styles from './not-found.module.scss';

const NotFound: React.FC = () => {
  return (
    <div className={styles.container}>
      <h1 className={styles.errorCode}>404</h1>
      <h2 className={styles.title}>Сторінку не знайдено</h2>
      <p className={styles.description}>
        Сторінка, яку ви шукаєте, не існує або була переміщена.
        <br />
        Будь ласка, поверніться на головну сторінку.
      </p>
      <Link to="/supervised-learning" className={styles.homeButton}>
        Повернутися на головну
      </Link>
    </div>
  );
};

export default NotFound;
