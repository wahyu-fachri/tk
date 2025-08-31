'use client';
import { useState, useRef, useEffect, useCallback, memo } from 'react';

const LazySection = memo(({ 
  children, 
  className = '',
  threshold = 0.1,
  rootMargin = '100px',
  fallback = null,
  ...props 
}) => {
  const [isInView, setIsInView] = useState(false);
  const sectionRef = useRef(null);
  const observerRef = useRef(null);

  const handleIntersection = useCallback(([entry]) => {
    if (entry.isIntersecting) {
      setIsInView(true);
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
    }
  }, []);

  useEffect(() => {
    if (isInView) return; // Skip if already in view
    
    observerRef.current = new IntersectionObserver(
      handleIntersection,
      {
        threshold,
        rootMargin
      }
    );

    if (sectionRef.current && observerRef.current) {
      observerRef.current.observe(sectionRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
    };
  }, [threshold, rootMargin, handleIntersection, isInView]);

  const defaultFallback = (
    <div className="min-h-[200px] bg-gray-50 animate-pulse flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div 
      ref={sectionRef} 
      className={className}
      {...props}
    >
      {isInView ? children : (fallback || defaultFallback)}
    </div>
  );
});

LazySection.displayName = 'LazySection';

export default LazySection;