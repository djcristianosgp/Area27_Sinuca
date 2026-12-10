# Relatório de Auditoria Técnica e Estabilização — Área27 Sinuca

## 1. Visão Geral
Auditoria corretiva realizada sobre o firmware modular (`Area27_Sinuca/src/`), frontend embarcado (`Area27_Sinuca/data/www/`), servidor local (`scripts/dev_server.py`) e pipeline de CI (`.github/workflows/build.yml`).

## 2. Problemas Encontrados e Correções Aplicadas

### 2.1 Autenticação e Autorização
- **Problema**: `checkAuthAny()` não retornava o `playerId` autenticado, permitindo que qualquer jogador autenticado criasse partidas, aceitasse/rejeitasse convites, entrasse em salas ou finalizasse/cancelasse partidas em nome de terceiros (IDOR).
- **Correção**: Adicionado `checkAuthAny(int& outPlayerId)` em `WebServerManager` e validação estrita de identidade em `MatchManager` (`403 Forbidden` para tentativas de personificação ou ações de não-participantes em `/match/finish` e `/match/cancel`).
- **Problema**: `generateToken()` e `generateMatchCode()` usavam `random()` sem seed de hardware.
- **Correção**: Substituído por `ESP.random()` (TRNG de hardware do ESP8266).
- **Problema**: `/settings/auth/config` bloqueava permanentemente alterações após configuração inicial e usava parsing por `indexOf`.
- **Correção**: Adicionado `GET /settings/auth/status`, parsing via `ArduinoJson` e permissão de atualização de PIN mediante token administrativo válido.

### 2.2 Integridade das Partidas (`MatchManager.cpp`)
- **Problema**: `handleFinishMatch()` não verificava se havia partida ativa, se todos os jogadores haviam aceitado, se o vencedor participava da partida ou se `loser_balls` estava no intervalo válido (`0..7`), permitindo dupla contagem e resultados inválidos.
- **Correção**: Validação de `activeMatch.active`, `status == "in_progress"`, participação do vencedor, limites de `loser_balls` (`0..7`), bloqueio contra dupla finalização e `409 Conflict` ao tentar criar partida com outra ativa.
- **Problema**: Concatenação manual de strings JSON em `getPlayersJSON()` e `getHistoryJSON()` quebrava quando nomes continham aspas (ex.: `Rafael "Tigre"`).
- **Correção**: Serialização completa via `ArduinoJson`.

### 2.3 Regras de Negócio Pendentes (3P e 4P)
- **Par ou Ímpar 2 jogadores (`par_impar_2p`)**: Cálculo de ELO 1v1 (`K=32`) ativo e validado.
- **Par ou Ímpar 4 jogadores (`par_impar_4p`) e Five Balls 3 jogadores (`5_bolas_3p`)**: O firmware anterior calculava ELO apenas entre `playerIds[0]` e `playerIds[1]`, ignorando os demais participantes. Como não há regra de negócio aprovada para divisão de ELO em duplas (formação de times) ou multiplayer (3 jogadores), essas modalidades registram a partida no histórico com `elo_delta = 0` até definição oficial da regra de pontuação.

### 2.4 Persistência e Backup (`StorageManager.cpp`)
- **Problema**: Temporadas (`seasonsHistory`) ficavam apenas em RAM (perdidas no reboot) e não integravam o backup; `loadPlayers`/`loadHistory` não acionavam o fallback `.bak` de `readJson()`.
- **Correção**: Implementados `loadSeasons()` e `saveSeasons()` com escrita atômica em `/seasons.json`, backup/restauração incluindo `seasons`, validação de schema/limites em `importBackup()` e uso consistente de `readJson()`.

### 2.5 Pipeline CI e Limitação de OTA
- **Problema**: `.github/workflows/build.yml` compilava para `esp8266:esp8266:generic` via `arduino-cli`, não executava `build_web.py` e fazia auto-commit de `firmware.bin` na branch `main`.
- **Correção**: Migrado para PlatformIO (`esp01_1m` e `nodemcuv2`), executando `build_web.py`, testes de contrato (`tests/test_api_contract.py`), relatório de Flash/RAM e upload de artifacts sem auto-commit.
- **Limitação OTA no ESP-01 (1 MB)**: Com binário de ~555 KB e partição de programa de ~744 KB, não há espaço para dupla imagem exigida pelo `ESPhttpUpdate`. OTA via rede é viável apenas no `nodemcuv2` (4 MB).
