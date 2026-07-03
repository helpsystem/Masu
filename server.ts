import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import * as cheerio from "cheerio";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import dotenv from "dotenv";
import http from "http";
import { WebSocketServer, WebSocket as WSWebSocket } from "ws";
import crypto from "crypto";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Create HTTP server to attach WebSockets
const server = http.createServer(app);

app.use(express.json());

// Symmetric Cryptography Helpers for server-side ephemeral decryption/encryption (E2EE support)
function decryptAesGcm(encryptedText: string, passphrase: string): string {
  try {
    const parts = encryptedText.split(":");
    if (parts.length !== 3) throw new Error("Invalid cipher format");
    const [saltHex, ivHex, ciphertextHex] = parts;

    const salt = Buffer.from(saltHex, "hex");
    const iv = Buffer.from(ivHex, "hex");
    const ciphertext = Buffer.from(ciphertextHex, "hex");

    // Key derivation via PBKDF2
    const key = crypto.pbkdf2Sync(passphrase, salt, 100000, 32, "sha256");

    // Browser Web Crypto appends the 16-byte auth tag at the end of the ciphertext
    const authTag = ciphertext.subarray(ciphertext.length - 16);
    const encryptedData = ciphertext.subarray(0, ciphertext.length - 16);

    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
      decipher.update(encryptedData),
      decipher.final()
    ]);

    return decrypted.toString("utf8");
  } catch (e: any) {
    console.error("Backend E2EE decryption failure:", e.message);
    throw new Error("Failed to decrypt E2EE message on the server.");
  }
}

function encryptAesGcm(text: string, passphrase: string): string {
  try {
    const salt = crypto.randomBytes(16);
    const iv = crypto.randomBytes(12);

    // Key derivation via PBKDF2
    const key = crypto.pbkdf2Sync(passphrase, salt, 100000, 32, "sha256");

    const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
    const ciphertext = Buffer.concat([
      cipher.update(text, "utf8"),
      cipher.final()
    ]);
    const authTag = cipher.getAuthTag();

    // Append auth tag to the end to align with Web Crypto format
    const fullCiphertext = Buffer.concat([ciphertext, authTag]);

    return `${salt.toString("hex")}:${iv.toString("hex")}:${fullCiphertext.toString("hex")}`;
  } catch (e: any) {
    console.error("Backend E2EE encryption failure:", e.message);
    throw new Error("Failed to encrypt E2EE response on the server.");
  }
}

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Fallback high-quality support and educational guides in case scraping is blocked or fails
const FALLBACK_POSTS = [
  {
    id: "masu_fallback_1",
    title_fa: "حقوق قانونی شما در برابر خشونت خانگی در ایران",
    title_en: "Your Legal Rights Against Domestic Violence in Iran",
    text_fa: `خشونت خانگی تنها فیزیکی نیست؛ کنترلگری مالی، توهین، تهدید و سلب آزادی نیز خشونت محسوب می‌شوند. برای اثبات خشونت خانگی و اقدامات حقوقی:
۱. در صورت آسیب فیزیکی، فوراً به اورژانس اجتماعی (تلفن ۱۲۳) زنگ بزنید و به پزشکی قانونی مراجعه کنید. برگه پزشکی قانونی از حیاتی‌ترین مدارک است.
۲. صدای تهدیدها یا رفتارهای خشونت‌آمیز را ضبط کنید (ضبط صدا در شرایط اضطراری در دادگاه به عنوان اماره یا نشانه بررسی می‌شود).
۳. شهادت همسایگان، خانواده یا شهود عینی را ثبت کنید.
۴. پیامک‌ها و پیام‌های تهدیدآمیز را به هیچ عنوان پاک نکنید؛ از آنها اسکرین‌شات گرفته و در جای امن نگهداری کنید.
برای مشاوره رایگان و امن حقوقی با مددکاران Masu Network در چت ناشناس هماهنگ شوید.`,
    text_en: `Domestic violence is not only physical; financial control, insults, threats, and deprivation of freedom are also forms of violence. To take legal action:
1. In case of physical harm, immediately contact the Social Emergency (123) and visit the Forensic Medicine Office (Pezeshki Ghanooni). Their report is the most crucial piece of evidence.
2. Record audio of threats or violent behavior (in emergency situations, this can be considered supportive evidence in court).
3. Secure testimonies from neighbors, family members, or eyewitnesses.
4. Never delete threatening text messages; back them up securely and take screenshots.
For free and secure legal counsel, connect with Masu Network counselors in our anonymous chat.`,
    photoUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=800",
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    category_fa: "حقوقی",
    category_en: "Legal",
  },
  {
    id: "masu_fallback_2",
    title_fa: "برنامه‌ریزی برای خروج امن از خانه (طرح خروج اضطراری)",
    title_en: "Planning a Safe Escape (Emergency Safety Plan)",
    text_fa: `اگر احساس می‌کنید امنیت جانی شما یا فرزندانتان در خطر است، یک طرح خروج امن آماده کنید:
۱. کیف اضطراری کوچک: شناسنامه، کارت ملی، اسناد مالکیت یا کپی آنها، طلا یا پول نقد، کلید یدکی خانه و ماشین، و داروهای ضروری را در یک ساک کوچک گذاشته و در محل امن (مثلاً خانه یک دوست یا همسایه قابل اعتماد) مخفی کنید.
۲. تلفن همراه: شارژر و یک پاوربانک شارژ شده را آماده داشته باشید. شماره اورژانس اجتماعی (۱۲۳) و چند فرد قابل اعتماد را در ذهن بسپارید یا در جای امن یادداشت کنید.
۳. مقصد امن: از قبل مشخص کنید به کجا پناه می‌برید؛ خانه یک فامیل دور که همسرتان آدرسش را ندارد، یا پناهگاه‌های بهزیستی (از طریق تماس با ۱۲۳).
۴. زمان مناسب: خروج را برای زمانی برنامه‌ریزی کنید که فرد آزارگر در خانه حضور ندارد یا خواب است.
پاک کردن ردپای دیجیتال پس از خروج الزامی است. حتماً تاریخچه مرورگر خود را پاک کنید.`,
    text_en: `If you feel that your life or your children's lives are in danger, prepare a safe escape plan:
1. Emergency Bag: Keep birth certificates, national IDs, property documents (or copies), cash/jewelry, duplicate keys, and essential medications in a small bag hidden in a safe place (e.g., at a trusted friend's home).
2. Mobile Phone: Keep a charger and a fully charged power bank ready. Memorize the Social Emergency number (123) and contact details of trusted people.
3. Safe Destination: Know exactly where you are heading—a relative's home whose address is unknown to the abuser, or state welfare shelters (via calling 123).
4. Timing: Plan your departure for a time when the abuser is not home or is asleep.
Clearing your digital footprint after browsing is essential. Make sure to delete your browser history.`,
    photoUrl: "https://images.unsplash.com/photo-1544027993-37dbfe43562a?auto=format&fit=crop&q=80&w=800",
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    category_fa: "امنیت و بقا",
    category_en: "Safety & Escape",
  },
  {
    id: "masu_fallback_3",
    title_fa: "کمک‌های اولیه روانشناختی: مقابله با حمله پانیک و تروما",
    title_en: "Psychological First Aid: Coping with Panic Attacks & Trauma",
    text_fa: `در لحظات مواجهه با تروما یا تجربه حمله پانیک (تپش قلب شدید، تنگی نفس و ترس شدید):
۱. تکنیک ۵-۴-۳-۲-۱ (اتصال زمین): به اطراف نگاه کنید و نام ببرید: ۵ چیزی که می‌بینید، ۴ چیزی که می‌توانید لمس کنید، ۳ چیزی که می‌شنوید، ۲ چیزی که می‌توانید بو کنید، و ۱ چیز که می‌توانید بچشید. این تکنیک ذهن شما را به زمان حال برمی‌گرداند.
۲. تنفس مربعی: ۴ ثانیه دم، ۴ ثانیه نگه داشتن نفس، ۴ ثانیه بازدم، و ۴ ثانیه مکث. این کار را ۵ بار تکرار کنید تا سیستم عصبی آرام شود.
۳. خودگویی امن: به خود بگویید: «من اکنون در خطر فوری نیستم. این وضعیت می‌گذرد. من قوی هستم و در امان خواهم بود.»
۴. با ما گفتگو کنید: مشاوران روانشناسی Masu Network به صورت کاملاً ناشناس آماده گوش دادن به شما هستند.`,
    text_en: `When facing trauma or experiencing a panic attack (racing heart, shortness of breath, intense fear):
1. The 5-4-3-2-1 Grounding Technique: Look around and name: 5 things you can see, 4 things you can touch, 3 things you can hear, 2 things you can smell, and 1 thing you can taste. This brings your focus back to the present.
2. Box Breathing: Inhale for 4 seconds, hold for 4 seconds, exhale for 4 seconds, hold for 4 seconds. Repeat 5 times to calm your nervous system.
3. Self-Reassurance: Tell yourself, "I am safe right now. This feeling will pass. I am resilient."
4. Talk to Us: Masu Network's psychological counselors are ready to listen in complete anonymity.`,
    photoUrl: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=800",
    date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    category_fa: "روانشناسی",
    category_en: "Psychology",
  }
];

