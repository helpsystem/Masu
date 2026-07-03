// Native browser Web Crypto AES-256-GCM End-to-End Encryption (E2EE) helper

// Derives a cryptographic key from a plain text passphrase using PBKDF2
async function getKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(passphrase),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: 100000,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

// Encrypts text in the client using AES-GCM
export async function encryptText(text: string, passphrase: string): Promise<string> {
  if (!text || !passphrase) return "";
  try {
    const enc = new TextEncoder();
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const key = await getKey(passphrase, salt);
    
    const ciphertext = await window.crypto.subtle.encrypt(
      { name: "AES-GCM", iv: iv },
      key,
      enc.encode(text)
    );

    // Package salt, IV, and ciphertext in Hex format for easy transport over WebSockets
    const saltHex = Array.from(salt).map(b => b.toString(16).padStart(2, "0")).join("");
    const ivHex = Array.from(iv).map(b => b.toString(16).padStart(2, "0")).join("");
    const ciphertextBytes = new Uint8Array(ciphertext);
    const ciphertextHex = Array.from(ciphertextBytes).map(b => b.toString(16).padStart(2, "0")).join("");

    return `${saltHex}:${ivHex}:${ciphertextHex}`;
  } catch (e) {
    console.error("Encryption failed:", e);
    throw new Error("Symmetric encryption failed");
  }
}

// Decrypts ciphertext in the client using AES-GCM
export async function decryptText(encryptedText: string, passphrase: string): Promise<string> {
  if (!encryptedText || !passphrase) return "";
  try {
    const parts = encryptedText.split(":");
    if (parts.length !== 3) {
      throw new Error("Invalid encrypted text format");
    }
    const [saltHex, ivHex, ciphertextHex] = parts;
    
    const salt = new Uint8Array(saltHex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
    const iv = new Uint8Array(ivHex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
    const ciphertext = new Uint8Array(ciphertextHex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
    
    const key = await getKey(passphrase, salt);
    const dec = new TextDecoder();
    
    const decrypted = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: iv },
      key,
      ciphertext
    );
    
    return dec.decode(decrypted);
  } catch (e) {
    console.warn("Decryption failed - incorrect passphrase or corrupted data");
    throw new Error("Decryption failed. Please verify security key.");
  }
}

// Generate a random, human-friendly secure room key
export function generateRoomKey(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  let key = "masu-sec-";
  for (let i = 0; i < 12; i++) {
    key += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return key;
}
