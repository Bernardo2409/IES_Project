import { useState, useRef, useEffect } from "react";
import { 
  MessageCircle, 
  X, 
  Send, 
  Bot, 
  User,
  Minus,
  Maximize2,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "./ui/button";

interface Message {
  id: string;
  text: string;
  sender: "bot" | "user";
  timestamp: Date;
}

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Olá! Sou o assistente virtual do EvoBlast. Como posso ajudar na sua jornada de saúde hoje?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: input,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Simulate bot response
    setTimeout(() => {
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: getBotResponse(input),
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 1500);
  };

  const getBotResponse = (query: string): string => {
    const q = query.toLowerCase();
    if (q.includes("passos") || q.includes("steps")) 
      return "Pode ver o seu progresso de passos no Dashboard principal ou na página de Progresso Semanal. O seu objetivo atual é de 10.000 passos por dia!";
    if (q.includes("sono") || q.includes("sleep"))
      return "A monitorização do sono mostra que teve uma média de 7h15m na última semana. Tente manter um horário regular para melhorar a sua recuperação.";
    if (q.includes("batimento") || q.includes("heart"))
      return "O seu batimento cardíaco em repouso está nos 65 BPM, o que é excelente. Durante o exercício, evite ultrapassar os 160 BPM.";
    if (q.includes("olá") || q.includes("hello") || q.includes("oi"))
      return "Olá! Sou o seu assistente EvoBlast. Posso ajudar com informações sobre os seus treinos, sono, nutrição ou métricas de saúde.";
    return "Interessante! Como assistente EvoBlast, recomendo que acompanhe essas métricas regularmente. Gostaria de ver o seu relatório semanal?";
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && !isMinimized && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 w-[380px] h-[520px] bg-white rounded-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-[#F1F3F5] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#98D17B] p-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">EvoBot</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    <span className="text-[10px] font-medium opacity-90">Sempre Online</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => setIsMinimized(true)}
                  className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F8F9FA]/50">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`flex gap-2 max-w-[80%] ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      msg.sender === "user" ? "bg-[#333333]" : "bg-[#98D17B]"
                    }`}>
                      {msg.sender === "user" ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
                    </div>
                    <div className={`p-3 rounded-2xl text-sm ${
                      msg.sender === "user" 
                        ? "bg-[#333333] text-white rounded-tr-none" 
                        : "bg-white text-[#333333] border border-[#E9ECEF] rounded-tl-none shadow-sm"
                    }`}>
                      {msg.text}
                      <div className={`text-[10px] mt-1 opacity-50 ${msg.sender === "user" ? "text-right" : "text-left"}`}>
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="flex gap-2 items-center bg-white border border-[#E9ECEF] p-3 rounded-2xl rounded-tl-none shadow-sm">
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-[#98D17B] rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-[#98D17B] rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="w-1.5 h-1.5 bg-[#98D17B] rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-4 bg-white border-t border-[#F1F3F5] flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Escreva a sua mensagem..."
                className="flex-1 bg-[#F8F9FA] border border-[#E9ECEF] rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#98D17B] transition-colors"
              />
              <Button 
                type="submit"
                size="icon"
                className="bg-[#98D17B] hover:bg-[#86c06a] rounded-xl shrink-0"
              >
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <div className="flex flex-col items-end gap-3">
        {isMinimized && isOpen && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={() => setIsMinimized(false)}
            className="bg-white border border-[#E9ECEF] px-4 py-2 rounded-full shadow-lg text-sm font-semibold text-[#333333] flex items-center gap-2 hover:bg-[#F8F9FA] transition-all"
          >
            <Maximize2 className="w-4 h-4 text-[#98D17B]" />
            EvoBot Minimizado
          </motion.button>
        )}
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            if (!isOpen) setIsOpen(true);
            setIsMinimized(false);
          }}
          className={`w-14 h-14 rounded-full shadow-[0_10px_30px_rgba(152,209,123,0.4)] flex items-center justify-center transition-all duration-300 ${
            isOpen ? "bg-[#333333]" : "bg-[#98D17B]"
          }`}
        >
          {isOpen ? <X className="text-white w-6 h-6" /> : (
            <div className="relative">
              <MessageCircle className="text-white w-6 h-6" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 border-2 border-[#98D17B] rounded-full" />
            </div>
          )}
        </motion.button>
        
        {!isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white px-4 py-2 rounded-2xl shadow-xl border border-[#F1F3F5] mr-2"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#98D17B]" />
              <p className="text-[13px] font-bold text-[#333333]">Dúvidas sobre a sua saúde?</p>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
