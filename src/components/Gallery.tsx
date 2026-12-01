import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { khitanData } from '../data/khitanData';
import { SafeImage } from './SafeImage';
import { JavaneseDivider } from './JavaneseOrnaments';

const REVEAL_EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];
const LIGHTBOX_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const Gallery: React.FC = () => {
  const photos = khitanData.gallery;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState<number>(0);

  const closeLightbox = useCallback(() => setActiveIndex(null), []);

  const showPrev = useCallback(() => {
    setDirection(-1);
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + photos.length) % photos.length
    );
  }, [photos.length]);

  const showNext = useCallback(() => {
    setDirection(1);
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % photos.length
    );
  }, [photos.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex, closeLightbox, showPrev, showNext]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <section
      id="galeri"
      className="relative w-full py-12 px-4 sm:px-6 bg-[#472A1C] text-[#FFFFFF] overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0 bg-jawa-pattern opacity-30 mix-blend-multiply" />

      <div className="relative z-10 max-w-md mx-auto">
        <motion.div
          className="text-center mb-6"
          initial={{ opacity: 0, y: 40, scale: 0.94 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 1.0, ease: REVEAL_EASE }}
        >
          <h2 className="font-parisienne text-[34px] sm:text-[38px] text-[#FFFFFF] leading-tight">
            Galeri &amp; Momen
          </h2>
          <JavaneseDivider light className="mt-2 mb-0" />
        </motion.div>

        {/* Featured Full-Length Khitanan Portrait Card */}
        <motion.div
          className="mb-2.5"
          initial={{ opacity: 0, y: 50, scale: 0.93 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 1.0, ease: REVEAL_EASE }}
        >
          <button
            type="button"
            onClick={() => {
              setDirection(0);
              setActiveIndex(0);
            }}
            className="w-full aspect-[4/5] overflow-hidden rounded-[14px] border border-[#D7BB83]/50 bg-[#FAF6EC] cursor-pointer group block shadow-xl"
          >
            <SafeImage
              src={photos[0].src}
              alt={photos[0].alt}
              className={`w-full h-full transition-transform duration-700 group-hover:scale-105 ${photos[0].imageClassName || 'object-contain bg-[#FAF6EC] p-3'}`}
            />
          </button>
        </motion.div>

        {/* 2-Column Editorial Detail Pair */}
        <motion.div
          className="grid grid-cols-2 gap-2.5"
          initial={{ opacity: 0, y: 50, scale: 0.93 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 1.0, delay: 0.1, ease: REVEAL_EASE }}
        >
          {[1, 2].map((idx) => (
            <button
              key={photos[idx].id}
              type="button"
              onClick={() => {
                setDirection(0);
                setActiveIndex(idx);
              }}
              className="aspect-[3/4] overflow-hidden rounded-[12px] border border-[#D7BB83]/45 bg-[#FAF6EC] cursor-pointer group shadow-lg"
            >
              <SafeImage
                src={photos[idx].src}
                alt={photos[idx].alt}
                className={`w-full h-full transition-transform duration-700 group-hover:scale-110 ${photos[idx].imageClassName || 'object-cover'}`}
              />
            </button>
          ))}
        </motion.div>
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {activePhoto && activeIndex !== null && (
          <motion.div
            key="gallery-lightbox"
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#000000]/95 backdrop-blur-sm p-4 sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.28 } }}
            onClick={closeLightbox}
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.caption}
          >
            <div
              className="w-full max-w-4xl flex items-center justify-between text-[#FFFFFF] mb-4 z-10"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="font-poppins text-xs tracking-widest text-[#D7BB83] tabular-nums">
                {activeIndex + 1} / {photos.length}
              </p>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Tutup galeri"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#D7BB83]/45 bg-[#472A1C] text-[#FFFFFF] hover:bg-[#5C4324] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              className="relative w-full max-w-4xl flex-1 flex items-center justify-center min-h-0"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={showPrev}
                aria-label="Foto sebelumnya"
                className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#D7BB83]/45 bg-[#472A1C]/90 text-[#FFFFFF] hover:bg-[#5C4324] mr-4 shrink-0 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="relative w-full h-full max-h-[72vh] flex items-center justify-center overflow-hidden">
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={activePhoto.id}
                    custom={direction}
                    initial={{ opacity: 0, x: direction >= 0 ? 45 : -45, scale: 0.96 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: direction >= 0 ? -45 : 45, scale: 0.96 }}
                    transition={{ duration: 0.35, ease: LIGHTBOX_EASE }}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.25}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -55) showNext();
                      else if (info.offset.x > 55) showPrev();
                    }}
                    className="max-h-[72vh] max-w-full rounded-[12px] overflow-hidden border border-[#D7BB83]/40 bg-[#FAF6EC] p-2 shadow-2xl touch-pan-y"
                  >
                    <SafeImage
                      src={activePhoto.src}
                      alt={activePhoto.alt}
                      className="max-h-[68vh] w-auto max-w-full object-contain select-none pointer-events-none"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={showNext}
                aria-label="Foto berikutnya"
                className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#D7BB83]/45 bg-[#472A1C]/90 text-[#FFFFFF] hover:bg-[#5C4324] ml-4 shrink-0 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div
              className="w-full max-w-xl mt-4 text-center z-10"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="font-cormorant text-lg text-[#FFFFFF]">{activePhoto.caption}</p>
              <div className="flex sm:hidden items-center justify-center gap-6 mt-3">
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Foto sebelumnya"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#D7BB83]/45 bg-[#472A1C] text-[#FFFFFF]"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Foto berikutnya"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#D7BB83]/45 bg-[#472A1C] text-[#FFFFFF]"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
