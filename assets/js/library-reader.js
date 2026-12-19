/* Hajimi University Library · Online Reader
 * In-browser reading for local bookshelf (IndexedDB blobs) and GitHub repository books (URLs).
 * Supports PDF, images, plain text (TXT / MD) and DRM-free EPUB (text extraction, pure JS).
 * Exposes window.HajimiReader = { openLocal({name,title,blob}), openUrl({name,title,url}), close() }.
 */
(function () {
  'use strict';
  if (window.HajimiReader) return;

  var rawLang = (document.documentElement.lang || 'zh-CN').toLowerCase();
  var lang = rawLang.indexOf('zh') === 0 ? 'zh' : rawLang.indexOf('ru') === 0 ? 'ru' : rawLang.indexOf('ja') === 0 ? 'ja' : rawLang.indexOf('de') === 0 ? 'de' : 'en';

  var L = {
    zh: {
      close: '关闭', loading: '正在加载…', newTab: '在新标签页打开', fontDown: '减小字号', fontUp: '增大字号',
      untitled: '未命名电子书',
      error: '无法读取这本电子书，请稍后重试或下载后阅读。',
      unsupported: '该格式暂不支持在线阅读（支持 PDF、EPUB、TXT、MD 和图片），请下载后使用专用阅读器打开。',
      epubError: '无法解析这本 EPUB。支持无 DRM 的文本类 EPUB；您也可以下载后使用专用阅读器打开。',
      emptyText: '这本电子书没有可显示的文本内容。'
    },
    en: {
      close: 'Close', loading: 'Loading…', newTab: 'Open in new tab', fontDown: 'Decrease font size', fontUp: 'Increase font size',
      untitled: 'Untitled e-book',
      error: 'Could not read this e-book. Please try again or download the file.',
      unsupported: 'Online reading is not available for this format (PDF, EPUB, TXT, MD and images are supported). Please download it and open it in a dedicated reader.',
      epubError: 'Could not parse this EPUB. Text-based, DRM-free EPUB files are supported; you can also download it and open it in an e-reader.',
      emptyText: 'This e-book has no readable text content.'
    },
    ru: {
      close: 'Закрыть', loading: 'Загрузка…', newTab: 'Открыть в новой вкладке', fontDown: 'Уменьшить шрифт', fontUp: 'Увеличить шрифт',
      untitled: 'Электронная книга без названия',
      error: 'Не удалось открыть электронную книгу. Повторите попытку или скачайте файл.',
      unsupported: 'Онлайн-чтение для этого формата недоступно (поддерживаются PDF, EPUB, TXT, MD и изображения). Скачайте файл и откройте его в специальной программе.',
      epubError: 'Не удалось разобрать этот EPUB. Поддерживаются текстовые EPUB без DRM; вы также можете скачать книгу и открыть её в программе для чтения.',
      emptyText: 'В этой книге нет текстового содержимого для отображения.'
    },
    ja: {
      close: '閉じる', loading: '読み込み中…', newTab: '新しいタブで開く', fontDown: '文字を小さく', fontUp: '文字を大きく',
      untitled: '無題の電子書籍',
      error: '電子書籍を読み込めませんでした。再試行するか、ダウンロードしてご覧ください。',
      unsupported: 'この形式はオンライン閲覧に対応していません（PDF、EPUB、TXT、MD、画像に対応）。ダウンロードして専用のリーダーでご覧ください。',
      epubError: 'この EPUB を解析できませんでした。DRM なしのテキスト形式 EPUB に対応しています。ダウンロードして専用の読書アプリでご覧いただくこともできます。',
      emptyText: 'この電子書籍には表示できるテキストがありません。'
    },
    de: {
      close: 'Schließen', loading: 'Wird geladen…', newTab: 'In neuem Tab öffnen', fontDown: 'Schrift verkleinern', fontUp: 'Schrift vergrößern',
      untitled: 'Unbenanntes E-Book',
      error: 'Das E-Book konnte nicht gelesen werden. Bitte erneut versuchen oder die Datei herunterladen.',
      unsupported: 'Online-Lesen ist für dieses Format nicht verfügbar (unterstützt werden PDF, EPUB, TXT, MD und Bilder). Bitte herunterladen und in einem geeigneten Programm öffnen.',
      epubError: 'Dieses EPUB konnte nicht gelesen werden. Unterstützt werden DRM-freie Text-EPUBs; Sie können die Datei auch herunterladen und in einem E-Book-Reader öffnen.',
      emptyText: 'Dieses E-Book enthält keinen anzeigbaren Text.'
    }
  }[lang];

  /* Pager labels for chunked reading (EPUB chapters / long TXT pages). */
  var PG = {
    zh: { chapter: function (i, n) { return '第 ' + i + ' / ' + n + ' 章'; }, page: function (i, n) { return '第 ' + i + ' / ' + n + ' 页'; }, prev: '上一章', next: '下一章', prevPage: '上一页', nextPage: '下一页', go: '跳转', jump: '跳转到编号' },
    en: { chapter: function (i, n) { return 'Chapter ' + i + ' / ' + n; }, page: function (i, n) { return 'Page ' + i + ' / ' + n; }, prev: 'Previous', next: 'Next', prevPage: 'Previous', nextPage: 'Next', go: 'Go', jump: 'Go to number' },
    ru: { chapter: function (i, n) { return 'Глава ' + i + ' из ' + n; }, page: function (i, n) { return 'Страница ' + i + ' из ' + n; }, prev: 'Назад', next: 'Далее', prevPage: 'Назад', nextPage: 'Далее', go: 'Перейти', jump: 'Перейти к номеру' },
    ja: { chapter: function (i, n) { return '第 ' + i + ' / ' + n + ' 章'; }, page: function (i, n) { return '第 ' + i + ' / ' + n + ' ページ'; }, prev: '前へ', next: '次へ', prevPage: '前へ', nextPage: '次へ', go: '移動', jump: '番号へ移動' },
    de: { chapter: function (i, n) { return 'Kapitel ' + i + ' von ' + n; }, page: function (i, n) { return 'Seite ' + i + ' von ' + n; }, prev: 'Zurück', next: 'Weiter', prevPage: 'Zurück', nextPage: 'Weiter', go: 'Los', jump: 'Zu Nummer springen' }
  }[lang];

  var IMG_EXTS = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'avif'];

  /* ---------------- DOM ---------------- */
  var modal = document.createElement('div');
  modal.className = 'reader-modal';
  modal.id = 'hajimiReader';
  modal.hidden = true;
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'readerTitle');
  modal.innerHTML =
    '<div class="reader-backdrop" data-reader-close></div>' +
    '<div class="reader-panel" role="document">' +
      '<div class="reader-header">' +
        '<div class="reader-heading"><h2 id="readerTitle"></h2><p id="readerMeta"></p></div>' +
        '<div class="reader-tools">' +
          '<button type="button" class="reader-btn" id="readerFontDown" aria-label="' + L.fontDown + '">A−</button>' +
          '<button type="button" class="reader-btn" id="readerFontUp" aria-label="' + L.fontUp + '">A+</button>' +
          '<a class="reader-btn" id="readerNewTab" target="_blank" rel="noopener"></a>' +
          '<button type="button" class="reader-btn reader-close" id="readerClose" aria-label="' + L.close + '">✕</button>' +
        '</div>' +
      '</div>' +
      '<div class="reader-body" id="readerBody"></div>' +
      '<div class="reader-pager" id="readerPager" hidden>' +
        '<button type="button" class="reader-btn" id="readerPrev"></button>' +
        '<span class="reader-pager-info" id="readerPagerInfo"></span>' +
        '<button type="button" class="reader-btn" id="readerNext"></button>' +
        '<input type="number" class="reader-pager-input" id="readerPageInput" min="1" step="1" inputmode="numeric">' +
        '<button type="button" class="reader-btn" id="readerGo"></button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(modal);

  var titleEl = modal.querySelector('#readerTitle');
  var metaEl = modal.querySelector('#readerMeta');
  var bodyEl = modal.querySelector('#readerBody');
  var fontDownBtn = modal.querySelector('#readerFontDown');
  var fontUpBtn = modal.querySelector('#readerFontUp');
  var newTabEl = modal.querySelector('#readerNewTab');
  var closeBtn = modal.querySelector('#readerClose');
  var pagerEl = modal.querySelector('#readerPager');
  var pagerInfoEl = modal.querySelector('#readerPagerInfo');
  var prevBtn = modal.querySelector('#readerPrev');
  var nextBtn = modal.querySelector('#readerNext');
  var pageInput = modal.querySelector('#readerPageInput');
  var goBtn = modal.querySelector('#readerGo');

  var state = { token: 0, objectUrl: null, lastFocus: null, textEl: null, fontSize: 18, epubBook: null, navGo: null };
  var nav = { kind: null, total: 0, index: 0 };

  /* ---------------- helpers ---------------- */
  function extOf(name) {
    var m = String(name || '').toLowerCase().match(/\.([a-z0-9]+)$/);
    return m ? m[1] : '';
  }

  function titleFromName(name) {
    var s = String(name || '');
    var t = s.replace(/\.[^.]+$/, '');
    return t || s;
  }

  function revokeObjectUrl() {
    if (state.objectUrl) {
      try { URL.revokeObjectURL(state.objectUrl); } catch (e) {}
      state.objectUrl = null;
    }
  }

  function clearBody() {
    state.textEl = null;
    while (bodyEl.firstChild) bodyEl.removeChild(bodyEl.firstChild);
  }

  function showMessage(text) {
    clearBody();
    var div = document.createElement('div');
    div.className = 'reader-msg';
    div.textContent = text;
    bodyEl.appendChild(div);
  }

  function setFontButtons(show) {
    fontDownBtn.hidden = !show;
    fontUpBtn.hidden = !show;
  }

  function showText(text) {
    state.fontSize = 18;
    clearBody();
    var pre = document.createElement('div');
    pre.className = 'reader-text';
    pre.id = 'readerText';
    pre.tabIndex = 0;
    pre.style.fontSize = state.fontSize + 'px';
    pre.textContent = text;
    bodyEl.appendChild(pre);
    state.textEl = pre;
    bodyEl.scrollTop = 0;
    if (pre.scrollTop) pre.scrollTop = 0;
  }

  function changeFont(delta) {
    if (!state.textEl) return;
    state.fontSize = Math.max(13, Math.min(30, state.fontSize + delta));
    state.textEl.style.fontSize = state.fontSize + 'px';
  }

  /* ---------------- pager (EPUB chapters / long TXT pages) ---------------- */
  function hidePager() {
    nav.kind = null; nav.total = 0; nav.index = 0;
    pagerEl.hidden = true;
    state.navGo = null;
  }
  function updatePager() {
    if (!nav.kind) { pagerEl.hidden = true; return; }
    pagerEl.hidden = false;
    pagerInfoEl.textContent = (nav.kind === 'chapter' ? PG.chapter : PG.page)(nav.index + 1, nav.total);
    var prevLabel = nav.kind === 'chapter' ? PG.prev : PG.prevPage;
    var nextLabel = nav.kind === 'chapter' ? PG.next : PG.nextPage;
    prevBtn.textContent = '‹ ' + prevLabel;
    prevBtn.setAttribute('aria-label', prevLabel);
    nextBtn.textContent = nextLabel + ' ›';
    nextBtn.setAttribute('aria-label', nextLabel);
    prevBtn.disabled = nav.index <= 0;
    nextBtn.disabled = nav.index >= nav.total - 1;
    pageInput.max = String(Math.max(1, nav.total));
    pageInput.setAttribute('aria-label', PG.jump);
    pageInput.placeholder = String(nav.index + 1);
    goBtn.textContent = PG.go;
  }
  function setPager(kind, total, index, go) {
    nav.kind = kind; nav.total = total; nav.index = index; state.navGo = go || null;
    updatePager();
  }
  function navigatePager(i) {
    if (!nav.kind || i < 0 || i >= nav.total) return;
    if (state.navGo) state.navGo(i);
  }
  function goToTyped() {
    if (!nav.kind) return;
    var v = parseInt(pageInput.value, 10);
    if (!(v >= 1 && v <= nav.total)) { pageInput.value = String(nav.index + 1); return; }
    navigatePager(v - 1);
  }

  function showLongText(token, text) {
    var MAX = 80000;
    if (text.length <= 150000) { hidePager(); showText(text); return; }
    var pages = [];
    var pos = 0;
    while (pos < text.length) {
      var end = Math.min(text.length, pos + MAX);
      if (end < text.length) {
        var nl = text.lastIndexOf('\n', end);
        if (nl > pos + MAX * 0.5) end = nl + 1;
      }
      pages.push(text.slice(pos, end));
      pos = end;
    }
    var go = function (i) {
      if (token !== state.token) return;
      nav.index = i;
      showText(pages[i]);
      updatePager();
    };
    setPager('page', pages.length, 0, go);
    go(0);
  }

  function openChapter(token, idx) {
    var book = state.epubBook;
    if (!book) return;
    var total = book.chapterCount;
    setPager('chapter', total, idx, function (i) { openChapter(token, i); });
    state.chapterSeq = (state.chapterSeq || 0) + 1;
    var req = state.chapterSeq;
    showMessage(L.loading);
    book.getChapter(idx).then(function (text) {
      if (token !== state.token || req !== state.chapterSeq) return;
      if (!text || !text.trim()) {
        /* Cover pages / image-only pages carry no text: skip to the next chapter. */
        if (idx + 1 < total) { openChapter(token, idx + 1); return; }
        showMessage(L.emptyText);
        return;
      }
      showText(text);
      setFontButtons(true);
      nav.index = idx;
      updatePager();
    }).catch(function () {
      if (token === state.token && req === state.chapterSeq) showMessage(L.epubError);
    });
  }

  function blobToArrayBuffer(blob) {
    if (blob && typeof blob.arrayBuffer === 'function') return blob.arrayBuffer();
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () { resolve(fr.result); };
      fr.onerror = function () { reject(fr.error || new Error('read failed')); };
      fr.readAsArrayBuffer(blob);
    });
  }

  function getBuffer(opts) {
    if (opts.blob) return blobToArrayBuffer(opts.blob);
    return fetch(opts.url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.arrayBuffer();
    });
  }

  function decodeText(buf) {
    var u8 = new Uint8Array(buf);
    if (u8.length >= 2 && u8[0] === 0xFF && u8[1] === 0xFE) return new TextDecoder('utf-16le').decode(u8);
    if (u8.length >= 2 && u8[0] === 0xFE && u8[1] === 0xFF) return new TextDecoder('utf-16be').decode(u8);
    return new TextDecoder('utf-8').decode(u8);
  }

  /* ---------------- EPUB (minimal ZIP + OPF text reader) ---------------- */
  function unzip(buffer) {
    return Promise.resolve().then(function () {
      var u8 = new Uint8Array(buffer);
      var dv = new DataView(buffer);
      var eocd = -1;
      for (var i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) {
        if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
      }
      if (eocd < 0) throw new Error('not a zip');
      var count = dv.getUint16(eocd + 10, true);
      var cdOffset = dv.getUint32(eocd + 16, true);
      var p = cdOffset;
      var entries = {};
      var nameDecoder = new TextDecoder('utf-8');
      for (var n = 0; n < count; n++) {
        if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('bad zip directory');
        var method = dv.getUint16(p + 10, true);
        var compSize = dv.getUint32(p + 20, true);
        var nameLen = dv.getUint16(p + 28, true);
        var extraLen = dv.getUint16(p + 30, true);
        var commentLen = dv.getUint16(p + 32, true);
        var localOffset = dv.getUint32(p + 42, true);
        var name = nameDecoder.decode(u8.subarray(p + 46, p + 46 + nameLen));
        entries[name] = { method: method, compSize: compSize, localOffset: localOffset };
        p += 46 + nameLen + extraLen + commentLen;
      }
      function getBytes(name) {
        var e = entries[name];
        if (!e) return Promise.resolve(null);
        try {
          var lo = e.localOffset;
          if (dv.getUint32(lo, true) !== 0x04034b50) throw new Error('bad local header');
          var nl = dv.getUint16(lo + 26, true);
          var el = dv.getUint16(lo + 28, true);
          var start = lo + 30 + nl + el;
          var data = u8.subarray(start, start + e.compSize);
          if (e.method === 0) return Promise.resolve(data.slice());
          if (e.method !== 8) throw new Error('unsupported zip compression');
          if (typeof DecompressionStream === 'undefined') throw new Error('DecompressionStream unavailable');
          var ds = new DecompressionStream('deflate-raw');
          var stream = new Blob([data]).stream().pipeThrough(ds);
          return new Response(stream).arrayBuffer().then(function (out) { return new Uint8Array(out); });
        } catch (err) {
          return Promise.reject(err);
        }
      }
      function getText(name) {
        return getBytes(name).then(function (b) {
          return b ? new TextDecoder('utf-8').decode(b) : null;
        });
      }
      return { getBytes: getBytes, getText: getText };
    });
  }

  function firstByLocalName(doc, localName) {
    var all = doc.getElementsByTagName('*');
    var ln = localName.toLowerCase();
    for (var i = 0; i < all.length; i++) {
      var n = (all[i].localName || all[i].nodeName || '').toLowerCase();
      if (n === ln) return all[i];
    }
    return null;
  }

  function resolvePath(baseDir, href) {
    var h = String(href || '').split('#')[0];
    try { h = decodeURIComponent(h); } catch (e) {}
    var parts = (baseDir + h).split('/');
    var out = [];
    parts.forEach(function (part) {
      if (!part || part === '.') return;
      if (part === '..') out.pop();
      else out.push(part);
    });
    return out.join('/');
  }

  function htmlToText(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var root = doc.body || doc.documentElement;
    if (!root) return '';
    var out = [];
    var blocks = /^(p|div|section|article|h[1-6]|li|blockquote|pre|tr|figure|figcaption|dt|dd|table|ul|ol|header|footer|aside)$/;
    function walk(node) {
      if (node.nodeType === 3) { out.push(node.nodeValue.replace(/\s+/g, ' ')); return; }
      if (node.nodeType !== 1) return;
      var tag = (node.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style' || tag === 'head' || tag === 'svg' || tag === 'noscript') return;
      if (tag === 'br') { out.push('\n'); return; }
      if (tag === 'img') {
        var alt = node.getAttribute('alt');
        if (alt) out.push(' [' + alt + '] ');
        return;
      }
      var isBlock = blocks.test(tag);
      if (isBlock) out.push('\n');
      for (var i = 0; i < node.childNodes.length; i++) walk(node.childNodes[i]);
      if (isBlock) out.push('\n');
    }
    walk(root);
    return out.join('').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function parseEpub(buffer) {
    return unzip(buffer).then(function (zip) {
      return zip.getText('META-INF/container.xml').then(function (containerXml) {
        if (!containerXml) throw new Error('missing container');
        var cdoc = new DOMParser().parseFromString(containerXml, 'application/xml');
        var rootfile = firstByLocalName(cdoc, 'rootfile');
        var opfPath = rootfile && rootfile.getAttribute('full-path');
        if (!opfPath) throw new Error('missing OPF path');
        opfPath = opfPath.replace(/^\/+/, '');
        return zip.getText(opfPath).then(function (opf) {
          if (!opf) throw new Error('missing OPF');
          var odoc = new DOMParser().parseFromString(opf, 'application/xml');
          var all = odoc.getElementsByTagName('*');
          var manifest = {};
          var spineIds = [];
          var metaTitle = '';
          for (var i = 0; i < all.length; i++) {
            var el = all[i];
            var ln = (el.localName || el.nodeName || '').toLowerCase();
            if (ln === 'item') {
              manifest[el.getAttribute('id')] = {
                href: el.getAttribute('href'),
                mediaType: el.getAttribute('media-type') || ''
              };
            } else if (ln === 'itemref') {
              var idref = el.getAttribute('idref');
              if (idref) spineIds.push(idref);
            } else if (ln === 'title' && !metaTitle) {
              metaTitle = (el.textContent || '').trim();
            }
          }
          var baseDir = opfPath.indexOf('/') >= 0 ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
          var isHtmlItem = function (it) {
            return it && it.href && (/html|xhtml/i.test(it.mediaType) || /\.(x?html?|htm)$/i.test(it.href));
          };
          var chapters = [];
          spineIds.forEach(function (idref) {
            var item = manifest[idref];
            if (isHtmlItem(item)) chapters.push(resolvePath(baseDir, item.href));
          });
          if (!chapters.length) {
            Object.keys(manifest).forEach(function (id) {
              var it = manifest[id];
              if (isHtmlItem(it)) chapters.push(resolvePath(baseDir, it.href));
            });
          }
          var cache = {};
          /* Decompress chapters on demand only: a large web-novel EPUB can hold
             thousands of chapters, and loading them all at once froze the page. */
          function getChapter(idx) {
            if (idx < 0 || idx >= chapters.length) return Promise.resolve('');
            if (Object.prototype.hasOwnProperty.call(cache, idx)) return Promise.resolve(cache[idx]);
            return zip.getText(chapters[idx]).then(function (html) {
              var text = html ? htmlToText(html) : '';
              cache[idx] = text;
              return text;
            });
          }
          return { title: metaTitle, chapterCount: chapters.length, getChapter: getChapter };
        });
      });
    });
  }

  /* ---------------- opening / closing ---------------- */
  function openBook(opts) {
    opts = opts || {};
    var name = opts.name || '';
    var ext = extOf(name);
    var token = ++state.token;
    if (modal.hidden) state.lastFocus = document.activeElement;
    clearBody();
    revokeObjectUrl();
    hidePager();
    state.epubBook = null;
    state.chapterSeq = (state.chapterSeq || 0) + 1;

    titleEl.textContent = opts.title || titleFromName(name) || L.untitled;
    metaEl.textContent = name || '';
    setFontButtons(false);
    newTabEl.hidden = true;
    newTabEl.removeAttribute('href');
    newTabEl.textContent = L.newTab;

    modal.hidden = false;
    modal.removeAttribute('aria-hidden');
    document.body.classList.add('reader-open');
    bodyEl.scrollTop = 0;
    try { closeBtn.focus({ preventScroll: true }); } catch (e) { try { closeBtn.focus(); } catch (e2) {} }

    if (ext === 'pdf') {
      var pdfUrl = opts.blob ? (state.objectUrl = URL.createObjectURL(opts.blob)) : opts.url;
      var frame = document.createElement('iframe');
      frame.title = titleEl.textContent;
      frame.src = pdfUrl;
      frame.setAttribute('allow', 'fullscreen');
      bodyEl.appendChild(frame);
      newTabEl.hidden = false;
      newTabEl.href = pdfUrl;
      return;
    }

    if (IMG_EXTS.indexOf(ext) !== -1) {
      var imgUrl = opts.blob ? (state.objectUrl = URL.createObjectURL(opts.blob)) : opts.url;
      var wrap = document.createElement('div');
      wrap.className = 'reader-image-wrap';
      var img = document.createElement('img');
      img.className = 'reader-image';
      img.alt = titleEl.textContent;
      img.src = imgUrl;
      wrap.appendChild(img);
      bodyEl.appendChild(wrap);
      newTabEl.hidden = false;
      newTabEl.href = imgUrl;
      return;
    }

    if (ext === 'txt' || ext === 'md' || ext === 'markdown') {
      setFontButtons(true);
      showMessage(L.loading);
      getBuffer(opts).then(function (buf) {
        if (token !== state.token) return;
        var text = decodeText(buf);
        if (!text.trim()) { showMessage(L.emptyText); return; }
        showLongText(token, text);
      }).catch(function () {
        if (token === state.token) showMessage(L.error);
      });
      return;
    }

    if (ext === 'epub') {
      setFontButtons(true);
      showMessage(L.loading);
      getBuffer(opts).then(function (buf) {
        if (token !== state.token) return null;
        return parseEpub(buf);
      }).then(function (book) {
        if (!book || token !== state.token) return;
        if (book.title) titleEl.textContent = book.title;
        if (!book.chapterCount) { showMessage(L.emptyText); return; }
        state.epubBook = book;
        openChapter(token, 0);
      }).catch(function () {
        if (token === state.token) showMessage(L.epubError);
      });
      return;
    }

    showMessage(L.unsupported);
  }

  function closeReader() {
    if (modal.hidden) return;
    state.token++;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('reader-open');
    clearBody();
    revokeObjectUrl();
    hidePager();
    state.epubBook = null;
    state.chapterSeq = (state.chapterSeq || 0) + 1;
    if (state.lastFocus && typeof state.lastFocus.focus === 'function') {
      try { state.lastFocus.focus(); } catch (e) {}
    }
    state.lastFocus = null;
  }

  closeBtn.addEventListener('click', closeReader);
  modal.querySelector('.reader-backdrop').addEventListener('click', closeReader);
  prevBtn.addEventListener('click', function () { navigatePager(nav.index - 1); });
  nextBtn.addEventListener('click', function () { navigatePager(nav.index + 1); });
  goBtn.addEventListener('click', goToTyped);
  pageInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); goToTyped(); }
  });
  fontDownBtn.addEventListener('click', function () { changeFont(-2); });
  fontUpBtn.addEventListener('click', function () { changeFont(2); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeReader();
  });
  window.addEventListener('pagehide', function () { revokeObjectUrl(); });

  window.HajimiReader = {
    openLocal: function (opts) { openBook({ name: opts && opts.name, title: opts && opts.title, blob: opts && opts.blob }); },
    openUrl: function (opts) { openBook({ name: opts && opts.name, title: opts && opts.title, url: opts && opts.url }); },
    close: closeReader
  };
})();
