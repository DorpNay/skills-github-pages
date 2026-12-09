(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const provider = new window.AlandiBrowserLocalProvider.BrowserLocalProvider();
  const codingStore = window.AlandiCodingWorkspaceStore;
  let savedDirectoryHandle = null;
  let codingHandlePersistenceWarning = '';
  let availableFiles = [];
  let editors = [];
  const aceEditorInstances = new Map();
  const aceBasePath = new URL('../assets/vendor/ace/', location.href).href;
  if (window.ace?.config?.set) {
    window.ace.config.set('basePath', aceBasePath);
    window.ace.config.set('modePath', aceBasePath);
    window.ace.config.set('themePath', aceBasePath);
    window.ace.config.set('workerPath', aceBasePath);
    window.ace.config.set('loadWorkerFromBlob', false);
  }
  let pendingFileOperations = [];
  let renameTargetPath = '';
  let prepared = null;
  const requestedCodingProjectId=new URLSearchParams(location.search).get('projectId')||'';
  const codingProjectId=/^[a-zA-Z0-9._:-]{1,128}$/.test(requestedCodingProjectId)?requestedCodingProjectId:'';
  let codingProject=null,codingProjectError='';
  if(requestedCodingProjectId&&!codingProjectId)codingProjectError='Invalid Coding Project reference.';
  if(codingProjectId){try{if(codingProjectId.length>128)throw new Error('Invalid Coding Project reference.');const raw=localStorage.getItem('ai_projects_v1'),projects=raw?JSON.parse(raw):[];codingProject=Array.isArray(projects)?projects.find(item=>item&&item.id===codingProjectId&&item.kind==='coding')||null:null;if(!codingProject)throw new Error('Coding Project was not found in this browser profile. Open it again from aLandi.');}catch(error){codingProject=null;codingProjectError=error.message||'Coding Project data could not be read.';}}

  function tr(ru,en){return (localStorage.getItem('ai_ui_language_v1')||document.documentElement.lang||'ru').toLowerCase().startsWith('en')?en:ru;}
  function editorModeForPath(path) {
    const extension = String(path || '').split('.').pop().toLowerCase();
    const modes = {
      js:'javascript',jsx:'javascript',mjs:'javascript',cjs:'javascript',
      ts:'typescript',tsx:'typescript',py:'python',json:'json',
      html:'html',htm:'html',css:'css',md:'markdown',markdown:'markdown',
      yaml:'yaml',yml:'yaml',sh:'sh',bash:'sh',sql:'sql',go:'golang',
      rs:'rust',xml:'xml',svg:'xml',toml:'toml'
    };
    return modes[extension] || 'text';
  }
  function localizeWorkspace(){
    const english=(localStorage.getItem('ai_ui_language_v1')||document.documentElement.lang||'ru').toLowerCase().startsWith('en');
    document.documentElement.lang=english?'en':'ru';
    document.querySelectorAll('[data-copy-ru][data-copy-en]').forEach(node=>{node.textContent=english?node.dataset.copyEn:node.dataset.copyRu;});
    const back=document.querySelector('header a');if(back)back.setAttribute('aria-label',english?'Back to aLandi':'Вернуться в aLandi');
  }
  function status(message, kind) {
    const el = $('workspaceStatus');
    el.textContent = message;
    el.className = 'status' + (kind ? ' ' + kind : '');
  }
  async function renderWorkspaceActivity(){
    const host=$('workspaceActivityList');if(!host||!codingProjectId||!codingStore)return;
    host.replaceChildren();
    try{
      const events=await codingStore.listEvents(codingProjectId);
      const labels={workspace_opened:tr('Рабочее пространство открыто','Workspace opened'),starter_template_staged:tr('Стартовый шаблон подготовлен','Starter template staged'),project_selected:tr('Проект выбран','Project selected'),root_selected:tr('Папка привязана','Folder linked'),root_reauthorized:tr('Доступ к папке подтверждён','Folder access re-authorized'),files_loaded:tr('Файлы открыты','Files loaded'),diff_prepared:tr('Diff подготовлен','Diff prepared'),files_written:tr('Файлы записаны','Files written'),files_changed:tr('Файлы изменены','Files changed'),files_restored:tr('Файлы восстановлены','Files restored'),workspace_exported:tr('Метаданные экспортированы','Metadata exported'),workspace_history_imported:tr('История перенесена','Workspace history imported'),root_removed:tr('Привязка папки удалена','Folder link removed')};
      for(const event of events.slice(-20).reverse()){
        const item=document.createElement('li'),title=document.createElement('span'),meta=document.createElement('small');
        const detail=event.details||{},label=labels[event.type]||tr('Событие workspace','Workspace event');
        const suffix=typeof detail.rootLabel==='string'&&detail.rootLabel?' · '+detail.rootLabel:Number.isInteger(detail.count)?' · '+detail.count+(Number.isInteger(detail.deleted)&&detail.deleted>0?' · '+tr('удалено ','deleted ')+detail.deleted:''):'';
        title.textContent=label+suffix;meta.textContent=new Date(event.createdAt).toLocaleString();item.append(title,meta);host.append(item);
      }
      if(!events.length){const empty=document.createElement('li');empty.textContent=tr('Пока нет событий.','No activity yet.');host.append(empty);}
    }catch(error){const item=document.createElement('li');item.textContent=tr('История недоступна: ','Activity unavailable: ')+error.message;host.append(item);}
  }
  async function recordWorkspaceEvent(type,details={}){
    if(!codingProjectId||!codingStore)return;
    try{await codingStore.recordEvent(codingProjectId,type,details);await renderWorkspaceActivity();}
    catch(error){status(tr('Не удалось сохранить событие workspace: ','Could not save workspace activity: ')+error.message,'error');}
  }
  function renderCodingProjectContext(){const panel=$('codingProjectContext');if(!panel||!requestedCodingProjectId)return;panel.hidden=false;if(!codingProject){$('codingProjectName').textContent=tr('Проект недоступен','Coding Project unavailable');$('codingProjectInstructions').textContent=codingProjectError;$('chooseFolder').disabled=true;$('chooseFiles').disabled=true;$('exportWorkspaceMetadata').hidden=true;$('importWorkspaceMetadata').hidden=true;status(codingProjectError,'error');return;}$('codingProjectName').textContent=String(codingProject.name||'Coding Project').slice(0,100);$('codingProjectInstructions').textContent=String(codingProject.instructions||'').slice(0,6000);const rootLabel=typeof codingProject.codingWorkspace?.rootLabel==='string'?codingProject.codingWorkspace.rootLabel:'';$('codingProjectFolderBinding').textContent=rootLabel?tr('Последняя выбранная папка: ','Last selected folder: ')+rootLabel+tr('. Это подсказка; проверь содержимое.','. This is a reminder; inspect the contents.') : tr('Папка ещё не выбрана для этого проекта.','No folder selected for this project.');}
  async function saveCodingProjectFolderLabel(rootName,rootHandle){
    if(!codingProjectId||!codingProject)return true;
    const raw=localStorage.getItem('ai_projects_v1'),current=raw?JSON.parse(raw):[];
    if(!Array.isArray(current))throw new Error('Project storage is invalid; folder selection was not bound.');
    const index=current.findIndex(item=>item&&item.id===codingProjectId&&item.kind==='coding');
    if(index<0)throw new Error('Coding Project changed or was removed; folder selection was not bound.');
    const previous=String(current[index].codingWorkspace?.rootLabel||'');
    let previousHandle=null,sameEntry=false;
    try{previousHandle=await codingStore?.getRootHandle(codingProjectId);if(previousHandle&&typeof previousHandle.isSameEntry==='function')sameEntry=await previousHandle.isSameEntry(rootHandle);}catch(_){previousHandle=null;}
    const changedHandle=previousHandle?!sameEntry:Boolean(previous&&previous!==rootName);
    if(changedHandle&&!confirm(tr('Для этого Coding Project уже привязана другая папка. Заменить её на «'+rootName+'»? Содержимое новой папки нужно проверить отдельно.','This Coding Project already has a different folder linked. Replace it with "'+rootName+'"? Review the new folder contents separately.')))return false;
    const updated=current.slice();updated[index]={...current[index],codingWorkspace:{schemaVersion:1,rootLabel:String(rootName).slice(0,128),lastOpenedAt:new Date().toISOString()},updatedAt:new Date().toISOString()};
    localStorage.setItem('ai_projects_v1',JSON.stringify(updated));codingProject=updated[index];renderCodingProjectContext();
    if(codingStore){try{await codingStore.saveRootHandle(codingProjectId,rootHandle);codingHandlePersistenceWarning='';await renderWorkspaceActivity();}catch(error){codingHandlePersistenceWarning=tr('Папка доступна только в этой вкладке; IndexedDB не сохранил дескриптор: ','Folder access is available only in this tab; IndexedDB did not persist the handle: ')+error.message;}}
    return true;
  }
  async function restoreCodingProjectFolder(){
    if(!codingProjectId||!codingProject||!codingStore)return;
    try{
      savedDirectoryHandle=await codingStore.getRootHandle(codingProjectId);if(!savedDirectoryHandle)return;
      const permission=await savedDirectoryHandle.queryPermission({mode:'readwrite'});
      if(permission==='granted'){
        provider.rootHandle=savedDirectoryHandle;await refreshFolder();
        await recordWorkspaceEvent('root_reauthorized',{rootLabel:savedDirectoryHandle.name||''});
        status(tr('Сохранённая папка восстановлена; разрешение браузера проверено.','Saved folder restored; browser permission was re-checked.'),'success');
      }else{
        $('reauthorizeFolder').hidden=false;
        status(tr('Папка найдена в локальном хранилище, но браузер требует повторного разрешения.','The folder handle is stored locally, but the browser requires permission again.'),'');
      }
    }catch(error){$('reauthorizeFolder').hidden=false;status(tr('Не удалось автоматически восстановить папку. Подтверди доступ или выбери её заново. ','Could not restore the folder automatically. Re-authorize access or choose it again. ')+error.message,'');}
  }
  async function initializeWorkspace(){
    localizeWorkspace();populateStarterTemplates();renderCodingCapabilities();renderCodingProjectContext();
    if(codingProjectId&&codingProject&&codingStore){
      try{await codingStore.ensureWorkspace(codingProjectId);await recordWorkspaceEvent('workspace_opened');await restoreCodingProjectFolder();}
      catch(error){status(tr('Локальное хранилище workspace недоступно: ','Local workspace storage is unavailable: ')+error.message,'error');}
      $('exportWorkspaceMetadata').hidden=false;$('importWorkspaceMetadata').hidden=false;
    }
    await renderRecovery();
  }
  function formatBytes(value) {
    if (value < 1024) return value + ' B';
    if (value < 1048576) return (value / 1024).toFixed(1) + ' KB';
    return (value / 1048576).toFixed(1) + ' MB';
  }
  function selectedPaths() {
    return Array.from(document.querySelectorAll('#fileList input[data-path]:checked')).map(el => el.dataset.path);
  }
  function pendingTouchesPath(path) {
    return pendingFileOperations.some(item => item.operation === 'delete'
      ? item.path === path
      : item.from === path || item.to === path);
  }
  function editorIsDirty(path) {
    return editors.some(item => item.path === path && (item.isNew || item.text !== item.original));
  }
  function renderPendingFileOperations() {
    const host = $('pendingFileOperations');
    if (!host) return;
    host.replaceChildren();
    host.hidden = !pendingFileOperations.length;
    for (const [index, operation] of pendingFileOperations.entries()) {
      const row = document.createElement('div');
      row.className = 'pending-file-operation';
      const label = document.createElement('span');
      label.textContent = operation.operation === 'rename'
        ? tr('Переименование: ','Rename: ') + operation.from + ' → ' + operation.to
        : tr('Удаление подготовлено: ','Delete staged: ') + operation.path;
      const undo = document.createElement('button');
      undo.type = 'button';
      undo.className = 'small-action';
      undo.dataset.action = 'undo-file-operation';
      undo.dataset.index = String(index);
      undo.textContent = tr('Отменить','Undo');
      undo.addEventListener('click', () => {
        pendingFileOperations.splice(index, 1);
        prepared = null;
        $('diffPanel').hidden = true;
        renderFiles();
        status(tr('Операция отменена; файлы не изменены.','Operation discarded; files were not changed.'),'success');
      });
      row.append(label, undo);
      host.append(row);
    }
  }
  function renderFileTreeNode(node, host, depth, searchActive) {
    const folders = Array.from(node.folders.entries()).sort((a,b) => a[0].localeCompare(b[0]));
    for (const [folderName, child] of folders) {
      const details = document.createElement('details');
      details.className = 'tree-folder';
      details.open = searchActive || depth === 0;
      const summary = document.createElement('summary');
      summary.textContent = folderName;
      const group = document.createElement('div');
      group.className = 'tree-folder-children';
      renderFileTreeNode(child, group, depth + 1, searchActive);
      details.append(summary, group);
      host.append(details);
    }
    const sortedFiles = node.files.slice().sort((a,b) => a.path.localeCompare(b.path));
    for (const file of sortedFiles) {
      const row = document.createElement('div');
      row.className = 'file-row';
      row.dataset.path = file.path;
      const pending = pendingFileOperations.some(item =>
        item.operation === 'delete' ? item.path === file.path : item.from === file.path);
      if (pending) row.classList.add('is-pending-delete');
      const select = document.createElement('label');
      select.className = 'file-select';
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.dataset.path = file.path;
      check.disabled = pending;
      check.addEventListener('change', updateControls);
      const name = document.createElement('span');
      name.className = 'file-name';
      name.textContent = file.path.split('/').pop();
      name.title = file.path;
      select.append(check, name);
      const size = document.createElement('span');
      size.className = 'file-size';
      size.textContent = formatBytes(file.size);
      const actions = document.createElement('div');
      actions.className = 'file-row-actions';
      const canOperate = Boolean(provider.rootHandle) && !pending && !editorIsDirty(file.path) && !pendingTouchesPath(file.path) && !window.AlandiBrowserLocalProvider.isProtectedWorkspacePath(file.path);
      const rename = document.createElement('button');
      rename.type = 'button';
      rename.className = 'small-action';
      rename.dataset.action = 'rename-file';
      rename.dataset.path = file.path;
      rename.textContent = tr('Переименовать','Rename');
      rename.setAttribute('aria-label',tr('Переименовать '+file.path,'Rename '+file.path));
      rename.disabled = !canOperate;
      rename.addEventListener('click',() => openRenameDialog(file.path));
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'small-action danger';
      remove.dataset.action = 'delete-file';
      remove.dataset.path = file.path;
      remove.textContent = tr('Удалить','Delete');
      remove.setAttribute('aria-label',tr('Удалить '+file.path,'Delete '+file.path));
      remove.disabled = !canOperate;
      remove.addEventListener('click',() => stageDelete(file.path));
      actions.append(rename,remove);
      row.append(select,size,actions);
      host.append(row);
    }
  }
  function renderFiles() {
    const host = $('fileList');
    host.replaceChildren();
    const query = ($('fileSearch')?.value || '').trim().toLowerCase();
    const visibleFiles = availableFiles.filter(file => !query || file.path.toLowerCase().includes(query));
    if (!visibleFiles.length) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = query
        ? tr('Совпадений не найдено.','No files match your search.')
        : tr('В выбранной области нет файлов.','No files in the selected workspace.');
      host.append(empty);
    } else {
      const tree = { folders:new Map(), files:[] };
      for (const file of visibleFiles) {
        const parts = file.path.split('/');
        let node = tree;
        for (const segment of parts.slice(0,-1)) {
          if (!node.folders.has(segment)) node.folders.set(segment,{folders:new Map(),files:[]});
          node = node.folders.get(segment);
        }
        node.files.push(file);
      }
      renderFileTreeNode(tree,host,0,Boolean(query));
    }
    $('refreshFiles').disabled = !provider.rootHandle;
    $('selectAll').disabled = !visibleFiles.length;
    renderPendingFileOperations();
    updateControls();
  }
  function updateControls() {
    const hasSelection = selectedPaths().length > 0;
    const hasDrafts = editors.some(item => item.isNew || item.text !== item.original) || pendingFileOperations.length > 0;
    $('loadSelected').disabled = !hasSelection;
    $('previewChanges').disabled = !hasDrafts || (editors.some(item => item.isNew) && !provider.rootHandle);
    $('addNewFile').disabled = !provider.rootHandle;
    $('starterTemplate').disabled = !provider.rootHandle;
    $('stageStarter').disabled = !provider.rootHandle || !$('starterTemplate').value;
    $('discardChanges').disabled = !hasDrafts;
    $('writeChanges').disabled = !prepared || !$('recoveryConsent').checked;
    document.querySelectorAll('#fileList .file-row').forEach(row => {
      const path = row.dataset.path;
      const disabled = !provider.rootHandle || pendingTouchesPath(path) || editorIsDirty(path);
      row.querySelectorAll('button[data-action="rename-file"],button[data-action="delete-file"]').forEach(button => { button.disabled = disabled; });
    });
  }
  function validateWorkspacePath(value) {
    const normalized = window.AlandiBrowserLocalProvider.normalizePath(value);
    const parts = normalized.split('/');
    if (!normalized || normalized.length > 512 || parts.some(part => !part || part === '.' || part === '..') || window.AlandiBrowserLocalProvider.isProtectedWorkspacePath(normalized))
      throw new Error(tr('Укажи безопасный относительный путь внутри workspace.','Enter a safe workspace-relative path.'));
    return normalized;
  }
  function openRenameDialog(path) {
    if (!provider.rootHandle) { status(tr('Для переименования выбери корневую папку.','Choose the workspace root folder before renaming.'),'error'); return; }
    if (window.AlandiBrowserLocalProvider.isProtectedWorkspacePath(path)) { status(tr('Защищённые системные и секретные файлы недоступны.','Protected system and secret files are not available.'),'error'); return; }
    if (editorIsDirty(path)) { status(tr('Сначала сохрани или отмени черновик этого файла.','Save or discard this file draft before renaming it.'),'error'); return; }
    if (pendingTouchesPath(path)) { status(tr('Для этого файла уже подготовлена операция.','A file operation is already staged for this path.'),'error'); return; }
    renameTargetPath = path;
    $('renameFilePath').value = path;
    $('renameDialog').showModal();
    $('renameFilePath').focus();
    $('renameFilePath').select();
  }
  async function confirmRename() {
    const from = renameTargetPath;
    try {
      if (!from) throw new Error(tr('Файл для переименования не выбран.','No file is selected for renaming.'));
      const to = validateWorkspacePath($('renameFilePath').value);
      if (to === from) throw new Error(tr('Новое имя совпадает с текущим.','The new path is the same as the current path.'));
      if (availableFiles.some(file => file.path === to) || editors.some(item => item.path === to))
        throw new Error(tr('Файл с таким путём уже существует или открыт.','A file at this path already exists or is open.'));
      if (pendingTouchesPath(from) || pendingTouchesPath(to))
        throw new Error(tr('Один из путей уже участвует в подготовленной операции.','One of these paths is already part of a staged operation.'));
      const source = (await provider.readFiles([from]))[0];
      pendingFileOperations.push({operation:'rename',from,to,content:source.text,expectedHash:source.hash});
      editors = editors.filter(item => item.path !== from);
      renameTargetPath = '';
      $('renameDialog').close();
      prepared = null;
      $('diffPanel').hidden = true;
      renderEditors();
      renderFiles();
      status(tr('Переименование подготовлено. Диск не изменён до просмотра diff и подтверждения.','Rename staged. Disk files remain unchanged until you review the diff and approve.'),'success');
    } catch (error) { status(error.message,'error'); }
  }
  function stageDelete(path) {
    try {
      if (!provider.rootHandle) throw new Error(tr('Для удаления выбери корневую папку workspace.','Choose the workspace root folder before deleting files.'));
      if (window.AlandiBrowserLocalProvider.isProtectedWorkspacePath(path)) throw new Error(tr('Защищённые системные и секретные файлы недоступны.','Protected system and secret files are not available.'));
      if (editorIsDirty(path)) throw new Error(tr('Сначала сохрани или отмени черновик этого файла.','Save or discard this file draft before deleting it.'));
      if (pendingTouchesPath(path)) throw new Error(tr('Для этого файла уже подготовлена операция.','A file operation is already staged for this path.'));
      pendingFileOperations.push({operation:'delete',path});
      editors = editors.filter(item => item.path !== path);
      prepared = null;
      $('diffPanel').hidden = true;
      renderEditors();
      renderFiles();
      status(tr('Удаление подготовлено. Файл останется на диске до подтверждения точного diff.','Deletion staged. The file stays on disk until you approve the exact diff.'),'success');
    } catch (error) { status(error.message,'error'); }
  }

  function renderEditors() {
    const host = $('editors');
    for (const instance of aceEditorInstances.values()) {
      try { instance.destroy(); } catch (_) {}
    }
    aceEditorInstances.clear();
    host.replaceChildren();
    if (!editors.length) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = tr('Выберите файлы слева.','Select files on the left.');
      host.append(empty);
    }
    for (const [index, item] of editors.entries()) {
      const card = document.createElement('div');
      card.className = 'editor';
      const label = document.createElement('label');
      label.id = 'workspace-editor-label-' + index;
      label.textContent = item.path;
      const editorHost = document.createElement('div');
      editorHost.className = 'ace-editor-host';
      editorHost.dataset.path = item.path;
      editorHost.setAttribute('aria-labelledby', label.id);
      const textarea = document.createElement('textarea');
      textarea.spellcheck = false;
      textarea.dataset.path = item.path;
      textarea.value = item.text;
      textarea.setAttribute('aria-label', 'Содержимое ' + item.path);
      textarea.addEventListener('input', () => {
        item.text = textarea.value;
        prepared = null;
        $('diffPanel').hidden = true;
        updateControls();
      });
      card.append(label, editorHost, textarea);
      host.append(card);
      if (window.ace && typeof window.ace.edit === 'function') {
        try {
          const mode = editorModeForPath(item.path);
          const instance = window.ace.edit(editorHost);
          instance.setTheme('ace/theme/tomorrow_night');
          instance.session.setMode('ace/mode/' + mode);
          instance.session.setUseWorker(false);
          instance.setOptions({
            fontSize: '13px',
            showPrintMargin: false,
            showGutter: true,
            highlightActiveLine: true,
            highlightSelectedWord: true,
            tabSize: 2,
            useSoftTabs: true,
            wrap: false,
            enableBasicAutocompletion: true,
            enableLiveAutocompletion: false,
            enableSnippets: false
          });
          instance.renderer.setScrollMargin(8, 8, 0, 0);
          instance.setValue(item.text, -1);
          instance.container.dataset.aceMode = mode;
          instance.container.dataset.aceVersion = String(window.ace.version || 'unknown');
          instance.container.setAttribute('aria-label', tr('Редактор кода: ','Code editor: ') + item.path);
          instance.session.on('change', () => {
            item.text = instance.getValue();
            prepared = null;
            $('diffPanel').hidden = true;
            updateControls();
          });
          instance.commands.addCommand({
            name: 'toggleComment',
            bindKey: { win: 'Ctrl-/', mac: 'Command-/' },
            exec: editor => editor.toggleCommentLines()
          });
          aceEditorInstances.set(item.path, instance);
          textarea.hidden = true;
          editorHost.hidden = false;
        } catch (error) {
          try { window.ace.edit(editorHost).destroy(); } catch (_) {}
          editorHost.hidden = true;
          textarea.hidden = false;
          status(tr('Синтаксический редактор недоступен; используется текстовый режим.','Syntax editor unavailable; using the plain-text fallback.') + ' ' + String(error.message || error), 'error');
        }
      } else {
        editorHost.hidden = true;
        textarea.hidden = false;
      }
    }
    updateControls();
  }
  function renderDiff(files, host) {
    host.replaceChildren();
    for (const file of files) {
      const card = document.createElement('section');
      card.className = 'diff-card';
      const title = document.createElement('h3');
      const action = file.action || file.operation;
      title.textContent = (action === 'delete' ? tr('Удаление · ','Delete · ') : action === 'create' ? tr('Создание · ','Create · ') : action === 'remove' ? tr('Удаление созданного файла · ','Remove created file · ') : action === 'restore' ? tr('Восстановление · ','Restore · ') : tr('Изменение · ','Edit · ')) + file.path + (file.conflict ? tr(' — конфликт: файл изменён после снимка',' — conflict: file changed after the snapshot') : '');
      const pre = document.createElement('pre');
      pre.textContent = file.diff;
      card.append(title, pre);
      host.append(card);
    }
  }
  function askApproval(title, description, files, actionLabel) {
    return new Promise(resolve => {
      $('approvalTitle').textContent = title;
      $('approvalDescription').textContent = description;
      renderDiff(files, $('approvalDiffs'));
      $('approveAction').textContent = actionLabel || tr('Подтвердить','Approve');
      const dialog = $('approvalDialog');
      const finish = value => {
        $('approveAction').removeEventListener('click', approve);
        $('rejectAction').removeEventListener('click', reject);
        dialog.removeEventListener('cancel', cancel);
        dialog.close();
        resolve(value);
      };
      const approve = () => finish(true);
      const reject = () => finish(false);
      const cancel = event => { event.preventDefault(); finish(false); };
      $('approveAction').addEventListener('click', approve);
      $('rejectAction').addEventListener('click', reject);
      dialog.addEventListener('cancel', cancel);
      dialog.showModal();
    });
  }
  async function refreshFolder() {
    availableFiles = await provider.listFiles();
    renderFiles();
  }
  async function renderRecovery() {
    const host = $('recoveryList');
    host.replaceChildren();
    let snapshots;
    try { snapshots = await provider.listRecoverySnapshots(codingProjectId || null); }
    catch (error) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = tr('Локальное хранилище восстановления недоступно: ','Local recovery storage is unavailable: ') + error.message;
      host.append(empty);
      return;
    }
    if (!snapshots.length) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = tr('Локальных снимков пока нет.','No local snapshots yet.');
      host.append(empty);
      return;
    }
    snapshots.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    for (const snapshot of snapshots) {
      const row = document.createElement('div');
      row.className = 'recovery-row';
      const meta = document.createElement('div');
      meta.className = 'recovery-meta';
      const date = document.createElement('strong');
      date.textContent = new Date(snapshot.createdAt).toLocaleString();
      const files = document.createElement('small');
      files.textContent = snapshot.files.map(file => (file.operation === 'delete' ? tr('Удаление: ','Delete: ') : file.operation === 'create' ? tr('Создание: ','Create: ') : tr('Изменение: ','Edit: ')) + file.path).join(' · ');
      meta.append(date, files);
      const actions = document.createElement('div');
      actions.className = 'toolbar';
      const restore = document.createElement('button');
      restore.textContent = tr('Восстановить','Restore');
      restore.addEventListener('click', async () => {
        try {
          const result = await provider.restoreBatch(snapshot.id, {
            rootHandle: provider.rootHandle,
            workspaceId: codingProjectId || undefined,
            confirm: preview => askApproval(
              tr('Восстановить исходные версии?','Restore original versions?'),
              preview.conflicts.length
                ? tr('Обнаружены изменения после снимка (' + preview.conflicts.length + '). Подтверждение перезапишет эти файлы исходным содержимым. Проверьте каждый отмеченный конфликт и diff.','Changes were found after the snapshot (' + preview.conflicts.length + '). Approval will overwrite these files with the original contents. Review each conflict and the diff.')
                : tr('Будут восстановлены исходные версии файлов. Проверьте diff перед подтверждением.','Original file versions will be restored. Review the diff before approval.'),
              preview.files,
              tr('Восстановить файлы','Restore files')
            )
          });
          status(tr('Восстановлено файлов: ','Files restored: ') + result.filesRestored + tr('. Удалённые файлы возвращены: ','. Deleted files recreated: ') + (result.recreatedDeletedFiles || 0) + tr('. Конфликтов подтверждено: ','. Confirmed conflicts: ') + result.conflicts, 'success');
          if(codingProjectId&&codingStore)await recordWorkspaceEvent('files_restored',{count:result.filesRestored});
          await refreshFolderIfSelected();
          await renderRecovery();
        } catch (error) { status(error.message, 'error'); }
      });
      actions.append(restore);
      row.append(meta, actions);
      host.append(row);
    }
  }
  async function refreshFolderIfSelected() {
    if (provider.rootHandle) await refreshFolder();
  }

  $('chooseFolder').addEventListener('click', async () => {
    try {
      if(codingProjectId&&!codingProject)throw new Error(codingProjectError);
      const selected=await provider.selectDirectory();
      if(!(await saveCodingProjectFolderLabel(selected.name,provider.rootHandle))){provider.rootHandle=null;provider.fileHandles.clear();availableFiles=[];editors=[];pendingFileOperations=[];renderPendingFileOperations();renderEditors();renderFiles();status(tr('Привязка папки отменена.','Folder binding was cancelled.'));return;}
      await refreshFolder();
      editors = [];
      pendingFileOperations = [];
      renderPendingFileOperations();
      renderEditors();
      renderFiles();
      status(tr('Папка «' + selected.name + '» выбрана. Прочитайте нужные файлы.','Folder "' + selected.name + '" selected. Choose the files you need.'), 'success');if(codingHandlePersistenceWarning)status(codingHandlePersistenceWarning,'error');
    } catch (error) {
      status(error.name === 'AbortError' ? tr('Выбор отменён.','Selection cancelled.') : error.message, error.name === 'AbortError' ? '' : 'error');
    }
  });
  $('chooseFiles').addEventListener('click', async () => {
    try {
      const selected = await provider.selectFiles();
      availableFiles = [];
      for (const item of selected) {
        const handle = provider.fileHandles.get(item.path);
        const file = await handle.getFile();
        availableFiles.push({ path: item.path, size: file.size, type: file.type });
      }
      editors = [];
      pendingFileOperations = [];
      renderPendingFileOperations();
      renderEditors();
      renderFiles();
      status(tr('Выбрано файлов: ','Files selected: ') + selected.length + tr('. Разрешение на запись браузер запросит при подготовке изменений.','. The browser will request write permission when preparing changes.'), 'success');
    } catch (error) {
      status(error.name === 'AbortError' ? tr('Выбор отменён.','Selection cancelled.') : error.message, error.name === 'AbortError' ? '' : 'error');
    }
  });
  $('refreshFiles').addEventListener('click', async () => {
    try { await refreshFolder(); status(tr('Список файлов обновлён.','File list refreshed.'), 'success'); }
    catch (error) { status(error.message, 'error'); }
  });
  $('selectAll').addEventListener('click', () => {
    const boxes = Array.from(document.querySelectorAll('#fileList input[data-path]:not(:disabled)'));
    const shouldCheck = boxes.some(box => !box.checked);
    boxes.forEach(box => { box.checked = shouldCheck; });
    updateControls();
  });
    function renderCodingCapabilities() {
    const root=$('codingCapabilityList');
    const registry=window.AlandiCodingCapabilities;
    if(!root||!registry)return;
    root.replaceChildren();
    const labels={available:tr('Доступно','Available'),deferred:tr('Отложено','Deferred'),unavailable:tr('Не включено','Unavailable')};
    for(const item of registry.list()) {
      const row=document.createElement('div');
      row.className='capability-row';
      row.dataset.capabilityId=item.id;
      const title=document.createElement('span');
      title.textContent=tr(item.label.ru,item.label.en);
      const state=document.createElement('span');
      state.className='capability-status status-'+item.status;
      state.textContent=labels[item.status]||item.status;
      const meta=document.createElement('small');
      meta.textContent=[item.source,item.version,item.license,item.verdict].filter(Boolean).join(' · ');
      const note=document.createElement('small');
      note.textContent=tr(item.note.ru,item.note.en);
      row.append(title,state,meta,note);
      if(item.url) {
        const link=document.createElement('a');
        link.href=item.url;
        link.target='_blank';
        link.rel='noopener noreferrer';
        link.textContent=tr('Источник','Source');
        row.append(link);
      }
      root.append(row);
    }
  }
  function populateStarterTemplates() {
    const select=$('starterTemplate');
    if(!select||!window.AlandiCodingStarters)return;
    select.replaceChildren();
    const placeholder=document.createElement('option');
    placeholder.value='';
    placeholder.textContent=tr('Выбрать шаблон…','Choose a starter…');
    select.append(placeholder);
    for(const template of window.AlandiCodingStarters.list()) {
      const option=document.createElement('option');
      option.value=template.id;
      option.textContent=tr(template.label.ru,template.label.en);
      select.append(option);
    }
  }
  async function stageStarterTemplate() {
    try {
      if(!provider.rootHandle)throw new Error(tr('Сначала выбери корневую папку workspace.','Choose the workspace root folder first.'));
      const templateId=$('starterTemplate').value;
      const template=window.AlandiCodingStarters?.get(templateId);
      if(!template||!Array.isArray(template.files)||!template.files.length||template.files.length>20)
        throw new Error(tr('Выбери доступный стартовый шаблон.','Choose an available starter template.'));
      const existing=new Set([
        ...availableFiles.map(file=>file.path),
        ...editors.map(item=>item.path),
        ...pendingFileOperations.flatMap(item=>item.operation==='rename'?[item.from,item.to]:[item.path])
      ]);
      const files=template.files.map(file=>({path:validateWorkspacePath(file.path),content:String(file.content??'')}));
      for(const file of files) {
        if(existing.has(file.path))throw new Error(tr('Шаблон пересекается с существующим или открытым файлом: ','Starter conflicts with an existing or open file: ')+file.path);
        if(new TextEncoder().encode(file.content).byteLength>2097152)throw new Error(tr('Файл шаблона превышает лимит размера.','A starter file exceeds the size limit.'));
        existing.add(file.path);
      }
      for(const file of files)editors.push({path:file.path,original:'',text:file.content,handle:null,isNew:true});
      $('starterTemplate').value='';
      renderEditors();
      status(tr('Шаблон подготовлен: ','Starter staged: ')+tr(template.label.ru,template.label.en)+tr('. Просмотри diff перед записью.','. Review the diff before writing.'),'success');
      await recordWorkspaceEvent('starter_template_staged',{templateId:template.id,templateVersion:template.version,count:files.length});
    } catch(error) { status(error.message||String(error),'error'); }
  }
