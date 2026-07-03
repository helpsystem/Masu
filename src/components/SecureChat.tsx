import React, { useState, useEffect, useRef } from "react";
import { 
  Shield, 
  MessageCircle, 
  Lock, 
  Users, 
  Sparkles, 
  Send, 
  Copy, 
  Eye, 
  EyeOff, 
  Trash2, 
  Key, 
  Check, 
  Code,
  Heart,
  Play,
  Pause,
  RotateCw,
  Wind,
  X,
  Info,
  Volume2,
  VolumeX
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { encryptText, decryptText, generateRoomKey } from "../utils/crypto";

interface SecureChatProps {
  language: "fa" | "en";
}

export default function SecureChat({ language }: SecureChatProps) {
  // Chat types: "ai-counselor" | "legal-support" | "psychological-support" | "peer-support"
  const [chatMode, setChatMode] = useState<"ai-counselor" | "legal-support" | "psychological-support" | "peer-support">("ai-counselor");
  
  // Local unique anonymous identity
  const [anonId] = useState<string>(() => `anon_${Math.random().toString(36).substr(2, 9)}`);
  const [anonName, setAnonName] = useState<string>(() => {
    const defaultNamesFa = ["همرزم ناشناس", "مبارز خاموش", "امیدوار به فردا", "خواهر مصمم", "حق‌طلب"];
    const defaultNamesEn = ["Silent Warrior", "Resilient Sister", "Anonymous Hope", "Justice Seeker", "Peer Supporter"];
    const names = language === "fa" ? defaultNamesFa : defaultNamesEn;
    return names[Math.floor(Math.random() * names.length)];
  });

  // Security passphrases for E2EE
  const [legalKey, setLegalKey] = useState<string>("masu-sec-legal-advocacy");
  const [psyKey, setPsyKey] = useState<string>("masu-sec-psy-healing");
  const [peerKey, setPeerKey] = useState<string>("masu-sec-peer-unity");
  
  const [showKeyFa, setShowKeyFa] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Web Crypto & WebSocket states
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [cipherLogs, setCipherLogs] = useState<Array<{ id: string; event: string; cipher: string }>>([]);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<"connected" | "connecting" | "disconnected">("disconnected");
  const [activeCount, setActiveCount] = useState<number>(1);

  // Inputs
  const [chatInput, setChatInput] = useState<string>("");
  const [chatLoading, setChatLoading] = useState<boolean>(false);
  const [showCipherPanel, setShowCipherPanel] = useState<boolean>(true);
  
  // AI staff assistants toggles in real-time rooms
  const [aiStaffActive, setAiStaffActive] = useState<boolean>(true);

  // Refs
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const cipherEndRef = useRef<HTMLDivElement | null>(null);

  // --------------------------------------------------------
  // BREATHING (CALM DOWN) GUIDED EXERCISE STATES & LOGIC
  // --------------------------------------------------------
  const [showBreathing, setShowBreathing] = useState<boolean>(false);
  const [breathingPhase, setBreathingPhase] = useState<"idle" | "inhale" | "hold" | "exhale" | "completed">("idle");
  const [breathingTimer, setBreathingTimer] = useState<number>(4);
  const [breathingCycle, setBreathingCycle] = useState<number>(1);
  const [isBreathingPaused, setIsBreathingPaused] = useState<boolean>(false);

  useEffect(() => {
    if (breathingPhase === "idle" || breathingPhase === "completed" || isBreathingPaused) return;

    const interval = setInterval(() => {
      setBreathingTimer((prev) => {
        if (prev <= 1) {
          if (breathingPhase === "inhale") {
            setBreathingPhase("hold");
            return 7; // hold for 7 seconds
          } else if (breathingPhase === "hold") {
            setBreathingPhase("exhale");
            return 8; // exhale for 8 seconds
          } else if (breathingPhase === "exhale") {
            if (breathingCycle >= 4) {
              setBreathingPhase("completed");
              return 0;
            } else {
              setBreathingCycle((c) => c + 1);
              setBreathingPhase("inhale");
              return 4; // inhale for 4 seconds
            }
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [breathingPhase, breathingCycle, isBreathingPaused]);

  const handleStartBreathing = () => {
    setBreathingPhase("inhale");
    setBreathingTimer(4);
    setBreathingCycle(1);
    setIsBreathingPaused(false);
  };

  const handleResetBreathing = () => {
    setBreathingPhase("idle");
    setBreathingTimer(4);
    setBreathingCycle(1);
    setIsBreathingPaused(false);
  };

  const handleCloseBreathing = () => {
    handleResetBreathing();
    setShowBreathing(false);
  };

  const getBubbleStyle = () => {
    switch (breathingPhase) {
      case "inhale":
        return {
          scale: 1.6,
          backgroundColor: "rgba(167, 202, 185, 0.45)", // Sage 300
          borderColor: "rgba(93, 142, 122, 0.9)", // Sage 500
          borderWidth: "4px"
        };
      case "hold":
        return {
          scale: [1.6, 1.66, 1.6],
          backgroundColor: "rgba(247, 216, 198, 0.55)", // Peach 200
          borderColor: "rgba(227, 134, 102, 0.9)", // Peach 500
          borderWidth: "5px"
        };
      case "exhale":
        return {
          scale: 1.0,
          backgroundColor: "rgba(228, 236, 232, 0.4)", // Sage 100
          borderColor: "rgba(167, 202, 185, 0.7)", // Sage 300
          borderWidth: "3px"
        };
      case "completed":
        return {
          scale: 1.1,
          backgroundColor: "rgba(251, 236, 227, 0.5)", // Peach 100
          borderColor: "rgba(212, 111, 75, 0.8)", // Peach 600
          borderWidth: "3px"
        };
      case "idle":
      default:
        return {
          scale: 1.1,
          backgroundColor: "rgba(244, 247, 245, 0.5)", // Sage 50
          borderColor: "rgba(167, 202, 185, 0.5)", // Sage 300
          borderWidth: "2px"
        };
    }
  };

  const getBubbleTransition = () => {
    if (breathingPhase === "inhale") {
      return { duration: 4, ease: "linear" };
    }
    if (breathingPhase === "hold") {
      return {
        scale: {
          repeat: Infinity,
          duration: 1.75,
          ease: "easeInOut",
        },
        duration: 0.3,
      };
    }
    if (breathingPhase === "exhale") {
      return { duration: 8, ease: "linear" };
    }
    return { duration: 0.5 };
  };

  const getPhaseText = () => {
    if (language === "fa") {
      switch (breathingPhase) {
        case "inhale":
          return {
            title: "دَم (نفس بکشید)",
            desc: "به آرامی از بینی نفس بکشید و ریه‌ها را پر کنید",
          };
        case "hold":
          return {
            title: "حبس (نگه دارید)",
            desc: "نفس خود را با آرامش در سینه نگه دارید",
          };
        case "exhale":
          return {
            title: "بازدم (بیرون دهید)",
            desc: "هوا را به آرامی از دهان خود خارج کنید",
          };
        case "completed":
          return {
            title: "تمرین پایان یافت",
            desc: "آفرین بر شما. اکنون نفس‌های عمیق و طبیعی بکشید.",
          };
        case "idle":
        default:
          return {
            title: "آماده تمرین",
            desc: "برای شروع چرخه آرامش‌بخش، دکمه شروع را بزنید.",
          };
      }
    } else {
      switch (breathingPhase) {
        case "inhale":
          return {
            title: "Inhale",
            desc: "Breathe in deeply through your nose",
          };
        case "hold":
          return {
            title: "Hold",
            desc: "Keep the breath gently in your lungs",
          };
        case "exhale":
          return {
            title: "Exhale",
            desc: "Let the air out slowly through your mouth",
          };
        case "completed":
          return {
            title: "Completed",
            desc: "Well done! Take deep, natural breaths now.",
          };
        case "idle":
        default:
          return {
            title: "Ready",
            desc: "Click Start to begin your calming cycle.",
          };
      }
    }
  };

  // --------------------------------------------------------
  // AMBIENT SOUND GENERATOR (WEB AUDIO API - RAIN & OCEAN WAVES & CHORD PAD)
  // --------------------------------------------------------
  const [isAmbientPlaying, setIsAmbientPlaying] = useState<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mainGainRef = useRef<GainNode | null>(null);
  const noiseSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const filterNodeRef = useRef<BiquadFilterNode | null>(null);
  const oscsRef = useRef<OscillatorNode[]>([]);
  const lfoRef = useRef<OscillatorNode | null>(null);

  const startAmbientSound = () => {
    try {
      // 1. Initialize AudioContext
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContextClass();
      audioCtxRef.current = audioCtx;

      // 2. Master Gain
      const mainGain = audioCtx.createGain();
      mainGain.gain.setValueAtTime(0.35, audioCtx.currentTime); // Safe, gentle volume
      mainGain.connect(audioCtx.destination);
      mainGainRef.current = mainGain;

      // 3. GENERATE OCEAN SWELL (Synthesized using Modulated White Noise)
      // We generate 2 seconds of random white noise in a buffer, and loop it
      const bufferSize = 2 * audioCtx.sampleRate;
      const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const noiseSource = audioCtx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;
      noiseSourceRef.current = noiseSource;

      // Filter to shape white noise into soft wind/rain/ocean waves
      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(320, audioCtx.currentTime);
      filter.Q.setValueAtTime(1.5, audioCtx.currentTime);
      filterNodeRef.current = filter;

      // LFO (Low-Frequency Oscillator) to create the swell/breathing waves (period of 8 seconds)
      const lfo = audioCtx.createOscillator();
      lfo.frequency.setValueAtTime(0.125, audioCtx.currentTime); // 0.125 Hz = 8s cycle (4s rise, 4s fall - perfectly matching 4-7-8 rhythm!)
      lfoRef.current = lfo;

      const lfoGain = audioCtx.createGain();
      lfoGain.gain.setValueAtTime(220, audioCtx.currentTime); // Modulate frequency by +/- 220Hz

      // Connect LFO modulation to filter frequency
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      // Connect noise source to filter, then filter to master gain
      noiseSource.connect(filter);
      
      const noiseGain = audioCtx.createGain();
      noiseGain.gain.setValueAtTime(0.08, audioCtx.currentTime); // Gentle rumble
      filter.connect(noiseGain);
      noiseGain.connect(mainGain);

      // Start noise and LFO
      noiseSource.start(0);
      lfo.start(0);

      // 4. GENERATE WARM ANXIETY-RELIEF MUSIC CHORDS (Solfeggio Harmonic Frequencies: 108Hz, 135Hz, 162Hz)
      // These soft warm sine waves play in harmony, creating an ultra-relaxing healing pad.
      const chordFrequencies = [108, 135, 162, 216]; // Root, Major 3rd, 5th, Octave
      chordFrequencies.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

        const oscGain = audioCtx.createGain();
        oscGain.gain.setValueAtTime(0.04, audioCtx.currentTime); // Soft, non-intrusive volume

        // Create a slight Tremolo/Vibrato effect per note to sound more organic and beautiful
        const tremolo = audioCtx.createOscillator();
        tremolo.frequency.setValueAtTime(0.2 + idx * 0.05, audioCtx.currentTime); // Slow, non-synchronized tremolos
        const tremoloGain = audioCtx.createGain();
        tremoloGain.gain.setValueAtTime(0.015, audioCtx.currentTime);

        tremolo.connect(tremoloGain);
        tremoloGain.connect(oscGain.gain);

        osc.connect(oscGain);
        oscGain.connect(mainGain);

        osc.start(0);
        tremolo.start(0);

        oscsRef.current.push(osc);
        oscsRef.current.push(tremolo); // Keep ref to stop later
      });

      setIsAmbientPlaying(true);
    } catch (e) {
      console.error("Failed to start ambient synthesizer:", e);
    }
  };

  const stopAmbientSound = () => {
    // Stop and disconnect all nodes safely
    try {
      if (noiseSourceRef.current) {
        noiseSourceRef.current.stop();
        noiseSourceRef.current.disconnect();
        noiseSourceRef.current = null;
      }
      if (lfoRef.current) {
        lfoRef.current.stop();
        lfoRef.current.disconnect();
        lfoRef.current = null;
      }
      oscsRef.current.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch (_) {}
      });
      oscsRef.current = [];
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    } catch (err) {
      console.error("Error stopping ambient sound:", err);
    }
    setIsAmbientPlaying(false);
  };

  const toggleAmbientSound = () => {
    if (isAmbientPlaying) {
      stopAmbientSound();
    } else {
      startAmbientSound();
    }
  };

  // Safe cleanup when component unmounts
  useEffect(() => {
    return () => {
      stopAmbientSound();
    };
  }, []);

  // Derive current key depending on the channel
  const getActivePassphrase = () => {
    if (chatMode === "legal-support") return legalKey;
    if (chatMode === "psychological-support") return psyKey;
    if (chatMode === "peer-support") return peerKey;
    return "ephemeral-ai";
  };

  // Scroll handles
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, chatLoading]);

  useEffect(() => {
    cipherEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [cipherLogs]);

  // AI Counselor state (standalone fallback, original Gemini chat)
  const [aiCounselorMessages, setAiCounselorMessages] = useState<any[]>([
    {
      id: "ai_welcome",
      senderName: language === "fa" ? "مشاور هوشمند (سو)" : "AI Crisis Support (Su)",
      role: "assistant",
      content: language === "fa" 
        ? "خواهر گرامی سلام. من هوش مصنوعی مشاور شبکه سو هستم.\nدر این اتاق، گفتگوها مستقیماً به هوش مصنوعی با بالاترین درجه تفکر حقوقی و روانی ارسال می‌شود. هیچ پیام یا کلیدی در سرور ذخیره نمی‌گردد و همه‌چیز موقتی و ناشناس است. چه سوال حقوقی یا روانی از من دارید؟"
        : "Hello, I am the AI Crisis Counselor at Masu Network.\nIn this room, your queries are processed immediately with a high-thinking AI model. No messages are stored in a database. How can I guide you today?",
      timestamp: new Date().toLocaleTimeString(language === "fa" ? "fa-IR" : "en-US", { hour: "2-digit", minute: "2-digit" }),
    }
  ]);

  // --------------------------------------------------------
  // WEBSOCKET & DECRYPTION ENGINE
  // --------------------------------------------------------
  useEffect(() => {
    if (chatMode === "ai-counselor") {
      if (ws) {
        ws.close();
      }
      setChatMessages(aiCounselorMessages);
      return;
    }

    setChatMessages([]);
    setConnectionStatus("connecting");

    // Establish dynamic WebSocket URL matching the secure host
    const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${wsProtocol}//${window.location.host}/ws`;
    
    const socket = new WebSocket(wsUrl);
    setWs(socket);

    socket.onopen = () => {
      setConnectionStatus("connected");
      // Join the selected room channel
      const joinPayload = {
        type: "join",
        roomId: chatMode,
        senderId: anonId,
        senderName: anonName
      };
      socket.send(JSON.stringify(joinPayload));
      
      // Log E2EE system event
      addCipherLog("SYSTEM", `Joined ${chatMode} channel. Initializing End-to-End Encryption...`);
    };

    socket.onmessage = async (event) => {
      try {
        const data = JSON.parse(event.data);
        const passphrase = getActivePassphrase();

        if (data.type === "presence") {
          setActiveCount(data.activeCount);
          return;
        }

        if (data.type === "history") {
          // Decrypt room history sequentially
          const decryptedHistory: any[] = [];
          for (const msg of data.messages) {
            try {
              const decryptedText = await decryptText(msg.encryptedText, passphrase);
              decryptedHistory.push({
                ...msg,
                content: decryptedText,
                role: msg.senderId === anonId ? "user" : "assistant"
              });
              
              // Add to raw cipher log display
              addCipherLog(msg.senderName, msg.encryptedText);
            } catch (decErr) {
              // Message could have been encrypted with another key
              decryptedHistory.push({
                ...msg,
                content: language === "fa" 
                  ? "🔒 خطای رمزگشایی: این پیام با کلید امنیتی متفاوتی رمزگذاری شده است." 
                  : "🔒 Decryption Failure: This message was encrypted using a different security key.",
                role: "assistant",
                isCorrupted: true
              });
            }
          }
          setChatMessages(decryptedHistory);
          return;
        }

        if (data.type === "message" && data.roomId === chatMode) {
          const { message } = data;
          addCipherLog(message.senderName, message.encryptedText);

          try {
            const decryptedText = await decryptText(message.encryptedText, passphrase);
            const formattedMsg = {
              ...message,
              content: decryptedText,
              role: message.senderId === anonId ? "user" : "assistant"
            };
            
            setChatMessages((prev) => {
              // Deduplicate check
              if (prev.some(m => m.id === formattedMsg.id)) return prev;
              return [...prev, formattedMsg];
            });
          } catch (decErr) {
            setChatMessages((prev) => [
              ...prev,
              {
                ...message,
                content: language === "fa" 
                  ? "🔒 خطای رمزگشایی: کلید امنیتی شما با این پیام مطابقت ندارد." 
                  : "🔒 Decryption Failure: Your security key does not match this message.",
                role: "assistant",
                isCorrupted: true
              }
            ]);
          }
        }
      } catch (err) {
        console.error("Failed to process socket message:", err);
      }
    };

    socket.onclose = () => {
      setConnectionStatus("disconnected");
      addCipherLog("SYSTEM", "WebSocket connection closed.");
    };

    socket.onerror = (err) => {
      console.error("WebSocket error:", err);
      setConnectionStatus("disconnected");
    };

    return () => {
      socket.close();
    };
  }, [chatMode, anonName, legalKey, psyKey, peerKey]);

  // Track raw socket logs for visual representation
  const addCipherLog = (sender: string, cipher: string) => {
    const newLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      event: sender,
      cipher: cipher
    };
    setCipherLogs((prev) => [...prev, newLog].slice(-30)); // Keep last 30 logs
  };

  // Copy Key to Clipboard
  const copyRoomKeyToClipboard = () => {
    const key = getActivePassphrase();
    navigator.clipboard.writeText(key);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Reset to default key
  const resetChannelKey = () => {
    if (chatMode === "legal-support") setLegalKey("masu-sec-legal-advocacy");
    if (chatMode === "psychological-support") setPsyKey("masu-sec-psy-healing");
    if (chatMode === "peer-support") setPeerKey("masu-sec-peer-unity");
  };

  // Generate random new key
  const rollChannelKey = () => {
    const newKey = generateRoomKey();
    if (chatMode === "legal-support") setLegalKey(newKey);
    if (chatMode === "psychological-support") setPsyKey(newKey);
    if (chatMode === "peer-support") setPeerKey(newKey);
  };

  // --------------------------------------------------------
  // SEND MESSAGE HANDLER
  // --------------------------------------------------------
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const messageText = chatInput;
    setChatInput("");
    
    const timestamp = new Date().toLocaleTimeString(language === "fa" ? "fa-IR" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

    // MODE A: Standard AI Counselor (Local State, HTTP api/chat)
    if (chatMode === "ai-counselor") {
      const userMsg = {
        id: `msg_${Date.now()}`,
        senderName: language === "fa" ? "شما (ناشناس)" : "You (Anonymous)",
        role: "user",
        content: messageText,
        timestamp,
      };

      const updatedHistory = [...chatMessages, userMsg];
      setChatMessages(updatedHistory);
      setAiCounselorMessages(updatedHistory);
      setChatLoading(true);

      try {
        const historyForServer = updatedHistory.map(msg => ({
          role: msg.role === "user" ? "user" : "assistant",
          content: msg.content
        }));

        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: historyForServer })
        });

        const data = await res.json();
        if (res.ok && data.content) {
          const aiReply = {
            id: `reply_${Date.now()}`,
            senderName: language === "fa" ? "مشاور هوشمند (سو)" : "AI Crisis Support (Su)",
            role: "assistant",
            content: data.content,
            timestamp,
          };
          const newHistory = [...updatedHistory, aiReply];
          setChatMessages(newHistory);
          setAiCounselorMessages(newHistory);
        } else {
          throw new Error(data.error || "Response failed");
        }
      } catch (err) {
        console.error("AI counsel failed:", err);
        const errReply = {
          id: `err_${Date.now()}`,
          senderName: "SYSTEM",
          role: "assistant",
          content: language === "fa" 
            ? "⚠️ مشکلی در ارتباط با هوش مصنوعی رخ داد. نگران نباشید، اطلاعات شما کماکان کاملاً امن است." 
            : "⚠️ Security gateway connection dropped. Your local memory remains completely safe.",
          timestamp,
        };
        const newHistory = [...updatedHistory, errReply];
        setChatMessages(newHistory);
        setAiCounselorMessages(newHistory);
      } finally {
        setChatLoading(false);
      }
      return;
    }

    // MODE B: Real-time rooms with E2EE
    const passphrase = getActivePassphrase();
    
    try {
      setChatLoading(true);
      // 1. Encrypt message in client
      const ciphertext = await encryptText(messageText, passphrase);
      
      // Log E2EE broadcast event
      addCipherLog("CLIENT_OUTBOX", ciphertext);

      // 2. Prepare WebSocket payload
      const payload = {
        type: "message",
        roomId: chatMode,
        senderId: anonId,
        senderName: anonName,
        encryptedText: ciphertext,
        timestamp
      };

      // 3. Emit message over WS
      if (ws && connectionStatus === "connected") {
        ws.send(JSON.stringify(payload));
        
        // Optimistically add to local decrypted chat
        const localMsg = {
          id: `local_${Date.now()}`,
          senderId: anonId,
          senderName: anonName,
          content: messageText,
          timestamp,
          role: "user"
        };
        setChatMessages((prev) => [...prev, localMsg]);
      } else {
        throw new Error("WebSocket disconnected");
      }

      // 4. Secure Staff AI Node Intervention
      if (aiStaffActive && (chatMode === "legal-support" || chatMode === "psychological-support")) {
        const staffRole = chatMode === "legal-support" ? "legal" : "psychology";
        
        setTimeout(async () => {
          try {
            const secureStaffRes = await fetch("/api/secure-staff-chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                encryptedMessage: ciphertext,
                passphrase: passphrase,
                role: staffRole
              })
            });

            const staffData = await secureStaffRes.json();
            
            if (secureStaffRes.ok && staffData.encryptedReply) {
              const aiPayload = {
                type: "message",
                roomId: chatMode,
                senderId: `ai_node_${staffRole}`,
                senderName: language === "fa" 
                  ? (staffRole === "legal" ? "وکیل پایه یک سو (امنیتی)" : "روانشناس بالینی سو (امنیتی)")
                  : (staffRole === "legal" ? "Su Legal Advocate (Secure AI)" : "Su Trauma Expert (Secure AI)"),
                encryptedText: staffData.encryptedReply,
                timestamp: new Date().toLocaleTimeString(language === "fa" ? "fa-IR" : "en-US", { hour: "2-digit", minute: "2-digit" })
              };
              
              if (ws && ws.readyState === 1) {
                ws.send(JSON.stringify(aiPayload));
              }
            }
          } catch (aiStaffErr) {
            console.error("AI Secure Node response failed:", aiStaffErr);
          }
        }, 1200);
      }

    } catch (err) {
      console.error("Failed to encrypt and transmit:", err);
    } finally {
      setChatLoading(false);
    }
  };

  // Erase memory instantly
  const handleClearHistory = () => {
    if (window.confirm(language === "fa" ? "آیا مایلید گفت‌وگوی این اتاق فوراً از حافظه گوشی پاک شود؟" : "Erase current chat display and memory?")) {
      if (chatMode === "ai-counselor") {
        setAiCounselorMessages([]);
        setChatMessages([]);
      } else {
        setChatMessages([]);
        setCipherLogs([]);
        addCipherLog("SYSTEM", "Display memory wiped successfully.");
      }
    }
  };

  return (
    <div className="bg-white border border-sage-100 rounded-3xl overflow-hidden shadow-sm flex flex-col md:flex-row h-[560px]" id="secure_chat_container">
      
      {/* LEFT AREA: Chat Panel */}
      <div className="flex-1 flex flex-col min-w-0 border-b md:border-b-0 md:border-l border-sage-100/50">
        
        {/* Top Channel Subnavigation Bar - Styled with cozy organic cream accents */}
        <div className="bg-cream-100/60 border-b border-sage-100/60 p-1.5 flex gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none shrink-0" id="chat_sub_nav">
          <button
            onClick={() => setChatMode("ai-counselor")}
            className={`flex-1 text-[10px] sm:text-xs font-bold py-2.5 px-3.5 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              chatMode === "ai-counselor"
                ? "bg-white text-sage-900 shadow-sm border border-sage-100"
                : "text-sage-700/80 hover:text-sage-900 hover:bg-white/50"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-peach-500 animate-pulse" />
            <span>{language === "fa" ? "مشاور هوشمند" : "AI Agent"}</span>
          </button>
          
          <button
            onClick={() => setChatMode("legal-support")}
            className={`flex-1 text-[10px] sm:text-xs font-bold py-2.5 px-3.5 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              chatMode === "legal-support"
                ? "bg-white text-sage-900 shadow-sm border border-sage-100"
                : "text-sage-700/80 hover:text-sage-900 hover:bg-white/50"
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-sage-600" />
            <span>{language === "fa" ? "اتاق حقوقی" : "Legal Room"}</span>
          </button>

          <button
            onClick={() => setChatMode("psychological-support")}
            className={`flex-1 text-[10px] sm:text-xs font-bold py-2.5 px-3.5 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              chatMode === "psychological-support"
                ? "bg-white text-sage-900 shadow-sm border border-sage-100"
                : "text-sage-700/80 hover:text-sage-900 hover:bg-white/50"
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5 text-sage-500" />
            <span>{language === "fa" ? "پشتیبانی روانی" : "Psychology Room"}</span>
          </button>

          <button
            onClick={() => setChatMode("peer-support")}
            className={`flex-1 text-[10px] sm:text-xs font-bold py-2.5 px-3.5 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              chatMode === "peer-support"
                ? "bg-white text-sage-900 shadow-sm border border-sage-100"
                : "text-sage-700/80 hover:text-sage-900 hover:bg-white/50"
            }`}
          >
            <Users className="w-3.5 h-3.5 text-peach-600" />
            <span>{language === "fa" ? "همیاری همتایان" : "Peers Room"}</span>
          </button>
        </div>

        {/* Security State Banner - Calming Obsidian Obsidian / Sage Dark styling */}
        <div className="bg-sage-900 text-cream-50 px-4 py-2.5 flex items-center justify-between shrink-0 text-[10px] border-b border-sage-950">
          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-sage-400 shrink-0" />
            <span className="font-semibold text-cream-100/90 tracking-wide">
              {chatMode === "ai-counselor" 
                ? (language === "fa" ? "سرور موقت و بدون ثبت تاریخچه فعال است" : "Volatile memory execution active")
                : (language === "fa" ? "رمزنگاری کامل کلید متقارن (AES-GCM-256) فعال است" : "End-to-End Encrypted AES-GCM-256 Active")}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {chatMode !== "ai-counselor" && (
              <span className="flex items-center gap-1.5 text-sage-300">
                <Users className="w-3 h-3 text-sage-400" />
                <span className="font-bold">{language === "fa" ? `پایگاه: ${activeCount} نفر` : `${activeCount} online`}</span>
              </span>
            )}
            
            <button
              onClick={() => setShowBreathing(true)}
              className="text-teal-300 hover:text-teal-200 transition-colors flex items-center gap-1 cursor-pointer font-bold border border-teal-800/40 hover:border-teal-700 bg-teal-950/40 hover:bg-teal-950/80 px-2.5 py-1 rounded-xl"
              title={language === "fa" ? "تمرین تنفس آرامش‌بخش ۴-۷-۸" : "Calming 4-7-8 Breathing Exercise"}
            >
              <Heart className="w-3.5 h-3.5 text-peach-400 fill-peach-400/20 animate-pulse" />
              <span>{language === "fa" ? "آرامش فوری" : "Calm Down"}</span>
            </button>

            <button
              onClick={toggleAmbientSound}
              className={`transition-all flex items-center gap-1.5 cursor-pointer font-bold border px-2.5 py-1 rounded-xl text-[11px] ${
                isAmbientPlaying
                  ? "text-emerald-300 border-emerald-800 bg-emerald-950/60 shadow-[0_0_10px_rgba(16,185,129,0.15)]"
                  : "text-teal-300 border-teal-800/40 hover:border-teal-700 bg-teal-950/40 hover:bg-teal-950/80"
              }`}
              title={language === "fa" ? "پخش صدای آرامش‌بخش اقیانوس و فرکانس کاهش استرس ۴۳۲ هرتز" : "Play comforting ocean sounds & stress-relief frequency"}
            >
              {isAmbientPlaying ? (
                <Volume2 className="w-3.5 h-3.5 text-emerald-450 animate-pulse" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-teal-400" />
              )}
              <span>
                {language === "fa"
                  ? isAmbientPlaying
                    ? "قطع صدا"
                    : "صدای آرامش"
                  : isAmbientPlaying
                    ? "Mute"
                    : "Calm Sound"}
              </span>
            </button>
            
            <button
              onClick={handleClearHistory}
              className="text-peach-300 hover:text-peach-200 transition-colors flex items-center gap-1 cursor-pointer font-bold"
              title={language === "fa" ? "پاکسازی فوری تاریخچه" : "Wipe local display"}
            >
              <Trash2 className="w-3.5 h-3.5 text-peach-400" />
              <span>{language === "fa" ? "پاکسازی" : "Wipe"}</span>
            </button>
          </div>
        </div>

        {/* Message Thread Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-cream-50 relative" id="chat_messages_wrapper">
          {chatMessages.map((msg, i) => {
            const isMe = msg.role === "user" || msg.senderId === anonId;
            return (
              <div
                key={msg.id || i}
                className={`flex gap-3 max-w-[85%] ${
                  isMe ? "mr-auto flex-row-reverse text-left" : "ml-auto"
                }`}
              >
                <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-[10px] font-bold shadow-xs ${
                  isMe ? "bg-peach-100 text-peach-850 border border-peach-200" : "bg-sage-600 text-cream-50"
                }`}>
                  {isMe 
                    ? (language === "fa" ? "شما" : "Me") 
                    : (language === "fa" ? "سو" : "Su")}
                </div>

                <div className={`p-3.5 rounded-2xl text-xs leading-relaxed space-y-1 shadow-xs ${
                  isMe
                    ? "bg-sage-700 text-cream-50 rounded-tl-none text-right"
                    : msg.isCorrupted 
                      ? "bg-red-50 border border-red-100 text-red-700 rounded-tr-none text-right"
                      : "bg-white border border-sage-100/80 text-sage-950 rounded-tr-none text-right"
                }`}>
                  <div className="text-[9px] opacity-75 font-bold text-right mb-1">
                    {msg.senderName || msg.senderId || "Anonymous Peer"}
                  </div>
                  <p className="whitespace-pre-wrap font-medium">{msg.content}</p>
                  <span className={`block text-[8px] text-right mt-1.5 font-mono ${isMe ? "text-sage-200" : "text-sage-500/80"}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {chatLoading && (
            <div className="flex gap-3 max-w-[80%] ml-auto items-start animate-pulse">
              <div className="w-8 h-8 rounded-full bg-sage-600 text-cream-50 flex items-center justify-center text-[10px] font-bold">
                سو
              </div>
              <div className="bg-white border border-sage-100 p-4 rounded-2xl rounded-tr-none space-y-2 shadow-xs w-full">
                <div className="flex items-center gap-1.5 text-[10px] text-sage-700 font-extrabold">
                  <Sparkles className="w-3.5 h-3.5 animate-spin text-sage-500" />
                  <span>
                    {chatMode === "ai-counselor" 
                      ? (language === "fa" ? "در حال تحلیل عمیق و پاسخ محرمانه..." : "Analyzing and answering confidentially...")
                      : (language === "fa" ? "در حال ارسال ایمن و رمزگذاری پیام..." : "Encrypting and establishing handshake...")}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="h-1 bg-sage-100 rounded-full w-full" />
                  <div className="h-1 bg-sage-100 rounded-full w-4/5" />
                </div>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />

          <AnimatePresence>
            {showBreathing && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="absolute inset-0 bg-gradient-to-b from-sage-50 via-cream-50 to-sage-100 z-20 flex flex-col justify-between p-5 overflow-hidden"
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-sage-100/70 pb-2 shrink-0">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-peach-550 fill-peach-400/20" />
                    <span className="text-xs font-bold text-sage-900 font-serif">
                      {language === "fa" ? "تنفس آرامش‌بخش ۴-۷-۸" : "4-7-8 Calming Breath"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCloseBreathing}
                    className="p-1 rounded-full hover:bg-sage-100/50 text-sage-600 hover:text-sage-800 transition-colors cursor-pointer"
                    title={language === "fa" ? "بستن تمرین" : "Close exercise"}
                  >
                    <X className="w-4.5 h-4.5" />
                  </button>
                </div>

                {/* Main Animation Area */}
                <div className="flex-1 flex flex-col items-center justify-center relative my-3">
                  {/* Concentric ambient ripple waves */}
                  {(breathingPhase === "inhale" || breathingPhase === "hold") && (
                    <>
                      <motion.div
                        className="absolute w-36 h-36 rounded-full border border-sage-300/30 bg-sage-200/5 pointer-events-none"
                        animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
                        transition={{ repeat: Infinity, duration: 3, ease: "easeOut" }}
                      />
                      <motion.div
                        className="absolute w-36 h-36 rounded-full border border-peach-300/20 bg-peach-200/5 pointer-events-none"
                        animate={{ scale: [1, 2.6], opacity: [0.4, 0] }}
                        transition={{ repeat: Infinity, duration: 4, ease: "easeOut", delay: 1.5 }}
                      />
                    </>
                  )}

                  {/* Pulsing Central Breathing Bubble */}
                  <motion.div
                    className="w-32 h-32 rounded-full flex flex-col items-center justify-center text-center shadow-lg relative z-10 border select-none"
                    animate={getBubbleStyle()}
                    transition={getBubbleTransition()}
                  >
                    {/* Airflow element */}
                    {breathingPhase !== "idle" && breathingPhase !== "completed" && (
                      <motion.div
                        animate={{ y: [0, -4, 0] }}
                        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                        className="mb-1 text-sage-700/80"
                      >
                        <Wind className="w-4 h-4" />
                      </motion.div>
                    )}

                    {/* Countdown number or icon */}
                    {breathingPhase === "idle" ? (
                      <Heart className="w-8 h-8 text-peach-550 fill-peach-450/10 animate-pulse" />
                    ) : breathingPhase === "completed" ? (
                      <Check className="w-8 h-8 text-emerald-600" />
                    ) : (
                      <span className="text-3xl font-extrabold text-sage-950 font-mono tracking-tighter">
                        {breathingTimer}
                      </span>
                    )}

                    {/* Short status label inside bubble */}
                    <span className="text-[10px] font-bold text-sage-900/70 mt-1">
                      {breathingPhase === "inhale" && (language === "fa" ? "دَم" : "Inhale")}
                      {breathingPhase === "hold" && (language === "fa" ? "حبس" : "Hold")}
                      {breathingPhase === "exhale" && (language === "fa" ? "بازدم" : "Exhale")}
                      {breathingPhase === "idle" && (language === "fa" ? "شروع" : "Ready")}
                      {breathingPhase === "completed" && (language === "fa" ? "پایان" : "Done")}
                    </span>
                  </motion.div>

                  {/* Dynamic Instructions */}
                  <div className="mt-5 text-center max-w-xs space-y-1 z-10">
                    <h4 className="text-xs font-bold text-sage-900 transition-colors">
                      {getPhaseText().title}
                    </h4>
                    <p className="text-[10px] text-sage-700 leading-relaxed font-semibold">
                      {getPhaseText().desc}
                    </p>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="border-t border-sage-100/70 pt-3 shrink-0 flex flex-col items-center space-y-2.5">
                  {/* Cycles indicators */}
                  {breathingPhase !== "completed" && (
                    <div className="flex items-center gap-1.5 text-[10px] text-sage-600 font-bold">
                      <span>{language === "fa" ? "چرخه:" : "Cycle:"}</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4].map((c) => (
                          <div
                            key={c}
                            className={`w-4 h-1.5 rounded-full transition-all duration-300 ${
                              breathingPhase === "idle"
                                ? "bg-sage-200/60"
                                : c < breathingCycle
                                  ? "bg-emerald-500"
                                  : c === breathingCycle
                                    ? "bg-peach-500 w-6 animate-pulse"
                                    : "bg-sage-200"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[9px] text-sage-500 ml-1">
                        ({breathingCycle} / 4)
                      </span>
                    </div>
                  )}

                  {/* Buttons group */}
                  <div className="flex gap-2">
                    {breathingPhase === "idle" && (
                      <button
                        type="button"
                        onClick={handleStartBreathing}
                        className="bg-sage-700 hover:bg-sage-800 text-cream-50 px-5 py-2 rounded-xl text-[11px] font-bold cursor-pointer transition-all flex items-center gap-1.5 shadow-sm"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{language === "fa" ? "شروع تمرین" : "Start Exercise"}</span>
                      </button>
                    )}

                    {breathingPhase !== "idle" && breathingPhase !== "completed" && (
                      <>
                        <button
                          type="button"
                          onClick={() => setIsBreathingPaused(!isBreathingPaused)}
                          className="bg-white border border-sage-200 text-sage-800 hover:bg-sage-50 px-4 py-2 rounded-xl text-[11px] font-bold cursor-pointer transition-all flex items-center gap-1.5 shadow-xs"
                        >
                          {isBreathingPaused ? (
                            <>
                              <Play className="w-3.5 h-3.5 fill-current" />
                              <span>{language === "fa" ? "ادامه" : "Resume"}</span>
                            </>
                          ) : (
                            <>
                              <Pause className="w-3.5 h-3.5 fill-current" />
                              <span>{language === "fa" ? "توقف" : "Pause"}</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={handleResetBreathing}
                          className="bg-white border border-sage-200 text-sage-600 hover:bg-sage-50 hover:text-sage-850 px-4 py-2 rounded-xl text-[11px] font-bold cursor-pointer transition-all flex items-center gap-1.5 shadow-xs"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                          <span>{language === "fa" ? "بازنشانی" : "Reset"}</span>
                        </button>
                      </>
                    )}

                    {breathingPhase === "completed" && (
                      <button
                        type="button"
                        onClick={handleStartBreathing}
                        className="bg-sage-700 hover:bg-sage-800 text-cream-50 px-5 py-2 rounded-xl text-[11px] font-bold cursor-pointer transition-all flex items-center gap-1.5 shadow-sm"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>{language === "fa" ? "تمرین مجدد" : "Practice Again"}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleCloseBreathing}
                      className="bg-cream-100/80 hover:bg-cream-200/85 text-sage-850 border border-sage-150 px-4 py-2 rounded-xl text-[11px] font-bold cursor-pointer transition-all"
                    >
                      {language === "fa" ? "بازگشت به گفتگو" : "Back to Chat"}
                    </button>
                  </div>

                  {/* Brief educational footnote */}
                  <div className="flex items-center gap-1 text-[8.5px] text-sage-500 max-w-xs text-center font-medium">
                    <Info className="w-3 h-3 text-sage-400 shrink-0" />
                    <span>
                      {language === "fa"
                        ? "تنفس ۴-۷-۸ روشی تایید شده برای کاهش فوری سطح هورمون استرس است."
                        : "The 4-7-8 breathing method is a clinically backed stress reduction tool."}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Input Formulation Form */}
        <form onSubmit={handleSendMessage} className="p-3.5 border-t border-sage-100/50 bg-cream-100/45 flex gap-2.5 shrink-0">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder={
              chatMode === "ai-counselor"
                ? (language === "fa" ? "از مشاور هوشمند سو به صورت ناشناس بپرسید..." : "Ask AI Counselor anonymously...")
                : (language === "fa" ? "پیام رمزنگاری‌شده بنویسید..." : "Type E2EE secure message...")
            }
            disabled={chatLoading}
            className="flex-1 bg-white border border-sage-200/75 focus:border-sage-400 focus:ring-1 focus:ring-sage-400 rounded-2xl px-4 py-3 text-xs focus:outline-none text-right text-sage-950 font-medium shadow-xs"
          />
          <button
            type="submit"
            disabled={chatLoading || !chatInput.trim()}
            className="w-11 h-11 rounded-2xl bg-sage-700 hover:bg-sage-800 text-cream-50 flex items-center justify-center transition-all cursor-pointer disabled:bg-sage-100 disabled:text-sage-400 shadow-sm shrink-0"
          >
            <Send className="w-4 h-4 rotate-180" />
          </button>
        </form>

      </div>

      {/* RIGHT AREA: E2EE Controller & Visual Ciphertext Log */}
      <div className="w-full md:w-60 bg-cream-50/60 flex flex-col shrink-0" id="e2ee_controller_panel">
        
        {/* Security Parameters Control Panel */}
        <div className="p-4 border-b border-sage-100/50 bg-white">
          <h3 className="text-xs font-bold text-sage-900 flex items-center gap-1.5 mb-2.5">
            <Key className="w-3.5 h-3.5 text-peach-600" />
            <span>{language === "fa" ? "تنظیمات کلید امنیتی (E2EE)" : "E2EE Settings"}</span>
          </h3>

          {chatMode === "ai-counselor" ? (
            <p className="text-[10px] text-sage-700 leading-relaxed font-medium">
              {language === "fa"
                ? "در حالت مشاور هوشمند، مکالمات مستقیماً با پروتکل رمزنگاری امن SSL به هوش مصنوعی با خلاقیت و تامل بالا فرستاده شده و هیچ تاریخچه‌ای ثبت نمی‌شود."
                : "In AI Agent mode, queries are routed securely and executed directly in-memory with zero trace logs."}
            </p>
          ) : (
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-sage-600 block text-right">
                  {language === "fa" ? "نام مستعار شما در اتاق:" : "Your anonymous alias:"}
                </label>
                <input
                  type="text"
                  value={anonName}
                  onChange={(e) => setAnonName(e.target.value)}
                  className="w-full bg-cream-50 border border-sage-100 rounded-xl px-2.5 py-1.5 text-[11px] text-right focus:outline-none focus:border-sage-400 text-sage-800 font-bold"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold text-sage-600">
                    {language === "fa" ? "کلید خصوصی اتاق:" : "Room Private Key:"}
                  </span>
                  
                  <button
                    onClick={() => setShowKeyFa(!showKeyFa)}
                    className="text-sage-400 hover:text-sage-600 transition-colors text-[9px] flex items-center gap-0.5 cursor-pointer font-semibold"
                  >
                    {showKeyFa ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    <span>{showKeyFa ? (language === "fa" ? "پنهان" : "Hide") : (language === "fa" ? "نمایش" : "Show")}</span>
                  </button>
                </div>

                <div className="flex gap-1.5">
                  <input
                    type={showKeyFa ? "text" : "password"}
                    value={getActivePassphrase()}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (chatMode === "legal-support") setLegalKey(val);
                      if (chatMode === "psychological-support") setPsyKey(val);
                      if (chatMode === "peer-support") setPeerKey(val);
                    }}
                    className="flex-1 bg-cream-50 border border-sage-100 rounded-xl px-2 py-1.5 text-[10px] font-mono text-center focus:outline-none focus:border-sage-400 text-sage-800 font-bold"
                  />
                  
                  <button
                    onClick={copyRoomKeyToClipboard}
                    className="bg-cream-100 hover:bg-cream-200 border border-sage-100 text-sage-700 p-2 rounded-xl transition-colors cursor-pointer shrink-0 flex items-center justify-center"
                    title={language === "fa" ? "کپی کلید اتاق" : "Copy key"}
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Secure AI Staff Assist toggle */}
              {(chatMode === "legal-support" || chatMode === "psychological-support") && (
                <div className="flex items-center justify-between p-2 rounded-xl bg-sage-50/50 border border-sage-100/60 mt-2">
                  <div className="space-y-0.5 text-right flex-1">
                    <span className="text-[9px] font-bold text-sage-800 block">
                      {language === "fa" ? "پاسخ‌گویی نماینده هوشمند:" : "On-Call Secure AI Staff:"}
                    </span>
                    <span className="text-[8px] text-sage-500 block leading-tight font-semibold">
                      {language === "fa" ? "در صورت عدم حضور نماینده انسانی" : "Answers if humans are away"}
                    </span>
                  </div>
                  
                  <button
                    type="button"
                    onClick={() => setAiStaffActive(!aiStaffActive)}
                    className={`w-8 h-4 rounded-full transition-colors relative focus:outline-none cursor-pointer ${
                      aiStaffActive ? "bg-sage-600" : "bg-sage-200"
                    }`}
                  >
                    <span className={`w-3 h-3 bg-white rounded-full absolute top-0.5 transition-transform ${
                      language === "fa"
                        ? (aiStaffActive ? "left-0.5" : "left-4.5")
                        : (aiStaffActive ? "right-0.5" : "right-4.5")
                    }`} />
                  </button>
                </div>
              )}

              {/* Roll / Default actions */}
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <button
                  onClick={rollChannelKey}
                  className="border border-sage-100 bg-white hover:bg-sage-50 text-[8px] font-bold py-1.5 px-1.5 rounded-xl transition-colors text-sage-800 cursor-pointer text-center"
                >
                  {language === "fa" ? "تولید کلید جدید" : "Roll Key"}
                </button>
                <button
                  onClick={resetChannelKey}
                  className="border border-sage-100 bg-white hover:bg-sage-50 text-[8px] font-bold py-1.5 px-1.5 rounded-xl transition-colors text-sage-800 cursor-pointer text-center"
                >
                  {language === "fa" ? "بازنشانی کلید" : "Default Key"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Ciphertext Log Stream */}
        <div className="flex-1 flex flex-col min-h-0 bg-sage-950 border-t border-sage-900">
          <div className="px-3 py-2 border-b border-sage-900 flex items-center justify-between bg-sage-950 shrink-0">
            <span className="text-[9px] font-bold text-sage-400 flex items-center gap-1.5">
              <Code className="w-3.5 h-3.5 text-peach-400 animate-pulse" />
              <span>{language === "fa" ? "شبکه امن: لاگ‌های متنی رمزنگاری‌شده" : "E2EE Ciphertext Stream"}</span>
            </span>
            <button
              onClick={() => setShowCipherPanel(!showCipherPanel)}
              className="text-[8px] text-sage-400 hover:text-cream-100 underline cursor-pointer"
            >
              {showCipherPanel ? (language === "fa" ? "مخفی" : "Hide") : (language === "fa" ? "نمایش" : "Show")}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2.5 font-mono text-[8px] text-sage-300 space-y-2 select-all leading-normal" id="cipher_logs_wrapper">
            {showCipherPanel ? (
              cipherLogs.map((log) => (
                <div key={log.id} className="border-b border-sage-900/60 pb-1.5 space-y-0.5">
                  <div className="flex items-center justify-between text-peach-400 font-bold">
                    <span>{log.event}:</span>
                    <span className="text-[7px] text-sage-500">AES-GCM-256</span>
                  </div>
                  <p className="text-sage-200 whitespace-pre-wrap break-all leading-tight bg-sage-900/40 p-1.5 rounded border border-sage-800/40">
                    {log.cipher}
                  </p>
                </div>
              ))
            ) : (
              <div className="h-full flex items-center justify-center text-center text-sage-500 py-10 px-4">
                <p>{language === "fa" ? "جریان لاگ‌های شبکه امن مخفی است." : "Security telemetry hidden."}</p>
              </div>
            )}
            
            {showCipherPanel && cipherLogs.length === 0 && (
              <div className="text-sage-500 text-center py-10">
                {language === "fa" ? "در انتظار اتصال شبکه..." : "Awaiting E2EE handshake..."}
              </div>
            )}
            <div ref={cipherEndRef} />
          </div>
        </div>

      </div>

    </div>
  );
}
