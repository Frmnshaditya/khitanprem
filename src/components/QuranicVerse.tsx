import React from 'react';
import { motion } from 'motion/react';
import { khitanData } from '../data/khitanData';
import { JawaMotifTop, JavaneseDivider } from './JavaneseOrnaments';
import { SafeImage } from './SafeImage';

const REVEAL_EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

export const QuranicVerse: React.FC = () => {
  return (
    <section
      id="ayat"
      className="relative w-full py-12 px-5 sm:px-7 overflow-hidden"
      style={{
        backgroundImage: 'radial-gradient(at center center, #92614B 0%, #472A1C 80%)',
      }}
    >
      {/* Subtle Batik Pattern Overlay */}
      <div className="pointer-events-none absolute inset-0 bg-jawa-pattern opacity-35 mix-blend-multiply" />

      <div className="relative z-10 max-w-md mx-auto">
        {/* Overlapping Arched Studio Portrait of Khitanan Boy */}
        <motion.div
          className="relative z-10 mx-4 -mb-12 rounded-[20px] overflow-hidden shadow-[0_14px_34px_rgba(0,0,0,0.45)] border-2 border-[#D7BB83]/75 bg-[#FAF6EC] p-3 aspect-[4/5]"
          initial={{ opacity: 0, y: 60, scale: 0.93 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 1.0, ease: REVEAL_EASE }}
        >
          <div className="w-full h-full rounded-[14px] overflow-hidden border border-[#A38C5E]/35 bg-[#FFFFFF] flex items-center justify-center">
            <SafeImage
              src={khitanData.childPhoto}
              alt={`${khitanData.child.fullName} dalam busana koko dan sarung batik Jawa`}
              className="w-full h-full object-contain pt-2"
              fallbackTitle={khitanData.childTitle}
            />
          </div>
        </motion.div>

        {/* Ivory Quranic Verse Card */}
        <motion.div
          className="relative bg-jawa-ivory-motif rounded-[20px] pt-16 pb-10 px-6 sm:px-8 text-center"
          style={{
            boxShadow: '0px 0px 10px 0px rgba(0, 0, 0, 0.5) inset',
          }}
          initial={{ opacity: 0, y: 60, scale: 0.93 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 1.0, delay: 0.1, ease: REVEAL_EASE }}
        >
          <JawaMotifTop className="w-full h-12 mx-auto mb-3 opacity-80" />

          {/* Monogram Initial: R with Javanese divider */}
          <div className="flex flex-col items-center justify-center mb-4">
            <span className="font-cormorant text-[44px] sm:text-[50px] font-medium text-[#D7BB83] leading-none">
              {khitanData.child.initial}
            </span>
            <JavaneseDivider className="my-2" />
          </div>

          <p
            dir="rtl"
            lang="ar"
            className="font-serif text-[17px] sm:text-[19px] leading-[1.9] text-[#000000] mb-4"
          >
            {khitanData.quranicVerse.arabic}
          </p>

          <p className="font-cormorant text-[14.5px] leading-relaxed text-[#000000]">
            {khitanData.quranicVerse.translation}
          </p>

          <p className="font-cormorant text-[16px] font-semibold text-[#000000] mt-4">
            {khitanData.quranicVerse.reference}
          </p>
        </motion.div>
      </div>
    </section>
  );
};
