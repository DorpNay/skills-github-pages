(() => {
'use strict';
const DB='alandi-notebook-v1',VERSION=1,MAX_FILE_BYTES=2097152,now=()=>new Date().toISOString(),id=()=>crypto.randomUUID?.()||('nb-'+Date.now()+'-'+Math.random().toString(36).slice(2));
const text=(v,n)=>String(v??'').trim().slice(0,n),assert=(ok,msg)=>{if(!ok)throw new Error(msg);};
function openDb(){return new Promise((resolve,reject)=>{assert(indexedDB,'IndexedDB недоступен.');const r=indexedDB.open(DB,VERSION);r.onupgradeneeded=()=>{const db=r.result;if(!db.objectStoreNames.contains('notebooks')){const s=db.createObjectStore('notebooks',{keyPath:'id'});s.createIndex('projectId','projectId');s.createIndex('chatId','chatId');s.createIndex('updatedAt','updatedAt');}if(!db.objectStoreNames.contains('items')){const s=db.createObjectStore('items',{keyPath:'id'});s.createIndex('notebookId','notebookId');s.createIndex('type','type');s.createIndex('createdAt','createdAt');}if(!db.objectStoreNames.contains('events')){const s=db.createObjectStore('events',{keyPath:'id'});s.createIndex('notebookId','notebookId');s.createIndex('createdAt','createdAt');}};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error||new Error('Не удалось открыть локальную базу.'));r.onblocked=()=>reject(new Error('Обновление базы заблокировано другой вкладкой.'));});}
function read(name,method,arg){return openDb().then(db=>new Promise((resolve,reject)=>{const tx=db.transaction(name,'readonly'),s=tx.objectStore(name),r=arg===undefined?s[method]():s[method](arg);let result;r.onsuccess=()=>result=r.result;r.onerror=()=>reject(r.error||new Error('Ошибка чтения.'));tx.oncomplete=()=>{db.close();resolve(result);};tx.onerror=()=>{db.close();reject(tx.error||new Error('Ошибка транзакции.'));};tx.onabort=()=>{db.close();reject(tx.error||new Error('Транзакция отменена.'));};}));}
function readIndex(name,index,arg){return openDb().then(db=>new Promise((resolve,reject)=>{const tx=db.transaction(name,'readonly'),r=tx.objectStore(name).index(index).getAll(arg);let result;r.onsuccess=()=>result=r.result;r.onerror=()=>reject(r.error||new Error('Ошибка чтения индекса.'));tx.oncomplete=()=>{db.close();resolve(result);};tx.onerror=()=>{db.close();reject(tx.error||new Error('Ошибка транзакции индекса.'));};tx.onabort=()=>{db.close();reject(tx.error||new Error('Транзакция индекса отменена.'));};}));}
function write(names,fn){return openDb().then(db=>new Promise((resolve,reject)=>{const tx=db.transaction(names,'readwrite');let result;try{result=fn(tx);}catch(e){try{tx.abort();}catch{}db.close();reject(e);return;}tx.oncomplete=()=>{db.close();resolve(result);};tx.onerror=()=>{db.close();reject(tx.error||new Error('Не удалось сохранить.'));};tx.onabort=()=>{db.close();reject(tx.error||new Error('Сохранение отменено.'));};}));}
function mutateNotebook(key,names,mutate){
 return openDb().then(db=>new Promise((resolve,reject)=>{
  const tx=db.transaction(Array.from(new Set([...names,'notebooks'])),'readwrite');
  let result,failure;
  const fail=error=>{failure=error;try{tx.abort();}catch{}};
  const request=tx.objectStore('notebooks').get(key);
  request.onsuccess=()=>{
   try{
    const notebook=request.result;
    assert(notebook,'Блокнот не найден.');
    mutate(tx,notebook,value=>{result=value;},fail);
   }catch(error){fail(error);}
  };
  request.onerror=()=>fail(request.error||new Error('Не удалось прочитать блокнот.'));
  tx.oncomplete=()=>{db.close();resolve(result);};
  tx.onerror=()=>{db.close();reject(failure||tx.error||new Error('Не удалось изменить блокнот.'));};
  tx.onabort=()=>{db.close();reject(failure||tx.error||new Error('Изменение блокнота отменено.'));};
 }));
}
function mutateNotebookForItem(key,mutate){
 return openDb().then(db=>new Promise((resolve,reject)=>{
  const tx=db.transaction(['items','notebooks','events'],'readwrite');
  let result,failure;
  const fail=error=>{failure=error;try{tx.abort();}catch{}};
  const itemRequest=tx.objectStore('items').get(key);
  itemRequest.onsuccess=()=>{
   try{
    const item=itemRequest.result;
    assert(item,'Материал не найден.');
    const notebookRequest=tx.objectStore('notebooks').get(item.notebookId);
    notebookRequest.onsuccess=()=>{
     try{
      const notebook=notebookRequest.result;
      assert(notebook&&!notebook.archivedAt,'Сначала восстанови архивный блокнот.');
      mutate(tx,item,notebook,value=>{result=value;},fail);
     }catch(error){fail(error);}
    };
    notebookRequest.onerror=()=>fail(notebookRequest.error||new Error('Не удалось прочитать блокнот.'));
   }catch(error){fail(error);}
  };
  itemRequest.onerror=()=>fail(itemRequest.error||new Error('Не удалось прочитать материал.'));
  tx.oncomplete=()=>{db.close();resolve(result);};
  tx.onerror=()=>{db.close();reject(failure||tx.error||new Error('Не удалось изменить материал.'));
  };
  tx.onabort=()=>{db.close();reject(failure||tx.error||new Error('Изменение материала отменено.'));};
 }));
}
async function listNotebooks(){return(await read('notebooks','getAll')||[]).filter(n=>!n.archivedAt).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));}
async function listArchivedNotebooks(){return(await read('notebooks','getAll')||[]).filter(n=>Boolean(n.archivedAt)).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));}
async function renameNotebook(key,title){
 title=text(title,100);assert(title,'Укажи название блокнота.');
 return mutateNotebook(key,['events'],(tx,old,done)=>{
  assert(!old.archivedAt,'Сначала восстанови архивный блокнот.');
  const stamp=now(),next={...old,title,updatedAt:stamp};
  tx.objectStore('notebooks').put(next);
  tx.objectStore('events').add({id:id(),notebookId:key,type:'notebook_renamed',createdAt:stamp});
  done(next);
 });
}
async function archiveNotebook(key){
 return mutateNotebook(key,['events'],(tx,old,done)=>{
  assert(!old.archivedAt,'Блокнот уже находится в архиве.');
  const stamp=now(),next={...old,archivedAt:stamp,updatedAt:stamp};
  tx.objectStore('notebooks').put(next);
  tx.objectStore('events').add({id:id(),notebookId:key,type:'notebook_archived',createdAt:stamp});
  done(next);
 });
}
async function restoreNotebook(key){
 return mutateNotebook(key,['events'],(tx,old,done)=>{
  assert(old.archivedAt,'Блокнот не находится в архиве.');
  const stamp=now(),next={...old,archivedAt:null,updatedAt:stamp};
  tx.objectStore('notebooks').put(next);
  tx.objectStore('events').add({id:id(),notebookId:key,type:'notebook_restored',createdAt:stamp});
  done(next);
 });
}
async function getNotebook(key){return(await read('notebooks','get',key))||null;}
async function createNotebook(title){title=text(title,100);assert(title,'Укажи название блокнота.');const stamp=now(),n={schemaVersion:1,id:id(),title,projectId:null,chatId:null,autoTransfer:false,createdAt:stamp,updatedAt:stamp};await write(['notebooks','events'],tx=>{tx.objectStore('notebooks').add(n);tx.objectStore('events').add({id:id(),notebookId:n.id,type:'notebook_created',createdAt:stamp});return n;});return n;}
async function updateNotebook(key,changes){
 return mutateNotebook(key,['events'],(tx,old,done)=>{
  assert(!old.archivedAt,'Сначала восстанови архивный блокнот.');
  const n={...old,projectId:typeof changes.projectId==='string'&&changes.projectId?changes.projectId:null,chatId:typeof changes.chatId==='string'&&changes.chatId?changes.chatId:null,updatedAt:now()};
  tx.objectStore('notebooks').put(n);
  tx.objectStore('events').add({id:id(),notebookId:key,type:'notebook_scope_updated',createdAt:n.updatedAt});
  done(n);
 });
}
async function listItems(key){return(await readIndex('items','notebookId',IDBKeyRange.only(key))||[]).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));}
async function addItem(key,item){
 return mutateNotebook(key,['items','events'],(tx,n,done)=>{
  assert(!n.archivedAt,'Сначала восстанови архивный блокнот.');
  const stamp=now(),record={schemaVersion:1,id:id(),notebookId:key,projectId:n.projectId,chatId:n.chatId,createdAt:stamp,updatedAt:stamp,...item},next={...n,updatedAt:stamp};
  tx.objectStore('items').add(record);
  tx.objectStore('notebooks').put(next);
  tx.objectStore('events').add({id:id(),notebookId:key,type:record.type+'_created',itemId:record.id,createdAt:stamp});
  done(record);
 });
}
async function addNote(key,title,body){title=text(title,140);body=text(body,30000);assert(title&&body,'Заполни заголовок и текст заметки.');return addItem(key,{type:'note',title,body,provenance:{kind:'user_authored',capturedAt:now(),origin:'aNoteBooki'}});}
async function addSourceReference(key,title,raw){title=text(title,160);assert(title,'Укажи название источника.');let url;try{url=new URL(String(raw).trim());}catch{throw new Error('Проверь URL источника.');}assert(['http:','https:'].includes(url.protocol),'Разрешены только HTTP и HTTPS ссылки.');assert(!url.username&&!url.password,'URL_CREDENTIALS_NOT_ALLOWED');return addItem(key,{type:'source_reference',sourceType:'web',title,url:url.href,provenance:{kind:'user_supplied_reference',locator:url.href,capturedAt:now(),fetched:false}});}
async function addTextFiles(key,files){
 assert(Array.isArray(files)&&files.length>0&&files.length<=10,'Импортируй от 1 до 10 файлов.');
 return mutateNotebook(key,['items','events'],(tx,notebook,done,fail)=>{
  assert(!notebook.archivedAt,'Сначала восстанови архивный блокнот.');
  const existingRequest=tx.objectStore('items').index('notebookId').getAll(IDBKeyRange.only(key));
  existingRequest.onsuccess=()=>{
   try{
    const seen=new Set(existingRequest.result.map(x=>x.sha256).filter(Boolean));
    const stamp=now(),records=[];
    let totalBytes=0;
    for(const file of files){
     const fileName=text(file.fileName,200),content=String(file.content??''),byteSize=Number(file.byteSize),sha256=String(file.sha256||'');
     assert(/\.(txt|md|csv|json|html?)$/i.test(fileName),'Поддерживаются только TXT, Markdown, CSV, JSON и HTML.');
     assert(Number.isInteger(byteSize)&&byteSize>0&&byteSize<=MAX_FILE_BYTES,'Размер файла должен быть от 1 байта до 2 МБ.');
     totalBytes+=byteSize;assert(totalBytes<=8388608,'Общий размер импорта не должен превышать 8 МБ.');
     assert(new TextEncoder().encode(content).byteLength<=MAX_FILE_BYTES,'Извлечённый текст превышает 2 МБ.');
     assert(!content.includes(String.fromCharCode(0)),'Бинарные данные не поддерживаются.');
     assert(/^[a-f0-9]{64}$/.test(sha256),'Некорректный SHA-256.');
     assert(!seen.has(sha256),'Этот файл уже есть в блокноте или выбран повторно (совпадает SHA-256).');
     seen.add(sha256);
     records.push({schemaVersion:1,id:id(),notebookId:key,projectId:notebook.projectId,chatId:notebook.chatId,createdAt:stamp,updatedAt:stamp,type:'source_file',sourceType:'local_text',title:fileName,fileName,mimeType:text(file.mimeType,120),byteSize,sha256,extractedText:content,provenance:{kind:'user_selected_file',sourceName:fileName,sha256,parser:'browser-text-v1',capturedAt:stamp,originalBytesRetained:false}});
    }
    const next={...notebook,updatedAt:stamp};
    for(const record of records){
     tx.objectStore('items').add(record);
     tx.objectStore('events').add({id:id(),notebookId:key,type:'source_file_created',itemId:record.id,createdAt:stamp});
    }
    tx.objectStore('notebooks').put(next);
    done(records);
   }catch(error){fail(error);}
  };
  existingRequest.onerror=()=>fail(existingRequest.error||new Error('Не удалось проверить существующие файлы.'));
 });
}
async function addTextFile(key,fileName,mimeType,byteSize,sha256,content){return(await addTextFiles(key,[{fileName,mimeType,byteSize,sha256,content}]))[0];}
async function addKiwixArticle(key,article,pack){
 const notebook=await getNotebook(key);assert(notebook,'Блокнот не найден.');
 assert(article&&article.indexable===true&&article.source_uri_verified===true&&article.truncated!==true,'Эта статья не прошла проверку источника и лицензии для импорта доказательств.');
 const title=text(article.title,200),content=String(article.text??''),sourceUri=String(article.source_uri??''),sha256=String(article.raw_sha256??''),byteSize=Number(article.raw_size_bytes);
 const expectedHost=pack?.id?.startsWith('wikipedia-ru-')?'ru.wikipedia.org':pack?.id?.startsWith('wikipedia-th-')?'th.wikipedia.org':pack?.id?.startsWith('wikipedia-en-')?'en.wikipedia.org':null;
 const corpusLicense=String(pack?.content_license??'');
 assert(expectedHost&&corpusLicense.includes('CC BY-SA 4.0')&&article.corpus_license===corpusLicense,'Корпус не прошёл проверку лицензии и языка.');
 assert(title&&content.trim()&&content.length<=80000,'Статья пуста или превышает лимит 80 000 символов.');
 assert(Number.isInteger(byteSize)&&byteSize>0&&byteSize<=2097152,'Исходная статья превышает лимит 2 МБ.');
 assert(/^[a-f0-9]{64}$/.test(sha256),'Некорректный SHA-256 статьи.');
 let url;try{url=new URL(sourceUri);}catch{throw new Error('Некорректный canonical source URI.');}
 assert(url.protocol==='https:'&&url.hostname===expectedHost&&!url.username&&!url.password&&!url.search&&!url.hash,'Разрешён только проверенный canonical HTTPS source URI соответствующей языковой Википедии.');
 assert(pack&&typeof pack.id==='string'&&/^[a-z0-9][a-z0-9-]{1,79}$/.test(pack.id),'Некорректный ID корпуса.');
 assert(typeof pack.sha256==='string'&&/^[a-f0-9]{64}$/.test(pack.sha256),'У корпуса отсутствует закреплённый SHA-256.');
 assert(Number.isInteger(pack.size_bytes)&&pack.size_bytes>0,'У корпуса отсутствует закреплённый размер.');
 const existing=await listItems(key),duplicate=existing.find(x=>x.sourceUri===sourceUri||x.sha256===sha256);
 if(duplicate)return duplicate;
 const stamp=now(),sourceRecord={schema_version:1,source_id:'sha256:'+sha256,source_uri:sourceUri,content_sha256:sha256,mime_type:String(article.raw_content_type||'text/html'),size_bytes:byteSize,origin:'url',storage_mode:'local_copy',parser_id:'kiwix-raw-html',parser_version:'1.0',license:String(article.corpus_license||pack.content_license||''),license_url:'https://creativecommons.org/licenses/by-sa/4.0/',item_license_url:article.item_license_url||null,freshness:'unknown',attribution:Array.isArray(article.authors)&&article.authors.length?article.authors.slice(0,12):['Wikipedia contributors'],provenance:{capture_method:'kiwix-serve-raw',captured_at:stamp,parent_source_id:pack.id,source_revision:String(article.snapshot_date||pack.snapshot_date||''),source_archive_filename:String(pack.filename),source_archive_sha256:pack.sha256,source_archive_size_bytes:String(pack.size_bytes),source_catalog_url:String(article.source_catalog_url||pack.source_catalog_url||'')}};
 return addItem(key,{type:'source_file',sourceType:'kiwix',title,fileName:title.slice(0,180)+'.txt',mimeType:'text/plain',byteSize,sha256,extractedText:content,sourceUri,sourceRecord,provenance:{kind:'kiwix_article_import',sourceUri,sourcePackId:pack.id,sourceRevision:sourceRecord.provenance.source_revision,archiveSha256:pack.sha256,parser:'kiwix-raw-html',capturedAt:stamp,originalBytesRetained:false}});
}
async function digestText(value){const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(value)));return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');}
async function addSourceChatTurn(key,payload){
 const notebook=await getNotebook(key);assert(notebook,'Блокнот не найден.');
 const question=text(payload.question,1200),answer=text(payload.answer,16000);assert(question&&answer,'Вопрос и ответ не должны быть пустыми.');
 const sourceIds=Array.isArray(payload.selectedSourceIds)?Array.from(new Set(payload.selectedSourceIds)).sort().slice(0,8):[];assert(sourceIds.length>0,'Выбери от 1 до 8 источников.');
 const current=await listItems(key),byId=new Map(current.map(item=>[item.id,item])),hashes={};
 for(const sourceId of sourceIds){const source=byId.get(sourceId);assert(source&&['note','source_file'].includes(source.type),'Источник отсутствует в блокноте.');hashes[sourceId]=await digestText(source.type==='note'?source.body:source.extractedText);}
 for(const sourceId of sourceIds)assert(payload.selectedSourceHashes?.[sourceId]===hashes[sourceId],'Текст источника изменился. Повтори запрос.');
 const evidence=Array.isArray(payload.evidence)?payload.evidence.slice(0,6):[];assert(evidence.length>0,'Нет фрагментов доказательств.');
 for(const entry of evidence){const source=byId.get(entry.sourceId);assert(source&&sourceIds.includes(entry.sourceId),'Фрагмент ссылается на невыбранный источник.');const content=source.type==='note'?source.body:source.extractedText,chars=Array.from(String(content??''));assert(entry.sourceHash===hashes[entry.sourceId],'Хэш источника не совпадает.');assert(Number.isInteger(entry.startOffset)&&Number.isInteger(entry.endOffset)&&entry.startOffset>=0&&entry.endOffset>entry.startOffset&&entry.endOffset<=chars.length,'Некорректные смещения.');assert(chars.slice(entry.startOffset,entry.endOffset).join('')===entry.quote,'Цитата не совпадает с исходным текстом.');}
 const citations=Array.from(new Set(answer.match(/\[E\d+\]/g)||[])).map(x=>x.slice(1,-1)),allowed=new Set(evidence.map(x=>x.id)),invalidCitationIds=citations.filter(x=>!allowed.has(x));
 const sourceSelectionKey=JSON.stringify(sourceIds.map(sourceId=>[sourceId,hashes[sourceId]]));
 return addItem(key,{type:'source_chat_turn',title:'Вопрос к источникам: '+question.slice(0,90),question,answer,model:text(payload.model,160),provider:'aServi',selectedSourceIds:sourceIds,selectedSourceHashes:hashes,sourceSelectionKey,evidence,invalidCitationIds,citationStatus:!citations.length?'missing':invalidCitationIds.length?'unresolved':'ids_resolved',citationValidationLevel:'exact_evidence_id_membership_only',claimVerification:'not_performed',provenance:{kind:'explicit_source_grounded_chat',createdAt:now(),provider:'aServi',retrieval:'browser_lexical_bounded',searchTools:false,externalFallback:false,evidenceCurrent:true}});
}
async function deleteItem(key){
 return mutateNotebookForItem(key,(tx,item,notebook,done,fail)=>{
  const relatedRequest=tx.objectStore('items').index('notebookId').getAll(IDBKeyRange.only(item.notebookId));
  relatedRequest.onsuccess=()=>{
   try{
    const stamp=now(),affected=relatedRequest.result.filter(x=>x.type==='source_chat_turn'&&(x.selectedSourceIds||[]).includes(key)&&x.provenance?.evidenceCurrent!==false);
    tx.objectStore('items').delete(key);
    tx.objectStore('events').add({id:id(),notebookId:item.notebookId,type:'item_deleted',itemId:key,createdAt:stamp});
    for(const turn of affected){
     tx.objectStore('items').put({...turn,updatedAt:stamp,provenance:{...turn.provenance,evidenceCurrent:false,invalidatedAt:stamp,invalidatedBySourceId:key}});
     tx.objectStore('events').add({id:id(),notebookId:item.notebookId,type:'source_chat_evidence_invalidated',itemId:turn.id,sourceId:key,createdAt:stamp});
    }
    done();
   }catch(error){fail(error);}
  };
  relatedRequest.onerror=()=>fail(relatedRequest.error||new Error('Не удалось проверить связанные материалы.'));
 });
}
async function exportNotebook(key){const notebook=await getNotebook(key);assert(notebook,'Блокнот не найден.');return{schemaVersion:1,exportedAt:now(),notebook,items:await listItems(key)};}
async function importNotebook(bundle){
 const raw=JSON.stringify(bundle??{}),bytes=new TextEncoder().encode(raw).byteLength;
 assert(bytes<=15728640,'Размер резервной копии блокнота превышает 15 МиБ.');
 assert(bundle&&bundle.schemaVersion===1&&typeof bundle.exportedAt==='string'&&!Number.isNaN(Date.parse(bundle.exportedAt))&&bundle.notebook&&typeof bundle.notebook==='object'&&Array.isArray(bundle.items),'Неподдерживаемый формат резервной копии блокнота.');
 const sourceNotebook=bundle.notebook,sourceId=text(sourceNotebook.id,128),title=text(sourceNotebook.title,100);
 assert(sourceNotebook.schemaVersion===1&&sourceId&&title,'Метаданные блокнота некорректны.');
 assert(bundle.items.length<=5000,'В блокноте слишком много материалов (лимит 5000).');
 const oldIds=new Set(),idMap=new Map(),sourceById=new Map();
 const supported=new Set(['note','source_reference','source_file','source_chat_turn']);
 for(const item of bundle.items){
  assert(item&&typeof item==='object'&&item.schemaVersion===1&&item.notebookId===sourceId,'В резервной копии есть материал из другого блокнота.');
  assert(typeof item.id==='string'&&item.id.length>0&&item.id.length<=128&&!/[\u0000-\u001f]/.test(item.id),'Некорректный ID материала.');
  assert(!oldIds.has(item.id),'Резервная копия содержит повторяющиеся ID материалов.');
  assert(supported.has(item.type),'Резервная копия содержит неподдерживаемый тип материала: '+String(item.type));
  oldIds.add(item.id);sourceById.set(item.id,item);idMap.set(item.id,id());
 }
 for(const item of bundle.items){
  if(item.type==='note'){
   assert(typeof item.title==='string'&&item.title.trim().length>0&&item.title.length<=140,'Заметка содержит некорректный заголовок.');
   assert(typeof item.body==='string'&&item.body.trim().length>0&&item.body.length<=30000,'Текст заметки некорректен или превышает лимит.');
  }else if(item.type==='source_reference'){
   assert(typeof item.title==='string'&&item.title.trim().length>0&&item.title.length<=160,'Ссылка содержит некорректное название.');
   let url;try{url=new URL(String(item.url??''));}catch{throw new Error('В резервной копии есть некорректный URL.');}
   assert(['http:','https:'].includes(url.protocol)&&!url.username&&!url.password,'Ссылка содержит запрещённый протокол или credentials.');
  }else if(item.type==='source_file'){
   assert(typeof item.fileName==='string'&&item.fileName.length<=200&&!/[\\/\u0000-\u001f]/.test(item.fileName)&&/\.(txt|md|csv|json|html?)$/i.test(item.fileName),'Импортируемый источник имеет неподдерживаемое имя файла.');
   assert(Number.isInteger(item.byteSize)&&item.byteSize>0&&item.byteSize<=MAX_FILE_BYTES,'Размер исходного источника недопустим.');
   assert(typeof item.extractedText==='string'&&!item.extractedText.includes(String.fromCharCode(0))&&new TextEncoder().encode(item.extractedText).byteLength<=MAX_FILE_BYTES,'Извлечённый текст источника превышает 2 МиБ.');
   assert(typeof item.sha256==='string'&&/^[a-f0-9]{64}$/.test(item.sha256),'У источника отсутствует корректный SHA-256 исходных байтов.');
   assert(['local_text','kiwix'].includes(item.sourceType),'Тип источника не поддерживается при переносе.');
  }else if(item.type==='source_chat_turn'){
   assert(typeof item.question==='string'&&item.question.length>0&&item.question.length<=1200,'Вопрос к источникам некорректен.');
   assert(typeof item.answer==='string'&&item.answer.length>0&&item.answer.length<=16000,'Ответ по источникам некорректен.');
   assert(Array.isArray(item.selectedSourceIds)&&item.selectedSourceIds.length>0&&item.selectedSourceIds.length<=8&&new Set(item.selectedSourceIds).size===item.selectedSourceIds.length,'Вопрос ссылается на недопустимый набор источников.');
   assert(item.selectedSourceHashes&&typeof item.selectedSourceHashes==='object'&&!Array.isArray(item.selectedSourceHashes),'В вопросе отсутствуют хэши выбранных источников.');
   assert(Array.isArray(item.evidence)&&item.evidence.length>0&&item.evidence.length<=6,'Вопрос содержит некорректный набор доказательств.');
   for(const sourceId of item.selectedSourceIds){
    const source=sourceById.get(sourceId);
    assert(source&&['note','source_file'].includes(source.type),'Вопрос ссылается на материал, которого нет в резервной копии.');
    const content=source.type==='note'?source.body:source.extractedText;
    const digest=await digestText(content);
    assert(item.selectedSourceHashes[sourceId]===digest,'Хэш выбранного источника не совпадает с содержимым резервной копии.');
   }
   const selected=new Set(item.selectedSourceIds);
   for(const entry of item.evidence){
    const source=sourceById.get(entry.sourceId);
    assert(source&&selected.has(entry.sourceId),'Доказательство ссылается на невыбранный источник.');
    const content=source.type==='note'?source.body:source.extractedText,chars=Array.from(content);
    assert(entry.sourceHash===item.selectedSourceHashes[entry.sourceId],'Хэш доказательства не совпадает.');
    assert(Number.isInteger(entry.startOffset)&&Number.isInteger(entry.endOffset)&&entry.startOffset>=0&&entry.endOffset>entry.startOffset&&entry.endOffset<=chars.length,'Смещения доказательства некорректны.');
    assert(chars.slice(entry.startOffset,entry.endOffset).join('')===entry.quote,'Цитата не совпадает с сохранённым источником.');
   }
  }
 }
 const stamp=now(),target={schemaVersion:1,id:id(),title,projectId:null,chatId:null,autoTransfer:false,createdAt:stamp,updatedAt:stamp,importedFromSchemaVersion:1};
 const imported=[];
 for(const item of bundle.items){
  const next=JSON.parse(JSON.stringify(item));
  next.id=idMap.get(item.id);next.notebookId=target.id;next.projectId=null;next.chatId=null;
  if(item.type==='source_chat_turn'){
   next.selectedSourceIds=item.selectedSourceIds.map(sourceId=>idMap.get(sourceId));
   next.selectedSourceHashes=Object.fromEntries(item.selectedSourceIds.map(sourceId=>[idMap.get(sourceId),item.selectedSourceHashes[sourceId]]));
   next.sourceSelectionKey=JSON.stringify(next.selectedSourceIds.map(sourceId=>[sourceId,next.selectedSourceHashes[sourceId]]));
   next.evidence=item.evidence.map(entry=>({...entry,sourceId:idMap.get(entry.sourceId)}));
  }
  imported.push(next);
 }
 await write(['notebooks','items','events'],tx=>{
  tx.objectStore('notebooks').add(target);
  for(const item of imported){
   tx.objectStore('items').add(item);
   tx.objectStore('events').add({id:id(),notebookId:target.id,type:item.type+'_imported',itemId:item.id,createdAt:stamp});
  }
  tx.objectStore('events').add({id:id(),notebookId:target.id,type:'notebook_imported',createdAt:stamp,sourceNotebookId:sourceId,itemCount:imported.length});
  return true;
 });
 return {notebook:target,items:imported,itemCount:imported.length};
}
async function listEvents(key){return(await readIndex('events','notebookId',IDBKeyRange.only(key))||[]).sort((a,b)=>a.createdAt.localeCompare(b.createdAt));}
window.AlandiNotebookStore=Object.freeze({schemaVersion:1,listNotebooks,listArchivedNotebooks,renameNotebook,archiveNotebook,restoreNotebook,getNotebook,createNotebook,updateNotebook,listItems,addNote,addSourceReference,addTextFile,addTextFiles,addSourceChatTurn,addKiwixArticle,deleteItem,exportNotebook,importNotebook,listEvents});
})();