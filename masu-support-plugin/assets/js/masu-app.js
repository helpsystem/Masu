/**
 * Client-side script for Masu Support Network Frontend Widget.
 * Leverages native Web APIs (Web Audio, LocalStorage, Base64) for client safety.
 */

jQuery(document).ready(function($) {
	// Read localized variables passed from PHP options
	const config = window.masuSettings || {
		ajaxUrl: '/wp-admin/admin-ajax.php',
		nonce: '',
		accentColor: '#4c6b5b',
		panicPhone: '123',
		decoyTitle: 'آموزش پخت نان ماسو',
		decoyUrl: 'https://google.com',
		escapeHotkey: 'Escape',
		enableAnonymous: '1',
		enableFakeCall: '1',
		enableSafeBox: '1',
		enableDiary: '1'
	};

	let isDashboardActive = false;
	let chatMessages = [];
	let audioCtx = null;
	let ringOscillator = null;
	let ringGain = null;

	// ============================================
	// 🚨 EMERGENCY ESCAPE ACTION
	// ============================================
	function triggerPanicEscape() {
		// Clear local memory states immediately
		chatMessages = [];
		isDashboardActive = false;
		
		// Stop fake call ringtone if active
		stopFakeRingtone();

		// Hide the emergency floating button to preserve camouflage
		$('#masu-emergency-esc-btn').hide();

		// Hide portal modal if open
		$('#masu-portal-modal').fadeOut(100);
		$('body').css('overflow', '');

		// Smooth, lightning-fast transition to Cooking blog or external recipe URL
		if (config.decoyUrl) {
			window.location.href = config.decoyUrl;
		} else {
			// Fallback: hide panel, restore decoy recipe, scroll to top
			$('#masu-secure-screen').hide();
			$('#masu-decoy-screen').show();
			$(window).scrollTop(0);
		}
	}

	// Hotkey listener (Default: Escape)
	$(document).keydown(function(e) {
		if (e.key === config.escapeHotkey) {
			triggerPanicEscape();
		}
	});

	// Escape button click
	$('#masu-emergency-esc-btn').on('click', function(e) {
		e.preventDefault();
		triggerPanicEscape();
	});

	// Lock back button inside dashboard
	$('#masu-lock-back-btn').on('click', function(e) {
		e.preventDefault();
		// Quick lock back to decoy recipe
		$('#masu-secure-screen').hide();
		$('#masu-emergency-esc-btn').hide(); // Hide the emergency floating button
		$('#masu-decoy-screen').show();
		isDashboardActive = false;
		stopFakeRingtone();
	});

	// ============================================
	// 🛡️ FLOATING BUBBLE & PORTAL MODAL HANDLERS
	// ============================================
	$('#masu-bubble-trigger').on('click', function(e) {
		e.preventDefault();
		$('#masu-portal-modal').fadeIn(200);
		$('body').css('overflow', 'hidden'); // Prevent background scroll
	});

	$('#masu-portal-close-btn').on('click', function(e) {
		e.preventDefault();
		$('#masu-portal-modal').fadeOut(150);
		$('body').css('overflow', ''); // Restore scroll
		stopFakeRingtone();
	});

	// ============================================
	// 🔑 SECURE ACCESS & PIN MODAL
	// ============================================
	$('#masu-secret-trigger').on('click', function(e) {
		e.preventDefault();
		// Open PIN Modal
		$('#masu-pin-modal').fadeIn(150);
		$('#masu-pin-code').focus();
	});

	$('#masu-pin-close').on('click', function(e) {
		$('#masu-pin-modal').fadeOut(100);
	});

	$('#masu-pin-submit').on('click', function(e) {
		verifyAccessPin();
	});

	$('#masu-pin-code').on('keypress', function(e) {
		if (e.which === 13) {
			verifyAccessPin();
		}
	});

	function verifyAccessPin() {
		const pin = $('#masu-pin-code').val();
		const targetPin = (typeof masuSettings !== 'undefined' && masuSettings.secretPin) ? masuSettings.secretPin : '1234';
		if (pin === targetPin) { // Dynamic pin code customized from WP Settings
			// Haptic feedback if supported on mobile
			if (window.navigator && window.navigator.vibrate) {
				window.navigator.vibrate([100]);
			}
			
			// Close modal, reveal support suite and show the floating emergency ESC button
			$('#masu-pin-modal').fadeOut(100);
			$('#masu-decoy-screen').hide();
			$('#masu-secure-screen').fadeIn(200);
			$('#masu-emergency-esc-btn').fadeIn(200);
			$('#masu-pin-code').val('');
			
			isDashboardActive = true;
			loadDiaryEntries();
			loadVaultItems();
			fetchTelegramFeed();
		} else {
			if (window.navigator && window.navigator.vibrate) {
				window.navigator.vibrate([50, 50, 50]);
			}
			alert('کد امنیتی صحیح نیست.');
			$('#masu-pin-code').val('').focus();
		}
	}

	// ============================================
	// 💬 TABS NAVIGATION
	// ============================================
	$('.masu-tab-link').on('click', function(e) {
		e.preventDefault();
		const targetTab = $(this).data('tab');
		
		$('.masu-tab-link').removeClass('active');
		$(this).addClass('active');
		
		$('.masu-tab-content').removeClass('active');
		$('#' + targetTab).addClass('active');
	});

	// ============================================
	// 💬 CONFIDENTIAL GEMINI AI CHAT
	// ============================================
	$('#masu-chat-form').on('submit', function(e) {
		e.preventDefault();
		const text = $('#masu-chat-input').val().trim();
		if (!text) return;

		// 1. Render User Message
		renderChatMessage('user', text);
		$('#masu-chat-input').val('');

		// Cache in message history
		chatMessages.push({ role: 'user', content: text });

		// Show dynamic typing indicator
		const typingId = 'typing-' + Date.now();
		renderChatMessage('assistant typing', 'در حال پردازش پاسخ مشاور...', typingId);

		// 2. AJAX call to secure server proxy
		$.ajax({
			url: config.ajaxUrl,
			type: 'POST',
			dataType: 'json',
			data: {
				action: 'masu_ai_chat',
				nonce: config.nonce,
				messages: JSON.stringify(chatMessages)
			},
			success: function(response) {
				$('#' + typingId).remove();
				if (response.success && response.data) {
					const reply = response.data.content;
					renderChatMessage('assistant', reply);
					chatMessages.push({ role: 'assistant', content: reply });
				} else {
					const errorMsg = response.data ? response.data.message : 'پاسخی از سرور دریافت نشد.';
					renderChatMessage('assistant error', '⚠️ خطا: ' + errorMsg);
				}
			},
			error: function(xhr, status, error) {
				$('#' + typingId).remove();
				renderChatMessage('assistant error', '⚠️ ارتباط با سرور مشاوره هوش مصنوعی برقرار نشد. لطفا بعدا تلاش کنید.');
			}
		});
	});

	function renderChatMessage(sender, text, id = '') {
		const bubble = $('<div class="masu-chat-msg ' + sender + '"></div>');
		if (id) {
			bubble.attr('id', id);
		}
		bubble.text(text);
		$('#masu-chat-box').append(bubble);
		
		// Scroll chat container to bottom
		$('#masu-chat-box').scrollTop($('#masu-chat-box')[0].scrollHeight);
	}

	// ============================================
	// 📢 TELEGRAM CHANNELS AGENT & SLIDERS
	// ============================================
	$('#masu-refresh-feed').on('click', function(e) {
		e.preventDefault();
		fetchTelegramFeed(true);
	});

	function fetchTelegramFeed(forceRefresh = false) {
		const feedContainer = $('#masu-telegram-feed');
		feedContainer.html('<div class="masu-loading-spinner">در حال واکشی آموزش‌های جدید...</div>');

		$.ajax({
			url: config.ajaxUrl,
			type: 'POST',
			dataType: 'json',
			data: {
				action: 'masu_get_telegram_feed',
				nonce: config.nonce
			},
			success: function(response) {
				if (response.success && response.data && response.data.length > 0) {
					feedContainer.empty();
					
					// Max 4-5 posts
					const postsToShow = response.data.slice(0, 5);
					
					postsToShow.forEach(function(post) {
						const hasMultiplePhotos = post.photos && post.photos.length > 1;
						let mediaHtml = '';

						if (hasMultiplePhotos) {
							// Multi-photo slider markup
							let slidesHtml = '';
							post.photos.forEach(function(url, idx) {
								slidesHtml += `<img src="${url}" class="masu-post-img slide-item ${idx === 0 ? 'active' : ''}" style="display: ${idx === 0 ? 'block' : 'none'};" data-idx="${idx}" />`;
							});

							let dotsHtml = '';
							post.photos.forEach(function(_, idx) {
								dotsHtml += `<span class="slider-dot ${idx === 0 ? 'active' : ''}" data-idx="${idx}" style="display:inline-block; width:6px; height:6px; background:${idx === 0 ? '#4c6b5b' : '#ccc'}; border-radius:50%; margin:0 3px; cursor:pointer;"></span>`;
							});

							mediaHtml = `
								<div class="masu-post-slider" style="position:relative; aspect-ratio:16/10; border-radius:12px; overflow:hidden;">
									<div class="slides-wrapper" style="width:100%; height:100%;">
										${slidesHtml}
									</div>
									<button class="slider-nav prev" style="position:absolute; left:10px; top:50%; transform:translateY(-50%); background:rgba(255,255,255,0.8); border:none; border-radius:50%; width:24px; height:24px; font-weight:bold; cursor:pointer;">&lt;</button>
									<button class="slider-nav next" style="position:absolute; right:10px; top:50%; transform:translateY(-50%); background:rgba(255,255,255,0.8); border:none; border-radius:50%; width:24px; height:24px; font-weight:bold; cursor:pointer;">&gt;</button>
									<div class="slider-dots" style="position:absolute; bottom:10px; left:50%; transform:translateX(-50%); background:rgba(0,0,0,0.3); padding:4px 8px; border-radius:12px; display:flex;">
										${dotsHtml}
									</div>
								</div>
							`;
						} else if (post.photoUrl) {
							// Single Photo
							mediaHtml = `
								<div class="masu-post-slider">
									<img src="${post.photoUrl}" class="masu-post-img" referrerpolicy="no-referrer" />
								</div>
							`;
						}

						const postCard = $(`
							<div class="masu-feed-post">
								<div class="masu-post-date">${post.date} • @MasuNetworks</div>
								<p class="masu-post-text">${post.text}</p>
								${mediaHtml}
							</div>
						`);

						// Initialize slider controls if multiple photos exist
						if (hasMultiplePhotos) {
							let curIdx = 0;
							const total = post.photos.length;
							const slides = postCard.find('.slide-item');
							const dots = postCard.find('.slider-dot');

							function showSlide(index) {
								slides.hide().removeClass('active');
								dots.css('background', '#ccc').removeClass('active');
								
								$(slides[index]).show().addClass('active');
								$(dots[index]).css('background', '#4c6b5b').addClass('active');
							}

							postCard.find('.slider-nav.prev').on('click', function(e) {
								e.preventDefault();
								curIdx = (curIdx - 1 + total) % total;
								showSlide(curIdx);
							});

							postCard.find('.slider-nav.next').on('click', function(e) {
								e.preventDefault();
								curIdx = (curIdx + 1) % total;
								showSlide(curIdx);
							});

							dots.on('click', function(e) {
								e.preventDefault();
								curIdx = parseInt($(this).data('idx'));
								showSlide(curIdx);
							});
						}

						feedContainer.append(postCard);
					});
				} else {
					feedContainer.html('<div class="masu-chat-alert">آموزش یا منبعی برای نمایش یافت نشد.</div>');
				}
			},
			error: function() {
				feedContainer.html('<div class="masu-chat-alert">خطا در دریافت اطلاعات خوراک از سرور تلگرام.</div>');
			}
		});
	}

	// ============================================
	// 📝 LOCAL INCIDENT LOGGING DIARY (LocalStorage disguised)
	// ============================================
	const DIARY_KEY = 'masu_recipe_ingredients'; // Disguised key name

	$('#masu-diary-form').on('submit', function(e) {
		e.preventDefault();
		const type = $('#masu-diary-type').val();
		const text = $('#masu-diary-text').val().trim();
		if (!text) return;

		const entry = {
			id: Date.now(),
			type: type,
			text: text,
			date: new Date().toLocaleDateString('fa-IR', { hour: '2-digit', minute: '2-digit' })
		};

		const existing = getStoredDiary();
		existing.push(entry);
		saveStoredDiary(existing);

		$('#masu-diary-text').val('');
		loadDiaryEntries();
	});

	function getStoredDiary() {
		try {
			const raw = localStorage.getItem(DIARY_KEY);
			return raw ? JSON.parse(raw) : [];
		} catch (e) {
			return [];
		}
	}

	function saveStoredDiary(data) {
		localStorage.setItem(DIARY_KEY, JSON.stringify(data));
	}

	function loadDiaryEntries() {
		const list = $('#masu-diary-list');
		list.empty();
		const entries = getStoredDiary();

		if (entries.length === 0) {
			list.html('<p style="font-size:11px; color:#777;">هیچ واقعه‌ای ثبت نشده است.</p>');
			return;
		}

		entries.reverse().forEach(function(entry) {
			const typeLabels = {
				verbal: '🗣️ کلامی و توهین',
				physical: '🥊 فیزیکی و ضرب‌وجرح',
				financial: '💵 مالی و توقیف دارایی',
				threat: '🔪 تهدید و مزاحمت',
				other: '📌 سایر موارد'
			};

			const item = $(`
				<div class="masu-diary-item" style="position:relative;">
					<strong style="font-size:12px; color:#dc2626;">${typeLabels[entry.type] || entry.type}</strong>
					<span style="font-size:10px; color:#999; display:block; margin:4px 0;">زمان ثبت: ${entry.date}</span>
					<p style="font-size:11.5px; line-height:1.6; margin:0; color:#444;">${entry.text}</p>
					<button class="delete-log" data-id="${entry.id}" style="position:absolute; top:8px; left:8px; background:none; border:none; color:#dc2626; cursor:pointer; font-size:11px;">🗑️ حذف</button>
				</div>
			`);

			item.find('.delete-log').on('click', function(e) {
				e.preventDefault();
				if (confirm('آیا از حذف این واقعه اطمینان دارید؟')) {
					deleteDiaryEntry(entry.id);
				}
			});

			list.append(item);
		});
	}

	function deleteDiaryEntry(id) {
		let entries = getStoredDiary();
		entries = entries.filter(e => e.id !== id);
		saveStoredDiary(entries);
		loadDiaryEntries();
	}

	// ============================================
	// 📁 BASE64 SECURE PHOTO EVIDENCE VAULT (LocalStorage disguised)
	// ============================================
	const VAULT_KEY = 'masu_flour_baking_batches'; // Disguised key name

	$('#masu-file-picker').on('change', function(e) {
		const file = e.target.files[0];
		if (!file) return;

		const reader = new FileReader();
		reader.onload = function(evt) {
			const base64String = evt.target.result;
			const item = {
				id: Date.now(),
				name: file.name,
				data: base64String
			};

			const existing = getStoredVault();
			existing.push(item);
			saveStoredVault(existing);

			loadVaultItems();
		};
		reader.readAsDataURL(file);
	});

	function getStoredVault() {
		try {
			const raw = localStorage.getItem(VAULT_KEY);
			return raw ? JSON.parse(raw) : [];
		} catch (e) {
			return [];
		}
	}

	function saveStoredVault(data) {
		localStorage.setItem(VAULT_KEY, JSON.stringify(data));
	}

	function loadVaultItems() {
		const grid = $('#masu-vault-grid');
		grid.empty();
		const items = getStoredVault();

		if (items.length === 0) {
			grid.html('<p style="font-size:11px; color:#777; grid-column:span 3;">هیچ مدرک تصویری آرشیو نشده است.</p>');
			return;
		}

		items.forEach(function(item) {
			const element = $(`
				<div class="masu-vault-item">
					<img src="${item.data}" class="masu-vault-img" />
					<button class="masu-vault-delete" data-id="${item.id}">✕</button>
				</div>
			`);

			element.find('.masu-vault-delete').on('click', function(e) {
				e.preventDefault();
				if (confirm('آیا مطمئن هستید که می‌خواهید این مدرک تصویری را برای همیشه حذف کنید؟')) {
					deleteVaultItem(item.id);
				}
			});

			grid.append(element);
		});
	}

	function deleteVaultItem(id) {
		let items = getStoredVault();
		items = items.filter(i => i.id !== id);
		saveStoredVault(items);
		loadVaultItems();
	}

	// ============================================
	// 📞 FAKE INCOMING PHONE CALL SIMULATOR (Web Audio API Synthesized)
	// ============================================
	$('#masu-btn-fake-call').on('click', function(e) {
		e.preventDefault();
		triggerFakeCall();
	});

	$('#masu-call-decline').on('click', function(e) {
		e.preventDefault();
		stopFakeRingtone();
		$('#masu-fake-call-overlay').fadeOut(200);
	});

	$('#masu-call-accept').on('click', function(e) {
		e.preventDefault();
		stopFakeRingtone();
		$('#masu-fake-call-overlay').fadeOut(200);
		// Simulate successful evasion
		triggerPanicEscape();
	});

	function triggerFakeCall() {
		$('#masu-fake-call-overlay').fadeIn(200);
		playFakeRingtone();
	}

	function playFakeRingtone() {
		try {
			if (!audioCtx) {
				audioCtx = new (window.AudioContext || window.webkitAudioContext)();
			}

			if (audioCtx.state === 'suspended') {
				audioCtx.resume();
			}

			// Generate phone ringing sound using standard periodic oscillators
			ringOscillator = audioCtx.createOscillator();
			ringGain = audioCtx.createGain();

			ringOscillator.type = 'sine';
			ringOscillator.frequency.setValueAtTime(440, audioCtx.currentTime); // Standard 440hz Tone

			// Emulate cellular phone ring cycle (pulse ring modulated sound)
			ringGain.gain.setValueAtTime(0, audioCtx.currentTime);
			
			// Pulse schedule logic
			let time = audioCtx.currentTime;
			for (let i = 0; i < 30; i++) {
				ringGain.gain.setValueAtTime(0.3, time);
				ringGain.gain.setValueAtTime(0.3, time + 0.8);
				ringGain.gain.setValueAtTime(0, time + 1.2);
				time += 3.0; // ring cycle every 3 seconds
			}

			ringOscillator.connect(ringGain);
			ringGain.connect(audioCtx.destination);
			ringOscillator.start();
		} catch (err) {
			console.error('Web Audio API not supported or user gesture required:', err);
		}
	}

	function stopFakeRingtone() {
		try {
			if (ringOscillator) {
				ringOscillator.stop();
				ringOscillator.disconnect();
				ringOscillator = null;
			}
			if (ringGain) {
				ringGain.disconnect();
				ringGain = null;
			}
		} catch (e) {
			// silent catch
		}
	}
});
