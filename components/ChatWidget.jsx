"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const INITIAL_MESSAGES = [
  {
    id: 1,
    sender: "bot",
    text: "Hi there! 👋 I'm Yasiru's virtual engineering assistant. How can I help you today?",
    time: "Just now",
  },
];

const QUICK_PROMPTS = [
  {
    label: "🛠️ Hardware & PCB Capabilities",
    question: "What hardware and PCB design capabilities do you have?",
    answer: "Yasiru specializes in embedded hardware (ESP32, STM32, ARM Cortex), multi-layer impedance-matched PCB design in Altium Designer, RF routing, and high-speed digital circuit design.",
  },
  {
    label: "⚡ IoT & Embedded Systems",
    question: "Can you build an end-to-end IoT prototype?",
    answer: "Yes! From sensor telemetry, microcontroller firmware (C/C++, FreeRTOS), MQTT/HTTP protocols, to cloud gateways and real-time visualization dashboards.",
  },
  {
    label: "📐 3D CAD & Prototyping",
    question: "Do you design 3D models for mechanical enclosures?",
    answer: "Absolutely. Yasiru models precision custom enclosures in SolidWorks and Blender optimized for 3D printing, CNC machining, and production injection molding.",
  },
  {
    label: "💬 Direct WhatsApp Chat",
    question: "Can we talk directly on WhatsApp?",
    action: "whatsapp",
  },
];

