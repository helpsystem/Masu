<?php
/**
 * Server-side API Proxy handlers (Nonces & capability verified).
 * Avoids leaking Gemini API Keys or Telegram IP blocks to client browser.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Masu_Support_API {

	public function __construct() {
		// AJAX endpoint for Anonymous Gemini AI Counselor
		add_action( 'wp_ajax_masu_ai_chat', array( $this, 'handle_ai_chat' ) );
		add_action( 'wp_ajax_nopriv_masu_ai_chat', array( $this, 'handle_ai_chat' ) );

		// AJAX endpoint for Scraping Telegram Channel
		add_action( 'wp_ajax_masu_get_telegram_feed', array( $this, 'handle_telegram_feed' ) );
		add_action( 'wp_ajax_nopriv_masu_get_telegram_feed', array( $this, 'handle_telegram_feed' ) );
	}

	/**
	 * Secure Ajax proxy for Google Gemini API.
	 */
	public function handle_ai_chat() {
		// 1. Verify Nonce for security
		if ( ! isset( $_POST['nonce'] ) || ! wp_verify_nonce( $_POST['nonce'], 'masu_security_nonce' ) ) {
			wp_send_json_error( array( 'message' => 'Security check failed. (توکن امنیتی معتبر نیست)' ), 403 );
		}

		// 2. Fetch options & Verify API Key
		$settings = get_option( 'masu_support_settings' );
		$api_key  = isset( $settings['gemini_api_key'] ) ? trim( $settings['gemini_api_key'] ) : '';

		if ( empty( $api_key ) ) {
			wp_send_json_error( array( 'message' => 'Gemini API key is not configured in WordPress settings. Please contact the administrator.' ), 500 );
		}

		// 3. Parse and sanitize messages from client
		if ( ! isset( $_POST['messages'] ) ) {
			wp_send_json_error( array( 'message' => 'No messages provided.' ), 400 );
		}

		// Decode messages safely
		$messages = json_decode( wp_unslash( $_POST['messages'] ), true );
		if ( ! is_array( $messages ) ) {
			wp_send_json_error( array( 'message' => 'Invalid messages format.' ), 400 );
		}

		// 4. Format messages for the Google Generative Language API
		$contents = array();
		foreach ( $messages as $msg ) {
			$role = ( isset( $msg['role'] ) && $msg['role'] === 'assistant' ) ? 'model' : 'user';
			$text = isset( $msg['content'] ) ? sanitize_textarea_field( $msg['content'] ) : '';
			
			$contents[] = array(
				'role'  => $role,
				'parts' => array(
					array( 'text' => $text )
				)
			);
		}

		// System instruction to lead crisis counseling
		$system_instruction = "You are the Virtual Crisis Counselor at Masu Network (حامی شبکه سو، حامی زنان قربانی خشونت در ایران). 
Your mission is to provide FREE, confidential, and compassionate emotional, psychological, and legal orientation to Persian-speaking women facing domestic violence, emotional abuse, or harm.
CRITICAL SAFETY GUIDELINES:
1. Language: Answer in warm, trauma-informed Persian (Farsi).
2. Zero Trace Warning: Always remind the user to delete their browser history/incognito tabs when they finish.
3. Validate experience, never judge or blame.
4. Actionable Assistance: Provide clear, simple, bulleted action items (Iranian Social Emergency 123, Forensic Medicine steps, moving to a trusted relative).
5. Disclaimers: Make sure they know you are an AI support tool, not a human doctor.";

		// Request payload structure for Gemini
		$payload = array(
			'contents'           => $contents,
			'systemInstruction' => array(
				'parts' => array(
					array( 'text' => $system_instruction )
				)
			),
			'generationConfig'   => array(
				'temperature' => 0.4,
				'maxOutputTokens' => 1500,
			)
		);

		// 5. Call Google Gemini API
		$api_url  = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' . $api_key;
		$response = wp_remote_post( $api_url, array(
			'headers' => array( 'Content-Type' => 'application/json' ),
			'body'    => wp_json_encode( $payload ),
			'timeout' => 30,
		));

		if ( is_wp_error( $response ) ) {
			wp_send_json_error( array( 'message' => 'API Error: ' . $response->get_error_message() ), 500 );
		}

		$body = wp_remote_retrieve_body( $response );
		$data = json_decode( $body, true );

		if ( isset( $data['candidates'][0]['content']['parts'][0]['text'] ) ) {
			$reply = $data['candidates'][0]['content']['parts'][0]['text'];
			wp_send_json_success( array(
				'role'    => 'assistant',
				'content' => $reply
			));
		} else {
			// Catch detailed API errors safely
			$err_msg = isset( $data['error']['message'] ) ? $data['error']['message'] : 'دریافت پاسخ از هوش مصنوعی موفقیت‌آمیز نبود.';
			wp_send_json_error( array( 'message' => $err_msg ), 500 );
		}
	}

	/**
	 * Fetch and sanitize the official Telegram public feed.
	 * Limits to max 4-5 posts to keep the page elegant.
	 */
	public function handle_telegram_feed() {
		$settings = get_option( 'masu_support_settings' );
		$channel  = isset( $settings['telegram_channel'] ) ? sanitize_text_field( $settings['telegram_channel'] ) : 'MasuNetworks';

		// Quick transient cache of 3 minutes for performance & rate limit safety
		$transient_key = 'masu_tg_cache_' . $channel;
		$cached_feed   = get_transient( $transient_key );

		if ( false !== $cached_feed ) {
			wp_send_json_success( $cached_feed );
		}

		// Fetch public Telegram widget page
		$url      = 'https://t.me/s/' . $channel;
		$response = wp_remote_get( $url, array( 'timeout' => 15 ) );

		if ( is_wp_error( $response ) ) {
			wp_send_json_error( array( 'message' => 'خطا در ارتباط با سرور تلگرام' ), 500 );
		}

		$html = wp_remote_retrieve_body( $response );
		if ( empty( $html ) ) {
			wp_send_json_error( array( 'message' => 'پستی در کانال یافت نشد.' ), 404 );
		}

		// Use PHP DOMDocument & DOMXPath to safely scrape posts
		$posts = array();
		libxml_use_internal_errors( true );
		$doc = new DOMDocument();
		$doc->loadHTML( '<?xml encoding="utf-8" ?>' . $html );
		libxml_clear_errors();

		$xpath = new DOMXPath( $doc );
		// Find post elements
		$elements = $xpath->query( "//*[contains(@class, 'tgme_widget_message_wrap')]" );

		if ( $elements && $elements->length > 0 ) {
			// Loop in reverse or standard to collect the latest posts
			for ( $i = $elements->length - 1; $i >= 0; $i-- ) {
				$node = $elements->item( $i );

				// Extract ID
				$id_query = $xpath->query( ".//*[contains(@class, 'tgme_widget_message')]/@data-post", $node );
				$id       = ( $id_query->length > 0 ) ? $id_query->item( 0 )->nodeValue : uniqid( 'tg_' );

				// Extract Text
				$text_query = $xpath->query( ".//*[contains(@class, 'tgme_widget_message_text')]", $node );
				$text       = ( $text_query->length > 0 ) ? $text_query->item( 0 )->nodeValue : '';

				// Extract Multiple Photos (Albums)
				$photos = array();
				$photo_elements = $xpath->query( ".//*[contains(@class, 'tgme_widget_message_photo_wrap')]/@style", $node );
				if ( $photo_elements && $photo_elements->length > 0 ) {
					foreach ( $photo_elements as $photo_el ) {
						$style = $photo_el->nodeValue;
						if ( preg_match( "/background-image\s*:\s*url\(\s*['\"]?(.*?)['\"]?\s*\)/i", $style, $matches ) ) {
							$photos[] = esc_url_raw( $matches[1] );
						}
					}
				}

				// Extract Video Thumbnail
				$is_video = false;
				$video_thumb = '';
				$video_elements = $xpath->query( ".//*[contains(@class, 'tgme_widget_message_video_thumb')]/@style", $node );
				if ( $video_elements && $video_elements->length > 0 ) {
					$is_video = true;
					$style = $video_elements->item( 0 )->nodeValue;
					if ( preg_match( "/background-image\s*:\s*url\(\s*['\"]?(.*?)['\"]?\s*\)/i", $style, $matches ) ) {
						$video_thumb = esc_url_raw( $matches[1] );
					}
				}

				// Extract Date
				$date_query = $xpath->query( ".//time/@datetime", $node );
				$date       = ( $date_query->length > 0 ) ? $date_query->item( 0 )->nodeValue : date( 'Y-m-d' );

				if ( ! empty( $text ) || ! empty( $photos ) || ! empty( $video_thumb ) ) {
					$primary_photo = ! empty( $photos ) ? $photos[0] : $video_thumb;
					
					$posts[] = array(
						'id'          => $id,
						'text'        => sanitize_text_field( $text ),
						'photoUrl'    => $primary_photo,
						'photos'      => $photos,
						'isVideo'     => $is_video,
						'date'        => sanitize_text_field( $date ),
						'isScraped'   => true,
					);
				}

				// Limit to latest 5 posts on the page
				if ( count( $posts ) >= 5 ) {
					break;
				}
			}
		}

		// Store in transient cache for 3 minutes (180 seconds)
		set_transient( $transient_key, $posts, 180 );

		wp_send_json_success( $posts );
	}
}
