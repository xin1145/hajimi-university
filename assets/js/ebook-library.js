/* Hajimi University Library · E-Book Library (local-only bookshelf)
 * Files are stored in this browser's IndexedDB — nothing is uploaded to a server.
 * Used by ebooks.html and the localized e-book pages. Messages by <html lang>.
 */
(function () {
  'use strict';

  var dropzone = document.getElementById('ebDropzone');
  if (!dropzone) return;

  var rawLang = (document.documentElement.lang || 'zh-CN').toLowerCase();
  var lang = rawLang.indexOf('zh') === 0 ? 'zh' : rawLang.indexOf('ru') === 0 ? 'ru' : rawLang.indexOf('ja') === 0 ? 'ja' : rawLang.indexOf('de') === 0 ? 'de' : 'en';
  var LOCALE = { zh: 'zh-CN', en: 'en-US', ru: 'ru-RU', ja: 'ja-JP', de: 'de-DE' }[lang];
  var MAX_FILE = 100 * 1024 * 1024;   // 100 MB per e-book
  var MAX_TOTAL = 500 * 1024 * 1024;  // 500 MB total
  var DB_NAME = 'hajimi-ebook-library';
  var DB_VERSION = 1;
  var STORE = 'books';
  var ALLOWED = ['pdf', 'epub', 'mobi', 'azw3', 'txt', 'doc', 'docx', 'ppt', 'pptx', 'rtf', 'odt', 'djvu', 'fb2', 'cbz', 'cbr'];

  var T = {
    zh: {
      bookCount: function (n) { return n + ' 本电子书'; },
      added: function (n) { return '已添加 ' + n + ' 本电子书，保存在本机浏览器中。'; },
      unsupported: function (name) { return '「' + name + '」不是支持的电子书格式，未添加。'; },
      tooLarge: function (name) { return '「' + name + '」超过 100 MB 上限，未添加。'; },
      totalLimit: '电子书库容量已达上限（500 MB），请先删除部分电子书。',
      saveFailed: '保存失败：浏览器存储空间不足或处于隐私模式。',
      storageUnavailable: '无法使用浏览器本地数据库，上传功能暂不可用。请关闭隐私模式或更换浏览器后重试。',
      confirmDelete: function (name) { return '确定删除电子书「' + name + '」吗？'; },
      deleted: function (name) { return '已删除「' + name + '」。'; },
      confirmReset: '确定清空电子书库吗？全部电子书都将被删除，此操作无法撤销。',
      reset: '电子书库已清空。',
      exported: '书目清单已导出为 JSON 文件（仅包含书目信息，不含电子书内容）。',
      emptyHint: '书架还是空的。上传第一本电子书，开始建立你的个人数字书架。',
      noMatch: '没有找到匹配的电子书。',
      download: '下载',
      read: '在线阅读',
      del: '删除',
      nothingToClear: '电子书库还是空的。'
    },
    en: {
      bookCount: function (n) { return n + (n === 1 ? ' e-book' : ' e-books'); },
      added: function (n) { return n + (n === 1 ? ' e-book added' : ' e-books added') + ' and saved in this browser on this device.'; },
      unsupported: function (name) { return '“' + name + '” is not a supported e-book format and was not added.'; },
      tooLarge: function (name) { return '“' + name + '” exceeds the 100 MB limit and was not added.'; },
      totalLimit: 'The E-Book Library storage limit (500 MB) has been reached. Please delete some e-books first.',
      saveFailed: 'Could not save: browser storage is full or unavailable in private mode.',
      storageUnavailable: 'The browser local database is unavailable, so uploads are temporarily disabled. Please leave private mode or try another browser.',
      confirmDelete: function (name) { return 'Delete “' + name + '”?'; },
      deleted: function (name) { return 'Deleted “' + name + '”.'; },
      confirmReset: 'Clear the whole E-Book Library? All e-books will be deleted. This cannot be undone.',
      reset: 'E-Book Library cleared.',
      exported: 'Catalogue exported as a JSON file (bibliographic details only; e-book contents are not included).',
      emptyHint: 'Your bookshelf is empty. Upload the first e-book to start building your personal digital bookshelf.',
      noMatch: 'No matching e-books found.',
      download: 'Download',
      read: 'Read online',
      del: 'Delete',
      nothingToClear: 'The E-Book Library is empty.'
    },
    ru: {
      bookCount: function (n) { return 'Книг: ' + n; },
      added: function (n) { return 'Добавлено книг: ' + n + '. Книги сохранены в этом браузере на устройстве.'; },
      unsupported: function (name) { return '«' + name + '» — неподдерживаемый формат электронной книги, файл не добавлен.'; },
      tooLarge: function (name) { return '«' + name + '» превышает лимит 100 МБ и не был добавлен.'; },
      totalLimit: 'Достигнут лимит электронной библиотеки (500 МБ). Сначала удалите некоторые книги.',
      saveFailed: 'Не удалось сохранить: хранилище браузера заполнено или недоступно в приватном режиме.',
      storageUnavailable: 'Локальная база данных браузера недоступна, поэтому загрузка временно отключена. Выйдите из приватного режима или попробуйте другой браузер.',
      confirmDelete: function (name) { return 'Удалить электронную книгу «' + name + '»?'; },
      deleted: function (name) { return 'Книга «' + name + '» удалена.'; },
      confirmReset: 'Очистить всю электронную библиотеку? Все книги будут удалены. Это действие нельзя отменить.',
      reset: 'Электронная библиотека очищена.',
      exported: 'Каталог экспортирован в JSON (только библиографические сведения, без содержимого книг).',
      emptyHint: 'Книжная полка пока пуста. Загрузите первую электронную книгу, чтобы начать создавать личную цифровую коллекцию.',
      noMatch: 'Подходящих электронных книг не найдено.',
      download: 'Скачать',
      read: 'Читать онлайн',
      del: 'Удалить',
      nothingToClear: 'Электронная библиотека пуста.'
    },
    ja: {
      bookCount: function (n) { return n + ' 冊の電子書籍'; },
      added: function (n) { return n + ' 冊の電子書籍を追加し、この端末のブラウザに保存しました。'; },
      unsupported: function (name) { return '「' + name + '」は対応していない電子書籍の形式のため追加されませんでした。'; },
      tooLarge: function (name) { return '「' + name + '」は 100 MB の上限を超えているため追加されませんでした。'; },
      totalLimit: '電子書籍ライブラリの容量上限（500 MB）に達しました。先にいくつかの電子書籍を削除してください。',
      saveFailed: '保存に失敗しました。ブラウザの保存容量が不足しているか、プライベートモードの可能性があります。',
      storageUnavailable: 'ブラウザのローカルデータベースを利用できないため、アップロードは一時的に停止しています。プライベートモードを終了するか、別のブラウザでお試しください。',
      confirmDelete: function (name) { return '「' + name + '」を削除しますか？'; },
      deleted: function (name) { return '「' + name + '」を削除しました。'; },
      confirmReset: '電子書籍ライブラリをすべて空にしますか？すべての電子書籍が削除され、元に戻せません。',
      reset: '電子書籍ライブラリを空にしました。',
      exported: '書誌一覧を JSON ファイルとして書き出しました（書誌情報のみ、電子書籍の内容は含みません）。',
      emptyHint: '本棚はまだ空です。最初の電子書籍をアップロードして、あなただけのデジタル本棚を作りましょう。',
      noMatch: '一致する電子書籍が見つかりませんでした。',
      download: 'ダウンロード',
      read: 'オンラインで読む',
      del: '削除',
      nothingToClear: '電子書籍ライブラリはまだ空です。'
    },
    de: {
      bookCount: function (n) { return n + (n === 1 ? ' E-Book' : ' E-Books'); },
      added: function (n) { return n + (n === 1 ? ' E-Book hinzugefügt und in diesem Browser auf diesem Gerät gespeichert.' : ' E-Books hinzugefügt und in diesem Browser auf diesem Gerät gespeichert.'); },
      unsupported: function (name) { return '„' + name + '“ ist kein unterstütztes E-Book-Format und wurde nicht hinzugefügt.'; },
      tooLarge: function (name) { return '„' + name + '“ überschreitet das Limit von 100 MB und wurde nicht hinzugefügt.'; },
      totalLimit: 'Das Speicherlimit der E-Book-Bibliothek (500 MB) ist erreicht. Bitte löschen Sie zuerst einige E-Books.',
      saveFailed: 'Speichern fehlgeschlagen: Der Browserspeicher ist voll oder im privaten Modus nicht verfügbar.',
      storageUnavailable: 'Die lokale Browserdatenbank ist nicht verfügbar, daher sind Uploads vorübergehend deaktiviert. Bitte verlassen Sie den privaten Modus oder verwenden Sie einen anderen Browser.',
      confirmDelete: function (name) { return '„' + name + '“ löschen?'; },
      deleted: function (name) { return '„' + name + '“ wurde gelöscht.'; },
      confirmReset: 'Gesamte E-Book-Bibliothek leeren? Alle E-Books werden gelöscht. Dies kann nicht rückgängig gemacht werden.',
      reset: 'E-Book-Bibliothek wurde geleert.',
      exported: 'Katalog als JSON-Datei exportiert (nur bibliografische Angaben; E-Book-Inhalte sind nicht enthalten).',
      emptyHint: 'Ihr Bücherregal ist leer. Laden Sie das erste E-Book hoch, um Ihre persönliche digitale Bibliothek aufzubauen.',
      noMatch: 'Keine passenden E-Books gefunden.',
      download: 'Herunterladen',
      read: 'Online lesen',
      del: 'Löschen',
      nothingToClear: 'Die E-Book-Bibliothek ist leer.'
    }
  }[lang];

  var fileInput = document.getElementById('ebFileInput');
  var fileList = document.getElementById('ebFileList');
  var emptyEl = document.getElementById('ebEmpty');
  var countEl = document.getElementById('ebFileCount');
  var totalEl = document.getElementById('ebTotalSize');
  var messageEl = document.getElementById('ebMessage');
  var searchEl = document.getElementById('ebSearch');
  var exportBtn = document.getElementById('ebExport');
  var resetBtn = document.getElementById('ebReset');

  var files = [];
  var objectUrls = [];
  var dbPromise = null;

  /* ---------------- helpers ---------------- */
  function showMessage(text, type) {
    if (!messageEl) return;
    messageEl.textContent = text || '';
    messageEl.className = 'ws-msg' + (type ? ' ws-msg-' + type : '');
  }

  function fmtSize(bytes) {
    if (bytes === 0) return '0 B';
    var units = ['B', 'KB', 'MB', 'GB'];
    var i = Math.floor(Math.log(bytes) / Math.log(1024));
    i = Math.min(i, units.length - 1);
    var val = bytes / Math.pow(1024, i);
    return (i === 0 ? val : val.toFixed(val >= 10 ? 1 : 2)) + ' ' + units[i];
  }

  function newId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
  }

  function extOf(name) {
    var parts = String(name || '').split('.');
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
  }

  function titleFromName(name) {
    var s = String(name || '');
    var stripped = s.replace(/\.[^.]+$/, '');
    return stripped || s || 'Untitled';
  }

  function formatDate(ts) {
    try {
      return new Date(ts).toLocaleString(LOCALE, {
        year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
      });
    } catch (e) {
      return new Date(ts).toLocaleString();
    }
  }

  /* ---------------- IndexedDB ---------------- */
  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      if (!('indexedDB' in window)) { reject(new Error('IndexedDB unavailable')); return; }
      var req;
      try { req = window.indexedDB.open(DB_NAME, DB_VERSION); } catch (e) { reject(e); return; }
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('IndexedDB open failed')); };
      req.onblocked = function () { reject(new Error('IndexedDB blocked')); };
    });
    return dbPromise;
  }

  function dbGetAll() {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readonly');
        var req = tx.objectStore(STORE).getAll();
        req.onsuccess = function () { resolve(req.result || []); };
        req.onerror = function () { reject(req.error || new Error('IndexedDB read failed')); };
      });
    });
  }

  function dbPutMany(items) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readwrite');
        var store = tx.objectStore(STORE);
        items.forEach(function (item) { store.put(item); });
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error || new Error('IndexedDB write failed')); };
        tx.onabort = function () { reject(tx.error || new Error('IndexedDB write aborted')); };
      });
    });
  }

  function dbDelete(id) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).delete(id);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error || new Error('IndexedDB delete failed')); };
        tx.onabort = function () { reject(tx.error || new Error('IndexedDB delete aborted')); };
      });
    });
  }

  function dbClear() {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).clear();
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error || new Error('IndexedDB clear failed')); };
        tx.onabort = function () { reject(tx.error || new Error('IndexedDB clear aborted')); };
      });
    });
  }

  /* ---------------- rendering ---------------- */
  function revokeUrls() {
    objectUrls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch (e) {} });
    objectUrls = [];
  }

  function renderFiles() {
    if (!fileList) return;
    revokeUrls();
    while (fileList.firstChild) fileList.removeChild(fileList.firstChild);
    var term = searchEl && searchEl.value ? searchEl.value.trim().toLowerCase() : '';
    var total = 0;
    files.sort(function (a, b) { return b.addedAt - a.addedAt; });
    files.forEach(function (f) { total += f.size || 0; });

    var visible = files.filter(function (f) {
      if (!term) return true;
      var title = String(f.title || titleFromName(f.name));
      return title.toLowerCase().indexOf(term) !== -1 || String(f.name || '').toLowerCase().indexOf(term) !== -1;
    });

    visible.forEach(function (file) {
      var li = document.createElement('li');
      li.className = 'ws-file';

      var badge = document.createElement('span');
      badge.className = 'ws-file-badge';
      badge.textContent = (extOf(file.name) || 'BOOK').slice(0, 4).toUpperCase();
      badge.setAttribute('aria-hidden', 'true');

      var info = document.createElement('div');
      info.className = 'ws-file-info';
      var name = document.createElement('strong');
      name.textContent = file.title || titleFromName(file.name);
      name.title = file.title || file.name;
      var meta = document.createElement('small');
      meta.textContent = file.name + ' · ' + fmtSize(file.size || 0) + ' · ' + formatDate(file.addedAt);
      info.appendChild(name);
      info.appendChild(meta);

      var actions = document.createElement('div');
      actions.className = 'ws-file-actions';

      var url = '';
      try { url = URL.createObjectURL(file.blob); objectUrls.push(url); } catch (e) {}
      var dl = document.createElement('a');
      dl.className = 'ws-mini';
      dl.textContent = T.download;
      if (url) dl.href = url;
      dl.download = file.name;
      dl.setAttribute('aria-label', T.download + ': ' + file.name);

      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'ws-mini ws-mini-danger';
      del.textContent = T.del;
      del.setAttribute('aria-label', T.del + ': ' + file.name);
      del.addEventListener('click', function () { deleteFile(file); });

      var read = document.createElement('button');
      read.type = 'button';
      read.className = 'ws-mini ws-mini-read';
      read.textContent = T.read;
      read.setAttribute('aria-label', T.read + ': ' + file.name);
      read.addEventListener('click', function () {
        if (window.HajimiReader) {
          window.HajimiReader.openLocal({ name: file.name, title: file.title || titleFromName(file.name), blob: file.blob });
        }
      });

      actions.appendChild(read);
      actions.appendChild(dl);
      actions.appendChild(del);
      li.appendChild(badge);
      li.appendChild(info);
      li.appendChild(actions);
      fileList.appendChild(li);
    });

    if (countEl) countEl.textContent = T.bookCount(files.length);
    if (totalEl) totalEl.textContent = fmtSize(total);
    if (fileList) fileList.hidden = visible.length === 0;
    if (emptyEl) {
      emptyEl.hidden = visible.length > 0;
      emptyEl.textContent = files.length > 0 && visible.length === 0 ? T.noMatch : T.emptyHint;
    }
  }

  /* ---------------- add / delete ---------------- */
  function addFiles(list) {
    var incoming = Array.prototype.slice.call(list || []);
    if (!incoming.length) return;

    var existingTotal = files.reduce(function (s, f) { return s + (f.size || 0); }, 0);
    var accepted = [];
    var problems = [];
    var limitReported = false;

    incoming.forEach(function (file) {
      var ext = extOf(file.name);
      if (ALLOWED.indexOf(ext) === -1) { problems.push(T.unsupported(file.name)); return; }
      if (file.size > MAX_FILE) { problems.push(T.tooLarge(file.name)); return; }
      if (existingTotal + file.size > MAX_TOTAL) {
        if (!limitReported) { problems.push(T.totalLimit); limitReported = true; }
        return;
      }
      existingTotal += file.size;
      accepted.push({
        id: newId(),
        name: file.name || 'book',
        title: titleFromName(file.name),
        size: file.size,
        type: file.type || 'application/octet-stream',
        addedAt: Date.now(),
        blob: file
      });
    });

    if (!accepted.length) {
      showMessage(problems.join(' '), 'error');
      return;
    }

    dbPutMany(accepted).then(function () {
      files = files.concat(accepted);
      renderFiles();
      var msg = T.added(accepted.length);
      if (problems.length) msg += ' ' + problems.join(' ');
      showMessage(msg, problems.length ? 'warn' : 'success');
    }).catch(function () {
      showMessage(T.saveFailed + (problems.length ? ' ' + problems.join(' ') : ''), 'error');
    });
  }

  function deleteFile(file) {
    if (!window.confirm(T.confirmDelete(file.name))) return;
    dbDelete(file.id).then(function () {
      files = files.filter(function (f) { return f.id !== file.id; });
      renderFiles();
      showMessage(T.deleted(file.name), 'success');
    }).catch(function () { showMessage(T.saveFailed, 'error'); });
  }

  /* ---------------- event wiring ---------------- */
  dropzone.addEventListener('click', function () { if (fileInput) fileInput.click(); });
  dropzone.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (fileInput) fileInput.click(); }
  });
  if (fileInput) {
    fileInput.addEventListener('change', function () {
      addFiles(fileInput.files);
      fileInput.value = '';
    });
  }
  ['dragenter', 'dragover'].forEach(function (evt) {
    dropzone.addEventListener(evt, function (e) {
      e.preventDefault(); e.stopPropagation(); dropzone.classList.add('dragover');
    });
  });
  ['dragleave', 'dragend', 'drag'].forEach(function (evt) {
    dropzone.addEventListener(evt, function (e) {
      e.preventDefault(); e.stopPropagation(); dropzone.classList.remove('dragover');
    });
  });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault(); e.stopPropagation(); dropzone.classList.remove('dragover');
    if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
  });
  window.addEventListener('dragover', function (e) { e.preventDefault(); });
  window.addEventListener('drop', function (e) { e.preventDefault(); });

  if (searchEl) searchEl.addEventListener('input', renderFiles);

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      if (!files.length) { showMessage(T.nothingToClear, ''); return; }
      if (!window.confirm(T.confirmReset)) return;
      dbClear().then(function () {
        files = [];
        if (searchEl) searchEl.value = '';
        renderFiles();
        showMessage(T.reset, 'success');
      }).catch(function () { showMessage(T.saveFailed, 'error'); });
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener('click', function () {
      var record = {
        library: 'Hajimi University — E-Book Library',
        exportedAt: new Date().toISOString(),
        books: files.slice().sort(function (a, b) { return b.addedAt - a.addedAt; }).map(function (f) {
          return { title: f.title || titleFromName(f.name), fileName: f.name, size: f.size, type: f.type, addedAt: new Date(f.addedAt).toISOString() };
        })
      };
      var blob = new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      var d = new Date();
      function pad(n) { return (n < 10 ? '0' : '') + n; }
      a.href = url;
      a.download = 'hajimi-ebook-catalogue-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      showMessage(T.exported, 'success');
    });
  }

  window.addEventListener('pagehide', revokeUrls);

  /* ---------------- init ---------------- */
  renderFiles();
  dbGetAll().then(function (items) {
    files = items || [];
    renderFiles();
  }).catch(function () {
    showMessage(T.storageUnavailable, 'error');
    dropzone.classList.add('ws-disabled');
  });
})();
