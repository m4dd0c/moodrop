package io.github.m4dd0c.moodrop.wallpaper

import android.content.Context
import java.io.IOException

/** One rotation step: pick -> set -> record. Blocking; call off the main thread. */
object RotationEngine {
  private const val HISTORY = 8
  private const val MAX_SKIPPED = 200

  private data class Choice(val id: String, val url: String, val poolSize: Int)

  fun rotate(context: Context, skip: Boolean = false) {
    val store = ConfigStore(context)
    if (skip) store.currentId?.let { store.skippedIds = (store.skippedIds + it).takeLast(MAX_SKIPPED) }
    try {
      val choice = if (store.accessToken != null && store.boardIds.isNotEmpty()) fromBoards(store) else fromUrls(store)
      WallpaperSetter.setFromUrl(context, choice.url, Target.parse(store.target))
      record(store, choice.id, choice.poolSize)
    } catch (e: Exception) {
      store.lastError = message(e)
      throw e
    }
  }

  /** Re-apply a specific Pin (picked from the history strip). */
  fun setPin(context: Context, pinId: String) {
    val store = ConfigStore(context)
    try {
      val image = try {
        PinterestClient(store).getPinImage(pinId)
      } catch (e: BoardNotFoundException) {
        throw NonRetryableException("That Pin isn't available any more.")
      } ?: throw NonRetryableException("That Pin can't be used as a wallpaper.")
      WallpaperSetter.setFromUrl(context, image.url, Target.parse(store.target))
      record(store, image.pinId, 100)
    } catch (e: Exception) {
      store.lastError = message(e)
      throw e
    }
  }

  /** Shared bookkeeping after any successful change. */
  private fun record(store: ConfigStore, id: String, poolSize: Int) {
    val prev = store.currentId
    if (prev != null && prev != id) {
      store.historyIds = (listOf(prev) + store.historyIds.filter { it != prev && it != id }).take(HISTORY)
    } else {
      store.historyIds = store.historyIds.filter { it != id }
    }
    store.recentIds = Picker.remember(store.recentIds, id, poolSize)
    store.skippedIds = store.skippedIds.filter { it != id } // choosing a Pin again un-skips it
    store.currentId = id
    store.lastChangeAt = System.currentTimeMillis()
    store.lastError = null
  }

  private fun fromBoards(store: ConfigStore): Choice {
    val client = PinterestClient(store)
    val pool = LinkedHashMap<String, PinImage>()
    var failures = 0
    var lastFailure: Exception? = null
    val boards = store.boardIds
    for (board in boards) {
      try {
        client.listBoardImages(board).forEach { pool.putIfAbsent(it.pinId, it) }
      } catch (e: AuthExpiredException) {
        throw e
      } catch (e: BoardNotFoundException) {
        // Deleted or stale board: forget it and carry on with the others.
        store.boardIds = store.boardIds.filter { it != board }
      } catch (e: Exception) {
        failures++
        lastFailure = e
      }
    }
    if (store.boardIds.isEmpty()) {
      throw NoImagesException("The boards you picked no longer exist. Choose your boards again.")
    }
    if (pool.isEmpty()) {
      // Every board failed -> surface the real cause; otherwise the boards are just empty.
      if (failures == boards.size && lastFailure != null) throw lastFailure
      throw NoImagesException("Your boards have no usable images yet.")
    }
    // Prefer sharp images; only fall back to small ones if nothing else exists.
    val sharp = pool.values.filter { it.good }
    val usable = if (sharp.isNotEmpty()) sharp else pool.values.toList()
    val id = Picker.pick(usable.map { it.pinId }, store.recentIds + store.skippedIds)
      ?: throw NoImagesException("Your boards have no usable images yet.")
    return Choice(id, pool.getValue(id).url, usable.size)
  }

  /** Phase 2 test mode: plain URL list. */
  private fun fromUrls(store: ConfigStore): Choice {
    val urls = store.imageUrls
    val url = Picker.pick(urls, store.recentIds) ?: throw NoImagesException("No images configured")
    return Choice(url, url, urls.size)
  }

  private fun message(e: Exception): String = when (e) {
    is AuthExpiredException -> "Pinterest needs you to reconnect. Tap to sign in again."
    is NonRetryableException, is NoImagesException -> e.message ?: "Something went wrong."
    is RetryableApiException -> e.message ?: "Pinterest is busy. Will try again."
    is IOException -> "Couldn't reach Pinterest. Will try again."
    else -> e.message ?: e.javaClass.simpleName
  }
}
