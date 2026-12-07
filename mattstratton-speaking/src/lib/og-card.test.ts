import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderOgCard } from './og-card.ts';

// makeThumbnail emits .webp, which satori can't decode — the card must still render.
test('renderOgCard renders with a webp thumbnail', async () => {
  const png = await renderOgCard({
    title: 'Webp thumbnail',
    thumbnailPath: '/thumbnails/2026-escaping-iiot-pilot-purgatory-why-your-database-breaks-at-scale.webp',
  });
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
});
