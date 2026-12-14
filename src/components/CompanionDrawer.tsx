import React, { useEffect, useRef, useState } from "react";
import { Send, Trash2, X } from "lucide-react";
import type { CompanionChatMessage } from "../types";

interface CompanionDrawerProps {
  isOpen: boolean;
  liturgicalSeason: string;
  messages: CompanionChatMessage[];
  onClose: () => void;
  onAddMessages: (userMsg: CompanionChatMessage, assistantMsg: CompanionChatMessage) => void;
  onClearChat: () => void;
}

const STARTER_PROMPTS = [
  "今晚覺得身心很疲憊，不知該如何向天主開口祈禱。",
  "面對生活中的不安與未知，請給我一句思高本聖經的安慰。",
  "我在祈禱時容易分心或感到神枯，該怎麼保持安靜與信賴？",
];

export const CompanionDrawer: React.FC<CompanionDrawerProps> = ({
  isOpen,
  liturgicalSeason,
  messages,
  onClose,
  onAddMessages,
  onClearChat,
}) => {
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, messages.length]);

  if (!isOpen) return null;

  async function sendMessage(textToSend: string) {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    setError(null);
    setIsSending(true);
    setInput("");

    const userMessage: CompanionChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    try {
      const nextHistory = [...messages, userMessage].map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const res = await fetch("/api/companion/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory,
          liturgicalSeason,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "靈修伴侶暫時無法連線，請稍後再試。");
      }

      const assistantMessage: CompanionChatMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        text: data.reply,
        createdAt: new Date().toISOString(),
      };

      onAddMessages(userMessage, assistantMessage);
    } catch (err) {
      setInput(trimmed);
      setError(err instanceof Error ? err.message : "連線發生問題，請稍後再試。");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="companion-drawer-title"
    >
      <div className="w-full max-w-xl h-full bg-[#0E121B] border-l border-[#EBE5D8]/12 flex flex-col">
        <div className="px-6 py-5 border-b border-[#EBE5D8]/10 flex items-center justify-between gap-4">
          <div>
            <h2 id="companion-drawer-title" className="font-sacred text-xl text-[#F3EBD8]">
              夜間靈修陪伴對話
            </h2>
            <p className="text-xs text-[#9E978B] mt-1">
              {liturgicalSeason} · 思高本聖言安慰與祈禱指引
            </p>
          </div>
          <div className="flex items-center gap-2">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={onClearChat}
                title="清空對話紀錄"
                className="p-2 rounded-lg text-[#9E978B] hover:text-[#EBE5D8] hover:bg-[#EBE5D8]/8 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉靈修伴侶"
              className="p-2 rounded-lg text-[#9E978B] hover:text-[#EBE5D8] hover:bg-[#EBE5D8]/8 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-6 py-3 border-b border-[#EBE5D8]/8 bg-[#121620]/70 text-xs text-[#9E978B] leading-relaxed">
          對話僅儲存在您的本機裝置。靈修伴侶旨在輔助默想聖言與心靈祈禱，不取代神父的修和聖事（告解）或堂區牧靈關懷。
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {messages.length === 0 ? (
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <p className="font-sacred text-lg text-[#F3E6CA]">
                  願主基督的平安與你同在。
                </p>
                <p className="text-sm text-[#9E978B] leading-relaxed">
                  在入睡前的靜謐時刻，無論是帶著感恩、困惑或疲憊，都可以向主傾訴。您可以點選以下意向，或自由寫下想分享的話：
                </p>
              </div>
              <div className="space-y-2.5">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    disabled={isSending}
                    className="w-full text-left px-4 py-3 rounded-lg border border-[#EBE5D8]/12 bg-[#121620] hover:border-[#D9A74A]/45 text-sm text-[#EBE5D8]/90 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-4 py-3.5 text-sm leading-[1.8] whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-[#1A202E] border border-[#EBE5D8]/12 text-[#EBE5D8]"
                      : "bg-[#121620] border border-[#D9A74A]/25 text-[#F3EBD8] scripture-prose"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))
          )}

          {isSending && (
            <div className="flex justify-start">
              <div className="rounded-xl px-4 py-3 bg-[#121620] border border-[#D9A74A]/20 text-xs text-[#D9A74A]">
                正在靜心聆聽並查考聖言…
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-[#C96868]/40 bg-[#C96868]/10 px-4 py-3 text-xs text-[#F3D4D4]">
              {error}
            </div>
          )}

          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-5 border-t border-[#EBE5D8]/10 bg-[#0B0E14]"
        >
          <div className="flex items-end gap-3">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              rows={2}
              placeholder="寫下今晚想傾訴的祈禱意向或信仰反思…"
              className="flex-1 resize-none rounded-lg border border-[#EBE5D8]/15 bg-[#121620] px-4 py-3 text-sm text-[#EBE5D8] placeholder:text-[#9E978B]/70 focus:outline-none focus:border-[#D9A74A]/60"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              aria-label="傳送訊息"
              className="px-4 py-3 rounded-lg bg-[#D9A74A] text-[#0B0E14] font-medium text-sm hover:bg-[#E5B964] disabled:opacity-45 disabled:cursor-not-allowed transition-colors shrink-0 inline-flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>傳送</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
