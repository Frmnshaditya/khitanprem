import React, { useState, useEffect, useMemo, useRef } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { khitanData, WishEntry } from './data/khitanData';
import { gamelanAudio } from './utils/gamelanAudio';
import { SafeImage } from './components/SafeImage';
import { OpeningCover } from './components/OpeningCover';
import { MainHero } from './components/MainHero';
import { QuranicVerse } from './components/QuranicVerse';
import { ChildProfile } from './components/ChildProfile';
import { Countdown } from './components/Countdown';
import { EventDetails } from './components/EventDetails';
import { DressCode } from './components/DressCode';
import { LiveStreaming } from './components/LiveStreaming';
import { Gallery } from './components/Gallery';
import { Milestones } from './components/Milestones';
import { KhitanGift } from './components/KhitanGift';
import { RSVP } from './components/RSVP';
import { Closing } from './components/Closing';
import { MusicPlayer } from './components/MusicPlayer';
import { JavaneseForestBackdropSVG } from './components/JavaneseOrnaments';

const WISHES_STORAGE_KEY = 'rafka_khitan_wishes_v1';

function parseGuestNameFromUrl(): string {
  if (typeof window === 'undefined') return 'Tamu Undangan';
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('to') || params.get('dear') || params.get('kepada');
  if (!raw || !raw.trim()) return 'Tamu Undangan';
  return raw.trim();
}

