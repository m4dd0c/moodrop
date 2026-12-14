package io.github.m4dd0c.moodrop.wallpaper

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import org.json.JSONArray

/** Native source of truth for settings and rotation state. Tokens will live here in Phase 4. */
class ConfigStore(context: Context) {
  private val prefs: SharedPreferences = EncryptedSharedPreferences.create(
    context,
    "moodrop_config",
    MasterKey.Builder(context).setKeyScheme(MasterKey.KeyScheme.AES256_GCM).build(),
    EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
    EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM,
  )

  var imageUrls: List<String>
    get() = readList("urls")
    set(v) = writeList("urls", v)

  var recentIds: List<String>
    get() = readList("recent")
    set(v) = writeList("recent", v)

  var intervalMinutes: Int
    get() = prefs.getInt("interval", 360)
    set(v) = prefs.edit().putInt("interval", v).apply()

  var target: String
    get() = prefs.getString("target", "both") ?: "both"
    set(v) = prefs.edit().putString("target", v).apply()

  var wifiOnly: Boolean
    get() = prefs.getBoolean("wifiOnly", false)
    set(v) = prefs.edit().putBoolean("wifiOnly", v).apply()

  var lastChangeAt: Long
    get() = prefs.getLong("lastChangeAt", 0L)
    set(v) = prefs.edit().putLong("lastChangeAt", v).apply()

  var currentId: String?
    get() = prefs.getString("currentId", null)
    set(v) = prefs.edit().putString("currentId", v).apply()

  var lastError: String?
    get() = prefs.getString("lastError", null)
    set(v) = prefs.edit().putString("lastError", v).apply()

  // --- Pinterest auth (single copy of tokens, native only) ---
  var accessToken: String?
    get() = prefs.getString("accessToken", null)
    set(v) = prefs.edit().putString("accessToken", v).apply()

  var refreshToken: String?
    get() = prefs.getString("refreshToken", null)
    set(v) = prefs.edit().putString("refreshToken", v).apply()

  /** Epoch millis. */
  var accessExpiresAt: Long
    get() = prefs.getLong("accessExpiresAt", 0L)
    set(v) = prefs.edit().putLong("accessExpiresAt", v).apply()

  var refreshExpiresAt: Long
    get() = prefs.getLong("refreshExpiresAt", 0L)
    set(v) = prefs.edit().putLong("refreshExpiresAt", v).apply()

  var boardIds: List<String>
    get() = readList("boardIds")
    set(v) = writeList("boardIds", v)

  var clientId: String?
    get() = prefs.getString("clientId", null)
    set(v) = prefs.edit().putString("clientId", v).apply()

  var clientSecret: String?
    get() = prefs.getString("clientSecret", null)
    set(v) = prefs.edit().putString("clientSecret", v).apply()

  /** When set, token refresh goes through this proxy and no app secret is stored on the device. */
  var tokenProxyUrl: String?
    get() = prefs.getString("tokenProxyUrl", null)
    set(v) = prefs.edit().putString("tokenProxyUrl", v).apply()

  var skippedIds: List<String>
    get() = readList("skipped")
    set(v) = writeList("skipped", v)

  /** Most recent first, Pin IDs only. */
  var historyIds: List<String>
    get() = readList("history")
    set(v) = writeList("history", v)

  var haptics: Boolean
    get() = prefs.getBoolean("haptics", true)
    set(v) = prefs.edit().putBoolean("haptics", v).apply()

  var paused: Boolean
    get() = prefs.getBoolean("paused", false)
    set(v) = prefs.edit().putBoolean("paused", v).apply()

  var needsReconnect: Boolean
    get() = prefs.getBoolean("needsReconnect", false)
    set(v) = prefs.edit().putBoolean("needsReconnect", v).apply()

  fun clear() = prefs.edit().clear().apply()

  private fun readList(key: String): List<String> {
    val raw = prefs.getString(key, null) ?: return emptyList()
    val arr = JSONArray(raw)
    return List(arr.length()) { arr.getString(it) }
  }

  private fun writeList(key: String, value: List<String>) {
    prefs.edit().putString(key, JSONArray(value).toString()).apply()
  }
}
