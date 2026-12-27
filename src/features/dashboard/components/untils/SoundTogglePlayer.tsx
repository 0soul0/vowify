"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type SoundToggleProps = {
  /** 單首音訊路徑，或傳入陣列啟用多首輪播 */
  src?: string | string[];
  /** 是否在播放完畢後循環播放（多首時為列表循環，單首時為單曲循環） */
  loop?: boolean;
  /** 從哪一秒開始播放（預設 0） */
  startTime?: number;
  /** 音量大小，範圍 0 ~ 1（預設 1） */
  volume?: number;
  playTrigger?: boolean;
  className?: string;
};

export function SoundTogglePlayer({
  src = "/music/waltz.mp3",
  playTrigger,
  loop = true,
  startTime = 0,
  volume = 1,
  className = "",
}: SoundToggleProps) {
  const playlistKey = useMemo(
    () =>
      JSON.stringify(
        Array.isArray(src) ? src.filter(Boolean) : src ? [src] : [],
      ),
    [src],
  );

  const playlist = useMemo<string[]>(
    () => JSON.parse(playlistKey),
    [playlistKey],
  );

  const clampedVolume = useMemo(
    () => Math.min(1, Math.max(0, volume)),
    [volume],
  );

  const safeStartTime = Math.max(0, startTime);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const hasAppliedStartRef = useRef(false);
  const pendingSeekHandlerRef = useRef<(() => void) | null>(null);
  const userPausedRef = useRef(false);
  const unlockHandlerRef = useRef<((event?: Event) => void) | null>(null);
  const prevPlayTriggerRef = useRef(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const currentSrc = playlist[trackIndex] ?? "";
  const isSingleLoop = playlist.length === 1 && loop;

  const clearPendingSeek = useCallback(() => {
    const audio = audioRef.current;
    const handler = pendingSeekHandlerRef.current;
    if (audio && handler) {
      audio.removeEventListener("loadedmetadata", handler);
    }
    pendingSeekHandlerRef.current = null;
  }, []);

  const removeUnlockListeners = useCallback(() => {
    const handler = unlockHandlerRef.current;
    if (!handler) return;
    window.removeEventListener("touchend", handler, true);
    window.removeEventListener("click", handler, true);
    window.removeEventListener("keydown", handler, true);
    unlockHandlerRef.current = null;
  }, []);

  // 切換歌單或起點秒數時，重設曲目與起點旗標
  useEffect(() => {
    setTrackIndex(0);
    hasAppliedStartRef.current = false;
    userPausedRef.current = false;
    clearPendingSeek();
  }, [playlistKey, safeStartTime, clearPendingSeek]);

  // 同步音量
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = clampedVolume;
    }
  }, [clampedVolume, currentSrc]);

  const seekToStartIfNeeded = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || safeStartTime <= 0 || hasAppliedStartRef.current) return;

    const applySeek = () => {
      pendingSeekHandlerRef.current = null;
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
      clearPendingSeek();
      applySeek();
    } else if (!pendingSeekHandlerRef.current) {
      pendingSeekHandlerRef.current = applySeek;
      audio.addEventListener("loadedmetadata", applySeek, { once: true });
    }
  }, [safeStartTime, clearPendingSeek]);

  const attachUnlockListeners = useCallback(
    (isCancelled?: () => boolean) => {
      if (unlockHandlerRef.current) return;

      const unlockAndPlay = async (event?: Event) => {
        if (isCancelled?.() || !audioRef.current || userPausedRef.current) {
          return;
        }
        // 點擊開關按鈕本身時，交由按鈕 onClick (handleToggle) 處理，避免重複切換
        if (
          event?.target instanceof Node &&
          buttonRef.current?.contains(event.target)
        ) {
          return;
        }

        const target = audioRef.current;
        target.muted = false;
        target.volume = clampedVolume;
        seekToStartIfNeeded();

        try {
          await target.play();
          if (!isCancelled?.() && !target.paused && !target.muted) {
            setIsPlaying(true);
            removeUnlockListeners();
          }
        } catch {
          if (!isCancelled?.()) {
            setIsPlaying(false);
          }
        }
      };

      unlockHandlerRef.current = unlockAndPlay;
      // 行動端（尤其 iOS Safari）僅在 touchend / click 等有效手勢內允許有聲播放，且不可設 once: true 避免失敗後失去監聽
      window.addEventListener("touchend", unlockAndPlay, { capture: true });
      window.addEventListener("click", unlockAndPlay, { capture: true });
      window.addEventListener("keydown", unlockAndPlay, { capture: true });
    },
    [clampedVolume, seekToStartIfNeeded, removeUnlockListeners],
  );

  // 預設嘗試直接有聲播放；若被瀏覽器阻擋，保留有效手勢監聽等待首次互動開聲播放
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSrc || userPausedRef.current) return;

    let cancelled = false;
    hasAppliedStartRef.current = false;
    clearPendingSeek();
    audio.volume = clampedVolume;
    seekToStartIfNeeded();
    attachUnlockListeners(() => cancelled);

    const attemptAutoPlay = async () => {
      try {
        audio.muted = false;
        await audio.play();
        if (!cancelled && !audio.paused && !audio.muted) {
          setIsPlaying(true);
          removeUnlockListeners();
          return;
        }
      } catch {
        // 被瀏覽器自動播放策略阻擋，改由使用者手勢解鎖
      }

      if (cancelled || userPausedRef.current) return;
      setIsPlaying(false);
    };

    attemptAutoPlay();

    return () => {
      cancelled = true;
      clearPendingSeek();
      removeUnlockListeners();
    };
  }, [
    currentSrc,
    trackIndex,
    clampedVolume,
    safeStartTime,
    clearPendingSeek,
    seekToStartIfNeeded,
    attachUnlockListeners,
    removeUnlockListeners,
  ]);

  const handleEnded = () => {
    if (playlist.length > 1) {
      const isLast = trackIndex === playlist.length - 1;
      if (!isLast || loop) {
        hasAppliedStartRef.current = false;
        clearPendingSeek();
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
      removeUnlockListeners();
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
      if (!audio.paused && !audio.muted) {
        setIsPlaying(true);
        removeUnlockListeners();
      } else {
        setIsPlaying(false);
      }
    } catch (error) {
      setIsPlaying(false);
      console.error("無法播放音訊：", error);
    }
  };

  useEffect(() => {
    const triggered = Boolean(playTrigger);
    const wasTriggered = prevPlayTriggerRef.current;
    prevPlayTriggerRef.current = triggered;
    if (!triggered || wasTriggered) return;

    const audio = audioRef.current;
    if (!audio || !currentSrc) return;

    userPausedRef.current = false;

    if (!audio.paused && !audio.muted) {
      setIsPlaying(true);
      removeUnlockListeners();
      return;
    }

    let cancelled = false;
    audio.muted = false;
    audio.volume = clampedVolume;
    seekToStartIfNeeded();

    audio
      .play()
      .then(() => {
        if (!cancelled && !audio.paused && !audio.muted) {
          setIsPlaying(true);
          removeUnlockListeners();
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIsPlaying(false);
          attachUnlockListeners(() => cancelled);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    playTrigger,
    currentSrc,
    clampedVolume,
    seekToStartIfNeeded,
    attachUnlockListeners,
    removeUnlockListeners,
  ]);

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
        onVolumeChange={() => {
          if (audioRef.current) {
            setIsPlaying(!audioRef.current.paused && !audioRef.current.muted);
          }
        }}
        onEnded={handleEnded}
      />

      <button
        ref={buttonRef}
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
