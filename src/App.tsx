import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, Trash2, Clock, CheckCircle2, XCircle, AlertCircle, 
  ExternalLink, Share2, Moon, Sun, Info, MessageSquare, 
  Mic, Volume2, Upload, Link as LinkIcon, Menu, X, Trash
} from "lucide-react";
import Markdown from "react-markdown";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { verifyNews, type VerificationResult } from "./lib/gemini";
import { IceCubeLoader, DiamondLoader } from "./components/Loaders";
import { NotFoundUI } from "./components/NotFoundUI";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SearchHistory {
  id: string;
  query: string;
  result: VerificationResult;
  timestamp: number;
}

export default function App() {
  const [headline, setHeadline] = useState("");
  const [content, setContent] = useState("");
  const [url, setUrl] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [history, setHistory] = useState<SearchHistory[]>([]);
  const [darkMode, setDarkMode] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    const savedHistory = localStorage.getItem("veritrust_history");
    if (savedHistory) setHistory(JSON.parse(savedHistory));

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const saveHistory = (newEntry: SearchHistory) => {
    const updated = [newEntry, ...history].slice(0, 50);
    setHistory(updated);
    localStorage.setItem("veritrust_history", JSON.stringify(updated));
  };

  const deleteHistory = (id: string) => {
    const updated = history.filter(h => h.id !== id);
    setHistory(updated);
    localStorage.setItem("veritrust_history", JSON.stringify(updated));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("veritrust_history");
  };

  const handleVerify = async () => {
    if (isOffline) return;
    if (!headline && !content && !url && !image) return;

    setLoading(true);
    setResult(null);

    const res = await verifyNews({ headline, content, url, image: image?.split(",")[1] });
    setResult(res);
    setLoading(false);

    saveHistory({
      id: Date.now().toString(),
      query: headline || url || content?.slice(0, 50) || "Image Search",
      result: res,
      timestamp: Date.now(),
    });
  };

  const handleVerifyNext = () => {
    setHeadline("");
    setContent("");
    setUrl("");
    setImage(null);
    setResult(null);
  };

  const loadFromHistory = (h: SearchHistory) => {
    setResult(h.result);
    setHeadline(h.query);
    setSidebarOpen(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const startSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setHeadline(transcript);
    };
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const speakResult = (text: string) => {
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    synth.speak(utterance);
  };

  const shareResult = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'VeriTrust Verification',
          text: `Check this news verification: ${result?.status}. Powered by VeriTrust.`,
          url: window.location.href,
        });
      } catch (err) {
        console.error("Share failed:", err);
      }
    }
  };

  return (
    <div className={cn("min-h-screen font-sans transition-colors duration-500", darkMode ? "bg-black text-rose-50" : "bg-rose-50/10 text-black")}>
      {/* Navigation */}
      <nav className="h-16 flex items-center justify-between px-6 glass fixed w-full top-0 z-50">
        <div className="flex items-center gap-2">
          <button onClick={() => setSidebarOpen(true)} className="p-2 hover:bg-white/10 rounded-full">
            <Menu className="w-5 h-5 text-[#b76e79]" />
          </button>
          <h1 className="text-xl font-bold tracking-tighter text-[#b76e79]">VERITRUST</h1>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setDarkMode(!darkMode)} className="p-2 hover:bg-white/10 rounded-full transition-all">
            {darkMode ? <Sun className="w-5 h-5 text-rose-200" /> : <Moon className="w-5 h-5 text-[#b76e79]" />}
          </button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#b76e79] to-rose-300" />
        </div>
      </nav>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto pt-24 pb-12 px-6">
        <header className="text-center mb-12">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-block p-1 px-3 rounded-full bg-[#b76e79]/10 text-[#b76e79] text-xs font-bold tracking-widest uppercase mb-4 border border-[#b76e79]/20"
          >
            AI-POWERED TRUTH ENGINE
          </motion.div>
          <h2 className="text-[70px] leading-[40px] font-bold tracking-tighter mb-4 font-[Verdana] text-right [border-style:groove] border-4 rounded-[3px] bg-black">
            Verify the <span className="text-[#b76e79]">Unverified.</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            Cross-reference headlines, content, URLs and images against a global network of trusted news sources. No guesses, just ground truth.
          </p>
        </header>

        {/* Input Card */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="glass-rosegold bg-[#483237] rounded-3xl p-6 md:p-8 mb-8 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#b76e79]/5 blur-[100px] -mr-32 -mt-32 transition-all duration-1000 group-focus-within:bg-[#b76e79]/10" />
          
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.1
                }
              }
            }}
            className="space-y-6"
          >
            <motion.div 
              variants={{
                hidden: { opacity: 0, x: -20 },
                visible: { opacity: 1, x: 0 }
              }}
              className="relative"
            >
              <input
                type="text"
                placeholder="News Headline..."
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full bg-transparent border-b border-white/10 py-4 text-xl text-[#e28989] outline-none focus:border-[#b76e79] focus:shadow-[0_1px_0_0_#b76e79] transition-all duration-300 placeholder:text-gray-600"
              />
              <div className="absolute right-0 bottom-4 flex gap-2">
                <button 
                  onClick={startSpeechRecognition}
                  className={cn("p-2 rounded-full transition-all duration-300", isListening ? "bg-red-500 text-white scale-110 shadow-lg shadow-red-500/30" : "hover:bg-white/10 text-[#b76e79] hover:scale-110")}
                >
                  <Mic className="w-5 h-5" />
                </button>
              </div>
            </motion.div>

            <motion.div
              variants={{
                hidden: { opacity: 0, x: -20 },
                visible: { opacity: 1, x: 0 }
              }}
            >
              <textarea
                placeholder="Full content (optional)..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full bg-transparent border-b border-white/10 py-2 min-h-[100px] outline-none focus:border-[#b76e79] focus:shadow-[0_1px_0_0_#b76e79] transition-all duration-300 placeholder:text-gray-600 resize-none"
              />
            </motion.div>

            <motion.div 
              variants={{
                hidden: { opacity: 0, y: 10 },
                visible: { opacity: 1, y: 0 }
              }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div className="relative group/input">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 transition-colors group-focus-within/input:text-[#b76e79]">
                  <LinkIcon className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  placeholder="Paste News URL..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-[#b76e79] focus:bg-[#b76e79]/5 transition-all duration-300 placeholder:text-gray-700"
                />
              </div>
              
              <div className="relative">
                <input
                  type="file"
                  id="image-upload"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <label 
                  htmlFor="image-upload"
                  className={cn(
                    "flex items-center gap-2 w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 cursor-pointer hover:bg-white/10 hover:border-[#b76e79]/30 transition-all duration-300",
                    image && "text-[#b76e79] border-[#b76e79]/30 bg-[#b76e79]/5"
                  )}
                >
                  <Upload className="w-4 h-4" />
                  <span className="truncate">{image ? "Image Selected" : "Upload News Image (OCR)"}</span>
                </label>
              </div>
            </motion.div>

            <motion.button
              variants={{
                hidden: { opacity: 0, scale: 0.95 },
                visible: { opacity: 1, scale: 1 }
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleVerify}
              disabled={loading || isOffline}
              className={cn(
                "w-full py-4 rounded-2xl font-bold tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-[#b76e79]/10",
                loading ? "bg-gray-800" : "bg-[#b76e79] hover:bg-[#8a525b] text-white hover:shadow-[#b76e79]/20"
              )}
            >
              {loading ? <DiamondLoader /> : <><Search className="w-5 h-5" /> VERIFY NOW</>}
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Loading/Result Area */}
        <AnimatePresence mode="wait">
          {loading && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="py-12 flex flex-col items-center justify-center"
            >
              <IceCubeLoader isOffline={isOffline} />
            </motion.div>
          )}

          {result && !loading && (
            <motion.div 
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "glass rounded-3xl p-8 border-l-8",
                result.status === "REAL" ? "border-green-400" : 
                result.status === "FAKE" ? "border-red-400" : "border-gray-400"
              )}
            >
              <div className="flex flex-col md:flex-row justify-between items-start gap-8">
                <div className="flex-1 w-full">
                  <div className="flex items-center gap-4 mb-6">
                    <div className={cn(
                      "p-3 rounded-2xl",
                      result.status === "REAL" ? "bg-green-400/10 text-green-400" : 
                      result.status === "FAKE" ? "bg-red-400/10 text-red-400" : "bg-gray-400/10 text-gray-400"
                    )}>
                      {result.status === "REAL" ? <CheckCircle2 className="w-8 h-8" /> : 
                       result.status === "FAKE" ? <XCircle className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
                    </div>
                    <div>
                      <h3 className="result-text text-3xl">{result.status}</h3>
                      <p className="text-gray-400 text-sm tracking-widest uppercase">Verification Status</p>
                    </div>
                    <div className="ml-auto">
                       <button onClick={() => speakResult(`${result.status}. ${result.explanation}`)} className="p-2 hover:bg-white/10 rounded-full">
                         <Volume2 className="w-5 h-5 text-[#b76e79]" />
                       </button>
                    </div>
                  </div>

                  <div className="mb-8">
                    <div className="flex justify-between mb-2">
                       <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Credibility Score</span>
                       <span className={cn("text-xs font-bold", result.confidence > 70 ? "text-green-400" : "text-red-400")}>{result.confidence}%</span>
                    </div>
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${result.confidence}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className={cn(
                          "h-full",
                          result.status === "REAL" ? "bg-green-400" : 
                          result.status === "FAKE" ? "bg-red-400" : "bg-gray-400"
                        )}
                      />
                    </div>
                  </div>

                  <div className="markdown-body">
                    <Markdown>{result.explanation}</Markdown>
                  </div>

                  {result.status === "FAKE" && result.mismatchedClaims && result.mismatchedClaims.length > 0 && (
                    <div className="mt-8">
                      <h4 className="text-red-400 font-bold text-sm uppercase tracking-widest mb-4">Why this is fake?</h4>
                      <div className="space-y-4">
                        {result.mismatchedClaims.map((item, i) => (
                          <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/5 border border-white/5 rounded-2xl overflow-hidden">
                            <div className="p-4 bg-red-400/5">
                              <span className="text-[10px] text-red-400 font-bold uppercase tracking-widest block mb-1">Claimed</span>
                              <p className="text-sm text-gray-400 font-medium italic line-through decoration-red-400/50">"{item.claim}"</p>
                            </div>
                            <div className="p-4 bg-green-400/5">
                              <span className="text-[10px] text-green-400 font-bold uppercase tracking-widest block mb-1">Verified Truth</span>
                              <p className="text-sm text-gray-300 font-medium">"{item.reality}"</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {result.corrections && (
                    <div className="mt-8 p-6 bg-red-400/5 border border-red-400/20 rounded-2xl">
                      <h4 className="text-red-400 font-bold text-sm uppercase tracking-widest mb-2">Correction Information</h4>
                      <p className="text-sm text-gray-300">{result.corrections}</p>
                    </div>
                  )}

                  <div className="mt-8">
                    <h4 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-4">Verified Sources</h4>
                    <div className="flex flex-wrap gap-2">
                      {result.sources.map((source, i) => (
                        <a 
                          key={i} 
                          href={source.url} 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-2 rounded-xl text-xs hover:bg-[#b76e79]/20 hover:border-[#b76e79]/30 transition-all"
                        >
                          {source.title} <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 pt-6 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
                 <div className="flex gap-4">
                   <button onClick={shareResult} className="flex items-center gap-2 p-3 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold text-[#b76e79] uppercase tracking-widest transition-all">
                     <Share2 className="w-4 h-4" /> Share
                   </button>
                   <button onClick={() => speakResult(`Status: ${result.status}. ${result.explanation}`)} className="flex items-center gap-2 p-3 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold text-[#b76e79] uppercase tracking-widest transition-all">
                     <Volume2 className="w-4 h-4" /> Listen
                   </button>
                 </div>
                 
                 <div className="flex gap-2 w-full md:w-auto">
                   <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleVerifyNext}
                    className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3 bg-[#b76e79] hover:bg-[#8a525b] rounded-xl text-xs font-bold text-white uppercase tracking-widest transition-all shadow-lg shadow-[#b76e79]/20"
                   >
                     New Search <Search className="w-4 h-4" />
                   </motion.button>
                 </div>
              </div>
            </motion.div>
          )}

          {result?.status === "NOT_FOUND" && !loading && (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center">
               <NotFoundUI />
               <button 
                onClick={handleVerifyNext}
                className="mt-4 px-8 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold text-gray-400 uppercase tracking-widest transition-all"
               >
                 Try Another Search
               </button>
             </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* History Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60]"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              className="fixed left-0 top-0 bottom-0 w-80 bg-black border-r border-white/10 z-[70] flex flex-col"
            >
              <div className="p-6 flex items-center justify-between border-b border-white/10">
                <h2 className="text-xl font-bold text-[#b76e79]">History</h2>
                <button onClick={() => setSidebarOpen(false)} className="p-2 hover:bg-white/10 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <AnimatePresence initial={false}>
                  {history.map((h, i) => (
                    <motion.div 
                      key={h.id} 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95, filter: "blur(4px)" }}
                      transition={{ 
                        type: "spring",
                        stiffness: 300,
                        damping: 30,
                        delay: i * 0.05 
                      }}
                      onClick={() => loadFromHistory(h)}
                      whileHover={{ 
                        scale: 1.03, 
                        translateX: 6,
                        transition: { duration: 0.2 }
                      }}
                      className="glass p-4 rounded-2xl group relative cursor-pointer border border-white/5 hover:border-[#b76e79]/50 hover:bg-[#b76e79]/10 transition-all duration-300 shadow-sm hover:shadow-[0_0_20px_rgba(183,110,121,0.2)]"
                    >
                      <div className="flex justify-between items-start mb-2">
                         <span className={cn(
                           "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest transition-colors duration-300",
                           h.result.status === "REAL" ? "bg-green-400/20 text-green-400 group-hover:bg-green-400/40" :
                           h.result.status === "FAKE" ? "bg-red-400/20 text-red-400 group-hover:bg-red-400/40" : "bg-gray-400/20 text-gray-400 group-hover:bg-gray-400/40"
                         )}>
                           {h.result.status}
                         </span>
                         <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteHistory(h.id);
                          }} 
                          className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-400/10 hover:text-red-400 rounded-full transition-all duration-300 transform hover:rotate-12"
                         >
                           <Trash className="w-3.5 h-3.5" />
                         </button>
                      </div>
                      <p className="text-sm font-medium line-clamp-2 mb-1 group-hover:text-white transition-colors">{h.query}</p>
                      <p className="text-[10px] text-gray-500 uppercase tracking-tighter flex items-center gap-1 group-hover:text-[#b76e79]/70 transition-colors">
                        <Clock className="w-2.5 h-2.5" /> {new Date(h.timestamp).toLocaleString()}
                      </p>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {history.length === 0 && (
                  <div className="text-center py-12">
                    <Clock className="w-8 h-8 text-gray-800 mx-auto mb-2" />
                    <p className="text-gray-600 text-sm">No recent scans</p>
                  </div>
                )}
              </div>

              {history.length > 0 && (
                <div className="p-4 border-t border-white/10">
                  <button 
                    onClick={clearHistory}
                    className="w-full py-3 rounded-xl border border-red-400/20 text-red-400 text-xs font-bold uppercase tracking-widest hover:bg-red-400/10 transition-all flex items-center justify-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" /> Clear All History
                  </button>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Static Info Sections (Help/FAQ) */}
      <footer className="max-w-4xl mx-auto px-6 pb-24 border-t border-white/10 pt-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
           <div>
             <h4 className="font-bold mb-4 flex items-center gap-2 text-[#b76e79]"><Info className="w-4 h-4" /> FAQ</h4>
             <div className="space-y-4 text-xs text-gray-500">
               <details className="cursor-pointer group">
                 <summary className="font-medium text-gray-300 group-hover:text-[#b76e79]">How does verification work?</summary>
                 <p className="mt-2 pl-2 border-l border-[#b76e79]/30">We use Google Search Grounding to cross-reference your input with reputable news agencies like BBC, Reuters, and AP.</p>
               </details>
               <details className="cursor-pointer group">
                  <summary className="font-medium text-gray-300 group-hover:text-[#b76e79]">What sources are trusted?</summary>
                  <p className="mt-2 pl-2 border-l border-[#b76e79]/30">Mainstream international agencies, verified fact-checking organizations (IFCN members), and primary governmental outlets.</p>
               </details>
             </div>
           </div>
           
           <div className="md:col-span-2">
              <h4 className="font-bold mb-4 flex items-center gap-2 text-[#b76e79]"><MessageSquare className="w-4 h-4" /> Support</h4>
              <div className="glass p-6 rounded-2xl">
                 <form className="space-y-4">
                    <input type="email" placeholder="Your Email" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm outline-none focus:border-[#b76e79]" />
                    <textarea placeholder="How can we help?" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm outline-none focus:border-[#b76e79] min-h-[80px]" />
                    <button className="w-full py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold uppercase tracking-widest transition-all">Submit Feedback</button>
                 </form>
              </div>
           </div>
        </div>
      </footer>
    </div>
  );
}
