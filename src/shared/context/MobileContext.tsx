"use client";

import { useContext, useState, useEffect, ReactNode, createContext } from "react";

type MobileContextContextType = {
  isMobile: boolean;
}

const MobileContext = createContext<MobileContextContextType>({ isMobile: false });

export function MobileProvider({ 
  children, 
  breakpoint = 768 
}: { 
  children: ReactNode; 
  breakpoint?: number 
}) {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.innerWidth < breakpoint;
  });

  useEffect(() => {
    const checkViewport = () => setIsMobile(window.innerWidth < breakpoint);
    window.addEventListener("resize", checkViewport);
    checkViewport();
    return () => window.removeEventListener("resize", checkViewport);
  }, [breakpoint]);

  return (
    <MobileContext.Provider value={{ isMobile }}>
      {children}
    </MobileContext.Provider>
  );
}

export function useMobile() {
  return useContext(MobileContext);
}