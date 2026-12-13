package io.github.m4dd0c.moodrop.wallpaper

import android.app.WallpaperManager
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Rect
import android.os.Build
import android.view.WindowManager
import java.io.File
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

/** Downloads to cache, applies as wallpaper, then deletes the file. Blocking. */
object WallpaperSetter {
  fun setFromUrl(context: Context, url: String, target: Target) {
    val file = File(context.cacheDir, "wallpaper-download.tmp")
    try {
      download(url, file)
      val bitmap = decode(context, file)
      try {
        // Explicit full-bitmap crop hint so the launcher can't re-align it (many anchor to the left).
        val whole = Rect(0, 0, bitmap.width, bitmap.height)
        WallpaperManager.getInstance(context).setBitmap(bitmap, whole, true, target.flags)
      } finally {
        bitmap.recycle()
      }
    } finally {
      file.delete()
    }
  }

  private fun download(url: String, dest: File) {
    val conn = URL(url).openConnection().apply {
      connectTimeout = 15_000
      readTimeout = 30_000
    }
    conn.getInputStream().use { input -> dest.outputStream().use { input.copyTo(it) } }
  }

  /** Real screen size in pixels, including system bars. */
  private fun screenSize(context: Context): Pair<Int, Int> {
    val wm = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
    return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      val b = wm.maximumWindowMetrics.bounds
      b.width() to b.height()
    } else {
      val dm = android.util.DisplayMetrics()
      @Suppress("DEPRECATION") wm.defaultDisplay.getRealMetrics(dm)
      dm.widthPixels to dm.heightPixels
    }
  }

  /**
   * Downsamples huge originals, then center-crops to the screen's aspect ratio
   * (same as "cover" fit), so the wallpaper matches the in-app preview.
   */
  private fun decode(context: Context, file: File): Bitmap {
    var (screenW, screenH) = screenSize(context)
    if (screenW > screenH) { val t = screenW; screenW = screenH; screenH = t } // always portrait

    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    BitmapFactory.decodeFile(file.path, bounds)
    var sample = 1
    while (bounds.outHeight / (sample * 2) >= screenH * 1.5 && bounds.outWidth / (sample * 2) >= screenW) sample *= 2

    val bmp = BitmapFactory.decodeFile(file.path, BitmapFactory.Options().apply { inSampleSize = sample })
      ?: throw IllegalStateException("Could not decode image")

    val target = screenW.toFloat() / screenH
    val current = bmp.width.toFloat() / bmp.height
    val cropped = when {
      current > target + 0.001f -> { // too wide: trim the sides
        val w = (bmp.height * target).toInt().coerceIn(1, bmp.width)
        Bitmap.createBitmap(bmp, (bmp.width - w) / 2, 0, w, bmp.height)
      }
      current < target - 0.001f -> { // too tall: trim top and bottom
        val h = (bmp.width / target).toInt().coerceIn(1, bmp.height)
        Bitmap.createBitmap(bmp, 0, (bmp.height - h) / 2, bmp.width, h)
      }
      else -> bmp
    }
    if (cropped !== bmp) bmp.recycle()
    return cropped
  }
}
