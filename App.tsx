import React, { useState, useRef } from 'react';
import { generatePoem } from './services/gemini';
import { PoemResponse, PoetryStyle, PoemRequest } from './types';
import { PoemCard } from './components/PoemCard';
import { LoadingInk } from './components/LoadingInk';
import { Sparkles, Feather, Send, Settings, Download, Upload, History, X } from 'lucide-react';

const App: React.FC = () => {
  // Core Input State
  const [topic, setTopic] = useState('ولادة الامام المهدي (عجل الله فرجه)');
  const [style, setStyle] = useState<string>(PoetryStyle.WIJDANI);
  const [structure, setStructure] = useState('مقطعين، شعر عمودي موزون');
  
  // Advanced Settings State
  const [showSettings, setShowSettings] = useState(false);
  const [rhyme, setRhyme] = useState('');
  const [creativity, setCreativity] = useState<PoemRequest['creativity']>('balanced');

  // App State
  const [poem, setPoem] = useState<PoemResponse | null>(null);
  const [history, setHistory] = useState<PoemResponse[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Hidden file input ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic || !style) return;

    setLoading(true);
    setError(null);
    
    try {
      const result = await generatePoem({ 
        topic, 
        style, 
        structure,
        rhyme: rhyme.trim() || undefined,
        creativity
      });
      setPoem(result);
      setHistory(prev => [result, ...prev]);
    } catch (err) {
      setError('حدث خطأ أثناء استدعاء الإلهام الشعري. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportData = () => {
    if (history.length === 0) {
      alert("لا يوجد سجل لتصديره.");
      return;
    }
    const dataStr = JSON.stringify({ poems: history, version: 1 }, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bayan_poems_backup_${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.poems && Array.isArray(json.poems)) {
          // Merge history, avoiding duplicates by ID
          const newPoems = json.poems as PoemResponse[];
          setHistory(prev => {
            const existingIds = new Set(prev.map(p => p.id));
            const uniqueNewPoems = newPoems.filter(p => !existingIds.has(p.id));
            return [...uniqueNewPoems, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          });
          alert(`تم استيراد ${newPoems.length} قصيدة بنجاح.`);
        } else {
          alert("تنسيق الملف غير صالح.");
        }
      } catch (err) {
        alert("فشل في قراءة الملف.");
      }
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  const loadFromHistory = (p: PoemResponse) => {
    setPoem(p);
    setShowHistory(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-midnight text-slate-200 font-sans selection:bg-islamic-gold selection:text-midnight pb-20">
      {/* Decorative Background */}
      <div className="fixed top-0 left-0 w-full h-96 bg-gradient-to-b from-deep-teal/20 to-transparent pointer-events-none"></div>
      
      {/* Hidden File Input for Import */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept=".json" 
        className="hidden" 
      />

      {/* Header */}
      <header className="relative pt-8 pb-8 px-4 flex flex-col md:flex-row items-center justify-between max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-4 md:mb-0">
           <div className="p-2 bg-slate-800/50 rounded-full border border-islamic-gold/20">
             <Feather className="text-islamic-gold w-6 h-6" />
           </div>
           <div>
             <h1 className="text-2xl font-rakkas text-islamic-gold tracking-wide">بيان للبلاغة</h1>
             <p className="text-xs text-slate-500 font-kufi">Divine Poetics AI</p>
           </div>
        </div>

        {/* Data Actions */}
        <div className="flex gap-2">
          <button 
            onClick={handleExportData}
            className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-kufi text-slate-300 transition-colors border border-slate-700 hover:border-islamic-gold/50"
            title="تصدير السجل"
          >
            <Download size={14} />
            <span className="hidden sm:inline">تصدير</span>
          </button>
          <button 
            onClick={handleImportClick}
            className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-kufi text-slate-300 transition-colors border border-slate-700 hover:border-islamic-gold/50"
            title="استيراد سجل"
          >
            <Upload size={14} />
            <span className="hidden sm:inline">استيراد</span>
          </button>
          <button 
             onClick={() => setShowHistory(true)}
             className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-kufi text-islamic-gold transition-colors border border-islamic-gold/30 relative"
          >
            <History size={14} />
            <span className="hidden sm:inline">المكتبة</span>
            {history.length > 0 && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
            )}
          </button>
        </div>
      </header>

      <main className="container mx-auto px-4 max-w-4xl relative z-10">
        
        {/* Input Section */}
        <section className="bg-slate-900/80 border border-slate-700 rounded-2xl p-6 shadow-xl backdrop-blur-sm transition-all duration-500">
          <form onSubmit={handleGenerate} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Topic */}
              <div className="col-span-2">
                <label className="block text-islamic-gold text-sm font-bold font-kufi mb-2">موضوع القصيدة</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-slate-800 border-2 border-slate-700 focus:border-islamic-gold rounded-lg px-4 py-3 text-white placeholder-slate-500 transition-all font-amiri text-lg outline-none"
                  placeholder="مثال: الشوق، المطر، مدح النبي..."
                />
              </div>

              {/* Style */}
              <div>
                <label className="block text-islamic-gold text-sm font-bold font-kufi mb-2">الأسلوب</label>
                <div className="relative">
                  <select
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    className="w-full bg-slate-800 border-2 border-slate-700 focus:border-islamic-gold rounded-lg px-4 py-3 text-white appearance-none font-kufi outline-none cursor-pointer"
                  >
                    {Object.values(PoetryStyle).map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                </div>
              </div>

               {/* Structure */}
               <div>
                <label className="block text-islamic-gold text-sm font-bold font-kufi mb-2">الهيكل</label>
                <input
                  type="text"
                  value={structure}
                  onChange={(e) => setStructure(e.target.value)}
                  className="w-full bg-slate-800 border-2 border-slate-700 focus:border-islamic-gold rounded-lg px-4 py-3 text-white placeholder-slate-500 transition-all font-kufi text-sm outline-none"
                  placeholder="مثال: 5 أبيات، مقطوعة..."
                />
              </div>
            </div>

            {/* Advanced Settings Toggle */}
            <div className="border-t border-slate-800 pt-4">
               <button 
                 type="button"
                 onClick={() => setShowSettings(!showSettings)}
                 className="flex items-center gap-2 text-slate-400 hover:text-islamic-gold text-sm font-kufi transition-colors"
               >
                 <Settings size={16} />
                 <span>إعدادات إبداعية متقدمة</span>
                 <span className={`transform transition-transform ${showSettings ? 'rotate-180' : ''}`}>▼</span>
               </button>

               {/* Collapsible Settings */}
               <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 mt-4 transition-all duration-300 overflow-hidden ${showSettings ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
                  <div>
                    <label className="block text-slate-400 text-xs font-bold font-kufi mb-2">حرف القافية (اختياري)</label>
                    <input
                      type="text"
                      maxLength={1}
                      value={rhyme}
                      onChange={(e) => setRhyme(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 focus:border-islamic-gold rounded-lg px-4 py-2 text-white placeholder-slate-600 transition-all font-amiri text-center text-lg outline-none"
                      placeholder="م، ل، ر..."
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-xs font-bold font-kufi mb-2">مستوى الخيال</label>
                    <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
                      {(['conservative', 'balanced', 'imaginative'] as const).map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setCreativity(level)}
                          className={`flex-1 py-1 rounded text-xs font-kufi transition-colors ${
                            creativity === level 
                            ? 'bg-islamic-gold text-midnight font-bold' 
                            : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {level === 'conservative' && 'موزون تقليدي'}
                          {level === 'balanced' && 'متزن'}
                          {level === 'imaginative' && 'خيال جامح'}
                        </button>
                      ))}
                    </div>
                  </div>
               </div>
            </div>

            {/* Generate Button */}
            <div className="pt-2 flex justify-center">
              <button
                type="submit"
                disabled={loading || !topic}
                className={`
                  group relative px-10 py-3 rounded-full font-kufi font-bold text-lg
                  flex items-center gap-3 transition-all duration-300 shadow-[0_0_15px_rgba(212,175,55,0.1)]
                  ${loading 
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-islamic-gold-dark to-islamic-gold text-midnight hover:shadow-[0_0_25px_rgba(212,175,55,0.5)] hover:scale-105 active:scale-95'}
                `}
              >
                {loading ? 'جاري النظم...' : 'أنشئ القصيدة'}
                {!loading && <Send size={18} className="transform rotate-180 group-hover:translate-x-1 transition-transform" />}
              </button>
            </div>

          </form>
        </section>

        {/* Output Section */}
        <section className="min-h-[200px] mt-8 pb-12">
          {loading && <LoadingInk />}
          
          {error && (
             <div className="bg-red-900/20 border border-red-500/30 text-red-200 p-4 rounded-lg text-center font-kufi animate-fade-in">
               {error}
             </div>
          )}

          {poem && !loading && (
            <PoemCard poem={poem} />
          )}
          
          {!poem && !loading && !error && (
            <div className="text-center text-slate-600 mt-12 flex flex-col items-center">
              <Sparkles className="w-12 h-12 text-slate-700 mb-4 opacity-50" />
              <p className="italic font-amiri text-lg opacity-50">«الشعر ديوان العرب»</p>
              <p className="text-sm font-kufi text-slate-500 mt-2">ابدأ بكتابة موضوع لتوليد أبيات فريدة</p>
            </div>
          )}
        </section>

      </main>

      {/* History Sidebar / Modal */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-slate-900 h-full border-l border-islamic-gold/20 shadow-2xl flex flex-col animate-slide-in-right">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
              <h2 className="text-xl font-rakkas text-islamic-gold">المكتبة الشعرية</h2>
              <button 
                onClick={() => setShowHistory(false)}
                className="p-1 rounded-full hover:bg-slate-700 text-slate-400 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {history.length === 0 ? (
                <div className="text-center text-slate-500 mt-20 font-kufi">
                  لا توجد قصائد محفوظة بعد.<br/>
                  القصائد التي تنشئها ستظهر هنا.
                </div>
              ) : (
                history.map((p) => (
                  <div 
                    key={p.id}
                    onClick={() => loadFromHistory(p)}
                    className="p-4 rounded-lg bg-slate-800 border border-slate-700 hover:border-islamic-gold/50 cursor-pointer transition-all hover:bg-slate-750 group"
                  >
                    <div className="flex justify-between items-start mb-2">
                       <h3 className="font-amiri font-bold text-lg text-slate-200 group-hover:text-islamic-gold transition-colors">{p.title}</h3>
                       <span className="text-[10px] text-slate-500 font-mono bg-slate-900 px-2 py-1 rounded">
                         {new Date(p.date).toLocaleDateString('ar-EG')}
                       </span>
                    </div>
                    <p className="text-sm text-slate-400 font-amiri line-clamp-1 opacity-70">
                      {p.verses[0]?.firstHemistich}...
                    </p>
                    <div className="mt-2 flex gap-2">
                       <span className="text-xs text-islamic-gold/70 bg-islamic-gold/5 px-2 py-0.5 rounded border border-islamic-gold/10">
                         {p.meter}
                       </span>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            <div className="p-4 border-t border-slate-800 bg-slate-900 text-center text-xs text-slate-500 font-kufi">
              يمكنك تصدير هذه القائمة من الزر في الأعلى
            </div>
          </div>
        </div>
      )}
      
      <style>{`
        @keyframes slide-in-right {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;