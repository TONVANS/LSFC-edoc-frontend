'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

export interface SlideItem {
  id: string | number;
  title: string;
  subtitle?: string;
  badge?: string;
  badgeBg?: string;
  bgGradient?: string;
  icon?: React.ReactNode;
  actionText?: string;
  onAction?: () => void;
  content?: React.ReactNode;
}

interface SlideshowBannerProps {
  slides: SlideItem[];
  autoPlayInterval?: number; // ms
  className?: string;
}

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? '60%' : '-60%',
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: {
      x: { type: 'spring' as const, stiffness: 220, damping: 26 },
      opacity: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
    },
  },
  exit: (direction: number) => ({
    x: direction < 0 ? '60%' : '-60%',
    opacity: 0,
    transition: {
      x: { type: 'spring' as const, stiffness: 220, damping: 26 },
      opacity: { duration: 0.3 },
    },
  }),
};

export default function SlideshowBanner({
  slides,
  autoPlayInterval = 5000,
  className = '',
}: SlideshowBannerProps) {
  const [[page, direction], setPage] = useState<[number, number]>([0, 0]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const activeIndex = Math.abs(page % slides.length);

  const paginate = useCallback(
    (newDirection: number) => {
      setPage(([prevPage]) => [prevPage + newDirection, newDirection]);
    },
    []
  );

  const goToSlide = (index: number) => {
    const newDir = index > activeIndex ? 1 : -1;
    setPage([index, newDir]);
  };

  useEffect(() => {
    if (!isPlaying || isHovered || slides.length <= 1) return;
    const timer = setInterval(() => {
      paginate(1);
    }, autoPlayInterval);
    return () => clearInterval(timer);
  }, [isPlaying, isHovered, slides.length, autoPlayInterval, paginate]);

  if (!slides || slides.length === 0) return null;

  const currentSlide = slides[activeIndex];

  return (
    <div
      className={`relative w-full overflow-hidden ${className} surface-card`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative min-h-35 sm:min-h-40 flex items-center p-5 sm:p-6 md:p-8">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={page}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(e, { offset, velocity }) => {
              const swipe = Math.abs(offset.x) * velocity.x;
              if (swipe < -10000 || offset.x < -80) {
                paginate(1);
              } else if (swipe > 10000 || offset.x > 80) {
                paginate(-1);
              }
            }}
            className="w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 select-none"
          >
            {currentSlide.content ? (
              currentSlide.content
            ) : (
              <>
                <div className="flex items-start gap-4 max-w-2xl">
                  {currentSlide.icon && (
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0 shadow-inner">
                      {currentSlide.icon}
                    </div>
                  )}
                  <div className="flex flex-col gap-1">
                    {currentSlide.badge && (
                      <span
                        className={`inline-block self-start text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                          currentSlide.badgeBg || 'bg-primary/15 text-primary'
                        }`}
                      >
                        {currentSlide.badge}
                      </span>
                    )}
                    <h3 className="text-lg sm:text-xl font-bold text-ink tracking-tight">
                      {currentSlide.title}
                    </h3>
                    {currentSlide.subtitle && (
                      <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                        {currentSlide.subtitle}
                      </p>
                    )}
                  </div>
                </div>

                {currentSlide.onAction && currentSlide.actionText && (
                  <button
                    onClick={currentSlide.onAction}
                    className="cursor-pointer font-bold text-xs sm:text-sm px-5 py-2.5 min-h-10 sm:min-h-0 rounded-xl bg-primary text-white hover:bg-primary-dark transition-all hover:scale-[1.02] active:scale-[0.98] shadow-md shadow-primary/20 self-end sm:self-center"
                  >
                    {currentSlide.actionText}
                  </button>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls & Pagination Indicators */}
      {slides.length > 1 && (
        <div className="px-6 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-4 sm:gap-1.5">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
                className={`relative h-2 rounded-full transition-all duration-300 cursor-pointer after:absolute after:-top-4 after:-bottom-4 after:-left-2 after:-right-2 sm:after:-left-[3px] sm:after:-right-[3px] ${
                  index === activeIndex
                    ? 'w-6 bg-primary'
                    : 'w-2 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
              className="p-1.5 min-w-10 min-h-10 sm:min-w-0 sm:min-h-0 flex items-center justify-center rounded-lg bg-white/60 hover:bg-white text-slate-600 hover:text-slate-900 transition-all cursor-pointer shadow-xs"
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            </button>
            <button
              onClick={() => paginate(-1)}
              aria-label="Previous slide"
              className="p-1.5 min-w-10 min-h-10 sm:min-w-0 sm:min-h-0 flex items-center justify-center rounded-lg bg-white/60 hover:bg-white text-slate-600 hover:text-slate-900 transition-all cursor-pointer shadow-xs"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => paginate(1)}
              aria-label="Next slide"
              className="p-1.5 min-w-10 min-h-10 sm:min-w-0 sm:min-h-0 flex items-center justify-center rounded-lg bg-white/60 hover:bg-white text-slate-600 hover:text-slate-900 transition-all cursor-pointer shadow-xs"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
