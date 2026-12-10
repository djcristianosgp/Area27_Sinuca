#include "StorageManager.h"
#include <LittleFS.h>
#include "../config/Types.h"
#include "../auth/AuthManager.h"

StorageManager storage;

bool StorageManager::begin() {
    return LittleFS.begin();
}

bool StorageManager::writeAtomic(const char* filepath, JsonDocument& doc) {
    String tmpPath = String(filepath) + ".tmp";
    String bakPath = String(filepath) + ".bak";
    
    File file = LittleFS.open(tmpPath, "w");
    if (!file) return false;
    
    if (serializeJson(doc, file) == 0) {
        file.close();
        return false;
    }
    file.close();
    
    // Backup existing
    if (LittleFS.exists(filepath)) {
        if (LittleFS.exists(bakPath)) LittleFS.remove(bakPath);
        LittleFS.rename(filepath, bakPath);
    }
    
    // Rename tmp to official
    bool success = LittleFS.rename(tmpPath, filepath);
    if (!success) {
        // Rollback
        if (LittleFS.exists(bakPath)) {
            LittleFS.rename(bakPath, filepath);
        }
    }
    return success;
}

bool StorageManager::readJson(const char* filepath, JsonDocument& doc) {
    String bakPath = String(filepath) + ".bak";
    File file = LittleFS.open(filepath, "r");
    
    if (!file) {
        // Try backup
        file = LittleFS.open(bakPath, "r");
        if (!file) return false;
    }
    
    DeserializationError error = deserializeJson(doc, file);
    file.close();
    
    if (error) {
        // If main file corrupted, try backup
        if (String(file.fullName()) == filepath) {
            file = LittleFS.open(bakPath, "r");
            if (file) {
                error = deserializeJson(doc, file);
                file.close();
                if (!error) return true;
            }
        }
        return false;
    }
    return true;
}

void StorageManager::migrateLegacyPlayers(const String& content, Player players[], int& playerCount, int& nextPlayerId) {
    playerCount = 0;
    int searchPos = 0;
    while (playerCount < 50) { // MAX_PLAYERS
        int idPos = content.indexOf("\"id\":", searchPos);
        if (idPos == -1) break;

        int idEnd = content.indexOf(",", idPos);
        int id = content.substring(idPos + 5, idEnd).toInt();

        int nomePos = content.indexOf("\"nome\":\"", idEnd);
        int nomeEnd = content.indexOf("\"", nomePos + 8);
        String nome = content.substring(nomePos + 8, nomeEnd);

        int telPos = content.indexOf("\"telefone\":\"", nomeEnd);
        int telEnd = content.indexOf("\"", telPos + 12);
        String tel = content.substring(telPos + 12, telEnd);

        int senPos = content.indexOf("\"senha\":\"", telEnd);
        int senEnd = telEnd;
        String senha = "0000";
        if (senPos != -1) {
            senEnd = content.indexOf("\"", senPos + 9);
            senha = content.substring(senPos + 9, senEnd);
        }

        int eloPos = content.indexOf("\"elo\":", senEnd);
        int eloEnd = content.indexOf(",", eloPos);
        int elo = content.substring(eloPos + 6, eloEnd).toInt();

        int vitPos = content.indexOf("\"vitorias\":", eloEnd);
        int vitEnd = content.indexOf(",", vitPos);
        int vit = content.substring(vitPos + 11, vitEnd).toInt();

        int derPos = content.indexOf("\"derrotas\":", vitEnd);
        int derEnd = content.indexOf("\n", derPos);
        if (derEnd == -1) derEnd = content.indexOf("}", derPos);
        int der = content.substring(derPos + 11, derEnd).toInt();

        int peak = elo;
        int maxStreak = 0;
        int curStreak = 0;
        int titles = 0;
        int shutouts = 0;

        int peakPos = content.indexOf("\"peak_elo\":", derEnd);
        if (peakPos != -1) peak = content.substring(peakPos + 11, content.indexOf(",", peakPos)).toInt();

        int maxSPos = content.indexOf("\"max_win_streak\":", derEnd);
        if (maxSPos != -1) maxStreak = content.substring(maxSPos + 17, content.indexOf(",", maxSPos)).toInt();

        int curSPos = content.indexOf("\"current_streak\":", derEnd);
        if (curSPos != -1) curStreak = content.substring(curSPos + 17, content.indexOf(",", curSPos)).toInt();
        
        int titlesPos = content.indexOf("\"titles_count\":", derEnd);
        if (titlesPos != -1) titles = content.substring(titlesPos + 15, content.indexOf(",", titlesPos)).toInt();
        
        int shutoutsPos = content.indexOf("\"shutout_count\":", derEnd);
        if (shutoutsPos != -1) {
            int shutoutEnd = content.indexOf("\n", shutoutsPos);
            if (shutoutEnd == -1) shutoutEnd = content.indexOf("}", shutoutsPos);
            shutouts = content.substring(shutoutsPos + 16, shutoutEnd).toInt();
        }

        // Migrate PIN hashing
        if (senha.length() == 4) {
            senha = auth.hashPin(senha);
        }

        players[playerCount] = {id, nome, tel, senha, elo, vit, der, peak, maxStreak, curStreak, titles, shutouts};
        if (id >= nextPlayerId) nextPlayerId = id + 1;
        playerCount++;

        searchPos = derEnd;
    }
    savePlayers(players, playerCount); // Save to new schema
}