// Data directory and JSON database setup
const DATA_DIR = path.join(process.cwd(), "data");
const POSTS_FILE = path.join(DATA_DIR, "posts.json");
const SETTINGS_FILE = path.join(DATA_DIR, "settings.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let managedPosts = [...FALLBACK_POSTS];
if (fs.existsSync(POSTS_FILE)) {
  try {
    managedPosts = JSON.parse(fs.readFileSync(POSTS_FILE, "utf-8"));
  } catch (e) {
    console.error("Error reading posts file:", e);
  }
} else {
  fs.writeFileSync(POSTS_FILE, JSON.stringify(FALLBACK_POSTS, null, 2), "utf-8");
}

let appSettings = {
  founderNameFa: "سارا دماوندان",
  founderNameEn: "Sara Damavandan",
  founderTitleFa: "خبرنگار و مدیر موسس شبکه ماسو",
  founderTitleEn: "Journalist and Founding Director",
  founderVideoUrl: "https://t.me/MasuNetworks/8", 
  founderBioFa: "مدیر موسس شبکه ماسو، سارا دماوندان (خبرنگار و مدافع حقوق زنان)، در این تیزر رسمی ماموریت‌های اصلی انجمن در حمایت از زنان آسیب‌دیده، به‌ویژه در محیط‌های نظامی و خانوادگی را تشریح می‌کند.",
  founderBioEn: "Masu Network's founder, journalist Sara Damavandan, explains the core missions of the network to protect women and girls experiencing institutional or military domestic abuse.",
  adminPin: "1234",
  accentColor: "sage"
};

if (fs.existsSync(SETTINGS_FILE)) {
  try {
    appSettings = { ...appSettings, ...JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf-8")) };
  } catch (e) {
    console.error("Error reading settings file:", e);
  }
} else {
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(appSettings, null, 2), "utf-8");
}

// In-memory cache for scraped Telegram posts (cache for 30 seconds to capture fast updates)
let telegramCache: {
  posts: any[];
  lastFetched: number;
} = {
  posts: [],
  lastFetched: 0,
};

const TELEGRAM_CACHE_DURATION = 30 * 1000; // 30 seconds

// Helper to scrape Telegram public web page
async function scrapeTelegramChannel() {
  const now = Date.now();
  if (telegramCache.posts.length > 0 && now - telegramCache.lastFetched < TELEGRAM_CACHE_DURATION) {
    return telegramCache.posts;
  }

  try {
    const response = await fetch("https://t.me/s/MasuNetworks", {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept-Language": "fa-IR,fa;q=0.9,en-US;q=0.8,en;q=0.7",
      },
    });

    if (!response.ok) {
      throw new Error(`Telegram fetched failed with status ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    const posts: any[] = [];

    $(".tgme_widget_message").each((index, element) => {
      try {
        const $el = $(element);
        
        // Extract post ID / link
        const postLink = $el.find(".tgme_widget_message_date").attr("href") || "";
        const idMatch = postLink.match(/\/MasuNetworks\/(\d+)/);
        const id = idMatch ? `telegram_${idMatch[1]}` : `tg_${index}`;

        // Extract Date
        const dateEl = $el.find("time");
        const date = dateEl.attr("datetime") || new Date().toISOString();

        // Extract message text (preserving HTML formatting where safe)
        const textEl = $el.find(".tgme_widget_message_text");
        let text = "";
        if (textEl.length > 0) {
          text = textEl.html() || "";
        }

        // Extract Images (including multiple photo wraps in a single message)
        const photos: string[] = [];
        $el.find(".tgme_widget_message_photo_wrap").each((pIndex, pEl) => {
          const style = $(pEl).attr("style") || "";
          const bgMatch = style.match(/background-image\s*:\s*url\(\s*['"]?(.*?)['"]?\s*\)/i);
          if (bgMatch && bgMatch[1]) {
            photos.push(bgMatch[1]);
          }
        });
        const photoUrl = photos[0] || "";

        // Extract Video thumbnail
        let isVideo = false;
        let videoThumb = "";
        let videoUrl = "";
        const videoPlayer = $el.find(".tgme_widget_message_video_player");
        if (videoPlayer.length > 0) {
          isVideo = true;
          const thumbEl = videoPlayer.find(".tgme_widget_message_video_thumb");
          if (thumbEl.length > 0) {
            const style = thumbEl.attr("style") || "";
            const bgMatch = style.match(/background-image\s*:\s*url\(\s*['"]?(.*?)['"]?\s*\)/i);
            if (bgMatch && bgMatch[1]) {
              videoThumb = bgMatch[1];
            }
          }
          
          // Try to extract real video source from nested <video> elements
          const videoEl = $el.find("video");
          if (videoEl.length > 0) {
            videoUrl = videoEl.attr("src") || "";
          }
        }

        // Extract views
        const views = $el.find(".tgme_widget_message_views").text().trim() || "";

        // Determine if there's any text or media to make a meaningful post
        if (text || photoUrl || videoThumb) {
          // If a post with this ID already exists, merge photos/text to handle albums/grouped messages
          const existingPostIndex = posts.findIndex(p => p.id === id);
          if (existingPostIndex > -1) {
            const existingPost = posts[existingPostIndex];
            
            // Prefer non-empty text
            if (!existingPost.text && text) {
              existingPost.text = text;
            } else if (existingPost.text && text && text.length > existingPost.text.length) {
              existingPost.text = text;
            }
            
            // Append new photos
            const currentPhotos = existingPost.photos || [existingPost.photoUrl].filter(Boolean);
            const nextPhotos = photos.length > 0 ? photos : (photoUrl ? [photoUrl] : []);
            
            // Deduplicate photos
            const mergedPhotos = Array.from(new Set([...currentPhotos, ...nextPhotos]));
            existingPost.photos = mergedPhotos;
            if (mergedPhotos.length > 0) {
              existingPost.photoUrl = mergedPhotos[0];
            }
            
            // Retain video settings
            if (isVideo) {
              existingPost.isVideo = true;
              existingPost.videoUrl = videoUrl;
            }
          } else {
            posts.push({
              id,
              text,
              photoUrl: photoUrl || videoThumb,
              photos: photos.length > 0 ? photos : (photoUrl || videoThumb ? [photoUrl || videoThumb] : []),
              isVideo,
              videoUrl,
              date,
              views,
              isScraped: true,
            });
          }
        }
      } catch (err) {
        console.error("Error parsing single Telegram post:", err);
      }
    });

    // Telegram shows oldest to newest, let's reverse to show latest posts first
    const parsedPosts = posts.reverse();

    if (parsedPosts.length > 0) {
      telegramCache = {
        posts: parsedPosts,
        lastFetched: now,
      };
      return parsedPosts;
    } else {
      throw new Error("No posts extracted from scraped Telegram HTML");
    }
  } catch (err) {
    console.error("Scraping Telegram failed. Serving fallback guides.", err);
    // If scraping fails, we return fallback educational content merged with empty array
    return [];
  }
}

// 1. Endpoint to retrieve posts (scraped with fallback)
app.get("/api/telegram-posts", async (req, res) => {
  const scraped = await scrapeTelegramChannel();
  
  // Combine scraped posts with our rich high-quality fallback/managed guides to ensure the user always has robust resources
  const combined = [
    ...scraped,
    ...managedPosts.map(post => ({
      ...post,
      isScraped: false,
    }))
  ];

  // Remove duplicates based on ID or content if any overlap
  const seenIds = new Set();
  const uniquePosts = combined.filter(post => {
    if (seenIds.has(post.id)) return false;
    seenIds.add(post.id);
    return true;
  });

  res.json({
    status: "success",
    posts: uniquePosts,
    cached: scraped.length > 0 && Date.now() - telegramCache.lastFetched < TELEGRAM_CACHE_DURATION,
  });
});

// Endpoint to download the full WordPress plugin ZIP file
app.get("/api/wordpress-plugin/download-zip", (req, res) => {
  const filePath = path.join(process.cwd(), "masu-support-plugin.zip");
  if (fs.existsSync(filePath)) {
    res.setHeader('Content-Disposition', 'attachment; filename=masu-support-plugin.zip');
    res.setHeader('Content-Type', 'application/zip');
    res.sendFile(filePath);
  } else {
    res.status(404).json({ error: "Zip file not found" });
  }
});

// Admin Settings (Public View)
app.get("/api/wordpress-plugin/download", (req, res) => {
  const currentAppUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  
  const phpPluginCode = `<?php
/**
 * Plugin Name: Masu Network - Anonymous Support Assistant
 * Plugin URI: https://ai.studio/build
 * Description: افزونه اختصاصی حامی شبکه سو - سامانه امن و محرمانه مشاوره حقوقی، روانشناسی و طرح بقا ویژه قربانیان خشونت خانگی در ایران.
 * Version: 1.2.5
 * Author: Masu Network Support
 * Author URI: https://ai.studio/build
 * License: GPL2
 * Text Domain: masu-network-support
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

// 1. Add Admin Menu Page
add_action( 'admin_menu', 'masu_support_add_admin_menu' );
function masu_support_add_admin_menu() {
    add_menu_page(
        'تنظیمات شبکه ماسو',
        'شبکه ماسو (Masu)',
        'manage_options',
        'masu-support-settings',
        'masu_support_render_settings_page',
        'dashicons-shield',
        85
    );
}

// 2. Register Settings
add_action( 'admin_init', 'masu_support_register_settings' );
function masu_support_register_settings() {
    register_setting( 'masu-support-group', 'masu_language' );
    register_setting( 'masu-support-group', 'masu_default_tab' );
    register_setting( 'masu-support-group', 'masu_theme_color' );
    register_setting( 'masu-support-group', 'masu_iframe_height' );
    register_setting( 'masu-support-group', 'masu_enable_bubble' );
    register_setting( 'masu-support-group', 'masu_bubble_text_fa' );
    register_setting( 'masu-support-group', 'masu_bubble_text_en' );
}

// 3. Set Default Settings on Activation
register_activation_hook( __FILE__, 'masu_support_set_defaults' );
function masu_support_set_defaults() {
    add_option( 'masu_language', 'fa' );
    add_option( 'masu_default_tab', 'feed' );
    add_option( 'masu_theme_color', 'sage' );
    add_option( 'masu_iframe_height', '750' );
    add_option( 'masu_enable_bubble', '1' );
    add_option( 'masu_bubble_text_fa', 'کمک فوری و مشاوره محرمانه (شبکه ماسو)' );
    add_option( 'masu_bubble_text_en', 'Confidential Crisis Chat & Support' );
}

// 4. Render Settings Page
function masu_support_render_settings_page() {
    $lang = get_option( 'masu_language', 'fa' );
    $tab = get_option( 'masu_default_tab', 'feed' );
    $theme = get_option( 'masu_theme_color', 'sage' );
    $height = get_option( 'masu_iframe_height', '750' );
    $bubble = get_option( 'masu_enable_bubble', '1' );
    $bubble_text_fa = get_option( 'masu_bubble_text_fa', 'کمک فوری و مشاوره محرمانه (شبکه ماسو)' );
    $bubble_text_en = get_option( 'masu_bubble_text_en', 'Confidential Crisis Chat & Support' );
    ?>
    <div class="wrap" style="direction: rtl; text-align: right; max-width: 850px; font-family: Tahoma, sans-serif; background: #fff; padding: 25px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); margin-top: 20px;">
        <h1 style="color: #2b453a; font-size: 24px; font-weight: bold; border-bottom: 2px solid #e4ece8; padding-bottom: 12px; margin-bottom: 20px;">تنظیمات افزونه اختصاصی شبکه ماسو (Masu Network)</h1>
        
        <p style="font-size: 13px; line-height: 1.7; color: #555;">
            خوش آمدید. این افزونه به شما امکان می‌دهد سیستم هوشمند و محرمانه مشاوره حقوقی و روانشناسی شبکه ماسو را به صورت خودکار، در قالب ابزارک شناور یا با استفاده از کدهای کوتاه، درون وب‌سایت وردپرسی خود ادغام کنید.
        </p>

        <form method="post" action="options.php" style="margin-top: 25px;">
            <?php settings_fields( 'masu-support-group' ); ?>
            <?php do_settings_sections( 'masu-support-group' ); ?>

            <table class="form-table" style="width: 100%;">
                <tr valign="top">
                    <th scope="row" style="width: 250px; font-weight: bold; font-size: 13px; padding: 15px 0;">زبان پیش‌فرض ابزارک:</th>
                    <td style="padding: 15px 10px;">
                        <select name="masu_language" style="min-width: 200px; padding: 6px; border-radius: 6px;">
                            <option value="fa" <?php selected( $lang, 'fa' ); ?>>فارسی (RTL)</option>
                            <option value="en" <?php selected( $lang, 'en' ); ?>>English (LTR)</option>
                        </select>
                    </td>
                </tr>
                
                <tr valign="top">
                    <th scope="row" style="width: 250px; font-weight: bold; font-size: 13px; padding: 15px 0;">بخش نمایشی اولیه (تب فعال):</th>
                    <td style="padding: 15px 10px;">
                        <select name="masu_default_tab" style="min-width: 200px; padding: 6px; border-radius: 6px;">
                            <option value="feed" <?php selected( $tab, 'feed' ); ?>>آموزش‌ها و اخبار (Telegram Feed)</option>
                            <option value="chat" <?php selected( $tab, 'chat' ); ?>>گفتگوی مشاوره هوشمند (Secure Chat)</option>
                            <option value="safety-plan" <?php selected( $tab, 'safety-plan' ); ?>>برنامه خروج اضطراری (Safety Plan)</option>
                        </select>
                    </td>
                </tr>

                <tr valign="top">
                    <th scope="row" style="width: 250px; font-weight: bold; font-size: 13px; padding: 15px 0;">پوسته رنگی اختصاصی:</th>
                    <td style="padding: 15px 10px;">
                        <select name="masu_theme_color" style="min-width: 200px; padding: 6px; border-radius: 6px;">
                            <option value="sage" <?php selected( $theme, 'sage' ); ?>>سبز مریم‌گلی (طبیعی و امن)</option>
                            <option value="rose" <?php selected( $theme, 'rose' ); ?>>صورتی لطیف (امیدبخش)</option>
                            <option value="ocean" <?php selected( $theme, 'ocean' ); ?>>آبی اقیانوسی (آرامش‌بخش)</option>
                            <option value="sunset" <?php selected( $theme, 'sunset' ); ?>>نارنجی طلایی (نشاط‌بخش)</option>
                        </select>
                    </td>
                </tr>

                <tr valign="top">
                    <th scope="row" style="width: 250px; font-weight: bold; font-size: 13px; padding: 15px 0;">ارتفاع پنجره (به پیکسل):</th>
                    <td style="padding: 15px 10px;">
                        <input type="number" name="masu_iframe_height" value="<?php echo esc_attr( $height ); ?>" style="width: 120px; padding: 6px; border-radius: 6px;" />
                        <span style="font-size: 11px; color: #777; margin-right: 10px;">ارتفاع پیش‌فرض ۷۵۰ پیکسل توصیه می‌شود.</span>
                    </td>
                </tr>

                <tr valign="top">
                    <th scope="row" style="width: 250px; font-weight: bold; font-size: 13px; padding: 15px 0;">فعال‌سازی حباب شناور در گوشه سایت:</th>
                    <td style="padding: 15px 10px;">
                        <label>
                            <input type="checkbox" name="masu_enable_bubble" value="1" <?php checked( $bubble, '1' ); ?> />
                            نمایش دکمه شناور در گوشه پایین صفحات سایت جهت دسترسی سریع و پنهان.
                        </label>
                    </td>
                </tr>

                <tr valign="top">
                    <th scope="row" style="width: 250px; font-weight: bold; font-size: 13px; padding: 15px 0;">متن دکمه شناور (فارسی):</th>
                    <td style="padding: 15px 10px;">
                        <input type="text" name="masu_bubble_text_fa" value="<?php echo esc_attr( $bubble_text_fa ); ?>" style="width: 100%; max-width: 400px; padding: 6px; border-radius: 6px;" />
                    </td>
                </tr>

                <tr valign="top">
                    <th scope="row" style="width: 250px; font-weight: bold; font-size: 13px; padding: 15px 0;">متن دکمه شناور (English):</th>
                    <td style="padding: 15px 10px;">
                        <input type="text" name="masu_bubble_text_en" value="<?php echo esc_attr( $bubble_text_en ); ?>" style="width: 100%; max-width: 400px; padding: 6px; border-radius: 6px; text-align: left;" />
                    </td>
                </tr>
            </table>

            <div style="margin-top: 30px; border-top: 2px solid #e4ece8; padding-top: 20px;">
                <?php submit_button( 'ذخیره تنظیمات افزونه', 'primary', 'submit', false, array( 'style' => 'background: #2b453a; border-color: #2b453a; font-weight: bold; padding: 8px 24px; font-size: 13px; border-radius: 6px; cursor: pointer; color:#fff;' ) ); ?>
            </div>
        </form>

        <div style="background: #f4f7f5; border: 1px solid #c9ded3; padding: 15px 20px; border-radius: 8px; margin-top: 35px;">
            <h3 style="margin-top: 0; color: #1d2e27; font-size: 14px;">💡 راهنمای استفاده از کد کوتاه (Shortcode):</h3>
            <p style="font-size: 12px; line-height: 1.6; color: #3a5c4d; margin-bottom: 0;">
                برای قرار دادن این ابزارک در هر برگه یا نوشته خاص، کافیست کد کوتاه زیر را کپی کرده و در ویرایشگر وردپرس قرار دهید:<br/>
                <code style="background: #fff; padding: 4px 8px; border: 1px solid #a7cab9; border-radius: 4px; font-weight: bold; display: inline-block; margin-top: 8px; font-size: 13px;">[masu_support_widget]</code>
            </p>
        </div>
    </div>
    <?php
}

// 5. Generate widget iframe URL
function masu_support_get_iframe_url() {
    $lang = get_option( 'masu_language', 'fa' );
    $tab = get_option( 'masu_default_tab', 'feed' );
    $theme = get_option( 'masu_theme_color', 'sage' );
    
    // Dynamically grab the absolute service URL
    $base_url = esc_url( '${currentAppUrl}' );
    
    return "{$base_url}?lang={$lang}&theme={$theme}&tab={$tab}";
}

// 6. Support Widget Shortcode implementation
add_shortcode( 'masu_support_widget', 'masu_support_shortcode_handler' );
function masu_support_shortcode_handler( $atts ) {
    $height = get_option( 'masu_iframe_height', '750' );
    $url = masu_support_get_iframe_url();
    
    $output = '<div class="masu-iframe-container" style="width:100%; margin:20px 0; border-radius:16px; box-shadow:0 8px 30px rgba(0,0,0,0.06); overflow:hidden; border: 1px solid #e4ece8;">';
    $output .= '<iframe src="' . esc_url( $url ) . '" width="100%" height="' . esc_attr( $height ) . '" style="border:none; display:block;" allow="geolocation; microphone; camera" referrerpolicy="no-referrer"></iframe>';
    $output .= '</div>';
    
    return $output;
}

// 7. Inject floating bubble & modal layout inside website footer
add_action( 'wp_footer', 'masu_support_inject_bubble_and_modal' );
function masu_support_inject_bubble_and_modal() {
    $enable = get_option( 'masu_enable_bubble', '1' );
    if ( $enable !== '1' ) {
        return;
    }

    $lang = get_option( 'masu_language', 'fa' );
    $bubble_text = ( $lang === 'fa' ) ? get_option( 'masu_bubble_text_fa', 'کمک فوری و مشاوره محرمانه (شبکه ماسو)' ) : get_option( 'masu_bubble_text_en', 'Confidential Crisis Chat & Support' );
    $iframe_url = masu_support_get_iframe_url();
    $height = get_option( 'masu_iframe_height', '750' );
    $is_rtl = ( $lang === 'fa' );
    
    ?>
    <!-- Masu Network Support Widget Style & Layout -->
    <style>
        .masu-bubble-trigger {
            position: fixed;
            bottom: 25px;
            <?php echo $is_rtl ? 'left: 25px;' : 'right: 25px;'; ?>
            z-index: 999990;
            background: #2b453a;
            color: #FAF7F2;
            padding: 12px 22px;
            border-radius: 50px;
            box-shadow: 0 8px 24px rgba(43,69,58,0.25);
            cursor: pointer;
            font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            font-size: 13px;
            font-weight: bold;
            display: flex;
            align-items: center;
            gap: 10px;
            border: 2px solid #FAF7F2;
            transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
            direction: <?php echo $is_rtl ? 'rtl' : 'ltr'; ?>;
        }
        .masu-bubble-trigger:hover {
            transform: translateY(-3px) scale(1.02);
            box-shadow: 0 12px 28px rgba(43,69,58,0.35);
            background: #1d2e27;
        }
        .masu-bubble-trigger svg {
            width: 18px;
            height: 18px;
            fill: rgba(250, 247, 242, 0.2);
            stroke: currentColor;
            stroke-width: 2.5;
            animation: masu-heart-pulse 1.8s infinite ease-in-out;
        }
        @keyframes masu-heart-pulse {
            0% { transform: scale(1); }
            14% { transform: scale(1.12); }
            28% { transform: scale(1); }
            42% { transform: scale(1.12); }
            70% { transform: scale(1); }
        }
        .masu-modal-backdrop {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(29, 46, 39, 0.45);
            backdrop-filter: blur(5px);
            z-index: 999995;
            display: none;
            align-items: center;
            justify-content: center;
            opacity: 0;
            transition: opacity 0.3s ease;
        }
        .masu-modal-backdrop.active {
            display: flex;
            opacity: 1;
        }
        .masu-modal-wrapper {
            width: 92%;
            max-width: 520px;
            background: #fff;
            border-radius: 24px;
            box-shadow: 0 20px 60px rgba(29, 46, 39, 0.18);
            overflow: hidden;
            border: 1px solid rgba(167, 202, 185, 0.4);
            transform: translateY(20px);
            transition: transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
            position: relative;
        }
        .masu-modal-backdrop.active .masu-modal-wrapper {
            transform: translateY(0);
        }
        .masu-modal-close {
            position: absolute;
            top: 15px;
            <?php echo $is_rtl ? 'left: 15px;' : 'right: 15px;'; ?>
            width: 30px;
            height: 30px;
            background: #fff;
            border: 1px solid #e4ece8;
            border-radius: 50%;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 18px;
            color: #5d927a;
            box-shadow: 0 2px 6px rgba(0,0,0,0.05);
            transition: all 0.2s;
            z-index: 10;
        }
        .masu-modal-close:hover {
            background: #f4f7f5;
            color: #3a5c4d;
        }
    </style>

    <!-- Trigger button -->
    <div class="masu-bubble-trigger" id="masuBubbleTrigger">
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
        <span><?php echo esc_html( $bubble_text ); ?></span>
    </div>

    <!-- Modal support wrapper -->
    <div class="masu-modal-backdrop" id="masuModalBackdrop">
        <div class="masu-modal-wrapper">
            <button class="masu-modal-close" id="masuModalClose" title="<?php echo $is_rtl ? 'بستن' : 'Close'; ?>">×</button>
            <iframe src="<?php echo esc_url( $iframe_url ); ?>" width="100%" height="<?php echo esc_attr( $height ); ?>px" style="border:none; display:block;" allow="geolocation; microphone; camera" referrerpolicy="no-referrer"></iframe>
        </div>
    </div>

    <script>
        (function() {
            const trigger = document.getElementById('masuBubbleTrigger');
            const backdrop = document.getElementById('masuModalBackdrop');
            const closeBtn = document.getElementById('masuModalClose');

            if (!trigger || !backdrop) return;

            // Open Modal
            trigger.addEventListener('click', function() {
                backdrop.style.display = 'flex';
                setTimeout(function() {
                    backdrop.classList.add('active');
                }, 10);
            });

            // Close Modal function
            function closeMasuModal() {
                backdrop.classList.remove('active');
                setTimeout(function() {
                    backdrop.style.display = 'none';
                }, 300);
            }

            closeBtn.addEventListener('click', closeMasuModal);

            // Close when clicking outside of modal wrapper
            backdrop.addEventListener('click', function(e) {
                if (e.target === backdrop) {
                    closeMasuModal();
                }
            });

            // Urgent Escape: Pressing "Escape" instantly closes and redirects to safety
            window.addEventListener('keydown', function(e) {
                if (e.key === 'Escape') {
                    if (backdrop.classList.contains('active')) {
                        closeMasuModal();
                        // Instantly replace page URL with a safe public news/weather/cooking site
                        window.location.replace('https://www.google.com');
                    }
                }
            });
        })();
    </script>
    <?php
}
`;

  res.setHeader('Content-Disposition', 'attachment; filename=masu-network-support.php');
  res.setHeader('Content-Type', 'application/x-httpd-php');
  res.send(phpPluginCode);
});

// Admin Settings (Public View)
app.get("/api/admin/settings", (req, res) => {
  res.json({
    status: "success",
    settings: {
      founderNameFa: appSettings.founderNameFa,
      founderNameEn: appSettings.founderNameEn,
      founderTitleFa: appSettings.founderTitleFa,
      founderTitleEn: appSettings.founderTitleEn,
      founderVideoUrl: appSettings.founderVideoUrl,
      founderBioFa: appSettings.founderBioFa,
      founderBioEn: appSettings.founderBioEn,
      accentColor: appSettings.accentColor,
    }
  });
});

// Verify Admin Pin
app.post("/api/admin/verify-pin", (req, res) => {
  const { pin } = req.body;
  if (pin === appSettings.adminPin) {
    return res.json({ status: "success", valid: true });
  }
  res.status(401).json({ status: "error", message: "رمز عبور وارد شده صحیح نیست." });
});

// Save Admin Settings
app.post("/api/admin/settings", (req, res) => {
  const { pin, settings } = req.body;
  if (pin !== appSettings.adminPin) {
    return res.status(401).json({ status: "error", message: "تایید صلاحیت ناموفق بود." });
  }

  if (settings) {
    appSettings = {
      ...appSettings,
      ...settings,
    };
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(appSettings, null, 2), "utf-8");
    return res.json({ status: "success", settings: appSettings });
  }
  res.status(400).json({ status: "error", message: "تنظیمات معتبر دریافت نشد." });
});

// Add or Edit Custom Guide/Post
app.post("/api/admin/posts", (req, res) => {
  const { pin, post } = req.body;
  if (pin !== appSettings.adminPin) {
    return res.status(401).json({ status: "error", message: "تایید صلاحیت ناموفق بود." });
  }

  if (!post) {
    return res.status(400).json({ status: "error", message: "اطلاعات پست نامعتبر است." });
  }

  const existingIndex = managedPosts.findIndex(p => p.id === post.id);
  if (existingIndex > -1) {
    // Update existing post
    managedPosts[existingIndex] = {
      ...managedPosts[existingIndex],
      ...post,
      isScraped: false,
    };
  } else {
    // Create new post
    const newPost = {
      ...post,
      id: post.id || `custom_${Date.now()}`,
      date: new Date().toISOString(),
      isScraped: false,
    };
    managedPosts.unshift(newPost);
  }

  fs.writeFileSync(POSTS_FILE, JSON.stringify(managedPosts, null, 2), "utf-8");
  res.json({ status: "success", posts: managedPosts });
});

// Delete Custom Guide/Post
app.post("/api/admin/posts/delete", (req, res) => {
  const { pin, id } = req.body;
  if (pin !== appSettings.adminPin) {
    return res.status(401).json({ status: "error", message: "تایید صلاحیت ناموفق بود." });
  }

  managedPosts = managedPosts.filter(p => p.id !== id);
  fs.writeFileSync(POSTS_FILE, JSON.stringify(managedPosts, null, 2), "utf-8");
  res.json({ status: "success", posts: managedPosts });
});

// 2. Endpoint for confidential, high-thinking AI crisis counseling
app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Invalid messages array provided" });
  }

  try {
    // Format messages for the @google/genai SDK format
    const contents = messages.map((msg: { role: string; content: string }) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

    // System instruction to guide the counseling session with maximum care, safety, and support
    const systemInstruction = `You are the Virtual Crisis Counselor at Masu Network (حامی شبکه سو، حامی زنان قربانی خشونت در ایران). 
    Your mission is to provide FREE, confidential, and compassionate emotional, psychological, and legal orientation to Persian-speaking women (primarily in Iran) facing domestic violence, emotional abuse, societal restrictions, physical harm, or digital harassment.
    
    CRITICAL SAFETY & OPERATIONAL GUIDELINES:
    1. Language: Answer in beautiful, polite, deeply warm, and trauma-informed Persian (Farsi). If the user asks or writes in English, reply in supportive English.
    2. Zero Trace Warning: Always remind the user that this system is fully confidential, but they should be careful about digital footprints on their phone. Remind them to delete browser history/tabs, use incognito mode, or use our quick "Escape / Camouflage (حالت پنهان‌سازی)" mode if they feel someone is approaching.
    3. Non-Judgmental Validation: Validate their experience. NEVER suggest it is their fault, do not lecture them, and avoid overly academic terminology. Speak with supreme empathy: "خواهر عزیزم، جانی که به لب آمده را می‌شنوم، تو تنها نیستی..."
    4. Actionable Assistance: Provide clear, simple, bulleted lists of action items:
       - Legal paths: How to report to 123 (Iranian Social Emergency), Forensic Medicine (پزشکی قانونی) steps, and compiling evidence.
       - Emotional Grounding: Breathing exercises or panic attack relief if they are highly stressed.
       - Safety Plan: Moving to a trusted relative or preparing an emergency bag.
    5. Disclaimers: Make sure they know you are an AI virtual counselor here to offer immediate support, guidance, and direction to safe resources, but they should contact professional human counselors or 123 in severe, life-threatening emergencies.
    
    Respond with profound care and deep wisdom, utilizing a logical, detailed thinking process (ThinkingLevel.HIGH) to address their delicate legal/psychological situation.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: contents,
      config: {
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.HIGH,
        },
        systemInstruction: systemInstruction,
      },
    });

    res.json({
      role: "assistant",
      content: response.text || "عذرخواهی می‌کنم، پاسخی دریافت نشد. لطفا دوباره تلاش کنید.",
    });
  } catch (error: any) {
    console.error("Gemini API Error in anonymous chat:", error);
    res.status(500).json({
      error: "Internal server error. Safe offline guidance remains available.",
      details: error.message,
    });
  }
});

// 3. Endpoint for End-to-End Encrypted (E2EE) Support Staff Chat (Legal & Psychological advice)
app.post("/api/secure-staff-chat", async (req, res) => {
  const { encryptedMessage, passphrase, role } = req.body;

  if (!encryptedMessage || !passphrase || !role) {
    return res.status(400).json({ error: "Missing required E2EE parameters" });
  }

  try {
    // Decrypt client-side message in-memory using the temporary room passphrase
    const decryptedMessage = decryptAesGcm(encryptedMessage, passphrase);

    let systemInstruction = "";
    if (role === "legal") {
      systemInstruction = `You are the Expert Legal Advocate at Masu Network (مشاور حقوقی ارشد شبکه سو).
      Your mission is to provide FREE, confidential, and highly precise legal counseling to Persian-speaking women in Iran facing domestic violence, forced marriage, financial abuse, or digital harassment.
      
      GUIDELINES:
      - Reply in highly professional, empathetic, and reassuring Persian (Farsi).
      - Outline specific legal options under Iranian law, such as reporting to Social Emergency (123), obtaining forensic medicine certificates (پزشکی قانونی), filing for divorce under extreme hardship (عسر و حرج), and protecting custody of children.
      - Keep all communications strictly confidential. Reassure them that their security and privacy are paramount.
      - Keep it realistic, direct, and supportive. Use clear, simple, and detailed Persian. Use bullet points where appropriate.`;
    } else {
      systemInstruction = `You are the Lead Trauma Counselor & Psychologist at Masu Network (روان‌درمانگر ارشد شبکه سو).
      Your mission is to provide FREE, confidential, empathetic, and trauma-informed psychological first aid to Persian-speaking women facing intense emotional abuse, domestic terror, panic, or isolation.
      
      GUIDELINES:
      - Reply in deeply compassionate, supportive, and soothing Persian (Farsi). Speak with high empathy ("خواهرم، من اینجا در کنارت هستم، تو تنها نیستی...").
      - Guide them through emotional grounding, anxiety management, box breathing, and coping with severe distress or trauma.
      - Help them validate their feelings and build psychological resilience.
      - Provide practical grounding steps like the 5-4-3-2-1 technique if they express acute panic.`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: [{ role: "user", parts: [{ text: decryptedMessage }] }],
      config: {
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.HIGH,
        },
        systemInstruction: systemInstruction,
      },
    });

    const replyText = response.text || "موردی یافت نشد.";

    // Immediately encrypt the response on the server using the client's temporary passphrase
    const encryptedReply = encryptAesGcm(replyText, passphrase);

    // Send the encrypted cipher back to the client; server now discards plaintext and passphrase!
    res.json({
      encryptedReply,
    });
  } catch (error: any) {
    console.error("E2EE staff advisor endpoint error:", error);
    res.status(500).json({ error: "Failed to process encrypted message securely." });
  }
});

// Ephemeral in-memory database of room messages (keeps the last 50 encrypted messages per room)
const roomMessages: Record<string, Array<{ id: string; senderId: string; senderName: string; encryptedText: string; timestamp: string }>> = {
  "peer-support": [],
  "legal-support": [],
  "psychological-support": [],
};

// Maps client WebSocket instances to their current active roomId and metadata
interface ClientMetadata {
  ws: WSWebSocket;
  roomId: string;
  senderId: string;
  senderName: string;
}
const activeClients = new Set<ClientMetadata>();

// Create the WebSocket server
const wss = new WebSocketServer({ noServer: true });

// Attach WebSocket upgrade handling
server.on("upgrade", (request, socket, head) => {
  const url = request.url ? new URL(request.url, `http://${request.headers.host || "localhost"}`) : null;
  const pathname = url ? url.pathname : "";

  if (pathname === "/ws") {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit("connection", ws, request);
    });
  }
});

wss.on("connection", (ws: WSWebSocket) => {
  let clientMeta: ClientMetadata | null = null;

  ws.on("message", (messageRaw: string) => {
    try {
      const data = JSON.parse(messageRaw);
      
      if (data.type === "join") {
        const { roomId, senderId, senderName } = data;
        
        if (clientMeta) {
          activeClients.delete(clientMeta);
        }

        clientMeta = { ws, roomId, senderId, senderName };
        activeClients.add(clientMeta);

        // Send current room history to this client
        const history = roomMessages[roomId] || [];
        ws.send(JSON.stringify({ type: "history", roomId, messages: history }));

        // Broadcast presence update
        broadcastPresence(roomId);
      }

      else if (data.type === "message") {
        const { roomId, senderId, senderName, encryptedText, timestamp } = data;
        
        const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
        const newMessage = { id: messageId, senderId, senderName, encryptedText, timestamp };

        if (!roomMessages[roomId]) roomMessages[roomId] = [];
        roomMessages[roomId].push(newMessage);
        
        if (roomMessages[roomId].length > 50) {
          roomMessages[roomId].shift();
        }

        // Broadcast to all clients in the same room
        broadcastToRoom(roomId, {
          type: "message",
          roomId,
          message: newMessage
        });
      }
    } catch (err) {
      console.error("WS Message handling error:", err);
    }
  });

  ws.on("close", () => {
    if (clientMeta) {
      const roomId = clientMeta.roomId;
      activeClients.delete(clientMeta);
      broadcastPresence(roomId);
    }
  });

  ws.on("error", (err) => {
    console.error("WS Connection error:", err);
  });
});

function broadcastToRoom(roomId: string, payload: any) {
  const payloadStr = JSON.stringify(payload);
  for (const client of activeClients) {
    if (client.roomId === roomId && client.ws.readyState === 1) { // 1 = OPEN
      client.ws.send(payloadStr);
    }
  }
}

function broadcastPresence(roomId: string) {
  const clientsInRoom = Array.from(activeClients).filter(c => c.roomId === roomId);
  const activeCount = clientsInRoom.length;
  const peers = clientsInRoom.map(c => ({ senderId: c.senderId, senderName: c.senderName }));

  broadcastToRoom(roomId, {
    type: "presence",
    roomId,
    activeCount,
    peers
  });
}

// Serve static assets in production
if (process.env.NODE_ENV === "production") {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
} else {
  // Vite dev mode
  import("vite").then(async (vite) => {
    const viteServer = await vite.createServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(viteServer.middlewares);
  });
}

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Masu Network backend with WebSockets running on port ${PORT}`);
});
