'use client';

import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import { Sparkles, ArrowRight, MousePointer2 } from 'lucide-react';

export const Hero = () => {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 200]);
  const y2 = useTransform(scrollY, [0, 500], [0, -150]);

  return (
    <section className="relative flex flex-col items-center justify-center min-h-screen px-6 overflow-hidden pt-32 pb-24 text-center bg-md-surface">
      {/* Background Elements */}
      <motion.div
        style={{ y: y1 }}
        className="absolute top-1/4 -left-20 w-96 h-96 bg-md-secondary-container/30 blur-[120px] rounded-full pointer-events-none"
      />
      <motion.div
        style={{ y: y2 }}
        className="absolute bottom-1/4 -right-20 w-[500px] h-[500px] bg-md-primary-container/10 blur-[150px] rounded-full pointer-events-none"
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center max-w-5xl gap-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 text-[10px] font-black tracking-[0.2em] uppercase border rounded-full bg-md-surface-container-highest/50 border-md-outline-variant/30 text-md-on-surface-variant"
        >
          <Sparkles className="w-4 h-4 text-md-secondary" />
          <span>The New Standard for Professionals</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter text-md-primary leading-[1.05] font-outfit uppercase"
        >
          Scale Your Freedom <br className="hidden md:block" /> with FreloPro
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-2xl text-lg md:text-xl text-md-on-surface-variant leading-relaxed font-medium"
        >
          Stop juggling apps. Empower your freelance business with a seamless workflow for project management, automated payments, and client portals.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center gap-4 mt-6"
        >
          <Link href="/auth" className="group relative px-10 py-5 text-sm uppercase tracking-widest font-black transition-all bg-md-primary text-md-on-primary rounded-full overflow-hidden hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-md-primary/20">
            <span className="relative z-10 flex items-center gap-2">
              Get Started for Free
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>

          <Link href="/auth" className="flex items-center gap-3 px-10 py-5 text-sm uppercase tracking-widest font-black rounded-full border border-md-outline-variant/30 bg-md-surface-container-lowest transition-all hover:bg-md-surface-container-low text-md-primary">
            <MousePointer2 className="w-5 h-5 text-md-secondary" />
            Watch Demo
          </Link>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.5 }}
        className="relative w-full max-w-6xl mt-24 px-4 sm:px-6"
      >
        <div className="relative p-2 rounded-[2.5rem] bg-md-surface-container-low border border-md-outline-variant/30 ambient-shadow">
          <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem] bg-md-surface-container-lowest border border-md-outline-variant/30">
             {/* Abstract Dashboard Visual */}
             <div className="absolute inset-0 flex items-center justify-center">
                <div className="grid grid-cols-12 grid-rows-12 gap-6 w-full h-full p-10">
                  <div className="col-span-3 row-span-4 rounded-2xl bg-md-surface-container-low border border-md-outline-variant/30 animate-pulse" />
                  <div className="col-span-9 row-span-4 rounded-2xl bg-md-surface-container-highest border border-md-outline-variant/30 shadow-sm" />
                  <div className="col-span-6 row-span-8 rounded-2xl bg-gradient-to-br from-md-primary-container/20 to-transparent border border-md-outline-variant/30 shadow-sm" />
                  <div className="col-span-6 row-span-4 rounded-2xl bg-md-secondary-container/20 border border-md-outline-variant/30" />
                  <div className="col-span-6 row-span-4 rounded-2xl bg-md-surface-container-highest border border-md-outline-variant/30 shadow-sm" />
                </div>
             </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