$('addNewFile').addEventListener('click',()=>{
    try{
      if(!provider.rootHandle)throw new Error(tr('Сначала выбери корневую папку workspace.','Choose the workspace root folder first.'));
      const path=$('newFilePath').value.trim();
      if(!path)throw new Error(tr('Укажи относительный путь нового файла.','Enter a workspace-relative file path.'));
      const normalized=window.AlandiBrowserLocalProvider.normalizePath(path);
      if(editors.some(item=>item.path===normalized)||availableFiles.some(item=>item.path===normalized))
        throw new Error(tr('Файл с таким путём уже открыт или существует.','A file at this path is already open or exists.'));
      editors.push({path:normalized,original:'',text:'',handle:null,isNew:true});
      $('newFilePath').value='';
      renderEditors();
      status(tr('Новый файл добавлен в черновик: ','New file staged: ')+normalized,'success');
    }catch(error){status(error.message,'error');}
  });
  $('newFilePath').addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();$('addNewFile').click();}});
  $('starterTemplate').addEventListener('change',updateControls);
  $('stageStarter').addEventListener('click',()=>{void stageStarterTemplate();});
  $('fileSearch').addEventListener('input',renderFiles);
  $('confirmRename').addEventListener('click',confirmRename);
  $('cancelRename').addEventListener('click',()=>{renameTargetPath='';$('renameDialog').close();});
  $('renameDialog').addEventListener('cancel',()=>{renameTargetPath='';});
  $('renameFilePath').addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();$('confirmRename').click();}});
  $('loadSelected').addEventListener('click', async () => {
    try {
      const loaded = await provider.readFiles(selectedPaths());
      editors = loaded.map(file => ({
        path: file.path, original: file.text, text: file.text,
        handle: provider.fileHandles.get(file.path)
      }));
      renderEditors();
      status(tr('Открыто файлов: ','Files opened: ') + editors.length + tr('. Изменения пока не записаны.','. No changes have been written.'), 'success');if(codingProjectId&&codingStore)await recordWorkspaceEvent('files_loaded',{count:editors.length});
    } catch (error) { status(error.message, 'error'); }
  });
  $('previewChanges').addEventListener('click', async () => {
    try {
      const staged = pendingFileOperations.flatMap(item => item.operation === 'rename'
        ? [{path:item.to,operation:'create',content:item.content},{path:item.from,operation:'delete',expectedHash:item.expectedHash}]
        : [{path:item.path,operation:'delete'}]);
      const changes = editors.filter(item => item.isNew || item.text !== item.original)
        .map(item => ({ path: item.path, handle: item.handle, operation: item.isNew ? 'create' : 'edit', content: item.text }))
        .concat(staged);
      prepared = await provider.prepareBatch(changes);
      renderDiff(prepared.files, $('diffList'));
      $('diffPanel').hidden = false;
      $('recoveryConsent').checked = false;
      updateControls();
      status(tr('Diff готов. Файлы на диске ещё не изменены.','Diff is ready. Disk files have not been changed.'), 'success');if(codingProjectId&&codingStore)await recordWorkspaceEvent('diff_prepared',{count:prepared.files.length});
      $('diffPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) { status(error.message, 'error'); }
  });
  $('recoveryConsent').addEventListener('change', updateControls);
  $('cancelPreview').addEventListener('click', () => {
    prepared = null;
    $('diffPanel').hidden = true;
    updateControls();
  });
  $('discardChanges').addEventListener('click', () => {
    editors = editors.filter(item => !item.isNew).map(item => Object.assign({}, item, { text: item.original }));
    pendingFileOperations = [];
    prepared = null;
    $('diffPanel').hidden = true;
    renderEditors();
    renderFiles();
    status(tr('Черновые изменения отменены.','Draft changes discarded.'), 'success');
  });
  $('writeChanges').addEventListener('click', async () => {
    if (!prepared || !$('recoveryConsent').checked) return;
    try {
      const result = await provider.commitBatch(prepared.id, {
        createRecoverySnapshot: true,
        workspaceId: codingProjectId || undefined,
        confirm: preview => askApproval(
          tr('Подтвердить изменения файлов?','Approve file changes?'),
          tr('Точный diff показан ниже. До записи или удаления будет сохранена локальная recovery-копия исходного содержимого в этом браузере. Никакая передача в сеть не выполняется.','The exact diff is shown below. A local recovery copy of original contents will be saved before writes or deletions. No network transfer is performed.'),
          preview.files,
          tr('Применить изменения','Apply changes')
        )
      });
      editors = editors.map(item => Object.assign({}, item, { original: item.text, isNew: false, handle: provider.fileHandles.get(item.path) || item.handle }));
      pendingFileOperations = [];
      prepared = null;
      $('diffPanel').hidden = true;
      renderEditors();
      status(tr('Изменено файлов: ','Files changed: ') + result.filesWritten + tr('. Создано: ','. Created: ') + result.createdFiles.length + tr('. Удалено: ','. Deleted: ') + (result.deletedFiles || []).length + tr('. Recovery-снимок сохранён локально.','. Recovery snapshot saved locally.'), 'success');if(provider.rootHandle)await refreshFolder();if(codingProjectId&&codingStore)await recordWorkspaceEvent('files_changed',{count:result.filesWritten,deleted:(result.deletedFiles || []).length});
      await renderRecovery();
    } catch (error) {
      status(error.message, 'error');
      if (error.recoverySnapshotId) await renderRecovery();
    }
  });

  $('reauthorizeFolder').addEventListener('click',async()=>{
    try{if(!savedDirectoryHandle)savedDirectoryHandle=await codingStore?.getRootHandle(codingProjectId);if(!savedDirectoryHandle)throw new Error(tr('Сохранённая папка не найдена. Выбери её заново.','Saved folder handle not found. Choose it again.'));await provider.ensurePermission(savedDirectoryHandle,'readwrite',true);provider.rootHandle=savedDirectoryHandle;await refreshFolder();$('reauthorizeFolder').hidden=true;status(tr('Доступ к папке восстановлен.','Folder access restored.'),'success');await recordWorkspaceEvent('root_reauthorized',{rootLabel:savedDirectoryHandle.name||''});}catch(error){status(error.message,'error');}
  });
  $('importWorkspaceMetadata').addEventListener('click',()=>{if(codingProjectId)$('importWorkspaceMetadataFile').click();});
  $('importWorkspaceMetadataFile').addEventListener('change',async event=>{
    const file=event.target.files?.[0];event.target.value='';if(!file)return;
    if(file.size>1024*1024){status(tr('Файл метаданных превышает 1 МиБ.','Workspace metadata file exceeds 1 MiB.'),'error');return;}
    try{
      let bundle;try{bundle=JSON.parse(await file.text());}catch(_){throw new Error(tr('Некорректный JSON workspace.','Invalid workspace JSON.'));}
      if(!confirm(tr('Добавить историю действий из другого Coding Project? Текущая папка и файлы не изменятся.','Import activity from another Coding Project? The current folder and files will not change.')))return;
      const result=await codingStore.importMetadata(codingProjectId,bundle);
      await renderWorkspaceActivity();
      status(tr('Перенесено событий: ','Imported events: ')+result.importedEvents+tr('. Локальная папка не изменялась.','. Local folder was not changed.'),'success');
    }catch(error){status(error.message||String(error),'error');}
  });
  $('exportWorkspaceMetadata').addEventListener('click',async()=>{
    try{const data=await codingStore.exportMetadata(codingProjectId);const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),anchor=document.createElement('a');anchor.href=url;anchor.download='alandi-coding-workspace-'+codingProjectId+'.json';document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status(tr('Метаданные workspace экспортированы. Дескриптор папки и содержимое файлов не включены.','Workspace metadata exported. The folder handle and file contents are not included.'),'success');await renderWorkspaceActivity();}catch(error){status(error.message,'error');}
  });
  if (!provider.capabilities.openDirectory) $('chooseFolder').disabled = true;
  if (!provider.capabilities.openFiles) $('chooseFiles').disabled = true;
  if (!provider.capabilities.openDirectory && !provider.capabilities.openFiles) {
    status(tr('Этот браузер не поддерживает File System Access API. Прямое редактирование локальных файлов здесь недоступно.','This browser does not support the File System Access API. Direct local file editing is unavailable.'), 'error');
  }
  void initializeWorkspace();
})();
