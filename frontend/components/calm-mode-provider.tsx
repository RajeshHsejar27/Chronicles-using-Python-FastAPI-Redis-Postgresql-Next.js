'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
interface CalmModeContextType {
  isCalmMode: boolean;
  enterCalmMode: () => void;
  exitCalmMode: () => void;
}

const CalmModeContext = createContext<CalmModeContextType | undefined>(undefined);


export function CalmModeProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isCalmMode, setIsCalmMode] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isCalmMode) {
        setIsCalmMode(false);
      }
    };

    

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isCalmMode]);

  // const enterCalmMode = () => {
  //   setIsCalmMode(true);
  //   document.body.style.overflow = 'hidden';
  // };

  // const exitCalmMode = () => {
  //   setIsCalmMode(false);
  //   document.body.style.overflow = 'unset';
  // };
useEffect(() => {
  return () => {
    document.body.style.overflow = 'unset';
  };
}, [pathname]);

  const enterCalmMode = () => {
  setIsCalmMode(true);
  document.body.classList.add('calm-mode-active');
};

const exitCalmMode = () => {
  setIsCalmMode(false);
  document.body.classList.remove('calm-mode-active');
};


  return (
    <CalmModeContext.Provider value={{ isCalmMode, enterCalmMode, exitCalmMode }}>
      {children}
    </CalmModeContext.Provider>
  );
}

export function useCalmMode() {
  const context = useContext(CalmModeContext);
  if (context === undefined) {
    throw new Error('useCalmMode must be used within a CalmModeProvider');
  }
  return context;
}