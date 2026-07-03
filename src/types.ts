export interface Post {
  id: string;
  text: string;
  title_fa?: string;
  title_en?: string;
  text_fa?: string;
  text_en?: string;
  photoUrl?: string;
  photos?: string[];
  isVideo?: boolean;
  videoUrl?: string;
  date: string;
  views?: string;
  isScraped: boolean;
  category_fa?: string;
  category_en?: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export type AppTab = "feed" | "chat" | "safety-plan" | "vault" | "admin";

export interface DiaryEntry {
  id: string;
  date: string;
  time: string;
  category: "physical" | "verbal" | "financial" | "emotional" | "other";
  text: string;
}

export interface VaultFile {
  id: string;
  name: string;
  dataUrl: string; // Base64 stored securely in localStorage
  type: string; // e.g. "image/png"
  date: string;
}
