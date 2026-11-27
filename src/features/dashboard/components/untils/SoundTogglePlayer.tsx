"use client";

import React, { useEffect, useRef, useState } from "react";

type SoundToggleProps = {
  src?: string;
  loop?: boolean;
  className?: string;
};

export function SoundTogglePlayer({
  src = "/music/waltz.mp3",
  loop = true,
  className = "",
}: SoundToggleProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    let cancelled = false;

    const removeUnlockListeners = () => {
      window.removeEventListener("pointerdown", unlockAndPlay);
      window.removeEventListener("keydown", unlockAndPlay);
    };

    const unlockAndPlay = async () => {
      if (cancelled || !audioRef.current) return;
      try {
        await audioRef.current.play();
        if (!cancelled) {
          setIsPlaying(true);
          removeUnlockListeners();
        }
      } catch {
        // 仍無法播放時保留監聽
      }
    };

    audio
      .play()
      .then(() => {
        if (!cancelled) setIsPlaying(true);
      })
      .catch(() => {
        if (!cancelled) {
          window.addEventListener("pointerdown", unlockAndPlay, { once: true });
          window.addEventListener("keydown", unlockAndPlay, { once: true });
        }
      });

    return () => {
      cancelled = true;
      removeUnlockListeners();
    };
  }, [src]);

  const handleToggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      await audio.play();
      setIsPlaying(true);
    } catch (error) {
      console.error("無法播放音訊：", error);
    }
  };

  return (
    <div className={`fixed top-2 right-2 z-50 ${className}`}>
      <audio
        ref={audioRef}
        src={src}
        loop={loop}
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <button
        type="button"
        onClick={handleToggle}
        aria-label={isPlaying ? "關閉背景音樂" : "播放背景音樂"}
        aria-pressed={isPlaying}
        className="flex h-10 w-10 items-center justify-center rounded-full
         text-white transition-all hover:scale-105 active:scale-95 cursor-pointer"
      >
        {isPlaying ? (
          /* 聲音開啟圖示 */
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        ) : (
          /* 聲音關閉 / 靜音圖示 */
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        )}
      </button>
    </div>
  );
}
