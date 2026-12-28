import { useEffect, useRef, useState, useCallback } from "react";

let ytApiPromise = null;
const loadYouTubeApi = () => {
  if (typeof window === "undefined") return Promise.reject(new Error("No window"));
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === "function") prevReady();
      resolve(window.YT);
    };
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      document.head.appendChild(tag);
    }
  });
  return ytApiPromise;
};

const formatSec = (sec) => {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
};

/**
 * Custom CineBook Inline Trailer Player
 * Plays YouTube trailers directly inside the page with custom cinema controls,
 * poster cover, scrub bar, volume, fullscreen, and zero forced redirect links.
 */
const TrailerPlayer = ({ videoId, title, posterUrl }) => {
  const shellRef = useRef(null);
  const mountRef = useRef(null);
  const playerRef = useRef(null);
  const pollRef = useRef(null);
  const hideTimerRef = useRef(null);

  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(90);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [embedError, setEmbedError] = useState(null);
  const [useNoCookie, setUseNoCookie] = useState(false);

  const clearTimers = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  // Reset player state whenever movie changes
  useEffect(() => {
    setStarted(false);
    setReady(false);
    setPlaying(false);
    setBuffering(false);
    setCurrentTime(0);
    setDuration(0);
    setEmbedError(null);
    setUseNoCookie(false);
    setShowControls(true);
    return () => {
      clearTimers();
      try {
        playerRef.current?.destroy?.();
      } catch {}
      playerRef.current = null;
    };
  }, [videoId]);

  const scheduleHide = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    setShowControls(true);
    hideTimerRef.current = setTimeout(() => {
      if (playerRef.current && playerRef.current.getPlayerState?.() === 1) {
        setShowControls(false);
      }
    }, 2600);
  }, []);

  // Initialize YouTube IFrame API when user hits Play
  useEffect(() => {
    if (!started || !videoId || !mountRef.current) return;
    let active = true;
    setBuffering(true);
    setEmbedError(null);

    loadYouTubeApi()
      .then((YT) => {
        if (!active || !mountRef.current) return;

        try {
          playerRef.current?.destroy?.();
        } catch {}

        // Create a fresh target div so React's reconciliation stays clean
        mountRef.current.innerHTML = "";
        const target = document.createElement("div");
        mountRef.current.appendChild(target);

        playerRef.current = new YT.Player(target, {
          videoId,
          host: useNoCookie ? "https://www.youtube-nocookie.com" : "https://www.youtube.com",
          playerVars: {
            autoplay: 1,
            controls: 0,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            iv_load_policy: 3,
            disablekb: 1,
            fs: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (e) => {
              if (!active) return;
              setReady(true);
              setBuffering(false);
              setDuration(e.target.getDuration?.() || 0);
              e.target.setVolume?.(volume);
              e.target.playVideo?.();

              if (pollRef.current) clearInterval(pollRef.current);
              pollRef.current = setInterval(() => {
                if (!playerRef.current) return;
                const ct = playerRef.current.getCurrentTime?.() || 0;
                const dur = playerRef.current.getDuration?.() || 0;
                setCurrentTime(ct);
                if (dur > 0) setDuration(dur);
              }, 250);
            },
            onStateChange: (e) => {
              if (!active) return;
              // 1=playing, 2=paused, 3=buffering, 0=ended
              if (e.data === 1) {
                setPlaying(true);
                setBuffering(false);
                scheduleHide();
              } else if (e.data === 2) {
                setPlaying(false);
                setBuffering(false);
                setShowControls(true);
              } else if (e.data === 3) {
                setBuffering(true);
              } else if (e.data === 0) {
                setPlaying(false);
                setBuffering(false);
                setShowControls(true);
              }
            },
            onError: (e) => {
              if (!active) return;
              setBuffering(false);
              // Automatically retry once with privacy-enhanced host before showing fallback
              if (!useNoCookie && (e.data === 101 || e.data === 150)) {
                setUseNoCookie(true);
                return;
              }
              setEmbedError(e.data);
            },
          },
        });
      })
      .catch(() => {
        if (active) {
          setBuffering(false);
          setEmbedError("api_load_failed");
        }
      });

    return () => {
      active = false;
      clearTimers();
    };
  }, [started, videoId, useNoCookie]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const togglePlay = () => {
    if (!started) {
      setStarted(true);
      return;
    }
    if (!playerRef.current || !ready) return;
    if (playing) {
      playerRef.current.pauseVideo?.();
    } else {
      playerRef.current.playVideo?.();
    }
    scheduleHide();
  };

  const handleSeek = (e) => {
    const next = Number(e.target.value);
    setCurrentTime(next);
    playerRef.current?.seekTo?.(next, true);
    scheduleHide();
  };

  const toggleMute = () => {
    if (!playerRef.current) return;
    if (muted) {
      playerRef.current.unMute?.();
      playerRef.current.setVolume?.(volume || 80);
      setMuted(false);
    } else {
      playerRef.current.mute?.();
      setMuted(true);
    }
    scheduleHide();
  };

  const handleVolume = (e) => {
    const next = Number(e.target.value);
    setVolume(next);
    setMuted(next === 0);
    if (playerRef.current) {
      if (next === 0) playerRef.current.mute?.();
      else {
        playerRef.current.unMute?.();
        playerRef.current.setVolume?.(next);
      }
    }
    scheduleHide();
  };

  const toggleFullscreen = () => {
    const el = shellRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      el.requestFullscreen?.();
    }
    scheduleHide();
  };

  if (!videoId) {
    return (
      <div className="cb-tp-shell d-flex align-items-center justify-content-center text-muted p-4">
        <div className="text-center">
          <i className="bi bi-film fs-1 opacity-50 d-block mb-2"></i>
          <span className="small fw-semibold">Trailer unavailable</span>
        </div>
      </div>
    );
  }

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={shellRef}
      className={`cb-tp-shell ${isFullscreen ? "is-fs" : ""}`}
      onMouseMove={started ? scheduleHide : undefined}
      onMouseLeave={() => playing && setShowControls(false)}
      onTouchStart={started ? scheduleHide : undefined}
    >
      {/* YouTube IFrame Mount */}
      <div ref={mountRef} className={`cb-tp-iframe-host ${started ? "active" : ""}`} />

      {/* Clickable Overlay (Prevents raw YouTube hover clutter & enables click/double-click) */}
      {started && !embedError && (
        <div
          className="cb-tp-click-shield"
          onClick={togglePlay}
          onDoubleClick={toggleFullscreen}
          aria-label={playing ? "Pause trailer" : "Play trailer"}
        />
      )}

      {/* Pre-play Cinema Poster Cover */}
      {!started && (
        <button type="button" className="cb-tp-cover" onClick={() => setStarted(true)} aria-label={`Play ${title} trailer`}>
          {posterUrl && <img src={posterUrl} alt={title} className="cb-tp-cover-img" />}
          <div className="cb-tp-cover-shade"></div>
          <div className="cb-tp-cover-center">
            <span className="cb-tp-big-play">
              <i className="bi bi-play-fill"></i>
            </span>
            <span className="cb-tp-cover-label">PLAY OFFICIAL TRAILER</span>
          </div>
          <div className="cb-tp-cover-badge">
            <i className="bi bi-badge-hd-fill me-1"></i>HD • AUDIO
          </div>
        </button>
      )}

      {/* Buffering Spinner */}
      {started && buffering && !embedError && (
        <div className="cb-tp-center-overlay">
          <div className="spinner-border text-danger" role="status"></div>
        </div>
      )}

      {/* Clean Fallback if Owner Blocks All Embeds */}
      {embedError && (
        <div className="cb-tp-fallback">
          {posterUrl && <img src={posterUrl} alt={title} className="cb-tp-fallback-bg" />}
          <div className="cb-tp-fallback-content">
            <i className="bi bi-exclamation-triangle-fill text-warning fs-2 mb-2"></i>
            <h6 className="fw-bold text-white mb-1">Trailer restricted for inline playback</h6>
            <p className="small text-white-50 mb-3">
              The publisher blocked embedding this specific upload. Try reloading the player.
            </p>
            <button
              type="button"
              className="cb-btn-primary py-2 px-4 small"
              onClick={() => {
                setEmbedError(null);
                setUseNoCookie((prev) => !prev);
                setStarted(false);
                setTimeout(() => setStarted(true), 60);
              }}
            >
              <i className="bi bi-arrow-clockwise"></i> Retry Player
            </button>
          </div>
        </div>
      )}

      {/* Custom Cinema Controls Bar */}
      {started && !embedError && (
        <div className={`cb-tp-controls ${showControls || !playing ? "visible" : ""}`}>
          <div className="cb-tp-progress-wrap">
            <div className="cb-tp-progress-track">
              <div className="cb-tp-progress-fill" style={{ width: `${progressPct}%` }}></div>
            </div>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={currentTime}
              onChange={handleSeek}
              className="cb-tp-seek"
              aria-label="Seek trailer"
            />
          </div>

          <div className="cb-tp-bar">
            <div className="d-flex align-items-center gap-2 gap-sm-3">
              <button type="button" className="cb-tp-btn" onClick={togglePlay} aria-label={playing ? "Pause" : "Play"}>
                <i className={`bi ${playing ? "bi-pause-fill" : "bi-play-fill"} fs-4`}></i>
              </button>

              <button type="button" className="cb-tp-btn" onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"}>
                <i
                  className={`bi ${
                    muted || volume === 0 ? "bi-volume-mute-fill" : volume < 50 ? "bi-volume-down-fill" : "bi-volume-up-fill"
                  } fs-5`}
                ></i>
              </button>

              <input
                type="range"
                min={0}
                max={100}
                value={muted ? 0 : volume}
                onChange={handleVolume}
                className="cb-tp-vol d-none d-sm-block"
                aria-label="Volume"
              />

              <span className="cb-tp-time">
                {formatSec(currentTime)} <span className="opacity-50">/</span> {formatSec(duration)}
              </span>
            </div>

            <div className="d-flex align-items-center gap-2">
              <span className="cb-tp-hd-pill d-none d-sm-inline-flex">CINEBOOK HD</span>
              <button
                type="button"
                className="cb-tp-btn"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
              >
                <i className={`bi ${isFullscreen ? "bi-fullscreen-exit" : "bi-fullscreen"}`}></i>
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .cb-tp-shell {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 9;
          background: #05060a;
          border-radius: 18px;
          overflow: hidden;
          user-select: none;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
        }
        .cb-tp-shell.is-fs {
          border-radius: 0;
          aspect-ratio: auto;
          height: 100vh;
          width: 100vw;
        }
        .cb-tp-iframe-host {
          position: absolute;
          inset: 0;
          opacity: 0;
          pointer-events: none;
        }
        .cb-tp-iframe-host.active {
          opacity: 1;
        }
        .cb-tp-iframe-host iframe {
          width: 100%;
          height: 100%;
          border: 0;
        }
        .cb-tp-click-shield {
          position: absolute;
          inset: 0;
          z-index: 3;
          cursor: pointer;
        }
        .cb-tp-cover {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          border: 0;
          padding: 0;
          background: #05060a;
          cursor: pointer;
          z-index: 4;
          overflow: hidden;
        }
        .cb-tp-cover-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s ease, filter 0.35s ease;
          filter: brightness(0.75);
        }
        .cb-tp-cover:hover .cb-tp-cover-img {
          transform: scale(1.04);
          filter: brightness(0.88);
        }
        .cb-tp-cover-shade {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at center, rgba(8,9,13,0.18) 0%, rgba(8,9,13,0.72) 100%);
        }
        .cb-tp-cover-center {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
        }
        .cb-tp-big-play {
          width: clamp(60px, 9vw, 86px);
          height: clamp(60px, 9vw, 86px);
          border-radius: 50%;
          background: linear-gradient(135deg, #ff1e29 0%, #c80812 100%);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: clamp(1.9rem, 3vw, 2.8rem);
          padding-left: 5px;
          box-shadow: 0 0 0 10px rgba(229, 9, 20, 0.22), 0 18px 40px rgba(229, 9, 20, 0.55);
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .cb-tp-cover:hover .cb-tp-big-play {
          transform: scale(1.1);
          box-shadow: 0 0 0 16px rgba(229, 9, 20, 0.26), 0 22px 48px rgba(229, 9, 20, 0.7);
        }
        .cb-tp-cover-label {
          font-family: var(--cb-font-display);
          font-size: clamp(10.5px, 1.5vw, 12.5px);
          font-weight: 900;
          letter-spacing: 2.2px;
          color: #fff;
          text-shadow: 0 4px 16px rgba(0, 0, 0, 0.8);
        }
        .cb-tp-cover-badge {
          position: absolute;
          top: 14px;
          right: 14px;
          background: rgba(8, 9, 13, 0.72);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.16);
          color: #f8fafc;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
          padding: 5px 10px;
          border-radius: 999px;
        }
        .cb-tp-center-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(0, 0, 0, 0.35);
          z-index: 4;
          pointer-events: none;
        }
        .cb-tp-fallback {
          position: absolute;
          inset: 0;
          z-index: 6;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          text-align: center;
        }
        .cb-tp-fallback-bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          filter: blur(10px) brightness(0.28);
        }
        .cb-tp-fallback-content {
          position: relative;
          max-width: 380px;
        }
        .cb-tp-controls {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 5;
          padding: 28px 14px 10px;
          background: linear-gradient(180deg, transparent 0%, rgba(5, 6, 10, 0.92) 70%);
          opacity: 0;
          transform: translateY(8px);
          transition: opacity 0.25s ease, transform 0.25s ease;
          pointer-events: none;
        }
        .cb-tp-controls.visible {
          opacity: 1;
          transform: translateY(0);
          pointer-events: auto;
        }
        .cb-tp-progress-wrap {
          position: relative;
          height: 18px;
          display: flex;
          align-items: center;
          margin-bottom: 4px;
        }
        .cb-tp-progress-track {
          position: absolute;
          left: 0;
          right: 0;
          height: 4px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.24);
          overflow: hidden;
        }
        .cb-tp-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #ff3a44 0%, #e50914 100%);
          border-radius: 999px;
        }
        .cb-tp-seek {
          position: relative;
          width: 100%;
          opacity: 0;
          cursor: pointer;
          height: 18px;
          margin: 0;
        }
        .cb-tp-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .cb-tp-btn {
          background: transparent;
          border: none;
          color: #fff;
          width: 34px;
          height: 34px;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.18s ease, color 0.18s ease;
        }
        .cb-tp-btn:hover {
          background: rgba(255, 255, 255, 0.14);
          color: #ff4750;
        }
        .cb-tp-vol {
          width: 78px;
          accent-color: #e50914;
          cursor: pointer;
        }
        .cb-tp-time {
          font-size: 12px;
          font-weight: 700;
          color: #e2e8f0;
          font-variant-numeric: tabular-nums;
        }
        .cb-tp-hd-pill {
          font-size: 9.5px;
          font-weight: 900;
          letter-spacing: 1px;
          color: #ff6b72;
          border: 1px solid rgba(229, 9, 20, 0.45);
          background: rgba(229, 9, 20, 0.16);
          padding: 3px 8px;
          border-radius: 6px;
        }
      `}</style>
    </div>
  );
};

export default TrailerPlayer;
