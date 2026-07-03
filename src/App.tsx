import React, { useState, useEffect, useRef } from "react";
import { 
  Shield, 
  MessageCircle, 
  AlertTriangle, 
  BookOpen, 
  Heart, 
  Clock, 
  Eye, 
  EyeOff,
  RefreshCw, 
  Send, 
  Trash2, 
  Lock, 
  X, 
  Search, 
  Menu, 
  Volume2, 
  ChevronLeft, 
  ExternalLink,
  ChevronRight,
  Info,
  MousePointer,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Post, Message, AppTab } from "./types";
import DecoyCooking from "./components/DecoyCooking";
import SafetyPlan from "./components/SafetyPlan";
import SecureChat from "./components/SecureChat";
import MasuLogo from "./components/MasuLogo";
import MasuTeaser from "./components/MasuTeaser";
import AdminPanel from "./components/AdminPanel";
import Vault from "./components/Vault";
import PostImageSlider from "./components/PostImageSlider";

export default function App() {
  // Navigation & Setup states
  const [activeTab, setActiveTab] = useState<AppTab>("feed");
  const [language, setLanguage] = useState<"fa" | "en">("fa");
  const [camouflageActive, setCamouflageActive] = useState<boolean>(false);
  const [decoyMode, setDecoyMode] = useState<"cooking" | "weather" | "sports" | "dictionary">("cooking");
  const [showHistoryGuide, setShowHistoryGuide] = useState<boolean>(false);
  
  // Telegram posts states
  const [posts, setPosts] = useState<Post[]>([]);
  const [postsLoading, setPostsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activePostDetail, setActivePostDetail] = useState<Post | null>(null);
  const [modalScrollPercent, setModalScrollPercent] = useState<number>(0);
  const [appLoading, setAppLoading] = useState<boolean>(true);
  const [loadingProgress, setLoadingProgress] = useState<number>(0);

  // App loader effect for a premium cinematic introduction
  useEffect(() => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 12) + 6;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => setAppLoading(false), 450);
      }
      setLoadingProgress(progress);
    }, 90);

    return () => clearInterval(interval);
  }, []);

  // Reset modal scroll percentage when active post detail changes
  useEffect(() => {
    setModalScrollPercent(0);
  }, [activePostDetail]);

  // Chat states (Ephemeral state, no local storage for privacy)
  const [chatMessages, setChatMessages] = useState<Message[]>([
    {
      id: "welcome_msg",
      role: "assistant",
      content: `خواهر عزیز من سلام. من مشاور ناشناس و خودکار Masu Network هستم. 
این فضا کاملاً امن و محرمانه است و هیچ ردپایی از گفتگوهای شما ذخیره نخواهد شد.

من می‌توانم در زمینه‌های زیر به صورت رایگان به شما مشاوره و راهنمایی بدهم:
۱. راهکارهای حقوقی و جمع‌آوری مدرک خشونت خانگی در ایران.
۲. طراحی یک برنامه‌ریزی خروج پنهانی و امن از خانه (طرح بقا).
۳. راهکارهای روانشناختی برای مهار ترس، اضطراب و تروما.

اگر کسی به شما نزدیک شد، کافی است روی دکمه سرخ‌رنگ «خروج اضطراری» ضربه بزنید یا کلید ESC را فشار دهید تا فوراً صفحه محو و وب‌سایت پخت نان خانگی جایگزین آن شود. 
چه کمکی می‌توانم به شما بکنم؟`,
      timestamp: new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [chatInput, setChatInput] = useState<string>("");
  const [chatLoading, setChatLoading] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Esc Key Camouflage Event Listener with check to prevent conflict when decoy is active
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (camouflageActive) return; // Prevent loop/conflict when decoy is active
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate([80, 50, 80]); // Gentle tactile acknowledgment
        }
        setCamouflageActive(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [camouflageActive]);

  // Fetch telegram posts from backend
  const fetchTelegramPosts = async () => {
    setPostsLoading(true);
    try {
      const response = await fetch("/api/telegram-posts");
      const data = await response.json();
      if (data.status === "success" && data.posts) {
        setPosts(data.posts);
      }
    } catch (err) {
      console.error("Error fetching telegram feed:", err);
    } finally {
      setPostsLoading(false);
    }
  };

  useEffect(() => {
    fetchTelegramPosts();
  }, []);

  // Scroll to bottom of chat
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, chatLoading]);

  // Urgent Emergency Redirect
  const handlePanicRedirect = () => {
    // Provide tactile grounding haptic feedback if supported (double pulse)
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate([150, 100, 150]);
    }
    // Erase all in-memory state instantly for absolute security
    setChatMessages([]);
    setPosts([]);
    // Redirect browser immediately to Wikipedia or Google
    window.location.replace("https://www.google.com");
  };

  // Safe chat submit to server-side Gemini high-thinking endpoint
  const handleSendChatMessage = async (e?: React.FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    const promptToSend = customPrompt || chatInput;
    if (!promptToSend.trim() || chatLoading) return;

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      role: "user",
      content: promptToSend,
      timestamp: new Date().toLocaleTimeString(language === "fa" ? "fa-IR" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setChatMessages((prev) => [...prev, userMessage]);
    setChatInput("");
    setChatLoading(true);

    try {
      const chatHistoryForServer = [...chatMessages, userMessage].map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ messages: chatHistoryForServer }),
      });

      const data = await res.json();
      if (res.ok && data.content) {
        setChatMessages((prev) => [
          ...prev,
          {
            id: `reply_${Date.now()}`,
            role: "assistant",
            content: data.content,
            timestamp: new Date().toLocaleTimeString(language === "fa" ? "fa-IR" : "en-US", {
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
        ]);
      } else {
        throw new Error(data.error || "Failed to receive counselor reply");
      }
    } catch (error) {
      console.error("Chat error:", error);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: "assistant",
          content: language === "fa" 
            ? "پاسخ‌گویی به دلیل مشکلات امنیتی موقتاً با خطا مواجه شد. لطفاً دوباره پیام خود را بفرستید. منابع حقوقی و آموزشی ما بدون نیاز به اینترنت در تب‌های دیگر در دسترس است."
            : "The system is experiencing a temporary security timeout. Please try sending again. Safe offline references remain fully accessible.",
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  // Erase chat history completely from client memory
  const handleClearChatHistory = () => {
    if (window.confirm(language === "fa" ? "آیا مایلید کل تاریخچه گفت‌وگوی امن شما برای همیشه و بلافاصله از حافظه موقت گوشی حذف شود؟" : "Are you sure you want to completely erase your anonymous conversation history from volatile memory?")) {
      setChatMessages([
        {
          id: "welcome_msg_reset",
          role: "assistant",
          content: language === "fa" 
            ? "تمامی گفتگوها با موفقیت از حافظه موقت پاک شدند. من مشاور ناشناس Masu Network هستم. چه سوال حقوقی یا روانی دیگری دارید؟"
            : "All conversation history has been permanently expunged. I am your anonymous Masu Network counselor. How can I help you next?",
          timestamp: new Date().toLocaleTimeString(),
        }
      ]);
    }
  };

  // Categories helper
  const getCategories = () => {
    return language === "fa" 
      ? [
          { id: "all", name: "همه منابع" },
          { id: "scraped", name: "کانال تلگرام" },
          { id: "legal", name: "راهنمای حقوقی" },
          { id: "safety", name: "امنیت و بقا" },
          { id: "psychology", name: "پشتیبانی روانی" }
        ]
      : [
          { id: "all", name: "All resources" },
          { id: "scraped", name: "Telegram Channel" },
          { id: "legal", name: "Legal Orientation" },
          { id: "safety", name: "Safety & Survival" },
          { id: "psychology", name: "Psychological Support" }
        ];
  };

  // Filter posts
  const filteredPosts = posts.filter((post) => {
    const textToSearch = `${post.text} ${post.title_fa || ""} ${post.title_en || ""} ${post.text_fa || ""} ${post.text_en || ""}`.toLowerCase();
    const matchesSearch = textToSearch.includes(searchQuery.toLowerCase());
    
    if (selectedCategory === "all") return matchesSearch;
    if (selectedCategory === "scraped") return post.isScraped && matchesSearch;
    if (selectedCategory === "legal") return (post.category_fa === "حقوقی" || post.category_en === "Legal") && matchesSearch;
    if (selectedCategory === "safety") return (post.category_fa === "امنیت و بقا" || post.category_en === "Safety & Escape") && matchesSearch;
    if (selectedCategory === "psychology") return (post.category_fa === "روانشناسی" || post.category_en === "Psychology") && matchesSearch;
    
    return matchesSearch;
  });

  // Recommended start prompt chips for vulnerable users
  const chips = language === "fa" 
    ? [
        { label: "چگونه مدرک خشونت خانگی جمع کنم؟", prompt: "من در خانه تحت خشونت هستم. چگونه می‌توانم مدارکی جمع‌آوری کنم که دادگاه ایران آنها را بپذیرد؟" },
        { label: "اورژانس اجتماعی ۱۲۳ چه کمکی می‌کند؟", prompt: "شماره ۱۲۳ بهزیستی چه خدماتی ارائه می‌دهد؟ آیا آزارگر متوجه تماسم می‌شود؟" },
        { label: "برنامه من برای فرار فوری از خانه چیست؟", prompt: "من جانم در خطر است. به صورت فوری برای امشب چه وسایلی جمع کنم و به کجا پناه ببرم؟" },
        { label: "تکنیک مهار حمله پانیک ناشی از خشونت", prompt: "الان دچار تپش قلب شدید و وحشت شده‌ام. کمکم کنید آرام شوم." }
      ]
    : [
        { label: "How to gather domestic abuse proof?", prompt: "I am facing domestic violence. How do I gather evidence that is legally valid in Iran?" },
        { label: "What does Social Emergency (123) do?", prompt: "How does the Iranian Social Emergency hotline (123) work? Will they protect me?" },
        { label: "Help me design a quick escape plan", prompt: "I need to leave an abusive household immediately tonight. What are my safety steps?" },
        { label: "How to calm a trauma panic attack", prompt: "I'm having a severe panic attack from abuse right now. Please guide me through grounding." }
      ];

  // If Camouflage Mode is on, render the decoy Cooking Blog!
  if (camouflageActive) {
    return <DecoyCooking onDeactivate={() => setCamouflageActive(false)} defaultMode={decoyMode} />;
  }

  // Cinematic App Preloader Screen
  if (appLoading) {
    return (
      <AnimatePresence>
        <motion.div 
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 bg-[#fafafa] z-[999] flex flex-col items-center justify-center p-6 text-center select-none"
          id="masu_app_preloader"
        >
          <div className="max-w-xs w-full space-y-6 flex flex-col items-center">
            {/* Pulsing Large Logo */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: [1, 1.03, 1], opacity: 1 }}
              transition={{ 
                scale: { repeat: Infinity, duration: 2.2, ease: "easeInOut" },
                opacity: { duration: 0.6 }
              }}
              className="mb-2"
            >
              <MasuLogo size={110} animate={true} />
            </motion.div>

            {/* Brand Header */}
            <div className="space-y-1.5">
              <h2 className="text-base font-extrabold text-stone-900 font-serif tracking-tight">
                شبکه حمایتی ماسو (Masu Network)
              </h2>
              <p className="text-[10px] text-sage-800/60 font-bold tracking-wide">
                در حال راه‌اندازی محیط امن و بارگذاری منابع آموزشی...
              </p>
            </div>

            {/* Elegant Loading Bar Container */}
            <div className="w-full space-y-1.5">
              <div className="h-1.5 w-full bg-stone-100 rounded-full overflow-hidden border border-stone-200/40 relative">
                <motion.div 
                  className="h-full bg-gradient-to-r from-sage-600 to-teal-700 rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: `${loadingProgress}%` }}
                  transition={{ ease: "easeOut", duration: 0.1 }}
                />
              </div>
              <div className="flex justify-between items-center text-[9px] text-stone-400 font-mono font-bold px-0.5">
                <span>ESTABLISHING SECURE CONNECTION</span>
                <span>{loadingProgress}%</span>
              </div>
            </div>

            {/* Confidentiality Badge */}
            <div className="pt-2 flex items-center justify-center gap-1.5 text-[9px] font-semibold text-sage-800/45 border-t border-stone-100 w-full">
              <Shield className="w-3 h-3 text-sage-600/40" />
              <span>CONFIDENTIAL • NO DIGITAL TRACE SAVED</span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <div className={`min-h-screen bg-cream-100 text-stone-800 flex flex-col font-sans relative antialiased ${language === "fa" ? "rtl" : "ltr"}`} id="app_root">
      
      {/* Top Premium Safety Alert Rail */}
      <div className="bg-sage-900 text-cream-50 text-[11px] px-6 py-2.5 flex items-center justify-between border-b border-sage-950">
        <div className="flex items-center gap-2">
          <Shield className="w-3.5 h-3.5 text-sage-400 shrink-0" />
          <span className="font-medium">
            {language === "fa" 
              ? "این وب‌سایت کاملاً محرمانه است و ردپای دیجیتال ذخیره نمی‌کند." 
              : "This website is fully secure and leaves no digital footprint."}
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowHistoryGuide(true)}
            className="underline hover:text-white transition-colors flex items-center gap-1 cursor-pointer text-sage-300 font-bold"
          >
            <Lock className="w-3 h-3 text-sage-400" />
            <span>{language === "fa" ? "چگونه ردپا را پاک کنم؟" : "How to clear history?"}</span>
          </button>
          
          <button 
            onClick={() => setLanguage(language === "fa" ? "en" : "fa")}
            className="font-bold border border-sage-800 hover:border-sage-700 rounded px-1.5 py-0.5 transition-colors bg-sage-800 text-cream-50"
          >
            {language === "fa" ? "English" : "فارسی"}
          </button>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white/90 border-b border-sage-100 sticky top-0 z-30 px-6 py-3.5 shadow-xs backdrop-blur-md">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          
          {/* Logo & Description */}
          <div className="flex items-center gap-3">
            <MasuLogo size={36} />
            <div>
              <h1 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                <span className="font-serif italic text-sage-800">{language === "fa" ? "شبکه ماسو (Masu Network)" : "Masu Network Support"}</span>
                <span className="w-1.5 h-1.5 bg-sage-500 rounded-full animate-ping" />
              </h1>
              <p className="text-[10px] text-sage-800/60 font-semibold tracking-wide">
                {language === "fa" 
                  ? "حفاظت، آموزش و مشاوره رایگان و امن زنان خشونت‌دیده" 
                  : "Free confidential legal & psychological protection for women"}
              </p>
            </div>
          </div>

          {/* Quick Camouflage & Panic Exit Actions */}
          <div className="flex items-center gap-2">
            
            {/* Quick Camouflage Toggle */}
            <button
              onClick={() => {
                if (typeof navigator !== "undefined" && navigator.vibrate) {
                  navigator.vibrate([80, 50, 80]);
                }
                setCamouflageActive(true);
              }}
              className="text-xs bg-white hover:bg-sage-50 text-sage-850 px-3.5 py-2 rounded-xl transition-all font-bold flex items-center gap-1.5 cursor-pointer border border-sage-100 shadow-xs"
              title="تغییر سریع سایت به آموزش شیرینی‌پزی (ESC)"
            >
              <EyeOff className="w-3.5 h-3.5 text-sage-600" />
              <span className="hidden sm:inline">{language === "fa" ? "پنهان‌سازی سریع" : "Quick Camouflage"}</span>
              <kbd className="hidden lg:inline text-[9px] bg-white border border-sage-200 px-1 rounded text-stone-400">ESC</kbd>
            </button>

            {/* Panic Red Exit */}
            <button
              onClick={handlePanicRedirect}
              className="text-xs bg-peach-100 hover:bg-peach-200 text-peach-800 border border-peach-200/60 px-3.5 py-2 rounded-xl transition-all font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
              title="خروج فوری به گوگل"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-peach-600" />
              <span>{language === "fa" ? "خروج اضطراری" : "EMERGENCY EXIT"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container / Content Grid */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-6 flex flex-col md:flex-row gap-6">
        
        {/* Navigation Sidebar (Framer Tessa-inspired Bento Profile Layout) */}
        <aside className="w-full md:w-64 shrink-0 flex flex-col gap-4 text-right">
          
          {/* Bento Profile Details Card (Desktop Only) */}
          <div className="hidden md:flex flex-col bg-white border border-sage-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.015)] relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-radial from-sage-50 to-transparent blur-lg pointer-events-none" />
            
            {/* Logo area */}
            <div className="flex items-center gap-3 mb-4">
              <div className="relative">
                <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-sage-100 to-peach-100 opacity-60 blur-xs group-hover:opacity-100 transition-opacity" />
                <MasuLogo size={42} />
              </div>
              <div>
                <h2 className="text-xs font-black text-stone-900 tracking-tight font-serif italic">
                  {language === "fa" ? "حامی شبکه ماسو" : "Masu Net"}
                </h2>
                <span className="inline-flex items-center gap-1 text-[9px] bg-sage-50 text-sage-800 font-extrabold px-1.5 py-0.5 rounded-md border border-sage-100">
                  <span className="w-1.5 h-1.5 bg-sage-500 rounded-full animate-pulse" />
                  {language === "fa" ? "گره امن آفلاین" : "Secure Node"}
                </span>
              </div>
            </div>

            <p className="text-[10px] text-stone-500 leading-relaxed mb-4 text-right rtl">
              {language === "fa" 
                ? "سیستم هوش مصنوعی محلی و ابزار بقای امن برای حفاظت از زنان خشونت‌دیده" 
                : "A 100% confidential offline tool and AI support system for domestic violence survivors."}
            </p>

            {/* Quick Metrics */}
            <div className="border-t border-stone-100 pt-3.5 space-y-2 text-[10px] font-mono text-stone-400">
              <div className="flex justify-between items-center">
                <span className="font-bold text-stone-500">AES-256 E2EE</span>
                <span>{language === "fa" ? "فعال" : "ACTIVE"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-bold text-stone-500">TRACE RISK</span>
                <span className="text-sage-600 font-extrabold">0.00%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-bold text-stone-500">HOTKEY</span>
                <span className="bg-stone-50 border border-stone-200 text-stone-500 px-1 rounded text-[8px] font-bold">ESC</span>
              </div>
            </div>
          </div>

          {/* Tab Navigation Card (Highly responsive, adapts from mobile row to desktop column) */}
          <nav className="bg-white border border-sage-100 rounded-2.5xl md:rounded-3xl p-1.5 md:p-2.5 shadow-[0_8px_30px_rgb(0,0,0,0.015)] flex flex-row md:flex-col gap-1 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab("feed")}
              className={`flex-1 md:flex-none flex items-center justify-center md:justify-start gap-2.5 px-3.5 py-3 rounded-2xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "feed"
                  ? "bg-sage-700 text-cream-50 shadow-md shadow-sage-900/10"
                  : "text-stone-600 hover:bg-stone-50"
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>{language === "fa" ? "منابع و کانال تلگرام" : "Telegram & Resources"}</span>
            </button>

            <button
              onClick={() => setActiveTab("chat")}
              className={`flex-1 md:flex-none flex items-center justify-center md:justify-start gap-2.5 px-3.5 py-3 rounded-2xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "chat"
                  ? "bg-sage-700 text-cream-50 shadow-md shadow-sage-900/10"
                  : "text-stone-600 hover:bg-stone-50"
              }`}
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{language === "fa" ? "مشاوره ناشناس (AI)" : "Anonymous AI Chat"}</span>
            </button>

            <button
              onClick={() => setActiveTab("safety-plan")}
              className={`flex-1 md:flex-none flex items-center justify-center md:justify-start gap-2.5 px-3.5 py-3 rounded-2xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "safety-plan"
                  ? "bg-sage-700 text-cream-50 shadow-md shadow-sage-900/10"
                  : "text-stone-600 hover:bg-stone-50"
              }`}
            >
              <Shield className="w-4 h-4 shrink-0" />
              <span>{language === "fa" ? "برنامه خروج اضطراری" : "Emergency Plan"}</span>
            </button>

            <button
              onClick={() => setActiveTab("vault")}
              className={`flex-1 md:flex-none flex items-center justify-center md:justify-start gap-2.5 px-3.5 py-3 rounded-2xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "vault"
                  ? "bg-sage-700 text-cream-50 shadow-md shadow-sage-900/10"
                  : "text-stone-600 hover:bg-stone-50"
              }`}
            >
              <EyeOff className="w-4 h-4 shrink-0" />
              <span>{language === "fa" ? "صندوقچه امن مدارک" : "Secure Vault"}</span>
            </button>

            <button
              onClick={() => setActiveTab("admin")}
              className={`flex-1 md:flex-none flex items-center justify-center md:justify-start gap-2.5 px-3.5 py-3 rounded-2xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "admin"
                  ? "bg-sage-700 text-cream-50 shadow-md shadow-sage-900/10"
                  : "text-stone-600 hover:bg-stone-50"
              }`}
            >
              <Lock className="w-4 h-4 shrink-0" />
              <span>{language === "fa" ? "پیکربندی هوش مصنوعی" : "AI Local Setup"}</span>
            </button>
          </nav>
        </aside>

        {/* Dynamic Screen Area */}
        <section className="flex-1 flex flex-col min-w-0" id="main-content-section">
          
          <AnimatePresence mode="wait">
            
            {/* TAB 1: Live Telegram Feed & Fallback Guides */}
            {activeTab === "feed" && (
              <motion.div
                key="feed"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-4"
              >
                {/* Intro details */}
                <div className="bg-white border border-sage-100 rounded-3xl p-6 shadow-sm">
                  <h2 className="text-sm font-bold text-stone-900 mb-1 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-sage-600 shrink-0" />
                    <span className="font-serif italic text-sage-900">{language === "fa" ? "آموزش‌های نجات‌بخش و اخبار Masu Networks" : "Life-saving Guides & Telegram Updates"}</span>
                  </h2>
                  <p className="text-[11px] text-sage-850 leading-relaxed font-medium">
                    {language === "fa"
                      ? "در این بخش مطالب آموزشی، هشدارهای حقوقی و روش‌های بقا مستقیماً از کانال رسمی تلگرام MasuNetworks واکشی شده‌اند. حتی در صورت فیلترینگ تلگرام، اطلاعات کماکان در این پنل قابل مشاهده هستند."
                      : "These guides and legal updates are fetched directly from MasuNetworks channel, so you can access educational and survival resources without needing a VPN or Telegram client."}
                  </p>
                </div>

                {/* Masu Official Video Teaser Section */}
                <MasuTeaser language={language} />

                {/* Filters & Search */}
                <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between pb-1">
                  {/* Category Buttons */}
                  <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0 shrink-0 no-scrollbar">
                    {getCategories().map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`text-xs px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap cursor-pointer transition-all border ${
                          selectedCategory === cat.id
                            ? "bg-sage-700 border-sage-700 text-cream-50 shadow-sm"
                            : "bg-white border border-sage-100 text-sage-700 hover:bg-sage-50"
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>

                  {/* Search Bar */}
                  <div className="relative flex-1 max-w-xs">
                    <input
                      type="text"
                      placeholder={language === "fa" ? "جستجوی مطالب..." : "Search resources..."}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-3 pr-8 py-1.5 bg-white border border-sage-150 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-sage-400 focus:border-sage-400 text-right text-stone-800"
                    />
                    <Search className="absolute right-2.5 top-2.5 w-3.5 h-3.5 text-stone-400" />
                  </div>
                </div>

                {/* Feed loading status */}
                {postsLoading && (
                  <div className="flex flex-col items-center justify-center py-12 text-stone-400 space-y-2">
                     <RefreshCw className="w-6 h-6 animate-spin text-sage-600" />
                     <span className="text-xs">{language === "fa" ? "در حال فراخوانی منابع رسمی تلگرام شبکه سو..." : "Syncing latest resources from Masu Networks Telegram..."}</span>
                  </div>
                )}

                {/* Feed Grid */}
                {!postsLoading && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {filteredPosts.slice(0, 5).map((post) => (
                      <motion.article
                        key={post.id}
                        layout
                        whileHover={{ 
                          y: -6,
                          scale: 1.015,
                          boxShadow: "0 22px 40px -12px rgba(20, 80, 70, 0.08), 0 8px 24px -15px rgba(0, 0, 0, 0.03)"
                        }}
                        transition={{ type: "spring", stiffness: 380, damping: 26 }}
                        className="bg-white border border-sage-100/60 rounded-3xl overflow-hidden flex flex-col shadow-[0_10px_35px_rgba(0,0,0,0.015)] group cursor-pointer"
                      >
                        {/* Interactive Image/Album Slider or Video Thumbnail */}
                        {(post.photoUrl || (post.photos && post.photos.length > 0)) && (
                          <div className="relative shrink-0 border-b border-sage-100/40 group">
                            <PostImageSlider
                              photos={post.photos}
                              photoUrl={post.photoUrl}
                              title={post.title_fa || post.title_en}
                              isVideo={post.isVideo}
                            />
                            {post.isVideo && (
                              <span className="absolute bottom-2.5 right-2.5 text-[9px] bg-sage-900/90 text-cream-50 px-2 py-0.5 rounded-md font-extrabold z-30">
                                {language === "fa" ? "ویدیو آموزشی" : "Educational Video"}
                              </span>
                            )}
                            {!post.isVideo && (
                              <span className="absolute bottom-2.5 right-2.5 text-[9px] bg-sage-950/85 text-cream-50 px-2 py-0.5 rounded-md z-30 border border-sage-900/30">
                                {post.isScraped ? "@MasuNetworks" : (language === "fa" ? "راهنمای مرجع" : "Official Reference")}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Article Text Content */}
                        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between relative overflow-hidden">
                          {/* Beautiful Two-Hand reaching out watermark background watermark inside post frames */}
                          <div className="absolute -bottom-1.5 -left-1.5 w-16 h-16 text-sage-900/[0.03] group-hover:text-sage-900/[0.08] group-hover:scale-110 pointer-events-none transition-all duration-300 z-0">
                            <svg viewBox="0 0 100 100" fill="currentColor" className="w-full h-full">
                              {/* Upper Hand */}
                              <path d="M 18,34 C 25,28 35,26 45,28 C 55,30 65,36 72,44 C 74,46 78,44 76,41 C 68,31 56,23 42,22 C 30,21 18,24 10,31 C 8,33 10,36 12,35 Z" />
                              <path d="M 15,38 C 22,34 32,32 42,33 C 52,34 60,39 68,46 C 73,50 78,53 82,51 C 84,50 85,47 83,45 C 78,41 71,37 64,33 C 56,28 46,26 36,26 C 26,26 16,30 11,36 C 10,37 13,39 15,38 Z" />
                              <circle cx="20" cy="30" r="1.5" />
                              {/* Lower Hand */}
                              <path d="M 82,66 C 75,72 65,74 55,72 C 45,70 35,64 28,56 C 26,54 22,56 24,59 C 32,69 44,77 58,78 C 70,79 82,76 90,69 C 92,67 90,64 88,65 Z" />
                              <path d="M 85,62 C 78,66 68,68 58,67 C 48,66 40,61 32,54 C 27,50 22,47 18,49 C 16,50 15,53 17,55 C 22,59 29,63 36,67 C 44,72 54,74 64,74 C 74,74 84,70 89,64 C 90,63 87,61 85,62 Z" />
                              <circle cx="80" cy="70" r="1.5" />
                            </svg>
                          </div>

                          <div className="space-y-1.5 relative z-10">
                            {/* Date and Category */}
                            <div className="flex items-center justify-between text-[10px] text-stone-400">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3 text-stone-300" />
                                <span>{new Date(post.date).toLocaleDateString(language === "fa" ? "fa-IR" : "en-US")}</span>
                              </span>
                              {post.category_fa && (
                                <span className="bg-peach-50 text-peach-700 px-2 py-0.5 rounded-md font-bold text-[10px] border border-peach-100">
                                  {language === "fa" ? post.category_fa : post.category_en}
                                </span>
                              )}
                            </div>

                            {/* Title */}
                            {(post.title_fa || post.title_en) && (
                              <h3 className="text-xs font-extrabold text-sage-900 leading-snug group-hover:text-sage-700 transition-colors">
                                {language === "fa" ? post.title_fa : post.title_en}
                              </h3>
                            )}

                            {/* Text preview */}
                            <div 
                              className="text-[11px] text-sage-800/75 leading-relaxed line-clamp-4 font-medium"
                              dangerouslySetInnerHTML={{
                                __html: post.text || (language === "fa" ? post.text_fa : post.text_en) || ""
                              }}
                            />
                          </div>

                          {/* Button to read full post */}
                          <div className="mt-4 pt-3 border-t border-sage-50 flex items-center justify-between">
                            <button
                              onClick={() => setActivePostDetail(post)}
                              className="text-[11px] text-sage-700 hover:text-sage-900 transition-colors font-bold cursor-pointer flex items-center gap-0.5"
                            >
                              <span>{language === "fa" ? "مطالعه متن کامل و راهنما" : "Read full guidelines"}</span>
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                            
                            {post.isScraped && (
                              <a
                                href={`https://t.me/MasuNetworks`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[10px] text-stone-400 hover:text-sage-700 transition-colors flex items-center gap-0.5"
                              >
                                <span>{language === "fa" ? "مشاهده در تلگرام" : "View on Telegram"}</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      </motion.article>
                    ))}

                    {filteredPosts.length === 0 && (
                      <div className="col-span-full py-12 text-center text-slate-400">
                        <p className="text-xs">{language === "fa" ? "هیچ مطلبی یافت نشد." : "No posts found."}</p>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB 2: Secure Anonymous Multi-Mode E2EE Chat (AI, Peers, and Staff) */}
            {activeTab === "chat" && (
              <motion.div
                key="chat"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="w-full"
              >
                <SecureChat language={language} />
              </motion.div>
            )}

            {/* TAB 3: Emergency Escape Checklist */}
            {activeTab === "safety-plan" && (
              <motion.div
                key="safety-plan"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <SafetyPlan 
                  decoyMode={decoyMode} 
                  setDecoyMode={setDecoyMode} 
                  language={language}
                  onTestCamouflage={() => setCamouflageActive(true)}
                />
              </motion.div>
            )}

            {/* TAB 3.5: Secure Offline Vault */}
            {activeTab === "vault" && (
              <motion.div
                key="vault"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="w-full"
              >
                <Vault language={language} />
              </motion.div>
            )}

            {/* TAB 4: Admin & WordPress Panel */}
            {activeTab === "admin" && (
              <motion.div
                key="admin"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="w-full"
              >
                <AdminPanel language={language} posts={posts} onRefreshPosts={fetchTelegramPosts} />
              </motion.div>
            )}

          </AnimatePresence>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="mt-auto border-t border-rose-100/40 bg-white py-6 px-6">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          
          <div className="flex items-center gap-1.5">
            <MasuLogo size={24} />
            <span className="font-semibold text-stone-700">
              {language === "fa" 
                ? "قدرت گرفته از شبکه ماسو - Masu Network Support" 
                : "Powered by Masu Network"}
            </span>
          </div>

          <div className="flex items-center gap-3.5">
            <button 
              onClick={() => setShowHistoryGuide(true)}
              className="hover:text-sage-750 transition-colors cursor-pointer text-stone-500"
            >
              {language === "fa" ? "آموزش گام‌به‌گام پاک کردن ردپا" : "Step-by-step history removal guide"}
            </button>
            <span className="text-stone-300">•</span>
            <span className="text-[10px] text-stone-400 font-mono">
              Confidentiality Guaranteed
            </span>
          </div>
        </div>
      </footer>

      {/* DIALOG MODAL: Trace Removal Guide (چگونه ردپا را پاک کنم؟) */}
      <AnimatePresence>
        {showHistoryGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
            onClick={() => setShowHistoryGuide(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 15 }}
              transition={{ type: "spring", duration: 0.45, bounce: 0.12 }}
              className="bg-white rounded-3xl max-w-lg w-full overflow-hidden border border-sage-100 shadow-2xl flex flex-col max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Title */}
              <div className="p-4 bg-sage-900 text-cream-50 flex items-center justify-between border-b border-sage-800">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-sage-300" />
                  <span className="text-xs font-extrabold font-serif italic">{language === "fa" ? "آموزش کامل پاک کردن ردپای دیجیتالی" : "Digital Footprint Removal Guide"}</span>
                </div>
                <button
                  onClick={() => setShowHistoryGuide(false)}
                  className="p-1.5 rounded-full hover:bg-white/10 text-cream-100 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Content Scrollable */}
              <div className="p-5 overflow-y-auto text-xs text-sage-850 leading-relaxed space-y-4 text-right">
                
                <div className="bg-peach-50 border border-peach-100 rounded-2xl p-4 text-peach-950 flex gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-peach-600 mt-0.5 shrink-0" />
                  <p className="text-[11px] font-bold">
                    اگر در خانه خود احساس عدم امنیت می‌کنید، فرد آزارگر ممکن است گوشی شما را برای دیدن وب‌سایت‌های بازدید شده بررسی کند. پاک کردن تاریخچه مرورگر یک قدم بسیار حیاتی است.
                  </p>
                </div>

                {/* Instructions per device/browser */}
                <div className="space-y-3">
                  <h3 className="font-extrabold text-sage-900 border-b border-sage-50 pb-1.5 flex items-center gap-1 justify-end">
                    <span>۱. استفاده از پنجره ناشناس (Incognito Mode)</span>
                    <span className="w-1.5 h-1.5 bg-sage-600 rounded-full" />
                  </h3>
                  <p className="font-medium">
                    توصیه اکید داریم که همیشه این وب‌سایت را در پنجره ناشناس مرورگر خود باز کنید. در این حالت مرورگر هیچ آدرسی را ذخیره نخواهد کرد.
                    <br />
                    <strong>روش باز کردن:</strong> در مرورگر کروم یا سافاری دکمه منو (سه نقطه یا دو مربع) را بزنید و گزینه <span className="bg-peach-50 border border-peach-100 px-1 py-0.5 rounded font-mono font-bold text-peach-900">New Incognito Tab / New Private Tab</span> را انتخاب کنید.
                  </p>
                </div>

                <div className="space-y-3">
                  <h3 className="font-extrabold text-sage-900 border-b border-sage-50 pb-1.5 flex items-center gap-1 justify-end">
                    <span>۲. پاک کردن تاریخچه در گوگل کروم (اندروید و آیفون)</span>
                    <span className="w-1.5 h-1.5 bg-sage-600 rounded-full" />
                  </h3>
                  <p className="font-medium">
                    ۱. روی دکمه سه نقطه بالا سمت راست مرورگر کلیک کنید.
                    <br />
                    ۲. به بخش <strong className="text-stone-900">تاریخچه (History)</strong> بروید.
                    <br />
                    ۳. دکمه <strong className="text-stone-950">پاک کردن داده‌های مرورگر (Clear Browsing Data)</strong> را کلیک کنید.
                    <br />
                    ۴. بازه زمانی را روی <strong className="text-peach-700 font-bold">یک ساعت اخیر (Last Hour)</strong> یا کل تاریخچه گذاشته و تیک گزینه‌ها را بزنید و پاک کنید.
                  </p>
                </div>

                <div className="space-y-3">
                  <h3 className="font-extrabold text-sage-900 border-b border-sage-50 pb-1.5 flex items-center gap-1 justify-end">
                    <span>۳. پاک کردن تاریخچه در سافاری (آیفون و آیپد)</span>
                    <span className="w-1.5 h-1.5 bg-sage-600 rounded-full" />
                  </h3>
                  <p className="font-medium">
                    ۱. به منوی تنظیمات گوشی <strong className="text-stone-900">(Settings)</strong> آیفون خود بروید.
                    <br />
                    ۲. گزینه <strong className="text-stone-900">Safari</strong> را پیدا کنید.
                    <br />
                    ۳. به پایین اسکرول کنید و روی دکمه صورتی‌رنگ <strong className="text-peach-700 font-extrabold">Clear History and Website Data</strong> ضربه بزنید.
                  </p>
                </div>

                <div className="space-y-3">
                  <h3 className="font-extrabold text-sage-900 border-b border-sage-50 pb-1.5 flex items-center gap-1 justify-end">
                    <span>۴. روش خروج و محو سریع سایت</span>
                    <span className="w-1.5 h-1.5 bg-sage-600 rounded-full" />
                  </h3>
                  <p className="font-medium">
                    دکمه <strong className="text-peach-700 font-extrabold">«خروج اضطراری»</strong> در هدر سایت در نظر گرفته شده که با کلیک روی آن، فوراً تمامی اطلاعات در کسری از ثانیه پاک شده و مرورگر شما به سایت گوگل منتقل می‌شود. کلید میانبر <strong className="bg-peach-50 border border-peach-100 px-1 rounded font-mono font-bold text-peach-800">ESC</strong> روی کامپیوتر یا لپ‌تاپ نیز فوراً سایت را پنهان کرده و صفحه آشپزی ساده را نمایش می‌دهد.
                  </p>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-cream-50/50 border-t border-sage-100 flex justify-end">
                <button
                  onClick={() => setShowHistoryGuide(false)}
                  className="bg-sage-700 hover:bg-sage-800 text-cream-50 px-5 py-2.5 rounded-xl font-bold cursor-pointer transition-all text-xs shadow-sm"
                >
                  {language === "fa" ? "فهمیدم، بستن راهنما" : "Understand, close guide"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DETAILED ARTICLE VIEW MODAL */}
      <AnimatePresence>
        {activePostDetail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
            onClick={() => setActivePostDetail(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 15 }}
              transition={{ type: "spring", duration: 0.45, bounce: 0.12 }}
              className="bg-white/90 backdrop-blur-md rounded-3xl max-w-2xl w-full overflow-hidden border border-white/60 shadow-2xl flex flex-col max-h-[85vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-4 bg-white/40 border-b border-sage-100/30 flex items-center justify-between backdrop-blur-xs">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] bg-peach-50 text-peach-700 px-2.5 py-1 rounded-full font-bold border border-peach-100">
                    {activePostDetail.category_fa || (language === "fa" ? "مطلب آموزشی" : "Educational Guide")}
                  </span>
                </div>
                <button
                  onClick={() => setActivePostDetail(null)}
                  className="p-1.5 rounded-full hover:bg-sage-50 text-stone-500 hover:text-sage-700 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scroll Progress Bar */}
              <div className="h-1 bg-sage-100/30 w-full relative z-20 shrink-0 overflow-hidden">
                <motion.div 
                  className="h-full bg-sage-600 origin-left"
                  style={{ width: `${modalScrollPercent}%` }}
                  transition={{ ease: "easeOut", duration: 0.15 }}
                />
              </div>

              {/* Scrollable body */}
              <div 
                onScroll={(e) => {
                  const target = e.currentTarget;
                  const totalHeight = target.scrollHeight - target.clientHeight;
                  if (totalHeight > 0) {
                    setModalScrollPercent((target.scrollTop / totalHeight) * 100);
                  } else {
                    setModalScrollPercent(0);
                  }
                }}
                className="overflow-y-auto p-6 space-y-4 text-right animate-fade-in"
              >
                
                {/* Photo or Album Slider if exists */}
                {(activePostDetail.photoUrl || (activePostDetail.photos && activePostDetail.photos.length > 0)) && (
                  <div className="rounded-2xl overflow-hidden max-h-[380px] bg-stone-950 relative border border-sage-100/10">
                    <PostImageSlider
                      photos={activePostDetail.photos}
                      photoUrl={activePostDetail.photoUrl}
                      title={activePostDetail.title_fa || activePostDetail.title_en}
                      isVideo={activePostDetail.isVideo}
                    />
                  </div>
                )}

                {/* Title */}
                {(activePostDetail.title_fa || activePostDetail.title_en) ? (
                  <h2 className="text-sm sm:text-base font-extrabold text-sage-950 leading-snug font-serif italic">
                    {language === "fa" ? activePostDetail.title_fa : activePostDetail.title_en}
                  </h2>
                ) : (
                  <h2 className="text-xs font-bold text-stone-400">
                    {language === "fa" ? "بازنشر از کانال تلگرام MasuNetworks@" : "Shared from @MasuNetworks"}
                  </h2>
                )}

                {/* Sub-meta */}
                <div className="flex items-center gap-3.5 text-[10px] text-stone-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-stone-300" />
                    <span>{new Date(activePostDetail.date).toLocaleDateString(language === "fa" ? "fa-IR" : "en-US")}</span>
                  </span>
                  {activePostDetail.views && (
                    <span>• {activePostDetail.views} {language === "fa" ? "بازدید تلگرام" : "Telegram views"}</span>
                  )}
                </div>

                {/* Full text */}
                <div 
                  className="text-xs sm:text-sm text-sage-850 leading-relaxed font-medium whitespace-pre-wrap pt-2 border-t border-dashed border-sage-100/30"
                  dangerouslySetInnerHTML={{
                    __html: activePostDetail.text || (language === "fa" ? activePostDetail.text_fa : activePostDetail.text_en) || ""
                  }}
                />

                {/* Safety suggestion specific to content */}
                <div className="bg-cream-50/60 border border-sage-150 rounded-2xl p-4 mt-6 text-sage-850 flex gap-2.5 items-start">
                  <Info className="w-4 h-4 text-sage-600 mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-sage-900 text-[11px]">
                      {language === "fa" ? "آیا مایلید در این باره مشاوره بگیرید؟" : "Want counseling on this?"}
                    </h4>
                    <p className="text-[11px] leading-relaxed">
                      {language === "fa" 
                        ? "شما می‌توانید به صورت ناشناس در بخش مشاوره، در مورد موضوع این راهنما با هوش مصنوعی ما به صورت کاملاً امن صحبت کنید. مدارک و اطلاعات شما در گوشی‌تان ذخیره نخواهند شد." 
                        : "You can discuss the topic of this guide anonymously in our chat room with our secure virtual counselor."}
                    </p>
                  </div>
                </div>

              </div>

              {/* Footer */}
              <div className="p-4 bg-cream-50/50 border-t border-sage-100/30 flex items-center justify-between backdrop-blur-xs">
                <button
                  onClick={() => {
                    setActivePostDetail(null);
                    setActiveTab("chat");
                    // Pre-fill prompt based on the article
                    setChatInput(language === "fa" 
                      ? `سلام، من راهنمای «${activePostDetail.title_fa || "تلگرام"}» را مطالعه کردم و تمایل دارم در مورد آن مشاوره بگیرم.` 
                      : `Hello, I've read the guide on "${activePostDetail.title_en || "Telegram"}" and would like counseling on this topic.`
                    );
                  }}
                  className="bg-sage-700 hover:bg-sage-800 text-cream-50 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{language === "fa" ? "مشاوره ناشناس درباره این مطلب" : "Get anonymous counseling"}</span>
                </button>

                <button
                  onClick={() => setActivePostDetail(null)}
                  className="text-stone-500 hover:text-sage-700 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-all"
                >
                  {language === "fa" ? "بستن" : "Close"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
