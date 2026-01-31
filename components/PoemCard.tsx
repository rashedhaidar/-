import React from 'react';
import { PoemResponse } from '../types';
import { Share2, Copy, Bookmark } from 'lucide-react';

interface PoemCardProps {
  poem: PoemResponse;
}

export const PoemCard: React.FC<PoemCardProps> = ({ poem }) => {
  const copyToClipboard = () => {
    const text = poem.verses.map(v => `${v.firstHemistich} ... ${v.secondHemistich}`).join('\n');
    navigator.clipboard.writeText(`${poem.title}\n\n${text}\n\n(تم التوليد بواسطة بيان)`);
  };

  return (
    <div className="w-full max-w-3xl mx-auto mt-8 animate-fade-in-up">
      {/* Ornament Top */}
      <div className="flex justify-center mb-[-1.5rem] relative z-10 opacity-80">
        <svg width="200" height="40" viewBox="0 0 200 40" className="text-islamic-gold fill-current">
           <path d="M100,35 C60,35 40,10 0,10 L0,12 C40,12 60,38 100,38 C140,38 160,12 200,12 L200,10 C160,10 140,35 100,35 Z" />
        </svg>
      </div>

      <div className="bg-slate-800/50 border border-islamic-gold/30 rounded-xl p-8 backdrop-blur-sm relative overflow-hidden shadow-2xl">
        {/* Background Texture Pattern */}
        <div className="absolute inset-0 opacity-5 pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #d4af37 1px, transparent 0)', backgroundSize: '32px 32px' }}>
        </div>

        {/* Header */}
        <div className="text-center mb-8 relative z-10">
          <span className="text-islamic-gold text-sm font-kufi tracking-widest uppercase mb-2 block">{poem.meter}</span>
          <h2 className="text-3xl md:text-4xl font-rakkas text-white mb-2">{poem.title}</h2>
          <div className="h-1 w-24 bg-gradient-to-r from-transparent via-islamic-gold to-transparent mx-auto"></div>
        </div>

        {/* Verses */}
        <div className="space-y-6 mb-10 relative z-10">
          {poem.verses.map((verse, idx) => (
            <div key={idx} className="flex flex-col md:flex-row justify-between items-center text-xl md:text-2xl font-amiri leading-loose group hover:text-islamic-gold transition-colors duration-300">
              <div className="w-full md:w-[45%] text-center md:text-left pl-2 md:pl-8 border-b md:border-b-0 border-slate-700/50 pb-2 md:pb-0">
                {verse.firstHemistich}
              </div>
              <div className="text-islamic-gold/40 text-sm px-2">۞</div>
              <div className="w-full md:w-[45%] text-center md:text-right pr-2 md:pr-8 pt-2 md:pt-0">
                {verse.secondHemistich}
              </div>
            </div>
          ))}
        </div>

        {/* Analysis/Footer */}
        <div className="bg-slate-900/60 rounded-lg p-4 mb-6 border-r-2 border-islamic-gold/50">
           <h4 className="text-islamic-gold font-kufi text-sm mb-2">إضاءات بلاغية:</h4>
           <p className="text-slate-300 font-amiri text-lg leading-relaxed">
             {poem.explanation}
           </p>
        </div>

        {/* Actions */}
        <div className="flex justify-center gap-4 relative z-10">
          <button 
            onClick={copyToClipboard}
            className="p-2 rounded-full bg-slate-700 hover:bg-slate-600 text-islamic-gold transition-all hover:scale-110 active:scale-95"
            title="نسخ النص"
          >
            <Copy size={20} />
          </button>
          <button className="p-2 rounded-full bg-slate-700 hover:bg-slate-600 text-islamic-gold transition-all hover:scale-110 active:scale-95">
            <Share2 size={20} />
          </button>
          <button className="p-2 rounded-full bg-slate-700 hover:bg-slate-600 text-islamic-gold transition-all hover:scale-110 active:scale-95">
            <Bookmark size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};