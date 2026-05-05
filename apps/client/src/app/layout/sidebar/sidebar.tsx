import React, { useState, useRef, useEffect, type MouseEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styles from './sidebar.module.scss';

type SidebarState = 'closed' | 'hover' | 'open';

interface SidebarProps {
  pages: Record<string, { title: string; description: string }>;
}

const Sidebar: React.FC<SidebarProps> = ({ pages }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const currentPath = location.pathname === '/' ? '/supervised-learning' : location.pathname;

  const [sidebarState, setSidebarState] = useState<SidebarState>('closed');
  const [tooltipText, setTooltipText] = useState<string>('');
  const [tooltipTop, setTooltipTop] = useState<number>(0);
  const [isTooltipVisible, setIsTooltipVisible] = useState<boolean>(false);
  const [isSidebarAnimating, setIsSidebarAnimating] = useState<boolean>(false);

  const animationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoveredButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    return () => {
      if (animationTimeoutRef.current) clearTimeout(animationTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isSidebarAnimating && hoveredButtonRef.current) {
      const rect = hoveredButtonRef.current.getBoundingClientRect();
      setTooltipTop(rect.top + rect.height / 2);
      setIsTooltipVisible(true);
    }
  }, [isSidebarAnimating]);

  const handleMouseEnterSidebar = () => {
    if (sidebarState === 'closed') setSidebarState('hover');
  };

  const handleMouseLeaveSidebar = () => {
    if (sidebarState === 'hover' || sidebarState === 'open') {
      setSidebarState('closed');
      setIsTooltipVisible(false);
      hoveredButtonRef.current = null;
      setIsSidebarAnimating(false);
      if (animationTimeoutRef.current) clearTimeout(animationTimeoutRef.current);
    }
  };

  const handleClickSidebar = () => {
    if (sidebarState !== 'open') {
      setSidebarState('open');
      setIsSidebarAnimating(true);
      setIsTooltipVisible(false);
      if (animationTimeoutRef.current) clearTimeout(animationTimeoutRef.current);
      animationTimeoutRef.current = setTimeout(() => {
        setIsSidebarAnimating(false);
      }, 800);
    }
  };

  const handleMouseEnterButton = (e: MouseEvent<HTMLButtonElement>, title: string) => {
    hoveredButtonRef.current = e.currentTarget;
    setTooltipText(title);
    if (!isSidebarAnimating) {
      const rect = e.currentTarget.getBoundingClientRect();
      setTooltipTop(rect.top + rect.height / 2);
      setIsTooltipVisible(true);
    }
  };

  const handleMouseLeaveButton = () => {
    hoveredButtonRef.current = null;
    setIsTooltipVisible(false);
  };

  const handlePageClick = (path: string) => {
    navigate(path);
  };

  return (
    <>
      <nav
        className={`${styles['sidebar']} ${styles[sidebarState]}`}
        onMouseEnter={handleMouseEnterSidebar}
        onMouseLeave={handleMouseLeaveSidebar}
        onClick={handleClickSidebar}
      >
        <div className={styles['menu-content']}>
          {Object.entries(pages).map(([path, item]) => (
            <button
              key={path}
              className={`${styles['menu-button']} ${
                currentPath === path ? styles['active'] : ''
              }`}
              onClick={(e) => {
                e.stopPropagation();
                handlePageClick(path);
              }}
              onMouseEnter={(e) => handleMouseEnterButton(e, item.description)}
              onMouseLeave={handleMouseLeaveButton}
            >
              {item.title}
            </button>
          ))}
        </div>
      </nav>

      <div
        className={`${styles['global-tooltip']} ${styles[isTooltipVisible ? 'visible' : '']} ${styles[sidebarState]}`}
        style={{ top: `${tooltipTop}px` }}
      >
        {tooltipText}
      </div>
    </>
  );
};

export default Sidebar;
