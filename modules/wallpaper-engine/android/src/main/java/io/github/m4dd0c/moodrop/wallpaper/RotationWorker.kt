package io.github.m4dd0c.moodrop.wallpaper

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.IOException

class RotationWorker(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {
  override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
    try {
      RotationEngine.rotate(applicationContext)
      Result.success()
    } catch (e: IOException) {
      // Network trouble: retry a few times, then wait for the next period.
      if (runAttemptCount < 3) Result.retry() else Result.success()
    } catch (e: Exception) {
      // Error already recorded in ConfigStore; don't kill the periodic schedule.
      Result.success()
    }
  }
}
