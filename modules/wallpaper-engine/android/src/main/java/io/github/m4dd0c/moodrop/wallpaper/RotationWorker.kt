package io.github.m4dd0c.moodrop.wallpaper

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.IOException

class RotationWorker(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {
  override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
    if (ConfigStore(applicationContext).paused) return@withContext Result.success()
    try {
      RotationEngine.rotate(applicationContext)
      Result.success()
    } catch (e: IOException) {
      // Offline or 429/5xx: back off and retry a few times, then wait for the next period.
      if (runAttemptCount < 3) Result.retry() else Result.success()
    } catch (e: Exception) {
      // Auth expired, 403, empty board: retrying won't help. Error is recorded for the UI.
      Result.success()
    }
  }
}
