package io.github.m4dd0c.moodrop.wallpaper

import android.util.Base64
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

class AuthExpiredException(message: String) : Exception(message)
/** 403 and similar: retrying will not help. */
class NonRetryableException(message: String) : Exception(message)
/** 429 / 5xx: worth retrying later. */
class RetryableApiException(message: String) : IOException(message)
/** 404: the board was deleted or the ID is stale. */
class BoardNotFoundException(message: String) : Exception(message)
class NoImagesException(message: String) : Exception(message)

/** `good` = big enough to look sharp as a wallpaper; others are only used as a fallback. */
data class PinImage(val pinId: String, val url: String, val width: Int, val height: Int, val good: Boolean)

class PinterestClient(private val store: ConfigStore) {
  private companion object {
    const val BASE = "https://api.pinterest.com/v5"
    const val PAGE_SIZE = 100
    const val MAX_PAGES_PER_BOARD = 3 // keeps request volume low on Trial access
  }

  // --- auth ---

  fun accessToken(): String {
    val token = store.accessToken ?: throw AuthExpiredException("Not connected")
    if (store.accessExpiresAt - System.currentTimeMillis() > 60_000) return token
    return refresh()
  }

  private fun refresh(): String {
    val rt = store.refreshToken
    val proxy = store.tokenProxyUrl
    val id = store.clientId
    val secret = store.clientSecret
    if (rt == null || (proxy == null && (id == null || secret == null))) {
      store.needsReconnect = true
      throw AuthExpiredException("No refresh token")
    }
    val conn = (URL(proxy ?: "$BASE/oauth/token").openConnection() as HttpURLConnection).apply {
      requestMethod = "POST"
      connectTimeout = 15_000
      readTimeout = 30_000
      doOutput = true
    }
    val body: String
    if (proxy != null) {
      // The proxy holds the app secret; send JSON only.
      conn.setRequestProperty("Content-Type", "application/json")
      body = JSONObject().put("grant_type", "refresh_token").put("continuous_refresh", "true").put("refresh_token", rt).toString()
    } else {
      conn.setRequestProperty("Content-Type", "application/x-www-form-urlencoded")
      conn.setRequestProperty("Authorization", "Basic " + Base64.encodeToString("$id:$secret".toByteArray(), Base64.NO_WRAP))
      body = "grant_type=refresh_token&continuous_refresh=true&refresh_token=" + URLEncoder.encode(rt, "UTF-8")
    }
    conn.outputStream.use { it.write(body.toByteArray()) }
    val code = conn.responseCode
    if (code == 400 || code == 401) {
      store.needsReconnect = true
      throw AuthExpiredException("Refresh rejected")
    }
    if (code !in 200..299) throw RetryableApiException("Token refresh failed ($code)")
    val json = JSONObject(conn.inputStream.bufferedReader().readText())
    val now = System.currentTimeMillis()
    store.accessToken = json.getString("access_token")
    store.refreshToken = json.optString("refresh_token", rt)
    store.accessExpiresAt = now + json.optLong("expires_in", 0) * 1000
    if (json.has("refresh_token_expires_in")) store.refreshExpiresAt = now + json.getLong("refresh_token_expires_in") * 1000
    store.needsReconnect = false
    return store.accessToken!!
  }

  private fun getJson(path: String): JSONObject {
    val conn = (URL("$BASE$path").openConnection() as HttpURLConnection).apply {
      connectTimeout = 15_000
      readTimeout = 30_000
      setRequestProperty("Authorization", "Bearer ${accessToken()}")
    }
    when (val code = conn.responseCode) {
      in 200..299 -> return JSONObject(conn.inputStream.bufferedReader().readText())
      401 -> { store.needsReconnect = true; throw AuthExpiredException("Unauthorized") }
      404 -> throw BoardNotFoundException("Board not found")
      403 -> throw NonRetryableException("Pinterest did not allow access to this board.")
      429 -> throw RetryableApiException("Pinterest is busy (429).")
      else -> if (code >= 500) throw RetryableApiException("Pinterest error ($code).")
              else throw NonRetryableException("Pinterest error ($code).")
    }
  }

  // --- pins ---

  /** Usable image Pins from one board (first few pages). */
  fun listBoardImages(boardId: String): List<PinImage> {
    val out = ArrayList<PinImage>()
    var bookmark: String? = null
    for (pageIndex in 0 until MAX_PAGES_PER_BOARD) {
      val q = "?page_size=$PAGE_SIZE" + (bookmark?.let { "&bookmark=" + URLEncoder.encode(it, "UTF-8") } ?: "")
      val page = try {
        getJson("/boards/$boardId/pins$q")
      } catch (e: BoardNotFoundException) {
        // Only the first page proves the board is gone; later pages just mean "no more".
        if (pageIndex == 0) throw e else return out
      }
      val items = page.optJSONArray("items")
      if (items != null) for (i in 0 until items.length()) parsePin(items.getJSONObject(i))?.let(out::add)
      // JSONObject.optString turns JSON null into the string "null", so check isNull first.
      bookmark = if (page.isNull("bookmark")) null else page.optString("bookmark", "").ifEmpty { null }
      if (bookmark == null) break
    }
    return out
  }

  /** One Pin by ID (used to re-apply a wallpaper from history). Null if it has no usable image. */
  fun getPinImage(pinId: String): PinImage? = parsePin(getJson("/pins/$pinId"))

  // TODO(verify against live API): media.media_type values and media.images size keys.
  private fun parsePin(pin: JSONObject): PinImage? {
    val media = pin.optJSONObject("media") ?: return null
    val type = media.optString("media_type", "image")
    if (type != "image") return null // skip video / multi-image Pins
    val images = media.optJSONObject("images") ?: return null
    var best: JSONObject? = null
    var bestArea = -1L
    for (key in images.keys()) {
      val img = images.optJSONObject(key) ?: continue
      val area = img.optLong("width") * img.optLong("height")
      if (key == "originals") { best = img; break }
      if (area > bestArea) { best = img; bestArea = area }
    }
    val img = best ?: return null
    val w = img.optInt("width")
    val h = img.optInt("height")
    val quality = ImageFilter.classify(w, h)
    if (quality == ImageFilter.Quality.REJECT) return null
    val good = quality == ImageFilter.Quality.GOOD
    val url = img.optString("url", "").ifEmpty { return null }
    return PinImage(pin.getString("id"), url, w, h, good)
  }
}
