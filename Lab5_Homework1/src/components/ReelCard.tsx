import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Pause, Play, ShieldAlert, ThumbsUp, Volume2, VolumeX } from 'lucide-react';
import type { TelemetryReelItem } from '../data/telemetryReels';
import { RecoilTelemetryHud } from './RecoilTelemetryHud';

export function ReelCard({
  reel,
  isEndorsed,
  onEndorse,
}: {
  reel: TelemetryReelItem;
  isEndorsed: boolean;
  onEndorse: (id: string) => Promise<{ status: number; message?: string }>;
}) {
  const containerRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const video = videoRef.current;
        if (!video) return;
        if (entry?.isIntersecting) {
          video
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => {
              setMuted(true);
              setIsPlaying(false);
            });
        } else {
          video.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.75 }
    );

    const node = containerRef.current;
    if (node) observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setMuted(true);
          setIsPlaying(false);
        });
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleEndorseClick = async () => {
    if (submitting) return;
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const result = await onEndorse(reel._id);
      if (result.status === 409) {
        setStatusMsg('Already endorsed (409 idempotent guard)');
      } else if (result.status >= 400) {
        setStatusMsg(result.message || 'Endorsement failed');
      } else {
        setStatusMsg('Petition endorsed (+1 atomic $inc)');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <article ref={containerRef} className="reel-slide" aria-label={reel.title}>
      <video
        ref={videoRef}
        className="reel-video"
        src={reel.videoUrl}
        muted={muted}
        loop
        playsInline
        preload="metadata"
      />

      <div className="reel-overlay-top">
        <span className="player-pill">{reel.player}</span>
        <span className="stage-pill">{reel.stage}</span>
        <span className="ban-pill">Ban Log: {reel.banTimestampIso}</span>
      </div>

      <div className="reel-overlay-bottom">
        <h2 className="reel-title">{reel.title}</h2>

        <RecoilTelemetryHud
          telemetry={{
            fps: reel.fps,
            verticalRecoilDeg: reel.verticalRecoilDeg,
            syncOffsetMs: reel.syncOffsetMs,
          }}
          zone={reel.zone}
          tickerText={`#JusticeForHimassTanVuu • ${reel.player} • ${reel.stage} • 60fps Handcam Verified • `}
        />

        <div className="reel-controls">
          <button
            type="button"
            className="touch-btn"
            aria-pressed={isPlaying}
            aria-label="Toggle reel playback"
            onClick={togglePlayback}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            className="touch-btn"
            aria-pressed={!muted}
            aria-label="Toggle audio mute"
            onClick={() => setMuted((m) => !m)}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            <span>{muted ? 'Muted' : 'Sound'}</span>
          </button>

          <button
            type="button"
            className="touch-btn endorse-btn"
            aria-pressed={isEndorsed}
            disabled={submitting}
            onClick={handleEndorseClick}
          >
            {isEndorsed ? <CheckCircle2 size={18} /> : <ThumbsUp size={18} />}
            <span>Endorse ({reel.endorsements})</span>
          </button>
        </div>

        {statusMsg && (
          <p className="endorse-status" role="status">
            <ShieldAlert size={14} /> {statusMsg}
          </p>
        )}
      </div>
    </article>
  );
}
