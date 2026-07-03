<?php
/**
 * Admin Panel & Settings API Controller.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Masu_Support_Admin {

	private $options;

	public function __construct() {
		add_action( 'admin_menu', array( $this, 'add_plugin_page' ) );
		add_action( 'admin_init', array( $this, 'page_init' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_admin_assets' ) );
	}

	/**
	 * Register the admin menu page under Settings or as a top-level menu.
	 */
	public function add_plugin_page() {
		add_menu_page(
			'پیکربندی سامانه حامی',             // Page title
			'سامانه حامی ماسو',                 // Menu title
			'manage_options',                  // Capability
			'masu-support',                    // Menu slug
			array( $this, 'create_admin_page' ), // Callback function
			'dashicons-shield',                 // Icon
			30                                 // Position
		);
	}

	/**
	 * Enqueue styling for the beautiful admin panel.
	 */
	public function enqueue_admin_assets( $hook ) {
		if ( 'toplevel_page_masu-support' !== $hook ) {
			return;
		}
		wp_enqueue_style( 'wp-color-picker' );
		wp_enqueue_script( 'wp-color-picker' );
		
		// Inline styling for beautiful Persian admin panel (no heavy external CSS needed)
		wp_add_inline_style( 'wp-color-picker', "
			.masu-admin-wrap { max-width: 900px; margin: 20px auto; font-family: 'Tahoma', sans-serif; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 24px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); direction: rtl; text-align: right; }
			.masu-admin-header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #f1f5f9; padding-bottom: 16px; margin-bottom: 24px; }
			.masu-admin-title { font-size: 20px; font-weight: bold; color: #1e293b; margin: 0; }
			.masu-tab-nav { display: flex; gap: 8px; border-bottom: 1px solid #e2e8f0; margin-bottom: 20px; padding-bottom: 1px; }
			.masu-tab-btn { background: #f8fafc; border: 1px solid #e2e8f0; border-bottom: none; padding: 8px 16px; font-weight: bold; border-radius: 8px 8px 0 0; cursor: pointer; color: #64748b; font-size: 12px; }
			.masu-tab-btn.active { background: #4c6b5b; color: #fff; border-color: #4c6b5b; }
			.masu-form-table { width: 100%; border-collapse: collapse; }
			.masu-form-table th { width: 250px; text-align: right; padding: 12px 0; font-size: 12.5px; color: #334155; font-weight: bold; }
			.masu-form-table td { padding: 12px 0; }
			.masu-input { width: 100%; max-width: 450px; padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 12px; }
			.masu-input:focus { border-color: #4c6b5b; outline: none; box-shadow: 0 0 0 2px rgba(76, 107, 91, 0.2); }
			.masu-desc { font-size: 11px; color: #64748b; margin-top: 4px; display: block; }
			.masu-alert { background: #f0fdf4; border-right: 4px solid #16a34a; padding: 12px; border-radius: 8px; margin-bottom: 20px; font-size: 12px; color: #15803d; }
		" );
	}

	/**
	 * Options page rendering.
	 */
	public function create_admin_page() {
		$this->options = get_option( 'masu_support_settings' );

		// Handle manual page recreation action
		if ( isset( $_GET['action'] ) && 'recreate_page' === $_GET['action'] ) {
			check_admin_referer( 'masu_recreate_page_action' );
			
			// Force fresh recreation: clear old ID and trigger check
			delete_option( 'masu_support_page_id' );
			if ( class_exists( 'Masu_Support_Core' ) ) {
				Masu_Support_Core::ensure_support_page_exists();
			}
			
			echo '<div class="notice notice-success is-dismissible" style="margin-top: 15px; margin-bottom: 15px; border-right: 4px solid #4c6b5b; padding: 1px 12px; border-radius: 4px;"><p style="font-weight: bold; font-family: Tahoma, sans-serif;">✅ برگه اختصاصی سامانه حامی با موفقیت مجدداً ایجاد و بازیابی شد!</p></div>';
		}

		// Retrieve auto-managed page details
		$page_id   = get_option( 'masu_support_page_id' );
		$page_link = $page_id ? get_permalink( $page_id ) : '';
		$edit_link = $page_id ? get_edit_post_link( $page_id ) : '';
		$recreate_url = wp_nonce_url( admin_url( 'admin.php?page=masu-support&action=recreate_page' ), 'masu_recreate_page_action' );
		?>
		<div class="wrap">
			<div class="masu-admin-wrap">
				<div class="masu-admin-header">
					<h2 class="masu-admin-title">⚙️ پنل مدیریت و پیکربندی سامانه حامی (شبکه حامی ماسو)</h2>
					<span style="font-size: 10px; background: #f1f5f9; padding: 4px 10px; border-radius: 6px; font-weight: bold; color: #475569;">نسخه <?php echo esc_html( MASU_SUPPORT_VERSION ); ?></span>
				</div>

				<!-- Auto-Page Status & Management System Alert -->
				<div class="masu-alert" style="background: #f0fdfa; border-right: 4px solid #0d9488; color: #0f766e; padding: 15px; border-radius: 10px; margin-bottom: 20px; font-family: Tahoma, sans-serif; line-height: 1.8;">
					<strong style="font-size: 13px; display: block; margin-bottom: 6px;">📍 مدیریت خودکار برگه سامانه حامی:</strong>
					<?php if ( $page_id && get_post( $page_id ) ) : ?>
						برگه اختصاصی و استتار شده حاوی ابزارک با موفقیت در سیستم فعال است. این برگه در صورت حذف تصادفی یا دستکاری کدهای آن، به طور اتوماتیک بازیابی خواهد شد.
						<div style="margin-top: 10px; display: flex; gap: 15px; font-size: 11px;">
							<a href="<?php echo esc_url( $page_link ); ?>" target="_blank" style="color: #0d9488; font-weight: bold; text-decoration: none;">👁️ مشاهده برگه آنلاین</a>
							<span style="color: #cbd5e1;">|</span>
							<a href="<?php echo esc_url( $edit_link ); ?>" style="color: #0d9488; font-weight: bold; text-decoration: none;">✏️ ویرایش برگه در وردپرس</a>
							<span style="color: #cbd5e1;">|</span>
							<a href="<?php echo esc_url( $recreate_url ); ?>" onclick="return confirm('آیا از بازسازی مجدد برگه اطمینان دارید؟');" style="color: #b91c1c; font-weight: bold; text-decoration: none;">🔄 بازسازی مجدد برگه</a>
						</div>
					<?php else : ?>
						سیستم مدیریت خودکار در حال راه‌اندازی برگه است...
						<div style="margin-top: 10px;">
							<a href="<?php echo esc_url( $recreate_url ); ?>" class="button button-small" style="font-weight: bold; font-family: Tahoma, sans-serif;">🔨 ایجاد دستی برگه حامی</a>
						</div>
					<?php endif; ?>
				</div>

				<div class="masu-alert">
					<strong>راهنمای انتشار در فرانت‌اند:</strong> برای نمایش سامانه حامی در سایت، از کد کوتاه <code>[masu_support_widget]</code> در برگه‌ها یا نوشته‌های خود استفاده نمایید. این ابزار به صورت کامل با تمامی دستگاه‌ها سازگار است.
				</div>

				<form method="post" action="options.php">
					<?php
					// Outputs nonce, action and option_page fields
					settings_fields( 'masu_support_settings_group' );
					do_settings_sections( 'masu-support' );
					submit_button( 'ذخیره تنظیمات امنیتی', 'primary', 'submit', true, array( 'style' => 'background: #4c6b5b; border-color: #4c6b5b; box-shadow: none; text-shadow: none; border-radius: 8px; padding: 4px 16px; font-weight: bold;' ) );
					?>
				</form>
			</div>
		</div>
		<?php
	}

	/**
	 * Register settings and sections via Settings API.
	 */
	public function page_init() {
		register_setting(
			'masu_support_settings_group', // Option group
			'masu_support_settings',        // Option name
			array( $this, 'sanitize' )      // Sanitize callback
		);

		// SECTION 1: General settings
		add_settings_section(
			'section_general',
			'📋 تنظیمات عمومی و شخصی‌سازی ظاهر',
			array( $this, 'print_section_info' ),
			'masu-support'
		);

		add_settings_field(
			'accent_color',
			'رنگ اصلی سامانه (تم):',
			array( $this, 'accent_color_callback' ),
			'masu-support',
			'section_general'
		);

		add_settings_field(
			'panic_phone',
			'شماره اضطراری تماس (مثلا اورژانس اجتماعی ۱۲۳):',
			array( $this, 'panic_phone_callback' ),
			'masu-support',
			'section_general'
		);

		add_settings_field(
			'enable_bubble',
			'فعال‌سازی دکمه شناور عمومی:',
			array( $this, 'enable_bubble_callback' ),
			'masu-support',
			'section_general'
		);

		add_settings_field(
			'bubble_text',
			'متن دکمه شناور:',
			array( $this, 'bubble_text_callback' ),
			'masu-support',
			'section_general'
		);

		// SECTION 2: Decoys
		add_settings_section(
			'section_decoys',
			'🛡️ سپر امنیتی، سایت پوششی و کلید گریز اضطراری',
			null,
			'masu-support'
		);

		add_settings_field(
			'decoy_title',
			'عنوان سایت پوششی (شیرینی‌پزی):',
			array( $this, 'decoy_title_callback' ),
			'masu-support',
			'section_decoys'
		);

		add_settings_field(
			'decoy_recipe_url',
			'آدرس اینترنتی گریز سریع (کلید قرمز):',
			array( $this, 'decoy_recipe_url_callback' ),
			'masu-support',
			'section_decoys'
		);

		add_settings_field(
			'escape_hotkey',
			'کلید کیبورد فرار سریع (ESC):',
			array( $this, 'escape_hotkey_callback' ),
			'masu-support',
			'section_decoys'
		);

		add_settings_field(
			'secret_pin',
			'رمز عبور عددی ورود به بخش حامی:',
			array( $this, 'secret_pin_callback' ),
			'masu-support',
			'section_decoys'
		);

		// SECTION 3: API & AI configurations
		add_settings_section(
			'section_api',
			'🧠 پیکربندی اتصال به سرویس هوش مصنوعی و تلگرام',
			null,
			'masu-support'
		);

		add_settings_field(
			'gemini_api_key',
			'کلید Google Gemini API (برای مشاوره هوشمند):',
			array( $this, 'gemini_api_key_callback' ),
			'masu-support',
			'section_api'
		);

		add_settings_field(
			'telegram_channel',
			'کانال تلگرام منبع آموزش‌ها (بدون علامت @):',
			array( $this, 'telegram_channel_callback' ),
			'masu-support',
			'section_api'
		);

		// SECTION 4: Sub-modules Switch
		add_settings_section(
			'section_modules',
			'🔌 فعال‌سازی قابلیت‌ها و زیرسیستم‌ها',
			null,
			'masu-support'
		);

		add_settings_field(
			'enable_anonymous',
			'فعال‌سازی هوش مصنوعی مشاور ناشناس:',
			array( $this, 'enable_anonymous_callback' ),
			'masu-support',
			'section_modules'
		);

		add_settings_field(
			'enable_fake_call',
			'فعال‌سازی تماس صوتی جعلی اضطراری:',
			array( $this, 'enable_fake_call_callback' ),
			'masu-support',
			'section_modules'
		);

		add_settings_field(
			'enable_safe_box',
			'فعال‌سازی صندوقچه امن تصاویر Base64:',
			array( $this, 'enable_safe_box_callback' ),
			'masu-support',
			'section_modules'
		);

		add_settings_field(
			'enable_diary',
			'فعال‌سازی دفترچه وقایع آفلاین:',
			array( $this, 'enable_diary_callback' ),
			'masu-support',
			'section_modules'
		);
	}

	/**
	 * Sanitize options form inputs before storing.
	 */
	public function sanitize( $input ) {
		$new_input = array();
		
		$new_input['accent_color']      = sanitize_hex_color( $input['accent_color'] );
		$new_input['panic_phone']       = sanitize_text_field( $input['panic_phone'] );
		$new_input['decoy_title']       = sanitize_text_field( $input['decoy_title'] );
		$new_input['decoy_recipe_url']  = esc_url_raw( $input['decoy_recipe_url'] );
		$new_input['escape_hotkey']     = sanitize_text_field( $input['escape_hotkey'] );
		$new_input['secret_pin']        = sanitize_text_field( $input['secret_pin'] );
		$new_input['gemini_api_key']    = sanitize_text_field( $input['gemini_api_key'] );
		$new_input['telegram_channel']  = sanitize_text_field( $input['telegram_channel'] );
		
		$new_input['enable_anonymous']  = isset( $input['enable_anonymous'] ) ? '1' : '0';
		$new_input['enable_fake_call']  = isset( $input['enable_fake_call'] ) ? '1' : '0';
		$new_input['enable_safe_box']   = isset( $input['enable_safe_box'] ) ? '1' : '0';
		$new_input['enable_diary']      = isset( $input['enable_diary'] ) ? '1' : '0';
		$new_input['enable_bubble']     = isset( $input['enable_bubble'] ) ? '1' : '0';
		$new_input['bubble_text']       = sanitize_text_field( $input['bubble_text'] );

		return $new_input;
	}

	public function print_section_info() {
		echo '<p class="masu-desc">رنگ‌بندی، شماره‌های اضطراری و ساختارهای پایه‌ای پنل حامی را در این قسمت تعیین فرمایید.</p>';
	}

	public function accent_color_callback() {
		$val = isset( $this->options['accent_color'] ) ? esc_attr( $this->options['accent_color'] ) : '#4c6b5b';
		echo '<input type="text" name="masu_support_settings[accent_color]" class="masu-input color-picker" value="' . $val . '" style="max-width:100px;" />';
		echo '<span class="masu-desc">رنگ غالب دکمه‌ها و المان‌های سایت (تم فرانت‌اند).</span>';
		echo "<script>jQuery(document).ready(function($){ $('.color-picker').wpColorPicker(); });</script>";
	}

	public function panic_phone_callback() {
		$val = isset( $this->options['panic_phone'] ) ? esc_attr( $this->options['panic_phone'] ) : '123';
		echo '<input type="text" name="masu_support_settings[panic_phone]" class="masu-input" value="' . $val . '" />';
	}

	public function decoy_title_callback() {
		$val = isset( $this->options['decoy_title'] ) ? esc_attr( $this->options['decoy_title'] ) : '';
		echo '<input type="text" name="masu_support_settings[decoy_title]" class="masu-input" value="' . $val . '" />';
		echo '<span class="masu-desc">عنوانی که در صفحه آموزش پخت نان ماسو (حالت فریب‌کارانه) نمایش داده می‌شود.</span>';
	}

	public function decoy_recipe_url_callback() {
		$val = isset( $this->options['decoy_recipe_url'] ) ? esc_url( $this->options['decoy_recipe_url'] ) : '';
		echo '<input type="url" name="masu_support_settings[decoy_recipe_url]" class="masu-input" value="' . $val . '" />';
		echo '<span class="masu-desc">لینکی که در صورت زدن دکمه فرار سریع، وب‌سایت فوراً به آن آدرس هدایت می‌شود.</span>';
	}

	public function escape_hotkey_callback() {
		$val = isset( $this->options['escape_hotkey'] ) ? esc_attr( $this->options['escape_hotkey'] ) : 'Escape';
		echo '<input type="text" name="masu_support_settings[escape_hotkey]" class="masu-input" value="' . $val . '" />';
		echo '<span class="masu-desc">کلید کیبورد برای گریز سریع (پیش‌فرض Escape).</span>';
	}

	public function secret_pin_callback() {
		$val = isset( $this->options['secret_pin'] ) ? esc_attr( $this->options['secret_pin'] ) : '1234';
		echo '<input type="text" name="masu_support_settings[secret_pin]" class="masu-input" value="' . $val . '" style="max-width: 150px; text-align: center; font-weight: bold; letter-spacing: 4px;" />';
		echo '<span class="masu-desc">کد عبور عددی برای ورود پنهانی به داشبورد حمایتی (مثلا ۱۲۳۴). کاربر با فشردن آیکون نان در بالای بلاگ تفریحی و وارد کردن این رمز، به پنل مخفی هدایت می‌شود.</span>';
	}

	public function gemini_api_key_callback() {
		$val = isset( $this->options['gemini_api_key'] ) ? esc_attr( $this->options['gemini_api_key'] ) : '';
		echo '<input type="password" name="masu_support_settings[gemini_api_key]" class="masu-input" value="' . $val . '" />';
		echo '<span class="masu-desc">کلید وب‌سرویس گوگل برای هدایت مدل Gemini 3.5 Flash به ارائه مشاوره اضطراری.</span>';
	}

	public function telegram_channel_callback() {
		$val = isset( $this->options['telegram_channel'] ) ? esc_attr( $this->options['telegram_channel'] ) : 'MasuNetworks';
		echo '<input type="text" name="masu_support_settings[telegram_channel]" class="masu-input" value="' . $val . '" />';
	}

	public function enable_anonymous_callback() {
		$checked = ( isset( $this->options['enable_anonymous'] ) && '1' === $this->options['enable_anonymous'] ) ? 'checked' : '';
		echo '<input type="checkbox" name="masu_support_settings[enable_anonymous]" value="1" ' . $checked . ' />';
	}

	public function enable_fake_call_callback() {
		$checked = ( isset( $this->options['enable_fake_call'] ) && '1' === $this->options['enable_fake_call'] ) ? 'checked' : '';
		echo '<input type="checkbox" name="masu_support_settings[enable_fake_call]" value="1" ' . $checked . ' />';
	}

	public function enable_safe_box_callback() {
		$checked = ( isset( $this->options['enable_safe_box'] ) && '1' === $this->options['enable_safe_box'] ) ? 'checked' : '';
		echo '<input type="checkbox" name="masu_support_settings[enable_safe_box]" value="1" ' . $checked . ' />';
	}

	public function enable_diary_callback() {
		$checked = ( isset( $this->options['enable_diary'] ) && '1' === $this->options['enable_diary'] ) ? 'checked' : '';
		echo '<input type="checkbox" name="masu_support_settings[enable_diary]" value="1" ' . $checked . ' />';
	}

	public function enable_bubble_callback() {
		$checked = ( isset( $this->options['enable_bubble'] ) && '1' === $this->options['enable_bubble'] ) ? 'checked' : '';
		echo '<input type="checkbox" name="masu_support_settings[enable_bubble]" value="1" ' . $checked . ' />';
		echo '<span class="masu-desc">نمایش دکمه شناور در گوشه پایین صفحات سایت جهت دسترسی سریع و پنهان.</span>';
	}

	public function bubble_text_callback() {
		$val = isset( $this->options['bubble_text'] ) ? esc_attr( $this->options['bubble_text'] ) : 'کمک فوری و مشاوره محرمانه (شبکه ماسو)';
		echo '<input type="text" name="masu_support_settings[bubble_text]" class="masu-input" value="' . $val . '" />';
		echo '<span class="masu-desc">متنی که روی دکمه شناور نمایش داده می‌شود (مثلاً: کمک فوری و مشاوره محرمانه).</span>';
	}
}
