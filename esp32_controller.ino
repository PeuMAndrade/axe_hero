#include <WiFi.h>
#include <ArduinoWebsockets.h>

using namespace websockets;

// --- CONFIGURAÇÕES DO USUÁRIO ---
const char *ssid = "VIVOFIBRA-3161";
const char *password = "8MYLhYWz8T";
const char *websocket_server_ip = "192.168.15.7";
const uint16_t websocket_server_port = 8080;
// --------------------------------

// Pinos dos botões
const int pins[] = {18, 19, 21, 27};
const char* cores[] = {"verde", "vermelha", "azul", "amarela"};
const int NUM_BOTOES = 4;

// Estados
volatile bool eventoBotao[NUM_BOTOES];
volatile bool estadoAtualISR[NUM_BOTOES];

WebsocketsClient client;


void IRAM_ATTR botaoISR0() { eventoBotao[0] = true; estadoAtualISR[0] = digitalRead(pins[0]); }
void IRAM_ATTR botaoISR1() { eventoBotao[1] = true; estadoAtualISR[1] = digitalRead(pins[1]); }
void IRAM_ATTR botaoISR2() { eventoBotao[2] = true; estadoAtualISR[2] = digitalRead(pins[2]); }
void IRAM_ATTR botaoISR3() { eventoBotao[3] = true; estadoAtualISR[3] = digitalRead(pins[3]); }

void enviarMensagemWebSocket(const char* cor, const char* estado) {
  unsigned long timestamp = millis();

  String msg = "{\"botao\":\"" + String(cor) + 
               "\",\"estado\":\"" + String(estado) +
               "\",\"timestamp\":" + String(timestamp) + "}";

  Serial.print("Enviando: ");
  Serial.println(msg);

  if (client.available())
      client.send(msg);
  else
      Serial.println("⚠ WebSocket desconectado, não foi possível enviar.");
}

void setup() {
  Serial.begin(115200);

  // Configura pinos
  for (int i = 0; i < NUM_BOTOES; i++) {
    pinMode(pins[i], INPUT_PULLUP);
    eventoBotao[i] = false;
    estadoAtualISR[i] = HIGH;
  }

  // Conectar WiFi
  Serial.println("Conectando WiFi...");
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    Serial.print(".");
  }
  Serial.println("\nWiFi OK!");
  Serial.println(WiFi.localIP());

  // WebSocket
  String url = "ws://" + String(websocket_server_ip) + ":" + String(websocket_server_port);
  Serial.println(url);

  if (client.connect(url))
      Serial.println("WebSocket conectado!");
  else {
      Serial.println("Erro ao conectar WebSocket.");
      delay(2000);
      ESP.restart();
  }

  // Handlers
  client.onMessage([&](WebsocketsMessage msg) {
    Serial.print("Recebido: ");
    Serial.println(msg.data());
  });

  // Liga interrupções
  attachInterrupt(digitalPinToInterrupt(pins[0]), botaoISR0, CHANGE);
  attachInterrupt(digitalPinToInterrupt(pins[1]), botaoISR1, CHANGE);
  attachInterrupt(digitalPinToInterrupt(pins[2]), botaoISR2, CHANGE);
  attachInterrupt(digitalPinToInterrupt(pins[3]), botaoISR3, CHANGE);
}

void loop() {
  client.poll(); // mantém WebSocket funcionando

  // Processa eventos disparados pela interrupção
  for (int i = 0; i < NUM_BOTOES; i++) {
    if (eventoBotao[i]) {
      eventoBotao[i] = false;  // limpa flag

      bool estado = estadoAtualISR[i];
      const char* estadoTxt = (estado == LOW ? "pressionado" : "solto");

      Serial.printf("Botão %s %s\n", cores[i], estadoTxt);
      enviarMensagemWebSocket(cores[i], estadoTxt);
    }
  }
}
