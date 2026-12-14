package io.github.m4dd0c.moodrop.wallpaper

import io.github.m4dd0c.moodrop.wallpaper.ImageFilter.Quality
import org.junit.Assert.assertEquals
import org.junit.Test

class ImageFilterTest {
  @Test fun tinyIsRejected() = assertEquals(Quality.REJECT, ImageFilter.classify(150, 150))
  @Test fun thinStripIsRejected() = assertEquals(Quality.REJECT, ImageFilter.classify(1200, 200))
  @Test fun phoneSizedPortraitIsGood() = assertEquals(Quality.GOOD, ImageFilter.classify(720, 1279))
  @Test fun largeLandscapeIsGood() = assertEquals(Quality.GOOD, ImageFilter.classify(1200, 675))
  @Test fun smallLandscapeIsFallback() = assertEquals(Quality.FALLBACK, ImageFilter.classify(736, 414))
  @Test fun orientationDoesNotMatter() =
    assertEquals(ImageFilter.classify(720, 1279), ImageFilter.classify(1279, 720))
  @Test fun boundaryIsInclusive() = assertEquals(Quality.GOOD, ImageFilter.classify(500, 1000))
}
