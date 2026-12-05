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

    AsyncFunction("getStatus") {
      val store = ConfigStore(context)
      val (state, nextRunAt) = RotationScheduler.info(context)
      mapOf(
        "scheduled" to (state != null),
        "workState" to state,
        "nextRunAt" to nextRunAt,
        "lastChangeAt" to store.lastChangeAt.takeIf { it > 0 },
        "currentId" to store.currentId,
        "lastError" to store.lastError,
        "intervalMinutes" to store.intervalMinutes,
        "imageCount" to store.imageUrls.size,
      )
    }

    AsyncFunction("clearAll") {
      RotationScheduler.cancel(context)
      ConfigStore(context).clear()
    }
  }
}
