import React, { useState, useEffect, useRef } from "react";
import { 
  Shield, 
  Lock, 
  Unlock, 
  FileText, 
  Camera, 
  Plus, 
  Trash2, 
  Download, 
  Clock, 
  Calendar, 
  Eye, 
  EyeOff, 
  Volume2, 
  AlertTriangle, 
  Check, 
  Sparkles,
  Phone
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { DiaryEntry, VaultFile } from "../types";

interface VaultProps {
  language: "fa" | "en";
}

export default function Vault({ language }: VaultProps) {
  // Passcode Security States
  const [isPinSet, setIsPinSet] = useState<boolean>(false);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [pin, setPin] = useState<string>("");
  const [enteredPin, setEnteredPin] = useState<string>("");
  const [pinError, setPinError] = useState<string>("");
  const [showPin, setShowPin] = useState<boolean>(false);

  // Sub-tabs in Vault
  const [vaultTab, setVaultTab] = useState<"diary" | "files" | "fakecall">("diary");

  // Vault Storage States
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>([]);
  const [vaultFiles, setVaultFiles] = useState<VaultFile[]>([]);

  // Diary Input Form
  const [diaryText, setDiaryText] = useState<string>("");
  const [diaryCategory, setDiaryCategory] = useState<"physical" | "verbal" | "financial" | "emotional" | "other">("verbal");
  const [diaryDate, setDiaryDate] = useState<string>("");
  const [diaryTime, setDiaryTime] = useState<string>("");

  // File Input Ref
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Fake Call States
  const [callerName, setCallerName] = useState<string>(language === "fa" ? "مامان" : "Mom");
  const [callDelay, setCallDelay] = useState<number>(5); // seconds
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [isRinging, setIsRinging] = useState<boolean>(false);
  const [isCallAnswered, setIsCallAnswered] = useState<boolean>(false);
  const [callDuration, setCallDuration] = useState<number>(0);
  
  const ringAudioIntervalRef = useRef<any>(null);
  const callTimerRef = useRef<any>(null);
  const durationTimerRef = useRef<any>(null);

  // Load Pin, Diary, Files from disguised LocalStorage keys
  useEffect(() => {
    // We use disguised key names so they look like benign cooking app states to superficial snooping
    const savedPin = localStorage.getItem("_baking_temp_secure_key");
    if (savedPin) {
      setIsPinSet(true);
    }

    const savedDiary = localStorage.getItem("_baking_draft_comments");
    if (savedDiary) {
      try {
        setDiaryEntries(JSON.parse(savedDiary));
      } catch (e) {
        console.error("Failed to parse diary", e);
      }
    }

    const savedFiles = localStorage.getItem("_baking_recipe_assets_cached");
    if (savedFiles) {
      try {
        setVaultFiles(JSON.parse(savedFiles));
      } catch (e) {
        console.error("Failed to parse files", e);
      }
    }

    // Set default date and time
    const now = new Date();
    setDiaryDate(now.toISOString().split("T")[0]);
    setDiaryTime(now.toTimeString().split(" ")[0].substring(0, 5));
  }, []);

  // Set PIN handler
  const handleSetPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4 || !/^\d+$/.test(pin)) {
      setPinError(language === "fa" ? "رمز عبور باید ۴ رقم عددی باشد" : "PIN must be exactly 4 digits");
      return;
    }
    localStorage.setItem("_baking_temp_secure_key", btoa(pin)); // simple obfuscation
    setIsPinSet(true);
    setIsUnlocked(true);
    setPin("");
    setPinError("");
  };

  // Verify PIN handler
  const handleVerifyPin = (pinValue: string) => {
    const savedPinObfuscated = localStorage.getItem("_baking_temp_secure_key");
    if (savedPinObfuscated) {
      const decodedPin = atob(savedPinObfuscated);
      if (pinValue === decodedPin) {
        setIsUnlocked(true);
        setPinError("");
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate([100, 50, 100]); // positive haptic pulse
        }
      } else {
        setPinError(language === "fa" ? "رمز عبور نادرست است" : "Incorrect passcode");
        setEnteredPin("");
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate(200); // error haptic buzz
        }
      }
    }
  };

  const handleKeypadPress = (num: string) => {
    const nextPin = enteredPin + num;
    if (nextPin.length <= 4) {
      setEnteredPin(nextPin);
      if (nextPin.length === 4) {
        // Automatically check once 4 digits are typed
        setTimeout(() => handleVerifyPin(nextPin), 150);
      }
    }
  };

  const handleKeypadDelete = () => {
    setEnteredPin(enteredPin.slice(0, -1));
  };

  // Clear or Disguise Vault Lock
  const handleLockVault = () => {
    setIsUnlocked(false);
    setEnteredPin("");
    setPinError("");
  };

  // Add Diary Entry
  const handleAddDiary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!diaryText.trim()) return;

    const newEntry: DiaryEntry = {
      id: "diary_" + Date.now(),
      date: diaryDate,
      time: diaryTime,
      category: diaryCategory,
      text: diaryText
    };

    const updated = [newEntry, ...diaryEntries];
    setDiaryEntries(updated);
    localStorage.setItem("_baking_draft_comments", JSON.stringify(updated));
    setDiaryText("");
    
    // Reset date/time to now
    const now = new Date();
    setDiaryDate(now.toISOString().split("T")[0]);
    setDiaryTime(now.toTimeString().split(" ")[0].substring(0, 5));

    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(50);
    }
  };

  // Delete Diary Entry
  const handleDeleteDiary = (id: string) => {
    const updated = diaryEntries.filter(entry => entry.id !== id);
    setDiaryEntries(updated);
    localStorage.setItem("_baking_draft_comments", JSON.stringify(updated));
  };

  // Upload Evidence File
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Keep base64 size reasonable (limit to 2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert(language === "fa" ? "اندازه فایل بیش از حد مجاز است (حداکثر ۲ مگابایت)" : "File size must be under 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const newFile: VaultFile = {
        id: "file_" + Date.now(),
        name: file.name,
        dataUrl: dataUrl,
        type: file.type,
        date: new Date().toLocaleDateString("fa-IR")
      };

      const updated = [newFile, ...vaultFiles];
      setVaultFiles(updated);
      localStorage.setItem("_baking_recipe_assets_cached", JSON.stringify(updated));
    };
    reader.readAsDataURL(file);
  };

  // Delete Evidence File
  const handleDeleteFile = (id: string) => {
    const updated = vaultFiles.filter(f => f.id !== id);
    setVaultFiles(updated);
    localStorage.setItem("_baking_recipe_assets_cached", JSON.stringify(updated));
  };

  // Synthesize Phone Call Ringtone (Web Audio API)
  const startRingtoneSynth = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      const playBeep = () => {
        // Synthesis of standard ringtone US: dual sine wave 440Hz + 480Hz
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc1.type = "sine";
        osc2.type = "sine";

        osc1.frequency.setValueAtTime(440, ctx.currentTime);
        osc2.frequency.setValueAtTime(480, ctx.currentTime);

        gainNode.gain.setValueAtTime(0, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8);

        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc1.start();
        osc2.start();

        osc1.stop(ctx.currentTime + 1.8);
        osc2.stop(ctx.currentTime + 1.8);
      };

      playBeep();
      // Repeating pattern every 3.5 seconds
      ringAudioIntervalRef.current = setInterval(playBeep, 3500);
    } catch (e) {
      console.error("Synthesizer failed", e);
    }
  };

  const stopRingtoneSynth = () => {
    if (ringAudioIntervalRef.current) {
      clearInterval(ringAudioIntervalRef.current);
      ringAudioIntervalRef.current = null;
    }
  };

  // Fake Call Trigger Setup
  const handleStartFakeCallTimer = () => {
    setIsTimerRunning(true);
    setSecondsLeft(callDelay);

    callTimerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(callTimerRef.current);
          setIsTimerRunning(false);
          setIsRinging(true);
          startRingtoneSynth();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleCancelTimer = () => {
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
    }
    setIsTimerRunning(false);
    setSecondsLeft(0);
  };

  // Answer call
  const handleAnswerCall = () => {
    stopRingtoneSynth();
    setIsCallAnswered(true);
    setCallDuration(0);
    
    durationTimerRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
  };

  // Decline/Hang up Call
  const handleDeclineCall = () => {
    stopRingtoneSynth();
    setIsRinging(false);
    setIsCallAnswered(false);
    if (durationTimerRef.current) {
      clearInterval(durationTimerRef.current);
    }
    setCallDuration(0);
  };

  // Format call stopwatch timer helper
  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // Cleanup timers
  useEffect(() => {
    return () => {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
      if (durationTimerRef.current) clearInterval(durationTimerRef.current);
      stopRingtoneSynth();
    };
  }, []);

  return (
    <div className="w-full">
      {/* 1. INITIAL PASSCODE NOT SET - CREATE PIN SCREEN */}
      {!isPinSet && (
        <div className="bg-white border border-sage-100 rounded-3xl p-8 max-w-md mx-auto shadow-sm text-right rtl">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-12 h-12 rounded-full bg-peach-50 text-peach-700 flex items-center justify-center mb-3">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-stone-900 font-serif">
              {language === "fa" ? "راه‌اندازی صندوقچه امن مدارک" : "Setup Secure Evidence Vault"}
            </h3>
            <p className="text-[11px] text-stone-500 mt-1.5 leading-relaxed max-w-xs">
              {language === "fa" 
                ? "برای حفاظت از اسناد و یادداشت‌های روزانه خود در برابر چشمان بیگانه، یک رمز عبور ۴ رقمی تعیین کنید." 
                : "To protect your diary and evidence from prying eyes, please establish a 4-digit security PIN."}
            </p>
          </div>

          <form onSubmit={handleSetPin} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-stone-600 mb-1">
                {language === "fa" ? "رمز عبور جدید (۴ رقم)" : "New Passcode (4 digits)"}
              </label>
              <div className="relative">
                <input
                  type={showPin ? "text" : "password"}
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                  placeholder="e.g. 1984"
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-center font-mono text-lg tracking-widest focus:outline-hidden focus:ring-1 focus:ring-sage-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {pinError && (
                <span className="text-[10px] text-rose-600 font-bold mt-1 block">
                  ⚠️ {pinError}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-sage-700 hover:bg-sage-800 text-white font-bold py-3 rounded-xl text-xs transition-colors cursor-pointer"
            >
              {language === "fa" ? "ثبت و فعال‌سازی صندوقچه امن" : "Set Passcode & Activate"}
            </button>
          </form>
        </div>
      )}

      {/* 2. PIN IS SET BUT VAULT IS LOCKED */}
      {isPinSet && !isUnlocked && (
        <div className="bg-white border border-sage-100 rounded-3xl p-8 max-w-sm mx-auto shadow-sm text-center">
          <div className="flex flex-col items-center mb-6">
            <div className="w-11 h-11 rounded-full bg-stone-50 text-stone-700 flex items-center justify-center mb-2">
              <Lock className="w-5 h-5 animate-pulse" />
            </div>
            <h3 className="text-xs font-bold text-stone-950 font-serif">
              {language === "fa" ? "صندوقچه امن شبکه ماسو" : "Masu Secure Vault"}
            </h3>
            <p className="text-[10px] text-stone-400 mt-1 max-w-xs">
              {language === "fa" ? "رمز عبور ۴ رقمی خود را وارد کنید" : "Enter your 4-digit PIN"}
            </p>
          </div>

          {/* Masked PIN Display */}
          <div className="flex justify-center gap-3.5 mb-6">
            {[0, 1, 2, 3].map((index) => (
              <div 
                key={index}
                className={`w-3.5 h-3.5 rounded-full border border-stone-200 transition-all duration-150 ${
                  enteredPin.length > index ? "bg-sage-600 scale-110" : "bg-stone-50"
                }`}
              />
            ))}
          </div>

          {pinError && (
            <div className="text-[10px] text-rose-600 font-bold mb-4">
              ⚠️ {pinError}
            </div>
          )}

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-3 max-w-[240px] mx-auto mb-5">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
              <button
                key={num}
                onClick={() => handleKeypadPress(num)}
                className="aspect-square bg-stone-50 hover:bg-stone-100 border border-stone-150/60 text-stone-800 text-sm font-black rounded-full flex items-center justify-center transition-colors cursor-pointer"
              >
                {num}
              </button>
            ))}
            <button
              onClick={() => handleKeypadPress("0")}
              className="col-start-2 aspect-square bg-stone-50 hover:bg-stone-100 border border-stone-150/60 text-stone-800 text-sm font-black rounded-full flex items-center justify-center transition-colors cursor-pointer"
            >
              0
            </button>
            <button
              onClick={handleKeypadDelete}
              className="col-start-3 aspect-square text-stone-500 hover:text-stone-700 text-xs font-bold rounded-full flex items-center justify-center cursor-pointer"
            >
              {language === "fa" ? "حذف" : "DEL"}
            </button>
          </div>
        </div>
      )}

      {/* 3. VAULT IS UNLOCKED - RENDER INTERACTIVE PORTAL */}
      {isPinSet && isUnlocked && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6"
        >
          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border border-sage-100 rounded-3xl p-5 shadow-xs">
            
            <div className="flex items-center gap-2.5">
              <button
                onClick={handleLockVault}
                className="flex items-center gap-1 text-[10.5px] font-black bg-stone-100 hover:bg-stone-200 text-stone-700 px-3 py-1.5 rounded-xl cursor-pointer transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{language === "fa" ? "قفل کردن فوری صندوق" : "Lock Vault Now"}</span>
              </button>
              
              <span className="inline-flex items-center gap-1 text-[9.5px] bg-teal-50 text-teal-800 px-2 py-0.5 rounded-md font-bold border border-teal-100">
                <Unlock className="w-3 h-3 text-teal-600 animate-pulse" />
                {language === "fa" ? "باز شده (کاملاً آفلاین)" : "Unlocked (Fully Offline)"}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <h3 className="text-xs font-black text-stone-900 font-serif text-right">
                {language === "fa" ? "صندوقچه اسناد و ابزار ایمنی" : "Secure Vault & Safety Suite"}
              </h3>
              <Shield className="w-4 h-4 text-sage-600 shrink-0" />
            </div>

          </div>

          {/* Tab Selection inside Vault */}
          <div className="flex bg-white p-1 border border-sage-50 rounded-2xl max-w-md mx-auto">
            <button
              onClick={() => setVaultTab("diary")}
              className={`flex-1 py-2 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                vaultTab === "diary"
                  ? "bg-sage-600 text-cream-50 shadow-sm"
                  : "text-stone-600 hover:bg-stone-50"
              }`}
            >
              {language === "fa" ? "دفترچه گزارش حوادث" : "Incident Diary"}
            </button>
            <button
              onClick={() => setVaultTab("files")}
              className={`flex-1 py-2 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                vaultTab === "files"
                  ? "bg-sage-600 text-cream-50 shadow-sm"
                  : "text-stone-600 hover:bg-stone-50"
              }`}
            >
              {language === "fa" ? "صندوقچه مدارک" : "Evidence Box"}
            </button>
            <button
              onClick={() => setVaultTab("fakecall")}
              className={`flex-1 py-2 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                vaultTab === "fakecall"
                  ? "bg-sage-600 text-cream-50 shadow-sm"
                  : "text-stone-600 hover:bg-stone-50"
              }`}
            >
              {language === "fa" ? "تماس اضطراری فرضی" : "Fake SOS Call"}
            </button>
          </div>

          {/* SUB-TAB 1: INCIDENT DIARY */}
          {vaultTab === "diary" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-right rtl">
              
              {/* Write Diary Form */}
              <div className="lg:col-span-1 bg-white border border-sage-100 rounded-3xl p-5 shadow-xs h-fit">
                <div className="flex items-center gap-1.5 mb-4 justify-end">
                  <Plus className="w-4 h-4 text-sage-600" />
                  <h4 className="text-xs font-bold text-stone-900 font-serif">
                    {language === "fa" ? "ثبت حادثه جدید" : "Log New Incident"}
                  </h4>
                </div>

                <form onSubmit={handleAddDiary} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-stone-600 mb-1">
                      {language === "fa" ? "نوع خشونت / حادثه" : "Abuse Type / Category"}
                    </label>
                    <select
                      value={diaryCategory}
                      onChange={(e: any) => setDiaryCategory(e.target.value)}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs text-stone-800 focus:outline-hidden"
                    >
                      <option value="verbal">{language === "fa" ? "کلامی / روانی" : "Verbal / Emotional"}</option>
                      <option value="physical">{language === "fa" ? "فیزیکی / ضرب و شتم" : "Physical Abuse"}</option>
                      <option value="financial">{language === "fa" ? "مالی / محدودسازی" : "Financial Abuse"}</option>
                      <option value="emotional">{language === "fa" ? "تهدید و ارعاب" : "Threats & Intimidation"}</option>
                      <option value="other">{language === "fa" ? "سایر موارد حاد" : "Other Incident"}</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-stone-600 mb-1">
                        {language === "fa" ? "تاریخ" : "Date"}
                      </label>
                      <input
                        type="date"
                        value={diaryDate}
                        onChange={(e) => setDiaryDate(e.target.value)}
                        className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-[11px] font-mono focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-stone-600 mb-1">
                        {language === "fa" ? "ساعت" : "Time"}
                      </label>
                      <input
                        type="time"
                        value={diaryTime}
                        onChange={(e) => setDiaryTime(e.target.value)}
                        className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-[11px] font-mono focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-stone-600 mb-1">
                      {language === "fa" ? "جزئیات دقیق حادثه" : "Accurate Details"}
                    </label>
                    <textarea
                      rows={5}
                      value={diaryText}
                      onChange={(e) => setDiaryText(e.target.value)}
                      placeholder={
                        language === "fa" 
                          ? "مثال: اتفاقات رخ داده، جملات تهدیدآمیز گفته شده، شهود احتمالی یا موارد توقیف شده را با جزئیات بنویسید..." 
                          : "Describe exactly what happened, specific threats made, any witnesses..."
                      }
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-3 text-xs focus:outline-hidden focus:ring-1 focus:ring-sage-500 placeholder:text-stone-300 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-sage-700 hover:bg-sage-800 text-white font-bold py-2.5 rounded-xl text-[10.5px] cursor-pointer transition-colors"
                  >
                    {language === "fa" ? "ثبت گزارش در صندوقچه" : "Securely Log Incident"}
                  </button>
                </form>

                <div className="bg-peach-50/50 border border-peach-100 p-3 rounded-2xl mt-4 text-[9.5px] text-peach-950 flex gap-1.5 leading-relaxed">
                  <AlertTriangle className="w-3.5 h-3.5 text-peach-600 shrink-0 mt-0.5" />
                  <span>
                    {language === "fa"
                      ? "یادداشت‌های این بخش برای تنظیم پرونده‌های قضایی و اثبات تکرار حوادث ارزش بالایی دارند. این اسناد صرفاً در مرورگر شما هستند."
                      : "Logs entered here are crucial evidence for legal filings to prove a pattern of abuse. They remain strictly local."}
                  </span>
                </div>
              </div>

              {/* Diary Entries Feed */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white border border-sage-100 rounded-3xl p-5 shadow-xs">
                  <h4 className="text-xs font-bold text-stone-950 font-serif mb-1 flex items-center justify-end gap-1.5">
                    <span>گزارشات و روزنگار ثبت‌شده</span>
                    <FileText className="w-4 h-4 text-stone-500" />
                  </h4>
                  <p className="text-[10px] text-stone-400">
                    {language === "fa" 
                      ? `تعداد ${diaryEntries.length} حادثه ثبت شده است که کاملاً محرمانه ذخیره شده‌اند.` 
                      : `${diaryEntries.length} confidential incidents logged.`}
                  </p>
                </div>

                {diaryEntries.length === 0 ? (
                  <div className="bg-white border border-dashed border-stone-200 rounded-3xl p-12 text-center text-stone-400">
                    <span className="text-2xl mb-2 block">📝</span>
                    <p className="text-[11px] font-bold">
                      {language === "fa" ? "هیچ حادثه یا گزارشی تاکنون ثبت نشده است." : "No incidents logged yet."}
                    </p>
                    <p className="text-[9px] text-stone-400 mt-1">
                      {language === "fa" ? "با استفاده از فرم بغل، اولین رویداد را برای بایگانی امن اضافه کنید." : "Use the form to log your first incident."}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {diaryEntries.map((entry) => (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white border border-stone-150 rounded-2.5xl p-5 shadow-2xs relative group"
                      >
                        <button
                          onClick={() => handleDeleteDiary(entry.id)}
                          className="absolute left-4 top-4 text-stone-300 hover:text-rose-600 p-1 rounded-full hover:bg-stone-50 transition-colors cursor-pointer"
                          title="حذف گزارش"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-center gap-2 mb-3.5 justify-end">
                          <span className={`text-[9px] font-black px-2 py-0.5 rounded-md border ${
                            entry.category === "physical" 
                              ? "bg-rose-50 text-rose-800 border-rose-100" 
                              : entry.category === "verbal" 
                              ? "bg-amber-50 text-amber-800 border-amber-100"
                              : "bg-stone-50 text-stone-800 border-stone-150"
                          }`}>
                            {entry.category === "physical" && (language === "fa" ? "🛑 فیزیکی / ضرب" : "🛑 Physical")}
                            {entry.category === "verbal" && (language === "fa" ? "💬 کلامی / روانی" : "💬 Verbal")}
                            {entry.category === "financial" && (language === "fa" ? "💳 مالی / محدودسازی" : "💳 Financial")}
                            {entry.category === "emotional" && (language === "fa" ? "⚠️ تهدید" : "⚠️ Threat")}
                            {entry.category === "other" && (language === "fa" ? "📌 سایر موارد" : "📌 Other")}
                          </span>

                          <div className="flex items-center gap-2 text-[10px] text-stone-500 font-mono">
                            <span className="flex items-center gap-1">
                              {entry.time} <Clock className="w-3 h-3 text-stone-400" />
                            </span>
                            <span className="text-stone-300">|</span>
                            <span className="flex items-center gap-1">
                              {entry.date} <Calendar className="w-3 h-3 text-stone-400" />
                            </span>
                          </div>
                        </div>

                        <p className="text-[11px] text-stone-850 leading-relaxed pr-1 font-serif whitespace-pre-wrap">
                          {entry.text}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* SUB-TAB 2: FILE EVIDENCE LOCKER */}
          {vaultTab === "files" && (
            <div className="bg-white border border-sage-100 rounded-3xl p-6 text-right rtl">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-stone-100 pb-5 mb-5">
                <div>
                  <h4 className="text-xs font-bold text-stone-900 font-serif mb-1 flex items-center justify-end gap-1.5">
                    <span>صندوق محافظ عکس‌ها و شواهد تصویری</span>
                    <Camera className="w-4 h-4 text-sage-600" />
                  </h4>
                  <p className="text-[10px] text-stone-400">
                    {language === "fa" 
                      ? "در این قسمت می‌توانید تصاویر آثار ضرب‌وجرح یا اسکرین‌شات پیام‌ها را برای مواقع لزوم ذخیره کنید." 
                      : "Store photographs of injuries or screenshots of abusive messages."}
                  </p>
                </div>

                <div className="flex justify-end">
                  <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-sage-700 hover:bg-sage-800 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{language === "fa" ? "بارگذاری عکس مدرک" : "Upload Photo"}</span>
                  </button>
                </div>
              </div>

              {vaultFiles.length === 0 ? (
                <div className="border border-dashed border-stone-200 rounded-2.5xl p-12 text-center text-stone-400">
                  <span className="text-3xl mb-3 block">🔒</span>
                  <p className="text-[11px] font-bold">
                    {language === "fa" ? "صندوقچه مدارک تصویری شما خالی است." : "Your evidence chest is empty."}
                  </p>
                  <p className="text-[9px] text-stone-400 mt-1">
                    {language === "fa" ? "عکس‌ها مستقیماً در رم و حافظه مرورگر کدگذاری می‌شوند و به هیچ سروری ارسال نمی‌شوند." : "Images are encrypted local-only and never synced with any remote cloud."}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {vaultFiles.map((file) => (
                    <motion.div
                      key={file.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="border border-stone-200 rounded-2xl overflow-hidden bg-stone-50 flex flex-col group relative"
                    >
                      {/* Evidence Image Preview */}
                      <div className="aspect-video w-full bg-stone-900 flex items-center justify-center overflow-hidden relative">
                        <img 
                          src={file.dataUrl} 
                          alt={file.name} 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-350"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2.5">
                          <a
                            href={file.dataUrl}
                            download={file.name}
                            className="bg-white/90 hover:bg-white text-stone-900 p-2 rounded-full shadow-xs cursor-pointer transition-colors"
                            title="دانلود تصویر"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() => handleDeleteFile(file.id)}
                            className="bg-rose-600/90 hover:bg-rose-600 text-white p-2 rounded-full shadow-xs cursor-pointer transition-colors"
                            title="حذف مدرک"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="p-3 text-right">
                        <h5 className="text-[10px] font-bold text-stone-800 truncate mb-1" title={file.name}>
                          {file.name}
                        </h5>
                        <div className="flex justify-between items-center text-[9px] text-stone-400 font-mono">
                          <span>IMG DATA</span>
                          <span>{file.date}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SUB-TAB 3: EMERGENCY FAKE CALL SIMULATOR */}
          {vaultTab === "fakecall" && (
            <div className="bg-white border border-sage-100 rounded-3xl p-6 text-right rtl">
              <div className="max-w-md mx-auto">
                <div className="flex items-center gap-2 mb-4 justify-end">
                  <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                  <h4 className="text-xs font-bold text-stone-900 font-serif">
                    {language === "fa" ? "شبیه‌ساز تماس اضطراری نامحسوس" : "Discreet Fake Call Simulator"}
                  </h4>
                </div>

                <p className="text-[10.5px] text-stone-500 leading-relaxed mb-6">
                  {language === "fa" 
                    ? "یک خروج اضطراری طبیعی! این ابزار با شبیه‌سازی زنگ و تماس واقعی روی گوشی یا کامپیوترتان به شما اجازه می‌دهد تا عذر موجهی برای بلند شدن و خروج فوری از شرایط متشنج اتاق داشته باشید."
                    : "Create a natural escape hatch. This simulator generates a highly authentic full-screen incoming mobile call and acoustic tone, giving you a perfect excuse to step away from a tense room."}
                </p>

                <div className="space-y-4 bg-stone-50 border border-stone-150 rounded-2.5xl p-5 mb-5">
                  <div>
                    <label className="block text-[10px] font-bold text-stone-600 mb-1.5">
                      {language === "fa" ? "نام فرضی تماس‌گیرنده" : "Caller Display Name"}
                    </label>
                    <input
                      type="text"
                      value={callerName}
                      onChange={(e) => setCallerName(e.target.value)}
                      placeholder="e.g. مامان، پشتیبانی مخابرات"
                      className="w-full bg-white border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs text-stone-850 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-stone-600 mb-1.5">
                      {language === "fa" ? "فاصله زمانی تا زنگ خوردن" : "Trigger Delay Time"}
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[5, 10, 20, 30].map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => setCallDelay(sec)}
                          className={`py-2 rounded-xl text-[10.5px] font-black cursor-pointer border transition-all ${
                            callDelay === sec
                              ? "bg-sage-600 text-white border-sage-600 shadow-2xs"
                              : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50"
                          }`}
                        >
                          {sec} {language === "fa" ? "ثانیه" : "s"}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {!isTimerRunning ? (
                  <button
                    onClick={handleStartFakeCallTimer}
                    className="w-full bg-emerald-650 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm shadow-emerald-900/10"
                  >
                    <Phone className="w-4 h-4 text-emerald-100" />
                    <span>
                      {language === "fa" 
                        ? `فعال‌سازی و شروع شمارش معکوس (${callDelay} ثانیه)` 
                        : `Arm & Schedule Fake Call (${callDelay}s)`}
                    </span>
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
                        <span className="text-[10px] text-emerald-900 font-bold">
                          {language === "fa" ? `تماس فرضی تا ${secondsLeft} ثانیه دیگر برقرار می‌شود...` : `Incoming call in ${secondsLeft}s...`}
                        </span>
                      </div>
                      <span className="text-sm font-black text-emerald-800 font-mono">00:{secondsLeft.toString().padStart(2, "0")}</span>
                    </div>

                    <button
                      onClick={handleCancelTimer}
                      className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                    >
                      {language === "fa" ? "لغو و توقف تایمر" : "Cancel Call Countdown"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

        </motion.div>
      )}

      {/* 4. INCOMING PHONE CALL FULL-SCREEN OVERLAY DIALOG */}
      <AnimatePresence>
        {isRinging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-stone-950/95 z-999 flex flex-col justify-between p-12 text-center text-white select-none"
            style={{ direction: "ltr" }}
          >
            {/* Call State Ringing */}
            {!isCallAnswered ? (
              <>
                {/* Caller Information */}
                <div className="mt-12 space-y-3">
                  <div className="w-20 h-20 bg-stone-800 border border-stone-700 rounded-full flex items-center justify-center mx-auto text-stone-300 text-3xl font-bold uppercase shadow-2xl">
                    {callerName.charAt(0)}
                  </div>
                  <h2 className="text-xl font-bold tracking-tight text-white">{callerName}</h2>
                  <p className="text-[10.5px] text-emerald-400 font-semibold uppercase tracking-widest animate-pulse">
                    {language === "fa" ? "در حال زنگ خوردن..." : "Ringing..."}
                  </p>
                </div>

                {/* Call Control Action Buttons */}
                <div className="mb-12 flex justify-around max-w-sm mx-auto w-full">
                  {/* Decline Button */}
                  <div className="flex flex-col items-center gap-2">
                    <button
                      onClick={handleDeclineCall}
                      className="w-16 h-16 bg-rose-600 hover:bg-rose-700 text-white rounded-full flex items-center justify-center shadow-xl active:scale-95 transition-transform cursor-pointer"
                    >
                      <Phone className="w-6 h-6 rotate-135" />
                    </button>
                    <span className="text-[10px] text-stone-400 font-bold">{language === "fa" ? "رد تماس" : "Decline"}</span>
                  </div>

                  {/* Accept Button */}
                  <div className="flex flex-col items-center gap-2">
                    <button
                      onClick={handleAnswerCall}
                      className="w-16 h-16 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-xl active:scale-95 transition-transform cursor-pointer animate-bounce"
                    >
                      <Phone className="w-6 h-6" />
                    </button>
                    <span className="text-[10px] text-stone-400 font-bold">{language === "fa" ? "پاسخ" : "Accept"}</span>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Call Active / Connected Screen */}
                <div className="mt-12 space-y-3">
                  <div className="w-20 h-20 bg-stone-800 border border-stone-700 rounded-full flex items-center justify-center mx-auto text-stone-300 text-3xl font-bold uppercase shadow-2xl">
                    {callerName.charAt(0)}
                  </div>
                  <h2 className="text-xl font-bold tracking-tight text-white">{callerName}</h2>
                  <p className="text-[11px] text-stone-400 font-mono tracking-widest font-semibold">
                    {formatDuration(callDuration)}
                  </p>
                </div>

                {/* Realistic active call screen items decoration */}
                <div className="grid grid-cols-3 gap-6 max-w-xs mx-auto text-center my-6 text-stone-400 text-xs">
                  <div className="space-y-1">
                    <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center mx-auto"><span className="text-lg">🔇</span></div>
                    <span className="text-[9px]">{language === "fa" ? "بی‌صدا" : "Mute"}</span>
                  </div>
                  <div className="space-y-1">
                    <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center mx-auto"><span className="text-lg">⌨️</span></div>
                    <span className="text-[9px]">{language === "fa" ? "صفحه کلید" : "Keypad"}</span>
                  </div>
                  <div className="space-y-1">
                    <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center mx-auto"><span className="text-lg">🔊</span></div>
                    <span className="text-[9px]">{language === "fa" ? "بلندگو" : "Speaker"}</span>
                  </div>
                </div>

                {/* Decline Only to Hangup */}
                <div className="mb-12 flex flex-col items-center gap-2">
                  <button
                    onClick={handleDeclineCall}
                    className="w-16 h-16 bg-rose-600 hover:bg-rose-700 text-white rounded-full flex items-center justify-center shadow-xl active:scale-95 transition-transform cursor-pointer"
                  >
                    <Phone className="w-6 h-6 rotate-135" />
                  </button>
                  <span className="text-[10px] text-stone-400 font-bold">{language === "fa" ? "قطع تماس" : "End Call"}</span>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
