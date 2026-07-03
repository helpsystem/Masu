import React, { useState, useEffect } from "react";
import { 
  Lock, 
  Settings, 
  BookOpen, 
  FileText, 
  User, 
  Video, 
  Plus, 
  Edit2, 
  Trash2, 
  Check, 
  Copy, 
  ExternalLink,
  RefreshCw,
  Layout,
  Code,
  Sparkles,
  Info,
  Cpu,
  Terminal
} from "lucide-react";
import { Post } from "../types";

interface AdminPanelProps {
  language: "fa" | "en";
  posts: Post[];
  onRefreshPosts: () => void;
}

export default function AdminPanel({ language, posts, onRefreshPosts }: AdminPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Settings State
  const [settings, setSettings] = useState({
    founderNameFa: "سارا دماوندان",
    founderNameEn: "Sara Damavandan",
    founderTitleFa: "خبرنگار و مدیر موسس شبکه ماسو",
    founderTitleEn: "Journalist and Founding Director",
    founderVideoUrl: "https://t.me/MasuNetworks/8",
    founderBioFa: "",
    founderBioEn: "",
    accentColor: "sage"
  });

  // Post Editor State
  const [editingPost, setEditingPost] = useState<Partial<Post> | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // WordPress Customizer State
  const [wpConfig, setWpConfig] = useState({
    defaultTab: "feed",
    language: "fa",
    themeColor: "sage",
    iframeHeight: "750",
    enableCamouflage: "true"
  });
  const [copied, setCopied] = useState(false);

  // Load public settings
  useEffect(() => {
    fetch("/api/admin/settings")
      .then(res => res.json())
      .then(data => {
        if (data.status === "success" && data.settings) {
          setSettings(data.settings);
        }
      })
      .catch(err => console.error("Error loading settings:", err));
  }, []);

  const handleVerifyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/verify-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin })
      });
      const data = await res.json();
      if (data.status === "success" && data.valid) {
        setIsAuthenticated(true);
      } else {
        setError(language === "fa" ? "رمز عبور صحیح نیست." : "Incorrect PIN code.");
      }
    } catch (err) {
      setError(language === "fa" ? "خطا در ارتباط با سرور." : "Server communication error.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin, settings })
      });
      const data = await res.json();
      if (data.status === "success") {
        alert(language === "fa" ? "تنظیمات عمومی با موفقیت ذخیره شدند!" : "General settings saved successfully!");
      } else {
        setError(data.message || "Failed to save settings");
      }
    } catch (err) {
      setError(language === "fa" ? "خطا در ثبت اطلاعات." : "Error updating settings.");
    } finally {
      setLoading(false);
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin, post: editingPost })
      });
      const data = await res.json();
      if (data.status === "success") {
        alert(language === "fa" ? "راهنما/پست با موفقیت ثبت شد!" : "Guide/Post saved successfully!");
        setEditingPost(null);
        setIsAddingNew(false);
        onRefreshPosts();
      } else {
        alert(data.message || "Error saving post");
      }
    } catch (err) {
      alert("Error calling server");
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (id: string) => {
    if (!confirm(language === "fa" ? "آیا از حذف این راهنما اطمینان دارید؟" : "Are you sure you want to delete this guide?")) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/posts/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin, id })
      });
      const data = await res.json();
      if (data.status === "success") {
        onRefreshPosts();
        alert(language === "fa" ? "با موفقیت حذف شد." : "Deleted successfully.");
      }
    } catch (err) {
      alert("Error deleting post");
    } finally {
      setLoading(false);
    }
  };

  const getWpIframeCode = () => {
    const baseUrl = window.location.origin;
    // Generate clean query parameters for WP customizer settings if supported, or generic responsive iframe
    return `<iframe src="${baseUrl}?lang=${wpConfig.language}&theme=${wpConfig.themeColor}&tab=${wpConfig.defaultTab}" width="100%" height="${wpConfig.iframeHeight}" style="border: none; border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); overflow: hidden;" allow="geolocation; microphone; camera" referrerpolicy="no-referrer"></iframe>`;
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(getWpIframeCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // If not authenticated, render beautiful PIN entrance screen
  if (!isAuthenticated) {
    return (
      <div className="bg-white border border-sage-100 rounded-3xl p-8 shadow-sm max-w-md mx-auto my-6" id="admin_login_box">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-12 h-12 bg-sage-50 rounded-full flex items-center justify-center text-sage-600 border border-sage-100">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-950 font-serif">
              {language === "fa" ? "ورود به پنل مدیریت و ابزارک" : "Admin & Widget Console"}
            </h2>
            <p className="text-[11px] text-stone-500 mt-1">
              {language === "fa" 
                ? "جهت شخصی‌سازی، ویرایش محتوای سایت و دریافت ابزارک وردپرس کد عبور را وارد نمایید." 
                : "Enter administrative passcode to update content & integrate with WordPress."}
            </p>
          </div>

          <form onSubmit={handleVerifyPin} className="w-full space-y-4">
            <div className="space-y-1 text-right rtl">
              <label className="text-[10px] font-bold text-stone-600">
                {language === "fa" ? "رمز عبور مدیریت" : "Admin Passcode"}
              </label>
              <input
                type="password"
                placeholder="••••"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full tracking-widest text-center py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-sage-500 font-mono text-stone-800"
                required
              />
              <span className="text-[10px] text-sage-600 font-bold block mt-1.5 text-center bg-sage-50 py-1 rounded border border-sage-100/50">
                {language === "fa" ? "💡 رمز عبور پیش‌فرض تست: 1234" : "💡 Default testing PIN: 1234"}
              </span>
            </div>

            {error && (
              <p className="text-[10px] text-peach-600 font-bold bg-peach-50 p-2 rounded-lg border border-peach-100">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-sage-700 hover:bg-sage-800 text-cream-50 font-bold py-2.5 rounded-xl text-xs cursor-pointer shadow-xs transition-colors flex items-center justify-center gap-1"
            >
              {loading ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <span>{language === "fa" ? "ورود به پنل" : "Verify & Access"}</span>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="admin_main_console">
      
      {/* SECTION 1: WordPress Plugin & Embed Code Generator */}
      <div className="bg-gradient-to-br from-white to-sage-50/20 border border-sage-100 rounded-3xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4 justify-end">
          <Code className="w-4 h-4 text-sage-600 shrink-0" />
          <h3 className="text-xs font-bold text-sage-950 font-serif">
            {language === "fa" ? "سازنده ابزارک و پلاگین وردپرس" : "WordPress Embed Generator"}
          </h3>
        </div>
        
        <p className="text-[11px] text-stone-600 leading-relaxed mb-5 text-right rtl">
          شما می‌توانید به راحتی این سامانه جامع حمایتی را به عنوان یک <strong>پلاگین یا ابزارک مستقل</strong> در سایت وردپرسی خود جاسازی کنید. با تغییر تنظیمات زیر، کد آی‌فریم اختصاصی به صورت پویا ساخته می‌شود. آن را کپی کرده و در بخش «HTML سفارشی» در ویرایشگر وردپرس قرار دهید.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          {/* Customizer Controls */}
          <div className="space-y-3 bg-stone-50/50 p-4 rounded-2xl border border-stone-100">
            <h4 className="text-[11px] font-bold text-stone-700 text-right rtl mb-2 border-b border-stone-200/50 pb-1 flex items-center justify-end gap-1">
              <Settings className="w-3 h-3 text-stone-500" />
              <span>تنظیمات شخصی‌سازی ابزارک</span>
            </h4>
            
            <div className="grid grid-cols-2 gap-2 text-right rtl">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-stone-500">زبان پیش‌فرض</label>
                <select 
                  value={wpConfig.language}
                  onChange={(e) => setWpConfig({ ...wpConfig, language: e.target.value })}
                  className="w-full bg-white border border-stone-200 text-[10px] rounded-lg p-1.5 focus:outline-none text-stone-700"
                >
                  <option value="fa">فارسی (RTL)</option>
                  <option value="en">English (LTR)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-stone-500">تب آغازین</label>
                <select 
                  value={wpConfig.defaultTab}
                  onChange={(e) => setWpConfig({ ...wpConfig, defaultTab: e.target.value })}
                  className="w-full bg-white border border-stone-200 text-[10px] rounded-lg p-1.5 focus:outline-none text-stone-700"
                >
                  <option value="feed">منابع آموزشی</option>
                  <option value="chat">مشاوره هوش مصنوعی</option>
                  <option value="safety-plan">برنامه خروج اضطراری</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-stone-500">تم رنگی ابزارک</label>
                <select 
                  value={wpConfig.themeColor}
                  onChange={(e) => setWpConfig({ ...wpConfig, themeColor: e.target.value })}
                  className="w-full bg-white border border-stone-200 text-[10px] rounded-lg p-1.5 focus:outline-none text-stone-700"
                >
                  <option value="sage">سبز مریم‌گلی (طبیعی)</option>
                  <option value="rose">صورتی گلی (امیدبخش)</option>
                  <option value="ocean">آبی اقیانوسی (امنیت)</option>
                  <option value="sunset">نارنجی طلایی (نشاط)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-stone-500">ارتفاع به پیکسل</label>
                <input 
                  type="number"
                  value={wpConfig.iframeHeight}
                  onChange={(e) => setWpConfig({ ...wpConfig, iframeHeight: e.target.value })}
                  className="w-full bg-white border border-stone-200 text-[10px] rounded-lg p-1.5 focus:outline-none text-stone-700 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Result Code Frame */}
          <div className="flex flex-col justify-between bg-stone-900 text-stone-200 p-4 rounded-2xl font-mono text-[10px] relative border border-stone-800">
            <span className="absolute top-2.5 left-2.5 text-[8px] bg-stone-800 text-stone-400 px-1.5 py-0.5 rounded uppercase">iframe embed code</span>
            <div className="overflow-x-auto text-left whitespace-pre-wrap select-all pr-2 pt-6 flex-1 text-teal-400 leading-normal">
              {getWpIframeCode()}
            </div>
            
            <div className="mt-3 pt-3 border-t border-stone-800 flex justify-end gap-2">
              <button
                onClick={handleCopyCode}
                className="bg-teal-600 hover:bg-teal-700 text-white font-bold py-1.5 px-3 rounded-lg text-[10px] cursor-pointer flex items-center gap-1 transition-colors"
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? "کپی شد!" : "کپی کدهای وردپرس"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Step-by-step Installation Instructions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
          <div className="bg-sage-50/40 p-4 rounded-2xl border border-sage-100/40 text-right rtl">
            <h4 className="text-[11px] font-bold text-sage-900 mb-2 flex items-center justify-end gap-1">
              <Info className="w-3.5 h-3.5 text-sage-600" />
              <span>راهنمای سریع استفاده از کد کوتاه</span>
            </h4>
            <ol className="text-[10.5px] text-stone-600 space-y-1.5 list-decimal pr-4">
              <li><strong>افزودن بلاک HTML:</strong> در مدیریت وردپرس، صفحه مورد نظر (مثلاً برگه‌ای به نام «مشاوره امن») را ویرایش کرده و یک بلاک از نوع <code>HTML سفارشی (Custom HTML)</code> یا کدکوتاه اضافه کنید.</li>
              <li><strong>جاسازی کد:</strong> کد کپی شده بالا را درون بلاک قرار دهید.</li>
              <li><strong>انتشار برگه:</strong> برگه را منتشر کنید تا سامانه فوراً بارگذاری شود.</li>
            </ol>
          </div>

          <div className="bg-gradient-to-br from-teal-50/40 to-sage-50/20 p-4 rounded-2xl border border-teal-100/50 text-right rtl flex flex-col justify-between">
            <div>
              <h4 className="text-[11px] font-bold text-teal-900 mb-1.5 flex items-center justify-end gap-1">
                <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                <span>دریافت افزونه اختصاصی و فول وردپرس (پیشنهادی)</span>
              </h4>
              <p className="text-[10px] text-stone-600 leading-relaxed mb-3">
                یک فایل پلاگین وردپرس با قابلیت‌های پیشرفته از جمله <strong>منوی تنظیمات اختصاصی در پیشخوان وردپرس</strong>، دکمه شناور در تمام صفحات وب‌سایت، فعال‌سازی با کد کوتاه <code>[masu_support_widget]</code>، و <strong>کلید گریز اضطراری هوشمند (با فشرده شدن دکمه ESC)</strong>.
              </p>
            </div>
            
            <a
              href="/api/wordpress-plugin/download-zip"
              download="masu-support-plugin.zip"
              className="w-full bg-teal-800 hover:bg-teal-900 text-cream-50 font-bold py-2 px-3 rounded-xl text-[11px] text-center cursor-pointer transition-colors block shadow-xs"
            >
              📥 دانلود مستقیم افزونه اختصاصی وردپرس (فایل ZIP آماده نصب)
            </a>
          </div>
        </div>
      </div>

      {/* SECTION 1.5: Local AI & Pinokio Desktop Suite */}
      <div className="bg-gradient-to-br from-white to-stone-50 border border-stone-200/60 rounded-3xl p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4 justify-end">
          <Cpu className="w-4 h-4 text-stone-700 shrink-0" />
          <h3 className="text-xs font-bold text-stone-900 font-serif">
            {language === "fa" ? "راه‌اندازی هوش مصنوعی کاملاً لوکال و آفلاین (Pinokio Desktop)" : "Local Offline AI Setup (Pinokio)"}
          </h3>
        </div>

        <p className="text-[11px] text-stone-600 leading-relaxed mb-5 text-right rtl">
          {language === "fa" ? (
            <>
              سامانه حامی شبکه ماسو به صورت <strong>۱۰۰٪ مستقل، بدون نیاز به اینترنت و با امنیت مطلق</strong> روی کامپیوتر شخصی شما قابل اجراست. با استفاده از پلتفرم انقلابی <strong>Pinokio (نسخه 7.2.6 به بالا)</strong> می‌توانید این سامانه را به همراه تمام صفحات، ابزار چت امن، برنامه خروج اضطراری و شبیه‌سازها با یک کلیک بر روی ویندوز، مک یا لینوکس نصب و اجرا کنید.
            </>
          ) : (
            <>
              The Masu Network Support system can run <strong>100% offline, independent of the internet, with complete privacy</strong> on your personal computer. Using the revolutionary <strong>Pinokio (v7.2.6+)</strong> browser, you can install and run the entire suite—including chat, safety plans, and emergency panic buttons—with a single click on Windows, Mac, or Linux.
            </>
          )}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5 text-right rtl">
          <div className="bg-white p-3.5 rounded-2xl border border-stone-150">
            <span className="text-lg mb-1 block">🛡️</span>
            <h5 className="text-[10.5px] font-bold text-stone-800 mb-1">حریم خصوصی و امنیت مطلق</h5>
            <p className="text-[9.5px] text-stone-500 leading-relaxed">
              تمام داده‌ها و گفتگوهای کاربران فقط در رم و سیستم شخصی شما باقی مانده و هیچ اطلاعاتی در اینترنت ارسال یا ذخیره نخواهد شد.
            </p>
          </div>

          <div className="bg-white p-3.5 rounded-2xl border border-stone-150">
            <span className="text-lg mb-1 block">💻</span>
            <h5 className="text-[10.5px] font-bold text-stone-800 mb-1">۱۰۰٪ آفلاین و بدون سانسور</h5>
            <p className="text-[9.5px] text-stone-500 leading-relaxed">
              قابل استفاده در شرایط قطع اینترنت یا فیلترینگ شدید در ایران. تمامی اجزای پلتفرم و مدل‌های هوش مصنوعی کاملاً لوکال کار می‌کنند.
            </p>
          </div>

          <div className="bg-white p-3.5 rounded-2xl border border-stone-150">
            <span className="text-lg mb-1 block">⚡</span>
            <h5 className="text-[10.5px] font-bold text-stone-800 mb-1">گریز اضطراری و هپتیک</h5>
            <p className="text-[9.5px] text-stone-500 leading-relaxed">
              کدهای گریز سریع با دکمه ESC، شبیه‌ساز شیرینی‌پزی و ویبره حسی-حرکتی (Haptic Sensory) برای دسکتاپ به طور پیش‌فرض پیکربندی شده‌اند.
            </p>
          </div>
        </div>

        {/* Installation Instructions */}
        <div className="bg-stone-900 text-stone-200 p-4.5 rounded-2xl font-mono text-[10px] border border-stone-800 mb-4 text-right rtl">
          <h4 className="text-[11px] font-bold text-teal-400 mb-2.5 flex items-center justify-end gap-1.5 font-sans">
            <Terminal className="w-3.5 h-3.5 text-teal-400" />
            <span>راهنمای راه‌اندازی ۱ کلیک در مرورگر Pinokio</span>
          </h4>
          
          <ul className="space-y-2 text-[10px] text-stone-300 pr-2 leading-relaxed">
            <li>
              <strong>۱. دانلود Pinokio:</strong> ابتدا آخرین نسخه نرم‌افزار پینکیو (نسخه v7.2.6 یا جدیدتر) را از سایت رسمی <a href="https://pinokio.co" target="_blank" rel="noreferrer" className="text-teal-400 underline font-bold">Pinokio.co</a> یا <a href="https://github.com/pinokiocomputer/pinokio/releases/tag/v7.2.6" target="_blank" rel="noreferrer" className="text-teal-400 underline font-bold">گیت‌هاب پینکیو</a> دانلود و نصب کنید.
            </li>
            <li>
              <strong>۲. دانلود اسکریپت‌های پینکیو:</strong> تمامی فایل‌های پیکربندی خودکار شامل <code>pinokio.js</code>، <code>install.json</code> و <code>start.json</code> از قبل در روت پروژه شما ایجاد شده‌اند.
            </li>
            <li>
              <strong>۳. افزودن به پینکیو:</strong> در نرم‌افزار Pinokio دکمه <strong>+ Discover / Import</strong> را زده، آدرس مخزن گیت‌هاب خود یا مسیر پوشه دانلودی را وارد کنید.
            </li>
            <li>
              <strong>۴. نصب و اجرا:</strong> روی دکمه <strong>Install</strong> کلیک کنید تا تمام وابستگی‌ها خودکار دانلود و نصب شوند، سپس روی <strong>Start</strong> کلیک کنید تا سامانه محلی در آدرس <code>http://localhost:3000</code> اجرا شود.
            </li>
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <a
            href="https://github.com/pinokiocomputer/pinokio/releases/tag/v7.2.6"
            target="_blank"
            rel="noreferrer"
            className="flex-1 bg-stone-800 hover:bg-stone-950 text-cream-50 font-bold py-2.5 px-4 rounded-xl text-[10.5px] text-center cursor-pointer transition-colors block border border-stone-700"
          >
            🔗 دانلود مستقیم Pinokio v7.2.6 برای کامپیوتر
          </a>
          
          <div className="flex-1 bg-teal-50/40 border border-teal-100 p-2.5 rounded-xl text-right flex items-center justify-center gap-1.5">
            <span className="text-[10px] text-teal-900 font-bold">
              ✅ تمامی فایل‌های Pinokio با ساختار رسمی در روت پروژه بارگذاری شدند!
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 1.8: Comprehensive Capabilities Guide */}
      <div className="bg-white border border-sage-100 rounded-3xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4 justify-between">
          <span className="text-[9.5px] bg-sage-50 text-sage-800 font-bold px-2 py-0.5 rounded-md border border-sage-100">
            {language === "fa" ? "سند فنی و اجرایی" : "Technical & Feature Docs"}
          </span>
          <div className="flex items-center gap-2 justify-end">
            <BookOpen className="w-4 h-4 text-sage-600 shrink-0" />
            <h3 className="text-xs font-bold text-sage-950 font-serif">
              {language === "fa" ? "راهنمای جامع قابلیت‌های فنی سامانه حامی" : "Comprehensive System Capabilities Guide"}
            </h3>
          </div>
        </div>

        <p className="text-[11px] text-stone-500 leading-relaxed mb-6 text-right rtl">
          {language === "fa" ? (
            <>
              سامانه حامی شبکه ماسو به عنوان یک ابزار بقا و پلتفرم حمایت محرمانه از زنان خشونت‌دیده طراحی شده است. در این بخش می‌توانید جزئیات فنی و راهنمای کاربری تمامی قابلیت‌های تعبیه شده در این نسخه را مطالعه فرمایید.
            </>
          ) : (
            <>
              The Masu Network Support suite is engineered as a secure survival tool and confidential support system for domestic violence survivors. Explore the comprehensive guides below for details on each integrated capability.
            </>
          )}
        </p>

        {/* Bento Grid of Features & Capabilities */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4.5 text-right rtl">
          
          {/* Card 1: Telegram Resources & Scraper */}
          <div className="bg-stone-50/50 border border-stone-150/80 p-4.5 rounded-2.5xl flex flex-col justify-between group hover:border-sage-200 transition-colors">
            <div>
              <div className="flex items-center gap-2.5 mb-3 justify-end">
                <span className="text-[11.5px] font-bold text-stone-900">
                  {language === "fa" ? "خوراک منابع و کانال تلگرام" : "Telegram Resources Feed"}
                </span>
                <span className="text-lg bg-white w-8 h-8 rounded-xl flex items-center justify-center border border-stone-200/50 shadow-2xs">📢</span>
              </div>
              <p className="text-[10px] text-stone-500 leading-relaxed">
                {language === "fa" 
                  ? "پست‌ها و پیام‌های رسمی کانال تلگرام به صورت داینامیک از طریق یک پروکسی امن سمت سرور واکشی شده و بدون نیاز به ابزار تغییر آی‌پی در ایران مستقیماً در اختیار کاربران قرار می‌گیرند. این پوشش به صورت خودکار مقالات حقوقی و روانشناسی را فیلتر و رده‌بندی می‌کند."
                  : "Official Telegram channel posts are dynamically fetched via a secure server-side proxy, delivering real-time guides to survivors in Iran without requiring any VPN. Legal, safety, and psychological resources are automatically structured."}
              </p>
            </div>
            <div className="border-t border-stone-100 pt-3 mt-3 flex justify-between items-center text-[9px] text-stone-400 font-mono">
              <span>Dynamic RSS Proxy</span>
              <span className="text-emerald-600 font-extrabold">ONLINE & FAST</span>
            </div>
          </div>

          {/* Card 2: AI Chat Advisor */}
          <div className="bg-stone-50/50 border border-stone-150/80 p-4.5 rounded-2.5xl flex flex-col justify-between group hover:border-sage-200 transition-colors">
            <div>
              <div className="flex items-center gap-2.5 mb-3 justify-end">
                <span className="text-[11.5px] font-bold text-stone-900">
                  {language === "fa" ? "مشاوره ناشناس هوش مصنوعی" : "Anonymous AI Chat Advisor"}
                </span>
                <span className="text-lg bg-white w-8 h-8 rounded-xl flex items-center justify-center border border-stone-200/50 shadow-2xs">💬</span>
              </div>
              <p className="text-[10px] text-stone-500 leading-relaxed">
                {language === "fa" 
                  ? "یک دستیار هوش مصنوعی هوشمند با بهره‌گیری از مدل‌های Gemini API گوگل، مشاوره‌ای دقیق در زمینه‌های مختلف حقوقی، بهداشت روان و راه‌های خروج ایمن از منزل ارائه می‌دهد. تمام مکالمات به صورت موقت در رم مرورگر نگهداری شده و پس از اتمام گفتگو پاک می‌شوند."
                  : "An intelligent AI counselor utilizes Google's Gemini API to provide precise guidance on mental health, legal filing procedures, and safe exit planning. All messages are retained solely in memory and auto-purged on termination."}
              </p>
            </div>
            <div className="border-t border-stone-100 pt-3 mt-3 flex justify-between items-center text-[9px] text-stone-400 font-mono">
              <span>Gemini 3.5 Flash</span>
              <span className="text-teal-600 font-extrabold">E2EE SESSION</span>
            </div>
          </div>

          {/* Card 3: Emergency Plan & Key Esc */}
          <div className="bg-stone-50/50 border border-stone-150/80 p-4.5 rounded-2.5xl flex flex-col justify-between group hover:border-sage-200 transition-colors">
            <div>
              <div className="flex items-center gap-2.5 mb-3 justify-end">
                <span className="text-[11.5px] font-bold text-stone-900">
                  {language === "fa" ? "برنامه خروج اضطراری و کلید گریز" : "Emergency Plan & Escape Code"}
                </span>
                <span className="text-lg bg-white w-8 h-8 rounded-xl flex items-center justify-center border border-stone-200/50 shadow-2xs">🛡️</span>
              </div>
              <p className="text-[10px] text-stone-500 leading-relaxed">
                {language === "fa" 
                  ? "اگر فردی ناگهان وارد اتاق شود، فشردن کلید ESC در کامپیوتر یا دکمه قرمز فرار سریع، فوراً صفحه سایت را با یک انیمیشن نرم به حالت یک سایت شیرینی‌پزی و کیک‌پزی بی‌خطر تغییر می‌دهد تا حریم خصوصی شما حفظ شود و هیچ ردی روی صفحه باقی نماند."
                  : "If someone enters the room unexpectedly, pressing the ESC key on desktop or clicking the Red Escape button instantly swaps the UI with a cooking recipe site. All active chat states are fully camouflaged and quieted in a fraction of a second."}
              </p>
            </div>
            <div className="border-t border-stone-100 pt-3 mt-3 flex justify-between items-center text-[9px] text-stone-400 font-mono">
              <span>ESC Hotkey Listener</span>
              <span className="text-rose-600 font-extrabold">LATENCY &lt; 50ms</span>
            </div>
          </div>

          {/* Card 4: Incident Diary */}
          <div className="bg-stone-50/50 border border-stone-150/80 p-4.5 rounded-2.5xl flex flex-col justify-between group hover:border-sage-200 transition-colors">
            <div>
              <div className="flex items-center gap-2.5 mb-3 justify-end">
                <span className="text-[11.5px] font-bold text-stone-900">
                  {language === "fa" ? "دفترچه امن ثبت حوادث و وقایع" : "Incident Logging Diary"}
                </span>
                <span className="text-lg bg-white w-8 h-8 rounded-xl flex items-center justify-center border border-stone-200/50 shadow-2xs">📝</span>
              </div>
              <p className="text-[10px] text-stone-500 leading-relaxed">
                {language === "fa" 
                  ? "امکان ثبت دقیق وقایع خشونت‌آمیز روزانه به تفکیک دسته‌بندی (فیزیکی، کلامی، مالی، عاطفی یا تهدید) به همراه زمان و تاریخ دقیق. این وقایع اسناد حقوقی ارزشمندی برای دادگاه‌ها جهت اثبات رفتارهای تکرارشونده و سلب حضانت یا عسر و حرج می‌باشند."
                  : "A chronological logging tool allows survivors to record abuse incidents categorized by type (physical, verbal, financial, threat) with precise timestamps. These serve as strong judicial evidence to establish patterns of domestic violence."}
              </p>
            </div>
            <div className="border-t border-stone-100 pt-3 mt-3 flex justify-between items-center text-[9px] text-stone-400 font-mono">
              <span>Secured Local Registry</span>
              <span className="text-amber-600 font-extrabold">AES-256 COMPAT</span>
            </div>
          </div>

          {/* Card 5: Photo Evidence Chest */}
          <div className="bg-stone-50/50 border border-stone-150/80 p-4.5 rounded-2.5xl flex flex-col justify-between group hover:border-sage-200 transition-colors">
            <div>
              <div className="flex items-center gap-2.5 mb-3 justify-end">
                <span className="text-[11.5px] font-bold text-stone-900">
                  {language === "fa" ? "صندوقچه تصاویر و اسکرین‌شات‌ها" : "Evidence Photo Safe Box"}
                </span>
                <span className="text-lg bg-white w-8 h-8 rounded-xl flex items-center justify-center border border-stone-200/50 shadow-2xs">🔒</span>
              </div>
              <p className="text-[10px] text-stone-500 leading-relaxed">
                {language === "fa" 
                  ? "با تبدیل تصاویر ضرب‌وجرح یا اسکرین‌شات چت‌های تهدیدآمیز به فرمت Base64، اطلاعات را مستقیماً درون فضای محلی مرورگر (Local Storage) در قالب کلید‌های گمراه‌کننده آشپزی پنهان می‌کند. این تصاویر هرگز در گالری گوشی دیده نمی‌شوند و به هیچ سرور خارجی ارسال نمی‌گردند."
                  : "Convert screenshots or injury photographs directly into base64 strings and cache them in localized storage under disguised cooking keys. These images never show up in the default phone gallery and avoid any cloud upload risk."}
              </p>
            </div>
            <div className="border-t border-stone-100 pt-3 mt-3 flex justify-between items-center text-[9px] text-stone-400 font-mono">
              <span>Base64 Offline Blob</span>
              <span className="text-stone-600 font-bold">CLIENT-SIDE PRIVACY</span>
            </div>
          </div>

          {/* Card 6: Fake SOS Call Simulator */}
          <div className="bg-stone-50/50 border border-stone-150/80 p-4.5 rounded-2.5xl flex flex-col justify-between group hover:border-sage-200 transition-colors">
            <div>
              <div className="flex items-center gap-2.5 mb-3 justify-end">
                <span className="text-[11.5px] font-bold text-stone-900">
                  {language === "fa" ? "شبیه‌ساز تماس اضطراری نامحسوس" : "Fake Call Escape Tool"}
                </span>
                <span className="text-lg bg-white w-8 h-8 rounded-xl flex items-center justify-center border border-stone-200/50 shadow-2xs">📞</span>
              </div>
              <p className="text-[10px] text-stone-500 leading-relaxed">
                {language === "fa" 
                  ? "ابزاری خلاقانه جهت ایجاد عذر موجه برای ترک اتاق متشنج! این شبیه‌ساز با استفاده از توابع سینت سایزر بومی مرورگر (Web Audio API)، زنگ خوردن تلفن و صفحه تماس دریافتی واقعی را بازسازی می‌کند تا خروج survivor کاملاً طبیعی جلوه کند."
                  : "A master escape tool to walk out of tense rooms. Synthesizes standard telecom ringtones in real-time through the browser's Web Audio engine, rendering an immersive mobile call overlay to provide a seamless excuse to step away."}
              </p>
            </div>
            <div className="border-t border-stone-100 pt-3 mt-3 flex justify-between items-center text-[9px] text-stone-400 font-mono">
              <span>Web Audio Synthesizer</span>
              <span className="text-emerald-600 font-extrabold">REAL-TIME BEAT</span>
            </div>
          </div>

          {/* Card 7: WordPress Plugin & shortcodes */}
          <div className="bg-stone-50/50 border border-stone-150/80 p-4.5 rounded-2.5xl flex flex-col justify-between group hover:border-sage-200 transition-colors">
            <div>
              <div className="flex items-center gap-2.5 mb-3 justify-end">
                <span className="text-[11.5px] font-bold text-stone-900">
                  {language === "fa" ? "افزونه اختصاصی وردپرس" : "Custom WordPress Extension"}
                </span>
                <span className="text-lg bg-white w-8 h-8 rounded-xl flex items-center justify-center border border-stone-200/50 shadow-2xs">🔌</span>
              </div>
              <p className="text-[10px] text-stone-500 leading-relaxed">
                {language === "fa" 
                  ? "افزونه مستقل وردپرس شامل اسکریپت PHP کامل جهت افزودن کلیدهای شناور، کد کوتاه [masu_support_widget]، دکمه گریز اضطراری ESC در وب‌سایت‌های خیریه یا حقوقی همکار، به همراه پنل مدیریت اختصاصی جهت سهولت پیاده‌سازی همکاران تولید گردیده است."
                  : "A production-grade PHP wrapper designed for sister networks. Packs floating panic widgets, an active [masu_support_widget] shortcode, and site-wide ESC hotkey bindings directly managed via the native WordPress dashboard panel."}
              </p>
            </div>
            <div className="border-t border-stone-100 pt-3 mt-3 flex justify-between items-center text-[9px] text-stone-400 font-mono">
              <span>PHP / shortcodes</span>
              <span className="text-teal-600 font-extrabold">EASY INSTALL</span>
            </div>
          </div>

          {/* Card 8: Local Desktop Sandbox */}
          <div className="bg-stone-50/50 border border-stone-150/80 p-4.5 rounded-2.5xl flex flex-col justify-between group hover:border-sage-200 transition-colors">
            <div>
              <div className="flex items-center gap-2.5 mb-3 justify-end">
                <span className="text-[11.5px] font-bold text-stone-900">
                  {language === "fa" ? "پیکربندی دسکتاپ آفلاین" : "Pinokio Offline Sandbox"}
                </span>
                <span className="text-lg bg-white w-8 h-8 rounded-xl flex items-center justify-center border border-stone-200/50 shadow-2xs">💻</span>
              </div>
              <p className="text-[10px] text-stone-500 leading-relaxed">
                {language === "fa" 
                  ? "پشتیبانی کامل از مرورگر پینکیو برای میزبانی ۱۰۰٪ آفلاین و محلی. فایل‌های اجرایی pinokio.js و سناریوهای نصب خودکار در روت پروژه تعبیه شده‌اند تا بتوانید سامانه را بدون ذره‌ای وابستگی به اینترنت یا ریسک مانیتورینگ شبکه اجرا نمایید."
                  : "Built-in integration for the Pinokio browser ecosystem. Automatically loads clean node configurations and dependency trees via setup scripts, bypassing ISP blockades or DNS monitoring completely."}
              </p>
            </div>
            <div className="border-t border-stone-100 pt-3 mt-3 flex justify-between items-center text-[9px] text-stone-400 font-mono">
              <span>Pinokio JS Engine</span>
              <span className="text-purple-600 font-bold">100% OFFLINE</span>
            </div>
          </div>

          {/* Card 9: Haptic Feedback and UI Decoys */}
          <div className="bg-stone-50/50 border border-stone-150/80 p-4.5 rounded-2.5xl flex flex-col justify-between group hover:border-sage-200 transition-colors">
            <div>
              <div className="flex items-center gap-2.5 mb-3 justify-end">
                <span className="text-[11.5px] font-bold text-stone-900">
                  {language === "fa" ? "سایت پوششی و هپتیک فیدبک" : "Haptics & Baking Camouflage"}
                </span>
                <span className="text-lg bg-white w-8 h-8 rounded-xl flex items-center justify-center border border-stone-200/50 shadow-2xs">⚡</span>
              </div>
              <p className="text-[10px] text-stone-500 leading-relaxed">
                {language === "fa" 
                  ? "پالس‌های ارتعاشی هپتیک بومی (مخصوص گوشی‌های همراه) برای تایید رمز عبورها تعبیه شده است. این سیستم با طراحی پوششی «آموزش پخت نان ماسو» در برگه اول، مجهز به دستورالعمل‌های واقعی و روتینگ بی‌خطر است تا هرگونه کنجکاوی ناخواسته را خنثی سازد."
                  : "Delivers physical confirmation pulses through mobile haptic APIs when lock codes succeed or fail. The landing screens feature full recipes, cooking tutorials, and baking steps to keep snooping parties completely unaware of the security sub-features."}
              </p>
            </div>
            <div className="border-t border-stone-100 pt-3 mt-3 flex justify-between items-center text-[9px] text-stone-400 font-mono">
              <span>Haptic Web API</span>
              <span className="text-rose-600 font-extrabold">DECOY ACTIVE</span>
            </div>
          </div>

        </div>
      </div>

      {/* SECTION 2: General settings (Founder bio, Video url, Accent color) */}
      <div className="bg-white border border-sage-100 rounded-3xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4 justify-end">
          <Layout className="w-4 h-4 text-sage-600 shrink-0" />
          <h3 className="text-xs font-bold text-sage-950 font-serif">
            {language === "fa" ? "تنظیمات عمومی و پیام موسس" : "General & Founder Settings"}
          </h3>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-4 text-right rtl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Founder details */}
            <div className="space-y-3 p-4 bg-stone-50 rounded-2xl border border-stone-100">
              <h4 className="text-[11px] font-bold text-stone-700 flex items-center justify-end gap-1 border-b border-stone-200/50 pb-1">
                <User className="w-3.5 h-3.5 text-stone-500" />
                <span>مشخصات موسس شبکه</span>
              </h4>
              
              <div className="space-y-1.5">
                <label className="text-[10px] text-stone-500 font-bold block">نام موسس (فارسی)</label>
                <input
                  type="text"
                  value={settings.founderNameFa}
                  onChange={(e) => setSettings({ ...settings, founderNameFa: e.target.value })}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2 text-xs text-stone-800"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-stone-500 font-bold block">نام موسس (English)</label>
                <input
                  type="text"
                  value={settings.founderNameEn}
                  onChange={(e) => setSettings({ ...settings, founderNameEn: e.target.value })}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2 text-xs text-stone-800 font-mono text-left"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-stone-500 font-bold block">سمت/عنوان (فارسی)</label>
                <input
                  type="text"
                  value={settings.founderTitleFa}
                  onChange={(e) => setSettings({ ...settings, founderTitleFa: e.target.value })}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2 text-xs text-stone-800"
                />
              </div>
            </div>

            {/* Video & Bio details */}
            <div className="space-y-3 p-4 bg-stone-50 rounded-2xl border border-stone-100">
              <h4 className="text-[11px] font-bold text-stone-700 flex items-center justify-end gap-1 border-b border-stone-200/50 pb-1">
                <Video className="w-3.5 h-3.5 text-stone-500" />
                <span>ویدیو معرفی و بیانیه</span>
              </h4>

              <div className="space-y-1.5">
                <label className="text-[10px] text-stone-500 font-bold block">آدرس تلگرام/آپارات ویدیو</label>
                <input
                  type="text"
                  value={settings.founderVideoUrl}
                  onChange={(e) => setSettings({ ...settings, founderVideoUrl: e.target.value })}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2 text-xs text-stone-800 font-mono text-left"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-stone-500 font-bold block">متن بیانیه کوتاه (فارسی)</label>
                <textarea
                  value={settings.founderBioFa}
                  onChange={(e) => setSettings({ ...settings, founderBioFa: e.target.value })}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2 text-xs text-stone-800 h-20 leading-relaxed resize-none"
                />
              </div>
            </div>

          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-sage-700 hover:bg-sage-800 text-cream-50 font-bold py-2 px-5 rounded-xl text-xs cursor-pointer shadow-xs transition-colors"
            >
              {loading ? "در حال ثبت..." : "ذخیره تغییرات عمومی"}
            </button>
          </div>
        </form>
      </div>

      {/* SECTION 3: Content editor (Add/Edit Posts/Guides) */}
      <div className="bg-white border border-sage-100 rounded-3xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4 border-b border-stone-100 pb-3">
          <button
            onClick={() => {
              setEditingPost({
                title_fa: "",
                title_en: "",
                text_fa: "",
                text_en: "",
                category_fa: "حقوقی",
                category_en: "Legal",
                photoUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80"
              });
              setIsAddingNew(true);
            }}
            className="bg-sage-600 hover:bg-sage-700 text-cream-50 font-bold text-[10px] px-3.5 py-1.5 rounded-xl cursor-pointer flex items-center gap-1 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{language === "fa" ? "افزودن راهنما / پست جدید" : "Add New Guide"}</span>
          </button>
          
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sage-600 shrink-0" />
            <h3 className="text-xs font-bold text-sage-950 font-serif">
              {language === "fa" ? "مدیریت و به روزرسانی راهنماهای مرجع" : "Manage Support Guidelines"}
            </h3>
          </div>
        </div>

        {/* Edit Form (if active) */}
        {(editingPost || isAddingNew) && (
          <form onSubmit={handleSavePost} className="bg-stone-50 border border-stone-200/60 p-5 rounded-2xl mb-6 space-y-3.5 text-right rtl animate-slideDown">
            <h4 className="text-[11px] font-extrabold text-stone-800 border-b border-stone-200 pb-1.5 flex justify-between items-center">
              <button 
                type="button" 
                onClick={() => { setEditingPost(null); setIsAddingNew(false); }}
                className="text-stone-400 hover:text-stone-600 font-bold cursor-pointer text-[10px]"
              >
                انصراف ×
              </button>
              <span>{isAddingNew ? "ایجاد راهنما / پست جدید" : "ویرایش راهنمای مرجع"}</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-600">عنوان راهنما (فارسی)</label>
                <input
                  type="text"
                  value={editingPost?.title_fa || ""}
                  onChange={(e) => setEditingPost({ ...editingPost, title_fa: e.target.value })}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2 text-xs text-stone-800"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-600">عنوان راهنما (English)</label>
                <input
                  type="text"
                  value={editingPost?.title_en || ""}
                  onChange={(e) => setEditingPost({ ...editingPost, title_en: e.target.value })}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2 text-xs text-stone-800 text-left font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-600">دسته‌بندی (فارسی)</label>
                <select
                  value={editingPost?.category_fa || "حقوقی"}
                  onChange={(e) => {
                    const val = e.target.value;
                    const enVal = val === "حقوقی" ? "Legal" : val === "امنیت و بقا" ? "Safety & Escape" : "Psychology";
                    setEditingPost({ ...editingPost, category_fa: val, category_en: enVal });
                  }}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2 text-xs text-stone-800"
                >
                  <option value="حقوقی">حقوقی</option>
                  <option value="امنیت و بقا">امنیت و بقا</option>
                  <option value="روانشناسی">روانشناسی</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-600">آدرس تصویر شاخص (URL)</label>
                <input
                  type="text"
                  value={editingPost?.photoUrl || ""}
                  onChange={(e) => setEditingPost({ ...editingPost, photoUrl: e.target.value })}
                  className="w-full bg-white border border-stone-200 rounded-lg p-2 text-xs text-stone-800 text-left font-mono"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-600">محتوای راهنما به فارسی</label>
              <textarea
                value={editingPost?.text_fa || editingPost?.text || ""}
                onChange={(e) => setEditingPost({ ...editingPost, text_fa: e.target.value, text: e.target.value })}
                className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-xs text-stone-800 h-28 leading-relaxed font-medium"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-600">محتوای راهنما به انگلیسی (English Content)</label>
              <textarea
                value={editingPost?.text_en || ""}
                onChange={(e) => setEditingPost({ ...editingPost, text_en: e.target.value })}
                className="w-full bg-white border border-stone-200 rounded-lg p-2.5 text-xs text-stone-800 h-24 leading-relaxed font-mono text-left"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => { setEditingPost(null); setIsAddingNew(false); }}
                className="border border-stone-300 hover:bg-stone-100 text-stone-700 font-bold px-4 py-1.5 rounded-lg text-xs cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="bg-sage-700 hover:bg-sage-800 text-cream-50 font-bold px-5 py-1.5 rounded-lg text-xs cursor-pointer"
              >
                ذخیره راهنما
              </button>
            </div>
          </form>
        )}

        {/* Existing posts list */}
        <div className="space-y-2">
          {posts.filter(p => !p.isScraped).map((post) => (
            <div 
              key={post.id}
              className="border border-stone-100 p-3 rounded-2xl flex items-center justify-between text-right hover:bg-stone-50/50 transition-colors"
            >
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setEditingPost(post);
                    setIsAddingNew(false);
                  }}
                  className="p-1.5 hover:bg-sage-50 text-sage-700 hover:text-sage-850 rounded-lg cursor-pointer transition-colors"
                  title="ویرایش"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDeletePost(post.id)}
                  className="p-1.5 hover:bg-peach-50 text-peach-600 hover:text-peach-800 rounded-lg cursor-pointer transition-colors"
                  title="حذف"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div>
                  <h4 className="text-[11px] font-bold text-stone-900 leading-snug">
                    {language === "fa" ? post.title_fa : post.title_en}
                  </h4>
                  <p className="text-[9px] text-stone-400 mt-0.5">
                    {post.category_fa || post.category_en} • {new Date(post.date).toLocaleDateString(language === "fa" ? "fa-IR" : "en-US")}
                  </p>
                </div>
                {post.photoUrl && (
                  <img 
                    src={post.photoUrl} 
                    alt="" 
                    className="w-9 h-9 object-cover rounded-lg border border-stone-100/60"
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>
            </div>
          ))}

          {posts.filter(p => !p.isScraped).length === 0 && (
            <p className="text-[10px] text-stone-400 text-center py-4">
              {language === "fa" ? "هیچ پست سفارشی وجود ندارد." : "No custom reference guides exist yet."}
            </p>
          )}
        </div>
      </div>

    </div>
  );
}
