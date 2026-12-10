import { useState } from "react";
import { MessageCircle, X, Send, Bot } from "lucide-react";
import api from "@/api/api";

export default function LogiAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    { role: "bot", text: "Hello! Main Logi Assistant hoon 🤖 Mujhse puchho - 'Kitne shipments hain?', 'Kitne delivered hain?'" }
  ]);

  const send = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = input;
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setInput("");
    setLoading(true);
    try {
      const res = await api.post("/ai/chat", { message: userMsg });
      const reply = res.data.data?.reply || "Samajh nahi aaya, phir se puchho!";
      setMessages((prev) => [...prev, { role: "bot", text: reply }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: "bot", text: "Server se connect nahi ho raha. Backend chal raha hai na?" }]);
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions = [
    "Kitne shipments hain?",
    "Kitne delivered hain?",
    "Kitne vehicles hain?",
  ];

  return (
    <>
      {/* Floating Button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-lg hover:bg-[#1D4ED8]"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      )}

      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-5 right-5 z-50 flex h- w- max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border bg-white shadow-2xl dark:bg-[#1E293B]">
          {/* Header */}
          <div className="flex items-center justify-between bg-[#2563EB] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              <div>
                <div className="text-sm font-bold">Logi Assistant</div>
                <div className="text- opacity-80">AI • Real Data</div>
              </div>
            </div>
            <button onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${m.role === 'user' ? 'bg-[#2563EB] text-white' : 'bg-gray-100 dark:bg-[#334155] dark:text-white'}`}>
                  {m.text}
                </div>
              </div>
            ))}
            {loading && <div className="text-xs text-gray-500">Logi Assistant likh raha hai...</div>}
          </div>

          {/* Quick Questions */}
          <div className="flex gap-2 overflow-x-auto px-4 pb-2">
            {quickQuestions.map((q) => (
              <button key={q} onClick={() => { setInput(q); }} className="shrink-0 rounded-full border px-3 py-1 text-xs hover:bg-gray-100 dark:hover:bg-[#334155]">
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form onSubmit={send} className="flex gap-2 border-t p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Puchho - Kitne shipments hain?"
              className="flex-1 rounded-lg border px-3 py-2 text-sm outline-none dark:bg-[#0F172A] dark:text-white"
            />
            <button type="submit" className="rounded-lg bg-[#2563EB] px-3 py-2 text-white">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}