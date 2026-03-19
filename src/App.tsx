import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Volume2, 
  ChevronLeft, 
  ChevronRight, 
  RefreshCw, 
  Sparkles, 
  Leaf, 
  Dog, 
  Hash, 
  Home, 
  Plus,
  Loader2,
  BookOpen
} from 'lucide-react';
import { cn } from './lib/utils';
import { FlashcardData, CATEGORIES } from './types';
import { generateCharacterData, generateIllustration, generateSpeech } from './services/gemini';

const IconMap: Record<string, any> = {
  Leaf,
  Dog,
  Hash,
  Home,
  Plus
};

export default function App() {
  const [cards, setCards] = useState<FlashcardData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0].id);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const fetchCards = useCallback(async (category: string) => {
    setLoading(true);
    try {
      const data = await generateCharacterData(category);
      setCards(data.map(c => ({ ...c })));
      setCurrentIndex(0);
      setIsFlipped(false);
    } catch (error) {
      console.error("Failed to fetch cards:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCards(activeCategory);
  }, [activeCategory, fetchCards]);

  const currentCard = cards[currentIndex];

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsFlipped(false);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setIsFlipped(false);
    }
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handlePlayAudio = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentCard) return;

    if (currentCard.audioUrl) {
      if (audioRef.current) {
        audioRef.current.src = currentCard.audioUrl;
        audioRef.current.play();
      }
    } else {
      const audioUrl = await generateSpeech(currentCard.character);
      if (audioUrl) {
        const updatedCards = [...cards];
        updatedCards[currentIndex].audioUrl = audioUrl;
        setCards(updatedCards);
        if (audioRef.current) {
          audioRef.current.src = audioUrl;
          audioRef.current.play();
        }
      }
    }
  };

  const handleGenerateImage = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentCard || isGeneratingImage) return;

    setIsGeneratingImage(true);
    const imageUrl = await generateIllustration(currentCard.character, currentCard.meaning);
    if (imageUrl) {
      const updatedCards = [...cards];
      updatedCards[currentIndex].imageUrl = imageUrl;
      setCards(updatedCards);
    }
    setIsGeneratingImage(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8 max-w-4xl mx-auto">
      <audio ref={audioRef} className="hidden" />
      
      {/* Header */}
      <header className="w-full flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-brand-500 rounded-2xl flex items-center justify-center text-white shadow-lg">
            <BookOpen size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-display text-brand-900">识字小天才</h1>
            <p className="text-xs text-brand-600 font-medium tracking-wide uppercase">AI 趣味识字卡片</p>
          </div>
        </div>
        
        <button 
          onClick={() => fetchCards(activeCategory)}
          disabled={loading}
          className="p-3 bg-white rounded-full text-brand-600 hover:bg-brand-200 transition-colors card-shadow disabled:opacity-50"
        >
          <RefreshCw size={20} className={cn(loading && "animate-spin")} />
        </button>
      </header>

      {/* Category Selector */}
      <nav className="w-full flex gap-3 overflow-x-auto pb-4 no-scrollbar mb-8">
        {CATEGORIES.map((cat) => {
          const Icon = IconMap[cat.icon];
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "flex items-center gap-2 px-5 py-3 rounded-2xl whitespace-nowrap transition-all duration-300 font-medium",
                isActive 
                  ? "bg-brand-800 text-white shadow-lg scale-105" 
                  : "bg-white text-brand-600 hover:bg-brand-50 card-shadow"
              )}
            >
              <Icon size={18} />
              <span>{cat.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Flashcard Area */}
      <main className="flex-1 w-full flex flex-col items-center justify-center relative">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 py-20"
            >
              <Loader2 size={48} className="text-brand-500 animate-spin" />
              <p className="text-brand-600 font-medium">AI 正在为你准备精美卡片...</p>
            </motion.div>
          ) : currentCard ? (
            <motion.div
              key={currentCard.character}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              className="w-full max-w-md aspect-[3/4] perspective-1000 cursor-pointer"
              onClick={handleFlip}
            >
              <motion.div
                className="relative w-full h-full transition-all duration-500 preserve-3d"
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
              >
                {/* Front Side */}
                <div className="absolute inset-0 backface-hidden bg-white rounded-[2rem] p-8 card-shadow flex flex-col items-center justify-between border-8 border-brand-200">
                  <div className="w-full flex justify-between items-start">
                    <span className="text-brand-400 font-mono text-sm">#{currentIndex + 1}</span>
                    <button 
                      onClick={handlePlayAudio}
                      className="w-12 h-12 bg-brand-100 rounded-full flex items-center justify-center text-brand-600 hover:bg-brand-200 transition-colors"
                    >
                      <Volume2 size={24} />
                    </button>
                  </div>

                  <div className="flex flex-col items-center">
                    <h2 className="text-9xl font-calligraphy text-brand-800 mb-4 drop-shadow-sm">
                      {currentCard.character}
                    </h2>
                    <p className="text-3xl font-display text-brand-500 tracking-widest">
                      {currentCard.pinyin}
                    </p>
                  </div>

                  <div className="w-full text-center">
                    <p className="text-brand-400 text-sm italic">点击卡片查看详情</p>
                  </div>
                </div>

                {/* Back Side */}
                <div className="absolute inset-0 backface-hidden bg-brand-50 rounded-[2rem] p-8 card-shadow flex flex-col items-center justify-between border-8 border-brand-300 rotate-y-180">
                  <div className="w-full flex justify-between items-center mb-4">
                    <h3 className="text-2xl font-display text-brand-800">{currentCard.character} 的秘密</h3>
                    <div className="flex gap-2">
                      <button 
                        onClick={handleGenerateImage}
                        disabled={isGeneratingImage}
                        className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-brand-500 hover:bg-brand-100 transition-colors shadow-sm disabled:opacity-50"
                        title="AI 生成插图"
                      >
                        {isGeneratingImage ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 w-full flex flex-col items-center justify-center gap-6 overflow-hidden">
                    {currentCard.imageUrl ? (
                      <motion.img 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        src={currentCard.imageUrl} 
                        alt={currentCard.meaning}
                        className="w-48 h-48 object-contain rounded-2xl"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-48 h-48 bg-white/50 rounded-2xl flex flex-col items-center justify-center text-brand-300 border-2 border-dashed border-brand-200">
                        <Sparkles size={32} className="mb-2" />
                        <p className="text-xs">点击上方按钮生成插图</p>
                      </div>
                    )}
                    
                    <div className="text-center space-y-2">
                      <p className="text-xl font-medium text-brand-800">含义：{currentCard.meaning}</p>
                      <div className="bg-white/60 p-4 rounded-xl border border-brand-200">
                        <p className="text-sm text-brand-600 leading-relaxed">
                          <span className="font-bold text-brand-800">例句：</span>
                          {currentCard.example}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-brand-400 text-sm italic">点击返回正面</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          ) : (
            <div className="text-center py-20">
              <p className="text-brand-400">暂无卡片，请尝试刷新或更换类别</p>
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Controls */}
      {!loading && cards.length > 0 && (
        <footer className="w-full max-w-md mt-12 flex items-center justify-between gap-4">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="flex-1 flex items-center justify-center gap-2 py-4 bg-white rounded-2xl text-brand-600 font-bold card-shadow hover:bg-brand-50 transition-all disabled:opacity-30 disabled:hover:bg-white"
          >
            <ChevronLeft size={24} />
            <span>上一个</span>
          </button>
          
          <div className="px-4 py-2 bg-brand-200 rounded-full text-brand-800 font-mono text-sm font-bold">
            {currentIndex + 1} / {cards.length}
          </div>

          <button
            onClick={handleNext}
            disabled={currentIndex === cards.length - 1}
            className="flex-1 flex items-center justify-center gap-2 py-4 bg-brand-800 text-white font-bold rounded-2xl shadow-lg hover:bg-brand-900 transition-all disabled:opacity-30 disabled:hover:bg-brand-800"
          >
            <span>下一个</span>
            <ChevronRight size={24} />
          </button>
        </footer>
      )}

      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
