<?php
/**
 * Shortcode & Front-end Integration controller.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Masu_Support_Shortcode {

	public function __construct() {
		add_shortcode( 'masu_support_widget', array( $this, 'render_widget' ) );
		add_action( 'wp_enqueue_scripts', array( $this, 'enqueue_front_assets' ) );
		add_action( 'wp_footer', array( $this, 'inject_floating_bubble_and_modal' ) );
	}

	/**
	 * Register and load CSS/JS assets safely.
	 */
	public function enqueue_front_assets() {
		// Enqueue the styling stylesheet
		wp_register_style(
			'masu-support-style',
			MASU_SUPPORT_URL . 'assets/css/masu-style.css',
			array(),
			MASU_SUPPORT_VERSION
		);

		// Enqueue the interactive JavaScript
		wp_register_script(
			'masu-support-app',
			MASU_SUPPORT_URL . 'assets/js/masu-app.js',
			array( 'jquery' ),
			MASU_SUPPORT_VERSION,
			true
		);

		// Load settings to pass them to JavaScript (Dynamic customization)
		$settings = get_option( 'masu_support_settings' );
		
		$localized_data = array(
			'ajaxUrl'          => admin_url( 'admin-ajax.php' ),
			'nonce'            => wp_create_nonce( 'masu_security_nonce' ),
			'accentColor'      => isset( $settings['accent_color'] ) ? esc_attr( $settings['accent_color'] ) : '#4c6b5b',
			'panicPhone'       => isset( $settings['panic_phone'] ) ? esc_attr( $settings['panic_phone'] ) : '123',
			'decoyTitle'       => isset( $settings['decoy_title'] ) ? esc_attr( $settings['decoy_title'] ) : 'آموزش پخت نان ماسو',
			'decoyUrl'         => isset( $settings['decoy_recipe_url'] ) ? esc_url( $settings['decoy_recipe_url'] ) : '',
			'escapeHotkey'     => isset( $settings['escape_hotkey'] ) ? esc_attr( $settings['escape_hotkey'] ) : 'Escape',
			'enableAnonymous'  => isset( $settings['enable_anonymous'] ) ? esc_attr( $settings['enable_anonymous'] ) : '1',
			'enableFakeCall'   => isset( $settings['enable_fake_call'] ) ? esc_attr( $settings['enable_fake_call'] ) : '1',
			'enableSafeBox'    => isset( $settings['enable_safe_box'] ) ? esc_attr( $settings['enable_safe_box'] ) : '1',
			'enableDiary'      => isset( $settings['enable_diary'] ) ? esc_attr( $settings['enable_diary'] ) : '1',
			'secretPin'        => isset( $settings['secret_pin'] ) && ! empty( $settings['secret_pin'] ) ? esc_attr( $settings['secret_pin'] ) : '1234',
		);

		wp_localize_script( 'masu-support-app', 'masuSettings', $localized_data );
	}

	/**
	 * Shortcode callback to render the widget HTML framework.
	 */
	public function render_widget( $atts ) {
		// Enqueue scripts and styles ONLY when shortcode is active
		wp_enqueue_style( 'masu-support-style' );
		wp_enqueue_script( 'masu-support-app' );

		// Parse shortcode attributes (if any, e.g. [masu_support_widget lang="fa"])
		$attributes = shortcode_atts( array(
			'lang' => 'fa',
		), $atts );

		// Load the front-end template securely
		ob_start();
		include MASU_SUPPORT_PATH . 'templates/widget-template.php';
		return ob_get_clean();
	}

	/**
	 * Inject floating bubble trigger and full screen modal at the footer.
	 */
	public function inject_floating_bubble_and_modal() {
		$settings = get_option( 'masu_support_settings' );
		$enable_bubble = isset( $settings['enable_bubble'] ) ? $settings['enable_bubble'] : '1';
		
		if ( '1' !== $enable_bubble ) {
			return;
		}

		// Enqueue scripts and styles so they load on all pages of the site for the bubble
		wp_enqueue_style( 'masu-support-style' );
		wp_enqueue_script( 'masu-support-app' );

		$bubble_text = isset( $settings['bubble_text'] ) && ! empty( $settings['bubble_text'] ) 
			? esc_html( $settings['bubble_text'] ) 
			: 'کمک فوری و مشاوره محرمانه (شبکه ماسو)';

		$accent_color = isset( $settings['accent_color'] ) ? esc_attr( $settings['accent_color'] ) : '#4c6b5b';
		?>
		<!-- Masu Floating Bubble Trigger -->
		<button id="masu-bubble-trigger" class="masu-floating-bubble cursor-pointer" type="button" style="--masu-accent: <?php echo $accent_color; ?>;">
			<span class="masu-bubble-icon">🛡️</span>
			<span class="masu-bubble-text"><?php echo $bubble_text; ?></span>
		</button>

		<!-- Masu Fullscreen Portal Modal -->
		<div id="masu-portal-modal" class="masu-portal-overlay" style="display: none; --masu-accent: <?php echo $accent_color; ?>;">
			<div class="masu-portal-modal-container">
				<button id="masu-portal-close-btn" class="masu-portal-close cursor-pointer" type="button">✕</button>
				<div class="masu-portal-modal-content">
					<?php include MASU_SUPPORT_PATH . 'templates/widget-template.php'; ?>
				</div>
			</div>
		</div>
		<?php
	}
}
