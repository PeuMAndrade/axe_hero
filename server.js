// server.js
// Um servidor WebSocket simples para fazer a ponte entre o ESP32 e o frontend.
import { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ port: 8080 });

console.log('✅ Servidor WebSocket iniciado na porta 8080');

// Usamos um Set para armazenar todas as conexões de clientes
const clients = new Set();

function heartbeat() {
  this.isAlive = true;
}

const broadcastClientCount = () => {
  const countPayload = JSON.stringify({ type: 'client_count', count: clients.size });
  console.log(`Transmitindo contagem de clientes: ${clients.size}`);
  for (const client of clients) {
    if (client.readyState === client.OPEN) {
      client.send(countPayload);
    }
  }
};

wss.on('connection', ws => {
  clients.add(ws);
  ws.isAlive = true; // Assume que está vivo ao conectar
  ws.on('pong', heartbeat); // O cliente respondeu ao nosso ping

  console.log(`🔌 Cliente conectado. Total de clientes: ${clients.size}`);
  
  // Informa todos sobre a nova contagem de clientes
  broadcastClientCount();

  ws.on('message', message => {
    // Quando uma mensagem é recebida, nós a enriquecemos e retransmitimos.
    try {
      const messageStr = message.toString();
      console.log('Mensagem recebida:', messageStr);
      const data = JSON.parse(messageStr);

      // Se a mensagem tiver a propriedade 'botao', é do ESP32.
      // Adicionamos o tipo para que o frontend entenda.
      if (data.botao) {
        data.type = 'button_press';
        const newPayload = JSON.stringify(data);

        console.log('Retransmitindo mensagem enriquecida:', newPayload);

        clients.forEach(client => {
          // Verifica se o cliente não é quem enviou a mensagem e se a conexão está aberta
          if (client !== ws && client.readyState === client.OPEN) {
            client.send(newPayload);
          }
        });
      }
    } catch (e) {
      console.error('Erro ao processar mensagem:', e);
    }
  });

  ws.on('close', () => {
    clients.delete(ws);
    console.log(`💔 Cliente desconectado. Total de clientes: ${clients.size}`);
    
    // Informa os clientes restantes sobre a nova contagem
    broadcastClientCount();
  });

  ws.on('error', error => {
    console.error('Erro no WebSocket:', error);
  });
});

// Intervalo para verificar conexões "mortas"
const interval = setInterval(() => {
  wss.clients.forEach(ws => {
    if (ws.isAlive === false) {
      console.log('Cliente inativo detectado, terminando conexão.');
      return ws.terminate();
    }

    ws.isAlive = false; // Assume que está morto até que responda ao ping
    ws.ping(() => {}); // Envia o ping
  });
}, 15000); // 30 segundos

wss.on('close', () => {
  clearInterval(interval);
});

// Mensagem de log para o caso de erro no servidor principal
wss.on('error', (error) => {
    console.error('Erro no servidor WebSocket:', error);
});

