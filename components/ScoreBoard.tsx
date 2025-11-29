import React from 'react';
import { ScoreState } from '../types';

interface ScoreBoardProps {
  scoreState: ScoreState;
}

const ScoreBoard: React.FC<ScoreBoardProps> = ({ scoreState }) => {
  const { currentScore, multiplier, streak } = scoreState;

  const getMultiplierText = (m: number) => {
    if (m >= 4) return 'BARRIL RETADO';
    if (m === 3) return 'BARRIL TRIPLICADO';
    if (m === 2) return 'BARRIL DOBRADO';
    return 'BARRIL';
  };

  return (
    <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-20 pointer-events-none">
      
      {/* Left Spacer (para manter o centro alinhado) */}
      <div className="flex-1" />

      {/* Center: Multiplier Gauge */}
      <div className="flex-1 flex flex-col items-center">
        <div className={`
          w-20 h-20 md:w-24 md:h-24 rounded-full border-4 md:border-8 flex items-center justify-center bg-black/50 backdrop-blur
          ${multiplier >= 4 ? 'border-axe-yellow shadow-[0_0_30px_#FFD700] animate-bounce-short' : 
            multiplier >= 3 ? 'border-axe-pink shadow-[0_0_20px_#FF007F]' : 
            multiplier >= 2 ? 'border-axe-turquoise shadow-[0_0_15px_#00CED1]' : 'border-white/20'}
          transition-all duration-300
        `}>
          <span className="text-3xl md:text-5xl font-black text-white italic drop-shadow-md">{multiplier}x</span>
        </div>
        
        {/* Progress Bar & Text */}
        <div className="mt-2 flex flex-col items-center">
            <div className="w-24 md:w-32 h-2 bg-gray-700 rounded-full overflow-hidden mb-1 border border-white/10">
                <div 
                    className="h-full bg-gradient-to-r from-axe-green via-axe-yellow to-axe-orange transition-all duration-200"
                    style={{ width: `${Math.min((streak % 10) * 10, 100)}%` }}
                />
            </div>
            <div className="text-axe-yellow font-bold text-shadow text-[10px] md:text-xs uppercase tracking-widest text-center whitespace-nowrap">
                {getMultiplierText(multiplier)}
            </div>
        </div>
      </div>

      {/* Right: Score */}
      <div className="flex-1 flex flex-col items-end">
        <div className="text-4xl md:text-6xl font-black text-white tracking-tighter drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]">
          {currentScore.toLocaleString()}
        </div>
        <div className="text-axe-green font-bold text-xs md:text-sm uppercase tracking-widest border-b border-axe-green/50 pb-1">
            Energia do Axé
        </div>
        
        {streak > 5 && (
            <div className="mt-2 text-lg md:text-2xl font-black text-axe-pink animate-pulse drop-shadow-md">
                 VOCÊ JÁ BROCOU {streak} VEZES!
            </div>
        )}
      </div>
    </div>
  );
};

export default ScoreBoard;