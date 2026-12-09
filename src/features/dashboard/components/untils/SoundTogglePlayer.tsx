"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

type SoundToggleProps = {
  /** 單首音訊路徑，或傳入陣列啟用多首輪播 */
  src?: string | string[];
  /** 是否在播放完畢後循環播放（多首時為列表循環，單首時為單曲循環） */
  loop?: boolean;
  /** 從哪一秒開始播放（預設 0） */
  startTime?: number;
  /** 音量大小，範圍 0 ~ 1（預設 1） */
  volume?: number;
  playTrigger?: number;
  className?: string;
};

export function SoundTogglePlayer({
  src = "/music/waltz.mp3",
  playTrigger = 0,
  loop = true,
  startTime = 0,
  volume = 1,
  className = "",
}: SoundToggleProps) {
  const playlist = useMemo(
    () => (Array.isArray(src) ? src.filter(Boolean) : src ? [src] : []),
    [src],
  );

  const clampedVolume = useMemo(
    () => Math.min(1, Math.max(0, volume)),
    [volume],
  );

  const safeStartTime = Math.max(0, startTime);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasAppliedStartRef = useRef(false);
  const userPausedRef = useRef(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const currentSrc = playlist[trackIndex] ?? "";
  const isSingleLoop = playlist.length === 1 && loop;

  // 切換歌單或起點秒數時，重設曲目與起點旗標
  useEffect(() => {
    setTrackIndex(0);
    hasAppliedStartRef.current = false;
    userPausedRef.current = false;
  }, [playlist, safeStartTime]);

  // 同步音量
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = clampedVolume;
    }
  }, [clampedVolume, currentSrc]);

  const seekToStartIfNeeded = () => {
    const audio = audioRef.current;
    if (!audio || safeStartTime <= 0 || hasAppliedStartRef.current) return;

    const applySeek = () => {
      if (!audioRef.current || hasAppliedStartRef.current) return;
      const duration = audioRef.current.duration;
      if (Number.isFinite(duration) && duration > 0) {
        audioRef.current.currentTime = Math.min(
          safeStartTime,
          Math.max(0, duration - 0.1),
        );
      } else {
        audioRef.current.currentTime = safeStartTime;
      }
      hasAppliedStartRef.current = true;
    };

    if (audio.readyState >= 1) {
      applySeek();
    } else {
      audio.addEventListener("loadedmetadata", applySeek, { once: true });
    }
  };

  // 預設直接嘗試播放；若被瀏覽器策略阻擋，改為靜音先跑並在首次互動時開聲播放
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSrc || userPausedRef.current) return;

    let cancelled = false;
    hasAppliedStartRef.current = false;
    audio.volume = clampedVolume;
    seekToStartIfNeeded();

    const removeUnlockListeners = () => {
      window.removeEventListener("pointerdown", unlockAndPlay, true);
      window.removeEventListener("keydown", unlockAndPlay, true);
      window.removeEventListener("touchstart", unlockAndPlay, true);
    };

    const unlockAndPlay = async () => {
      if (cancelled || !audioRef.current || userPausedRef.current) return;
      const target = audioRef.current;
      target.muted = false;
      target.volume = clampedVolume;
      seekToStartIfNeeded();

      try {
        await target.play();
        if (!cancelled) {
          setIsPlaying(true);
          removeUnlockListeners();
        }
      } catch {
        // 仍無法播放時保留監聽
      }
    };

    const attemptAutoPlay = async () => {
      try {
        audio.muted = false;
        await audio.play();
        if (!cancelled) {
          setIsPlaying(true);
        }
      } catch {
        if (cancelled || userPausedRef.current) return;

        try {
          audio.muted = true;
          await audio.play();
          if (!cancelled) {
            setIsPlaying(false);
          }
        } catch {
          if (!cancelled) {
            setIsPlaying(false);
          }
        }

        if (!cancelled) {
          window.addEventListener("pointerdown", unlockAndPlay, {
            once: true,
            capture: true,
          });
          window.addEventListener("keydown", unlockAndPlay, {
            once: true,
            capture: true,
          });
          window.addEventListener("touchstart", unlockAndPlay, {
            once: true,
            capture: true,
          });
        }
      }
    };

    attemptAutoPlay();

    return () => {
      cancelled = true;
      removeUnlockListeners();
    };
  }, [currentSrc, trackIndex, clampedVolume, safeStartTime]);

  const handleEnded = () => {
    if (playlist.length > 1) {
      const isLast = trackIndex === playlist.length - 1;
      if (!isLast || loop) {
        hasAppliedStartRef.current = false;
        setTrackIndex((prev) => (prev + 1) % playlist.length);
        return;
      }
    }
    setIsPlaying(false);
  };

  const handleToggle = async () => {
    const audio = audioRef.current;
    if (!audio || !currentSrc) return;

    if (!audio.paused && !audio.muted) {
      userPausedRef.current = true;
      audio.pause();
      setIsPlaying(false);
      return;
    }

    userPausedRef.current = false;
    audio.muted = false;
    audio.volume = clampedVolume;
    seekToStartIfNeeded();

    try {
      await audio.play();
      setIsPlaying(true);
    } catch (error) {
      console.error("無法播放音訊：", error);
    }
  };

  useEffect(() => {
    if (playTrigger === 0) return;
    const audio = audioRef.current;
    if (!audio) return;
  
    handleToggle();
  }, [playTrigger, startTime]);

  return (
    <div className={`fixed top-2 right-2 z-50 ${className}`}>
      <audio
        ref={audioRef}
        src={currentSrc}
        autoPlay
        loop={isSingleLoop}
        preload="auto"
        onPlay={() => {
          if (audioRef.current && !audioRef.current.muted) {
            setIsPlaying(true);
          }
        }}
        onPause={() => setIsPlaying(false)}
        onEnded={handleEnded}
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
            // width="22"
            // height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="w-6 h-6 md:w-9 md:h-9"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        ) : (
          /* 聲音關閉 / 靜音圖示 */
          <svg
            // width="22"
            // height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="w-6 h-6 md:w-9 md:h-9"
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
