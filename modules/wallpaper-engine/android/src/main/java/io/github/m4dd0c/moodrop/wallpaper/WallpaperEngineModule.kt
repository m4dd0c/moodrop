package io.github.m4dd0c.moodrop.wallpaper

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class WallpaperEngineModule : Module() {
  private val context get() = appContext.reactContext ?: throw IllegalStateException("No context")

  // AsyncFunction bodies run on a background queue, so blocking work is fine here.
  override fun definition() = ModuleDefinition {
    Name("WallpaperEngine")

    AsyncFunction("setFromUrl") { url: String, target: String ->
      WallpaperSetter.setFromUrl(context, url, Target.parse(target))
    }

    AsyncFunction("saveConfig") { urls: List<String>, intervalMinutes: Int, target: String, wifiOnly: Boolean ->
      ConfigStore(context).apply {
        imageUrls = urls
        this.intervalMinutes = intervalMinutes
        this.target = target
        this.wifiOnly = wifiOnly
      }
      Unit
    }

    AsyncFunction("scheduleRotation") {
      val store = ConfigStore(context)
      RotationScheduler.schedule(context, store.intervalMinutes, store.wifiOnly)
    }

    AsyncFunction("cancelRotation") { RotationScheduler.cancel(context) }

    AsyncFunction("changeNow") { RotationEngine.rotate(context) }
    AsyncFunction("skip") { RotationEngine.rotate(context, skip = true) }

    AsyncFunction("saveSettings") { intervalMinutes: Int, target: String, wifiOnly: Boolean ->
      ConfigStore(context).apply {
        this.intervalMinutes = intervalMinutes
        this.target = target
        this.wifiOnly = wifiOnly
      }
      Unit
    }

    AsyncFunction("saveClientCredentials") { id: String, secret: String ->
      ConfigStore(context).apply { clientId = id; clientSecret = secret }
      Unit
    }

    AsyncFunction("pause") {
      ConfigStore(context).paused = true
      RotationScheduler.cancel(context)
    }

    AsyncFunction("resume") {
      val store = ConfigStore(context)
      store.paused = false
      RotationScheduler.schedule(context, store.intervalMinutes, store.wifiOnly)
    }

    AsyncFunction("getStatus") {
      val store = ConfigStore(context)
      val (state, nextRunAt) = RotationScheduler.info(context)
      mapOf(
        "scheduled" to (state != null),
        "paused" to store.paused,
        "needsReconnect" to store.needsReconnect,
        "historyIds" to store.historyIds,
        "boardIds" to store.boardIds,
        "target" to store.target,
        "wifiOnly" to store.wifiOnly,
        "workState" to state,
        "nextRunAt" to nextRunAt,
        "lastChangeAt" to store.lastChangeAt.takeIf { it > 0 },
        "currentId" to store.currentId,
        "lastError" to store.lastError,
        "intervalMinutes" to store.intervalMinutes,
        "imageCount" to store.imageUrls.size,
      )
    }

    AsyncFunction("saveTokens") { access: String, refresh: String?, accessExpiresAt: Double, refreshExpiresAt: Double? ->
      ConfigStore(context).apply {
        accessToken = access
        refreshToken = refresh
        this.accessExpiresAt = accessExpiresAt.toLong()
        needsReconnect = false
        this.refreshExpiresAt = refreshExpiresAt?.toLong() ?: 0L
      }
      Unit
    }

    AsyncFunction("getAuthState") {
      val store = ConfigStore(context)
      mapOf(
        "connected" to (store.accessToken != null),
        "accessToken" to store.accessToken,
        "refreshToken" to store.refreshToken,
        "accessExpiresAt" to store.accessExpiresAt.toDouble(),
        "refreshExpiresAt" to store.refreshExpiresAt.toDouble(),
        "boardIds" to store.boardIds,
      )
    }

    AsyncFunction("saveBoardIds") { ids: List<String> -> ConfigStore(context).boardIds = ids }

    AsyncFunction("clearAll") {
      RotationScheduler.cancel(context)
      ConfigStore(context).clear()
    }
  }
}
