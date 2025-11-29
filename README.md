# Axé Hero: Guitarra Elétrica Baiana

Bem-vindo ao Axé Hero, um jogo de ritmo inspirado no Guitar Hero, mas com o gingado e a energia do Axé Music da Bahia! Use sua guitarra controladora customizada (ESP32) ou o teclado para acertar as notas no ritmo da música e se tornar o maior Axé Hero!

## Funcionalidades

- **Jogabilidade Cativante:** Inspirado em jogos de ritmo clássicos, com notas caindo em pistas coloridas.
- **Controle por Guitarra ESP32:** Conecte sua guitarra customizada via WebSocket para uma experiência imersiva.
- **Teclado Suporte:** Jogue usando as teclas do teclado para as pistas (A, S, D, F).
- **Música de Fundo:** Sincronize suas ações com o som envolvente do Axé.
- **Sistema de Pontuação e Multiplicador:** Acumule pontos e mantenha sua sequência de acertos para multiplicar sua pontuação.
- **Feedback Visual e Sonoro:** Receba feedback instantâneo de acertos e erros, com efeitos visuais e sonoros impactantes.
- **Recordes:** Salve sua melhor pontuação e desafie-se a superá-la.

## Pré-requisitos

Para rodar este projeto, você precisará ter instalado:

-   **Node.js** (versão 18 ou superior)
-   **npm** (gerenciador de pacotes do Node.js, geralmente vem com o Node.js)
-   **Arduino IDE** (para programar o ESP32)
-   **Extensão ESP32** para Arduino IDE (consulte a documentação do ESP32 para instalação)

## Configuração do Projeto

Siga os passos abaixo para configurar e rodar o jogo:

### 1. Configuração do Frontend (Jogo no Navegador)

1.  Navegue até o diretório raiz do projeto:
    ```bash
    cd /home/mandrade/code/axé_hero_teste
    ```
2.  Instale as dependências do frontend:
    ```bash
    npm install
    ```
3.  Inicie o servidor de desenvolvimento do frontend. Deixe este terminal aberto.
    ```bash
    npm run dev
    ```
    O jogo estará acessível no seu navegador, geralmente em `http://localhost:5173`.

### 2. Configuração do Backend (Servidor WebSocket)

Este servidor Node.js atua como uma ponte entre a guitarra ESP32 e o jogo no navegador.

1.  Se você ainda não o fez, instale a dependência `ws` para o servidor WebSocket:
    ```bash
    npm install ws
    ```
2.  **Abra um NOVO terminal** (mantenha o terminal do frontend rodando).
3.  Navegue até o diretório raiz do projeto:
    ```bash
    cd /home/mandrade/code/axé_hero_teste
    ```
4.  Inicie o servidor WebSocket. Deixe este terminal aberto.
    ```bash
    node server.js
    ```
    Você verá mensagens indicando que o servidor iniciou na porta `8080`.

### 3. Configuração do ESP32 (Guitarra Controladora)

1.  Abra o arquivo `esp.ino` no **Arduino IDE**.
2.  **Modifique as variáveis de conexão Wi-Fi:**
    -   `const char *ssid = "SEU_NOME_DA_REDE_WIFI";`
    -   `const char *password = "SUA_SENHA_WIFI";`
3.  **Obtenha o Endereço IP Local do seu Computador:**
    -   No **Windows**: Abra o Prompt de Comando e digite `ipconfig`. Procure por "IPv4 Address".
    -   No **macOS/Linux**: Abra o Terminal e digite `ifconfig` ou `ip a`. Procure pelo endereço IP da sua interface de rede (geralmente `en0`, `wlan0` ou `eth0`).
    -   Este é o IP que o ESP32 usará para se conectar ao servidor WebSocket no seu computador.
4.  **Modifique o endereço IP do servidor WebSocket no `esp.ino`:**
    -   `const char *websocket_server_ip = "SEU_IP_DO_COMPUTADOR_AQUI";`
    -   **NÃO use "localhost" ou "127.0.0.1"**, pois o ESP32 não resolverá este nome corretamente na rede.
5.  **Conecte seu ESP32** ao computador via USB.
6.  No Arduino IDE, selecione a placa ESP32 correta e a porta serial.
7.  Faça o upload do código (`esp.ino`) para o seu ESP32.
8.  Abra o Serial Monitor (no Arduino IDE) para verificar o status da conexão do ESP32.

### 4. Arquivo de Música

-   Coloque seu arquivo de música (`.mp3`) chamado `music.mp3` na pasta `public/` do projeto (ex: `/home/mandrade/code/axé_hero_teste/public/music.mp3`).
-   **Importante:** Se você adicionou o arquivo de música após iniciar o servidor de desenvolvimento (passo 1 da configuração do Frontend), **reinicie o servidor de desenvolvimento** para que ele reconheça o novo arquivo.

## Como Jogar

1.  Certifique-se de que o servidor do Frontend, o servidor WebSocket e a guitarra ESP32 estejam todos rodando e conectados.
2.  No menu do jogo, o status "Guitarra Conectada" deve aparecer se tudo estiver configurado corretamente.
3.  Você pode iniciar o jogo clicando em "Tocar o Trio" ou, mais imersivamente, **pressionando o botão VERDE da sua guitarra ESP32** enquanto estiver no menu.
4.  Durante o jogo, acerte as notas pressionando os botões da guitarra correspondentes às pistas coloridas ou usando as teclas do teclado (A, S, D, F).
5.  Mantenha sua sequência de acertos para aumentar seu multiplicador de pontos!

## Solução de Problemas Comuns

-   **"Guitarra Não Conectada" no Frontend:**
    -   Verifique se o servidor WebSocket (`node server.js`) está rodando.
    -   Verifique se o ESP32 está conectado ao Wi-Fi e ao servidor WebSocket (olhe o Serial Monitor do Arduino IDE).
    -   Certifique-se de que o `websocket_server_ip` no `esp.ino` é o IP **correto** do seu computador.
-   **Acertos Contam, mas Multiplicador Zera (Mensagem "VACILOU, PAE"):**
    -   Este problema de "debounce" já foi tratado no software. Certifique-se de que você está rodando a versão mais recente do frontend. Pode ser necessário reiniciar o `npm run dev`.
-   **Música Não Toca:**
    -   Verifique se o arquivo `public/music.mp3` existe.
    -   Certifique-se de que reiniciou o servidor de desenvolvimento (`npm run dev`) após adicionar o arquivo de música.
-   **Erros de Conexão no Console do Navegador:**
    -   Verifique se o `wsUrl` configurado no frontend (que por padrão é `ws://localhost:8080`) corresponde à porta do seu servidor WebSocket.

---

Divirta-se jogando Axé Hero!