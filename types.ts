export enum LaneColor {
  GREEN = 'verde',
  RED = 'vermelha',
  BLUE = 'azul',
  YELLOW = 'amarela'
}

export interface Note {
  id: number;
  lane: 0 | 1 | 2 | 3; // 0: Green, 1: Red, 2: Blue, 3: Yellow
  time: number; // Time in milliseconds when the note should be hit
  hit: boolean;
  missed: boolean;
}

export interface GameConfig {
  trackSpeed: number; // Speed multiplier
  hitWindow: number; // Ms window for a valid hit
  songDuration: number;
}

export interface ScoreState {
  currentScore: number;
  multiplier: number;
  streak: number;
  hits: {
    perfect: number;
    good: number;
    miss: number;
  };
}

// Mensagem de um botão da guitarra
export interface ButtonMessage {
  type: 'button_press';
  botao: string; // "verde", "vermelha", "azul", "amarela"
  estado: string; // "pressionado", "solto"
  timestamp: number;
}

// Mensagem de status do servidor (ex: contagem de clientes)
export interface ClientCountMessage {
  type: 'client_count';
  count: number;
}

// Union type para todas as mensagens possíveis do WebSocket
export type WebSocketMessage = ButtonMessage | ClientCountMessage;


export interface HighScoreEntry {
  name: string;
  score: number;
}