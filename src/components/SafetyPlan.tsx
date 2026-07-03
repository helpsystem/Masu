import React from "react";
import { 
  CheckSquare, 
  Square, 
  Shield, 
  Trash2, 
  AlertTriangle,
  BookOpen,
  Cloud,
  Trophy,
  Globe,
  Eye,
  Key,
  HelpCircle,
  Sparkles
} from "lucide-react";

interface SafetyPlanProps {
  decoyMode?: "cooking" | "weather" | "sports" | "dictionary";
  setDecoyMode?: (mode: "cooking" | "weather" | "sports" | "dictionary") => void;
  language?: "fa" | "en";
  onTestCamouflage?: () => void;
}

export default function SafetyPlan({
  decoyMode = "cooking",
  setDecoyMode = () => {},
  language = "fa",
  onTestCamouflage = () => {}
}: SafetyPlanProps) {
  const [checkedItems, setCheckedItems] = React.useState<number[]>([]);

  const checklistItems = [
    {
      id: 1,
      title_fa: "کیف کوچک اضطراری (پنهان شده در محل امن)",
      title_en: "Small Emergency Bag (Hidden in a safe place)",
      desc_fa: "یک کیف کوچک که بتوانید فوراً بردارید. آن را در جایی مانند زیر تخت، پشت کمد، یا خانه همسایه/دوست مورد اعتماد بگذارید.",
      desc_en: "A bag you can grab instantly. Hide it under the bed, behind a closet, or at a trusted neighbor's house."
    },
    {
      id: 2,
      title_fa: "مدارک هویتی و اسناد حیاتی (یا کپی آنها)",
      title_en: "Identity Documents & Critical Papers (or Copies)",
      desc_fa: "شناسنامه، کارت ملی، سند ازدواج، دفترچه بیمه، پاسپورت، و اسناد مالکیت. اگر برداشتن اصل آنها خطرناک است، کپی یا عکس آنها را در ایمیل امن خود ذخیره کنید.",
      desc_en: "National ID, birth certificate, marriage contract, passport, or insurance papers. If original papers are risky to grab, save photos in a secure email."
    },
    {
      id: 3,
      title_fa: "پول نقد، طلا و کارت‌های بانکی شخصی",
      title_en: "Cash, Small Jewelry & Personal Bank Cards",
      desc_fa: "مقداری پول نقد برای کرایه تاکسی یا هتل، به همراه طلا یا سکه کوچک که سریعاً قابل نقد شدن باشد. حتماً یک کارت بانکی مجزا که فرد آزارگر به آن دسترسی ندارد تهیه کنید.",
      desc_en: "Emergency cash for taxi/lodging, and small jewelry that can be quickly liquidated. Secure a bank card the abuser doesn't track."
    },
    {
      id: 4,
      title_fa: "موبایل شارژ شده، پاوربانک و سیم‌کارت مجزا",
      title_en: "Charged Mobile, Power Bank & Secondary SIM",
      desc_fa: "گوشی خود را شارژ کامل نگه دارید. یک پاوربانک شارژ شده همراه داشته باشید. یک سیم‌کارت مخفی به نام خودتان یا یک دوست صمیمی تهیه کنید تا ردیابی نشوید.",
      desc_en: "Keep your phone fully charged. Carry a loaded power bank. Get a secondary prepaid SIM registered under a friend's name to avoid tracking."
    },
    {
      id: 5,
      title_fa: "داروهای ضروری و نسخه پزشک",
      title_en: "Essential Medications & Prescriptions",
      desc_fa: "اگر خودتان یا فرزندانتان داروی حیاتی مصرف می‌کنید، حتماً مصرف حداقل چند روز را درون کیف اضطراری قرار دهید.",
      desc_en: "If you or your children take life-saving medication, pack at least a 3-day supply in your emergency kit."
    },
    {
      id: 6,
      title_fa: "انتخاب چند فرد پشتیبان و حفظ کردن شماره‌ها",
      title_en: "Selecting Support Contacts & Memorizing Numbers",
      desc_fa: "شماره اورژانس اجتماعی ایران (۱۲۳)، و شماره تماس دو نفر از فامیل یا دوستان بسیار مورد اعتماد را حفظ کنید. اگر گوشی شما توقیف شد باید این شماره‌ها را از حفظ باشید.",
      desc_en: "Memorize the Iranian Social Emergency number (123) and the contact info of two highly trusted relatives or friends in case your phone is confiscated."
    },
    {
      id: 7,
      title_fa: "برنامه‌ریزی برای فرزندان و حیوانات خانگی",
      title_en: "Planning for Children & Pets",
      desc_fa: "با فرزندان خود به زبان ساده صحبت کنید و بگویید در صورت بروز خشونت، آنها نباید مداخله کنند؛ بلکه باید به اتاق خود بروند یا به خانه همسایه پناه ببرند.",
      desc_en: "Talk to your children gently; teach them that in case of violence, they must not intervene, but rather hide in their room or seek a neighbor's help."
    },
    {
      id: 8,
      title_fa: "پاک کردن ردپای دیجیتال (بعد از تیک زدن این بخش)",
      title_en: "Deactivating / Clearing Digital Footprint",
      desc_fa: "به محض اتمام برنامه‌ریزی، تاریخچه مرورگر خود را پاک کنید یا از دکمه «خروج فوری» در بالای سایت استفاده کنید.",
      desc_en: "Immediately after planning, clear your browser history or use the 'Emergency Escape' button at the top of the site."
    }
  ];

  const toggleItem = (id: number) => {
    setCheckedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const clearAll = () => {
    setCheckedItems([]);
  };

  return (
    <div className="max-w-2xl mx-auto py-2 space-y-6 text-right rtl" id="safety_plan_container">
      
      {/* Safety Warning */}
      <div className="bg-peach-50 border border-peach-200/60 rounded-3xl p-5 text-peach-950 flex gap-4 shadow-xs">
        <AlertTriangle className="w-5 h-5 shrink-0 text-peach-600 mt-0.5" />
        <div className="text-xs space-y-1.5">
          <p className="font-extrabold text-peach-900">دستورالعمل امنیتی خروج اضطراری و استتار:</p>
          <p className="leading-relaxed text-peach-850 font-medium">
            این چک‌لیست برای برنامه‌ریزی خروج شما از خانه طراحی شده است. برای حفاظت از حریم خصوصی شما، اطلاعات این چک‌لیست به صورت کاملاً موقت در حافظه دستگاه شما ذخیره می‌شود و با بستن صفحه یا زدن دکمه خروج اضطراری، فوراً و برای همیشه پاک خواهد شد.
          </p>
        </div>
      </div>

      {/* Main Checklist Section */}
      <div className="bg-white rounded-3xl border border-sage-100 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-sage-950 font-serif italic">طرح خروج امن (Emergency Escape Plan)</h2>
            <p className="text-[10px] text-sage-600 font-bold">مراحل زیر را برای خروج اضطراری و حفظ امنیت فیزیکی خود آماده کنید:</p>
          </div>
          {checkedItems.length > 0 && (
            <button
              onClick={clearAll}
              className="flex items-center gap-1.5 text-[10px] text-peach-700 hover:text-peach-900 transition-colors cursor-pointer bg-peach-50 px-3 py-1.5 rounded-xl font-bold border border-peach-100/60 shadow-xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>پاک کردن تیک‌ها</span>
            </button>
          )}
        </div>

        <div className="space-y-3.5">
          {checklistItems.map((item) => {
            const isChecked = checkedItems.includes(item.id);
            return (
              <div
                key={item.id}
                onClick={() => toggleItem(item.id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer select-none flex gap-3.5 ${
                  isChecked
                    ? "bg-sage-50/40 border-sage-100/60 opacity-60"
                    : "bg-white border-slate-100 hover:border-sage-200 hover:shadow-xs"
                }`}
              >
                <div className="mt-0.5 shrink-0 text-sage-600">
                  {isChecked ? (
                    <CheckSquare className="w-5 h-5 text-sage-600 fill-sage-50" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-200" />
                  )}
                </div>
                
                <div className="space-y-1 flex-1">
                  <h3 className={`text-xs font-black ${isChecked ? "line-through text-sage-400" : "text-sage-950"}`}>
                    {item.title_fa}
                  </h3>
                  <p className={`text-[11px] leading-relaxed mt-1 ${isChecked ? "text-sage-350" : "text-sage-800"}`}>
                    {item.desc_fa}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* NEW SECTION: Camouflage & Secret Emergency Settings (Drives User Trust & Pro Quality) */}
      <div className="bg-white rounded-3xl border border-sage-100 p-6 shadow-xs space-y-5">
        <div>
          <h2 className="text-sm font-extrabold text-sage-950 flex items-center gap-2 justify-end">
            <Sparkles className="w-4 h-4 text-sage-500" />
            <span>شخصی‌سازی صفحه پنهان‌سازی سریع (استتار)</span>
          </h2>
          <p className="text-[10px] text-sage-600 font-bold mt-1">
            در صورت حضور ناگهانی آزارگر، با فشردن کلید <kbd className="bg-slate-100 border border-slate-200 px-1 rounded text-[9px] font-mono font-bold">ESC</kbd> یا دکمه «پنهان‌سازی سریع»، کل محیط برنامه فوراً با یکی از سامانه‌های صوری زیر جایگزین می‌شود:
          </p>
        </div>

        {/* Camouflage Selection Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          
          <div 
            onClick={() => setDecoyMode("cooking")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3.5 ${
              decoyMode === "cooking" 
                ? "border-orange-500 bg-orange-50/25 shadow-xs" 
                : "border-slate-150 hover:border-slate-250 bg-white"
            }`}
          >
            <span className={`p-2 rounded-xl shrink-0 ${decoyMode === "cooking" ? "bg-orange-500 text-white" : "bg-slate-100 text-slate-500"}`}>
              <BookOpen className="w-4 h-4" />
            </span>
            <div className="space-y-1">
              <h4 className="text-xs font-extrabold text-slate-900">وبلاگ آموزش پخت نان و شیرینی</h4>
              <p className="text-[10px] text-slate-500 leading-relaxed font-semibold">نمایش مقالات، جزئیات دستور پخت، تصاویر نان خانگی و مواد لازم.</p>
            </div>
          </div>

          <div 
            onClick={() => setDecoyMode("weather")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3.5 ${
              decoyMode === "weather" 
                ? "border-blue-500 bg-blue-50/25 shadow-xs" 
                : "border-slate-150 hover:border-slate-250 bg-white"
            }`}
          >
            <span className={`p-2 rounded-xl shrink-0 ${decoyMode === "weather" ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-500"}`}>
              <Cloud className="w-4 h-4" />
            </span>
            <div className="space-y-1">
              <h4 className="text-xs font-extrabold text-slate-900">سامانه پیش‌بینی آب و هوا</h4>
              <p className="text-[10px] text-slate-500 leading-relaxed font-semibold">نمایش دمای شهرهای ایران، سرعت باد، و کیفیت آنلاین هوا (AQI).</p>
            </div>
          </div>

          <div 
            onClick={() => setDecoyMode("sports")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3.5 ${
              decoyMode === "sports" 
                ? "border-emerald-500 bg-emerald-50/25 shadow-xs" 
                : "border-slate-150 hover:border-slate-250 bg-white"
            }`}
          >
            <span className={`p-2 rounded-xl shrink-0 ${decoyMode === "sports" ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-500"}`}>
              <Trophy className="w-4 h-4" />
            </span>
            <div className="space-y-1">
              <h4 className="text-xs font-extrabold text-slate-900">اخبار ورزشی و نتایج مسابقات</h4>
              <p className="text-[10px] text-slate-500 leading-relaxed font-semibold">نمایش لیگ برتر فوتبال، والیبال، جدول رده‌بندی و اخبار روز ورزش کشور.</p>
            </div>
          </div>

          <div 
            onClick={() => setDecoyMode("dictionary")}
            className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3.5 ${
              decoyMode === "dictionary" 
                ? "border-violet-500 bg-violet-50/25 shadow-xs" 
                : "border-slate-150 hover:border-slate-250 bg-white"
            }`}
          >
            <span className={`p-2 rounded-xl shrink-0 ${decoyMode === "dictionary" ? "bg-violet-500 text-white" : "bg-slate-100 text-slate-500"}`}>
              <Globe className="w-4 h-4" />
            </span>
            <div className="space-y-1">
              <h4 className="text-xs font-extrabold text-slate-900">دانشنامه واژگان و لغت‌نامه</h4>
              <p className="text-[10px] text-slate-500 leading-relaxed font-semibold">نمایش مفاهیم فیزیک، زیست‌شناسی، پدیده‌های علمی و اصطلاحات تخصصی.</p>
            </div>
          </div>

        </div>

        {/* Informative Backdoor Guide Box */}
        <div className="bg-slate-50 border border-slate-150 p-4.5 rounded-2xl space-y-2 text-xs text-slate-700 leading-relaxed font-medium">
          <div className="flex items-center gap-1.5 font-extrabold text-slate-900 justify-end">
            <span>نحوه بازگشت ایمن از صفحه استتار به برنامه اصلی:</span>
            <Key className="w-4 h-4 text-slate-650" />
          </div>
          <p className="text-[11px] text-slate-600">
            برای این که دیگران متوجه نشوند، دکمه آشکاری برای بازگشت وجود ندارد. شما می‌توانید به دو روش کاملاً محرمانه به محیط مشاوره بازگردید:
          </p>
          <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-600 pr-2">
            <li>در هدر صفحه استتار روی دکمه <strong className="text-slate-850">«ورود اعضا»</strong> کلیک کرده، و کُد امنیتی عبور <span className="bg-slate-200 px-1 py-0.5 rounded font-mono font-extrabold text-slate-950">1234</span> را وارد کنید.</li>
            <li>یا در پایین‌ترین بخش صفحه (فوتر)، <strong className="text-slate-850">۳ بار مکرر روی عبارت «سامانه امن همکاران»</strong> کلیک کنید.</li>
            <li>یا مجدداً کلید <kbd className="bg-slate-200 border border-slate-300 px-1 rounded text-[10px] font-mono font-bold text-slate-800">ESC</kbd> را بفشارید.</li>
          </ul>
        </div>

        {/* Live Simulator Test Button */}
        <div className="flex justify-start">
          <button
            onClick={onTestCamouflage}
            className="flex items-center gap-2 bg-sage-700 hover:bg-sage-850 text-cream-50 font-extrabold text-xs px-5 py-3 rounded-2xl transition-all cursor-pointer shadow-sm hover:scale-101 border border-sage-800"
          >
            <Eye className="w-4 h-4" />
            <span>تست و شبیه‌سازی زنده حالت استتار</span>
          </button>
        </div>

      </div>

      {/* Recommended Advice container */}
      <div className="bg-sage-50/50 border border-sage-100 rounded-3xl p-5 text-[11px] text-sage-850 leading-relaxed space-y-2 text-right shadow-xs font-medium">
        <div className="flex items-center gap-1.5 font-bold text-sage-900 justify-end">
          <span>توصیه نهایی Masu Network:</span>
          <Shield className="w-4 h-4 text-sage-600" />
        </div>
        <p className="font-semibold text-sage-800">
          فراموش نکنید که آزارگران معمولاً رفتارهای متفاوتی را پس از خروج نشان می‌دهند. هرگز مکان جدید خود را به همسرتان لو ندهید. اگر تهدید به بازگرداندن فرزندان شدید، از مددکار اورژانس اجتماعی (۱۲۳) یا مشاور حقوقی Masu Network فوراً مشورت بخواهید.
        </p>
      </div>

    </div>
  );
}
