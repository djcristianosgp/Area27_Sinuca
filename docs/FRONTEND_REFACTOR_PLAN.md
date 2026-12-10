# Plano de Refatoração Visual e Arquitetural — Área27 Sinuca

## 1. Auditoria do Estado Atual

### 1.1 Hardware e Limites (Baseline `esp01_1m`)
- **Placa alvo principal**: `esp01_1m` (ESP8266, 80 MHz, 80 KB RAM, 1 MB Flash).
- **Placa secundária**: `nodemcuv2` (4 MB Flash).
- **Uso atual de memória (compilação baseline)**:
  - **RAM**: `42.428 / 81.920 bytes` (**51,8%**)
  - **Flash**: `650.685 / 761.840 bytes` (**85,4%** — apenas ~111 KB livres para código + páginas web + margem OTA).
- **Tamanho atual de `WebPages.h`**: `130.444 bytes` (HTML, CSS e JS armazenados sem minificação e sem compressão em `PROGMEM`).

### 1.2 Arquitetura Atual do Frontend
- Arquivos em `Area27_Sinuca/data/www/`: `index.html`, `match.html`, `players.html`, `ranking.html`, `profile.html`, `tv.html`, `hall.html`, `championship.html`, `settings.html`, `about.html`, `wifi.html`, `style.css`, `api.js`, `app.js` (60,6 KB).
- `scripts/build_web.py` embute os arquivos em `WebPages.h` como strings `PROGMEM` brutas.
- `WebServerManager::handleFileRead()` serve os assets via `server.send_P(...)` sem `Content-Encoding: gzip` e sem cache para CSS/JS.
- Não existem rotas dedicadas para `history.html` e `seasons.html` no `WebServerManager.cpp`.

### 1.3 Dependências Externas no Protótipo Stitch
Os HTMLs de referência em `Prototipo/stitch_rea27_sinuca_interface_redesign/` utilizam:
- Tailwind CSS via CDN (`cdn.tailwindcss.com`)
- Google Fonts (`Hubot Sans`, `Commissioner`, `Red Hat Mono`)
- Material Symbols Outlined via Google Fonts

**Decisão obrigatória**: Nenhuma dessas dependências externas será usada no firmware final. Todos os tokens visuais, tipografia (pilha nativa do sistema), layout responsivo e ícones (SVGs inline mínimos e reutilizáveis) serão embarcados localmente.

---

## 2. Arquitetura Proposta do Frontend

### 2.1 Estrutura de Arquivos (`Area27_Sinuca/data/www/`)
Para minimizar requisições HTTP simultâneas no ESP8266 (que possui recursos limitados de sockets/RAM) e evitar duplicação:
- `css/app.css`: Design tokens (`:root`), reset leve, tipografia, grid/layout (sidebar desktop + bottom nav mobile + modal "Mais"), componentes reutilizáveis (cards, botões, inputs, tabelas, badges, modais, toasts) e estilos específicos do Modo TV e Wizard Wi-Fi.
- `js/api.js`: Cliente HTTP centralizado (`apiFetch` / `apiGet` / `apiPost`), gerenciamento de token (`localStorage`), timeout via `AbortController`, tratamento de `401`, detecção de dispositivo offline e sanitização/escape.
- `js/app.js`: Shell compartilhado (renderização de navegação lateral/inferior, drawer "Mais", status de autenticação, toast global, modal de confirmação/login, ícones SVG inline reutilizáveis, utilitários de formatação pt-BR) e controladores modulares por página (`data-page="..."`).
- Páginas HTML semânticas e enxutas (apenas estrutura de conteúdo; navegação e modais globais injetados pelo `app.js` para evitar repetição em 12 arquivos):
  - `index.html` (Painel Principal / Dashboard)
  - `match.html` (Nova Partida & Partida Ativa integradas com fluxo claro)
  - `ranking.html` (Ranking Geral + Pódio Top 3)
  - `players.html` (Jogadores + Busca + Cadastro)
  - `profile.html` (Perfil do Jogador + Estatísticas + H2H)
  - `history.html` (Histórico de Partidas com filtros)
  - `tv.html` (Painel TV Modo Salão — independente, sem menu admin)
  - `championship.html` (Campeonato — chaveamento local / estado vazio honesto)
  - `seasons.html` (Temporadas — ativa, encerramento e histórico)
  - `hall.html` (Hall da Fama — recordes reais e campeões)
  - `settings.html` (Configurações — Auth, Wi-Fi, Backup, OTA, Zona de Perigo)
  - `wifi.html` (Configuração Wi-Fi / Portal Cativo AP)
  - `about.html` (Sobre / Versão e Diagnóstico)