bool StorageManager::loadPlayers(Player players[], int& playerCount, int& nextPlayerId) {
    if (!LittleFS.exists("/players.json") && !LittleFS.exists("/players.json.bak")) {
        playerCount = 0;
        nextPlayerId = 1;
        return savePlayers(players, playerCount);
    }

    if (LittleFS.exists("/players.json")) {
        File file = LittleFS.open("/players.json", "r");
        if (file) {
            String content = file.readString();
            file.close();
            content.trim();
            if (content.startsWith("[")) {
                migrateLegacyPlayers(content, players, playerCount, nextPlayerId);
                return true;
            }
        }
    }

    JsonDocument doc;
    if (!readJson("/players.json", doc)) return false;

    int version = doc["schema_version"] | 1;
    if (version >= 2 && doc["players"].is<JsonArray>()) {
        JsonArray arr = doc["players"].as<JsonArray>();
        playerCount = 0;
        nextPlayerId = 1;
        for (JsonObject p : arr) {
            if (playerCount >= 50) break;

            players[playerCount].id = p["id"] | 0;
            players[playerCount].nome = p["nome"] | "";
            players[playerCount].telefone = p["telefone"] | "";
            players[playerCount].senha = p["senha"] | "";
            players[playerCount].elo = p["elo"] | 1000;
            players[playerCount].vitorias = p["vitorias"] | 0;
            players[playerCount].derrotas = p["derrotas"] | 0;
            players[playerCount].peak_elo = p["peak_elo"] | 1000;
            players[playerCount].max_win_streak = p["max_win_streak"] | 0;
            players[playerCount].current_streak = p["current_streak"] | 0;
            players[playerCount].titles_count = p["titles_count"] | 0;
            players[playerCount].shutout_count = p["shutout_count"] | 0;

            if (players[playerCount].id >= nextPlayerId) {
                nextPlayerId = players[playerCount].id + 1;
            }
            playerCount++;
        }
    }
    return true;
}

bool StorageManager::savePlayers(Player players[], int playerCount) {
    JsonDocument doc;
    doc["schema_version"] = 2;
    JsonArray arr = doc["players"].to<JsonArray>();
    
    for (int i = 0; i < playerCount; i++) {
        JsonObject p = arr.add<JsonObject>();
        p["id"] = players[i].id;
        p["nome"] = players[i].nome;
        p["telefone"] = players[i].telefone;
        p["senha"] = players[i].senha;
        p["elo"] = players[i].elo;
        p["vitorias"] = players[i].vitorias;
        p["derrotas"] = players[i].derrotas;
        p["peak_elo"] = players[i].peak_elo;
        p["max_win_streak"] = players[i].max_win_streak;
        p["current_streak"] = players[i].current_streak;
        p["titles_count"] = players[i].titles_count;
        p["shutout_count"] = players[i].shutout_count;
    }
    
    return writeAtomic("/players.json", doc);
}

