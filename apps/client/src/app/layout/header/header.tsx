import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './header.module.scss';

interface HeaderProps {
  pageTitle: string;
}

const Header: React.FC<HeaderProps> = ({ pageTitle }) => {
  const navigate = useNavigate();

  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState<boolean>(true);
  const lastScrollY = useRef<number>(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 10);

      if (currentScrollY > lastScrollY.current && currentScrollY > 60) {
        setIsHeaderVisible(false);
      } else {
        setIsHeaderVisible(true);
      }
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`${styles['header-container']} ${isScrolled ? styles['scrolled'] : ''} ${!isHeaderVisible ? styles['hidden'] : ''}`}>
      <div className={styles['header-left']}>
        <h1
          className={styles['title']}
          onClick={() => navigate('/supervised-learning')}
        >
          Simple ML Hub
        </h1>
      </div>

      <div className={styles['header-center']}></div>

      <div className={styles['header-right']}>
        <h1>{pageTitle}</h1>
      </div>
    </header>
  );
};

export default Header;
