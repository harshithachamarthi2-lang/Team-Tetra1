import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, GroceryItem, TranslationDict } from '../types';
import { 
  MessageSquare, Send, Bot, User, Trash2, HelpCircle, 
  Sparkles, RefreshCw, ArrowRight 
} from 'lucide-react';

interface AiChatBotProps {
  inventory: GroceryItem[];
  translation: TranslationDict;
  language: string;
}

export default function AiChatBot({
  inventory,
  translation,
  language
}: AiChatBotProps) {
  // Chat messaging thread
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Initialize with a welcome message on mount
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'msg-welcome',
          sender: 'bot',
          text: translation.aiWelcome,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, [language]);

  // Handle immediate visual auto-scroll bottom when new message arrives
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Send message to Express API backend
  const handleSendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    setErrorText(null);

    // 1. Add User message
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    // Save state
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputValue('');
    setIsTyping(true);

    try {
      // 2. Query our proxy express endpoint `/api/chat`
      // We pass down: current message, conversation history, and live updated catalog!
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: trimmed,
          history: updatedMessages.slice(1).map(m => ({ sender: m.sender, text: m.text })), // skip initial greeting welcome
          inventory: inventory,
          language: language
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP status error ${response.status}`);
      }

      const data = await response.json();

      // 3. Add AI response
      const botMsg: ChatMessage = {
        id: `msg-${Date.now()}-bot`,
        sender: 'bot',
        text: data.text || "I was unable to calculate an answer at this time.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setMessages(prev => [...prev, botMsg]);
    } catch (e: any) {
      console.error("AI chatbot customer service API failed:", e);
      setErrorText("Oops! Our communication node with Srinivas Chamarthi's server general desk was timed out. Running in offline fallback.");
      
      // Offline fallback text computed on current stock
      const offlineMsg = computeOfflineFallback(trimmed);
      setMessages(prev => [...prev, {
        id: `msg-${Date.now()}-offline-bot`,
        sender: 'bot',
        text: offlineMsg,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  // Safe offline fallback logic if server network is busy
  const computeOfflineFallback = (query: string): string => {
    const qLower = query.toLowerCase();
    
    // Search products
    const match = inventory.find(p => {
      const pName = p.name.toLowerCase();
      const pTe = (p.localNames.te || '').toLowerCase();
      const pHi = (p.localNames.hi || '').toLowerCase();
      const pKn = (p.localNames.kn || '').toLowerCase();
      return pName.includes(qLower) || pTe.includes(qLower) || pHi.includes(qLower) || pKn.includes(qLower);
    });

    if (match) {
      const isOut = match.stock === 0;
      return `Offline Info: Yes! We have "${match.name}" in store. Price is ₹${match.price} per ${match.unit}. ${
        isOut 
          ? "Currently OUT of stock but Srinivas-garu is restocking it!" 
          : `Only ${match.stock} ${match.unit}s remain on shelves.`
      }`;
    }

    if (qLower.includes("rice") || qLower.includes("బియ్యం")) {
      return "Offline Info: Sona Masoori Premium Raw Rice (10kg Bag) is available for ₹580 INR, stock: 12 bags on shelves.";
    }
    if (qLower.includes("dal") || qLower.includes("పప్పు")) {
      return "Offline Info: Premium Toor Dal (1kg) is available for ₹165 INR, stock: 45kg available on shelves.";
    }

    return "Service Note: Sri Vasavi AI is temporarily offline. Sona Masoori Rice, Toor Dal, Sunflower Oil, Aashirvaad Atta, and Surf Excel are available. Feel free to browse pricing directly on the Inventory tab! Thank you.";
  };

  const handleClearChat = () => {
    if (confirm("Reset conversation logs with Sri Vasavi Smart Assistant?")) {
      setMessages([
        {
          id: 'msg-welcome-reset',
          sender: 'bot',
          text: translation.aiWelcome,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setErrorText(null);
    }
  };

  // Helper Prompt Chips to speed up query clickings
  const getPromptChips = () => {
    if (language === 'te') {
      return [
        "కందిపప్పు ధర ఎంత?",
        "ఏ సరుకులు అయిపోవచ్చాయి?",
        "వంటకాల తయారీ సలహాలు ఇవ్వండి",
        "ఆశీర్వాద్ గోధుమ పిండి ఉందా?"
      ];
    } else if (language === 'hi') {
      return [
        "तूर दाल की कीमत क्या है?",
        "कम स्टॉक वाले कौन से उत्पाद हैं?",
        "आशीर्वाद आटा स्टॉक में है?",
        "कोई स्वादिष्ट रेसिपी सुझाइए"
      ];
    } else if (language === 'kn') {
      return [
        "ತೊಗರಿ ಬೇಳೆ ದರ ಎಷ್ಟು?",
        "ಖಾಲಿಯಾಗುತ್ತಿರುವ ಸರಕುಗಳು ಯಾವುವು?",
        "ಸ್ವಾದಿಷ್ಟ ಅಡುಗೆ ರೆಸಿಪಿ ತಿಳಿಸಿ",
        "ಗೋಧಿ ಹಿಟ್ಟು ಇದೆಯೇ?"
      ];
    } else {
      return [
        "Is Aashirvaad Atta in stock?",
        "What is the price of Premium Toor Dal?",
        "Any low stock automated alerts?",
        "Recommend a recipe with your Sona Masoori rice"
      ];
    }
  };

  return (
    <div id="ai-chat-main-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white rounded-2xl border border-slate-200. shadow-xs overflow-hidden min-h-[580px] p-5">
      
      {/* Sidebar Suggestions Column */}
      <div id="ai-help-column" className="col-span-1 lg:col-span-4 bg-slate-50 rounded-2xl p-4 border border-slate-200/75 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="text-center md:text-left space-y-1 pb-3 border-b border-slate-200">
            <span className="bg-indigo-50 text-indigo-700 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider font-mono border border-indigo-100/50">Multilingual AI</span>
            <h4 className="text-sm font-extrabold text-slate-900 mt-1">{translation.aiBotName}</h4>
            <p className="text-xs text-slate-400 leading-relaxed">Powered by server-side Gemini 3.5 Flash for authentic localized assistance.</p>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest font-mono block">Suggested Questions</span>
            <div id="quick-prompt-chips" className="flex flex-wrap lg:flex-col gap-2">
              {getPromptChips().map((chip, index) => (
                <button
                  key={index}
                  onClick={() => handleSendMessage(chip)}
                  className="bg-white border hover:border-indigo-600 hover:bg-indigo-50/50 text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 transition cursor-pointer shadow-3xs"
                >
                  {chip} <span className="text-indigo-600 font-extrabold ml-1 font-mono">→</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Catalog Statistics overview inside chat side pane */}
        <div className="bg-white p-3 rounded-xl border border-slate-200 text-slate-500 text-xs mt-4 pb-2 shadow-3xs">
          <h5 className="font-extrabold text-[10px] text-slate-400 uppercase tracking-widest font-mono pb-1 border-b mb-1.5 flex items-center justify-between">
            <span>LIVE SYNCED CATALOG</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          </h5>
          <p className="text-[11px] leading-relaxed">
            The AI chatbot reads live pricing & stock levels. If owner <span className="font-bold text-slate-750">Srinivas Chamarthi</span> changes pricing, the bot is updated instantly!
          </p>
        </div>
      </div>

      {/* Main Messaging Interface Area */}
      <div id="ai-chat-workspace" className="col-span-1 lg:col-span-8 flex flex-col justify-between h-[520px] bg-slate-50/50 rounded-2xl p-4 border border-slate-200 relative">
        
        {/* Chat Widget Header Bar */}
        <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-slate-200 shadow-3xs absolute top-3 left-3 right-3 z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-extrabold text-slate-950 leading-none">{translation.aiBotName}</h4>
              <span className="text-[9.5px] text-emerald-600 font-bold flex items-center gap-0.5 mt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
                Live Assistant Connected
              </span>
            </div>
          </div>

          <button
            onClick={handleClearChat}
            className="p-1.5 hover:bg-neutral-100 text-slate-400 hover:text-red-500 rounded-xl transition shrink-0 cursor-pointer"
            title="Reset history logs"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable messages container */}
        <div id="chat-messages-scroll" className="flex-1 overflow-y-auto pt-16 pb-4 px-2 space-y-4">
          
          {messages.map((m) => {
            const isBot = m.sender === 'bot';
            
            return (
              <div
                key={m.id}
                className={`flex gap-2.5 max-w-[85%] ${isBot ? 'mr-auto items-start' : 'ml-auto items-start justify-end flex-row-reverse'}`}
              >
                {/* Avatar Icon */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border mt-1 select-none ${
                  isBot ? 'bg-indigo-50 border-indigo-100 text-indigo-700' : 'bg-slate-900 border-slate-950 text-white'
                }`}>
                  {isBot ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                </div>

                {/* Message Bubble box */}
                <div className="space-y-1">
                  <div className={`p-3 rounded-2xl shadow-3xs font-sans text-xs leading-relaxed ${
                    isBot 
                      ? 'bg-white text-slate-805 border border-slate-200 rounded-tl-none' 
                      : 'bg-indigo-600 text-white rounded-tr-none'
                  }`}>
                    {/* Render newlines beautifully for lists and recipes */}
                    <p className="whitespace-pre-line">{m.text}</p>
                  </div>
                  
                  {/* Timestamp label */}
                  <span className={`text-[9.5px] text-slate-400 block font-mono ${!isBot && 'text-right'}`}>
                    {m.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Typing visual indicator bubble */}
          {isTyping && (
            <div className="flex gap-2.5 items-start mr-auto">
              <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-850 flex items-center justify-center animate-bounce">
                <Bot className="w-3.5 h-3.5" />
              </div>
              <div className="bg-white text-slate-705 border p-3 rounded-xl rounded-tl-none shadow-3xs flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce delay-75" />
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce delay-150" />
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce delay-300" />
              </div>
            </div>
          )}

          {/* Error notifications warnings */}
          {errorText && (
            <div className="bg-red-50 text-red-700 border border-red-150 p-2 text-[10px] rounded text-center font-bold font-mono">
              {errorText}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Message Input text field form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputValue);
          }}
          className="bg-white p-2 rounded-xl border border-slate-205 shadow-3xs flex items-center gap-2 mt-2"
        >
          <input
            id="chat-user-input"
            type="text"
            placeholder={translation.aiPlaceholder}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="flex-1 text-xs px-3 py-2.5 focus:outline-none text-slate-800"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isTyping}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg p-2.5 flex items-center justify-center transition disabled:bg-slate-100 disabled:text-slate-350 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

    </div>
  );
}
