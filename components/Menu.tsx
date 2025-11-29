import React, { useState } from 'react';
import { HighScoreEntry } from '../types';

interface MenuProps {
  onStart: () => void;
  highScore: HighScoreEntry | null;
  wsUrl: string;
  onWsUrlChange: (url: string) => void;
  isGuitarConnected: boolean;
}

const Menu: React.FC<MenuProps> = ({ onStart, highScore, wsUrl, onWsUrlChange, isGuitarConnected }) => {
  const [showConfig, setShowConfig] = useState(false);

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black overflow-hidden">
      
      {/* Background Patterns (Tribal/Geometric low contrast) */}
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_#222_1px,_transparent_1px)] bg-[length:20px_20px]" />
      <div className="absolute top-0 w-full h-4 bg-axe-green" />
      <div className="absolute bottom-0 w-full h-4 bg-axe-yellow" />
      <div className="absolute left-0 h-full w-4 bg-axe-orange" />
      <div className="absolute right-0 h-full w-4 bg-white" />

      {/* Main Container - "Brutalist Afro" */}
      <div className="relative bg-black p-6 md:p-12 border-y-8 border-axe-yellow w-full max-w-4xl flex flex-col items-center shadow-[0_0_50px_rgba(255,215,0,0.2)]">
        
        {/* Olodum-style Circle Decoration */}
        <div className="absolute -top-10 flex gap-4">
            <div className="w-20 h-20 rounded-full bg-axe-green border-4 border-black shadow-lg" />
            <div className="w-20 h-20 rounded-full bg-axe-yellow border-4 border-black shadow-lg translate-y-4" />
            <div className="w-20 h-20 rounded-full bg-axe-orange border-4 border-black shadow-lg" />
        </div>

        <div className="mt-8 mb-4 text-center">
            <h1 className="text-6xl md:text-9xl font-black text-axe-yellow mb-2 italic tracking-tighter drop-shadow-[5px_5px_0_rgba(255,255,255,0.2)]">
                AXÉ HERO
            </h1>
            <p className="text-white text-xl md:text-2xl font-light uppercase tracking-widest border-b-2 border-axe-green inline-block pb-1">
                No ritmo do pelô
            </p>
        </div>

        {highScore && (
          <div className="mb-8 flex flex-col items-center animate-pulse">
            <span className="bg-axe-green text-black px-2 text-xs font-bold uppercase">Recorde do Bloco</span>
            <div className="text-2xl md:text-4xl font-bold text-white mt-1 border-2 border-white px-4 py-1">
                {highScore.name}: {highScore.score.toLocaleString()}
            </div>
          </div>
        )}

        {/* Start Button */}
        <button 
          onClick={onStart}
          className="group relative px-12 py-6 bg-transparent border-4 border-axe-yellow text-axe-yellow font-black text-2xl md:text-4xl uppercase tracking-widest hover:bg-axe-yellow hover:text-black transition-all duration-200 transform hover:-translate-y-1 active:translate-y-1 mb-8"
        >
          <span className="absolute inset-0 border border-white opacity-0 group-hover:opacity-100 scale-110 transition-all duration-300" />
          Tocar o Trio
        </button>

        {/* Connection Status */}
        <div className="flex items-center gap-3 mb-6 bg-white/5 px-4 py-2 rounded-full border border-white/10">
            <div className={`w-4 h-4 rounded-full ${isGuitarConnected ? 'bg-axe-green animate-pulse shadow-[0_0_10px_#00FF00]' : 'bg-red-500'}`} />
            <span className="text-sm md:text-base text-gray-300 font-mono uppercase">
                {isGuitarConnected ? 'Guitarra Conectada' : 'Guitarra Offline'}
            </span>
        </div>

        {/* Footer / Config */}
        <div className="w-full border-t border-gray-800 pt-4 flex flex-col items-center">
             <button 
                onClick={() => setShowConfig(!showConfig)}
                className="text-gray-500 hover:text-white text-xs uppercase tracking-widest mb-2"
            >
                Configurações
            </button>
            
            {showConfig && (
                <div className="bg-gray-900/90 p-4 border border-gray-700 w-full max-w-md mb-4">
                    <label className="text-[10px] text-axe-yellow uppercase block mb-1">WebSocket URL</label>
                    <input 
                    type="text" 
                    value={wsUrl}
                    onChange={(e) => onWsUrlChange(e.target.value)}
                    className="w-full bg-black text-white border border-gray-600 px-2 py-2 font-mono text-sm focus:border-axe-yellow outline-none"
                    />
                </div>
            )}
            
            <p className="text-[10px] text-gray-600 uppercase font-mono">
                Pressione ESC para sair durante a partida
            </p>
        </div>

      </div>
    </div>
  );
};

export default Menu;