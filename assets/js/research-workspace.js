/* Hajimi University · Research Learning Project workspace
 * Local-only project record + file storage (IndexedDB) — no upload to a server.
 * Used by research.html (zh) and en/research.html (en). Bilingual messages by <html lang>.
 */
(function () {
  'use strict';

  var form = document.getElementById('wsProjectForm');
  if (!form) return;

  var lang = (document.documentElement.lang || 'zh-CN').toLowerCase().indexOf('en') === 0 ? 'en' : 'zh';
  var MAX_FILE = 50 * 1024 * 1024;
  var MAX_TOTAL = 200 * 1024 * 1024;
  var DB_NAME = 'hajimi-research-workspace';
  var DB_VERSION = 1;
  var STORE = 'files';
  var LS_KEY = 'hajimi-research-workspace:project';

  var T = {
    zh: {
      saved: '已保存在本机',
      savedNow: '已保存 · 刚刚',
      fileCount: function (n) { return n + ' 个文件'; },
      download: '下载',
      del: '删除',
      added: function (n) { return '已添加 ' + n + ' 个文件，保存在本机浏览器中。'; },
      tooLarge: function (name) { return '「' + name + '」超过 50 MB 上限，未添加。'; },
      totalLimit: '工作台总容量已达上限（200 MB），请先删除部分文件。',
      saveFailed: '保存失败：浏览器存储空间不足或处于隐私模式。',
      storageUnavailable: '无法使用浏览器本地数据库，上传功能暂不可用。请关闭隐私模式或更换浏览器后重试。',
      confirmDelete: function (name) { return '确定删除文件「' + name + '」吗？'; },
      deleted: function (name) { return '已删除「' + name + '」。'; },
      confirmClear: '确定清空已上传的全部文件吗？此操作无法撤销。',
      cleared: '已清空全部文件。',
      confirmReset: '确定清空工作台吗？项目信息和全部文件都将被删除，此操作无法撤销。',
      reset: '工作台已清空。',
      exported: '项目记录已导出为 JSON 文件（仅包含项目信息和文件清单，不含文件内容）。',
      progressNote: '完善项目信息并上传文件后，完整度会逐步提升。',
      progressDone: '项目档案已完整，可导出记录后发送邮件正式提交。',
      nothingToClear: '还没有可以清空的文件。'
    },
    en: {
      saved: 'Saved on this device',
      savedNow: 'Saved · just now',
      fileCount: function (n) { return n + (n === 1 ? ' file' : ' files'); },
      download: 'Download',
      del: 'Delete',
      added: function (n) { return n + (n === 1 ? ' file added' : ' files added') + ' and saved in this browser on this device.'; },
      tooLarge: function (name) { return '“' + name + '” exceeds the 50 MB limit and was not added.'; },
      totalLimit: 'The workspace storage limit (200 MB) has been reached. Please delete some files first.',
      saveFailed: 'Could not save: browser storage is full or unavailable in private mode.',
      storageUnavailable: 'The browser local database is unavailable, so uploads are temporarily disabled. Please leave private mode or try another browser.',
      confirmDelete: function (name) { return 'Delete “' + name + '”?'; },
      deleted: function (name) { return 'Deleted “' + name + '”.'; },
      confirmClear: 'Clear all uploaded files? This cannot be undone.',
      cleared: 'All files cleared.',
      confirmReset: 'Clear the whole workspace? Project details and all files will be deleted. This cannot be undone.',
      reset: 'Workspace cleared.',
      exported: 'Project record exported as a JSON file (details and file list only; file contents are not included).',
      progressNote: 'Complete the project details and upload files to increase completeness.',
      progressDone: 'The project record is complete. Export the record and email it for formal submission.',
      nothingToClear: 'There are no files to clear.'
    }
  }[lang];

  var titleEl = document.getElementById('wsTitle');
  var directionEl = document.getElementById('wsDirection');
  var membersEl = document.getElementById('wsMembers');
  var advisorEl = document.getElementById('wsAdvisor');
  var summaryEl = document.getElementById('wsSummary');
  var fields = [titleEl, directionEl, membersEl, advisorEl, summaryEl];

  var formEl = form;
  var dropzone = document.getElementById('wsDropzone');
  var fileInput = document.getElementById('wsFileInput');
  var fileList = document.getElementById('wsFileList');
  var emptyEl = document.getElementById('wsEmpty');
  var countEl = document.getElementById('wsFileCount');
  var totalEl = document.getElementById('wsTotalSize');
  var messageEl = document.getElementById('wsMessage');
  var saveStateEl = document.getElementById('wsSaveState');
  var progressText = document.getElementById('wsProgressText');
  var progressBar = document.getElementById('wsProgressBar');
  var progressWrap = document.getElementById('wsProgressBarWrap');
  var progressNote = document.getElementById('wsProgressNote');
  var clearFilesBtn = document.getElementById('wsClearFiles');
  var resetBtn = document.getElementById('wsReset');
  var exportBtn = document.getElementById('wsExport');

  var files = [];
  var objectUrls = [];
  var saveTimer = null;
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

  function extLabel(name) {
    var parts = String(name || '').split('.');
    var ext = parts.length > 1 ? parts[parts.length - 1].toUpperCase() : '';
    return ext ? ext.slice(0, 4) : 'FILE';
  }

  function formatDate(ts) {
    try {
      return new Date(ts).toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', {
        year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
      });
    } catch (e) {
      return new Date(ts).toLocaleString();
    }
  }

  /* ---------------- project details (localStorage) ---------------- */
  function readProject() {
    try {
      var raw = window.localStorage.getItem(LS_KEY);
      var obj = raw ? JSON.parse(raw) : {};
      fields.forEach(function (el) {
        if (el && typeof obj[el.name] === 'string') el.value = obj[el.name];
      });
    } catch (e) { /* ignore corrupt storage */ }
  }

  function saveProject() {
    var obj = {};
    fields.forEach(function (el) { if (el) obj[el.name] = el.value; });
    try {
      window.localStorage.setItem(LS_KEY, JSON.stringify(obj));
    } catch (e) { /* storage may be unavailable */ }
  }

  function onProjectChange() {
    saveProject();
    updateProgress();
    if (saveStateEl) {
      saveStateEl.textContent = T.savedNow;
      if (saveTimer) window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(function () {
        if (saveStateEl) saveStateEl.textContent = T.saved;
      }, 1600);
    }
  }

  function updateProgress() {
    var filled = 0;
    fields.forEach(function (el) { if (el && el.value && el.value.trim()) filled++; });
    var hasFiles = files.length > 0 ? 1 : 0;
    var pct = Math.round(((filled + hasFiles) / (fields.length + 1)) * 100);
    if (progressText) progressText.textContent = pct + '%';
    if (progressBar) progressBar.style.width = pct + '%';
    if (progressWrap) progressWrap.setAttribute('aria-valuenow', String(pct));
    if (progressNote) progressNote.textContent = pct === 100 ? T.progressDone : T.progressNote;
  }

  /* ---------------- IndexedDB ---------------- */
  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      var req;
      try {
        req = window.indexedDB.open(DB_NAME, DB_VERSION);
      } catch (e) {
        reject(e);
        return;
      }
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
    var total = 0;
    files.sort(function (a, b) { return b.addedAt - a.addedAt; });
    files.forEach(function (file) {
      total += file.size || 0;
      var li = document.createElement('li');
      li.className = 'ws-file';

      var badge = document.createElement('span');
      badge.className = 'ws-file-badge';
      badge.textContent = extLabel(file.name);
      badge.setAttribute('aria-hidden', 'true');

      var info = document.createElement('div');
      info.className = 'ws-file-info';
      var name = document.createElement('strong');
      name.textContent = file.name;
      name.title = file.name;
      var meta = document.createElement('small');
      meta.textContent = fmtSize(file.size || 0) + ' · ' + formatDate(file.addedAt);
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

      actions.appendChild(dl);
      actions.appendChild(del);
      li.appendChild(badge);
      li.appendChild(info);
      li.appendChild(actions);
      fileList.appendChild(li);
    });

    if (countEl) countEl.textContent = T.fileCount(files.length);
    if (totalEl) totalEl.textContent = fmtSize(total);
    if (emptyEl) emptyEl.hidden = files.length > 0;
    if (fileList) fileList.hidden = files.length === 0;
    updateProgress();
  }

  /* ---------------- file operations ---------------- */
  function addFiles(list) {
    var incoming = Array.prototype.slice.call(list || []);
    if (!incoming.length) return;

    var existingTotal = files.reduce(function (s, f) { return s + (f.size || 0); }, 0);
    var accepted = [];
    var problems = [];
    var limitReported = false;

    incoming.forEach(function (file) {
      if (file.size > MAX_FILE) {
        problems.push(T.tooLarge(file.name));
        return;
      }
      if (existingTotal + file.size > MAX_TOTAL) {
        if (!limitReported) { problems.push(T.totalLimit); limitReported = true; }
        return;
      }
      existingTotal += file.size;
      accepted.push({
        id: newId(),
        name: file.name || 'file',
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
    }).catch(function () {
      showMessage(T.saveFailed, 'error');
    });
  }

  /* ---------------- event wiring ---------------- */
  fields.forEach(function (el) {
    if (!el) return;
    el.addEventListener('input', onProjectChange);
    el.addEventListener('change', onProjectChange);
  });
  formEl.addEventListener('submit', function (e) { e.preventDefault(); });

  if (dropzone && fileInput) {
    dropzone.addEventListener('click', function () { fileInput.click(); });
    dropzone.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });
    fileInput.addEventListener('change', function () {
      addFiles(fileInput.files);
      fileInput.value = '';
    });
    ['dragenter', 'dragover'].forEach(function (evt) {
      dropzone.addEventListener(evt, function (e) {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.add('dragover');
      });
    });
    ['dragleave', 'dragend', 'drag'].forEach(function (evt) {
      dropzone.addEventListener(evt, function (e) {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.remove('dragover');
      });
    });
    dropzone.addEventListener('drop', function (e) {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
    });
    // Prevent the browser from navigating away if a file is dropped outside the drop zone.
    window.addEventListener('dragover', function (e) { e.preventDefault(); });
    window.addEventListener('drop', function (e) { e.preventDefault(); });
  }

  if (clearFilesBtn) {
    clearFilesBtn.addEventListener('click', function () {
      if (!files.length) { showMessage(T.nothingToClear, ''); return; }
      if (!window.confirm(T.confirmClear)) return;
      dbClear().then(function () {
        files = [];
        renderFiles();
        showMessage(T.cleared, 'success');
      }).catch(function () { showMessage(T.saveFailed, 'error'); });
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      if (!window.confirm(T.confirmReset)) return;
      dbClear().then(function () {
        files = [];
        try { window.localStorage.removeItem(LS_KEY); } catch (e) {}
        formEl.reset();
        renderFiles();
        if (saveStateEl) saveStateEl.textContent = T.saved;
        showMessage(T.reset, 'success');
      }).catch(function () { showMessage(T.saveFailed, 'error'); });
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener('click', function () {
      var record = {
        project: 'Research Learning Project — Hajimi University',
        exportedAt: new Date().toISOString(),
        title: titleEl ? titleEl.value.trim() : '',
        direction: directionEl && directionEl.options[directionEl.selectedIndex] ? directionEl.options[directionEl.selectedIndex].text : '',
        members: membersEl ? membersEl.value.trim() : '',
        advisor: advisorEl ? advisorEl.value.trim() : '',
        summary: summaryEl ? summaryEl.value.trim() : '',
        files: files.map(function (f) {
          return { name: f.name, size: f.size, type: f.type, addedAt: new Date(f.addedAt).toISOString() };
        })
      };
      var blob = new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      var d = new Date();
      function pad(n) { return (n < 10 ? '0' : '') + n; }
      a.href = url;
      a.download = 'hajimi-research-project-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      showMessage(T.exported, 'success');
    });
  }

  window.addEventListener('pagehide', revokeUrls);

  /* ---------------- init ---------------- */
  readProject();
  updateProgress();
  dbGetAll().then(function (items) {
    files = items || [];
    renderFiles();
  }).catch(function () {
    showMessage(T.storageUnavailable, 'error');
    if (dropzone) dropzone.classList.add('ws-disabled');
  });
})();
