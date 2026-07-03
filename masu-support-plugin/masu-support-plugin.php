<?php
/**
 * Plugin Name: Masu Support Network - Confidential Survivor Toolkit
 * Plugin URI:  https://github.com/helpsystem68/masu-support-plugin
 * Description: یک افزونه امنیتی و حمایتی پیشرفته، ویژه ارائه مشاوره ناشناس مجهز به هوش مصنوعی، صندوقچه تصاویر Base64، شبیه‌ساز تماس اضطراری و دکمه گریز سریع (ESC) برای وب‌سایت‌های خیریه و حامی زنان خشونت‌دیده.
 * Version:     3.0.0
 * Author:      Masu Network Developer Team
 * Author URI:  https://helpsystem68.com
 * License:     GPLv2 or later
 * Text Domain: masu-support
 * Domain Path: /languages
 */

// Prevent direct access to the file
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Define Plugin Constants
define( 'MASU_SUPPORT_VERSION', '3.0.0' );
define( 'MASU_SUPPORT_PATH', plugin_dir_path( __FILE__ ) );
define( 'MASU_SUPPORT_URL', plugin_dir_url( __FILE__ ) );
define( 'MASU_SUPPORT_BASENAME', plugin_basename( __FILE__ ) );

// Load the main bootstrap class
require_once MASU_SUPPORT_PATH . 'includes/class-masu-support-core.php';

/**
 * Begins execution of the plugin.
 */
function run_masu_support_plugin() {
	$plugin = new Masu_Support_Core();
	$plugin->run();
}

// Hook to run the plugin on plugins_loaded
add_action( 'plugins_loaded', 'run_masu_support_plugin' );

// Activation Hook (DB setup, default settings)
register_activation_hook( __FILE__, 'activate_masu_support_plugin' );
function activate_masu_support_plugin() {
	require_once MASU_SUPPORT_PATH . 'includes/class-masu-support-core.php';
	Masu_Support_Core::activate();
}

// Deactivation Hook
register_deactivation_hook( __FILE__, 'deactivate_masu_support_plugin' );
function deactivate_masu_support_plugin() {
	require_once MASU_SUPPORT_PATH . 'includes/class-masu-support-core.php';
	Masu_Support_Core::deactivate();
}
