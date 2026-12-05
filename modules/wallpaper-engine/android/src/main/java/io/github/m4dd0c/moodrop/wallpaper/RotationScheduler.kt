package io.github.m4dd0c.moodrop.wallpaper

import android.content.Context
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkInfo
import androidx.work.WorkManager
import java.util.concurrent.TimeUnit

object RotationScheduler {
  private const val NAME = "moodrop_rotation"
  private const val MIN_INTERVAL_MIN = 15L // WorkManager periodic minimum

  fun schedule(context: Context, intervalMinutes: Int, wifiOnly: Boolean) {
    val minutes = maxOf(MIN_INTERVAL_MIN, intervalMinutes.toLong())
    val constraints = Constraints.Builder()
      .setRequiredNetworkType(if (wifiOnly) NetworkType.UNMETERED else NetworkType.CONNECTED)
      .build()
    val request = PeriodicWorkRequestBuilder<RotationWorker>(minutes, TimeUnit.MINUTES)
      .setConstraints(constraints)
      .setInitialDelay(minutes, TimeUnit.MINUTES)
      .build()
    WorkManager.getInstance(context)
      .enqueueUniquePeriodicWork(NAME, ExistingPeriodicWorkPolicy.UPDATE, request)
  }

  fun cancel(context: Context) {
    WorkManager.getInstance(context).cancelUniqueWork(NAME)
  }

  /** Returns (state, nextRunAtMillis or null). Blocking. */
  fun info(context: Context): Pair<String?, Long?> {
    val infos = WorkManager.getInstance(context).getWorkInfosForUniqueWork(NAME).get()
    val active = infos.firstOrNull { !it.state.isFinished } ?: return null to null
    val next = active.nextScheduleTimeMillis.takeIf { it != Long.MAX_VALUE }
    return active.state.name to next
  }
}
