import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Mail } from 'lucide-react';
import { khitanData } from '../data/khitanData';
import { PixelOrnamentAssembly } from './PixelOrnamentAssembly';
import { SafeImage } from './SafeImage';

interface OpeningCoverProps {
  guestName: string;
  onStartOpening: () => void;
  onFinishOpening: () => void;
}

const EXIT_EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];
const ENTRANCE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const OpeningCover: React.FC<OpeningCoverProps> = ({
  guestName,
  onStartOpening,
  onFinishOpening,
}) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflowY;
    const prevHtmlOverflow = document.documentElement.style.overflowY;
    document.body.style.overflowY = 'hidden';
    document.documentElement.style.overflowY = 'hidden';

    return () => {
      document.body.style.overflowY = prevBodyOverflow || 'unset';
      document.documentElement.style.overflowY = prevHtmlOverflow || 'unset';
    };
  }, []);

  const handleOpenClick = () => {
    if (isExiting) return;
    document.body.style.overflowY = 'unset';
    document.documentElement.style.overflowY = 'unset';
    setIsExiting(true);
    onStartOpening();

    window.setTimeout(() => {
      onFinishOpening();
    }, 850);
  };

  return (
    <motion.div
      id="cover-overlay"
      className="fixed inset-y-0 right-0 w-full lg:w-[42%] z-[90] pointer-events-auto min-h-[100dvh] h-[100dvh] overflow-y-auto overflow-x-hidden flex flex-col justify-between bg-[#3E2417] select-none"
      initial={{ y: '0%', opacity: 1 }}
      animate={
        isExiting
          ? { y: '-100%', opacity: 0 }
          : { y: '0%', opacity: 1 }
      }
      exit={{ y: '-100%', opacity: 0 }}
      transition={{ duration: 0.85, ease: EXIT_EASE }}
      role="dialog"
      aria-modal="true"
      aria-label="Sampul Undangan Walimatul Khitan"
    >
      {/* Subtle Javanese Batik Pattern + Warm Radial Glow */}
      <div className="pointer-events-none absolute inset-0 bg-jawa-pattern opacity-65" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, rgba(215, 187, 131, 0.22) 0%, rgba(71, 42, 28, 0.72) 55%, rgba(26, 14, 9, 0.94) 100%)',
        }}
      />

      {/* Top Crest Ornament (4.0s Pixel Assembly) + Title Block */}
      <div className="relative z-10 w-full max-w-md mx-auto pt-[max(1.25rem,env(safe-area-inset-top))] sm:pt-7 px-5 text-center flex flex-col items-center shrink-0">
        <motion.div
          animate={
            isExiting
              ? { opacity: 0, y: -16, scale: 0.9 }
              : { opacity: 1, y: 0, scale: 1 }
          }
          transition={{ duration: 0.45, ease: EXIT_EASE }}
          className="mb-1.5 sm:mb-2 w-36 sm:w-44"
          style={{ width: 'min(38vw, 176px, calc(15dvh * 552 / 206))' }}
        >
          <PixelOrnamentAssembly
            imageSrc="/assets/aistudio/image_6ae5ff1e.png"
            alt="Ornamen Mahkota Ukiran Jawa"
            started={true}
            startDelayMs={60}
            className="w-full aspect-[552/206] cursor-pointer"
          />
        </motion.div>

        <motion.div
          animate={isExiting ? { opacity: 0, y: -16 } : { opacity: 1, y: 0 }}
          transition={{ duration: isExiting ? 0.45 : 0.4, ease: EXIT_EASE }}
          className="flex flex-col items-center"
        >
          {/* "Walimatul Khitan" calligraphic ink-wipe & soft rise */}
          <motion.p
            className="font-parisienne text-[clamp(21px,5.8vw,27px)] text-[#D7BB83] leading-tight drop-shadow-[0_2px_10px_rgba(215,187,131,0.35)]"
            initial={{
              opacity: 0,
              y: 12,
              filter: 'blur(4px)',
              clipPath: 'inset(0 100% 0 0)',
            }}
            animate={
              isExiting
                ? { opacity: 0, y: -10, filter: 'blur(2px)', clipPath: 'inset(0 0% 0 0)' }
                : {
                    opacity: 1,
                    y: 0,
                    filter: 'blur(0px)',
                    clipPath: 'inset(0 0% 0 0)',
                  }
            }
            transition={{
              duration: isExiting ? 0.35 : 1.05,
              delay: isExiting ? 0 : 0.45,
              ease: ENTRANCE_EASE,
            }}
          >
            {khitanData.eventTypeTitle}
          </motion.p>

          {/* Subtle center-out golden hairline accent */}
          <motion.div
            aria-hidden="true"
            className="w-28 h-[1px] my-1 bg-gradient-to-r from-transparent via-[#D7BB83]/75 to-transparent origin-center"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={isExiting ? { scaleX: 0, opacity: 0 } : { scaleX: 1, opacity: 0.85 }}
            transition={{
              duration: isExiting ? 0.3 : 0.75,
              delay: isExiting ? 0 : 0.95,
              ease: ENTRANCE_EASE,
            }}
          />

          {/* "MUHAMMAD RAFKA" staggered character-by-character royal entrance + golden glint */}
          <motion.h1
            aria-label={khitanData.childTitle}
            className="font-cormorant text-[clamp(21px,5.8vw,28px)] font-semibold uppercase tracking-wider text-[#FFFFFF] mt-0.5 flex flex-wrap items-center justify-center"
            animate={
              isExiting
                ? { opacity: 0 }
                : {
                    opacity: 1,
                    textShadow: [
                      '0 0 0px rgba(215,187,131,0)',
                      '0 0 18px rgba(255,224,130,0.75)',
                      '0 2px 10px rgba(0,0,0,0.45)',
                    ],
                  }
            }
            transition={{
              opacity: { duration: 0.35 },
              textShadow: { duration: 1.0, delay: 3.15, ease: 'easeInOut' },
            }}
          >
            {khitanData.childTitle.split('').map((char, idx) => (
              <motion.span
                key={`${char}-${idx}`}
                aria-hidden="true"
                className="inline-block"
                initial={{ opacity: 0, y: 16, scale: 0.85, filter: 'blur(5px)' }}
                animate={
                  isExiting
                    ? { opacity: 0, y: -12, filter: 'blur(3px)' }
                    : { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
                }
                transition={{
                  duration: isExiting ? 0.3 : 0.55,
                  delay: isExiting ? 0 : 1.05 + idx * 0.055,
                  ease: ENTRANCE_EASE,
                }}
              >
                {char === ' ' ? '\u00A0' : char}
              </motion.span>
            ))}
          </motion.h1>
        </motion.div>
      </div>

      {/* Center Arched Javanese Portrait Frame */}
      <motion.div
        className="relative z-10 w-full max-w-md mx-auto flex flex-col items-center justify-center px-8 py-3 my-auto shrink-0"
        initial={{ opacity: 0, scale: 0.92, y: 16 }}
        animate={isExiting ? { opacity: 0, scale: 0.95 } : { opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.75, delay: isExiting ? 0 : 0.26, ease: ENTRANCE_EASE }}
      >
        <div
          className="relative aspect-[3/4] rounded-t-full rounded-b-[18px] bg-[#FAF6EC] p-2 border-2 border-[#D7BB83]/85 shadow-[0_18px_45px_rgba(0,0,0,0.55)]"
          style={{ width: 'min(46vw, 196px, calc(33dvh * 3 / 4))' }}
        >
          <div className="w-full h-full rounded-t-full rounded-b-[12px] overflow-hidden border border-[#A38C5E]/40 bg-[#FFFFFF] flex items-center justify-center">
            <SafeImage
              src={khitanData.childPhoto}
              alt={`Potret ${khitanData.child.fullName}`}
              className="w-full h-full object-contain pt-2"
              fallbackTitle={khitanData.childTitle}
            />
          </div>
        </div>
      </motion.div>

      {/* Bottom Guest Salutation & Buka Undangan Button */}
      <motion.div
        className="relative z-10 w-full max-w-md mx-auto pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+1rem))] sm:pb-9 px-8 text-center flex flex-col items-center shrink-0"
        initial={{ opacity: 0, y: 20 }}
        animate={isExiting ? { opacity: 0, y: 20 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: isExiting ? 0 : 0.34, ease: ENTRANCE_EASE }}
      >
        <p className="font-poppins text-[12px] text-[#FFFFFF]/90 tracking-wide">
          Kepada Yth:
        </p>

        <p
          id="namatamu"
          className="font-cormorant text-[24px] sm:text-[25px] font-medium text-[#FFFFFF] mt-1 mb-4 break-words max-w-xs"
        >
          {guestName}
        </p>

        <motion.button
          id="btnOpens"
          type="button"
          onClick={handleOpenClick}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.95 }}
          className="btn-divit-gold inline-flex items-center justify-center gap-2 px-[30px] py-[10px] min-h-[42px] rounded-[20px] border border-[#FFFFFF] font-poppins text-[12px] font-medium text-[#FFFFFF] shadow-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]"
        >
          <Mail className="w-3.5 h-3.5 shrink-0" />
          <span className="whitespace-nowrap">Buka Undangan</span>
        </motion.button>
      </motion.div>
    </motion.div>
  );
};
