/* Hajimi University Library · GitHub Repository Library + admin uploader
 *
 * - "Repository library" lists real e-books committed to ebooks/ in the
 *   xin1145/hajimi-university GitHub repository (via ebooks/index.json).
 * - "Admin upload" lets the site owner commit files straight from the browser
 *   to the repository's main branch through the GitHub REST API (Git Data API).
 * - The fine-grained token is kept ONLY in this tab's sessionStorage while the
 *   page is open; it is never written into the site files.
 * Used by ebooks.html and its localized copies. UI text follows <html lang>.
 */
(function () {
  'use strict';

  var script = document.currentScript;
  var scriptSrc = script && script.src ? script.src : '';
  var ROOT = scriptSrc.replace(/assets\/js\/github-library\.js(?:[?#].*)?$/, '');
  if (!ROOT) {
    ROOT = /\/hajimi-university\//.test(location.pathname) ? location.origin + '/hajimi-university/' : location.origin + '/';
  }
  if (ROOT.charAt(ROOT.length - 1) !== '/') ROOT += '/';

  var OWNER = 'xin1145';
  var REPO = 'hajimi-university';
  var BRANCH = 'main';
  var API = 'https://api.github.com';
  var RAW_MANIFEST = 'https://raw.githubusercontent.com/' + OWNER + '/' + REPO + '/' + BRANCH + '/ebooks/index.json';
  var MANIFEST_PATH = 'ebooks/index.json';
  var DIR = 'ebooks';
  var TOKEN_URL = 'https://github.com/settings/personal-access-tokens/new';
  var TOKEN_KEY = 'hajimi-github-upload-token';
  var MAX_FILE = 100 * 1024 * 1024;   // GitHub hard limit: 100 MiB per file
  var ALLOWED = ['pdf', 'epub', 'mobi', 'azw3', 'txt', 'doc', 'docx', 'ppt', 'pptx', 'rtf', 'odt', 'djvu', 'fb2', 'cbz', 'cbr'];

  var rawLang = (document.documentElement.lang || 'zh-CN').toLowerCase();
  var lang = rawLang.indexOf('zh') === 0 ? 'zh' : rawLang.indexOf('ru') === 0 ? 'ru' : rawLang.indexOf('ja') === 0 ? 'ja' : rawLang.indexOf('de') === 0 ? 'de' : 'en';
  var LOCALE = { zh: 'zh-CN', en: 'en-US', ru: 'ru-RU', ja: 'ja-JP', de: 'de-DE' }[lang];

  var S = {
    zh: {
      eyebrow: 'GITHUB REPOSITORY LIBRARY',
      title: '全站电子书库 · GitHub 仓库',
      lead: '这里的电子书真实保存在 GitHub 仓库的 ebooks/ 目录中。上传提交并部署后，所有访客都能在任意设备上查看和下载。',
      adminTitle: '站长上传 · 写入 GitHub 仓库',
      tokenLabel: 'GitHub 细粒度 Token',
      tokenPlaceholder: 'github_pat_…',
      tokenHelp: '只保存在当前浏览器标签页的 sessionStorage 中，关闭标签页即失效，也不会写进站点文件。请只授予本仓库 Contents 的 Read and write 权限。',
      tokenLink: '创建细粒度 Token ↗',
      verifyBtn: '验证 Token',
      clearToken: '清除 Token',
      verifyChecking: '正在验证 Token 并测试写入权限…',
      verifyOk: function (login) { return 'Token 有效：' + login + ' 对 xin1145/hajimi-university 有写入权限。'; },
      verifyNoPush: 'Token 有效，但不具备 Contents 写入权限。请检查 Token 设置：Repository access 选 Only select repositories 并勾选 xin1145/hajimi-university，Contents 设为 Read and write。',
      tokenMissing: '请先填写 GitHub Token。',
      tokenCleared: '已清除本标签页中的 Token。',
      dropTitle: '点击或拖拽电子书文件到此处，提交到 GitHub 仓库',
      dropFormats: '支持 PDF、EPUB、MOBI、AZW3、TXT、DOC/DOCX、PPT/PPTX、RTF 等格式',
      dropSize: '单文件不超过 100 MB；可一次选择多个文件，将合并为一次提交',
      dropHint: '提交后 GitHub Pages 通常约 1 分钟自动更新',
      progressPrepare: '正在读取仓库最新状态…',
      progressBlob: function (i, n, name) { return '正在上传第 ' + i + '/' + n + ' 个文件：' + name; },
      progressCommit: '正在写入仓库（创建提交）…',
      progressDone: '上传完成',
      uploaded: function (n) { return '已成功上传 ' + n + ' 个文件到 GitHub 仓库。GitHub Pages 通常约 1 分钟后自动更新，请稍后刷新页面。'; },
      unsupported: function (name) { return '「' + name + '」不是支持的电子书格式，已跳过。'; },
      tooLarge: function (name) { return '「' + name + '」超过 100 MB 上限，已跳过。'; },
      invalidName: function (name) { return '「' + name + '」文件名无效，已跳过。'; },
      overwriteConfirm: function (names) { return '仓库中已存在同名文件：\n' + names.join('\n') + '\n继续将覆盖它们，是否继续？'; },
      conflictRetry: '仓库刚刚有了新提交，正在重试…',
      noPush: '该 Token 没有本仓库的 Contents 写入权限：请到 Token 设置勾选本仓库并把 Contents 设为 Read and write（"Public repositories (read-only)" 无法写入）。',
      authFailed: 'Token 无效或已过期，请检查后重试。',
      rateLimit: 'GitHub API 请求过于频繁，请稍后再试。',
      failed: function (msg) { return '上传失败：' + msg; },
      aborted: '已取消上传。',
      noFiles: '没有可上传的文件。',
      repoTitle: '仓库书库',
      repoCount: function (n) { return n + ' 本电子书'; },
      repoSearch: '搜索书名或文件名…',
      repoEmpty: '仓库里还没有电子书。站长上传第一本后，所有访客都能在这里看到。',
      repoNoMatch: '没有找到匹配的电子书。',
      repoLoading: '正在读取仓库书目…',
      repoLoadError: '暂时无法读取仓库书目，请稍后刷新重试。',
      download: '下载',
      read: '在线阅读'
    },
    en: {
      eyebrow: 'GITHUB REPOSITORY LIBRARY',
      title: 'Shared E-Book Library · GitHub Repository',
      lead: 'The books listed here are stored in the GitHub repository under ebooks/. Once an upload is committed and deployed, every visitor can view and download them on any device.',
      adminTitle: 'Administrator upload · commit to GitHub',
      tokenLabel: 'GitHub fine-grained Token',
      tokenPlaceholder: 'github_pat_…',
      tokenHelp: "Kept only in this tab's sessionStorage and discarded when the tab closes; never written into the site files. Grant only Contents: Read and write for this repository.",
      tokenLink: 'Create a fine-grained token ↗',
      verifyBtn: 'Verify token',
      clearToken: 'Clear token',
      verifyChecking: 'Verifying token and testing write access…',
      verifyOk: function (login) { return 'Token is valid: ' + login + ' has write access to xin1145/hajimi-university.'; },
      verifyNoPush: 'Token is valid, but it lacks Contents write access. Check the token settings: Repository access → Only select repositories → xin1145/hajimi-university, and Contents → Read and write.',
      tokenMissing: 'Please enter a GitHub token first.',
      tokenCleared: 'Token cleared from this tab.',
      dropTitle: 'Click or drag e-book files here to commit them to the repository',
      dropFormats: 'Supports PDF, EPUB, MOBI, AZW3, TXT, DOC/DOCX, PPT/PPTX, RTF and more',
      dropSize: 'Up to 100 MB per file; select several files to commit them together',
      dropHint: 'GitHub Pages usually updates about a minute after the commit',
      progressPrepare: 'Reading the latest repository state…',
      progressBlob: function (i, n, name) { return 'Uploading file ' + i + '/' + n + ': ' + name; },
      progressCommit: 'Writing commit to repository…',
      progressDone: 'Upload complete',
      uploaded: function (n) { return 'Uploaded ' + n + ' file(s) to the GitHub repository. GitHub Pages usually updates in about a minute; refresh shortly.'; },
      unsupported: function (name) { return '“' + name + '” is not a supported e-book format and was skipped.'; },
      tooLarge: function (name) { return '“' + name + '” exceeds the 100 MB limit and was skipped.'; },
      invalidName: function (name) { return '“' + name + '” has an invalid file name and was skipped.'; },
      overwriteConfirm: function (names) { return 'These files already exist in the repository:\n' + names.join('\n') + '\nContinuing will overwrite them. Continue?'; },
      conflictRetry: 'The repository just changed; retrying…',
      noPush: 'This token has no Contents write access to this repository: select the repository in the token settings and set Contents to Read and write (“Public repositories (read-only)” cannot write).',
      authFailed: 'The token is invalid or expired. Please check it and try again.',
      rateLimit: 'GitHub API rate limit reached. Please try again later.',
      failed: function (msg) { return 'Upload failed: ' + msg; },
      aborted: 'Upload cancelled.',
      noFiles: 'No files to upload.',
      repoTitle: 'Repository library',
      repoCount: function (n) { return n + (n === 1 ? ' e-book' : ' e-books'); },
      repoSearch: 'Search by title or file name…',
      repoEmpty: 'No e-books in the repository yet. Once an administrator uploads the first one, every visitor will see it here.',
      repoNoMatch: 'No matching e-books found.',
      repoLoading: 'Loading the repository catalogue…',
      repoLoadError: 'Could not load the repository catalogue. Please refresh later.',
      download: 'Download',
      read: 'Read online'
    },
    ru: {
      eyebrow: 'GITHUB REPOSITORY LIBRARY',
      title: 'Общая электронная библиотека · репозиторий GitHub',
      lead: 'Электронные книги отсюда хранятся прямо в каталоге ebooks/ репозитория GitHub. После фиксации и публикации их смогут открывать и скачивать все посетители на любом устройстве.',
      adminTitle: 'Загрузка администратором · коммит в GitHub',
      tokenLabel: 'Fine-grained токен GitHub',
      tokenPlaceholder: 'github_pat_…',
      tokenHelp: 'Хранится только в sessionStorage этой вкладки и удаляется при её закрытии; не записывается в файлы сайта. Выдайте только право Contents: Read and write для этого репозитория.',
      tokenLink: 'Создать fine-grained токен ↗',
      verifyBtn: 'Проверить токен',
      clearToken: 'Очистить токен',
      verifyChecking: 'Проверка токена и права записи…',
      verifyOk: function (login) { return 'Токен действителен: у ' + login + ' есть право записи в xin1145/hajimi-university.'; },
      verifyNoPush: 'Токен действителен, но нет права записи Contents. Проверьте настройки токена: Repository access → Only select repositories → xin1145/hajimi-university, Contents → Read and write.',
      tokenMissing: 'Сначала введите токен GitHub.',
      tokenCleared: 'Токен очищен из этой вкладки.',
      dropTitle: 'Нажмите или перетащите файлы книг сюда, чтобы закоммитить их в репозиторий',
      dropFormats: 'Поддерживаются PDF, EPUB, MOBI, AZW3, TXT, DOC/DOCX, PPT/PPTX, RTF и другие форматы',
      dropSize: 'До 100 МБ на файл; можно выбрать несколько файлов — они уйдут одним коммитом',
      dropHint: 'GitHub Pages обычно обновляется примерно через минуту после коммита',
      progressPrepare: 'Чтение последнего состояния репозитория…',
      progressBlob: function (i, n, name) { return 'Загрузка файла ' + i + '/' + n + ': ' + name; },
      progressCommit: 'Запись коммита в репозиторий…',
      progressDone: 'Загрузка завершена',
      uploaded: function (n) { return 'Файлов загружено в репозиторий GitHub: ' + n + '. GitHub Pages обычно обновляется примерно через минуту; обновите страницу чуть позже.'; },
      unsupported: function (name) { return '«' + name + '» — неподдерживаемый формат, файл пропущен.'; },
      tooLarge: function (name) { return '«' + name + '» превышает лимит 100 МБ и пропущен.'; },
      invalidName: function (name) { return '«' + name + '» — недопустимое имя файла, пропущен.'; },
      overwriteConfirm: function (names) { return 'Эти файлы уже есть в репозитории:\n' + names.join('\n') + '\nПри продолжении они будут перезаписаны. Продолжить?'; },
      conflictRetry: 'В репозитории только что появился новый коммит; повторяем…',
      noPush: 'У этого токена нет права записи Contents в репозиторий: выберите репозиторий в настройках токена и установите Contents → Read and write («Public repositories (read-only)» не даёт записи).',
      authFailed: 'Токен недействителен или просрочен. Проверьте его и попробуйте снова.',
      rateLimit: 'Превышен лимит запросов к GitHub API. Попробуйте позже.',
      failed: function (msg) { return 'Не удалось загрузить: ' + msg; },
      aborted: 'Загрузка отменена.',
      noFiles: 'Нет файлов для загрузки.',
      repoTitle: 'Библиотека репозитория',
      repoCount: function (n) { return 'Книг: ' + n; },
      repoSearch: 'Поиск по названию или имени файла…',
      repoEmpty: 'В репозитории пока нет электронных книг. Как только администратор загрузит первую, её увидят все посетители.',
      repoNoMatch: 'Подходящих книг не найдено.',
      repoLoading: 'Загрузка каталога репозитория…',
      repoLoadError: 'Не удалось загрузить каталог репозитория. Обновите страницу позже.',
      download: 'Скачать',
      read: 'Читать онлайн'
    },
    ja: {
      eyebrow: 'GITHUB REPOSITORY LIBRARY',
      title: '全館電子書籍ライブラリ · GitHub リポジトリ',
      lead: 'ここに表示される電子書籍は GitHub リポジトリの ebooks/ に実際に保存されています。アップロードがコミットされ公開されると、すべての訪問者がどの端末からでも閲覧・ダウンロードできます。',
      adminTitle: '管理者アップロード · GitHub にコミット',
      tokenLabel: 'GitHub の Fine-grained トークン',
      tokenPlaceholder: 'github_pat_…',
      tokenHelp: 'このタブの sessionStorage にのみ保存され、タブを閉じると破棄されます。サイトのファイルには書き込まれません。このリポジトリ用に Contents: Read and write のみを付与してください。',
      tokenLink: 'Fine-grained トークンを作成 ↗',
      verifyBtn: 'トークンを確認',
      clearToken: 'トークンをクリア',
      verifyChecking: 'トークンと書き込み権限を確認中…',
      verifyOk: function (login) { return 'トークンは有効です：' + login + ' に xin1145/hajimi-university への書き込み権限があります。'; },
      verifyNoPush: 'トークンは有効ですが Contents の書き込み権限がありません。トークン設定で Repository access → Only select repositories → xin1145/hajimi-university、Contents → Read and write を確認してください。',
      tokenMissing: 'GitHub トークンを入力してください。',
      tokenCleared: 'このタブからトークンをクリアしました。',
      dropTitle: 'ここをクリックするか電子書籍ファイルをドラッグしてリポジトリにコミット',
      dropFormats: 'PDF、EPUB、MOBI、AZW3、TXT、DOC/DOCX、PPT/PPTX、RTF などに対応',
      dropSize: '1 ファイル 100 MB まで。複数選択すると 1 回のコミットにまとめます',
      dropHint: 'コミット後、GitHub Pages は通常 1 分ほどで更新されます',
      progressPrepare: 'リポジトリの最新状態を読み込み中…',
      progressBlob: function (i, n, name) { return 'ファイル ' + i + '/' + n + ' をアップロード中：' + name; },
      progressCommit: 'リポジトリにコミットを書き込み中…',
      progressDone: 'アップロード完了',
      uploaded: function (n) { return n + ' 個のファイルを GitHub リポジトリにアップロードしました。GitHub Pages は通常 1 分ほどで更新されます。しばらくしてから再読み込みしてください。'; },
      unsupported: function (name) { return '「' + name + '」は未対応の形式のためスキップしました。'; },
      tooLarge: function (name) { return '「' + name + '」は 100 MB の上限を超えているためスキップしました。'; },
      invalidName: function (name) { return '「' + name + '」は無効なファイル名のためスキップしました。'; },
      overwriteConfirm: function (names) { return '次のファイルはリポジトリに既に存在します：\n' + names.join('\n') + '\n続行すると上書きされます。続けますか？'; },
      conflictRetry: 'リポジトリに新しいコミットが入りました。再試行します…',
      noPush: 'このトークンにはこのリポジトリの Contents 書き込み権限がありません。トークン設定でリポジトリを選択し、Contents を Read and write にしてください（「Public repositories (read-only)」では書き込めません）。',
      authFailed: 'トークンが無効か期限切れです。確認してもう一度お試しください。',
      rateLimit: 'GitHub API のリクエスト上限に達しました。しばらくしてからお試しください。',
      failed: function (msg) { return 'アップロードに失敗しました：' + msg; },
      aborted: 'アップロードをキャンセルしました。',
      noFiles: 'アップロードするファイルがありません。',
      repoTitle: 'リポジトリの蔵書',
      repoCount: function (n) { return n + ' 冊の電子書籍'; },
      repoSearch: '書名またはファイル名で検索…',
      repoEmpty: 'リポジトリにはまだ電子書籍がありません。管理者が最初の 1 冊をアップロードすると、すべての訪問者に表示されます。',
      repoNoMatch: '一致する電子書籍が見つかりませんでした。',
      repoLoading: 'リポジトリの書誌を読み込み中…',
      repoLoadError: 'リポジトリの書誌を読み込めませんでした。しばらくしてから再読み込みしてください。',
      download: 'ダウンロード',
      read: 'オンラインで読む'
    },
    de: {
      eyebrow: 'GITHUB REPOSITORY LIBRARY',
      title: 'Gemeinsame E-Book-Bibliothek · GitHub-Repository',
      lead: 'Die hier gelisteten E-Books werden direkt im Verzeichnis ebooks/ des GitHub-Repositories gespeichert. Nach dem Commit und der Veröffentlichung können alle Besucher sie auf jedem Gerät ansehen und herunterladen.',
      adminTitle: 'Administrator-Upload · in GitHub committen',
      tokenLabel: 'GitHub-Fine-grained-Token',
      tokenPlaceholder: 'github_pat_…',
      tokenHelp: 'Wird nur im sessionStorage dieses Tabs gespeichert und beim Schließen verworfen; niemals in die Website-Dateien geschrieben. Bitte nur Contents: Read and write für dieses Repository gewähren.',
      tokenLink: 'Fine-grained-Token erstellen ↗',
      verifyBtn: 'Token prüfen',
      clearToken: 'Token löschen',
      verifyChecking: 'Token und Schreibrechte werden geprüft…',
      verifyOk: function (login) { return 'Token ist gültig: ' + login + ' hat Schreibrechte für xin1145/hajimi-university.'; },
      verifyNoPush: 'Token ist gültig, hat aber keine Contents-Schreibrechte. Bitte Tokeneinstellungen prüfen: Repository access → Only select repositories → xin1145/hajimi-university, Contents → Read and write.',
      tokenMissing: 'Bitte zuerst einen GitHub-Token eingeben.',
      tokenCleared: 'Token aus diesem Tab gelöscht.',
      dropTitle: 'E-Book-Dateien hier anklicken oder hineinziehen, um sie ins Repository zu committen',
      dropFormats: 'Unterstützt PDF, EPUB, MOBI, AZW3, TXT, DOC/DOCX, PPT/PPTX, RTF und mehr',
      dropSize: 'Bis 100 MB pro Datei; mehrere Dateien werden in einem Commit hochgeladen',
      dropHint: 'GitHub Pages aktualisiert sich meist etwa eine Minute nach dem Commit',
      progressPrepare: 'Neuesten Repository-Stand wird gelesen…',
      progressBlob: function (i, n, name) { return 'Datei ' + i + '/' + n + ' wird hochgeladen: ' + name; },
      progressCommit: 'Commit wird ins Repository geschrieben…',
      progressDone: 'Upload abgeschlossen',
      uploaded: function (n) { return n + ' Datei(en) ins GitHub-Repository hochgeladen. GitHub Pages aktualisiert sich meist in etwa einer Minute; bitte kurz danach neu laden.'; },
      unsupported: function (name) { return '„' + name + '“ ist kein unterstütztes Format und wurde übersprungen.'; },
      tooLarge: function (name) { return '„' + name + '“ überschreitet das Limit von 100 MB und wurde übersprungen.'; },
      invalidName: function (name) { return '„' + name + '“ hat einen ungültigen Dateinamen und wurde übersprungen.'; },
      overwriteConfirm: function (names) { return 'Diese Dateien existieren bereits im Repository:\n' + names.join('\n') + '\nWenn Sie fortfahren, werden sie überschrieben. Fortfahren?'; },
      conflictRetry: 'Im Repository gab es gerade einen neuen Commit; neuer Versuch…',
      noPush: 'Dieser Token hat keine Contents-Schreibrechte für das Repository: Repository in den Tokeneinstellungen auswählen und Contents auf Read and write stellen („Public repositories (read-only)“ erlaubt kein Schreiben).',
      authFailed: 'Der Token ist ungültig oder abgelaufen. Bitte prüfen und erneut versuchen.',
      rateLimit: 'GitHub-API-Ratenlimit erreicht. Bitte später erneut versuchen.',
      failed: function (msg) { return 'Upload fehlgeschlagen: ' + msg; },
      aborted: 'Upload abgebrochen.',
      noFiles: 'Keine Dateien zum Hochladen.',
      repoTitle: 'Repository-Bibliothek',
      repoCount: function (n) { return n + (n === 1 ? ' E-Book' : ' E-Books'); },
      repoSearch: 'Nach Titel oder Dateinamen suchen…',
      repoEmpty: 'Noch keine E-Books im Repository. Sobald ein Administrator das erste hochlädt, sehen es alle Besucher hier.',
      repoNoMatch: 'Keine passenden E-Books gefunden.',
      repoLoading: 'Repository-Katalog wird geladen…',
      repoLoadError: 'Repository-Katalog konnte nicht geladen werden. Bitte später neu laden.',
      download: 'Herunterladen',
      read: 'Online lesen'
    }
  }[lang];

  /* Visibility-scope strings (site listings only; the GitHub repo itself is public). */
  var V = {
    zh: {
      visName: '可见范围',
      visPublic: '公开 · 所有人',
      visUnlisted: '仅链接可见',
      visAdmin: '仅站长可见',
      visNote: '可见范围只控制本站列表的展示：公开 = 所有访客可见；仅链接 = 不出现在列表，知道链接可直接下载；仅站长 = 仅站长解锁管理视图后可见。注意：GitHub 仓库是公开的，文件本身仍保存在仓库中，无法做到真正的加密访问控制。',
      newVisLabel: '新上传文件的可见范围',
      visChanging: '正在更新可见范围…',
      visibilityChanged: function (name, label) { return '已将「' + name + '」设为：' + label; },
      visibilityFailed: function (msg) { return '修改可见范围失败：' + msg; },
      visibilityMissing: '仓库清单中找不到该条目。',
      adminViewHint: '管理员视图：显示全部条目（含仅链接 / 仅站长可见）。',
      repoEmptyHidden: '暂时没有公开的电子书。',
      deleteAction: '删除',
      confirmDelete: function (name) { return '确认删除仓库中的「' + name + '」吗？\n\n将同时删除 GitHub 仓库中的文件和目录记录，此操作无法撤销。GitHub Pages 通常约 1 分钟后同步。'; },
      deleting: '正在删除…',
      deleted: function (name) { return '已删除「' + name + '」。GitHub Pages 通常约 1 分钟后同步。'; },
      deleteFailed: function (msg) { return '删除失败：' + msg; },
      deleteMissing: '仓库清单中找不到这个文件。'
    },
    en: {
      visName: 'Visibility',
      visPublic: 'Public · everyone',
      visUnlisted: 'Link only',
      visAdmin: 'Admin only',
      visNote: 'Visibility only controls listing on this site: Public = listed for everyone; Link only = hidden from the list but downloadable with the direct URL; Admin only = shown only when the administrator unlocks the admin view. Note: the GitHub repository is public, so files are still stored in it; this is not encrypted access control.',
      newVisLabel: 'Visibility for newly uploaded files',
      visChanging: 'Updating visibility…',
      visibilityChanged: function (name, label) { return 'Set “' + name + '” to: ' + label; },
      visibilityFailed: function (msg) { return 'Could not change visibility: ' + msg; },
      visibilityMissing: 'This item was not found in the repository manifest.',
      adminViewHint: 'Administrator view: showing all items (including Link only / Admin only).',
      repoEmptyHidden: 'No public e-books yet.',
      deleteAction: 'Delete',
      confirmDelete: function (name) { return 'Delete “' + name + '” from the repository?\n\nThis removes both the file and its catalogue entry from GitHub and cannot be undone. GitHub Pages usually updates in about a minute.'; },
      deleting: 'Deleting…',
      deleted: function (name) { return 'Deleted “' + name + '”. GitHub Pages usually updates in about a minute.'; },
      deleteFailed: function (msg) { return 'Delete failed: ' + msg; },
      deleteMissing: 'This item was not found in the repository manifest.'
    },
    ru: {
      visName: 'Видимость',
      visPublic: 'Публично · все',
      visUnlisted: 'Только по ссылке',
      visAdmin: 'Только администратор',
      visNote: 'Видимость управляет только отображением на сайте: Публично = в списке для всех; Только по ссылке = не показывается в списке, но файл доступен по прямой ссылке; Только администратор = видно только в режиме администратора. Внимание: репозиторий GitHub публичный, файлы хранятся в нём; это не шифрованная защита доступа.',
      newVisLabel: 'Видимость новых файлов',
      visChanging: 'Обновление видимости…',
      visibilityChanged: function (name, label) { return 'Для «' + name + '» установлено: ' + label; },
      visibilityFailed: function (msg) { return 'Не удалось изменить видимость: ' + msg; },
      visibilityMissing: 'Элемент не найден в списке репозитория.',
      adminViewHint: 'Режим администратора: показаны все элементы (включая «Только по ссылке» / «Только администратор»).',
      repoEmptyHidden: 'Публичных электронных книг пока нет.',
      deleteAction: 'Удалить',
      confirmDelete: function (name) { return 'Удалить «' + name + '» из репозитория?\n\nБудут удалены и файл, и запись в каталоге на GitHub. Это действие нельзя отменить. GitHub Pages обычно обновляется примерно через минуту.'; },
      deleting: 'Удаление…',
      deleted: function (name) { return '«' + name + '» удалён(а). GitHub Pages обычно обновляется примерно через минуту.'; },
      deleteFailed: function (msg) { return 'Не удалось удалить: ' + msg; },
      deleteMissing: 'Этот элемент не найден в каталоге репозитория.'
    },
    ja: {
      visName: '公開範囲',
      visPublic: '公開 · 全員',
      visUnlisted: 'リンク経由のみ',
      visAdmin: '管理者のみ',
      visNote: '公開範囲はこのサイトでの一覧表示のみを制御します：公開 = すべての訪問者に表示、リンク経由のみ = 一覧には出ないが直接リンクでダウンロード可能、管理者のみ = 管理者ビューでだけ表示。注意：GitHub リポジトリは公開のためファイル自体はリポジトリに保存されています。暗号化されたアクセス制御ではありません。',
      newVisLabel: '新規アップロードファイルの公開範囲',
      visChanging: '公開範囲を更新中…',
      visibilityChanged: function (name, label) { return '「' + name + '」を「' + label + '」に設定しました。'; },
      visibilityFailed: function (msg) { return '公開範囲の変更に失敗しました：' + msg; },
      visibilityMissing: 'リポジトリの一覧にこの項目が見つかりません。',
      adminViewHint: '管理者ビュー：全項目（リンク経由のみ / 管理者のみを含む）を表示しています。',
      repoEmptyHidden: '現在、公開されている電子書籍はありません。',
      deleteAction: '削除',
      confirmDelete: function (name) { return 'リポジトリから「' + name + '」を削除しますか？\n\nGitHub 上のファイルと書誌の両方が削除され、元に戻せません。GitHub Pages は通常 1 分ほどで更新されます。'; },
      deleting: '削除中…',
      deleted: function (name) { return '「' + name + '」を削除しました。GitHub Pages は通常 1 分ほどで更新されます。'; },
      deleteFailed: function (msg) { return '削除に失敗しました：' + msg; },
      deleteMissing: 'この項目はリポジトリの一覧に見つかりません。'
    },
    de: {
      visName: 'Sichtbarkeit',
      visPublic: 'Öffentlich · alle',
      visUnlisted: 'Nur per Link',
      visAdmin: 'Nur Administrator',
      visNote: 'Die Sichtbarkeit steuert nur die Anzeige auf dieser Website: Öffentlich = in der Liste für alle; Nur per Link = nicht in der Liste, aber über die direkte URL herunterladbar; Nur Administrator = nur in der Admin-Ansicht sichtbar. Hinweis: Das GitHub-Repository ist öffentlich, die Dateien liegen weiterhin darin; dies ist keine verschlüsselte Zugriffskontrolle.',
      newVisLabel: 'Sichtbarkeit neuer Uploads',
      visChanging: 'Sichtbarkeit wird aktualisiert…',
      visibilityChanged: function (name, label) { return '„' + name + '“ wurde gesetzt auf: ' + label; },
      visibilityFailed: function (msg) { return 'Sichtbarkeit konnte nicht geändert werden: ' + msg; },
      visibilityMissing: 'Dieser Eintrag wurde in der Repository-Liste nicht gefunden.',
      adminViewHint: 'Admin-Ansicht: alle Einträge sichtbar (auch Nur per Link / Nur Administrator).',
      repoEmptyHidden: 'Derzeit keine öffentlichen E-Books.',
      deleteAction: 'Löschen',
      confirmDelete: function (name) { return '„' + name + '“ aus dem Repository löschen?\n\nDadurch werden sowohl die Datei als auch der Katalogeintrag auf GitHub entfernt. Dies kann nicht rückgängig gemacht werden. GitHub Pages aktualisiert sich meist in etwa einer Minute.'; },
      deleting: 'Wird gelöscht…',
      deleted: function (name) { return '„' + name + '“ wurde gelöscht. GitHub Pages aktualisiert sich meist in etwa einer Minute.'; },
      deleteFailed: function (msg) { return 'Löschen fehlgeschlagen: ' + msg; },
      deleteMissing: 'Dieser Eintrag wurde im Repository-Katalog nicht gefunden.'
    }
  }[lang];

  /* ---------------- tiny helpers ---------------- */
  function $(id) { return document.getElementById(id); }
  function setText(id, value) { var el = $(id); if (el) el.textContent = value; }
  function fmtSize(bytes) {
    if (!bytes) return '0 B';
    var units = ['B', 'KB', 'MB', 'GB'];
    var i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    var val = bytes / Math.pow(1024, i);
    return (i === 0 ? val : val.toFixed(val >= 10 ? 1 : 2)) + ' ' + units[i];
  }
  function extOf(name) {
    var parts = String(name || '').split('.');
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
  }
  function titleFromName(name) {
    var s = String(name || '');
    return s.replace(/\.[^.]+$/, '') || s || 'Untitled';
  }
  function fmtDate(ts) {
    if (!ts) return '';
    try {
      var d = new Date(ts);
      if (isNaN(d.getTime())) return '';
      return d.toLocaleDateString(LOCALE, { year: 'numeric', month: '2-digit', day: '2-digit' });
    } catch (e) { return ''; }
  }
  function delay(ms) { return new Promise(function (resolve) { window.setTimeout(resolve, ms); }); }
  function cleanName(name) {
    var n = String(name || '').replace(/[\\/]/g, '-').replace(/[\u0000-\u001f\u007f]/g, '').trim();
    if (n === '.' || n === '..') return '';
    return n;
  }
  function normalizeVisibility(v) { return (v === 'unlisted' || v === 'admin') ? v : 'public'; }
  function visLabel(v) {
    v = normalizeVisibility(v);
    return v === 'unlisted' ? V.visUnlisted : v === 'admin' ? V.visAdmin : V.visPublic;
  }
  function fillVisSelect(sel, current) {
    while (sel.firstChild) sel.removeChild(sel.firstChild);
    ['public', 'unlisted', 'admin'].forEach(function (v) {
      var o = document.createElement('option');
      o.value = v;
      o.textContent = visLabel(v);
      sel.appendChild(o);
    });
    sel.value = normalizeVisibility(current);
  }

  /* ---------------- shared: GitHub API ---------------- */
  function apiFetch(method, path, token, body) {
    var headers = { 'Accept': 'application/vnd.github+json' };
    if (token) headers['Authorization'] = 'Bearer ' + token;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    return fetch(API + path, {
      method: method,
      headers: headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store'
    }).then(function (res) {
      return res.text().then(function (text) {
        var data = null;
        if (text) { try { data = JSON.parse(text); } catch (e) { data = null; } }
        if (!res.ok) {
          var err = new Error((data && data.message) || ('HTTP ' + res.status));
          err.status = res.status;
          throw err;
        }
        return data;
      });
    });
  }

  function uploadBlob(token, base64, onProgress) {
    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      xhr.open('POST', API + '/repos/' + OWNER + '/' + REPO + '/git/blobs');
      xhr.setRequestHeader('Authorization', 'Bearer ' + token);
      xhr.setRequestHeader('Accept', 'application/vnd.github+json');
      xhr.setRequestHeader('Content-Type', 'application/json');
      if (xhr.upload && onProgress) {
        xhr.upload.onprogress = function (e) { if (e.lengthComputable) onProgress(e.loaded / e.total); };
      }
      xhr.onload = function () {
        var data = null;
        try { data = JSON.parse(xhr.responseText); } catch (e) {}
        if (xhr.status >= 200 && xhr.status < 300 && data && data.sha) { resolve(data.sha); return; }
        var err = new Error((data && data.message) || ('HTTP ' + xhr.status));
        err.status = xhr.status;
        reject(err);
      };
      xhr.onerror = function () { reject(new Error('network error')); };
      xhr.onabort = function () { reject(new Error('upload aborted')); };
      xhr.send(JSON.stringify({ content: base64, encoding: 'base64' }));
    });
  }

  function readFileBase64(file) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () {
        var s = String(fr.result || '');
        var idx = s.indexOf(',');
        resolve(idx >= 0 ? s.slice(idx + 1) : '');
      };
      fr.onerror = function () { reject(new Error('read failed')); };
      fr.readAsDataURL(file);
    });
  }

  function utf8ToBase64(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = '';
    var chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function base64ToUtf8(b64) {
    var clean = String(b64 || '').replace(/\s+/g, '');
    var bin = atob(clean);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function errorText(err) {
    var status = err && err.status;
    if (status === 401) return S.authFailed;
    if (status === 403) {
      if (/rate limit/i.test((err && err.message) || '')) return S.rateLimit;
      return S.noPush + (err && err.message ? ' (' + err.message + ')' : '');
    }
    if (status === 404) return S.noPush + ' (404)';
    return (err && err.message) ? err.message : String(err);
  }

  /* ---------------- manifest (ebooks/index.json) ---------------- */
  function normalizeManifest(data) {
    var books = [];
    if (data && Array.isArray(data.books)) {
      data.books.forEach(function (b) {
        if (!b) return;
        var name = typeof b === 'string' ? b : (b.name || b.file || '');
        if (!name || name.indexOf('/') !== -1 || name.indexOf('\\') !== -1) return;
        books.push({
          name: name,
          title: (b && b.title) || titleFromName(name),
          path: (b && b.path) || (DIR + '/' + name),
          size: typeof b.size === 'number' ? b.size : 0,
          type: (b && b.type) || '',
          uploadedAt: (b && (b.uploadedAt || b.uploaded || b.addedAt)) || '',
          visibility: normalizeVisibility(b && b.visibility)
        });
      });
    }
    return { version: 1, updated: (data && data.updated) || '', books: books };
  }

  function loadPublicManifest() {
    var bust = '?t=' + Date.now();
    return fetch(ROOT + MANIFEST_PATH + bust, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).catch(function () {
      return fetch(RAW_MANIFEST + bust, { cache: 'no-store' }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      });
    }).then(normalizeManifest);
  }

  function loadManifestWithToken(token) {
    return apiFetch('GET', '/repos/' + OWNER + '/' + REPO + '/contents/' + MANIFEST_PATH + '?ref=' + encodeURIComponent(BRANCH), token)
      .then(function (data) {
        var text = base64ToUtf8(data.content || '');
        var parsed;
        try { parsed = JSON.parse(text); } catch (e) { parsed = null; }
        return normalizeManifest(parsed);
      })
      .catch(function (err) {
        if (err.status === 404) return normalizeManifest(null);
        throw err;
      });
  }

  /* ---------------- inject the section ---------------- */
  var main = document.querySelector('main');
  if (!main || document.getElementById('repo-library')) return;

  var sec = document.createElement('section');
  sec.className = 'section workspace-section github-library-section';
  sec.id = 'repo-library';
  sec.setAttribute('aria-labelledby', 'glTitle');
  sec.innerHTML = [
    '<div class="container">',
    '  <div class="section-head">',
    '    <p class="eyebrow" id="glEyebrow"></p>',
    '    <h2 id="glTitle"></h2>',
    '    <div class="head-line" aria-hidden="true"></div>',
    '  </div>',
    '  <div class="workspace-shell">',
    '    <div class="ws-intro"><p class="lead-text" id="glLead"></p></div>',
    '    <div class="workspace-grid">',
    '      <div class="ws-panel">',
    '        <h3 id="glAdminTitle"></h3>',
    '        <label class="ws-field">',
    '          <span id="glTokenLabel"></span>',
    '          <input type="password" id="glToken" autocomplete="off" spellcheck="false" autocapitalize="off">',
    '        </label>',
    '        <p class="gl-help" id="glTokenHelp"></p>',
    '        <div class="gl-token-row">',
    '          <button type="button" class="ws-btn ws-btn-ghost" id="glVerify"></button>',
    '          <button type="button" class="ws-btn ws-btn-ghost" id="glClearToken"></button>',
    '          <a class="gl-link" id="glTokenLink" target="_blank" rel="noopener noreferrer"></a>',
    '        </div>',
    '        <p class="ws-msg" id="glVerifyMsg" role="status" aria-live="polite"></p>',
    '        <div class="gl-vis-row">',
    '          <label for="glNewVis" id="glNewVisLabel" class="gl-vis-label"></label>',
    '          <select id="glNewVis" class="gl-vis-select"></select>',
    '        </div>',
    '        <p class="gl-help gl-vis-note" id="glVisNote"></p>',
    '        <div class="ws-dropzone" id="glDropzone" tabindex="0" role="button">',
    '          <span class="ws-upload-icon" aria-hidden="true">&#8593;</span>',
    '          <strong id="glDropTitle"></strong>',
    '          <span class="gl-drop-sub" id="glDropFormats"></span>',
    '          <span class="gl-drop-sub" id="glDropSize"></span>',
    '          <span class="gl-drop-sub" id="glDropHint"></span>',
    '          <input type="file" id="glFileInput" multiple hidden accept=".pdf,.epub,.mobi,.azw3,.txt,.doc,.docx,.ppt,.pptx,.rtf,.odt,.djvu,.fb2,.cbz,.cbr">',
    '        </div>',
    '        <div class="ws-progress" id="glProgress" hidden>',
    '          <div class="ws-progress-head"><span id="glProgressLabel"></span><span id="glProgressPct">0%</span></div>',
    '          <div class="ws-progress-track"><i id="glProgressBar"></i></div>',
    '        </div>',
    '        <p class="ws-msg" id="glMessage" role="status" aria-live="polite"></p>',
    '      </div>',
    '      <div class="ws-panel">',
    '        <div class="ws-files-head"><h3 id="glRepoTitle"></h3><span class="ws-count" id="glCount"></span></div>',
    '        <p class="gl-admin-hint" id="glAdminHint" hidden></p>',
    '        <div class="ebook-search"><input type="search" id="glSearch"></div>',
    '        <ul class="ws-file-list" id="glFileList"></ul>',
    '        <div class="ws-empty" id="glEmpty"></div>',
    '      </div>',
    '    </div>',
    '  </div>',
    '</div>'
  ].join('\n');
  main.appendChild(sec);

  setText('glEyebrow', S.eyebrow);
  setText('glTitle', S.title);
  setText('glLead', S.lead);
  setText('glAdminTitle', S.adminTitle);
  setText('glTokenLabel', S.tokenLabel);
  setText('glTokenHelp', S.tokenHelp);
  setText('glVerify', S.verifyBtn);
  setText('glClearToken', S.clearToken);
  setText('glTokenLink', S.tokenLink);
  setText('glDropTitle', S.dropTitle);
  setText('glDropFormats', S.dropFormats);
  setText('glDropSize', S.dropSize);
  setText('glDropHint', S.dropHint);
  setText('glRepoTitle', S.repoTitle);
  setText('glProgressLabel', S.progressPrepare);
  setText('glEmpty', S.repoLoading);
  setText('glNewVisLabel', V.newVisLabel);
  setText('glVisNote', V.visNote);
  setText('glAdminHint', V.adminViewHint);

  var tokenInput = $('glToken');
  var tokenLink = $('glTokenLink');
  var verifyBtn = $('glVerify');
  var clearBtn = $('glClearToken');
  var verifyMsg = $('glVerifyMsg');
  var dropzone = $('glDropzone');
  var fileInput = $('glFileInput');
  var progressBox = $('glProgress');
  var progressLabel = $('glProgressLabel');
  var progressPct = $('glProgressPct');
  var progressBar = $('glProgressBar');
  var messageEl = $('glMessage');
  var repoList = $('glFileList');
  var repoCount = $('glCount');
  var repoSearch = $('glSearch');
  var repoEmpty = $('glEmpty');
  var repoEmptyText = S.repoLoading;
  var newVisSelect = $('glNewVis');
  var adminHint = $('glAdminHint');
  var UNLOCK_KEY = 'hajimi-github-admin-unlocked';
  var adminUnlocked = false;
  try { adminUnlocked = sessionStorage.getItem(UNLOCK_KEY) === '1' && !!readStoredToken(); } catch (e) {}
  var visUpdating = false;
  var deleting = false;
  fillVisSelect(newVisSelect, 'public');

  tokenInput.placeholder = S.tokenPlaceholder;
  tokenLink.href = TOKEN_URL;
  dropzone.setAttribute('aria-label', S.dropTitle);
  repoSearch.placeholder = S.repoSearch;
  repoSearch.setAttribute('aria-label', S.repoSearch);
  repoList.setAttribute('aria-label', S.repoTitle);

  var repoBooks = [];
  var loadingState = 'loading';   // loading | ok | error
  var uploading = false;

  function showUploadMessage(text, type) {
    messageEl.textContent = text || '';
    messageEl.className = 'ws-msg' + (type ? ' ws-msg-' + type : '');
  }
  function showVerifyMessage(text, type) {
    verifyMsg.textContent = text || '';
    verifyMsg.className = 'ws-msg' + (type ? ' ws-msg-' + type : '');
  }
  function setProgress(pct, label) {
    var p = Math.max(0, Math.min(100, Math.round(pct)));
    progressBar.style.width = p + '%';
    progressPct.textContent = p + '%';
    if (label) progressLabel.textContent = label;
  }
  function showProgress(show) {
    progressBox.hidden = !show;
    if (!show) { progressBar.style.width = '0%'; progressPct.textContent = '0%'; }
  }
  function setAdminUnlocked(flag) {
    adminUnlocked = !!flag;
    try {
      if (flag) sessionStorage.setItem(UNLOCK_KEY, '1');
      else sessionStorage.removeItem(UNLOCK_KEY);
    } catch (e) {}
    renderRepoBooks();
  }

  /* ---------------- token storage (sessionStorage only) ---------------- */
  function readStoredToken() {
    try { return sessionStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; }
  }
  function storeToken(token) {
    try {
      if (token) sessionStorage.setItem(TOKEN_KEY, token);
      else sessionStorage.removeItem(TOKEN_KEY);
    } catch (e) { /* private mode: keep in memory only */ }
  }
  tokenInput.value = readStoredToken();
  tokenInput.addEventListener('input', function () {
    storeToken(tokenInput.value.trim());
    showVerifyMessage('', '');
    if (adminUnlocked) setAdminUnlocked(false);
  });
  clearBtn.addEventListener('click', function () {
    tokenInput.value = '';
    storeToken('');
    showVerifyMessage(S.tokenCleared, '');
    if (adminUnlocked) setAdminUnlocked(false);
  });
  verifyBtn.addEventListener('click', function () {
    var token = tokenInput.value.trim();
    if (!token) { showVerifyMessage(S.tokenMissing, 'error'); return; }
    showVerifyMessage(S.verifyChecking, '');
    apiFetch('GET', '/user', token).then(function (user) {
      /* GET /repos/{owner}/{repo} only describes the signed-in USER's role, not a
         fine-grained token's own grant. Instead create a tiny dangling blob, which
         requires the Contents: write grant and leaves no visible change. */
      return apiFetch('POST', '/repos/' + OWNER + '/' + REPO + '/git/blobs', token, {
        content: 'hajimi upload permission check',
        encoding: 'utf-8'
      }).then(function (blob) {
        if (!blob || !blob.sha) { showVerifyMessage(S.verifyNoPush, 'error'); return; }
        showVerifyMessage(S.verifyOk(user && user.login ? user.login : 'GitHub'), 'success');
        setAdminUnlocked(true);
      });
    }).catch(function (err) { showVerifyMessage(errorText(err), 'error'); });
  });

  /* ---------------- repository library rendering ---------------- */
  function renderRepoBooks() {
    while (repoList.firstChild) repoList.removeChild(repoList.firstChild);
    var term = repoSearch.value ? repoSearch.value.trim().toLowerCase() : '';
    var isAdmin = adminUnlocked;
    var total = repoBooks.length;
    var publicCount = repoBooks.filter(function (b) { return normalizeVisibility(b.visibility) === 'public'; }).length;
    var visible = repoBooks.filter(function (b) {
      if (!isAdmin && normalizeVisibility(b.visibility) !== 'public') return false;
      if (!term) return true;
      return String(b.title || titleFromName(b.name)).toLowerCase().indexOf(term) !== -1 ||
        String(b.name).toLowerCase().indexOf(term) !== -1;
    }).slice().sort(function (a, b) {
      var ta = Date.parse(a.uploadedAt || '') || 0, tb = Date.parse(b.uploadedAt || '') || 0;
      return tb - ta;
    });

    if (adminHint) adminHint.hidden = !isAdmin;
    if (newVisSelect) newVisSelect.disabled = uploading || visUpdating || deleting;

    visible.forEach(function (book) {
      var li = document.createElement('li');
      var vis = normalizeVisibility(book.visibility);
      li.className = 'ws-file' + (isAdmin && vis !== 'public' ? ' gl-vis-' + vis : '');

      var badge = document.createElement('span');
      badge.className = 'ws-file-badge';
      badge.textContent = (extOf(book.name) || 'BOOK').slice(0, 4).toUpperCase();
      badge.setAttribute('aria-hidden', 'true');

      var info = document.createElement('div');
      info.className = 'ws-file-info';
      var name = document.createElement('strong');
      name.textContent = book.title || titleFromName(book.name);
      name.title = book.name;
      var meta = document.createElement('small');
      var date = fmtDate(book.uploadedAt);
      meta.textContent = book.name + ' · ' + fmtSize(book.size) + (date ? ' · ' + date : '');
      info.appendChild(name);
      info.appendChild(meta);

      var actions = document.createElement('div');
      actions.className = 'ws-file-actions';
      var dl = document.createElement('a');
      dl.className = 'ws-mini';
      dl.textContent = S.download;
      dl.href = ROOT + DIR + '/' + encodeURIComponent(book.name);
      dl.download = book.name;
      dl.rel = 'noopener';
      dl.setAttribute('aria-label', S.download + ': ' + book.name);
      var rd = document.createElement('button');
      rd.type = 'button';
      rd.className = 'ws-mini ws-mini-read';
      rd.textContent = S.read;
      rd.setAttribute('aria-label', S.read + ': ' + book.name);
      rd.addEventListener('click', function () {
        if (window.HajimiReader) {
          window.HajimiReader.openUrl({ name: book.name, title: book.title || titleFromName(book.name), url: ROOT + DIR + '/' + encodeURIComponent(book.name) });
        }
      });
      actions.appendChild(rd);
      actions.appendChild(dl);

      if (isAdmin) {
        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'ws-mini ws-mini-danger';
        delBtn.textContent = V.deleteAction;
        delBtn.disabled = uploading || visUpdating || deleting;
        delBtn.setAttribute('aria-label', V.deleteAction + ': ' + book.name);
        delBtn.addEventListener('click', function () { deleteBook(book); });
        actions.appendChild(delBtn);
      }

      var visSel = null;
      if (isAdmin) {
        visSel = document.createElement('select');
        visSel.className = 'gl-vis-select gl-row-select';
        fillVisSelect(visSel, vis);
        visSel.setAttribute('aria-label', V.visName + ': ' + (book.title || book.name));
        visSel.disabled = uploading || visUpdating || deleting;
        visSel.addEventListener('change', function () { changeVisibility(book, visSel.value); });
      }

      li.appendChild(badge);
      li.appendChild(info);
      if (visSel) li.appendChild(visSel);
      li.appendChild(actions);
      repoList.appendChild(li);
    });

    if (loadingState === 'loading') repoCount.textContent = '…';
    else if (loadingState === 'error') repoCount.textContent = '!';
    else repoCount.textContent = S.repoCount(isAdmin ? total : publicCount);

    repoList.hidden = visible.length === 0;
    repoEmpty.hidden = visible.length > 0;
    if (visible.length === 0) {
      repoEmpty.textContent = loadingState === 'loading' ? S.repoLoading
        : loadingState === 'error' ? S.repoLoadError
        : (total === 0 ? S.repoEmpty : (!isAdmin && publicCount === 0 ? V.repoEmptyHidden : S.repoNoMatch));
    }
  }

  repoSearch.addEventListener('input', renderRepoBooks);

  loadingState = 'loading';
  renderRepoBooks();
  loadPublicManifest().then(function (manifest) {
    repoBooks = manifest.books || [];
    loadingState = 'ok';
    renderRepoBooks();
  }).catch(function () {
    loadingState = 'error';
    renderRepoBooks();
  });

  /* ---------------- admin upload: value validation & commit ---------------- */
  function withRetry(fn, maxAttempts) {
    var attempt = 0;
    function run() {
      attempt++;
      return fn(attempt).catch(function (err) {
        if (err && err.conflict && attempt < maxAttempts) {
          showUploadMessage(S.conflictRetry, 'warn');
          return delay(600 + Math.random() * 900).then(run);
        }
        throw err;
      });
    }
    return run();
  }

  function commitBatch(token, accepted, confirmedRef, uploadVis) {
    var state = { baseTree: '', parent: '', manifest: null };

    function stepRef() {
      return apiFetch('GET', '/repos/' + OWNER + '/' + REPO + '/git/ref/heads/' + encodeURIComponent(BRANCH), token).then(function (ref) {
        state.parent = ref.object.sha;
        return apiFetch('GET', '/repos/' + OWNER + '/' + REPO + '/git/commits/' + state.parent, token);
      }).then(function (commit) {
        state.baseTree = commit.tree.sha;
        setProgress(4, S.progressPrepare);
        return loadManifestWithToken(token);
      }).then(function (manifest) {
        state.manifest = manifest;
        var existing = manifest.books.map(function (b) { return b.name; });
        var overwrite = accepted.map(function (a) { return a.name; }).filter(function (n) { return existing.indexOf(n) !== -1; });
        if (overwrite.length && !confirmedRef.checked) {
          if (!window.confirm(S.overwriteConfirm(overwrite))) {
            var cancel = new Error('cancelled');
            cancel.aborted = true;
            throw cancel;
          }
          confirmedRef.checked = true;
        }
        return uploadBlobs(token, accepted, manifest);
      }).then(function (pkg) {
        return writeCommit(token, state, accepted, pkg, uploadVis);
      });
    }

    function uploadBlobs(token, accepted, manifest) {
      var blobs = [];
      var chain = Promise.resolve();
      accepted.forEach(function (a, idx) {
        chain = chain.then(function () {
          setProgress(6 + (idx / accepted.length) * 80, S.progressBlob(idx + 1, accepted.length, a.name));
          return readFileBase64(a.file).then(function (b64) {
            return uploadBlob(token, b64, function (frac) {
              var pct = 6 + ((idx + frac) / accepted.length) * 80;
              setProgress(pct, S.progressBlob(idx + 1, accepted.length, a.name));
            }).then(function (sha) {
              blobs.push({ file: a, sha: sha });
            });
          });
        });
      });
      return chain.then(function () { return { blobs: blobs, manifest: manifest }; });
    }

    function writeCommit(token, state, accepted, pkg, uploadVis) {
      var uploaded = pkg.blobs || [];
      var manifest = pkg.manifest || { books: [] };
      var names = accepted.map(function (a) { return a.name; });
      var merged = manifest.books.filter(function (b) {
        return accepted.every(function (a) { return a.name !== b.name; });
      });
      accepted.forEach(function (a) {
        var prev = manifest.books.filter(function (b) { return b.name === a.name; })[0];
        merged.unshift({
          name: a.name,
          title: titleFromName(a.name),
          path: DIR + '/' + a.name,
          size: a.size,
          type: a.type || '',
          uploadedAt: new Date().toISOString(),
          visibility: prev ? normalizeVisibility(prev.visibility) : normalizeVisibility(uploadVis)
        });
      });
      var next = { version: 1, updated: new Date().toISOString(), books: merged };
      setProgress(88, S.progressCommit);
      return uploadBlob(token, utf8ToBase64(JSON.stringify(next, null, 2))).then(function (manifestSha) {
        var entries = uploaded.map(function (b) {
          return { path: DIR + '/' + b.file.name, mode: '100644', type: 'blob', sha: b.sha };
        });
        entries.push({ path: MANIFEST_PATH, mode: '100644', type: 'blob', sha: manifestSha });
        return apiFetch('POST', '/repos/' + OWNER + '/' + REPO + '/git/trees', token, {
          base_tree: state.baseTree,
          tree: entries
        });
      }).then(function (tree) {
        setProgress(94, S.progressCommit);
        var message = 'Library: upload via website (' + new Date().toISOString() + '): ' +
          names.slice(0, 12).join(', ') + (names.length > 12 ? ', …' : '');
        return apiFetch('POST', '/repos/' + OWNER + '/' + REPO + '/git/commits', token, {
          message: message,
          tree: tree.sha,
          parents: [state.parent]
        });
      }).then(function (commit) {
        return apiFetch('PATCH', '/repos/' + OWNER + '/' + REPO + '/git/refs/heads/' + encodeURIComponent(BRANCH), token, {
          sha: commit.sha,
          force: false
        }).then(function () {
          return { sha: commit.sha, manifest: next };
        }).catch(function (err) {
          if (err && (err.status === 422 || err.status === 409)) err.conflict = true;
          throw err;
        });
      });
    }

    return stepRef();
  }

  function setVisibilityCommit(token, name, vis) {
    return withRetry(function () {
      var state = {};
      return apiFetch('GET', '/repos/' + OWNER + '/' + REPO + '/git/ref/heads/' + encodeURIComponent(BRANCH), token).then(function (ref) {
        state.parent = ref.object.sha;
        return apiFetch('GET', '/repos/' + OWNER + '/' + REPO + '/git/commits/' + state.parent, token);
      }).then(function (commit) {
        state.baseTree = commit.tree.sha;
        return loadManifestWithToken(token);
      }).then(function (manifest) {
        var entry = manifest.books.filter(function (b) { return b.name === name; })[0];
        if (!entry) throw new Error(V.visibilityMissing);
        entry.visibility = normalizeVisibility(vis);
        var next = { version: 1, updated: new Date().toISOString(), books: manifest.books };
        return uploadBlob(token, utf8ToBase64(JSON.stringify(next, null, 2))).then(function (sha) {
          return apiFetch('POST', '/repos/' + OWNER + '/' + REPO + '/git/trees', token, {
            base_tree: state.baseTree,
            tree: [{ path: MANIFEST_PATH, mode: '100644', type: 'blob', sha: sha }]
          });
        }).then(function (tree) {
          return apiFetch('POST', '/repos/' + OWNER + '/' + REPO + '/git/commits', token, {
            message: 'Library: set visibility of "' + name + '" to ' + normalizeVisibility(vis) + ' (' + new Date().toISOString() + ')',
            tree: tree.sha,
            parents: [state.parent]
          });
        }).then(function (commit) {
          return apiFetch('PATCH', '/repos/' + OWNER + '/' + REPO + '/git/refs/heads/' + encodeURIComponent(BRANCH), token, {
            sha: commit.sha,
            force: false
          }).then(function () { return next; }).catch(function (err) {
            if (err && (err.status === 422 || err.status === 409)) err.conflict = true;
            throw err;
          });
        });
      });
    }, 3);
  }

  function changeVisibility(book, newVis) {
    if (visUpdating || uploading || deleting) return;
    var token = tokenInput.value.trim();
    newVis = normalizeVisibility(newVis);
    if (!token) { showUploadMessage(S.tokenMissing, 'error'); renderRepoBooks(); return; }
    if (newVis === normalizeVisibility(book.visibility)) return;
    visUpdating = true;
    showUploadMessage(V.visChanging, '');
    renderRepoBooks();
    setVisibilityCommit(token, book.name, newVis).then(function (next) {
      repoBooks = (next.books || []).map(function (b) {
        return { name: b.name, title: b.title, path: b.path, size: b.size, type: b.type, uploadedAt: b.uploadedAt, visibility: normalizeVisibility(b.visibility) };
      });
      loadingState = 'ok';
      visUpdating = false;
      setAdminUnlocked(true);
      showUploadMessage(V.visibilityChanged(book.name, visLabel(newVis)), 'success');
    }).catch(function (err) {
      visUpdating = false;
      renderRepoBooks();
      showUploadMessage(V.visibilityFailed(errorText(err)), 'error');
    });
  }

  function deleteCommit(token, name) {
    return withRetry(function () {
      var state = {};
      return apiFetch('GET', '/repos/' + OWNER + '/' + REPO + '/git/ref/heads/' + encodeURIComponent(BRANCH), token).then(function (ref) {
        state.parent = ref.object.sha;
        return apiFetch('GET', '/repos/' + OWNER + '/' + REPO + '/git/commits/' + state.parent, token);
      }).then(function (commit) {
        state.baseTree = commit.tree.sha;
        return loadManifestWithToken(token);
      }).then(function (manifest) {
        var entry = manifest.books.filter(function (b) { return b.name === name; })[0];
        if (!entry) throw new Error(V.deleteMissing);
        var nextBooks = manifest.books.filter(function (b) { return b.name !== name; }).map(function (b) {
          return { name: b.name, title: b.title, path: b.path, size: b.size, type: b.type, uploadedAt: b.uploadedAt, visibility: normalizeVisibility(b.visibility) };
        });
        var next = { version: 1, updated: new Date().toISOString(), books: nextBooks };
        return uploadBlob(token, utf8ToBase64(JSON.stringify(next, null, 2))).then(function (sha) {
          return apiFetch('POST', '/repos/' + OWNER + '/' + REPO + '/git/trees', token, {
            base_tree: state.baseTree,
            tree: [
              { path: entry.path || (DIR + '/' + name), mode: '100644', type: 'blob', sha: null },
              { path: MANIFEST_PATH, mode: '100644', type: 'blob', sha: sha }
            ]
          });
        }).then(function (tree) {
          return apiFetch('POST', '/repos/' + OWNER + '/' + REPO + '/git/commits', token, {
            message: 'Library: delete "' + name + '" from GitHub (' + new Date().toISOString() + ')',
            tree: tree.sha,
            parents: [state.parent]
          });
        }).then(function (commit) {
          return apiFetch('PATCH', '/repos/' + OWNER + '/' + REPO + '/git/refs/heads/' + encodeURIComponent(BRANCH), token, {
            sha: commit.sha,
            force: false
          }).then(function () { return next; }).catch(function (err) {
            if (err && (err.status === 422 || err.status === 409)) err.conflict = true;
            throw err;
          });
        });
      });
    }, 3);
  }

  function deleteBook(book) {
    if (deleting || visUpdating || uploading) return;
    var token = tokenInput.value.trim();
    if (!token) { showUploadMessage(S.tokenMissing, 'error'); return; }
    var display = book.title || titleFromName(book.name);
    if (!window.confirm(V.confirmDelete(display))) return;
    deleting = true;
    showUploadMessage(V.deleting, '');
    renderRepoBooks();
    deleteCommit(token, book.name).then(function (next) {
      repoBooks = (next.books || []).map(function (b) {
        return { name: b.name, title: b.title, path: b.path, size: b.size, type: b.type, uploadedAt: b.uploadedAt, visibility: normalizeVisibility(b.visibility) };
      });
      loadingState = 'ok';
      deleting = false;
      renderRepoBooks();
      showUploadMessage(V.deleted(display), 'success');
    }).catch(function (err) {
      deleting = false;
      renderRepoBooks();
      showUploadMessage(V.deleteFailed(errorText(err)), 'error');
    });
  }

  function setBusy(busy) {
    uploading = busy;
    dropzone.classList.toggle('ws-disabled', busy);
    dropzone.setAttribute('aria-disabled', busy ? 'true' : 'false');
    verifyBtn.disabled = busy;
    clearBtn.disabled = busy;
    tokenInput.disabled = busy;
    renderRepoBooks();
  }

  function startUpload(list) {
    if (uploading || deleting) return;
    var token = tokenInput.value.trim();
    var incoming = Array.prototype.slice.call(list || []);
    if (!token) { showUploadMessage(S.tokenMissing, 'error'); return; }
    if (!incoming.length) { showUploadMessage(S.noFiles, ''); return; }

    var byName = {};
    var problems = [];
    incoming.forEach(function (file) {
      var display = file.name || 'book';
      var ext = extOf(display);
      if (ALLOWED.indexOf(ext) === -1) { problems.push(S.unsupported(display)); return; }
      if (file.size > MAX_FILE) { problems.push(S.tooLarge(display)); return; }
      var name = cleanName(display);
      if (!name || extOf(name) !== ext) { problems.push(S.invalidName(display)); return; }
      byName[name] = {
        file: file,
        name: name,
        title: titleFromName(name),
        size: file.size,
        type: file.type || 'application/octet-stream'
      };
    });
    var accepted = Object.keys(byName).map(function (k) { return byName[k]; });
    if (!accepted.length) { showUploadMessage(problems.join(' '), 'error'); return; }
    var uploadVis = normalizeVisibility(newVisSelect.value);

    setBusy(true);
    showUploadMessage('', '');
    showProgress(true);
    setProgress(2, S.progressPrepare);
    var confirmedRef = { checked: false };

    withRetry(function () {
      return commitBatch(token, accepted, confirmedRef, uploadVis);
    }, 3).then(function (result) {
      repoBooks = (result.manifest.books || []).map(function (b) {
        return { name: b.name, title: b.title, path: b.path, size: b.size, type: b.type, uploadedAt: b.uploadedAt, visibility: normalizeVisibility(b.visibility) };
      });
      loadingState = 'ok';
      setAdminUnlocked(true);
      if (repoSearch.value) repoSearch.value = '';
      renderRepoBooks();
      setProgress(100, S.progressDone);
      var msg = S.uploaded(accepted.length);
      if (problems.length) msg += ' ' + problems.join(' ');
      showUploadMessage(msg, problems.length ? 'warn' : 'success');
    }).catch(function (err) {
      if (err && err.aborted) { showUploadMessage(S.aborted, ''); showProgress(false); }
      else showUploadMessage(S.failed(errorText(err)), 'error');
    }).then(function () {
      setBusy(false);
    });
  }

  /* ---------------- uploader controls ---------------- */
  dropzone.addEventListener('click', function () { if (!uploading && !deleting && fileInput) fileInput.click(); });
  dropzone.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!uploading && !deleting && fileInput) fileInput.click(); }
  });
  fileInput.addEventListener('change', function () {
    var files = Array.prototype.slice.call(fileInput.files || []);
    fileInput.value = '';
    startUpload(files);
  });
  ['dragenter', 'dragover'].forEach(function (evt) {
    dropzone.addEventListener(evt, function (e) { e.preventDefault(); e.stopPropagation(); if (!uploading && !deleting) dropzone.classList.add('dragover'); });
  });
  ['dragleave', 'dragend', 'drag'].forEach(function (evt) {
    dropzone.addEventListener(evt, function (e) { e.preventDefault(); e.stopPropagation(); dropzone.classList.remove('dragover'); });
  });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault(); e.stopPropagation(); dropzone.classList.remove('dragover');
    if (uploading || deleting) return;
    if (e.dataTransfer && e.dataTransfer.files) startUpload(e.dataTransfer.files);
  });
  window.addEventListener('dragover', function (e) { e.preventDefault(); });
  window.addEventListener('drop', function (e) { e.preventDefault(); });
})();
