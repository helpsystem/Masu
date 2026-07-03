<?php
/**
 * The core bootstrap class of the plugin.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Masu_Support_Core {

	/**
	 * Constructor. Load files and hooks.
	 */
	public function __construct() {
		$this->load_dependencies();
	}

	/**
	 * Load files required for core operations.
	 */
	private function load_dependencies() {
		require_once MASU_SUPPORT_PATH . 'includes/class-masu-support-admin.php';
		require_once MASU_SUPPORT_PATH . 'includes/class-masu-support-shortcode.php';
		require_once MASU_SUPPORT_PATH . 'includes/class-masu-support-api.php';
	}

	/**
	 * Run the plugin loop.
	 */
	public function run() {
		// Initialize Sub-Modules
		new Masu_Support_Admin();
		new Masu_Support_Shortcode();
		new Masu_Support_API();

		// Hook to load translation text domain
		add_action( 'init', array( $this, 'load_textdomain' ) );

		// Auto-manage pages: verify existence in admin panel
		add_action( 'admin_init', array( 'Masu_Support_Core', 'ensure_support_page_exists' ) );
	}

	/**
	 * Automatically checks if the support page exists, and creates/heals it if not.
	 */
	public static function ensure_support_page_exists() {
		$page_id = get_option( 'masu_support_page_id' );
		$page_exists = false;

		// 1. If we have a saved ID, check if it exists and is not trashed
		if ( $page_id ) {
			$post = get_post( $page_id );
			if ( $post && 'trash' !== $post->post_status ) {
				$page_exists = true;

				// Heal: Make sure the shortcode is present inside the post content
				if ( false === strpos( $post->post_content, '[masu_support_widget]' ) ) {
					$post->post_content .= "\n[masu_support_widget]";
					wp_update_post( $post );
				}
			}
		}

		// 2. If it does not exist, search by shortcode content to avoid duplicate creation
		if ( ! $page_exists ) {
			global $wpdb;
			$found_id = $wpdb->get_var( "SELECT ID FROM $wpdb->posts WHERE post_content LIKE '%[masu_support_widget]%' AND post_type = 'page' AND post_status = 'publish' LIMIT 1" );
			if ( $found_id ) {
				update_option( 'masu_support_page_id', $found_id );
				$page_exists = true;
			}
		}

		// 3. Create the page automatically if it doesn't exist anywhere
		if ( ! $page_exists ) {
			$settings = get_option( 'masu_support_settings' );
			$title = isset( $settings['decoy_title'] ) && ! empty( $settings['decoy_title'] ) 
				? $settings['decoy_title'] 
				: 'آموزش گام به گام پخت نان سنتی ماسو';

			$page_data = array(
				'post_title'     => $title,
				'post_content'   => '<!-- این صفحه به صورت خودکار توسط افزونه حامی ماسو ایجاد شده است. حذف یا تغییر نام ندهید مگر آنکه بدانید چه می‌کنید. -->' . "\n" . '[masu_support_widget]',
				'post_status'    => 'publish',
				'post_type'      => 'page',
				'comment_status' => 'closed',
				'ping_status'    => 'closed',
				'post_name'      => 'masu-cooking-guide', // Disguised/camouflaged slug
			);

			$new_page_id = wp_insert_post( $page_data );

			if ( ! is_wp_error( $new_page_id ) ) {
				update_option( 'masu_support_page_id', $new_page_id );
			}
		}
	}

	/**
	 * Load translation files.
	 */
	public function load_textdomain() {
		load_plugin_textdomain( 'masu-support', false, dirname( MASU_SUPPORT_BASENAME ) . '/languages' );
	}

	/**
	 * Plugin activation logic.
	 */
	public static function activate() {
		// Set default settings
		if ( ! get_option( 'masu_support_settings' ) ) {
			$defaults = array(
				'decoy_title'       => 'طرز تهیه نان سنتی ماسو - آموزش پخت گام به گام نان خانگی',
				'decoy_recipe_url'  => 'https://masubaking.com/recipes/traditional',
				'escape_hotkey'     => 'Escape',
				'gemini_api_key'    => '',
				'telegram_channel'  => 'MasuNetworks',
				'panic_phone'       => '123',
				'accent_color'      => '#4c6b5b', // Sage Green
				'enable_anonymous'  => '1',
				'enable_fake_call'  => '1',
				'enable_safe_box'   => '1',
				'enable_diary'      => '1',
				'enable_bubble'     => '1',
				'bubble_text'       => 'کمک فوری و مشاوره محرمانه (شبکه ماسو)',
			);
			update_option( 'masu_support_settings', $defaults );
		}

		// Automatically create/verify the page upon activation
		self::ensure_support_page_exists();
	}

	/**
	 * Plugin deactivation logic.
	 */
	public static function deactivate() {
		// Flush rewrite rules if custom rules were registered
		flush_rewrite_rules();
	}
}
