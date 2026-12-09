"use client";

import { useContext, useState, useEffect, ReactNode, createContext } from "react";

type MobileContextContextType = {
  isMobile: boolean;
};

const MobileContext = createContext<MobileContextContextType>({ isMobile: false });

function detectIsMobile(breakpoint: number): boolean {
  if (typeof window === "undefined") return false;

  const ua = navigator.userAgent || "";
  const isTouchDevice =
    navigator.maxTouchPoints > 0 ||
    window.matchMedia("(pointer: coarse)").matches;

  // 1. 明確判斷常見平板（包含 iPad / iPadOS 桌機模式 / Android 平板）
  const isIPad =
    /iPad/i.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  const isAndroidTablet =
    /Android/i.test(ua) && !/Mobile/i.test(ua);

  const isOtherTablet =
    /(Tablet|PlayBook|Silk)/i.test(ua);

  if (isIPad || isAndroidTablet || isOtherTablet) {
    return false;
  }

  // 2. 明確判斷手機裝置
  const isPhoneUA = /iPhone|iPod|Android.*Mobile|Windows Phone|BlackBerry/i.test(ua);
  if (isPhoneUA) {
    return true;
  }

  // 3. 一般桌機縮放視窗或未帶明確 UA 的情況，回退依寬度與觸控判斷
  // 若有觸控但寬度大於等於 breakpoint（常見直立平板寬度），視為非手機
  if (isTouchDevice && window.innerWidth >= breakpoint) {
    return false;
  }

  return window.innerWidth < breakpoint;
}

export function MobileProvider({
  children,
  breakpoint = 768,
}: {
  children: ReactNode;
  breakpoint?: number;
}) {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    detectIsMobile(breakpoint)
  );

  useEffect(() => {
    const checkViewport = () => {
      setIsMobile(detectIsMobile(breakpoint));
    };

    window.addEventListener("resize", checkViewport);
    checkViewport();

    return () => {
      window.removeEventListener("resize", checkViewport);
    };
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