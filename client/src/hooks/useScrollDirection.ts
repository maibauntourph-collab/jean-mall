import { useState, useEffect } from 'react';

export function useScrollDirection() {
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down' | null>(null);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let isScrolling = false;

    const updateScrollDirection = () => {
      const scrollY = window.scrollY;
      const direction = scrollY > lastScrollY ? 'down' : 'up';
      
      // Only update if we've scrolled more than 10px and direction changed
      if (Math.abs(scrollY - lastScrollY) > 10 && direction !== scrollDirection) {
        setScrollDirection(direction);
        
        // Show header when scrolling up or at the top
        if (direction === 'up' || scrollY < 50) {
          setIsHeaderVisible(true);
        } else if (direction === 'down' && scrollY > 100) {
          // Hide header when scrolling down and past 100px
          setIsHeaderVisible(false);
        }
      }
      
      lastScrollY = scrollY > 0 ? scrollY : 0;
      isScrolling = false;
    };

    const onScroll = () => {
      if (!isScrolling) {
        window.requestAnimationFrame(updateScrollDirection);
        isScrolling = true;
      }
    };

    // Add scroll listener
    window.addEventListener('scroll', onScroll);
    
    return () => window.removeEventListener('scroll', onScroll);
  }, [scrollDirection]);

  return { scrollDirection, isHeaderVisible };
}