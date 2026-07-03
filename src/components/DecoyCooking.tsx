import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Heart, 
  Search, 
  BookOpen, 
  Clock, 
  Users, 
  Sun, 
  Cloud, 
  CloudRain,
  Wind, 
  Trophy, 
  Lock, 
  Shield, 
  AlertTriangle,
  ArrowRight,
  HelpCircle,
  TrendingUp,
  Globe,
  FileText
} from "lucide-react";

interface DecoyCookingProps {
  onDeactivate: () => void;
  defaultMode?: "cooking" | "weather" | "sports" | "dictionary";
}

export default function DecoyCooking({ onDeactivate, defaultMode = "cooking" }: DecoyCookingProps) {
  const [decoyMode, setDecoyMode] = useState<"cooking" | "weather" | "sports" | "dictionary">(defaultMode);
  const [searchQuery, setSearchQuery] = useState("");
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [canExitWithEsc, setCanExitWithEsc] = useState(false);

  // Initialize safety cooldown for ESC deactivation (2.5s) to block panic-mashing accidents
  useEffect(() => {
    const timer = setTimeout(() => {
      setCanExitWithEsc(true);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  // Listen to Escape key to deactivate decoy (a quick fallback for the user) with safety cooldown
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (!canExitWithEsc) {
          // Ignore ESC keydown during the initial panic cooldown period
          return;
        }
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate([100, 50, 100]); // Tactile return feedback
        }
        // If they press escape on the decoy page, let's allow exiting
        onDeactivate();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onDeactivate, canExitWithEsc]);

  // Handle fake login verification
  const handleFakeLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "1234") {
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate([100, 50, 100]); // Tactile return feedback
      }
      onDeactivate();
    } else {
      setLoginError("کد امنیتی یا کلمه عبور وارد شده با سرور مرکزی همخوانی ندارد. خطا: 403 Access Denied");
      setTimeout(() => setLoginError(""), 4000);
    }
  };

  // Safe Backdoor: Hidden triple-click on footer copyright or similar
  const [clickCount, setClickCount] = useState(0);
  const handleFooterClick = () => {
    const newCount = clickCount + 1;
    if (newCount >= 3) {
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate([100, 50, 100]); // Strong dual pulse confirming entry
      }
      onDeactivate();
    } else {
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(30); // Soft single pulse acknowledging the tap
      }
      setClickCount(newCount);
      // Reset count after 2 seconds of inactivity
      setTimeout(() => setClickCount(0), 2000);
    }
  };

  // Recipe Data
  const recipes = [
    {
      id: 1,
      title: "دستور پخت کیک هویج و گردوی خانگی خوشمزه",
      category: "شیرینی‌جات و کیک",
      time: "۵۰ دقیقه",
      difficulty: "آسان",
      servings: "۶ نفر",
      image: "https://images.unsplash.com/photo-1607301401219-4670121094b5?auto=format&fit=crop&q=80&w=600",
      intro: "یک کیک اسفنجی، با بافت فوق‌العاده نرم و عطر دارچین که بهترین انتخاب برای عصرانه‌های بهاری و پاییز است.",
      ingredients: ["آرد گندم: ۲ پیمانه", "هویج رنده شده: ۲ پیمانه", "تخم مرغ: ۴ عدد", "شکر قهوه‌ای: ۱ پیمانه", "روغن مایع: ۳/۴ پیمانه", "گردوی خرد شده: نصف پیمانه"]
    },
    {
      id: 2,
      title: "طرز تهیه نان باگت فرانسوی ترد و پفکی در فر خانگی",
      category: "نان‌های سنتی و فانتزی",
      time: "۱ ساعت و ۳۰ دقیقه",
      difficulty: "متوسط",
      servings: "۴ عدد نان",
      image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&q=80&w=600",
      intro: "پختن نان در خانه حس فوق‌العاده‌ای دارد. این دستور پخت به شما کمک می‌کند نان باگتی کاملاً ترد با مغز نرم بپزید.",
      ingredients: ["آرد فانتزی: ۵۰۰ گرم", "آب ولرم: ۳۲۰ میلی‌لیتر", "خمیر مایه فوری: ۷ گرم", "نمک: ۱۰ گرم", "شکر: ۱ قاشق چای‌خوری"]
    },
    {
      id: 3,
      title: "سوپ جو دوسر لعاب‌دار و مقوی برای سرماخوردگی",
      category: "سوپ و پیش‌غذا",
      time: "۳۵ دقیقه",
      difficulty: "بسیار آسان",
      servings: "۴ نفر",
      image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&q=80&w=600",
      intro: "یک سوپ سریع، رژیمی و بسیار مغذی که برای تقویت سیستم ایمنی بدن و تسکین گلو درد بی‌نظیر است.",
      ingredients: ["جو دوسر پرک: ۱ پیمانه", "سینه مرغ ریش‌شده: ۱۵۰ گرم", "هویج و سیب‌زمینی: ۱ عدد متوسط", "جعفری تازه خرد شده: ۳ قاشق غذاخوری"]
    }
  ];

  // Weather Data
  const citiesWeather = [
    { name: "تهران", temp: "۳۲°C", cond: "آفتابی و صاف", icon: "sun", aqi: "۸۵ - سالم", wind: "۱۲ کیلومتر بر ساعت" },
    { name: "مشهد", temp: "۲۸°C", cond: "کمی ابری", icon: "cloud", aqi: "۶۲ - سالم", wind: "۸ کیلومتر بر ساعت" },
    { name: "اصفهان", temp: "۳۴°C", cond: "غبارآلود", icon: "sun", aqi: "۱۲۵ - ناسالم برای گروه‌های حساس", wind: "۶ کیلومتر بر ساعت" },
    { name: "شیراز", temp: "۳۵°C", cond: "گرم و آفتابی", icon: "sun", aqi: "۵۴ - عالی", wind: "۱۵ کیلومتر بر ساعت" },
    { name: "تبریز", temp: "۲۴°C", cond: "بارش پراکنده", icon: "rain", aqi: "۳۸ - عالی", wind: "۱۸ کیلومتر بر ساعت" },
    { name: "رشت", temp: "۲۲°C", cond: "بارانی و مرطوب", icon: "rain", aqi: "۲۵ - عالی", wind: "۱۰ کیلومتر بر ساعت" },
    { name: "اهواز", temp: "۴۶°C", cond: "شدیداً گرم و غبارآلود", icon: "sun", aqi: "۱۵۲ - ناسالم", wind: "۲۰ کیلومتر بر ساعت" }
  ];

  // Sports Data
  const sportsNews = [
    { title: "تساوی دراماتیک استقلال و پرسپولیس در شهرآورد پایتخت", source: "فوتبال ایران", time: "۱ ساعت پیش", likes: 245, image: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=600" },
    { title: "آماده‌سازی تیم ملی والیبال برای حضور قدرتمند در مسابقات جهانی", source: "والیبال آسیا", time: "۳ ساعت پیش", likes: 112, image: "https://images.unsplash.com/photo-1592656094267-764a450201c5?auto=format&fit=crop&q=80&w=600" },
    { title: "برگزاری اردوی تیم ملی کشتی فرنگی در آکادمی ملی المپیک", source: "ورزش‌های رزمی", time: "۵ ساعت پیش", likes: 89, image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=600" }
  ];

  // Wikipedia/Dictionary Data
  const dictionaryTerms = [
    { term: "ترمودینامیک (Thermodynamics)", def: "شاخه‌ای از فیزیک و مکانیک که به بررسی رابطه میان حرارت، کار و انرژی مکانیکی می‌پردازد. قوانین چهارگانه ترمودینامیک مبنای موتورهای درون‌سوز و سامانه‌های برودتی هستند." },
    { term: "فتوسنتز (Photosynthesis)", def: "فرآیندی زیست‌شیمیایی که در آن گیاهان، جلبک‌ها و برخی باکتری‌ها با استفاده از نور خورشید، دی‌اکسید کربن و آب را به گلوکز و اکسیژن تبدیل می‌کنند." },
    { term: "فناوری بلاک‌چین (Blockchain)", def: "یک سیستم ثبت اطلاعات و گزارش توزیع‌شده به صورت غیرمتمرکز که امنیت داده‌ها را بدون نیاز به واسطه‌های مرکزی (مانند بانک‌ها) با تکنیک‌های رمزنگاری تأمین می‌کند." }
  ];

  // Filters logic
  const filteredRecipes = recipes.filter(
    (r) => r.title.includes(searchQuery) || r.intro.includes(searchQuery)
  );
  
  const filteredWeather = citiesWeather.filter(
    (c) => c.name.includes(searchQuery) || c.cond.includes(searchQuery)
  );

  const filteredSports = sportsNews.filter(
    (s) => s.title.includes(searchQuery) || s.source.includes(searchQuery)
  );

  const filteredDict = dictionaryTerms.filter(
    (d) => d.term.toLowerCase().includes(searchQuery.toLowerCase()) || d.def.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans pb-16 antialiased selection:bg-teal-200 selection:text-teal-900 rtl" id="decoy_root">
      
      {/* 100% Genuine Corporate Top Banner */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-40 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">
          
          {/* Decoy Brand Title based on current mode */}
          <div className="flex items-center gap-3">
            {decoyMode === "cooking" && (
              <>
                <span className="p-2 bg-orange-500 rounded-xl text-white shadow-xs">
                  <BookOpen className="w-5 h-5" />
                </span>
                <div className="text-right">
                  <span className="font-extrabold text-base text-orange-950 block">مطبخ آنلاین</span>
                  <span className="text-[9px] text-slate-400 font-semibold block">وبلاگ جامع آموزش آشپزی و قنادی خانگی</span>
                </div>
              </>
            )}

            {decoyMode === "weather" && (
              <>
                <span className="p-2 bg-blue-500 rounded-xl text-white shadow-xs">
                  <Cloud className="w-5 h-5" />
                </span>
                <div className="text-right">
                  <span className="font-extrabold text-base text-blue-950 block">سامانه پیش‌بینی آب و هوا</span>
                  <span className="text-[9px] text-slate-400 font-semibold block">سنجش برخط کیفیت هوا و داده‌های هواشناسی</span>
                </div>
              </>
            )}

            {decoyMode === "sports" && (
              <>
                <span className="p-2 bg-emerald-600 rounded-xl text-white shadow-xs">
                  <Trophy className="w-5 h-5" />
                </span>
                <div className="text-right">
                  <span className="font-extrabold text-base text-emerald-950 block">ورزش ۳۶۰</span>
                  <span className="text-[9px] text-slate-400 font-semibold block">پوشش لحظه‌ای رویدادها و نتایج مسابقات ورزشی</span>
                </div>
              </>
            )}

            {decoyMode === "dictionary" && (
              <>
                <span className="p-2 bg-violet-600 rounded-xl text-white shadow-xs">
                  <Globe className="w-5 h-5" />
                </span>
                <div className="text-right">
                  <span className="font-extrabold text-base text-violet-950 block font-serif">دانشنامه آزاد دهخدا</span>
                  <span className="text-[9px] text-slate-400 font-semibold block">فرهنگ واژگان، تعاریف علمی و معارف عمومی</span>
                </div>
              </>
            )}
          </div>

          {/* Fully Functional Navigation Tabs (Unlocks decoy flexibility) */}
          <div className="hidden md:flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button 
              onClick={() => { setDecoyMode("cooking"); setSearchQuery(""); }}
              className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-all ${decoyMode === "cooking" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"}`}
            >
              آموزش آشپزی
            </button>
            <button 
              onClick={() => { setDecoyMode("weather"); setSearchQuery(""); }}
              className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-all ${decoyMode === "weather" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"}`}
            >
              هواشناسی
            </button>
            <button 
              onClick={() => { setDecoyMode("sports"); setSearchQuery(""); }}
              className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-all ${decoyMode === "sports" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"}`}
            >
              اخبار ورزشی
            </button>
            <button 
              onClick={() => { setDecoyMode("dictionary"); setSearchQuery(""); }}
              className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-all ${decoyMode === "dictionary" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"}`}
            >
              دانشنامه و واژه‌نامه
            </button>
          </div>
          
          {/* Professional Secure Action Triggered as a Fake "Author Login" */}
          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                setUsername("");
                setPassword("");
                setLoginError("");
                setShowLoginModal(true);
              }}
              className="text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer border border-slate-200/40"
              title="ورود همکاران"
            >
              <Lock className="w-3.5 h-3.5 text-slate-500" />
              <span>ورود اعضا</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-3xl mx-auto px-4 mt-6">
        
        {/* Quick mobile navigation toggle */}
        <div className="flex md:hidden items-center justify-between gap-1 bg-slate-100 p-1 rounded-xl mb-5 overflow-x-auto no-scrollbar">
          <button 
            onClick={() => { setDecoyMode("cooking"); setSearchQuery(""); }}
            className={`text-[11px] px-2.5 py-1.5 rounded-lg font-bold whitespace-nowrap ${decoyMode === "cooking" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"}`}
          >
            آشپزی
          </button>
          <button 
            onClick={() => { setDecoyMode("weather"); setSearchQuery(""); }}
            className={`text-[11px] px-2.5 py-1.5 rounded-lg font-bold whitespace-nowrap ${decoyMode === "weather" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"}`}
          >
            هواشناسی
          </button>
          <button 
            onClick={() => { setDecoyMode("sports"); setSearchQuery(""); }}
            className={`text-[11px] px-2.5 py-1.5 rounded-lg font-bold whitespace-nowrap ${decoyMode === "sports" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"}`}
          >
            ورزش
          </button>
          <button 
            onClick={() => { setDecoyMode("dictionary"); setSearchQuery(""); }}
            className={`text-[11px] px-2.5 py-1.5 rounded-lg font-bold whitespace-nowrap ${decoyMode === "dictionary" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"}`}
          >
            دانشنامه
          </button>
        </div>

        {/* Global Search Input within Decoy View */}
        <div className="relative mb-6">
          <input
            type="text"
            placeholder={
              decoyMode === "cooking" ? "جستجوی دستور پخت، مواد اولیه..." :
              decoyMode === "weather" ? "جستجوی نام شهر، وضعیت جوی..." :
              decoyMode === "sports" ? "جستجوی اخبار ورزش، نتایج مسابقات..." :
              "جستجو در لغات، تعاریف علمی و مفاهیم..."
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-4 pr-10 py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-slate-300 focus:border-transparent text-xs sm:text-sm shadow-sm text-right"
          />
          <Search className="absolute right-3.5 top-3.5 w-4 h-4 text-slate-400" />
        </div>

        {/* ==================== MODE 1: COOKING BLOG ==================== */}
        {decoyMode === "cooking" && (
          <div className="space-y-6">
            <div className="bg-amber-50 border border-amber-200/50 p-5 rounded-2xl">
              <h1 className="text-base font-extrabold text-amber-950 mb-1.5">به وبلاگ آموزش شیرینی‌پزی و آشپزی ملل خوش آمدید</h1>
              <p className="text-xs text-amber-900/80 leading-relaxed font-medium">
                در اینجا صدها دستور پخت شیرینی، نان‌های فانتزی و پیش‌غذاهای خوشمزه را با ساده‌ترین زبان آموزش داده‌ایم. برای پخت کیک هویج، پخت باگت خانگی و سوپ‌های فصلی مقالات زیر را دنبال کنید.
              </p>
            </div>

            <div className="space-y-6">
              {filteredRecipes.map((recipe) => (
                <article key={recipe.id} className="bg-white rounded-2xl overflow-hidden border border-slate-150 shadow-sm">
                  <img
                    src={recipe.image}
                    alt={recipe.title}
                    className="w-full h-44 object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="p-5 sm:p-6">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-[10px] font-bold bg-orange-50 text-orange-700 px-2.5 py-1 rounded-lg">
                        {recipe.category}
                      </span>
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Heart className="w-3.5 h-3.5 text-rose-400 fill-current" />
                        <span className="text-[10px] font-bold text-slate-400">۴۲ پسند</span>
                      </div>
                    </div>

                    <h2 className="text-sm sm:text-base font-extrabold text-slate-900 mb-2">
                      {recipe.title}
                    </h2>
                    
                    <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                      {recipe.intro}
                    </p>

                    <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 border-t border-dashed border-slate-100 pt-4 mb-4">
                      <span>زمان: {recipe.time}</span>
                      <span>حجم: {recipe.servings}</span>
                      <span>سطح: {recipe.difficulty}</span>
                    </div>

                    <div>
                      <h3 className="text-xs font-bold text-slate-800 mb-2">مواد لازم برای تهیه:</h3>
                      <ul className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-600">
                        {recipe.ingredients.map((ing, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 bg-orange-400 rounded-full shrink-0" />
                            <span>{ing}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              ))}

              {filteredRecipes.length === 0 && (
                <div className="text-center py-10 bg-white rounded-2xl border border-slate-200">
                  <p className="text-slate-400 text-xs font-medium">موردی برای جستجوی شما یافت نشد.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== MODE 2: WEATHER SYSTEM ==================== */}
        {decoyMode === "weather" && (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200/50 p-5 rounded-2xl">
              <h1 className="text-base font-extrabold text-blue-950 mb-1.5">پیش‌بینی وضعیت جوی کلان‌شهرهای ایران</h1>
              <p className="text-xs text-blue-900/80 leading-relaxed font-medium">
                سامانه برخط رصد ایستگاه‌های سینوپتیک کشور. اطلاعات دما، کیفیت هوا (AQI) و سرعت باد به صورت دقیق و هر ۱۵ دقیقه بروزرسانی می‌شود.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredWeather.map((w, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-5 border border-slate-150 shadow-sm flex items-center justify-between">
                  <div className="space-y-2">
                    <span className="text-xs font-extrabold text-slate-400 uppercase">استان / شهر</span>
                    <h3 className="text-base font-extrabold text-slate-900">{w.name}</h3>
                    <p className="text-[11px] text-slate-600 font-medium">{w.cond}</p>
                    <div className="flex flex-col gap-1 text-[10px] text-slate-400 font-bold pt-1.5 border-t border-slate-50">
                      <span>کیفیت هوا: <span className={w.aqi.includes("ناسالم") ? "text-amber-600" : "text-emerald-600"}>{w.aqi}</span></span>
                      <span>سرعت باد: {w.wind}</span>
                    </div>
                  </div>

                  <div className="text-right flex flex-col items-end gap-2">
                    {w.icon === "sun" && <Sun className="w-8 h-8 text-amber-500 animate-pulse" />}
                    {w.icon === "cloud" && <Cloud className="w-8 h-8 text-blue-400" />}
                    {w.icon === "rain" && <CloudRain className="w-8 h-8 text-sky-500" />}
                    <span className="text-2xl font-black font-serif text-slate-800 tracking-tight">{w.temp}</span>
                  </div>
                </div>
              ))}

              {filteredWeather.length === 0 && (
                <div className="col-span-full text-center py-10 bg-white rounded-2xl border border-slate-200">
                  <p className="text-slate-400 text-xs font-medium">هیچ ایستگاه هواشناسی با این نام پیدا نشد.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== MODE 3: SPORTS NEWS ==================== */}
        {decoyMode === "sports" && (
          <div className="space-y-6">
            <div className="bg-emerald-50 border border-emerald-200/50 p-5 rounded-2xl">
              <h1 className="text-base font-extrabold text-emerald-950 mb-1.5">مرکز خبری ورزش و لیگ برتر ایران</h1>
              <p className="text-xs text-emerald-900/80 leading-relaxed font-medium">
                اخبار لیگ فوتبال ایران، دیدارهای تدارکاتی تیم ملی، نقل و انتقالات باشگاه‌های پایتخت و سایر ورزش‌های گروهی و انفرادی. همراه با نتایج زنده مسابقات.
              </p>
            </div>

            <div className="space-y-4">
              {filteredSports.map((item, idx) => (
                <div key={idx} className="bg-white rounded-2xl overflow-hidden border border-slate-150 shadow-sm flex flex-col sm:flex-row">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full sm:w-44 h-32 object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] font-bold text-emerald-600">{item.source}</span>
                        <span className="text-[9px] font-semibold text-slate-400">{item.time}</span>
                      </div>
                      <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">{item.title}</h3>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 pt-2 border-t border-slate-50 mt-2">
                      <span>پسندها: {item.likes}</span>
                      <span>•</span>
                      <span>دیدگاه‌ها: ۱۲</span>
                    </div>
                  </div>
                </div>
              ))}

              {filteredSports.length === 0 && (
                <div className="text-center py-10 bg-white rounded-2xl border border-slate-200">
                  <p className="text-slate-400 text-xs font-medium">خبری با مشخصات فوق پیدا نشد.</p>
                </div>
              )}
            </div>

            {/* Mock League Table */}
            <div className="bg-white rounded-2xl p-5 border border-slate-150 shadow-sm">
              <h3 className="text-xs font-black text-slate-900 mb-3 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>جدول رده‌بندی لیگ برتر خلیج فارس (موقت)</span>
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-[11px] text-slate-600">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-bold">
                      <th className="py-2">رتبه</th>
                      <th>تیم</th>
                      <th>بازی</th>
                      <th>امتیاز</th>
                      <th>وضعیت</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-50 font-semibold">
                      <td className="py-2 text-emerald-600 font-bold">۱</td>
                      <td className="text-slate-900 font-extrabold">پرسپولیس تهران</td>
                      <td>۲۴</td>
                      <td className="text-slate-900 font-black">۵۲</td>
                      <td className="text-emerald-600">برد-مساوی-برد</td>
                    </tr>
                    <tr className="border-b border-slate-50 font-semibold">
                      <td className="py-2 text-slate-600">۲</td>
                      <td className="text-slate-900 font-extrabold">سپاهان اصفهان</td>
                      <td>۲۴</td>
                      <td className="text-slate-900 font-black">۴۹</td>
                      <td className="text-emerald-600">برد-برد-باخت</td>
                    </tr>
                    <tr className="border-b border-slate-50 font-semibold">
                      <td className="py-2 text-slate-600">۳</td>
                      <td className="text-slate-900 font-extrabold">استقلال تهران</td>
                      <td>۲۴</td>
                      <td className="text-slate-900 font-black">۴۸</td>
                      <td className="text-amber-600">مساوی-برد-مساوی</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== MODE 4: DICTIONARY ==================== */}
        {decoyMode === "dictionary" && (
          <div className="space-y-6">
            <div className="bg-violet-50 border border-violet-200/50 p-5 rounded-2xl">
              <h1 className="text-base font-extrabold text-violet-950 mb-1.5">فرهنگ واژگان تخصصی و اصطلاحات علمی</h1>
              <p className="text-xs text-violet-900/80 leading-relaxed font-medium">
                دانشنامه مرجع جهت جستجو و مطالعه معانی اصطلاحات دانشگاهی، واژگان تخصصی زبان‌های خارجی و پدیده‌های زیست‌محیطی و تکنولوژی.
              </p>
            </div>

            <div className="space-y-4">
              {filteredDict.map((d, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-5 border border-slate-150 shadow-sm space-y-2">
                  <h3 className="text-xs sm:text-sm font-extrabold text-violet-900 border-r-4 border-violet-500 pr-2.5">
                    {d.term}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">
                    {d.def}
                  </p>
                </div>
              ))}

              {filteredDict.length === 0 && (
                <div className="text-center py-10 bg-white rounded-2xl border border-slate-200">
                  <p className="text-slate-400 text-xs font-medium">هیچ واژه علمی با این عنوان یافت نشد.</p>
                </div>
              )}
            </div>
          </div>
        )}

      </main>

      {/* 100% Genuine, Sterile corporate footer */}
      <footer className="mt-20 border-t border-slate-200/80 pt-6 text-center text-[10px] text-slate-400 font-bold select-none">
        <p>© ۱۴۰۵ تمامی حقوق معنوی مطالب محفوظ است. طراحی و توسعه توسط شرکت نرم‌افزاری ایده پویان.</p>
        
        {/* Secret Backdoor Access - Explained inside safety instruction tab */}
        <span 
          onClick={handleFooterClick}
          className="mt-2 inline-block cursor-pointer px-4 py-1.5 text-slate-300 hover:text-slate-400 transition-colors text-[9px]"
        >
          سامانه امن همکاران • نسخه برخط ۱.۴.۲
        </span>
      </footer>

      {/* ==================== SECURE BACKDOOR AUTHOR LOGIN MODAL ==================== */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-sm w-full p-6 text-right space-y-4 relative">
            
            {/* Modal Exit Button */}
            <button 
              onClick={() => setShowLoginModal(false)}
              className="absolute left-4 top-4 text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>

            <div className="space-y-1">
              <h3 className="text-xs font-black text-slate-900 flex items-center gap-1.5 justify-end">
                <span>ورود به پنل اعضا و نویسندگان</span>
                <Shield className="w-4 h-4 text-slate-500" />
              </h3>
              <p className="text-[10px] text-slate-400 leading-relaxed font-semibold">
                این پرتال مخصوص نویسندگان و ثبت دستورالعمل‌های جدید است. دسترسی خارجی بدون شناسه کاربری مسدود است.
              </p>
            </div>

            {/* Simulated secure login form */}
            <form onSubmit={handleFakeLogin} className="space-y-3 pt-2">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-bold">شناسه کاربری</label>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin_baking"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-slate-400 text-left"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 font-bold">رمز عبور / کُد عبور همکار</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-slate-400 text-left"
                  required
                />
              </div>

              {loginError && (
                <div className="p-2.5 bg-red-50 border border-red-100 text-red-700 text-[10px] font-bold rounded-lg leading-relaxed flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <button 
                type="submit"
                className="w-full py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl transition-all cursor-pointer mt-2"
              >
                تایید اطلاعات و ورود
              </button>
            </form>

            <div className="text-[9px] text-slate-400 font-bold border-t border-slate-100 pt-3 text-center">
              <span>آدرس شبکه محلی: IP: 192.168.1.104 (PORT: 8080)</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
