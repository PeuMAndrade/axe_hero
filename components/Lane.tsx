import React from 'react';
import { LaneColor } from '../types';

interface LaneProps {
  color: LaneColor;
  active: boolean; // Is the button pressed?
  hotkey: string;
}

// Solid Bahian colors for the ribbons - Vivid Axé Colors
const ribbonColors = {
  [LaneColor.GREEN]: 'bg-[#009E60]', // Olodum Green
  [LaneColor.RED]: 'bg-[#FF4500]',   // Vivid Orange-Red
  [LaneColor.BLUE]: 'bg-[#00BFFF]',  // Deep Sky Blue (Bahia Sky)
  [LaneColor.YELLOW]: 'bg-[#FFD700]', // Olodum Gold
};

// Slot (Receptor) Ring Colors - High contrast neon glow
const slotColors = {
  [LaneColor.GREEN]: 'border-[#00FF00] shadow-[0_0_15px_#00FF00,inset_0_0_10px_#00FF00]',
  [LaneColor.RED]: 'border-[#FF4500] shadow-[0_0_15px_#FF4500,inset_0_0_10px_#FF4500]',
  [LaneColor.BLUE]: 'border-[#00BFFF] shadow-[0_0_15px_#00BFFF,inset_0_0_10px_#00BFFF]',
  [LaneColor.YELLOW]: 'border-[#FFD700] shadow-[0_0_15px_#FFD700,inset_0_0_10px_#FFD700]',
};

const Lane: React.FC<LaneProps> = ({ color, active, hotkey }) => {
  return (
    <div className={`relative h-full w-1/4 flex flex-col justify-end items-center`}>
      
      {/* The Fita (Ribbon) Body */}
      <div className={`
        absolute top-0 bottom-0 
        w-12 md:w-16 lg:w-20
        ${ribbonColors[color]}
        opacity-90
        flex flex-col items-center overflow-hidden
        border-x border-white/10
        shadow-[0_0_10px_rgba(0,0,0,0.5)]
        z-0
      `}>
         {/* Authentic Senhor do Bonfim Text Pattern */}
         {/* Vertical repeating text simulating the printed ribbons */}
         <div className="absolute inset-0 flex justify-center items-center opacity-70 pointer-events-none select-none overflow-hidden mix-blend-multiply">
            <div className="h-[200%] whitespace-nowrap font-bold text-[#1a1a1a] text-[9px] md:text-[11px] lg:text-[13px] tracking-[0.2em] [writing-mode:vertical-rl] rotate-180 flex items-center justify-center">
               LEMBRANÇA DO SENHOR DO BONFIM DA BAHIA • LEMBRANÇA DO SENHOR DO BONFIM DA BAHIA • LEMBRANÇA DO SENHOR DO BONFIM DA BAHIA
            </div>
         </div>
         
         {/* Subtle Fabric Weave Texture Overlay */}
         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/fabric-of-squares.png')] opacity-20 mix-blend-multiply" />
      </div>

      {/* The Slot / Receptor */}
      {/* Increased size for better visibility */}
      <div className={`
        absolute bottom-[40px] 
        w-20 h-20 lg:w-24 lg:h-24
        rounded-full border-[6px]
        flex items-center justify-center
        z-10
        transition-all duration-75 ease-out
        ${active ? 'scale-110 bg-white/40' : 'bg-black/60'}
        ${slotColors[color]}
      `}>
        {/* Inner thin ring for precision look */}
        <div className="absolute inset-1 rounded-full border border-white/30" />
        
        {/* Center dot - flashes when active */}
        <div className={`
            w-8 h-8 rounded-full bg-white shadow-[0_0_10px_white]
            transition-opacity duration-75
            ${active ? 'opacity-100 scale-125' : 'opacity-40'}
        `} />
      </div>

      {/* Active Press Beam (Visual Feedback) */}
      {active && (
        <div className={`
          absolute bottom-[40px] h-[60vh] w-full 
          bg-gradient-to-t from-white/30 via-white/5 to-transparent 
          pointer-events-none z-0
        `} />
      )}
    </div>
  );
};

export default Lane;