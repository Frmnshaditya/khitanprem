import React from 'react';
import { motion } from 'motion/react';
import { khitanData } from '../data/khitanData';
import wayangGununganImg from '../assets/images/wayang_gunungan_hd.png';

const REVEAL_EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

export const Milestones: React.FC = () => {
  return (
    <section
      id="perjalanan"
      className="relative w-full py-12 px-5 sm:px-7 bg-[#472A1C] overflow-hidden"
    >
      <motion.div
        className="max-w-md mx-auto rounded-[20px] bg-[#FFFCF3] px-5 py-9 text-center text-[#000000] shadow-xl"
        initial={{ opacity: 0, y: 60, scale: 0.93 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 1.0, ease: REVEAL_EASE }}
      >
        {/* Top Wayang Gunungan Crest */}
        <div className="flex justify-center mb-3">
          <img
            src={wayangGununganImg}
            alt="Ornamen Wayang Gunungan"
            referrerPolicy="no-referrer"
            className="w-[60px] h-[88px] object-contain drop-shadow-sm select-none"
          />
        </div>

        <h2 className="font-parisienne text-[32px] sm:text-[36px] text-[#000000] leading-tight mb-6">
          Jejak Tumbuh Kembang
        </h2>

        <div className="space-y-4">
          {khitanData.milestones.map((item, idx) => (
            <motion.div
              key={item.year}
              className="rounded-[16px] bg-[#FFFCF3] border border-[#D7BB83]/45 px-5 py-5 text-center shadow-[0_6px_18px_rgba(71,42,28,0.06)]"
              initial={{ opacity: 0, y: 36, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.85, delay: idx * 0.08, ease: REVEAL_EASE }}
            >
              <h3 className="font-cormorant text-[21px] sm:text-[24px] font-semibold text-[#000000]">
                {item.year} <span aria-hidden="true">·</span> {item.title}
              </h3>
              <p className="font-poppins text-[12px] text-[#000000]/85 leading-relaxed mt-2">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};
