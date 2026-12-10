# Segurança e Modelo de Permissões — Área27 Sinuca

## 1. Autenticação

### 1.1 Administrador
- **Configuração inicial**: `GET /settings/auth/status` informa se o PIN administrativo já foi configurado (`{"configured": true|false}`).
- **Definição / Alteração do PIN**: `POST /settings/auth/config` permite definir o PIN (mínimo 4 caracteres) sem autenticação **apenas** quando ainda não configurado (`!adminConfigured`). Após configurado, exige token administrativo válido.
- **Login**: `POST /settings/auth` valida o PIN (com fallback `"0000"` apenas antes da primeira configuração) e retorna um token Bearer de 32 caracteres.

### 1.2 Jogador
- **Login**: `POST /players/login` aceita `{id | telefone, senha}`, verifica o hash armazenado e retorna um token Bearer vinculado ao `playerId`.
- **PIN padrão**: Novos jogadores recebem `"0000"` caso não informado, podendo ser resetado pelo administrador em `POST /players/reset-password`.

## 2. Autorização e Prevenção de IDOR

| Operação | Permissão Exigida | Proteção Implementada |
| :--- | :--- | :--- |
| `/players` (POST), `/players/delete`, `/players/reset-password`, `/players/clear`, `/ranking/reset` | Admin (`pid == -1`) | `checkAuthAdmin()` |
| `/api/v1/seasons/reset`, `/api/v1/backup/export`, `/api/v1/backup/import`, `/api/v1/update/start`, `/wifi/reset` | Admin (`pid == -1`) | `checkAuthAdmin()` |
| `/wifi/save` | Admin (ou modo AP) | `!sysMgr.isAPMode() && !checkAuthAdmin()` |
| `/match/create` | Jogador ou Admin | Se jogador, `creatorId` é imposto pelo token (`403` se tentar criar por terceiros) |
| `/match/join`, `/match/respond` | Jogador ou Admin | Se jogador, `playerId` é imposto pelo token (`403` se tentar agir por terceiros) |
| `/match/finish`, `/match/cancel` | Participante da partida ou Admin | Verifica `isParticipant(activeMatch, authPid)` (`403` para não-participantes) |

## 3. Tokens e Sessões
- **Geração**: Tokens aleatórios de 32 caracteres alfanuméricos gerados com `ESP.random()` (TRNG de hardware do ESP8266, substituindo `random()` não semeado).
- **Armazenamento**: Até `MAX_SESSIONS = 10` sessões em RAM, com validade de 12 horas (`SESSION_DURATION`) e limpeza segura contra wraparound de `millis()`. Quando todas as vagas estão ocupadas, a sessão mais próxima de expirar é substituída.
- **Transporte**: Header `Authorization: Bearer <token>`.

## 4. Armazenamento de PINs e Limitações do Hardware
- **Hashing**: Novos PINs e alterações usam formato `v2:` com **64 iterações de SHA-1 com salt** (`Area27_Salt_v2_`) via biblioteca nativa `Hash.h`.
- **Compatibilidade**: `AuthManager::verifyPin()` mantém leitura retrocompatível para hashes v1 (40 chars SHA-1) e PINs legados de 4 dígitos durante migração do LittleFS.
- **Por que não bcrypt/Argon2**: O ESP8266 possui apenas 80 KB de RAM total (~42 KB ocupados pelo stack Wi-Fi/HTTP) e CPU de 80 MHz com Watchdog Timer (WDT). Algoritmos memory-hard causariam exaustão de heap ou reset por WDT.
- **Rate Limiting**: Atraso progressivo (`1s × tentativas`) após falhas e bloqueio de 30 segundos após 5 tentativas inválidas consecutivas.

## 5. Limitações de Rede e Hardware
- **HTTP sem TLS**: Na rede local do salão (`192.168.x.x` / AP `192.168.4.1`), o tráfego é HTTP plano devido ao custo de RAM de sessões TLS simultâneas no ESP8266. O sistema não deve ser exposto diretamente à internet pública.
- **OTA no ESP-01 (1 MB)**: A atualização OTA via rede (`ESPhttpUpdate`) exige espaço livre equivalente ao tamanho do binário na partição de programa (`2 × sketch <= 761.840 B`). Como o firmware ocupa ~555 KB, **OTA não é viável no ESP-01 de 1 MB**, sendo suportada apenas em placas de 4 MB (`nodemcuv2`).
