# Arquitetura do Frontend — Área27 Sinuca

## 1. Visão Geral
O frontend embarcado foi reestruturado para oferecer uma experiência moderna, mobile-first, responsiva (smartphone, desktop e TV) e 100% autônoma (sem CDN, Google Fonts ou bibliotecas externas), respeitando os limites de Flash (1 MB) e RAM (80 KB) do **ESP8266 ESP-01**.

## 2. Estrutura de Arquivos (`Area27_Sinuca/data/www/`)

- **`css/app.css`**:
  - Design tokens (`:root`) alinhados ao protótipo Google Stitch (`#101412`, `#191F1B`, `#202923`, `#20C875`, `#123D2A`, `#F4F7F4`, `#929D95`, `#E5B94B`, `#E05252`).
  - Tipografia nativa do sistema (`system-ui`, `ui-monospace`) com `tabular-nums` para ELO, placares e códigos.
  - Shell responsivo: barra lateral fixa (`240px`) em desktop (`>= 1024px`) e barra de navegação inferior (`64px`) + drawer "Mais" em mobile.
  - Componentes reutilizáveis: `.card`, `.btn`, `.input`, `.select`, `.badge`, `.table`, `.modal-box`, `.toast`, `.winner-card`, `.ball-btn`, `.tv-page` e `.wizard-card`.

- **`js/api.js`**:
  - Cliente HTTP centralizado (`window.Api`) com `get`, `post` e `postForm`.
  - Gerenciamento de sessão em `localStorage` (`area27_auth_token`, `area27_is_admin`, `area27_current_user`).
  - Injeção automática do header `Authorization: Bearer <token>`.
  - `AbortController` para timeouts configuráveis (8s padrão, 15s para scan Wi-Fi e OTA).
  - Tratamento global de `401 Unauthorized` (limpa sessão e dispara evento `area27:unauthorized`) e detecção de indisponibilidade (`#offline-banner`).
  - Serialização JSON compacta (`JSON.stringify`) compatível com parsers manuais do firmware.

- **`js/app.js`**:
  - **Shell Compartilhado (`mountShell`)**: injeta sidebar, topbar, status de autenticação, banner offline, bottom nav e drawer "Mais", evitando duplicação de HTML nas 13 telas.
  - **Ícones SVG Inline (`SVG`)**: ícones vetoriais mínimos embutidos no JS, eliminando fontes de ícones externas.
  - **Modais e Feedback**: `toast()`, `confirmDialog()` (Promise-based) e `promptAuth()` (login de jogador ou admin).
  - **Roteador por Página (`Pages`)**: inicializa apenas o controlador correspondente ao atributo `data-page` do `<body>`.

- **Pipeline de Build**: `scripts/build_web.py` minifica e comprime os 16 arquivos com `gzip` nível 9 (~29,4 KB em `PROGMEM`), servidos por `WebServerManager.cpp` com `Content-Encoding: gzip` e `Cache-Control: public, max-age=3600` para CSS/JS.
- **Integração de Segurança**: `settings.html` consulta `GET /settings/auth/status` para exibir a configuração inicial do PIN apenas quando necessário, e informa explicitamente a limitação de OTA no ESP-01 (1 MB).

## 3. Pipeline de Build e Otimização (`scripts/build_web.py`)
1. Minifica HTML, CSS e JS em Python puro (zero dependências externas).
2. Comprime cada arquivo com `gzip` nível 9.
3. Gera `Area27_Sinuca/WebPages.h` com arrays `PROGMEM` (`const uint8_t ..._GZ[] PROGMEM`) e constantes `_LEN`.
4. `WebServerManager::handleFileRead()` serve os assets com `Content-Encoding: gzip` e `Cache-Control: public, max-age=3600` para CSS/JS, reduzindo o número de requisições ao ESP8266 e economizando mais de 100 KB de Flash.

## 4. Melhorias de UX Implementadas
- **Navegação unificada**: 5 destinos principais no mobile (`Início`, `Partidas`, `Ranking`, `Jogadores`, `Mais`) e 9 módulos + `Modo TV` no desktop.
- **Dashboard operacional**: exibe partida ao vivo ou CTA direto para iniciar partida, métricas reais, Top 3 e últimos resultados.
- **Fluxo de Partida simplificado**: entrada rápida por código da sala, preservação de estado ao alternar modalidade, busca instantânea de jogadores, cópia do código da sala com 1 toque, proteção contra duplo envio ao finalizar partida e confirmação em modal.
- **Painel TV independente**: sem menus administrativos, tipografia escalável (`clamp`), relógio ao vivo, atualização parcial a cada 5s (pausa em aba oculta) e resiliência a falhas de rede sem apagar a tela.
- **Wizard Wi-Fi AP**: 4 passos claros com scan de redes, indicador de intensidade de sinal (RSSI), alternância de visibilidade da senha e entrada manual de SSID.
- **Transparência de dados**: não simula histórico de temporadas, variações de posição no ranking ou campeonatos no servidor; exibe estados vazios ou indicação clara de armazenamento local quando aplicável.
