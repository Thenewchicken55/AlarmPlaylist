import { test, expect, type Page } from '@playwright/test'

/**
 * Real end-to-end playback. Howler is NOT mocked here, so this is the only test
 * that catches a blob URL arriving at Howler without a usable format, a frozen
 * progress bar, a dead seek or a replay that immediately re-ends.
 */

function makeWav(seconds: number, sampleRate = 8000): Buffer {
  const samples = Math.floor(sampleRate * seconds)
  const buffer = Buffer.alloc(44 + samples * 2)
  buffer.write('RIFF', 0, 'ascii')
  buffer.writeUInt32LE(36 + samples * 2, 4)
  buffer.write('WAVE', 8, 'ascii')
  buffer.write('fmt ', 12, 'ascii')
  buffer.writeUInt32LE(16, 16)
  buffer.writeUInt16LE(1, 20) // PCM
  buffer.writeUInt16LE(1, 22) // mono
  buffer.writeUInt32LE(sampleRate, 24)
  buffer.writeUInt32LE(sampleRate * 2, 28)
  buffer.writeUInt16LE(2, 32)
  buffer.writeUInt16LE(16, 34)
  buffer.write('data', 36, 'ascii')
  buffer.writeUInt32LE(samples * 2, 40)
  for (let i = 0; i < samples; i++) {
    buffer.writeInt16LE(Math.round(Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 0.2 * 32767), 44 + i * 2)
  }
  return buffer
}

const WAV = makeWav(6)

declare global {
  interface Window {
    Howler?: { _howls?: Array<{ playing: () => boolean; seek: () => number; _format?: string[] }> }
  }
}

/** What the real audio engine believes, read from inside the page. */
async function engine(page: Page) {
  return page.evaluate(() => {
    const howl = window.Howler?._howls?.[0]
    if (!howl) return null
    return {
      playing: howl.playing(),
      seek: howl.seek(),
      format: howl._format?.[0] ?? null,
    }
  })
}

async function createPlaylistWithTone(page: Page, name: string) {
  await page.goto('/playlists')
  // Guard against a stale/foreign server on the port: fail on the app, not on
  // a mysterious missing button in someone else's page.
  await expect(page.getByRole('heading', { name: 'AlarmPlaylist' })).toBeVisible()
  await page.getByRole('button', { name: /New Playlist/ }).click()
  await page.getByLabel('Name').fill(name)
  await page.getByRole('button', { name: 'Create', exact: true }).click()

  // The card title is the only heading with this name; clicking it opens the
  // playlist exactly like a user tapping the card.
  await page.getByRole('heading', { name }).click()
  await expect(page).toHaveURL(/\/playlists\/.+/)
  await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible()

  await page
    .locator('input[type=file][accept="audio/*"]')
    .first()
    .setInputFiles({ name: 'e2e-tone.wav', mimeType: 'audio/wav', buffer: WAV })
  await expect(page.getByText('e2e-tone', { exact: true })).toBeVisible()
}

test('imports a local WAV and keeps progress, seek and replay working', async ({ page }) => {
  test.setTimeout(60_000)
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })

  await createPlaylistWithTone(page, 'E2E Local')

  await page.getByRole('button', { name: 'Play All' }).click()
  await expect(page).toHaveURL(/\/player/)

  // The MiniPlayer also has Play/Pause buttons; the page's own controls live
  // inside <main>.
  const pageControls = page.locator('main')
  const slider = pageControls.getByRole('slider', { name: 'Seek' })
  await expect(slider).toBeVisible()

  // The engine must have accepted the blob URL and started. An empty _format
  // is exactly the historical "No codec support" failure.
  await expect.poll(async () => (await engine(page))?.format, { timeout: 10_000 }).toBe('wav')
  await expect.poll(async () => (await engine(page))?.playing, { timeout: 10_000 }).toBe(true)

  // The page must report where the engine actually is (it used to sit on 0:00).
  await expect
    .poll(async () => Number(await slider.getAttribute('aria-valuenow')), { timeout: 8000 })
    .toBeGreaterThan(0)
  const shown = Number(await slider.getAttribute('aria-valuenow'))
  const actual = (await engine(page))!.seek
  expect(Math.abs(shown - actual)).toBeLessThan(1.5)
  await expect(slider).toHaveAttribute('aria-valuemax', '6')
  await expect(slider).toHaveAttribute('aria-valuetext', /^0:0\d of 0:06$/)

  // Pause first: the assertions below then read a frozen position instead of
  // racing the 250ms progress poll while playback keeps running.
  await pageControls.getByRole('button', { name: 'Pause' }).click()
  await expect.poll(async () => (await engine(page))?.playing).toBe(false)

  const box = await slider.boundingBox()
  if (!box) throw new Error('progress bar has no layout box')
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)

  // Clicking the middle must move the engine, and the bar must follow it.
  await expect.poll(async () => (await engine(page))!.seek).toBeCloseTo(3, 1)
  await expect(slider).toHaveAttribute('aria-valuenow', '3')
  await expect(slider).toHaveAttribute('aria-valuetext', '0:03 of 0:06')

  // Jump near the end and let it finish.
  await pageControls.getByRole('button', { name: 'Play' }).click()
  await expect.poll(async () => (await engine(page))?.playing).toBe(true)
  await page.mouse.click(box.x + box.width * 0.97, box.y + box.height / 2)
  await expect.poll(async () => (await engine(page))?.playing, { timeout: 5000 }).toBe(false)

  // A finished howl is rewound, so pressing play again restarts it instead of
  // re-firing `end` immediately.
  await expect.poll(async () => (await engine(page))!.seek, { timeout: 5000 }).toBeLessThan(0.5)
  await pageControls.getByRole('button', { name: 'Play' }).click()
  await expect.poll(async () => (await engine(page))?.playing, { timeout: 5000 }).toBe(true)
  await expect.poll(async () => (await engine(page))!.seek, { timeout: 5000 }).toBeLessThan(1.5)

  expect(errors.filter((text) => /codec|failed to load audio/i.test(text))).toEqual([])
})

test('plays an imported track again after a reload (stored blob is re-resolved)', async ({ page }) => {
  test.setTimeout(45_000)
  await createPlaylistWithTone(page, 'E2E Persist')

  await page.reload()
  const card = page.getByRole('heading', { name: 'E2E Persist' })
  await expect(card).toBeVisible()
  await card.click()
  await expect(page).toHaveURL(/\/playlists\/.+/)

  await page.getByRole('button', { name: 'Play All' }).click()
  await expect(page).toHaveURL(/\/player/)

  await expect.poll(async () => (await engine(page))?.format, { timeout: 10_000 }).toBe('wav')
  await expect.poll(async () => (await engine(page))?.playing, { timeout: 10_000 }).toBe(true)
  // Decoded, not merely flagged as playing: the reloaded blob still reports its
  // real 6s duration through the UI.
  await expect(page.locator('main').getByRole('slider', { name: 'Seek' })).toHaveAttribute('aria-valuemax', '6')
})
