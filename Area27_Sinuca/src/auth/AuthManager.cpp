#include "AuthManager.h"
#include <Hash.h>
#include <LittleFS.h>

AuthManager auth;

AuthManager::AuthManager() {
    adminConfigured = false;
    lastFailedAttempt = 0;
    failedAttempts = 0;
    for (int i = 0; i < MAX_SESSIONS; i++) {
        sessions[i].active = false;
    }
}

void AuthManager::begin() {
    if (LittleFS.exists("/admin.hash")) {
        File file = LittleFS.open("/admin.hash", "r");
        if (file) {
            adminHash = file.readStringUntil('\n');
            adminHash.trim();
            file.close();
            if (adminHash.length() > 0) {
                adminConfigured = true;
            }
        }
    }
}

String AuthManager::hashPin(const String& pin) {
    // Iterated SHA1 with salt (64 rounds) — lightweight for ESP8266 80MHz
    String digest = "Area27_Salt_v2_" + pin;
    for (int i = 0; i < 64; i++) {
        digest = sha1(digest + pin);
    }
    return "v2:" + digest;
}

bool AuthManager::verifyPin(const String& pin, const String& storedHash) {
    if (storedHash.length() == 0 || pin.length() == 0) return false;
    if (storedHash.startsWith("v2:")) {
        return hashPin(pin) == storedHash;
    }
    // Legacy v1 SHA1 ("Area27_Salt_" + pin)
    if (storedHash.length() == 40) {
        return sha1("Area27_Salt_" + pin) == storedHash;
    }
    // Legacy plaintext fallback during migration
    if (storedHash.length() == 4) {
        return storedHash == pin;
    }
    return false;
}

bool AuthManager::isAdminConfigured() const {
    return adminConfigured;
}

bool AuthManager::configureAdminPin(const String& newPin) {
    if (newPin.length() < 4) return false;
    String newHash = hashPin(newPin);

    File file = LittleFS.open("/admin.hash.tmp", "w");
    if (!file) return false;
    file.print(newHash + "\n");
    file.close();

    if (LittleFS.exists("/admin.hash")) LittleFS.remove("/admin.hash");
    if (!LittleFS.rename("/admin.hash.tmp", "/admin.hash")) return false;

    adminHash = newHash;
    adminConfigured = true;
    return true;
}

String AuthManager::generateToken() {
    const char chars[] = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const size_t nChars = sizeof(chars) - 1;
    String token = "";
    token.reserve(32);
    for (int i = 0; i < 32; i++) {
        uint32_t rnd = ESP.random();
        token += chars[rnd % nChars];
    }
    return token;
}

int AuthManager::allocSessionSlot() {
    int oldestIdx = 0;
    unsigned long minExp = sessions[0].expiresAt;
    for (int i = 0; i < MAX_SESSIONS; i++) {
        if (!sessions[i].active) return i;
        if (sessions[i].expiresAt < minExp) {
            minExp = sessions[i].expiresAt;
            oldestIdx = i;
        }
    }
    return oldestIdx;
}

bool AuthManager::isRateLimited() {
    if (failedAttempts >= 5) {
        unsigned long cooldown = 30000; // 30s block
        if (millis() - lastFailedAttempt < cooldown) {
            return true;
        } else {
            resetFailedAttempts();
        }
    } else if (failedAttempts > 0) {
        unsigned long delayTime = failedAttempts * 1000UL;
        if (millis() - lastFailedAttempt < delayTime) {
            return true;
        }
    }
    return false;
}

void AuthManager::recordFailedAttempt() {
    failedAttempts++;
    lastFailedAttempt = millis();
}

void AuthManager::resetFailedAttempts() {
    failedAttempts = 0;
    lastFailedAttempt = 0;
}

bool AuthManager::loginAdmin(const String& pin, String& outToken) {
    cleanupSessions();
    if (isRateLimited()) return false;

    bool valid = false;
    if (!adminConfigured) {
        valid = (pin == "0000");
    } else {
        valid = verifyPin(pin, adminHash);
    }

    if (valid) {
        resetFailedAttempts();
        outToken = generateToken();
        int slot = allocSessionSlot();
        sessions[slot] = {outToken, -1, millis() + SESSION_DURATION, true};
        return true;
    }

    recordFailedAttempt();
    return false;
}

bool AuthManager::loginPlayer(int playerId, const String& pin, const String& storedHash, String& outToken) {
    cleanupSessions();
    if (isRateLimited()) return false;

    if (verifyPin(pin, storedHash)) {
        resetFailedAttempts();
        outToken = generateToken();
        for (int i = 0; i < MAX_SESSIONS; i++) {
            if (sessions[i].active && sessions[i].playerId == playerId) {
                sessions[i].active = false;
            }
        }
        int slot = allocSessionSlot();
        sessions[slot] = {outToken, playerId, millis() + SESSION_DURATION, true};
        return true;
    }

    recordFailedAttempt();
    return false;
}

bool AuthManager::validateToken(const String& token, int& outPlayerId) {
    cleanupSessions();
    for (int i = 0; i < MAX_SESSIONS; i++) {
        if (sessions[i].active && sessions[i].token == token) {
            outPlayerId = sessions[i].playerId;
            return true;
        }
    }
    return false;
}

void AuthManager::logout(const String& token) {
    for (int i = 0; i < MAX_SESSIONS; i++) {
        if (sessions[i].active && sessions[i].token == token) {
            sessions[i].active = false;
            break;
        }
    }
}

void AuthManager::cleanupSessions() {
    unsigned long now = millis();
    for (int i = 0; i < MAX_SESSIONS; i++) {
        if (sessions[i].active && (long)(now - sessions[i].expiresAt) > 0) {
            sessions[i].active = false;
        }
    }
}
