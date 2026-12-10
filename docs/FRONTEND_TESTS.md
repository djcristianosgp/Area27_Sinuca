# Relatório de Testes e Validação — Área27 Sinuca

## 1. Resumo de Compilação e Memória (PlatformIO)

| Ambiente | Alvo | Flash Antes (Baseline) | Flash Atual (Estabilizado) | Economia vs Baseline | RAM Atual | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `esp01_1m` | ESP8266 ESP-01 (1MB) | 650.685 / 761.840 B (85,4%) | **562.773 / 761.840 B (73,9%)** | **-87.912 B (-11,5%)** | 43.176 / 81.920 B (52,7%) | **SUCCESS** |
| `nodemcuv2` | NodeMCU 1.0 (4MB) | — | **562.773 / 1.044.464 B (53,9%)** | — | 43.176 / 81.920 B (52,7%) | **SUCCESS** |

## 2. Otimização de Assets (`scripts/build_web.py`)
- **Total bruto (HTML + CSS + JS)**: `121.758 bytes`
- **Total comprimido em Flash (`gzip` nível 9 em `PROGMEM`)**: `29.407 bytes` (~28,7 KB)

## 3. Testes Automatizados Executados
1. **Suíte de Contrato de API e Integridade (`python tests/test_api_contract.py` contra `scripts/dev_server.py`)**: **7/7 PASS** (`0.817s`):
   - `test_01_admin_login_and_pin_config`: status de configuração, rejeição de PIN errado (`401`), login admin, alteração de PIN e bloqueio de reconfiguração sem autenticação.
   - `test_02_player_login_valid_and_invalid`: validação real de PIN de jogador (`401` para PIN incorreto, `200` para válido).
   - `test_03_impersonation_blocked`: bloqueio (`403`) ao tentar criar partida, aceitar/recusar convite, entrar em sala, finalizar ou cancelar partida em nome de outro jogador.
   - `test_04_match_invites_and_join_2p_3p_4p`: criação, rejeição de convite, entrada por código e lotação para 2, 3 e 4 jogadores.
   - `test_05_match_finish_validation_and_double_finish`: conflito de partida ativa (`409`), bloqueio com convite pendente (`400`), vencedor fora da partida (`400`), bolas inválidas (`400`), finalização válida com atualização de ELO e bloqueio de dupla finalização (`400`).
   - `test_06_cancel_generates_no_stats`: cancelamento de partida sem alterar estatísticas ou histórico.
   - `test_07_backup_export_and_import`: exportação incluindo `players`, `history` e `seasons`, limpeza e restauração completa.
2. **Sintaxe JavaScript (`node --check`)**: `js/api.js` e `js/app.js` — **PASS**.
3. **Compilação Firmware (`pio run -e esp01_1m -e nodemcuv2`)**: **PASS** (0 erros, 0 warnings no código do projeto).

## 4. Limitações que Exigem Testes em Hardware Físico
*(Não executados neste ambiente por ausência de placa ESP8266 física conectada na porta COM6):*
- Gravação via USB/Serial e boot real em ESP-01 (1 MB) com LittleFS populado.
- Captive Portal em modo AP (`Area27-Sinuca-Config` em `192.168.4.1`) em smartphone Android/iOS.
- Estabilidade contínua do Painel TV (`/tv`) por longas horas em rede local.
- Atualização OTA real em `nodemcuv2` (4 MB) — **nota**: OTA via rede não é viável no ESP-01 (1 MB) devido ao tamanho do binário (~562 KB > 50% da partição de ~744 KB).
