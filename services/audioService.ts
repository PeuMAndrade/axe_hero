// A simple synthesizer to provide feedback without external assets
export class AudioService {
  private ctx: AudioContext | null = null;
  private backingBuffer: AudioBuffer | null = null;
  private backingSource: AudioBufferSourceNode | null = null;

  constructor() {
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (e) {
      console.error("Web Audio API not supported");
    }
  }

  // Carrega o arquivo de áudio da URL fornecida
  public async loadAudio(url: string): Promise<boolean> {
    if (!this.ctx) return false;

    try {
      const response = await fetch(url);
      
      if (!response.ok) {
        console.warn(`Falha ao baixar áudio: ${response.status} ${response.statusText}`);
        return false;
      }

      // Verificação crítica: Se o servidor retornar HTML (comum em SPAs para 404), não tente decodificar
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('text/html')) {
        console.warn(`O arquivo '${url}' parece ser uma página HTML, não um arquivo de áudio. Verifique se o arquivo está na pasta 'public' do projeto.`);
        return false;
      }

      const arrayBuffer = await response.arrayBuffer();
      return await this.decodeAndSetBuffer(arrayBuffer);

    } catch (e) {
      console.error("Erro de rede ou configuração ao carregar a música:", e);
      return false;
    }
  }

  // Novo método para carregar arquivo direto do input do usuário
  public async loadAudioFromFile(file: File): Promise<boolean> {
    if (!this.ctx) return false;
    try {
        const arrayBuffer = await file.arrayBuffer();
        return await this.decodeAndSetBuffer(arrayBuffer);
    } catch (e) {
        console.error("Erro ao ler o arquivo local:", e);
        return false;
    }
  }

  private async decodeAndSetBuffer(arrayBuffer: ArrayBuffer): Promise<boolean> {
      if (!this.ctx) return false;
      try {
        this.backingBuffer = await this.ctx.decodeAudioData(arrayBuffer);
        return true;
      } catch (decodeError) {
        console.error("Erro ao decodificar o áudio. O arquivo pode estar corrompido ou em formato não suportado.", decodeError);
        return false;
      }
  }

  public playBackingTrack() {
    if (!this.ctx || !this.backingBuffer) return;

    // Se houver uma música tocando, para ela antes de começar outra
    this.stopBackingTrack();

    this.backingSource = this.ctx.createBufferSource();
    this.backingSource.buffer = this.backingBuffer;
    this.backingSource.connect(this.ctx.destination);
    
    // Loop true se quiser que a música repita (opcional, aqui deixei false para acabar com o jogo)
    this.backingSource.loop = false; 
    
    this.backingSource.start(0);
  }

  public stopBackingTrack() {
    if (this.backingSource) {
      try {
        this.backingSource.stop();
      } catch (e) {
        // Ignora erros se já estiver parado
      }
      this.backingSource = null;
    }
  }

  public playHitSound(lane: number) {
    if (!this.ctx) return;
    
    // Resume context if suspended (browser autoplay policy)
    if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
    }
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // Different pitch for each lane
    const freqs = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5 (C Major Chord)
    
    osc.type = 'triangle';
    osc.frequency.value = freqs[lane] || 440;
    
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.3);
  }

  public playMissSound() {
    if (!this.ctx) return;

    if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
    }
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.value = 100; // Low buzz
    
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
  }

  public resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }
}

export const audioService = new AudioService();
