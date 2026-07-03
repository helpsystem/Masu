import React, { useState, useEffect } from "react";
import { Play, Pause, Volume2, Shield, Heart, Sparkles, ExternalLink, X, FileText } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import MasuLogo from "./MasuLogo";

interface MasuTeaserProps {
  language: "fa" | "en";
}

export default function MasuTeaser({ language }: MasuTeaserProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeSubtitleIndex, setActiveSubtitleIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showTeaserModal, setShowTeaserModal] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Dynamic Founder Settings State
  const [founderSettings, setFounderSettings] = useState({
    founderNameFa: "سارا دماوندان",
    founderNameEn: "Sara Damavandan",
    founderTitleFa: "خبرنگار و مدیر موسس شبکه ماسو",
    founderTitleEn: "Journalist and Founding Director",
    founderVideoUrl: "https://t.me/MasuNetworks/8",
    founderBioFa: "مدیر موسس شبکه ماسو، سارا دماوندان (خبرنگار و مدافع حقوق زنان)، در این تیزر رسمی ماموریت‌های اصلی انجمن در حمایت از زنان آسیب‌دیده، به‌ویژه در محیط‌های نظامی و خانوادگی را تشریح می‌کند.",
    founderBioEn: "Masu Network's founder, journalist Sara Damavandan, explains the core missions of the network to protect women and girls experiencing institutional or military domestic abuse."
  });

  useEffect(() => {
    fetch("/api/admin/settings")
      .then(res => res.json())
      .then(data => {
        if (data.status === "success" && data.settings) {
          setFounderSettings(prev => ({
            ...prev,
            ...data.settings
          }));
        }
      })
      .catch(err => console.error("Error loading founder settings in Teaser:", err));
  }, []);

  // Subtitles / transcriptions with timing (simulated seconds)
  const subtitles = [
    {
      fa: `من ${founderSettings.founderNameFa} هستم، ${founderSettings.founderTitleFa}.`,
      en: `I am ${founderSettings.founderSettings?.founderNameEn || founderSettings.founderNameEn}, ${founderSettings.founderTitleEn}.`,
      duration: 5,
    },
    {
      fa: "انجمنی که کمک می‌کند به زنان و دختران تحت خشونت.",
      en: "An association that helps women and girls under violence.",
      duration: 5,
    },
    {
      fa: "ما به زودی از طریق رسانه دژ، مجموعه‌ای را می‌سازیم در جهت کمک به زنان و دختران تحت خشونت...",
      en: "We will soon produce a series through Dezh Media to support abused women and girls...",
      duration: 6,
    },
    {
      fa: "...به‌ویژه زنان و دخترانی که از سوی همسران نظامی، پدران نظامی و یا سیستم نظامی مورد آزار و خشونت قرار گرفته‌اند.",
      en: "...especially women and girls who suffer abuse and violence from military husbands, military fathers, or within militarized systems.",
      duration: 8,
    },
    {
      fa: "به زودی از طریق رسانه دژ، برنامه‌ها را به شما اعلام می‌کنیم.",
      en: "We will announce our programs to you soon through Dezh Media.",
      duration: 5,
    },
    {
      fa: "ما از طریق روانشناسان، کارشناسان و صاحب‌نظران تلاش می‌کنیم این موارد را مورد ارزیابی قرار دهیم...",
      en: "Through psychologists, experts, and specialists, we strive to assess these cases...",
      duration: 6,
    },
    {
      fa: "...و راهکار بگذاریم تا بتوانیم گامی مثبت و سازنده برای رهایی زنان از چرخه خشونت پیدا کنیم.",
      en: "...and provide practical solutions to take a positive, constructive step towards freeing women from the cycle of violence.",
      duration: 7,
    },
    {
      fa: "ما را از طریق رسانه دژ دنبال کنید.",
      en: "Follow us through Dezh Media.",
      duration: 4,
    }
  ];

  // High-precision interval-based synchronization ticking every 100ms
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => {
          const limit = subtitles[activeSubtitleIndex].duration;
          const nextVal = prev + 0.1;
          if (nextVal >= limit) {
            // Move to next subtitle index
            if (activeSubtitleIndex < subtitles.length - 1) {
              setActiveSubtitleIndex((curr) => curr + 1);
              return 0;
            } else {
              // End reached, reset to beginning
              setIsPlaying(false);
              setActiveSubtitleIndex(0);
              return 0;
            }
          }
          return nextVal;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, activeSubtitleIndex]);

  const handlePlayToggle = () => {
    setIsPlaying(!isPlaying);
  };

  const handleCloseModal = () => {
    setShowTeaserModal(false);
    setIsPlaying(false);
    setActiveSubtitleIndex(0);
    setElapsedSeconds(0);
  };

  const handleOpenModal = () => {
    setShowTeaserModal(true);
    setIsPlaying(true);
    setActiveSubtitleIndex(0);
    setElapsedSeconds(0);
  };

  return (
    <div className="bg-gradient-to-br from-sage-50 via-cream-100/50 to-peach-50/40 border border-sage-100 rounded-3xl p-6 shadow-sm relative overflow-hidden" id="masu_teaser_root">
      {/* Decorative vector layout */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-radial from-peach-200/25 to-transparent blur-xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-radial from-sage-200/35 to-transparent blur-xl pointer-events-none" />

      <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
        
        {/* Left Side: Mock Video Thumbnail */}
        <div className="w-full md:w-48 aspect-[16/10] sm:aspect-video md:aspect-[4/3] rounded-2xl bg-sage-950 relative overflow-hidden flex items-center justify-center border border-sage-800/20 group shrink-0 shadow-sm">
          {/* Subtle background color shifts simulating video light */}
          <div className="absolute inset-0 bg-gradient-to-tr from-sage-900/60 via-sage-950 to-peach-950/20" />
          
          {/* Simulated Portrait with abstract hands graphics */}
          <div className="absolute inset-0 flex items-center justify-center opacity-85 group-hover:scale-105 transition-transform duration-500">
            <MasuLogo size={68} />
          </div>

          {/* Sola Label badge */}
          <span className="absolute bottom-3 right-3 text-[9px] bg-sage-900/90 text-cream-50 px-2 py-0.5 rounded-md font-bold tracking-wide border border-sage-800/30">
            {language === "fa" ? `سخنان ${founderSettings.founderNameFa}` : `${founderSettings.founderNameEn}'s message`}
          </span>

          {/* Play Button overlay */}
          <button
            onClick={handleOpenModal}
            className="absolute inset-0 flex items-center justify-center bg-sage-950/30 hover:bg-sage-950/45 transition-all cursor-pointer group-hover:opacity-100"
            aria-label="Play teaser video"
          >
            <span className="w-12 h-12 rounded-full bg-sage-600 hover:bg-sage-700 text-cream-50 flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-all duration-300 border border-sage-500/20">
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </span>
          </button>
        </div>

        {/* Right Side: Introduction text */}
        <div className="flex-1 space-y-2.5 text-right">
          <div className="flex items-center gap-2 justify-end">
            <Sparkles className="w-4 h-4 text-peach-500 animate-pulse" />
            <h3 className="text-xs font-bold text-sage-800 font-serif italic tracking-wide">
              {language === "fa" ? "پیام ویدئویی موسس شبکه ماسو" : "Founder's Video Message"}
            </h3>
          </div>
          
          <h4 className="text-xs font-extrabold text-sage-950 leading-snug">
            {language === "fa" 
              ? `معرفی اهداف و ماموریت شبکه حمایتی ماسو با سخنان «${founderSettings.founderNameFa}»` 
              : `Introducing ${founderSettings.founderNameEn}'s legal & psychological protection programs`}
          </h4>

          <p className="text-[11px] text-sage-800/70 leading-relaxed font-medium">
            {language === "fa"
              ? (founderSettings.founderBioFa || "مدیر موسس شبکه ماسو، سارا دماوندان...")
              : (founderSettings.founderBioEn || "Masu Network's founder, journalist Sara Damavandan...")}
          </p>

          <div className="pt-2 flex flex-wrap gap-2.5 justify-end">
            <a 
              href="https://t.me/MasuNetworks" 
              target="_blank" 
              rel="noreferrer"
              className="text-[10px] bg-white border border-sage-200/60 hover:bg-sage-50 text-sage-800 px-3 py-1.5 rounded-xl transition-all font-bold flex items-center gap-1 cursor-pointer"
            >
              <span>{language === "fa" ? "کانال رسمی تلگرام شبکه" : "Official Telegram Channel"}</span>
              <ExternalLink className="w-3 h-3 text-sage-600" />
            </a>

            <button
              onClick={handleOpenModal}
              className="text-[10px] bg-sage-700 hover:bg-sage-800 text-cream-50 px-3.5 py-1.5 rounded-xl transition-all font-bold flex items-center gap-1 cursor-pointer shadow-xs"
            >
              <Play className="w-3 h-3 fill-current text-cream-100" />
              <span>{language === "fa" ? "مشاهده تیزر ویدئویی" : "Watch Teaser Video"}</span>
            </button>
          </div>
        </div>

      </div>

      {/* FULL SCREEN MODAL / POPUP PLAYBACK EXPERIENCE */}
      <AnimatePresence>
        {showTeaserModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-sage-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
            onClick={handleCloseModal}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 15 }}
              transition={{ type: "spring", duration: 0.45, bounce: 0.12 }}
              className="bg-sage-950 text-cream-50 rounded-3xl max-w-xl w-full overflow-hidden border border-sage-800/40 shadow-2xl flex flex-col max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              
              {/* Header */}
              <div className="p-4 border-b border-sage-800/40 flex items-center justify-between bg-sage-900/90">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-peach-500" />
                  <span className="text-xs font-bold text-cream-100/90 font-serif italic">
                    {language === "fa" ? "تیزر معرفی رسمی شبکه ماسو" : "Masu Network Official Teaser"}
                  </span>
                </div>
                <button
                  onClick={handleCloseModal}
                  className="p-1 rounded-full hover:bg-white/10 text-cream-100/70 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Simulated Video Player Stage */}
              <div className="bg-sage-950 aspect-video relative flex flex-col items-center justify-center overflow-hidden border-b border-sage-800/30">
                {/* Glowing fluid light effects reflecting sound waves */}
                <div className={`absolute inset-0 bg-radial from-sage-800/30 via-sage-950 to-sage-950 transition-all duration-1000 ${isPlaying ? "opacity-100 animate-pulse" : "opacity-40"}`} />
                
                {/* Embedded Big Centered Logo */}
                <div className="relative z-10 flex flex-col items-center space-y-4">
                  <motion.div 
                    animate={isPlaying ? { 
                      scale: [1, 1.03, 1],
                      rotate: [0, 1, -1, 0] 
                    } : {}}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                  >
                    <MasuLogo size={90} />
                  </motion.div>
                  
                  {/* Speaker Info Badge */}
                  <div className="bg-sage-900/75 border border-sage-800/40 px-3.5 py-1 rounded-full text-center">
                    <span className="text-xs font-bold text-peach-300 block">{founderSettings.founderNameFa}</span>
                    <span className="text-[9px] text-sage-300 block">{language === "fa" ? founderSettings.founderTitleFa : founderSettings.founderTitleEn}</span>
                  </div>
                </div>

                {/* Sound wave equalizer visualization (animated when playing) */}
                {isPlaying && (
                  <div className="absolute bottom-4 left-0 right-0 flex items-end justify-center gap-0.5 h-8 z-10 px-10">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map((bar) => {
                      const randomHeight = Math.floor(Math.random() * 24) + 4;
                      return (
                        <motion.div
                          key={bar}
                          className="w-1 bg-sage-500 rounded-t"
                          animate={{ height: isPlaying ? [randomHeight, randomHeight * 0.4, randomHeight * 1.3, randomHeight] : 2 }}
                          transition={{ repeat: Infinity, duration: 0.5 + bar * 0.05, ease: "easeInOut" }}
                        />
                      );
                    })}
                  </div>
                )}

                {/* Subtitle Display Overlay */}
                <div className="absolute bottom-16 left-4 right-4 text-center z-20">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeSubtitleIndex}
                      initial={{ opacity: 0, y: 15, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.98 }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                      className="bg-sage-950/95 border border-sage-800/50 rounded-2xl px-5 py-3.5 max-w-lg mx-auto shadow-2xl backdrop-blur-md"
                    >
                      {language === "fa" ? (
                        <>
                          <div className="flex flex-wrap gap-x-1.5 gap-y-1 justify-center rtl text-right select-none" dir="rtl">
                            {subtitles[activeSubtitleIndex].fa.split(" ").map((word, i, arr) => {
                              const wordTriggerTime = i * (subtitles[activeSubtitleIndex].duration / arr.length);
                              const isHighlighted = elapsedSeconds >= wordTriggerTime;
                              return (
                                <motion.span
                                  key={i}
                                  animate={{
                                    color: isHighlighted ? "#ffffff" : "rgba(201, 222, 211, 0.35)",
                                    scale: isHighlighted ? 1.05 : 1,
                                    textShadow: isHighlighted 
                                      ? "0 0 15px rgba(93, 146, 122, 0.7), 0 0 5px rgba(93, 146, 122, 0.4)" 
                                      : "none"
                                  }}
                                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                                  className="inline-block text-xs sm:text-sm md:text-base font-extrabold transition-all"
                                >
                                  {word}
                                </motion.span>
                              );
                            })}
                          </div>
                          <div className="flex flex-wrap gap-x-1 justify-center ltr text-center select-none mt-2.5">
                            {subtitles[activeSubtitleIndex].en.split(" ").map((word, i, arr) => {
                              const wordTriggerTime = i * (subtitles[activeSubtitleIndex].duration / arr.length);
                              const isHighlighted = elapsedSeconds >= wordTriggerTime;
                              return (
                                <motion.span
                                  key={i}
                                  animate={{
                                    color: isHighlighted ? "#fbece3" : "rgba(168, 162, 158, 0.35)",
                                    scale: isHighlighted ? 1.03 : 1,
                                  }}
                                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                                  className="inline-block text-[9.5px] sm:text-[10.5px] font-medium tracking-wide transition-all"
                                >
                                  {word}
                                </motion.span>
                              );
                            })}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex flex-wrap gap-x-1 justify-center ltr text-center select-none">
                            {subtitles[activeSubtitleIndex].en.split(" ").map((word, i, arr) => {
                              const wordTriggerTime = i * (subtitles[activeSubtitleIndex].duration / arr.length);
                              const isHighlighted = elapsedSeconds >= wordTriggerTime;
                              return (
                                <motion.span
                                  key={i}
                                  animate={{
                                    color: isHighlighted ? "#ffffff" : "rgba(255, 255, 255, 0.35)",
                                    scale: isHighlighted ? 1.05 : 1,
                                    textShadow: isHighlighted 
                                      ? "0 0 12px rgba(93, 146, 122, 0.6)" 
                                      : "none"
                                  }}
                                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                                  className="inline-block text-xs sm:text-sm font-bold transition-all"
                                >
                                  {word}
                                </motion.span>
                              );
                            })}
                          </div>
                          <div className="flex flex-wrap gap-x-1.5 gap-y-1 justify-center rtl text-right select-none mt-2.5" dir="rtl">
                            {subtitles[activeSubtitleIndex].fa.split(" ").map((word, i, arr) => {
                              const wordTriggerTime = i * (subtitles[activeSubtitleIndex].duration / arr.length);
                              const isHighlighted = elapsedSeconds >= wordTriggerTime;
                              return (
                                <motion.span
                                  key={i}
                                  animate={{
                                    color: isHighlighted ? "#f7d8c6" : "rgba(201, 222, 211, 0.3)",
                                    scale: isHighlighted ? 1.03 : 1,
                                  }}
                                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                                  className="inline-block text-[10px] sm:text-[11px] font-medium transition-all"
                                >
                                  {word}
                                </motion.span>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Player Control Interface */}
              <div className="bg-sage-900/40 p-4 space-y-3 shrink-0 border-t border-sage-800/20">
                
                {/* Progress bar timeline */}
                <div className="space-y-1">
                  <div className="h-1.5 bg-sage-800/50 rounded-full overflow-hidden relative">
                    <div 
                      className="h-full bg-gradient-to-r from-sage-500 to-peach-500 absolute left-0 top-0 transition-all duration-100"
                      style={{ 
                        width: `${(() => {
                          const totalDuration = subtitles.reduce((sum, item) => sum + item.duration, 0);
                          const elapsedBefore = subtitles.slice(0, activeSubtitleIndex).reduce((sum, item) => sum + item.duration, 0);
                          const currentTotalElapsed = elapsedBefore + elapsedSeconds;
                          return (currentTotalElapsed / totalDuration) * 100;
                        })()}%` 
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-[9px] text-sage-400 font-mono">
                    <span>{subtitles.length} / {activeSubtitleIndex + 1}</span>
                    <span>{language === "fa" ? "مجموعه انیمیشن متنی سینمایی هماهنگ" : "Cinematic Kinetic Captions Sync"}</span>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handlePlayToggle}
                      className="w-10 h-10 rounded-full bg-sage-600 hover:bg-sage-500 text-cream-50 flex items-center justify-center cursor-pointer transition-colors shadow-md border border-sage-500/20"
                      title={isPlaying ? "توقف موقت" : "پخش مجدد"}
                    >
                      {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                    </button>

                    <button
                      onClick={() => setSoundEnabled(!soundEnabled)}
                      className={`p-2 rounded-lg text-sage-400 hover:text-cream-100 hover:bg-white/5 transition-all cursor-pointer ${soundEnabled ? "text-peach-400" : ""}`}
                      title={soundEnabled ? "قطع صدا" : "وصل صدا"}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Partner Media badge */}
                  <div className="flex items-center gap-1.5 bg-sage-950/55 border border-sage-800/40 px-3 py-1.5 rounded-xl text-sage-300 text-[10px]">
                    <span className="font-bold text-peach-200/90">{language === "fa" ? "همکار رسانه‌ای: رسانه دژ" : "Partner: Dezh Media"}</span>
                  </div>
                </div>

                {/* Disclaimer / full transcription toggle */}
                <div className="border-t border-sage-800/40 pt-2.5 text-[10px] text-sage-300 leading-relaxed text-right rtl space-y-1 animate-fadeIn">
                  <div className="flex items-center gap-1 justify-end font-bold text-sage-200">
                    <FileText className="w-3.5 h-3.5 text-peach-500" />
                    <span>متن کامل بیانیه و تیزر:</span>
                  </div>
                  <p className="bg-sage-950/70 p-3 rounded-xl text-[10.5px] max-h-24 overflow-y-auto leading-relaxed border border-sage-800/30 text-sage-100 font-medium">
                    «من سارا دماوندان هستم، خبرنگار و مدیر موسس شبکه ماسو. انجمنی که کمک می‌کند به زنان و دختران تحت خشونت. ما به زودی از طریق رسانه دژ، مجموعه‌ای را می‌سازیم در جهت کمک به زنان و دختران تحت خشونت، به‌ویژه زنان و دخترانی که از سوی همسران نظامی، پدران نظامی، و یا از طریق سیستم نظامی که در آن مشغول به کار هستند، مورد آزار و اذیت و خشونت قرار گرفته‌اند. ما را از طریق رسانه دژ دنبال کنید تا با هم گامی مثبت برای رهایی زنان از چرخه خشونت برداریم.»
                  </p>
                </div>

              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
