<?php
/**
 * Frontend HTML Widget Template.
 * Includes Decoy Baking tutorial as camouflage and the hidden security dashboard.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Ensure settings exist
$settings = get_option( 'masu_support_settings' );
$accent_color = isset( $settings['accent_color'] ) ? esc_attr( $settings['accent_color'] ) : '#4c6b5b';
$panic_phone  = isset( $settings['panic_phone'] ) ? esc_attr( $settings['panic_phone'] ) : '123';
$decoy_title  = isset( $settings['decoy_title'] ) ? esc_html( $settings['decoy_title'] ) : 'آموزش گام به گام پخت نان سنتی ماسو';
?>

<div id="masu-support-wrapper" class="masu-wrapper font-sans text-right rtl" style="--masu-accent: <?php echo esc_attr( $accent_color ); ?>;">
	
	<!-- 🚨 EMERGENCY FLOATING ESCAPE TRIGGER (Only shown inside the secure support panel) -->
	<button id="masu-emergency-esc-btn" class="masu-escape-btn font-bold cursor-pointer" type="button" style="display: none;">
		<span>🚨 خروج اضطراری (ESC)</span>
	</button>

	<!-- ============================================ -->
	<!-- 🍪 CAMOUFLAGE DECOY SECTION (Visible by Default) -->
	<!-- ============================================ -->
	<div id="masu-decoy-screen" class="masu-card active shadow-md">
		<div class="masu-decoy-hero">
			<span class="masu-decoy-badge">🍞 دستور پخت برتر هفته</span>
			<h1 id="masu-decoy-title" class="masu-decoy-heading"><?php echo $decoy_title; ?></h1>
			<p class="masu-decoy-meta">نویسنده: مریم حسینی • زمان پخت: ۴۵ دقیقه • سختی: متوسط</p>
		</div>

		<div class="masu-decoy-body">
			<p class="masu-decoy-intro">
				نان سنتی خانگی یکی از لذت‌بخش‌ترین تجربه‌های آشپزی است. با این روش ویژه، می‌توانید نان بسیار نرم، ترد و با عطر بی‌نظیر گندم را مستقیماً در فر خانه طبخ کنید و سفره خود را رونق دهید.
			</p>

			<div class="masu-decoy-gallery">
				<div class="masu-decoy-gallery-item">
					<span class="masu-decoy-gallery-icon">🌾</span>
					<strong>آرد ارگانیک</strong>
				</div>
				<div class="masu-decoy-gallery-item">
					<span class="masu-decoy-gallery-icon">🧪</span>
					<strong>خمیرمایه تر</strong>
				</div>
				<div class="masu-decoy-gallery-item">
					<span class="masu-decoy-gallery-icon">🔥</span>
					<strong>تنور فر گازی</strong>
				</div>
			</div>

			<h3 class="masu-section-title">🥣 مواد لازم برای پخت نان</h3>
			<ul class="masu-ingredients-list">
				<li>آرد گندم سبوس‌دار: ۴ پیمانه استاندارد</li>
				<li>آب ولرم (دمای ۳۵ درجه): ۱.۵ پیمانه</li>
				<li>خمیرمایه خشک فوری: ۱ قاشق غذاخوری</li>
				<li>روغن زیتون فرابکر: ۳ قاشق غذاخوری</li>
				<li>نمک دریا: ۱ قاشق چای‌خوری</li>
				<li>کنجد سفید یا سیاه دانه: برای تزئین روی خمیر</li>
			</ul>

			<h3 class="masu-section-title">⏱️ مراحل پخت و عمل‌آوری</h3>
			<ol class="masu-recipe-steps">
				<li><strong>فعال‌سازی خمیرمایه:</strong> خمیرمایه را در نصف پیمانه آب ولرم حل کرده و ۱۰ دقیقه زمان دهید تا کف کند.</li>
				<li><strong>مخلوط کردن مواد:</strong> آرد و نمک را الک کرده، خمیرمایه فعال و مابقی آب را اضافه کنید و خوب ورز دهید.</li>
				<li><strong>استراحت اول:</strong> خمیر را در ظرفی چرب شده بپوشانید و ۱ ساعت در جای گرم قرار دهید تا حجم آن دو برابر شود.</li>
			</ol>
		</div>

		<div class="masu-decoy-footer">
			<p>تمامی حقوق این آموزش متعلق به مجمع دوستداران پخت نان خانگی ماسو است.</p>
			<!-- Secret PIN Activation Trigger (Invisible unless hovered/tapped on bottom-left logo) -->
			<button id="masu-secret-trigger" class="masu-logo-trigger cursor-pointer" type="button" aria-label="ورود">
				🔒
			</button>
		</div>
	</div>

	<!-- ============================================ -->
	<!-- 🔐 SECRET SUPPORT SYSTEM (Hidden by Default) -->
	<!-- ============================================ -->
	<div id="masu-secure-screen" class="masu-card shadow-lg" style="display: none;">
		
		<!-- Header of Support Suite -->
		<div class="masu-secure-header">
			<div class="masu-secure-title-area">
				<h2 class="masu-secure-title">🛡️ سامانه حمایتی حامی (شبکه امن ماسو)</h2>
				<span class="masu-secure-badge">مکالمه ۱۰۰٪ ناشناس و آفلاین</span>
			</div>
			<button id="masu-lock-back-btn" class="masu-lock-btn cursor-pointer" type="button">
				🔒 خروج امن و قفل صفحه
			</button>
		</div>

		<!-- Quick Navigation tabs inside Suite -->
		<div class="masu-secure-tabs">
			<button class="masu-tab-link active" data-tab="tab-chat">💬 مشاوره هوشمند (AI)</button>
			<button class="masu-tab-link" data-tab="tab-news">📢 اخبار و آموزش‌ها</button>
			<button class="masu-tab-link" data-tab="tab-diary">📝 دفترچه ثبت وقایع</button>
			<button class="masu-tab-link" data-tab="tab-safe">📁 گالری اسناد محرمانه</button>
			<button class="masu-tab-link" data-tab="tab-tools">📞 ابزارهای اضطراری</button>
		</div>

		<!-- TAB 1: Chat counseling -->
		<div id="tab-chat" class="masu-tab-content active">
			<div class="masu-chat-alert">
				خواهر گرامی، گفتگو با این دستیار هوشمند به صورت سرتاسری رمزگذاری شده و پس از بستن برگه، تمام پیام‌ها از حافظه پاک خواهند شد.
			</div>
			
			<div id="masu-chat-box" class="masu-chat-messages">
				<div class="masu-chat-msg assistant">
					سلام خواهر عزیزم. من دستیار هوشمند حامی هستم. در حیطه‌های حقوقی، برنامه‌ریزی خروج ایمن، بهداشت روان یا حمایت‌های اجتماعی در کنار توام. چطور می‌توانم کمکت کنم؟
				</div>
			</div>

			<form id="masu-chat-form" class="masu-chat-input-area">
				<input type="text" id="masu-chat-input" placeholder="اینجا بنویسید و گفتگو را آغاز کنید..." required />
				<button type="submit" class="masu-chat-send-btn cursor-pointer">ارسال پیام</button>
			</form>
		</div>

		<!-- TAB 2: News & Guides scraper -->
		<div id="tab-news" class="masu-tab-content">
			<div class="masu-news-header">
				<h3>📢 آخرین آموزش‌ها و مقالات رسمی شبکه ماسو (تلگرام)</h3>
				<button id="masu-refresh-feed" class="masu-refresh-btn cursor-pointer">🔄 به‌روزرسانی منابع</button>
			</div>
			
			<!-- Telegram Feed List -->
			<div id="masu-telegram-feed" class="masu-feed-container">
				<div class="masu-loading-spinner">در حال واکشی منابع آموزشی تلگرام...</div>
			</div>
		</div>

		<!-- TAB 3: Incident Log Diary -->
		<div id="tab-diary" class="masu-tab-content">
			<div class="masu-chat-alert">
				ثبت حوادث و رفتارهای تهاجمی به ترتیب تاریخ برای اثبات پرونده‌های قضایی و اثبات عسر و حرج در دادگاه بسیار ارزشمند است. این داده‌ها فقط روی گوشی شما ذخیره می‌شوند.
			</div>

			<form id="masu-diary-form" class="masu-diary-grid">
				<div class="masu-field">
					<label>نوع واقعه:</label>
					<select id="masu-diary-type" class="masu-select">
						<option value="verbal">کلامی و توهین</option>
						<option value="physical">فیزیکی و ضرب‌وجرح</option>
						<option value="financial">مالی و توقیف دارایی</option>
						<option value="threat">تهدید و مزاحمت</option>
						<option value="other">سایر موارد</option>
					</select>
				</div>
				<div class="masu-field">
					<label>توضیحات واقعه:</label>
					<textarea id="masu-diary-text" class="masu-textarea" placeholder="جزئیات واقعه، رفتارها و تهدیدهای صورت گرفته را دقیق بنویسید..." required></textarea>
				</div>
				<button type="submit" class="masu-diary-submit cursor-pointer">➕ ثبت در دفترچه محرمانه</button>
			</form>

			<div class="masu-diary-history">
				<h4>📋 سوابق وقایع ثبت‌شده در این دستگاه:</h4>
				<div id="masu-diary-list" class="masu-diary-list">
					<!-- Dynamically rendered logs -->
				</div>
			</div>
		</div>

		<!-- TAB 4: Base64 Evidence Vault -->
		<div id="tab-safe" class="masu-tab-content">
			<div class="masu-chat-alert">
				تصاویر آسیب‌های بدنی، چت‌ها یا مدارک خود را در گالری گوشی نگهداری نکنید! در این بخش تصاویر شما به رشته‌های متنی بی‌آزار تبدیل شده و در مرورگر ذخیره می‌شوند بدون اینکه ردی در گالری گوشی بماند.
			</div>

			<div class="masu-safe-upload">
				<label for="masu-file-picker" class="masu-file-label cursor-pointer">
					📁 انتخاب فایل تصویر یا سند مدرک ضرب‌وجرح
				</label>
				<input type="file" id="masu-file-picker" accept="image/*" style="display: none;" />
			</div>

			<div class="masu-safe-gallery">
				<h4>🔒 مدارک آرشیو شده شما:</h4>
				<div id="masu-vault-grid" class="masu-vault-grid">
					<!-- Base64 photos rendered here -->
				</div>
			</div>
		</div>

		<!-- TAB 5: Fake Call SOS & Tools -->
		<div id="tab-tools" class="masu-tab-content">
			<div class="masu-chat-alert">
				با فعال‌سازی تماس صوتی جعلی، تلفن شما شروع به زنگ زدن با زنگ اورجینال تلفن همراه می‌کند و صفحه تماس شبیه‌سازی شده روی گوشی نمایش داده می‌شود تا عذری موجه برای ترک محیط متشنج پیدا کنید!
			</div>

			<div class="masu-tools-flex">
				<button id="masu-btn-fake-call" class="masu-tool-action-btn bg-emerald cursor-pointer" type="button">
					📞 شروع تماس اضطراری صوتی فرضی
				</button>
				<a href="tel:<?php echo $panic_phone; ?>" class="masu-tool-action-btn bg-rose cursor-pointer" style="text-align: center; text-decoration: none; color: white;">
					🚨 تماس سریع با اورژانس اجتماعی (<?php echo $panic_phone; ?>)
				</a>
			</div>
		</div>

	</div>

	<!-- ============================================ -->
	<!-- 📱 FAKE PHONE INCOMING CALL OVERLAY -->
	<!-- ============================================ -->
	<div id="masu-fake-call-overlay" class="masu-call-screen" style="display: none;">
		<div class="masu-call-info">
			<div class="masu-call-avatar">👩🏻</div>
			<div class="masu-call-name">مامان (تماس ورودی)</div>
			<div class="masu-call-sub">همراه اول</div>
		</div>
		<div class="masu-call-actions">
			<button id="masu-call-decline" class="masu-call-btn decline cursor-pointer" type="button">❌ قطع تماس</button>
			<button id="masu-call-accept" class="masu-call-btn accept cursor-pointer" type="button">📞 پاسخ دادن</button>
		</div>
	</div>

	<!-- ============================================ -->
	<!-- 🔑 SECRET ACCESS PIN CODE MODAL -->
	<!-- ============================================ -->
	<div id="masu-pin-modal" class="masu-modal" style="display: none;">
		<div class="masu-modal-content">
			<h3>🔒 ورود به بخش حامی</h3>
			<?php 
			$secret_pin = isset( $settings['secret_pin'] ) && ! empty( $settings['secret_pin'] ) ? esc_html( $settings['secret_pin'] ) : '1234';
			?>
			<p>لطفاً رمز عبور اختصاصی (<code><?php echo $secret_pin; ?></code>) را وارد نمایید:</p>
			<div class="masu-pin-inputs">
				<input type="password" maxlength="4" id="masu-pin-code" class="masu-pin-field" placeholder="••••" />
			</div>
			<div class="masu-modal-buttons">
				<button id="masu-pin-submit" class="masu-btn-primary cursor-pointer" type="button">تایید و ورود</button>
				<button id="masu-pin-close" class="masu-btn-secondary cursor-pointer" type="button">انصراف</button>
			</div>
		</div>
	</div>

</div>
