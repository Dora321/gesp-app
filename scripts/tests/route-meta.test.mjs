import test from 'node:test';
import assert from 'node:assert/strict';
import { scienceCourses } from '../../src/data/innovationCourseCatalog.js';
import { absoluteUrl, getRouteSeo, normalizePathname, withSiteMeta } from '../../src/seo/routeMeta.js';
import { scienceRouteMeta } from '../../src/seo/scienceRouteMeta.js';

test('question paper routes receive unique paper metadata', () => {
  const seo = getRouteSeo('/question-bank/2/2026-03-l2');
  assert.match(seo.fullTitle, /2026年3月 GESP C\+\+ 2级真题/);
  assert.equal(seo.canonicalUrl, 'https://Dora321.github.io/gesp-app/question-bank/2/2026-03-l2/');
});

test('course and hardware routes receive route-specific metadata', () => {
  assert.match(getRouteSeo('/level7').fullTitle, /7级知识体系/);
  assert.match(scienceRouteMeta('/hardware/esp32-curriculum').title, /ESP32 MicroPython 高阶科创/);
  assert.match(scienceRouteMeta('/hardware/arduino').title, /Arduino UNO 零基础课程/);
  assert.match(scienceRouteMeta('/hardware/arduino/16').title, /智能垃圾桶/);
  assert.match(scienceRouteMeta('/innovation-foundation').title, /初阶科创/);
});

test('distinct E-Kart pages and science courses have unique titles and descriptions', () => {
  const eKartPages = ['', '/roadmap', '/toolbox', '/gallery', '/parent-portal']
    .map(suffix => getRouteSeo(`/ekart${suffix}`));
  const sciencePages = Object.values(scienceCourses)
    .flatMap(course => [course.path, ...course.lessons.map(lesson => lesson.path)])
    .map(scienceRouteMeta);
  const pages = [...eKartPages, ...sciencePages];
  assert.equal(new Set(pages.map(page => page.title)).size, pages.length);
  assert.equal(new Set(pages.map(page => page.description)).size, pages.length);
  assert.deepEqual(scienceRouteMeta('/hardware'), scienceRouteMeta('/hardware/esp32-curriculum'));
  assert.match(scienceRouteMeta('/hardware/esp32/16.5').description, /第 16\.5 课「联网预备包」.*第四阶段/);
});

// GitHub Pages 把 /question-bank 301 到 /question-bank/，直达页面拿到的 pathname 带斜杠。
test('trailing-slash pathnames resolve to the same route metadata', () => {
  for (const route of ['/question-bank', '/question-bank/4/2025-12-l4', '/lesson/1/5', '/level1', '/museum', '/ekart/toolbox']) {
    const plain = getRouteSeo(route);
    const slashed = getRouteSeo(`${route}/`);
    assert.equal(slashed.fullTitle, plain.fullTitle, route);
    assert.notEqual(plain.title, 'GESP 编程备考与编程课堂', `${route} should not fall back to the default title`);
    assert.equal(slashed.canonicalUrl, plain.canonicalUrl, route);
  }
  const sciencePath = '/hardware/arduino/16';
  assert.deepEqual(scienceRouteMeta(`${sciencePath}/`), scienceRouteMeta(sciencePath));
  assert.equal(withSiteMeta(scienceRouteMeta(sciencePath), sciencePath).canonicalUrl, absoluteUrl(sciencePath));
});

test('public URLs use the trailing-slash form GitHub Pages serves with 200', () => {
  assert.equal(normalizePathname('/question-bank/'), '/question-bank');
  assert.equal(normalizePathname('/lesson/1/5//'), '/lesson/1/5');
  assert.equal(normalizePathname('/'), '/');
  assert.equal(normalizePathname(''), '/');
  assert.equal(absoluteUrl('/'), 'https://Dora321.github.io/gesp-app/');
  assert.equal(absoluteUrl('/question-bank'), 'https://Dora321.github.io/gesp-app/question-bank/');
  assert.equal(getRouteSeo('/').canonicalUrl, 'https://Dora321.github.io/gesp-app/');
});

test('placement is a published route with dedicated metadata', () => {
  const seo = getRouteSeo('/placement/');
  assert.equal(seo.title, 'GESP C++ 起点定级诊断');
  assert.match(seo.description, /GESP C\+\+ 一到八级/);
  assert.equal(seo.canonicalUrl, 'https://Dora321.github.io/gesp-app/placement/');
});
