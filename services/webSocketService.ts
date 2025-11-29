import { WebSocketMessage, ButtonMessage } from '../types';

type MessageCallback = (msg: ButtonMessage) => void;
type StatusCallback = (isConnected: boolean) => void;
type ClientCountCallback = (count: number) => void;

export class WebSocketService {
  private ws: WebSocket | null = null;
  private url: string;
  private onMessageCallback: MessageCallback | null = null;
  private onStatusChangeCallback: StatusCallback | null = null;
  private onClientCountChangeCallback: ClientCountCallback | null = null;
  private reconnectInterval: any = null;

  constructor(defaultUrl: string = 'ws://localhost:8080') {
    this.url = defaultUrl;
  }

  public connect(url?: string) {
    if (url) this.url = url;
    
    if (this.ws) {
      this.ws.close();
    }

    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        console.log('🔌 Conectado ao servidor WebSocket.');
        if (this.reconnectInterval) clearInterval(this.reconnectInterval);
        if (this.onStatusChangeCallback) this.onStatusChangeCallback(true);
      };

      this.ws.onmessage = (event) => {
        try {
          const data: WebSocketMessage = JSON.parse(event.data);
          
          // Verifica o tipo de mensagem
          if (data.type === 'client_count') {
            if (this.onClientCountChangeCallback) {
              this.onClientCountChangeCallback(data.count);
            }
          } else if (data.type === 'button_press') {
            if (this.onMessageCallback) {
              this.onMessageCallback(data);
            }
          }

        } catch (e) {
          console.error('Erro ao processar mensagem do servidor:', e);
        }
      };

      this.ws.onclose = () => {
        console.log('Desconectado. Tentando reconectar...');
        this.ws = null;
        if (this.onStatusChangeCallback) this.onStatusChangeCallback(false);
        if (this.onClientCountChangeCallback) this.onClientCountChangeCallback(0);

        // Simple reconnect logic
        if (!this.reconnectInterval) {
            this.reconnectInterval = setInterval(() => this.connect(), 5000);
        }
      };

      this.ws.onerror = (err) => {
        console.error('WebSocket Error:', err);
      };

    } catch (e) {
      console.error('Falha na conexão:', e);
      if (this.onStatusChangeCallback) this.onStatusChangeCallback(false);
    }
  }

  public setOnMessage(callback: MessageCallback) {
    this.onMessageCallback = callback;
  }

  public setOnStatusChange(callback: StatusCallback) {
    this.onStatusChangeCallback = callback;
  }

  public setOnClientCountChange(callback: ClientCountCallback) {
    this.onClientCountChangeCallback = callback;
  }

  public disconnect() {
    if (this.ws) {
      this.ws.close();
    }
    if (this.reconnectInterval) clearInterval(this.reconnectInterval);
    if (this.onStatusChangeCallback) this.onStatusChangeCallback(false);
  }
}

export const wsService = new WebSocketService();