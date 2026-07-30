"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

export function HeroProfileCard() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="absolute bottom-8 left-4 z-20 hidden max-w-xs md:left-8 md:block"
      initial={reduceMotion ? false : { opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={
        reduceMotion ? { duration: 0 } : { duration: 0.8, delay: 0.8 }
      }
    >
      <motion.div
        className="group rounded-2xl border border-white/20 bg-white/10 p-4 shadow-2xl backdrop-blur-md transition-all duration-500 hover:border-blue-400/40 hover:bg-white/15 hover:shadow-blue-500/20"
        whileHover={reduceMotion ? undefined : { scale: 1.05 }}
      >
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <div className="animate-rotate-ring absolute inset-0 size-16 rounded-full opacity-50 transition-opacity duration-300 group-hover:opacity-100">
              <div className="absolute inset-0 rounded-full border-2 border-transparent border-r-blue-500 border-t-blue-400" />
            </div>
            <div className="relative size-16 overflow-hidden rounded-full border-2 border-white/30 shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:border-blue-400/60">
              <Image
                src="/images/profile.webp"
                alt="علی رجبی"
                fill
                sizes="64px"
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </div>
          </div>

          <div className="min-w-0 flex-1 text-right">
            <h3 className="mb-1 truncate text-lg font-bold text-white transition-colors duration-300 group-hover:text-blue-200">
              علی رجبی
            </h3>
            <p className="mb-0.5 text-sm font-medium text-blue-100 transition-colors duration-300 group-hover:text-blue-50">
              کارشناس ارشد مدیریت فناوری
            </p>
            <p className="text-xs text-blue-200/80 transition-colors duration-300 group-hover:text-blue-100">
              مدیر فنی و طراح شبکه
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