export default function ChatWidget({
  primaryEmail = "contact@yasiruwanniarachchii.com",
  whatsappUrl = "https://wa.me/94770181369",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const nextIdRef = useRef(2);
  const getNextId = () => {
    const id = nextIdRef.current;
    nextIdRef.current += 1;
    return id;
  };

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSend = (textToSend) => {
    const text = textToSend || inputValue.trim();
    if (!text) return;

    // Add user message
    const userMsg = {
      id: getNextId(),
      sender: "user",
      text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputValue("");
    setIsTyping(true);

    // Simulate smart engineering assistant reply
    setTimeout(() => {
      let botResponse = `Thanks for your message! For direct project inquiries or roles, feel free to reach out via WhatsApp or email at ${primaryEmail}.`;

      const lower = text.toLowerCase();
      if (lower.includes("pcb") || lower.includes("circuit") || lower.includes("hardware")) {
        botResponse = "Yasiru designs 2-layer to 6-layer high-speed PCBs in Altium Designer with impedance matching, EMC compliance, and component selection. Would you like to review schematics or discuss a build?";
      } else if (lower.includes("iot") || lower.includes("sensor") || lower.includes("esp32")) {
        botResponse = "For IoT builds, Yasiru engineers full ESP32/STM32 hardware nodes, FreeRTOS firmware, telemetry bridges, and cloud/mobile dashboards. You can also chat on WhatsApp for fast turnarounds!";
      } else if (lower.includes("whatsapp") || lower.includes("call") || lower.includes("phone")) {
        window.open(whatsappUrl, "_blank");
        botResponse = "Opening WhatsApp to chat with Yasiru directly! 🚀";
      } else if (lower.includes("quote") || lower.includes("price") || lower.includes("cost") || lower.includes("hire")) {
        botResponse = `For engineering roles or custom hardware/software inquiries, send your details to ${primaryEmail} or reach out via LinkedIn / WhatsApp!`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: getNextId(),
          sender: "bot",
          text: botResponse,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      setIsTyping(false);
    }, 700);
  };

  const handlePromptClick = (prompt) => {
    if (prompt.action === "whatsapp") {
      window.open(whatsappUrl, "_blank");
      return;
    }

    const userMsg = {
      id: getNextId(),
      sender: "user",
      text: prompt.question,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: getNextId(),
          sender: "bot",
          text: prompt.answer,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      setIsTyping(false);
    }, 600);
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: 84,
        right: 24,
        zIndex: 9000,
        fontFamily: "inherit",
      }}
    >
      <AnimatePresence>
        {/* Expanded Chat Window */}
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            style={{
              width: 360,
              maxWidth: "calc(100vw - 32px)",
              height: 480,
              maxHeight: "calc(100vh - 180px)",
              background: "rgba(17, 24, 39, 0.96)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(59, 130, 246, 0.35)",
              borderRadius: 22,
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.6), 0 0 40px rgba(59, 130, 246, 0.15)",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              marginBottom: 14,
            }}
          >
            {/* Chat Header */}
            <div
              style={{
                padding: "16px 20px",
                background: "linear-gradient(135deg, rgba(30, 58, 95, 0.6) 0%, rgba(17, 24, 39, 0.8) 100%)",
                borderBottom: "1px solid rgba(59, 130, 246, 0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ position: "relative", width: 40, height: 40 }}>
                  <img
                    src="/profile.png"
                    alt="Yasiru"
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: "50%",
                      objectFit: "cover",
                      border: "2px solid #3b82f6",
                    }}
                  />
                  {/* Green status pulse */}
                  <span
                    style={{
                      position: "absolute",
                      bottom: 0,
                      right: 0,
                      width: 11,
                      height: 11,
                      borderRadius: "50%",
                      background: "#22c55e",
                      border: "2px solid #111827",
                    }}
                  />
                </div>
                <div>
                  <h4 style={{ margin: "0 0 2px", fontSize: 15, fontWeight: 700, color: "#ffffff" }}>
                    Message Yasiru
                  </h4>
                  <p style={{ margin: 0, fontSize: 11, color: "#86efac", display: "flex", alignItems: "center", gap: 4 }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e" }} />
                    <span>Online • Direct Assistant</span>
                  </p>
                </div>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                style={{
                  background: "rgba(255, 255, 255, 0.08)",
                  border: "none",
                  color: "#94a3b8",
                  borderRadius: 10,
                  width: 30,
                  height: 30,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                ✕
              </button>
            </div>

            {/* Messages Body */}
            <div
              style={{
                flex: 1,
                padding: "16px",
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: msg.sender === "user" ? "flex-end" : "flex-start",
                  }}
                >
                  <div
                    style={{
                      maxWidth: "85%",
                      padding: "10px 14px",
                      borderRadius: msg.sender === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                      background:
                        msg.sender === "user"
                          ? "linear-gradient(135deg, #3b82f6, #6366f1)"
                          : "rgba(30, 41, 59, 0.9)",
                      color: "#ffffff",
                      fontSize: 13,
                      lineHeight: 1.5,
                      border: msg.sender === "user" ? "none" : "1px solid rgba(59, 130, 246, 0.2)",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
                    }}
                  >
                    {msg.text}
                  </div>
                  <span style={{ fontSize: 10, color: "#64748b", marginTop: 4, padding: "0 4px" }}>
                    {msg.time}
                  </span>
                </div>
              ))}

              {isTyping && (
                <div style={{ display: "flex", gap: 4, padding: "8px 12px", background: "rgba(30, 41, 59, 0.7)", borderRadius: 12, width: "fit-content" }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#60a5fa", animation: "pulse 1s infinite" }} />
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#60a5fa", animation: "pulse 1s infinite 0.2s" }} />
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#60a5fa", animation: "pulse 1s infinite 0.4s" }} />
                </div>
              )}

              {/* Quick Prompts */}
              {messages.length <= 2 && (
                <div style={{ marginTop: 8 }}>
                  <p style={{ margin: "0 0 8px", fontSize: 11, fontWeight: 700, color: "#60a5fa", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    Quick Questions:
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt.label}
                        onClick={() => handlePromptClick(prompt)}
                        style={{
                          textAlign: "left",
                          background: "rgba(11, 17, 32, 0.7)",
                          border: "1px solid rgba(59, 130, 246, 0.3)",
                          borderRadius: 10,
                          padding: "8px 12px",
                          color: "#cbd5e1",
                          fontSize: 12,
                          fontWeight: 500,
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = "#3b82f6";
                          e.currentTarget.style.color = "#ffffff";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = "rgba(59, 130, 246, 0.3)";
                          e.currentTarget.style.color = "#cbd5e1";
                        }}
                      >
                        {prompt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              style={{
                padding: "12px 14px",
                borderTop: "1px solid rgba(30, 58, 95, 0.5)",
                background: "rgba(11, 17, 32, 0.8)",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Type your engineering question..."
                style={{
                  flex: 1,
                  background: "rgba(17, 24, 39, 0.9)",
                  border: "1px solid rgba(30, 58, 95, 0.8)",
                  borderRadius: 12,
                  padding: "10px 14px",
                  fontSize: 13,
                  color: "#ffffff",
                  outline: "none",
                }}
              />
              <button
                type="submit"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: "linear-gradient(135deg, #3b82f6, #6366f1)",
                  border: "none",
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                ➤
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Pill Button (shown when collapsed) */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.04, y: -2 }}
        whileTap={{ scale: 0.97 }}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "10px 18px 10px 12px",
          borderRadius: 999,
          background: "rgba(17, 24, 39, 0.95)",
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(59, 130, 246, 0.4)",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5), 0 0 24px rgba(59, 130, 246, 0.25)",
          color: "#ffffff",
          cursor: "pointer",
        }}
      >
        <div style={{ position: "relative", width: 34, height: 34 }}>
          <img
            src="/profile.png"
            alt="Yasiru"
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              objectFit: "cover",
              border: "1.5px solid #3b82f6",
            }}
          />
          <span
            style={{
              position: "absolute",
              bottom: -1,
              right: -1,
              width: 9,
              height: 9,
              borderRadius: "50%",
              background: "#22c55e",
              border: "1.5px solid #111827",
            }}
          />
        </div>

        <div style={{ textAlign: "left" }}>
          <p style={{ margin: "0 0 1px", fontSize: 13, fontWeight: 700, color: "#ffffff", letterSpacing: "-0.01em" }}>
            Message Yasiru
          </p>
          <p style={{ margin: 0, fontSize: 11, color: "#86efac", display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#22c55e" }} />
            <span>Online • Avg. response: ~1h</span>
          </p>
        </div>
      </motion.button>
    </div>
  );
}
