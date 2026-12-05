package io.github.m4dd0c.moodrop.wallpaper

import kotlin.random.Random

/** Pure selection logic (unit-testable). `recent` is ordered oldest -> newest. */
object Picker {
  const val MAX_RECENT = 10

  fun pick(candidates: List<String>, recent: List<String>, random: Random = Random): String? {
    if (candidates.isEmpty()) return null
    val fresh = candidates.filter { it !in recent }
    if (fresh.isNotEmpty()) return fresh.random(random)
    // Everything was seen recently: avoid at least the very last one.
    val notLast = candidates.filter { it != recent.lastOrNull() }
    return (notLast.ifEmpty { candidates }).random(random)
  }

  /** Remembers up to MAX_RECENT ids, but never more than size-1 so a fresh one usually exists. */
  fun remember(recent: List<String>, id: String, candidateCount: Int): List<String> {
    val cap = maxOf(1, minOf(MAX_RECENT, candidateCount - 1))
    return (recent.filter { it != id } + id).takeLast(cap)
  }
}
