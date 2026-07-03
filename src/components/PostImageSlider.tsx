import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface PostImageSliderProps {
  photos?: string[];
  photoUrl?: string;
  title?: string;
  isVideo?: boolean;
}

export default function PostImageSlider({
  photos = [],
  photoUrl,
  title = "Post resource",
  isVideo = false,
}: PostImageSliderProps) {
  // Consolidate images list
  const images = photos.length > 0 ? photos : (photoUrl ? [photoUrl] : []);
  const [currentIndex, setCurrentIndex] = useState(0);

  if (images.length === 0) return null;

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleDotClick = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentIndex(index);
  };

  const isMultiple = images.length > 1;

  return (
    <div className="aspect-[16/10] bg-stone-950 relative overflow-hidden shrink-0 flex items-center justify-center border-b border-sage-100/40 select-none">
      {/* Blurred background backing */}
      <img
        src={images[currentIndex]}
        alt=""
        className="absolute inset-0 w-full h-full object-cover blur-md opacity-35 scale-110 pointer-events-none"
        referrerPolicy="no-referrer"
      />

      {/* Sharp uncropped fitting image */}
      <AnimatePresence mode="wait">
        <motion.img
          key={currentIndex}
          src={images[currentIndex]}
          alt={`${title} - image ${currentIndex + 1}`}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
          className="w-full h-full object-contain relative z-10"
          referrerPolicy="no-referrer"
        />
      </AnimatePresence>

      {/* Play indicator overlay for video */}
      {isVideo && (
        <div className="absolute inset-0 bg-black/25 flex items-center justify-center text-white z-20 pointer-events-none">
          <div className="w-10 h-10 rounded-full bg-sage-600/90 text-cream-50 flex items-center justify-center shadow-md">
            <span className="text-xs ml-0.5">▶</span>
          </div>
        </div>
      )}

      {/* Slider Controls */}
      {isMultiple && (
        <>
          {/* Left Arrow Button */}
          <button
            onClick={handlePrev}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 z-30 w-7 h-7 bg-white/80 hover:bg-white active:scale-95 rounded-full flex items-center justify-center border border-stone-200/50 shadow-sm transition-all text-stone-700 cursor-pointer"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Right Arrow Button */}
          <button
            onClick={handleNext}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 z-30 w-7 h-7 bg-white/80 hover:bg-white active:scale-95 rounded-full flex items-center justify-center border border-stone-200/50 shadow-sm transition-all text-stone-700 cursor-pointer"
            aria-label="Next image"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Dot indicators */}
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 bg-black/40 px-2 py-1 rounded-full backdrop-blur-xs">
            {images.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => handleDotClick(e, idx)}
                className={`w-1.5 h-1.5 rounded-full transition-all cursor-pointer ${
                  currentIndex === idx ? "bg-white scale-110" : "bg-white/50 hover:bg-white/80"
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}

      {/* Album Badge */}
      {isMultiple && (
        <span className="absolute top-2.5 right-2.5 text-[9px] bg-sage-950/85 text-cream-50 px-2 py-0.5 rounded-md z-30 border border-sage-900/30 font-bold font-mono">
          {currentIndex + 1} / {images.length}
        </span>
      )}
    </div>
  );
}