### 2.2 Pipeline de Build (`scripts/build_web.py` + `WebServerManager.cpp`)
- **Minificação + Gzip em `PROGMEM`**:
  - `build_web.py` minificará HTML, CSS e JS (remoção de comentários, espaços redundantes) e aplicará compressão `gzip` (nível 9).
  - Cada asset será gravado em `WebPages.h` como `const uint8_t <VAR>_GZ[] PROGMEM` + `const size_t <VAR>_GZ_LEN`.
  - `WebServerManager::handleFileRead()` enviará `Content-Encoding: gzip` e `Cache-Control: public, max-age=3600` para `/css/app.css`, `/js/api.js`, `/js/app.js` (mantendo compatibilidade com `/style.css`, `/app.js`, `/api.js` se necessário).
  - **Ganho esperado**: Redução de ~130 KB para ~25–35 KB em Flash, liberando ~95–100 KB na partição de programa do `esp01_1m`.

---

## 3. Mapeamento Completo da API Existente

| Endpoint | Método | Auth | Payload / Params | Resposta | Observações |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/v1/tv` | GET | Público | — | `{activeMatch, ranking, history}` | Usado pelo Painel TV |
| `/api/v1/history` | GET | Público | — | `HistoryItem[]` | Até 50 partidas |
| `/api/v1/stats` | GET | Público | — | `{totalPlayers, totalMatches}` | Métricas globais |
| `/api/v1/seasons` | GET | Público | — | `SeasonRecord[]` | Em RAM no firmware |
| `/api/v1/seasons/reset` | POST | Admin | — | `{success, message}` | Coroa top1 e reseta ELO=1000 |
| `/api/v1/backup/export` | GET | Admin | — | `{players, history}` | JSON completo |
| `/api/v1/backup/import` | POST | Admin | `{players, history}` | `{success, message}` | Escrita atômica |
| `/api/v1/update/check` | GET | Público | — | `{current_version, latest_version, update_available, firmware_url, changelog}` | Requer internet |
| `/api/v1/update/start` | POST | Admin | `{url?}` | `{success, message}` | Reinicia ESP após OTA |
| `/players` | GET | Público | — | `Player[]` | Lista sem senha |
| `/players` | POST | Admin | `{nome, telefone?, senha?}` | `201 {success, id, nome, telefone}` | Senha padrão `"0000"` |
| `/players/login` | POST | Público | `{id? \| telefone?, senha}` | `{success, token, player}` | Retorna Bearer token |
| `/players/delete` | POST | Admin | `{id}` | `{success, message}` | Remove jogador |
| `/players/reset-password` | POST | Admin | `{id, senha}` | `{success, message}` | Reseta PIN |
| `/players/clear` | POST | Admin | — | `{success, message}` | Apaga todos jogadores |
| `/ranking` | GET | Público | — | `Player[]` | Não ordenado; ordenar no client |
| `/ranking/reset` | POST | Admin | — | `{success, message}` | Zera ELO/V/D/streak |
| `/settings/auth` | POST | Público | `{pin}` | `{success, token, message}` | Fallback `"0000"` se não config. |
| `/settings/auth/config` | POST | Público (1ª vez) | `{pin}` (>=4 chars) | `{success, message}` | 403 se já configurado |
| `/match/create` | POST | Any | `{matchType, playerA, playerB?}` | `{success, code, matchType, status}` | `par_impar_2p`, `par_impar_4p`, `5_bolas_3p` |
| `/match/join` | POST | Any | `{code, playerId}` | `{success, message}` | Entra/aceita vaga |
| `/match/respond` | POST | Any | `{playerId, action}` | `{success, message}` | `"accept"` ou `"reject"` |
| `/match/active` | GET | Público | — | `{active, code, matchType, maxPlayers, status, winner, loser_balls, players[]}` | Estado atual da mesa |
| `/match/finish` | POST | Any | `{winner_id, loser_balls}` | `{success, message}` | Calcula ELO e salva histórico |
| `/match/cancel` | POST | Any | — | `{success, message}` | Cancela partida ativa |
| `/wifi/scan` | GET | Público | — | `[{ssid, rssi}]` | Lista redes próximas |
| `/wifi/save` | POST | Admin (ou AP) | form `ssid`, `password` | HTML 200 + `ESP.restart()` | Aceita form-urlencoded |
| `/wifi/reset` | POST | Admin | — | `{success, message}` + `ESP.restart()` | Volta ao modo AP |

---

## 4. Problemas e Limitações Identificados no Backend

1. **Parsing manual por `indexOf` em rotas críticas**: `/settings/auth`, `/settings/auth/config`, `/api/v1/update/start` e `MatchManager` usam `indexOf("\"chave\":\"")` em vez de `ArduinoJson`. O frontend deve enviar JSON compacto (`JSON.stringify`) sem espaços extras.
2. **Temporadas em memória volátil**: `seasonsHistory` em `WebServerManager.cpp` fica apenas em RAM e é perdida ao reiniciar; `vice` e `third` são strings fixas (`"Vice-Campeão"`, `"Terceiro Colocado"`). A interface exibirá aviso honesto quando não houver dados ou quando forem limitados pelo firmware.
3. **Partidas 3P / 4P**: `handleCreateMatch` lê apenas `playerA` e `playerB`; os demais jogadores entram via `/match/join` com o código da sala. `handleFinishMatch` calcula ELO apenas entre `playerIds[0]` e `playerIds[1]`, e grava `date_str` como `"Hoje"`.
4. **Sem endpoint de status do PIN Admin**: Não há `GET /settings/auth/status` para saber se o PIN já foi configurado; o fluxo de configuração inicial deve tratar o retorno `403` de `/settings/auth/config`.
5. **Escapamento JSON**: `PlayerManager::getPlayersJSON()` e `MatchManager::getHistoryJSON()` concatenam `nome` diretamente; nomes com aspas duplas podem quebrar o JSON.
6. **Sem persistência de Campeonato no backend**: O chaveamento de campeonato é gerenciado localmente (`localStorage`), devendo deixar isso claro na UI.

---

## 5. Ordem de Execução

1. **Fase 1**: Auditoria e planejamento (`docs/FRONTEND_REFACTOR_PLAN.md`) — **Concluída**.
2. **Fase 2**: Fundação (`css/app.css`, `js/api.js`, `js/app.js`, atualização de `build_web.py` e `WebServerManager.cpp` com gzip + novas rotas `/history.html` e `/seasons.html`), validação de compilação `esp01_1m`.
3. **Fase 3**: Fluxo principal (`index.html`, `match.html` com criação e partida ativa).
4. **Fase 4**: Gestão (`players.html`, `profile.html`, `ranking.html`, `history.html`).
5. **Fase 5**: Experiências complementares (`tv.html`, `championship.html`, `seasons.html`, `hall.html`, `settings.html`, `wifi.html`, `about.html`).
6. **Fase 6**: Otimização, minificação, builds `esp01_1m` e `nodemcuv2`, medição de Flash/RAM, testes e documentação final (`FRONTEND_ARCHITECTURE.md`, `FRONTEND_TESTS.md`).
