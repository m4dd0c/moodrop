package io.github.m4dd0c.moodrop.wallpaper

/** Pure size rules for deciding if a Pin image can be a wallpaper. */
object ImageFilter {
  const val GOOD_LONG = 1000
  const val GOOD_SHORT = 500
  const val FLOOR_LONG = 400
  const val FLOOR_SHORT = 250

  enum class Quality { REJECT, FALLBACK, GOOD }

  fun classify(width: Int, height: Int): Quality {
    val long = maxOf(width, height)
    val short = minOf(width, height)
    return when {
      long < FLOOR_LONG || short < FLOOR_SHORT -> Quality.REJECT
      long >= GOOD_LONG && short >= GOOD_SHORT -> Quality.GOOD
      else -> Quality.FALLBACK
    }
  }
}
