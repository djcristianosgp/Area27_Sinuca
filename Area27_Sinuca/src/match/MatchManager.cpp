#include "MatchManager.h"
#include <ArduinoJson.h>

MatchManager matchMgr;

MatchManager::MatchManager() {
    activeMatch = {false, "", "par_impar_2p", 2, {0,0,0,0}, {"empty","empty","empty","empty"}, "none", 0, 0, 0};
}

void MatchManager::begin() {
    load();
}

void MatchManager::save() {
    storage.saveHistory(matchHistory, matchHistoryCount);
}

void MatchManager::load() {
    storage.loadHistory(matchHistory, matchHistoryCount);
}

String MatchManager::generateMatchCode() {
    const char charset[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    String code = "";
    code.reserve(5);
    for (int i = 0; i < 5; i++) {
        code += charset[ESP.random() % 36];
    }
    return code;
}

static bool isParticipant(const ActiveMatch& m, int pid) {
    if (pid <= 0) return false;
    for (int i = 0; i < m.maxPlayers; i++) {
        if (m.playerIds[i] == pid) return true;
    }
    return false;
}

static bool isValidMatchType(const String& t) {
    return t == "par_impar_2p" || t == "par_impar_4p" || t == "5_bolas_3p";
}

String MatchManager::getHistoryJSON() {
    JsonDocument doc;
    JsonArray arr = doc.to<JsonArray>();
    for (int i = 0; i < matchHistoryCount; i++) {
        Player* p1 = playerMgr.findById(matchHistory[i].p1_id);
        Player* p2 = playerMgr.findById(matchHistory[i].p2_id);
        Player* win = playerMgr.findById(matchHistory[i].winner_id);

        JsonObject m = arr.add<JsonObject>();
        m["id"] = matchHistory[i].id;
        m["matchType"] = matchHistory[i].matchType;
        m["p1_nome"] = p1 ? p1->nome : "Desconhecido";
        m["p2_nome"] = p2 ? p2->nome : "Desconhecido";
        m["winner_nome"] = win ? win->nome : "Desconhecido";
        m["loser_balls"] = matchHistory[i].loser_balls;
        m["elo_delta"] = matchHistory[i].elo_delta;
        m["date_str"] = matchHistory[i].date_str;
    }
    String json;
    serializeJson(doc, json);
    return json;
}

void MatchManager::updateMatchStatus() {
    if (!activeMatch.active) return;
    int acceptedCount = 0;
    for (int i = 0; i < activeMatch.maxPlayers; i++) {
        if (activeMatch.playerIds[i] > 0 && (activeMatch.invites[i] == "creator" || activeMatch.invites[i] == "accepted")) {
            acceptedCount++;
        }
    }
    if (acceptedCount >= activeMatch.maxPlayers) {
        activeMatch.status = "in_progress";
    } else {
        activeMatch.status = "waiting";
    }
}

void MatchManager::handleCreateMatch(ESP8266WebServer& server) {
    server.sendHeader("Access-Control-Allow-Origin", "*");
    int authPid = 0;
    if (!checkAuthAny(server, authPid)) return;
    if (!server.hasArg("plain")) {
        server.send(400, "application/json", "{\"error\":\"Body ausente\"}");
        return;
    }
    if (activeMatch.active) {
        server.send(409, "application/json", "{\"error\":\"Já existe uma partida ativa. Finalize ou cancele antes de criar outra.\"}");
        return;
    }

    JsonDocument doc;
    if (deserializeJson(doc, server.arg("plain"))) {
        server.send(400, "application/json", "{\"error\":\"JSON inválido\"}");
        return;
    }

    String type = doc["matchType"] | "par_impar_2p";
    if (!isValidMatchType(type)) {
        server.send(400, "application/json", "{\"error\":\"Modalidade inválida\"}");
        return;
    }

    int reqCreator = doc["playerA"] | (doc["creator"] | 0);
    int creatorId = (authPid > 0) ? authPid : reqCreator;

    // Prevent player impersonation
    if (authPid > 0 && reqCreator > 0 && reqCreator != authPid) {
        server.send(403, "application/json", "{\"error\":\"Proibido criar partida em nome de outro jogador.\"}");
        return;
    }

    if (!playerMgr.findById(creatorId)) {
        server.send(400, "application/json", "{\"error\":\"Jogador anfitrião inválido.\"}");
        return;
    }

    int playerBId = doc["playerB"] | (doc["opponent"] | 0);
    if (playerBId > 0) {
        if (playerBId == creatorId) {
            server.send(400, "application/json", "{\"error\":\"Os jogadores devem ser diferentes.\"}");
            return;
        }
        if (!playerMgr.findById(playerBId)) {
            server.send(400, "application/json", "{\"error\":\"Jogador convidado não encontrado.\"}");
            return;
        }
    }

    int maxP = (type == "par_impar_4p") ? 4 : ((type == "5_bolas_3p") ? 3 : 2);
    String code = generateMatchCode();

    activeMatch.active = true;
    activeMatch.code = code;
    activeMatch.matchType = type;
    activeMatch.maxPlayers = maxP;
    activeMatch.winner_id = 0;
    activeMatch.loser_balls = 0;
    activeMatch.startMillis = millis();

    for (int i = 0; i < 4; i++) {
        activeMatch.playerIds[i] = 0;
        activeMatch.invites[i] = "empty";
    }

    activeMatch.playerIds[0] = creatorId;
    activeMatch.invites[0] = "creator";

    if (playerBId > 0) {
        activeMatch.playerIds[1] = playerBId;
        activeMatch.invites[1] = "pending";
    }

    updateMatchStatus();

    JsonDocument res;
    res["success"] = true;
    res["code"] = code;
    res["matchType"] = type;
    res["status"] = activeMatch.status;
    String out;
    serializeJson(res, out);
    server.send(200, "application/json", out);
}

void MatchManager::handleJoinMatch(ESP8266WebServer& server) {
    server.sendHeader("Access-Control-Allow-Origin", "*");
    int authPid = 0;
    if (!checkAuthAny(server, authPid)) return;
    if (!server.hasArg("plain")) {
        server.send(400, "application/json", "{\"error\":\"Body ausente\"}");
        return;
    }

    JsonDocument doc;
    if (deserializeJson(doc, server.arg("plain"))) {
        server.send(400, "application/json", "{\"error\":\"JSON inválido\"}");
        return;
    }

    String code = doc["code"] | "";
    code.toUpperCase();
    int reqPid = doc["playerId"] | 0;

    if (authPid > 0 && reqPid > 0 && reqPid != authPid) {
        server.send(403, "application/json", "{\"error\":\"Proibido ingressar em nome de outro jogador.\"}");
        return;
    }
    int pId = (authPid > 0) ? authPid : reqPid;

    if (!playerMgr.findById(pId)) {
        server.send(400, "application/json", "{\"error\":\"Jogador inválido.\"}");
        return;
    }

    if (!activeMatch.active || activeMatch.code != code) {
        server.send(404, "application/json", "{\"error\":\"Sala não encontrada ou inativa\"}");
        return;
    }

    for (int i = 0; i < activeMatch.maxPlayers; i++) {
        if (activeMatch.playerIds[i] == pId) {
            if (activeMatch.invites[i] == "pending") {
                activeMatch.invites[i] = "accepted";
            }
            updateMatchStatus();
            server.send(200, "application/json", "{\"success\":true,\"message\":\"Retornou à sala\"}");
            return;
        }
    }

    int freeSlot = -1;
    for (int i = 0; i < activeMatch.maxPlayers; i++) {
        if (activeMatch.playerIds[i] == 0) { freeSlot = i; break; }
    }

    if (freeSlot != -1) {
        activeMatch.playerIds[freeSlot] = pId;
        activeMatch.invites[freeSlot] = "accepted";
        updateMatchStatus();
        server.send(200, "application/json", "{\"success\":true,\"message\":\"Entrou na sala\"}");
    } else {
        server.send(400, "application/json", "{\"error\":\"Sala cheia\"}");
    }
}

void MatchManager::handleRespondInvite(ESP8266WebServer& server) {
    server.sendHeader("Access-Control-Allow-Origin", "*");
    int authPid = 0;
    if (!checkAuthAny(server, authPid)) return;
    if (!server.hasArg("plain")) {
        server.send(400, "application/json", "{\"error\":\"Body ausente\"}");
        return;
    }

    JsonDocument doc;
    if (deserializeJson(doc, server.arg("plain"))) {
        server.send(400, "application/json", "{\"error\":\"JSON inválido\"}");
        return;
    }

    int reqPid = doc["playerId"] | 0;
    if (authPid > 0 && reqPid > 0 && reqPid != authPid) {
        server.send(403, "application/json", "{\"error\":\"Proibido responder convite em nome de outro jogador.\"}");
        return;
    }
    int pId = (authPid > 0) ? authPid : reqPid;

    String action = doc["action"] | "";
    if (action != "accept" && action != "reject") {
        server.send(400, "application/json", "{\"error\":\"Ação inválida (use accept ou reject)\"}");
        return;
    }

    if (!activeMatch.active) {
        server.send(404, "application/json", "{\"error\":\"Nenhuma partida ativa\"}");
        return;
    }

    bool found = false;
    for (int i = 0; i < activeMatch.maxPlayers; i++) {
        if (activeMatch.playerIds[i] == pId) {
            if (activeMatch.invites[i] == "creator") {
                server.send(400, "application/json", "{\"error\":\"O anfitrião não pode rejeitar o próprio convite\"}");
                return;
            }
            found = true;
            if (action == "accept") {
                activeMatch.invites[i] = "accepted";
            } else {
                activeMatch.playerIds[i] = 0;
                activeMatch.invites[i] = "empty";
            }
            break;
        }
    }

    if (found) {
        updateMatchStatus();
        server.send(200, "application/json", "{\"success\":true,\"message\":\"Resposta registrada\"}");
    } else {
        server.send(404, "application/json", "{\"error\":\"Jogador não está no convite\"}");
    }
}

void MatchManager::handleGetActiveMatch(ESP8266WebServer& server) {
    server.sendHeader("Access-Control-Allow-Origin", "*");
    JsonDocument doc;
    doc["active"] = activeMatch.active;
    doc["code"] = activeMatch.code;
    doc["matchType"] = activeMatch.matchType;
    doc["maxPlayers"] = activeMatch.maxPlayers;
    doc["status"] = activeMatch.status;
    doc["winner"] = activeMatch.winner_id;
    doc["loser_balls"] = activeMatch.loser_balls;

    JsonArray arr = doc["players"].to<JsonArray>();
    for (int i = 0; i < activeMatch.maxPlayers; i++) {
        int pId = activeMatch.playerIds[i];
        Player* pObj = (pId > 0) ? playerMgr.findById(pId) : nullptr;
        JsonObject po = arr.add<JsonObject>();
        po["slot"] = i;
        po["id"] = pId;
        po["nome"] = pObj ? pObj->nome : "Vaga Livre";
        po["elo"] = pObj ? pObj->elo : 1000;
        po["invite"] = activeMatch.invites[i];
    }
    String json;
    serializeJson(doc, json);
    server.send(200, "application/json", json);
}

void MatchManager::handleFinishMatch(ESP8266WebServer& server) {
    server.sendHeader("Access-Control-Allow-Origin", "*");
    int authPid = 0;
    if (!checkAuthAny(server, authPid)) return;
    if (!server.hasArg("plain")) {
        server.send(400, "application/json", "{\"error\":\"Body ausente\"}");
        return;
    }

    if (!activeMatch.active || activeMatch.status == "finished") {
        server.send(400, "application/json", "{\"error\":\"Nenhuma partida ativa para finalizar\"}");
        return;
    }

    if (activeMatch.status != "in_progress") {
        server.send(400, "application/json", "{\"error\":\"A partida ainda aguarda todos os jogadores confirmarem\"}");
        return;
    }

    if (authPid > 0 && !isParticipant(activeMatch, authPid)) {
        server.send(403, "application/json", "{\"error\":\"Apenas participantes da partida ou administrador podem finalizá-la.\"}");
        return;
    }

    JsonDocument doc;
    if (deserializeJson(doc, server.arg("plain"))) {
        server.send(400, "application/json", "{\"error\":\"JSON inválido\"}");
        return;
    }

    int winVal = doc["winner_id"] | (doc["winner"] | 0);
    if (winVal <= 0 || !isParticipant(activeMatch, winVal)) {
        server.send(400, "application/json", "{\"error\":\"O vencedor informado não participa desta partida\"}");
        return;
    }

    int loserBalls = doc["loser_balls"] | (doc["loserBalls"] | 0);
    if (loserBalls < 0 || loserBalls > 7) {
        server.send(400, "application/json", "{\"error\":\"Quantidade de bolas restantes inválida (0 a 7)\"}");
        return;
    }

    // Lock match state before computing stats to prevent double-counting
    activeMatch.active = false;
    activeMatch.status = "finished";
    activeMatch.winner_id = winVal;
    activeMatch.loser_balls = loserBalls;

    int p1_id = activeMatch.playerIds[0];
    int p2_id = activeMatch.playerIds[1];
    int eloDelta = 0;

    // ELO calculation is only defined for 1v1 (par_impar_2p); 3p/4p ELO rules require business definition
    if (activeMatch.matchType == "par_impar_2p") {
        Player* pA = playerMgr.findById(p1_id);
        Player* pB = playerMgr.findById(p2_id);
        if (pA && pB) {
            float expectedA = 1.0f / (1.0f + pow(10.0f, (pB->elo - pA->elo) / 400.0f));
            float scoreA = (winVal == p1_id) ? 1.0f : 0.0f;
            int rawDelta = (int)(32.0f * (scoreA - expectedA));
            eloDelta = abs(rawDelta);

            Player* winner = (winVal == p1_id) ? pA : pB;
            Player* loser  = (winVal == p1_id) ? pB : pA;

            winner->vitorias++;
            winner->current_streak++;
            if (winner->current_streak > winner->max_win_streak) winner->max_win_streak = winner->current_streak;
            winner->elo += eloDelta;
            if (winner->elo > winner->peak_elo) winner->peak_elo = winner->elo;
            if (loserBalls == 0) winner->shutout_count++;

            loser->derrotas++;
            loser->current_streak = 0;
            loser->elo = max(100, loser->elo - eloDelta);

            playerMgr.save();
        }
    }

    if (matchHistoryCount < MAX_HISTORY) {
        matchHistory[matchHistoryCount] = { matchHistoryCount + 1, activeMatch.matchType, p1_id, p2_id, winVal, loserBalls, eloDelta, "Hoje" };
        matchHistoryCount++;
        save();
    }

    server.send(200, "application/json", "{\"success\":true,\"message\":\"Partida registrada!\"}");
}

void MatchManager::handleCancelMatch(ESP8266WebServer& server) {
    server.sendHeader("Access-Control-Allow-Origin", "*");
    int authPid = 0;
    if (!checkAuthAny(server, authPid)) return;

    if (!activeMatch.active) {
        server.send(404, "application/json", "{\"error\":\"Nenhuma partida ativa para cancelar\"}");
        return;
    }

    if (authPid > 0 && !isParticipant(activeMatch, authPid)) {
        server.send(403, "application/json", "{\"error\":\"Apenas participantes da partida ou administrador podem cancelá-la.\"}");
        return;
    }

    activeMatch = {false, "", "par_impar_2p", 2, {0,0,0,0}, {"empty","empty","empty","empty"}, "none", 0, 0, 0};
    server.send(200, "application/json", "{\"success\":true,\"message\":\"Partida cancelada\"}");
}

void MatchManager::loop() {
    if (activeMatch.active && activeMatch.status == "waiting") {
        if (millis() - activeMatch.startMillis >= 1800000UL) {
            activeMatch = {false, "", "par_impar_2p", 2, {0,0,0,0}, {"empty","empty","empty","empty"}, "none", 0, 0, 0};
            Serial.println("[MATCH] Partida cancelada automaticamente por tempo limite de 30 minutos sem iniciar.");
        }
    }
}
