package io.github.m4dd0c.moodrop.wallpaper

import android.app.WallpaperManager
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import java.net.URL

enum class Target(val flags: Int) {
  HOME(WallpaperManager.FLAG_SYSTEM),
  LOCK(WallpaperManager.FLAG_LOCK),
  BOTH(WallpaperManager.FLAG_SYSTEM or WallpaperManager.FLAG_LOCK);

  companion object {
    fun parse(value: String): Target =
      values().firstOrNull { it.name.equals(value, ignoreCase = true) } ?: BOTH
  }
}

/** Downloads an image and applies it as wallpaper. Blocking: call off the main thread. */
object WallpaperSetter {
  fun setFromUrl(context: Context, url: String, target: Target) {
    val bitmap = download(url)
    try {
      WallpaperManager.getInstance(context).setBitmap(bitmap, null, true, target.flags)
    } finally {
      bitmap.recycle()
    }
  }

  private fun download(url: String): Bitmap {
    val conn = URL(url).openConnection().apply {
      connectTimeout = 15_000
      readTimeout = 30_000
    }
    conn.getInputStream().use { stream ->
      return BitmapFactory.decodeStream(stream)
        ?: throw IllegalStateException("Could not decode image from $url")
    }
  }
}