bool StorageManager::loadHistory(MatchHistoryItem history[], int& historyCount) {
    if (!LittleFS.exists("/matches.json") && !LittleFS.exists("/matches.json.bak")) {
        historyCount = 0;
        return true;
    }

    JsonDocument doc;
    if (!readJson("/matches.json", doc)) {
        historyCount = 0;
        return false;
    }

    int version = doc["schema_version"] | 1;
    if (version >= 2 && doc["history"].is<JsonArray>()) {
        JsonArray arr = doc["history"].as<JsonArray>();
        historyCount = 0;
        for (JsonObject m : arr) {
            if (historyCount >= 50) break;
            history[historyCount].id = m["id"] | 0;
            history[historyCount].matchType = m["matchType"] | "par_impar_2p";
            history[historyCount].p1_id = m["p1_id"] | 0;
            history[historyCount].p2_id = m["p2_id"] | 0;
            history[historyCount].winner_id = m["winner_id"] | 0;
            history[historyCount].loser_balls = m["loser_balls"] | 0;
            history[historyCount].elo_delta = m["elo_delta"] | 0;
            history[historyCount].date_str = m["date_str"] | "";
            historyCount++;
        }
    }
    return true;
}

bool StorageManager::saveHistory(MatchHistoryItem history[], int historyCount) {
    JsonDocument doc;
    doc["schema_version"] = 2;
    JsonArray arr = doc["history"].to<JsonArray>();
    
    for (int i = 0; i < historyCount; i++) {
        JsonObject m = arr.add<JsonObject>();
        m["id"] = history[i].id;
        m["matchType"] = history[i].matchType;
        m["p1_id"] = history[i].p1_id;
        m["p2_id"] = history[i].p2_id;
        m["winner_id"] = history[i].winner_id;
        m["loser_balls"] = history[i].loser_balls;
        m["elo_delta"] = history[i].elo_delta;
        m["date_str"] = history[i].date_str;
    }
    
    return writeAtomic("/matches.json", doc);
}

bool StorageManager::loadSeasons(SeasonRecord seasons[], int& seasonCount) {
    if (!LittleFS.exists("/seasons.json") && !LittleFS.exists("/seasons.json.bak")) {
        seasonCount = 0;
        return true;
    }

    JsonDocument doc;
    if (!readJson("/seasons.json", doc)) {
        seasonCount = 0;
        return false;
    }

    if (doc["seasons"].is<JsonArray>()) {
        JsonArray arr = doc["seasons"].as<JsonArray>();
        seasonCount = 0;
        for (JsonObject s : arr) {
            if (seasonCount >= 12) break;
            seasons[seasonCount].id = s["id"] | (seasonCount + 1);
            seasons[seasonCount].name = s["name"] | "";
            seasons[seasonCount].champion = s["champion"] | "";
            seasons[seasonCount].vice = s["vice"] | "";
            seasons[seasonCount].third = s["third"] | "";
            seasonCount++;
        }
    }
    return true;
}

bool StorageManager::saveSeasons(SeasonRecord seasons[], int seasonCount) {
    JsonDocument doc;
    doc["schema_version"] = 2;
    JsonArray arr = doc["seasons"].to<JsonArray>();
    for (int i = 0; i < seasonCount; i++) {
        JsonObject s = arr.add<JsonObject>();
        s["id"] = seasons[i].id;
        s["name"] = seasons[i].name;
        s["champion"] = seasons[i].champion;
        s["vice"] = seasons[i].vice;
        s["third"] = seasons[i].third;
    }
    return writeAtomic("/seasons.json", doc);
}

