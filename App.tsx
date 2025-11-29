import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Note, ScoreState, GameConfig, LaneColor, HighScoreEntry, ButtonMessage } from './types';
import { GAME_CONFIG, GENERATE_SONG, LANE_KEYS } from './constants';
import { audioService } from './services/audioService';
import { wsService } from './services/webSocketService';

import Menu from './components/Menu';
import Lane from './components/Lane';
import ScoreBoard from './components/ScoreBoard';
import NoteRenderer from './components/NoteRenderer';
import Results from './components/Results';

// Simple Particle Component for visual flair
const ConfettiParticle: React.FC<{ color: string, style: React.CSSProperties }> = ({ color, style }) => (
  <div 
    className={`absolute w-3 h-3 ${color} rounded-sm animate-confetti`}
    style={style}
  />
);

const App: React.FC = () => {
  // -- Game State --
  const [gameStatus, setGameStatus] = useState<'menu' | 'playing' | 'ended'>('menu');
  const [scoreState, setScoreState] = useState<ScoreState>({
    currentScore: 0,
    multiplier: 1,
    streak: 0,
    hits: { perfect: 0, good: 0, miss: 0 }
  });
  
  // -- Feedback State --
  const [feedback, setFeedback] = useState<{ text: string, color: string, scale: string } | null>(null);
  const [multiplierBanner, setMultiplierBanner] = useState<{ text: string, color: string } | null>(null);
  const [confetti, setConfetti] = useState<{id: number, color: string, left: string}[]>([]);
  
  const feedbackTimeoutRef = useRef<number | null>(null);
  const multiplierBannerTimeoutRef = useRef<number | null>(null);

  // -- Refs --
  const songStartTimeRef = useRef<number>(0);
  const notesRef = useRef<Note[]>([]);
  const animationFrameRef = useRef<number>(0);
  const prevMultiplierRef = useRef<number>(1);
  const [currentSongTime, setCurrentSongTime] = useState(0);
  const lastPressTimeRef = useRef<number[]>([0, 0, 0, 0]);

  // -- Input State --
  const [activeLanes, setActiveLanes] = useState<boolean[]>([false, false, false, false]);
  
  // -- Meta State --
  const [highScore, setHighScore] = useState<HighScoreEntry | null>(null);
  const [wsUrl, setWsUrl] = useState('ws://localhost:8080');
  const [clientCount, setClientCount] = useState(0);
  const isGuitarConnected = clientCount > 1; // True if more than just the frontend is connected

  useEffect(() => {
    const saved = localStorage.getItem('axeHeroHighScore');
    if (saved) {
      setHighScore(JSON.parse(saved));
    }
  }, []);

  // -- Visual Effects --

  const triggerConfetti = () => {
    const colors = ['bg-axe-yellow', 'bg-axe-green', 'bg-axe-pink', 'bg-axe-turquoise'];
    const newParticles = Array.from({ length: 15 }).map((_, i) => ({
      id: Date.now() + i,
      color: colors[Math.floor(Math.random() * colors.length)],
      left: `${30 + Math.random() * 40}%`
    }));
    setConfetti(prev => [...prev, ...newParticles]);
    
    // Cleanup confetti
    setTimeout(() => {
      setConfetti(prev => prev.filter(p => p.id < Date.now()));
    }, 1000);
  };

  const showFeedback = (text: string, color: string, scale: string = 'scale-100') => {
    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    setFeedback({ text, color, scale });
    feedbackTimeoutRef.current = window.setTimeout(() => {
        setFeedback(null);
    }, 1000) as unknown as number;
  };

  // -- Multiplier Feedback Effect --
  useEffect(() => {
    if (scoreState.multiplier > prevMultiplierRef.current) {
         const m = scoreState.multiplier;
         let text = '';
         let color = '';

         if (m === 2) {
             text = "VOCÊ É BARRIL!";
             color = "text-axe-turquoise drop-shadow-[0_0_15px_#00CED1]";
         } else if (m === 3) {
             text = "VOCÊ É BARRIL DOBRADO!";
             color = "text-axe-turquoise";
         } else if (m === 4) {
             text = "VOCÊ É DIFERENTE!";
             color = "text-axe-pink";
         }

         if (text) {
             if (multiplierBannerTimeoutRef.current) clearTimeout(multiplierBannerTimeoutRef.current);
             setMultiplierBanner({ text, color });
             triggerConfetti();
             // Show banner for 2 seconds
             multiplierBannerTimeoutRef.current = window.setTimeout(() => {
                 setMultiplierBanner(null);
             }, 2000) as unknown as number;
         }
    }
    prevMultiplierRef.current = scoreState.multiplier;
  }, [scoreState.multiplier]);

  // -- Game Logic --

  const startGame = async () => {
    // Stop any previously playing music and load the new one.
    audioService.stopBackingTrack();
    const audioLoaded = await audioService.loadAudio('/music.mp3'); // Assumes music.mp3 is in the /public folder

    notesRef.current = GENERATE_SONG();
    setScoreState({
      currentScore: 0,
      multiplier: 1,
      streak: 0,
      hits: { perfect: 0, good: 0, miss: 0 }
    });
    prevMultiplierRef.current = 1;
    setFeedback(null);
    setMultiplierBanner(null);
    setConfetti([]);
    audioService.resume();
    songStartTimeRef.current = Date.now();
    setGameStatus('playing');

    // Only play if the audio was successfully loaded
    if (audioLoaded) {
      audioService.playBackingTrack();
    }
    
    loop();
  };

  const endGame = () => {
    cancelAnimationFrame(animationFrameRef.current);
    audioService.stopBackingTrack();
    setGameStatus('ended');
  };

  const quitGame = () => {
    cancelAnimationFrame(animationFrameRef.current);
    audioService.stopBackingTrack();
    setGameStatus('menu');
    setFeedback(null);
    setMultiplierBanner(null);
  };

  const saveHighScore = (name: string) => {
    const newEntry = { name, score: scoreState.currentScore };
    setHighScore(newEntry);
    localStorage.setItem('axeHeroHighScore', JSON.stringify(newEntry));
    setGameStatus('menu');
  };

  const loop = () => {
    const now = Date.now();
    const time = now - songStartTimeRef.current;
    setCurrentSongTime(time);

    let missedCount = 0;
    notesRef.current.forEach(note => {
      if (!note.hit && !note.missed && (time - note.time > GAME_CONFIG.hitWindow)) {
        note.missed = true;
        missedCount++;
      }
    });

    if (missedCount > 0) handleMiss(missedCount);

    if (time > GAME_CONFIG.songDuration + 2000) {
      endGame();
    } else {
      animationFrameRef.current = requestAnimationFrame(loop);
    }
  };

const handleInput = useCallback((laneIndex: number, isPressed: boolean) => {
  const now = Date.now();
  // Cooldown para evitar double-press da guitarra (debounce de software)
  if (isPressed) {
    if (now - lastPressTimeRef.current[laneIndex] < 100) {
      return;
    }
    lastPressTimeRef.current[laneIndex] = now;
  }

  setActiveLanes(prev => {
    const next = [...prev];
    next[laneIndex] = isPressed;
    return next;
  });

  if (gameStatus !== "playing" || !isPressed) return;

  const time = now - songStartTimeRef.current;

  const hittableNote = notesRef.current.find(n =>
    n.lane === laneIndex &&
    !n.hit &&
    !n.missed &&
    Math.abs(time - n.time) <= GAME_CONFIG.hitWindow
  );

  // Estilo global de borda (stroke)
  const strokeStyle =
    "drop-shadow-[0_0_2px_black] drop-shadow-[0_0_4px_black]";

  if (hittableNote) {
    hittableNote.hit = true;

    const accuracy = Math.abs(time - hittableNote.time);
    let points = 100;
    let type: "perfect" | "good" = "good";

    if (accuracy < 60) {
      // PERFECT
      points = 300;
      type = "perfect";

      showFeedback(
        "BROCOU!",
        `text-[#00ff66] ${strokeStyle} drop-shadow-[0_0_10px_#00ff66aa]`,
        "scale-110"
      );
    } else {
      // GOOD
      showFeedback(
        "QUASE ERRA!",
        `text-axe-blue ${strokeStyle} drop-shadow-[0_0_6px_#3b82f6aa]`,
        "scale-95"
      );
    }

    // Atualizar score
    setScoreState(prev => {
      const newStreak = prev.streak + 1;
      const newMult = Math.min(4, 1 + Math.floor(newStreak / 10));

      return {
        ...prev,
        currentScore: prev.currentScore + points * prev.multiplier,
        streak: newStreak,
        multiplier: newMult,
        hits: { ...prev.hits, [type]: prev.hits[type] + 1 }
      };
    });

    audioService.playHitSound(laneIndex);

  } else {
    handleMiss(1);
    audioService.playMissSound();
  }
}, [gameStatus]);



const handleMiss = (count: number = 1) => {
  const strokeStyle =
    "drop-shadow-[0_0_2px_black] drop-shadow-[0_0_4px_black]";

  showFeedback(
    "VACILOU, PAE",
    `text-red-500 ${strokeStyle} drop-shadow-[0_0_6px_rgba(255,0,0,0.5)]`,
    "scale-80"
  );

  setScoreState(prev => ({
    ...prev,
    multiplier: 1,
    streak: 0,
    hits: { ...prev.hits, miss: prev.hits.miss + count }
  }));
};



  useEffect(() => {
    // Configura os callbacks do serviço WebSocket
    wsService.setOnClientCountChange(setClientCount);
    
    // Conecta ao servidor
    wsService.connect(wsUrl);
    
    // Define o que fazer ao receber uma mensagem de botão
    wsService.setOnMessage((msg: ButtonMessage) => {
      const isPressed = msg.estado === 'pressionado';

      // Se estiver no menu, o botão VERDE inicia o jogo
      if (gameStatus === 'menu' && msg.botao === LaneColor.GREEN && isPressed) {
        startGame();
        return; // Impede que o input seja processado no jogo
      }

      // Processa o input durante o jogo
      if (msg.botao) {
        const laneMap: Record<string, number> = {
          [LaneColor.GREEN]: 0, [LaneColor.RED]: 1, [LaneColor.BLUE]: 2, [LaneColor.YELLOW]: 3
        };
        const lane = laneMap[msg.botao];
        if (lane !== undefined) {
          handleInput(lane, isPressed);
        }
      }
    });

    // Função de limpeza para desconectar ao desmontar o componente
    return () => wsService.disconnect();
  }, [wsUrl, handleInput, gameStatus]); // Adicionado gameStatus à dependência

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      
      if (e.key === 'Escape') {
        if (gameStatus === 'playing') quitGame();
        return;
      }

      const laneIndex = LANE_KEYS.indexOf(e.key.toLowerCase());
      if (laneIndex !== -1) handleInput(laneIndex, true);
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      const laneIndex = LANE_KEYS.indexOf(e.key.toLowerCase());
      if (laneIndex !== -1) handleInput(laneIndex, false);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleInput, gameStatus]);

  // -- Dynamic Styles --
  const boardBorderClass = scoreState.multiplier > 1 
    ? 'border-x-2 border-axe-pink shadow-[0_0_25px_#FF007F] animate-pulse' 
    : 'border-x border-white/5';

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-display select-none">
      
      {/* Afro-Bahian Background Pattern */}
      <div className="absolute inset-0 z-0 bg-[#050505]">
          {/* Main Striped Pattern - Tribal/Kente inspiration - Focused on Black and Yellow (Olodum) */}
          <div className="absolute inset-0 opacity-20" style={{
              backgroundImage: `repeating-linear-gradient(
                  115deg,
                  #000000 0px,
                  #000000 60px,
                  #FFD700 60px, /* Yellow Stripe */
                  #FFD700 75px,
                  #000000 75px,
                  #000000 135px,
                  #D9381E 135px, /* Deep Red Accent */
                  #D9381E 140px,
                  #000000 140px,
                  #000000 200px,
                  #009E60 200px, /* Deep Green Accent */
                  #009E60 205px
              )`
          }}/>
          
          {/* Vignette for focus */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.4)_0%,rgba(0,0,0,1)_90%)]" />
          
          {/* Subtle noise texture for grit */}
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />
      </div>

      {/* Game Track */}
      <div className="absolute inset-0 flex justify-center items-end perspective-container overflow-hidden z-10">
        <div className={`
          fretboard relative w-full max-w-lg md:max-w-3xl
          h-[120vh] origin-bottom
          /* Increased opacity to stand out against striped background */
          bg-gradient-to-b from-black/60 via-black/80 to-black
          ${boardBorderClass}
          transition-all duration-500
        `}>
          <div className="absolute inset-0 flex justify-between px-6 lg:px-10 pt-24">
             <Lane color={LaneColor.GREEN} active={activeLanes[0]} hotkey={LANE_KEYS[0]} />
             <Lane color={LaneColor.RED} active={activeLanes[1]} hotkey={LANE_KEYS[1]} />
             <Lane color={LaneColor.BLUE} active={activeLanes[2]} hotkey={LANE_KEYS[2]} />
             <Lane color={LaneColor.YELLOW} active={activeLanes[3]} hotkey={LANE_KEYS[3]} />
          </div>
          {gameStatus === 'playing' && (
             <NoteRenderer notes={notesRef.current} songTime={currentSongTime} />
          )}
        </div>
      </div>

      {/* Multiplier Special Banner (High Priority) */}
      {gameStatus === 'playing' && multiplierBanner && (
        <div className="absolute top-[130px] w-full flex justify-center z-[60] pointer-events-none animate-pop">
            <div className={`
                text-4xl md:text-6xl font-black italic tracking-tighter text-center uppercase
                stroke-black stroke-[3px]
                ${multiplierBanner.color}
            `} style={{ textShadow: '0 4px 0 rgba(0,0,0,1)' }}>
                {multiplierBanner.text}
            </div>
        </div>
      )}

      {/* Hit Feedback (Standard) */}
      {gameStatus === 'playing' && feedback && (
        <div className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none top-[-100px]">
             <div className={`
                ${feedback.text.length > 15 ? 'text-4xl md:text-5xl' : 'text-6xl md:text-8xl'} 
                font-black italic tracking-tighter 
                drop-shadow-[0_5px_0_rgba(0,0,0,1)]
                stroke-black stroke-2
                transition-transform duration-75 
                ${feedback.color} ${feedback.scale}
             `}>
                {feedback.text}
             </div>
        </div>
      )}

      {confetti.map(p => (
        <ConfettiParticle 
          key={p.id} 
          color={p.color} 
          style={{ left: p.left, top: '40%' }} 
        />
      ))}

      {gameStatus === 'playing' && <ScoreBoard scoreState={scoreState} />}
      
      {gameStatus === 'menu' && (
        <Menu 
          onStart={startGame} 
          highScore={highScore} 
          wsUrl={wsUrl}
          onWsUrlChange={setWsUrl}
          isGuitarConnected={isGuitarConnected}
        />
      )}

      {gameStatus === 'ended' && (
        <Results 
            scoreState={scoreState} 
            onRestart={startGame} 
            isHighScore={highScore ? scoreState.currentScore > highScore.score : true}
            onSaveScore={saveHighScore}
            onMenu={quitGame}
        />
      )}
    </div>
  );
};

export default App;