export default function App() {
  const guestName = useMemo(() => parseGuestNameFromUrl(), []);

  const [coverPhase, setCoverPhase] = useState<'cover' | 'opening' | 'opened'>('cover');
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  const coverPhaseRef = useRef(coverPhase);
  const isMusicPlayingRef = useRef(isMusicPlaying);
  const manualPausedRef = useRef(false);
  const pausedByTabLeaveRef = useRef(false);

  useEffect(() => {
    coverPhaseRef.current = coverPhase;
  }, [coverPhase]);

  useEffect(() => {
    isMusicPlayingRef.current = isMusicPlaying;
  }, [isMusicPlaying]);

  useEffect(() => {
    const handleQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  useEffect(() => {
    gamelanAudio.preload();
    gamelanAudio.setPlaybackChangeListener((playing) => {
      setIsMusicPlaying(playing);
    });

    let cleanupGestureRetry: (() => void) | null = null;

    const clearGestureRetry = () => {
      if (cleanupGestureRetry) {
        cleanupGestureRetry();
        cleanupGestureRetry = null;
      }
    };

    const attachGestureRetry = () => {
      clearGestureRetry();
      const onResumeGesture = () => {
        clearGestureRetry();
        if (
          coverPhaseRef.current !== 'cover' &&
          !manualPausedRef.current &&
          !document.hidden
        ) {
          void gamelanAudio.start().then((ok) => {
            if (ok) {
              pausedByTabLeaveRef.current = false;
            }
            setIsMusicPlaying(ok);
          });
        }
      };
      window.addEventListener('pointerdown', onResumeGesture, {
        once: true,
        passive: true,
      });
      window.addEventListener('touchstart', onResumeGesture, {
        once: true,
        passive: true,
      });
      window.addEventListener('keydown', onResumeGesture, {
        once: true,
        passive: true,
      });
      cleanupGestureRetry = () => {
        window.removeEventListener('pointerdown', onResumeGesture);
        window.removeEventListener('touchstart', onResumeGesture);
        window.removeEventListener('keydown', onResumeGesture);
      };
    };

    const handleLeaveTab = () => {
      clearGestureRetry();
      if (
        isMusicPlayingRef.current ||
        gamelanAudio.isPlaying() ||
        pausedByTabLeaveRef.current
      ) {
        if (!manualPausedRef.current) {
          pausedByTabLeaveRef.current = true;
        }
        gamelanAudio.pause();
        setIsMusicPlaying(false);
      }
    };

    const handleReturnTab = () => {
      if (document.hidden || document.visibilityState === 'hidden') return;

      if (
        coverPhaseRef.current !== 'cover' &&
        pausedByTabLeaveRef.current &&
        !manualPausedRef.current
      ) {
        void gamelanAudio.start().then((ok) => {
          setIsMusicPlaying(ok);
          if (ok) {
            pausedByTabLeaveRef.current = false;
            clearGestureRetry();
          } else {
            attachGestureRetry();
          }
        });
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden || document.visibilityState === 'hidden') {
        handleLeaveTab();
      } else {
        handleReturnTab();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handleLeaveTab);
    window.addEventListener('pageshow', handleReturnTab);
    document.addEventListener('freeze', handleLeaveTab);
    document.addEventListener('resume', handleReturnTab);

    return () => {
      clearGestureRetry();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handleLeaveTab);
      window.removeEventListener('pageshow', handleReturnTab);
      document.removeEventListener('freeze', handleLeaveTab);
      document.removeEventListener('resume', handleReturnTab);
    };
  }, []);

  const [wishes, setWishes] = useState<WishEntry[]>(() => {
    try {
      const saved = window.localStorage.getItem(WISHES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WishEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to initial wishes
    }
    return khitanData.initialWishes;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(wishes));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishes]);

  const handleStartOpening = () => {
    setCoverPhase('opening');
    manualPausedRef.current = false;
    pausedByTabLeaveRef.current = false;
    try {
      gamelanAudio.setVolume(volume);
      setIsMusicPlaying(true);
      void gamelanAudio.start().then((ok) => {
        if (!ok) setIsMusicPlaying(false);
      });
    } catch {
      setIsMusicPlaying(false);
    }
  };

  const handleFinishOpening = () => {
    setCoverPhase('opened');
  };

  const handleToggleMusic = () => {
    try {
      if (isMusicPlaying || gamelanAudio.isPlaying()) {
        manualPausedRef.current = true;
        pausedByTabLeaveRef.current = false;
        gamelanAudio.pause();
        setIsMusicPlaying(false);
      } else {
        manualPausedRef.current = false;
        pausedByTabLeaveRef.current = false;
        void gamelanAudio.start().then((ok) => {
          setIsMusicPlaying(ok);
        });
      }
    } catch {
      setIsMusicPlaying(false);
    }
  };

  const handleVolumeChange = (nextVolume: number) => {
    setVolume(nextVolume);
    gamelanAudio.setVolume(nextVolume);
  };

  const handleAddWish = (entry: Omit<WishEntry, 'id' | 'createdAt'>) => {
    const newWish: WishEntry = {
      ...entry,
      id: `wish-${Date.now()}`,
      createdAt: 'Baru saja',
    };
    setWishes((prev) => [newWish, ...prev]);
  };

  const isHeroRevealed = coverPhase !== 'cover';
  const showCover = coverPhase !== 'opened';

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100dvh] w-full bg-[#2E1A10] lg:bg-[#472A1C] relative flex flex-col">
        {gmpQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        <div className="min-h-[100dvh] w-full relative flex flex-1">
          {/* Desktop Sticky Left Showcase Panel (58% width on lg+, hidden on mobile/tablet) */}
          <aside className="hidden lg:flex lg:w-[58%] fixed inset-y-0 left-0 z-10 overflow-hidden bg-[#2E1A10] flex-col justify-between">
          {/* Javanese Woodland + Batik Backdrop */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute inset-0 opacity-20">
              <JavaneseForestBackdropSVG className="w-full h-full" />
            </div>
            <div className="absolute inset-0 bg-jawa-pattern opacity-60" />
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 52% 45%, rgba(215, 187, 131, 0.18) 0%, rgba(46, 26, 16, 0.72) 56%, rgba(12, 6, 3, 0.94) 100%)',
              }}
            />
          </div>

          {/* Center Framed Royal Portrait of the Boy */}
          <div className="relative z-10 flex-1 flex items-center justify-center p-12">
            <div className="w-72 lg:w-80 aspect-[3/4] rounded-t-full rounded-b-[20px] bg-[#FAF6EC] p-3 border-2 border-[#D7BB83]/85 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
              <div className="w-full h-full rounded-t-full rounded-b-[14px] overflow-hidden border border-[#A38C5E]/35 bg-[#FFFFFF] flex items-center justify-center">
                <SafeImage
                  src={khitanData.childPhoto}
                  alt={`${khitanData.child.fullName} Adat Jawa`}
                  className="w-full h-full object-contain pt-3"
                  fallbackTitle={khitanData.childTitle}
                />
              </div>
            </div>
          </div>

          <div className="relative z-10 p-10 lg:p-14 text-left bg-gradient-to-t from-[#000000]/80 via-[#000000]/35 to-transparent">
            <p className="font-parisienne text-[30px] font-medium text-[#D7BB83] leading-snug">
              {khitanData.eventTypeTitle}
            </p>
            <h1 className="font-cormorant text-[38px] font-semibold uppercase tracking-wide text-[#FFFFFF] mt-1 leading-tight">
              {khitanData.child.fullName}
            </h1>
            <p className="font-poppins text-[14px] font-semibold text-[#FFFFFF]/90 mt-1.5">
              {khitanData.eventDateDisplay}
            </p>
          </div>
        </aside>

        {/* Right Scrollable Invitation Column (42% on lg+ desktop, centered 520px on tablet, 100% on mobile) */}
        <div className="w-full md:max-w-[520px] md:mx-auto lg:max-w-none lg:mx-0 lg:w-[42%] lg:ml-[58%] min-h-[100dvh] relative z-20 bg-[#472A1C] shadow-[0_0_40px_rgba(0,0,0,0.45)] lg:shadow-[-12px_0_40px_rgba(0,0,0,0.45)]">
          <main>
            <MainHero isRevealed={isHeroRevealed} />
            <QuranicVerse />
            <ChildProfile />
            <Countdown />
            <EventDetails />
            <DressCode />
            <LiveStreaming />
            <Gallery />
            <Milestones />
            <KhitanGift />
            <RSVP
              defaultGuestName={guestName}
              wishes={wishes}
              onAddWish={handleAddWish}
            />
          </main>

          <Closing />
        </div>

        {/* Opening Cover Overlay */}
        <AnimatePresence>
          {showCover && (
            <OpeningCover
              key="opening-cover"
              guestName={guestName}
              onStartOpening={handleStartOpening}
              onFinishOpening={handleFinishOpening}
            />
          )}
        </AnimatePresence>

        <MusicPlayer
          visible={coverPhase !== 'cover'}
          isPlaying={isMusicPlaying}
          volume={volume}
          onTogglePlay={handleToggleMusic}
          onVolumeChange={handleVolumeChange}
        />
      </div>
    </div>
    </MotionConfig>
  );
}
