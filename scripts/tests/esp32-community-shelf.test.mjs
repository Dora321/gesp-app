import test from 'node:test';
import assert from 'node:assert/strict';
import { esp32Communities, esp32Ongoing, esp32Projects } from '../../src/hardware/esp32Community.js';

const https = /^https:\/\/[^\s]+$/;

test('ESP32 community shelf links are absolute https and the lists are non-empty', () => {
  const places = [
    ...esp32Communities.flatMap((place) => [place, place.extra].filter(Boolean)),
    ...esp32Ongoing,
    ...esp32Projects.flatMap((project) => project.links),
  ];
  assert.ok(esp32Communities.length >= 5);
  assert.ok(esp32Projects.length >= 5);
  for (const place of places) {
    assert.match(place.href, https, place.name || place.title);
    assert.ok((place.name || place.note || place.title || '').length > 0);
  }
  for (const project of esp32Projects) {
    assert.ok(project.title && project.board && project.summary && project.links.length > 0);
  }
});
