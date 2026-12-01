import React from 'react';
import { motion } from 'motion/react';
import { khitanData } from '../data/khitanData';
import { GununganMotif, JavaneseDivider } from './JavaneseOrnaments';
import { SafeImage } from './SafeImage';
import wayangGununganImg from '../assets/images/wayang_gunungan_hd.png';

const REVEAL_EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

export const ChildProfile: React.FC = () => {
  const { child } = khitanData;

  return (
    <section
      id="profil-putra"
      className="relative w-full py-12 px-4 sm:px-6 bg-[#FFFCF3] text-[#000000] overflow-hidden"
    >
      <div className="max-w-md mx-auto">
        {/* Gunungan & Tasyakuran Khitan Intro */}
        <motion.div
          className="text-center px-4 pb-8"
          initial={{ opacity: 0, y: 50, scale: 0.94 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 1.0, ease: REVEAL_EASE }}
        >
          <div className="flex justify-center mb-4">
            <img
              src={wayangGununganImg}
              alt="Ornamen Wayang Gunungan"
              referrerPolicy="no-referrer"
              className="w-20 h-28 object-contain drop-shadow-sm select-none"
            />
          </div>

          <h2 className="font-parisienne text-[34px] sm:text-[38px] text-[#000000] leading-tight">
            Tasyakuran Khitan
          </h2>
          <p className="font-poppins text-[12px] text-[#000000]/85 leading-relaxed mt-3">
            {khitanData.khitanIntro}
          </p>
        </motion.div>

        {/* Centered Signature Portrait Panel for the Boy */}
        <motion.div
          className="w-full"
          initial={{ opacity: 0, y: 60, scale: 0.93 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 1.0, ease: REVEAL_EASE }}
        >
          <div className="relative flex items-center justify-center py-4 px-5">
            <div className="relative w-[82%] mx-auto rounded-[20px] bg-[#000000] p-3 shadow-xl">
              <div className="overflow-hidden rounded-[16px] aspect-[3/4] bg-[#FAF6EC] flex items-center justify-center p-2">
                <SafeImage
                  src={child.photo}
                  alt={`${child.roleLabel} — ${child.fullName}`}
                  className="w-full h-full object-contain"
                  fallbackTitle={child.fullName}
                />
              </div>

              {/* Overlapping Gunungan Crest Accent */}
              <div className="absolute -bottom-5 -right-4 w-14 sm:w-16 h-20 sm:h-24 text-[#D7BB83] drop-shadow-md pointer-events-none">
                <GununganMotif className="w-full h-full" />
              </div>
            </div>
          </div>

          {/* Child Typography Details */}
          <div className="px-4 sm:px-6 pt-6 pb-2 text-center">
            <h3 className="font-parisienne text-[40px] sm:text-[48px] text-[#000000] leading-tight">
              {child.shortName}
            </h3>
            <p className="font-cormorant text-[19px] sm:text-[21px] font-semibold text-[#000000] mt-1">
              {child.fullName}
            </p>
            <p className="font-poppins text-[11.5px] text-[#5C4324] tracking-wide mt-1.5">
              {child.ageLabel} <span aria-hidden="true">·</span> {child.roleLabel}
            </p>
            <p className="font-poppins text-[12px] text-[#000000]/85 mt-3 leading-relaxed max-w-xs mx-auto">
              {child.childOrder} {child.parents.father} &amp; {child.parents.mother}
            </p>

            <JavaneseDivider className="my-5" />

            {/* Parental Blessing Note */}
            <div className="rounded-[14px] bg-[#FFFFFF] border border-[#D7BB83]/50 px-5 py-4 max-w-xs mx-auto shadow-xs">
              <p className="font-cormorant text-[16px] italic text-[#472A1C] leading-relaxed">
                &ldquo;{child.doaHarapan}&rdquo;
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