String StorageManager::exportBackup() {
    JsonDocument doc;
    
    // Players
    JsonArray playersArr = doc["players"].to<JsonArray>();
    Player tempPlayers[50];
    int playerCount = 0, nextId = 1;
    if (loadPlayers(tempPlayers, playerCount, nextId)) {
        for (int i = 0; i < playerCount; i++) {
            JsonObject p = playersArr.add<JsonObject>();
            p["id"] = tempPlayers[i].id;
            p["nome"] = tempPlayers[i].nome;
            p["telefone"] = tempPlayers[i].telefone;
            p["senha"] = tempPlayers[i].senha;
            p["elo"] = tempPlayers[i].elo;
            p["vitorias"] = tempPlayers[i].vitorias;
            p["derrotas"] = tempPlayers[i].derrotas;
            p["peak_elo"] = tempPlayers[i].peak_elo;
            p["max_win_streak"] = tempPlayers[i].max_win_streak;
            p["current_streak"] = tempPlayers[i].current_streak;
            p["titles_count"] = tempPlayers[i].titles_count;
            p["shutout_count"] = tempPlayers[i].shutout_count;
        }
    }
    
    // History
    JsonArray historyArr = doc["history"].to<JsonArray>();
    MatchHistoryItem tempHistory[50];
    int historyCount = 0;
    if (loadHistory(tempHistory, historyCount)) {
        for (int i = 0; i < historyCount; i++) {
            JsonObject m = historyArr.add<JsonObject>();
            m["id"] = tempHistory[i].id;
            m["matchType"] = tempHistory[i].matchType;
            m["p1_id"] = tempHistory[i].p1_id;
            m["p2_id"] = tempHistory[i].p2_id;
            m["winner_id"] = tempHistory[i].winner_id;
            m["loser_balls"] = tempHistory[i].loser_balls;
            m["elo_delta"] = tempHistory[i].elo_delta;
            m["date_str"] = tempHistory[i].date_str;
        }
    }
    
    // Seasons
    JsonArray seasonsArr = doc["seasons"].to<JsonArray>();
    SeasonRecord tempSeasons[12];
    int seasonCount = 0;
    if (loadSeasons(tempSeasons, seasonCount)) {
        for (int i = 0; i < seasonCount; i++) {
            JsonObject s = seasonsArr.add<JsonObject>();
            s["id"] = tempSeasons[i].id;
            s["name"] = tempSeasons[i].name;
            s["champion"] = tempSeasons[i].champion;
            s["vice"] = tempSeasons[i].vice;
            s["third"] = tempSeasons[i].third;
        }
    }

    String output;
    serializeJson(doc, output);
    return output;
}

bool StorageManager::importBackup(const String& payload) {
    JsonDocument doc;
    DeserializationError error = deserializeJson(doc, payload);

    if (error) {
        Serial.println("Import Backup: erro de parsing JSON");
        return false;
    }

    if (!doc["players"].is<JsonArray>() || !doc["history"].is<JsonArray>()) {
        Serial.println("Import Backup: JSON invalido (players/history ausentes)");
        return false;
    }

    JsonArray pArr = doc["players"].as<JsonArray>();
    JsonArray hArr = doc["history"].as<JsonArray>();
    if (pArr.size() > 50 || hArr.size() > 50) {
        Serial.println("Import Backup: limite de registros excedido");
        return false;
    }
    for (JsonObject p : pArr) {
        if (!p["id"].is<int>() || !p["nome"].is<const char*>()) return false;
    }
    for (JsonObject m : hArr) {
        if (!m["id"].is<int>() || !m["winner_id"].is<int>()) return false;
    }
    if (doc["seasons"].is<JsonArray>()) {
        if (doc["seasons"].as<JsonArray>().size() > 12) return false;
    }

    JsonDocument docPlayers;
    docPlayers["schema_version"] = 2;
    docPlayers["players"] = doc["players"];
    if (!writeAtomic("/players.json", docPlayers)) return false;

    JsonDocument docHistory;
    docHistory["schema_version"] = 2;
    docHistory["history"] = doc["history"];
    if (!writeAtomic("/matches.json", docHistory)) return false;

    if (doc["seasons"].is<JsonArray>()) {
        JsonDocument docSeasons;
        docSeasons["schema_version"] = 2;
        docSeasons["seasons"] = doc["seasons"];
        if (!writeAtomic("/seasons.json", docSeasons)) return false;
    }

    return true;
}
