import React from 'react';
import { motion } from 'motion/react';
import { khitanData } from '../data/khitanData';
import { SafeImage } from './SafeImage';
import { JavaneseDivider, JavaneseForestBackdropSVG } from './JavaneseOrnaments';

const REVEAL_EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

export const Closing: React.FC = () => {
  return (
    <footer
      id="penutup"
      className="relative min-h-[85dvh] w-full flex flex-col justify-between overflow-hidden bg-[#2C180E] text-[#FFFFFF]"
    >
      {/* Rich Javanese Sogan & Batik Closing Backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 opacity-20">
          <JavaneseForestBackdropSVG className="w-full h-full" />
        </div>
        <div className="absolute inset-0 bg-jawa-pattern opacity-45" />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(180deg, rgba(44,24,14,0.6) 0%, rgba(20,10,6,0.92) 100%)',
          }}
        />
      </div>

      {/* Arched Portrait Frame */}
      <motion.div
        className="relative z-10 pt-14 px-6 flex justify-center"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.9, ease: REVEAL_EASE }}
      >
        <div className="w-40 sm:w-48 aspect-[3/4] rounded-t-full rounded-b-[16px] bg-[#FAF6EC] p-2 border-2 border-[#D7BB83]/80 shadow-2xl">
          <div className="w-full h-full rounded-t-full rounded-b-[10px] overflow-hidden bg-[#FFFFFF] flex items-center justify-center">
            <SafeImage
              src={khitanData.childPhoto}
              alt={`${khitanData.child.fullName} berbusana Jawa`}
              className="w-full h-full object-contain pt-2"
              fallbackTitle={khitanData.childTitle}
            />
          </div>
        </div>
      </motion.div>

      <motion.div
        className="relative z-10 max-w-md mx-auto px-7 pb-14 pt-8 text-center"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 1.0, ease: REVEAL_EASE }}
      >
        <p className="font-poppins text-[12px] leading-[1.6em] tracking-[0.4px] text-[#FFFFFF]/95">
          {khitanData.closing.quote}
        </p>

        <JavaneseDivider light className="my-5" />

        <p className="font-poppins text-[12px] leading-[1.5em] tracking-[0.5px] text-[#FFFFFF]/85">
          {khitanData.closing.signOff}
        </p>

        <p className="font-cormorant text-[17px] font-medium text-[#D7BB83] mt-2">
          {khitanData.closing.familySignature}
        </p>

        <h2 className="font-parisienne text-[32px] sm:text-[38px] leading-[1.3em] text-[#FFFFFF] mt-2">
          {khitanData.childTitle}
        </h2>
      </motion.div>
    </footer>
  );
};
