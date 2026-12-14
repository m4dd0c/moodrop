package io.github.m4dd0c.moodrop.wallpaper

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.random.Random

class PickerTest {
  private val all = listOf("a", "b", "c", "d")

  @Test fun emptyCandidatesReturnsNull() = assertNull(Picker.pick(emptyList(), emptyList()))

  @Test fun neverPicksRecentWhenFreshExists() {
    repeat(200) { assertTrue(Picker.pick(all, listOf("a", "b", "c"), Random(it)) == "d") }
  }

  @Test fun whenAllSeenAvoidsTheLastOne() {
    repeat(200) { assertTrue(Picker.pick(all, listOf("a", "b", "c", "d"), Random(it)) != "d") }
  }

  @Test fun singleCandidateStillWorks() = assertEquals("a", Picker.pick(listOf("a"), listOf("a")))

  @Test fun picksVaryAcrossSeeds() {
    val picks = (0 until 100).mapNotNull { Picker.pick(all, emptyList(), Random(it)) }.toSet()
    assertTrue(picks.size > 1)
  }

  @Test fun rememberKeepsNewestLast() {
    assertEquals(listOf("a", "b"), Picker.remember(listOf("a"), "b", 10))
  }

  @Test fun rememberDeduplicates() {
    assertEquals(listOf("b", "a"), Picker.remember(listOf("a", "b"), "a", 10))
  }

  @Test fun rememberCapsAtPoolSizeMinusOne() {
    assertEquals(listOf("c", "d"), Picker.remember(listOf("a", "b", "c"), "d", 3))
  }

  @Test fun rememberNeverBelowOne() {
    assertEquals(listOf("x"), Picker.remember(listOf("w"), "x", 1))
  }

  @Test fun rememberCapsAtMax() {
    val many = (1..30).map { "p$it" }
    assertEquals(Picker.MAX_RECENT, Picker.remember(many, "z", 100).size)
    assertNotNull(Picker.remember(many, "z", 100).lastOrNull())
  }
}
