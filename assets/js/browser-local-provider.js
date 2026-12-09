/* aLandi Browser Local Workspace Provider.
 * User-granted browser filesystem access only. No arbitrary paths, network transfer,
 * background watchers, or implicit writes. Load as a classic script.
 */
(() => {
  'use strict';

  const LIMITS = Object.freeze({ maxFiles: 40, maxFileBytes: 2097152, maxBatchBytes: 8388608, maxDiffCells: 400000, maxEntries: 2000, maxDepth: 16 });
  const DB_NAME = 'alandi-browser-local-recovery-v1';
  const STORE = 'snapshots';

  function assert(ok, message) { if (!ok) throw new Error(message); }
  function normalizePath(value) {
    const path = String(value || '').replace(/\\/g, '/');
    const parts = path.split('/');
    assert(path && !path.startsWith('/') && parts.every(part => part && part !== '.' && part !== '..'),
      'Invalid workspace-relative path.');
    return parts.join('/');
  }
  function isProtectedWorkspacePath(value) {
    const path = normalizePath(value);
    const segments = path.split('/').map(segment => segment.toLowerCase());
    const base = segments[segments.length - 1];
    const protectedDirectories = new Set([
      '.git', '.hg', '.svn', 'node_modules', '.venv', 'venv', '__pycache__',
      '.ssh', '.aws', '.azure', '.kube', '.gnupg', '.docker'
    ]);
    const protectedFiles = new Set([
      '.npmrc', '.pypirc', '.netrc', 'id_rsa', 'id_ed25519', 'id_ecdsa',
      'credentials', 'credentials.json', 'service-account.json', 'service-account-key.json'
    ]);
    return segments.some(segment => protectedDirectories.has(segment))
      || segments.some((segment, index) => segment === '.config' && segments[index + 1] === 'gcloud')
      || base === '.env' || (base.startsWith('.env.') && !base.endsWith('.example'))
      || protectedFiles.has(base) || /\.(pem|key|p12|pfx)$/i.test(base);
  }
  async function hashText(value) {
    const bytes = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest), x => x.toString(16).padStart(2, '0')).join('');
  }
  function decodeText(bytes) {
    assert(!bytes.includes(0), 'Binary files are not supported by Browser Local v1.');
    try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
    catch { throw new Error('File is not valid UTF-8 text.'); }
  }
  function diffText(before, after, oldName, newName, maxCells) {
    const a = before.split('\n'), b = after.split('\n'), n = a.length, m = b.length;
    const header = ['--- ' + oldName, '+++ ' + newName];
    if (n * m > maxCells) {
      return header.concat(['@@ full replacement (' + n + ' lines -> ' + m + ' lines) @@'],
        a.map(x => '-' + x), b.map(x => '+' + x)).join('\n');
    }
    const lcs = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
    const lines = [];
    let i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && a[i] === b[j]) { lines.push(' ' + a[i]); i++; j++; }
      else if (j < m && (i === n || lcs[i][j + 1] >= lcs[i + 1][j])) { lines.push('+' + b[j]); j++; }
      else { lines.push('-' + a[i]); i++; }
    }
    return header.concat(['@@ -1,' + n + ' +1,' + m + ' @@'], lines).join('\n');
  }
  function openDb() {
    return new Promise((resolve, reject) => {
      assert(globalThis.indexedDB, 'IndexedDB is unavailable; recovery snapshots cannot be stored.');
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE, { keyPath: 'id' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Could not open local recovery storage.'));
    });
  }
  async function dbRequest(mode, method, value) {
    const db = await openDb();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const request = value === undefined ? tx.objectStore(STORE)[method]() : tx.objectStore(STORE)[method](value);
        let result;
        request.onsuccess = () => { result = request.result; };
        request.onerror = () => reject(request.error || new Error('Local recovery storage request failed.'));
        tx.oncomplete = () => resolve(result);
        tx.onerror = () => reject(tx.error || new Error('Local recovery transaction failed.'));
        tx.onabort = () => reject(tx.error || new Error('Local recovery transaction aborted.'));
      });
    } finally { db.close(); }
  }

  class BrowserLocalProvider {
    constructor(options = {}) {
      this.limits = Object.assign({}, LIMITS, options);
      this.rootHandle = null;
      this.fileHandles = new Map();
      this.prepared = new Map();
    }
    get capabilities() {
      return Object.freeze({
        openFiles: typeof window.showOpenFilePicker === 'function',
        openDirectory: typeof window.showDirectoryPicker === 'function',
        read: true, write: typeof FileSystemFileHandle !== 'undefined',
        persistentPermission: false, backgroundWatch: false,
        arbitraryPaths: false, networkTransfer: false
      });
    }
    async ensurePermission(handle, mode, mayRequest = false) {
      assert(handle && typeof handle.queryPermission === 'function', 'Invalid file-system handle.');
      let state = await handle.queryPermission({ mode: mode || 'read' });
      if (state !== 'granted' && mayRequest && typeof handle.requestPermission === 'function') {
        state = await handle.requestPermission({ mode: mode || 'read' });
      }
      assert(state === 'granted', 'Permission to ' + (mode || 'read') + ' this selection was not granted.');
      return state;
    }
    async selectDirectory() {
      assert(typeof window.showDirectoryPicker === 'function',
        'Folder access is not supported in this browser. Use the file picker instead.');
      // Invoke directly from a user gesture; the browser owns the picker and permission prompt.
      const handle = await window.showDirectoryPicker({ id: 'alandi-workspace', mode: 'readwrite' });
      await this.ensurePermission(handle, 'readwrite', true);
      this.rootHandle = handle;
      this.fileHandles.clear();
      return { name: handle.name, kind: handle.kind, permission: 'granted' };
    }
    async selectFiles() {
      assert(typeof window.showOpenFilePicker === 'function',
        'The File System Access file picker is not supported in this browser.');
      // Invoke directly from a user gesture; selected files are not copied into app storage.
      const handles = await window.showOpenFilePicker({ multiple: true });
      this.rootHandle = null;
      this.fileHandles.clear();
      const selected = [];
      const seenNames = new Set();
      for (const handle of handles) {
        await this.ensurePermission(handle, 'read', true);
        const path = '@selected/' + encodeURIComponent(handle.name);
        assert(!seenNames.has(path),
          'Two selected files share the same name. Choose their parent folder to preserve unique paths.');
        seenNames.add(path);
        this.fileHandles.set(path, handle);
        selected.push({ path, name: handle.name, kind: handle.kind });
      }
      return selected;
    }
    async listFiles(rootHandle = this.rootHandle) {
      assert(rootHandle && rootHandle.kind === 'directory', 'Choose a folder first.');
      await this.ensurePermission(rootHandle, 'read');
      this.fileHandles.clear();
      const files = [];
      let visitedEntries = 0;
      const visit = async (directory, prefix, depth) => {
        assert(depth <= this.limits.maxDepth,
          'Folder nesting exceeds the maximum depth of ' + this.limits.maxDepth + '.');
        for await (const pair of directory.entries()) {
          visitedEntries += 1;
          assert(visitedEntries <= this.limits.maxEntries,
            'Folder contains more than ' + this.limits.maxEntries + ' entries.');
          const name = String(pair[0]), handle = pair[1];
          assert(name && name !== '.' && name !== '..' && !name.includes('/') && !name.includes('\\'),
            'Folder contains an invalid entry name.');
          const path = prefix ? prefix + '/' + name : name;
          if (isProtectedWorkspacePath(path)) continue;
          if (handle.kind === 'directory') await visit(handle, path, depth + 1);
          else if (handle.kind === 'file') {
            const file = await handle.getFile();
            files.push({ path, name, size: file.size, type: file.type || 'text/plain', lastModified: file.lastModified });
            this.fileHandles.set(path, handle);
            assert(files.length <= this.limits.maxFiles, 'Folder contains more than ' + this.limits.maxFiles + ' files.');
          }
        }
      };
      await visit(rootHandle, '', 0);
      return files.sort((a, b) => a.path.localeCompare(b.path));
    }
    async readFiles(paths) {
      assert(Array.isArray(paths) && paths.length > 0, 'Select at least one file.');
      const unique = Array.from(new Set(paths.map(normalizePath)));
      assert(unique.length <= this.limits.maxFiles, 'Too many files selected.');
      const result = [];
      for (const path of unique) {
        assert(!isProtectedWorkspacePath(path), 'Protected secret and system paths are not available in Browser Local.');
        const handle = this.fileHandles.get(path);
        assert(handle, 'File is not in the current user selection: ' + path);
        await this.ensurePermission(handle, 'read');
        const file = await handle.getFile();
        assert(file.size <= this.limits.maxFileBytes, 'File exceeds the size limit: ' + path);
        const text = decodeText(new Uint8Array(await file.arrayBuffer()));
        result.push({ path, name: file.name, size: file.size, text, hash: await hashText(text) });
      }
      return result;
    }
    async prepareBatch(changes) {
      assert(Array.isArray(changes) && changes.length > 0, 'No file changes were supplied.');
      assert(changes.length <= this.limits.maxFiles, 'Too many files in one change set.');
      if (changes.some(change => change.operation === 'create' || change.operation === 'delete')) {
        assert(this.rootHandle && this.rootHandle.kind === 'directory',
          'Create and delete operations require an explicitly selected workspace folder.');
        await this.ensurePermission(this.rootHandle, 'readwrite', true);
      }
      const seen = new Set(), files = [];
      let totalBytes = 0;
      for (const change of changes) {
        const path = normalizePath(change.path);
        assert(path.length <= 512 && !/[\u0000-\u001f]/.test(path), 'Workspace path is too long or contains control characters.');
        assert(!isProtectedWorkspacePath(path), 'Protected secret and system paths cannot be changed by Browser Local.');
        assert(!seen.has(path), 'Duplicate file in change set: ' + path);
        seen.add(path);
        const operation = change.operation === 'create' ? 'create' : change.operation === 'delete' ? 'delete' : 'edit';
        const after = operation === 'delete' ? '' : String(change.content);
        let handle = null, before = '';
        if (operation === 'create') {
          const parts = path.split('/');
          let directory = this.rootHandle, missingParent = false;
          for (const segment of parts.slice(0, -1)) {
            if (missingParent) continue;
            try { directory = await directory.getDirectoryHandle(segment); }
            catch (error) {
              if (error?.name !== 'NotFoundError') throw error;
              missingParent = true;
            }
          }
          if (!missingParent) {
            try {
              await directory.getFileHandle(parts[parts.length - 1]);
              throw new Error('A file already exists at this path: ' + path);
            } catch (error) {
              if (error?.name !== 'NotFoundError') throw error;
            }
          }
        } else {
          handle = change.handle || this.fileHandles.get(path);
          assert(handle && handle.kind === 'file' && typeof handle.getFile === 'function'
            && (operation === 'delete' || typeof handle.createWritable === 'function'),
            'No selected file handle for ' + path);
          await this.ensurePermission(handle, 'readwrite', true);
          const file = await handle.getFile();
          assert(file.size <= this.limits.maxFileBytes, 'File exceeds the size limit: ' + path);
          before = decodeText(new Uint8Array(await file.arrayBuffer()));
          if (operation === 'delete' && typeof change.expectedHash === 'string')
            assert(await hashText(before) === change.expectedHash, 'Source file changed before rename preview: ' + path);
        }
        const beforeBytes = new TextEncoder().encode(before).byteLength;
        const afterBytes = new TextEncoder().encode(after).byteLength;
        assert(afterBytes <= this.limits.maxFileBytes, 'New or edited file exceeds the per-file size limit: ' + path);
        totalBytes += beforeBytes + afterBytes;
        assert(totalBytes <= this.limits.maxBatchBytes, 'Change set exceeds the total byte limit.');
        files.push({
          path, operation, handle, before, after,
          beforeHash: await hashText(before),
          afterHash: operation === 'delete' ? null : await hashText(after),
          diff: diffText(before, after, 'a/' + path, 'b/' + path, this.limits.maxDiffCells)
        });
      }
      const id = crypto.randomUUID();
      this.prepared.set(id, { id, files, totalBytes });
      return {
        id, totalFiles: files.length, totalBytes,
        files: files.map(({ path, operation, before, after, beforeHash, afterHash, diff }) =>
          ({ path, operation, before, after, beforeHash, afterHash, diff }))
      };
    }
    async commitBatch(preparedId, options = {}) {
      const prepared = this.prepared.get(preparedId);
      assert(prepared, 'Prepared change set was not found or has expired.');
      assert(options.createRecoverySnapshot === true,
        'Enable the local recovery snapshot explicitly before writing.');
      assert(typeof options.confirm === 'function', 'An explicit confirmation callback is required.');
      const approved = await options.confirm({
        id: prepared.id,
        files: prepared.files.map(({ path, operation, before, after, diff }) => ({ path, operation, before, after, diff })),
        createsLocalRecoveryCopy: true,
        storage: 'This browser profile only; not uploaded or synchronized.'
      });
      assert(approved === true, 'Write was not confirmed by the user.');

      const resolveParent = async (path, create) => {
        const parts = path.split('/');
        let directory = this.rootHandle;
        for (const segment of parts.slice(0, -1))
          directory = await directory.getDirectoryHandle(segment, create ? { create: true } : {});
        return { directory, name: parts[parts.length - 1] };
      };
      for (const item of prepared.files) {
        if (item.operation === 'create') {
          const { directory, name } = await resolveParent(item.path, false).catch(error => {
            if (error?.name === 'NotFoundError') return { directory: null, name: item.path.split('/').pop() };
            throw error;
          });
          if (directory) {
            try { await directory.getFileHandle(name); throw new Error('A file appeared after diff preview: ' + item.path); }
            catch (error) { if (error?.name !== 'NotFoundError') throw error; }
          }
        } else if (item.operation === 'delete') {
          const { directory, name } = await resolveParent(item.path, false);
          const currentHandle = await directory.getFileHandle(name);
          await this.ensurePermission(currentHandle, 'readwrite');
          const file = await currentHandle.getFile();
          const current = decodeText(new Uint8Array(await file.arrayBuffer()));
          assert(await hashText(current) === item.beforeHash,
            'File changed after diff preview; prepare and review a fresh diff: ' + item.path);
          item.handle = currentHandle;
          item.directory = directory;
          item.name = name;
        } else {
          await this.ensurePermission(item.handle, 'readwrite');
          const file = await item.handle.getFile();
          const current = decodeText(new Uint8Array(await file.arrayBuffer()));
          assert(await hashText(current) === item.beforeHash,
            'File changed after diff preview; prepare and review a fresh diff: ' + item.path);
        }
      }

      const snapshot = {
        id: crypto.randomUUID(), createdAt: new Date().toISOString(),
        workspaceId: typeof options.workspaceId === 'string' && options.workspaceId.length <= 128 ? options.workspaceId : null,
        rootName: this.rootHandle ? this.rootHandle.name : null,
        files: prepared.files.map(({ path, operation, before, beforeHash, afterHash }) =>
          ({ path, operation, before, beforeHash, afterHash }))
      };
      await dbRequest('readwrite', 'put', snapshot);

      const attempted = [];
      try {
        for (const item of prepared.files) {
          if (item.operation === 'create') {
            const parts = item.path.split('/');
            let directory = this.rootHandle;
            for (const segment of parts.slice(0, -1))
              directory = await directory.getDirectoryHandle(segment, { create: true });
            try {
              await directory.getFileHandle(parts[parts.length - 1]);
              throw new Error('A file appeared after diff preview; refusing to overwrite it: ' + item.path);
            } catch (error) { if (error?.name !== 'NotFoundError') throw error; }
            item.handle = await directory.getFileHandle(parts[parts.length - 1], { create: true });
            this.fileHandles.set(item.path, item.handle);
          }
          if (item.operation === 'delete') {
            attempted.push(item);
            await item.directory.removeEntry(item.name);
            this.fileHandles.delete(item.path);
          } else {
            attempted.push(item);
            const writable = await item.handle.createWritable({ keepExistingData: false });
            try { await writable.write(item.after); await writable.close(); }
            catch (error) { try { if (writable.abort) await writable.abort(); } catch {} throw error; }
          }
          if (options.onProgress) options.onProgress({ path: item.path, completed: attempted.length, total: prepared.files.length });
        }
      } catch (error) {
        const rollbackErrors = [];
        for (const item of attempted.reverse()) {
          try {
            if (item.operation === 'create') {
              const parts = item.path.split('/');
              let directory = this.rootHandle;
              for (const segment of parts.slice(0, -1)) directory = await directory.getDirectoryHandle(segment);
              const handle = await directory.getFileHandle(parts[parts.length - 1]);
              const file = await handle.getFile();
              const current = decodeText(new Uint8Array(await file.arrayBuffer()));
              assert(await hashText(current) === item.afterHash, 'Created file changed before rollback: ' + item.path);
              await directory.removeEntry(parts[parts.length - 1]);
              this.fileHandles.delete(item.path);
            } else if (item.operation === 'delete') {
              const { directory, name } = await resolveParent(item.path, false);
              let handle;
              try { handle = await directory.getFileHandle(name); }
              catch (error) {
                if (error?.name !== 'NotFoundError') throw error;
                handle = await directory.getFileHandle(name, { create: true });
              }
              const file = await handle.getFile();
              const current = decodeText(new Uint8Array(await file.arrayBuffer()));
              const currentHash = await hashText(current);
              if (currentHash !== item.beforeHash) {
                if (currentHash !== await hashText('')) throw new Error('Deleted file changed before rollback: ' + item.path);
                const writable = await handle.createWritable({ keepExistingData: false });
                await writable.write(item.before);
                await writable.close();
              }
              this.fileHandles.set(item.path, handle);
            } else {
              const file = await item.handle.getFile();
              const current = decodeText(new Uint8Array(await file.arrayBuffer()));
              assert(await hashText(current) === item.afterHash, 'Edited file changed before rollback: ' + item.path);
              const writable = await item.handle.createWritable({ keepExistingData: false });
              await writable.write(item.before);
              await writable.close();
            }
          } catch (rollbackError) {
            rollbackErrors.push({ path: item.path, message: rollbackError.message });
          }
        }
        this.prepared.delete(preparedId);
        const failure = new Error(rollbackErrors.length
          ? 'Write failed and automatic rollback was incomplete. Recovery snapshot: ' + snapshot.id
          : 'Write failed; attempted files were restored. Recovery snapshot: ' + snapshot.id);
        failure.recoverySnapshotId = snapshot.id;
        if (rollbackErrors.length) failure.rollbackErrors = rollbackErrors;
        throw failure;
      }
      this.prepared.delete(preparedId);
      return {
        snapshotId: snapshot.id, createdAt: snapshot.createdAt, filesWritten: attempted.length,
        createdFiles: attempted.filter(item => item.operation === 'create').map(item => item.path),
        deletedFiles: attempted.filter(item => item.operation === 'delete').map(item => item.path)
      };
    }

    async listRecoverySnapshots(workspaceId = null) {
      const snapshots = await dbRequest('readonly', 'getAll');
      return typeof workspaceId === 'string' && workspaceId.length > 0
        ? snapshots.filter(snapshot => snapshot.workspaceId === workspaceId)
        : snapshots;
    }
    async restoreBatch(snapshotId, options = {}) {
      assert(typeof options.confirm === 'function', 'An explicit restore confirmation callback is required.');
      const snapshot = await dbRequest('readonly', 'get', snapshotId);
      assert(snapshot, 'Recovery snapshot was not found.');
      if (typeof options.workspaceId === 'string' && options.workspaceId.length > 0)
        assert(snapshot.workspaceId === options.workspaceId, 'Recovery snapshot belongs to a different Coding Project.');
      assert(Array.isArray(snapshot.files) && snapshot.files.length > 0
        && snapshot.files.length <= this.limits.maxFiles, 'Recovery snapshot has an invalid file list.');
      const root = options.rootHandle || this.rootHandle;
      if (root) {
        assert(root.kind === 'directory', 'The selected workspace root is not a directory.');
        if (snapshot.rootName) assert(root.name === snapshot.rootName,
          'Select the original workspace folder before restoring this snapshot.');
        await this.ensurePermission(root, 'readwrite');
      }
      let snapshotBytes = 0;
      const targets = [];
      for (const item of snapshot.files) {
        const created = item.operation === 'create';
        const deleted = item.operation === 'delete';
        const validAfterHash = deleted
          ? (item.afterHash === null || item.afterHash === undefined)
          : /^[a-f0-9]{64}$/i.test(item.afterHash || '');
        assert(item && typeof item.before === 'string'
          && (item.beforeHash === undefined || /^[a-f0-9]{64}$/i.test(item.beforeHash))
          && validAfterHash,
          'Recovery snapshot contains invalid file metadata.');
        const beforeHash = item.beforeHash || await hashText(item.before);
        const beforeBytes = new TextEncoder().encode(item.before).byteLength;
        snapshotBytes += beforeBytes;
        assert(beforeBytes <= this.limits.maxFileBytes && snapshotBytes <= this.limits.maxBatchBytes,
          'Recovery snapshot exceeds the configured size limits.');
        const path = normalizePath(item.path);
        assert(!created || root, 'Re-select the original workspace folder before restoring a newly created file.');
        assert(!deleted || root, 'Re-select the original workspace folder before restoring a deleted file.');
        let handle, directory, name, current = '', currentHash = null, missing = false;
        if (root) {
          const parts = path.split('/');
          directory = root;
          try {
            for (const segment of parts.slice(0, -1)) directory = await directory.getDirectoryHandle(segment);
            name = parts[parts.length - 1];
            try { handle = await directory.getFileHandle(name); }
            catch (error) { if (error?.name === 'NotFoundError') missing = true; else throw error; }
          } catch (error) {
            if (error?.name === 'NotFoundError' && created) missing = true;
            else throw error;
          }
        } else {
          handle = this.fileHandles.get(path);
          missing = !handle;
        }
        if (missing && created) {
          targets.push({ path, operation: 'create', directory, name, missing: true, current: '', currentHash: null,
            before: '', conflict: false, diff: '--- current/' + path + '\n+++ removed/' + path + '\n@@ file absent @@' });
          continue;
        }
        if (missing && deleted) {
          targets.push({ path, operation: 'delete', directory, name, missing: true, current: '', currentHash: null,
            before: item.before, conflict: false, diff: diffText('', item.before, 'deleted/' + path, 'restored/' + path, this.limits.maxDiffCells) });
          continue;
        }
        assert(handle, 'Re-select the original file before restoring: ' + path);
        await this.ensurePermission(handle, 'readwrite', true);
        const file = await handle.getFile();
        assert(file.size <= this.limits.maxFileBytes, 'File exceeds the size limit: ' + path);
        current = decodeText(new Uint8Array(await file.arrayBuffer()));
        currentHash = await hashText(current);
        const conflict = deleted
          ? currentHash !== beforeHash
          : currentHash !== item.afterHash && currentHash !== beforeHash;
        targets.push({
          path, operation: created ? 'create' : deleted ? 'delete' : 'edit',
          handle, directory, name, missing: false, current, currentHash, before: item.before, conflict,
          diff: created
            ? diffText(current, '', 'current/' + path, 'removed/' + path, this.limits.maxDiffCells)
            : diffText(current, item.before, 'current/' + path, 'restored/' + path, this.limits.maxDiffCells)
        });
      }
      const conflicts = targets.filter(target => target.conflict);
      const approved = await options.confirm({
        snapshotId,
        conflicts: conflicts.map(target => target.path),
        files: targets.map(({ path, operation, current, before, conflict, missing, diff }) => ({
          path, operation, action: operation === 'create' ? 'remove' : 'restore', current,
          restoreTo: operation === 'create' ? '(remove newly created file)' : before,
          conflict, missing, diff
        }))
      });
      assert(approved === true, 'Restore was not confirmed by the user.');

      for (const target of targets) {
        if (target.operation === 'create' && target.missing) continue;
        if (target.operation === 'delete' && target.missing) {
          try { await target.directory.getFileHandle(target.name); throw new Error('File appeared after restore preview: ' + target.path); }
          catch (error) { if (error?.name !== 'NotFoundError') throw error; }
          continue;
        }
        const file = await target.handle.getFile();
        const current = decodeText(new Uint8Array(await file.arrayBuffer()));
        assert(await hashText(current) === target.currentHash,
          'File changed after restore preview; review a fresh diff: ' + target.path);
      }

      const attempted = [];
      try {
        for (const target of targets) {
          if (target.operation === 'create') {
            if (target.missing) continue;
            attempted.push(target);
            await target.directory.removeEntry(target.name);
            this.fileHandles.delete(target.path);
            continue;
          }
          if (target.operation === 'delete') {
            if (!target.missing && target.currentHash === await hashText(target.before)) continue;
            attempted.push(target);
            const handle = target.missing
              ? await target.directory.getFileHandle(target.name, { create: true })
              : target.handle;
            target.handle = handle;
            const writable = await handle.createWritable({ keepExistingData: false });
            await writable.write(target.before);
            await writable.close();
            this.fileHandles.set(target.path, handle);
            continue;
          }
          if (target.currentHash === await hashText(target.before)) continue;
          attempted.push(target);
          const writable = await target.handle.createWritable({ keepExistingData: false });
          await writable.write(target.before);
          await writable.close();
        }
      } catch (error) {
        const rollbackErrors = [];
        for (const target of attempted.reverse()) {
          try {
            if (target.operation === 'create') {
              const handle = await target.directory.getFileHandle(target.name, { create: true });
              const writable = await handle.createWritable({ keepExistingData: false });
              await writable.write(target.current);
              await writable.close();
              this.fileHandles.set(target.path, handle);
            } else if (target.operation === 'delete') {
              if (target.missing) {
                await target.directory.removeEntry(target.name);
                this.fileHandles.delete(target.path);
              } else {
                const writable = await target.handle.createWritable({ keepExistingData: false });
                await writable.write(target.current);
                await writable.close();
              }
            } else {
              const writable = await target.handle.createWritable({ keepExistingData: false });
              await writable.write(target.current);
              await writable.close();
            }
          } catch (rollbackError) {
            rollbackErrors.push({ path: target.path, message: rollbackError.message });
          }
        }
        const failure = new Error(rollbackErrors.length
          ? 'Restore failed and automatic rollback was incomplete. Recovery snapshot: ' + snapshotId
          : 'Restore failed; attempted files were returned to their pre-restore contents.');
        failure.recoverySnapshotId = snapshotId;
        if (rollbackErrors.length) failure.rollbackErrors = rollbackErrors;
        throw failure;
      }
      return {
        snapshotId, filesRestored: attempted.length, conflicts: conflicts.length,
        removedCreatedFiles: attempted.filter(target => target.operation === 'create').length,
        recreatedDeletedFiles: attempted.filter(target => target.operation === 'delete').length
      };
    }

    async deleteRecoverySnapshot(snapshotId) {
      await dbRequest('readwrite', 'delete', snapshotId);
      return true;
    }
  }

  globalThis.AlandiBrowserLocalProvider = Object.freeze({
    BrowserLocalProvider, normalizePath, isProtectedWorkspacePath, diffText
  });
})();
