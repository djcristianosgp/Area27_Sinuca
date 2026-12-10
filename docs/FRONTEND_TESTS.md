# Relatório de Testes e Validação — Área27 Sinuca

## 1. Resumo de Compilação e Memória (PlatformIO)

| Ambiente | Alvo | Flash Antes | Flash Depois | Economia | RAM Depois | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `esp01_1m` | ESP8266 ESP-01 (1MB) | 650.685 / 761.840 B (85,4%) | **554.613 / 761.840 B (72,8%)** | **-96.072 B (-12,6%)** | 42.540 / 81.920 B (51,9%) | **SUCCESS** |
| `nodemcuv2` | NodeMCU 1.0 (4MB) | — | **554.613 / 1.044.464 B (53,1%)** | — | 42.540 / 81.920 B (51,9%) | **SUCCESS** |

## 2. Otimização de Assets (`scripts/build_web.py`)
- **Total bruto (HTML + CSS + JS)**: `121.393 bytes`
- **Total comprimido em Flash (`gzip` nível 9 em `PROGMEM`)**: `29.294 bytes` (~28,6 KB)
- **Detalhamento**:
  - `css/app.css`: `16.972 B` → `3.311 B` (gzip)
  - `js/api.js`: `3.988 B` → `1.334 B` (gzip)
  - `js/app.js`: `77.609 B` → `15.938 B` (gzip)
  - 13 páginas HTML (`index`, `match`, `players`, `profile`, `ranking`, `history`, `seasons`, `hall`, `championship`, `tv`, `settings`, `wifi`, `about`): `8.711 B` somados (gzip)

## 3. Verificações Executadas
1. **Sintaxe JavaScript**: `node --check` executado em `js/api.js` e `js/app.js` — **PASS** (0 erros de sintaxe).
2. **Pipeline `build_web.py`**: Geração de `WebPages.h` com todos os 16 arquivos sem avisos de arquivo ausente — **PASS**.
3. **Compilação `esp01_1m` e `nodemcuv2`**: `pio run -e esp01_1m -e nodemcuv2` — **PASS** (ambos compilados com sucesso).
4. **Cobertura de Rotas HTTP (`WebServerManager.cpp`)**:
   - `/`, `/index.html`, `/match.html`, `/players.html`, `/profile.html`, `/ranking.html`, `/history.html`, `/seasons.html`, `/hall.html`, `/championship.html`, `/tv`, `/tv.html`, `/settings.html`, `/wifi.html`, `/about.html`
   - `/css/app.css` (alias `/style.css`), `/js/api.js` (alias `/api.js`), `/js/app.js` (alias `/app.js`)
   - Todas servidas com `Content-Encoding: gzip` e `Cache-Control: public, max-age=3600` para CSS/JS.
5. **Dependências Externas**: Nenhuma dependência externa (sem Tailwind CDN, sem Google Fonts, sem bibliotecas externas).

## 4. Testes Funcionais Recomendados em Hardware Real
*(Não executados neste ambiente por ausência de placa ESP8266 física conectada na porta COM6):*
- Fluxo completo de criação, convite e finalização de partida com hardware ligado.
- Portal Cativo em modo AP (`Area27-Sinuca-Config` em `192.168.4.1`) em smartphone Android/iOS.
- Exibição contínua do Painel TV (`/tv`) em resolução 1080p.
- Exportação/importação de backup e atualização OTA em rede local.
