package io.github.m4dd0c.moodrop.wallpaper

import android.content.Context

/** One rotation step: pick -> set -> record. Blocking; call off the main thread. */
object RotationEngine {
  fun rotate(context: Context) {
    val store = ConfigStore(context)
    val urls = store.imageUrls
    val url = Picker.pick(urls, store.recentIds)
      ?: throw IllegalStateException("No images configured")
    try {
      WallpaperSetter.setFromUrl(context, url, Target.parse(store.target))
    } catch (e: Exception) {
      store.lastError = e.message ?: e.javaClass.simpleName
      throw e
    }
    store.recentIds = Picker.remember(store.recentIds, url, urls.size)
    store.currentId = url
    store.lastChangeAt = System.currentTimeMillis()
    store.lastError = null
  }
}
