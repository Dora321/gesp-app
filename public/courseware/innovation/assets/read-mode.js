/* read-mode.js —— 手机阅读模式（?view=read）
 *
 * 由 runtime.js 在 URL 带 ?view=read 时先注入 read-mode.css，再加载本文件。
 * 把「固定 1280×720 的幻灯片」改造成纵向长文：每页一张卡片，
 * 老师讲稿折叠进 <details>，表格按行折成「标签：内容」卡片，并向父页面上报内容高度。
 *
 * 纯函数（isReadView / chunk / slideTitle / tableColumnCount）同时通过 module.exports 暴露，
 * 供 node --test 直接 require。
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.__ESP32ReadMode = api;
  if (root && root.document && !(typeof module === 'object' && module.exports)) api.enter(root.document, root);
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var NOTES_SELECTOR = '.notes, aside.notes, .speaker-notes';
  var HEIGHT_MESSAGE = 'esp32-read-height';

  /** location.search 是否请求阅读模式（preview 优先，不与阅读模式叠加）。 */
  function isReadView(search) {
    var s = String(search || '');
    if (/[?&]preview=\d+/.test(s)) return false;
    return /[?&]view=read(&|$)/.test(s);
  }

  /** 把数组按 size 切成若干行；size 非法时整体当一行。 */
  function chunk(items, size) {
    var n = Math.floor(size);
    if (!(n > 0)) return items.length ? [items.slice()] : [];
    var rows = [];
    for (var i = 0; i < items.length; i += n) rows.push(items.slice(i, i + n));
    return rows;
  }

  /** 卡片标题：优先 data-title，其次页内标题，最后「第 N 页」。 */
  function slideTitle(dataTitle, headingText, index) {
    var t = String(dataTitle || '').trim() || String(headingText || '').trim();
    return t || '第 ' + (index + 1) + ' 页';
  }

  /** 表格列数：优先取内联 grid-template-columns 的轨道数，其次表头个数。 */
  function tableColumnCount(gridTemplateColumns, headerCount) {
    var tracks = String(gridTemplateColumns || '').trim().split(/\s+/).filter(Boolean);
    if (tracks.length > 1) return tracks.length;
    return headerCount > 0 ? headerCount : 0;
  }

  function el(doc, tag, className, text) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function directChildren(parent, selector) {
    return Array.prototype.filter.call(parent.children, function (c) { return c.matches(selector); });
  }

  /** .tbl（扁平的 grid 单元格）→ 每行一组，单元格带 data-label=列头。 */
  function restructureTable(doc, tbl) {
    var heads = directChildren(tbl, '.th');
    var cells = directChildren(tbl, '.td');
    var cols = tableColumnCount(tbl.style.gridTemplateColumns, heads.length);
    if (!cols || !cells.length) return;
    var labels = heads.map(function (h) { return h.textContent.trim(); });
    chunk(cells, cols).forEach(function (row) {
      var wrap = el(doc, 'div', 'rd-row');
      row.forEach(function (cell, i) {
        cell.setAttribute('data-label', labels[i] || '');
        wrap.appendChild(cell);
      });
      tbl.appendChild(wrap);
    });
  }

  /** 讲稿 → 默认折叠的「老师讲解」。 */
  function buildNotes(doc, slide) {
    var sources = Array.prototype.filter.call(slide.querySelectorAll(NOTES_SELECTOR), function (n) {
      return !n.closest('.rd-notes');
    });
    if (!sources.length) return;
    var details = el(doc, 'details', 'rd-notes');
    details.appendChild(el(doc, 'summary', '', '老师讲解'));
    var body = el(doc, 'div', 'rd-notes-body');
    sources.forEach(function (src) {
      while (src.firstChild) body.appendChild(src.firstChild);
    });
    details.appendChild(body);
    slide.appendChild(details);
  }

  function reportHeight(win, doc) {
    if (!win.parent || win.parent === win) return;
    var height = Math.ceil(doc.body.getBoundingClientRect().height);
    try { win.parent.postMessage({ type: HEIGHT_MESSAGE, height: height }, win.location.origin); } catch (e) { /* 跨域父页面：忽略 */ }
  }

  function enter(doc, win) {
    var deck = doc.querySelector('.deck');
    var slides = deck ? Array.prototype.slice.call(deck.querySelectorAll('.slide')) : [];
    doc.documentElement.setAttribute('data-view', 'read');
    doc.body.setAttribute('data-view', 'read');

    slides.forEach(function (slide, i) {
      var heading = slide.querySelector('h1, h2, h3');
      var head = el(doc, 'div', 'rd-head');
      head.appendChild(el(doc, 'span', 'rd-no', String(i + 1)));
      head.appendChild(el(doc, 'span', 'rd-title', slideTitle(slide.getAttribute('data-title'), heading && heading.textContent, i)));
      slide.insertBefore(head, slide.firstChild);
      Array.prototype.forEach.call(slide.querySelectorAll('.tbl'), function (t) { restructureTable(doc, t); });
      buildNotes(doc, slide);
    });

    /* 横排的「→」在纵向长文里改成「↓」 */
    Array.prototype.forEach.call(doc.querySelectorAll('.carr, .fl-arr'), function (node) {
      if (node.textContent.trim() === '→') node.textContent = '↓';
    });

    /* 动画 / 分步揭示：全部直接展开；计数器直接显示终值 */
    Array.prototype.forEach.call(doc.querySelectorAll('[data-anim]'), function (node) {
      node.removeAttribute('data-anim');
    });
    Array.prototype.forEach.call(doc.querySelectorAll('.counter[data-to]'), function (node) {
      node.textContent = node.getAttribute('data-to');
    });
    /* 投影专用 chrome */
    Array.prototype.forEach.call(doc.querySelectorAll('.progress-bar, .notes-overlay, .overview, .deck-footer'), function (node) {
      node.parentNode.removeChild(node);
    });

    doc.documentElement.style.visibility = '';
    var report = function () { reportHeight(win, doc); };
    if (typeof win.ResizeObserver === 'function') new win.ResizeObserver(report).observe(doc.body);
    win.addEventListener('resize', report);
    win.addEventListener('load', report);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(report);
    report();
  }

  return { isReadView: isReadView, chunk: chunk, slideTitle: slideTitle, tableColumnCount: tableColumnCount, enter: enter, HEIGHT_MESSAGE: HEIGHT_MESSAGE };
});
