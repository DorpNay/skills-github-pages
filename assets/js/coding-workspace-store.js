(() => {
'use strict';
const DB_NAME='alandi-coding-workspaces-v1',DB_VERSION=1,MAX_EVENTS=500;
const EVENT_TYPES=new Set(['workspace_opened','project_selected','root_selected','root_reauthorized','files_loaded','diff_prepared','files_written','files_changed','files_restored','workspace_exported','root_removed','workspace_history_imported','starter_template_staged']);
const now=()=>new Date().toISOString(),assert=(ok,message)=>{if(!ok)throw new Error(message);};
function cleanId(value){const id=String(value??'').trim();assert(id&&id.length<=128&&!/[\u0000-\u001f]/.test(id),'Invalid Coding Project ID.');return id;}
function cleanLabel(value){return String(value??'').trim().slice(0,128);}
function openDb(){return new Promise((resolve,reject)=>{assert(globalThis.indexedDB,'IndexedDB is unavailable in this browser.');const r=indexedDB.open(DB_NAME,DB_VERSION);r.onupgradeneeded=()=>{const db=r.result;if(!db.objectStoreNames.contains('workspaces'))db.createObjectStore('workspaces',{keyPath:'projectId'});if(!db.objectStoreNames.contains('events')){const s=db.createObjectStore('events',{keyPath:['projectId','seq']});s.createIndex('projectId','projectId',{unique:false});}};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error||new Error('Could not open Coding Workspace storage.'));r.onblocked=()=>reject(new Error('Coding Workspace storage upgrade is blocked by another tab.'));});}
function transact(names,mode,callback){return openDb().then(db=>new Promise((resolve,reject)=>{let result,settled=false;const tx=db.transaction(names,mode);const fail=error=>{if(settled)return;settled=true;try{tx.abort();}catch(_){}db.close();reject(error instanceof Error?error:new Error(String(error)));};tx.oncomplete=()=>{if(settled)return;settled=true;db.close();resolve(result);};tx.onerror=()=>fail(tx.error||new Error('Coding Workspace transaction failed.'));tx.onabort=()=>fail(tx.error||new Error('Coding Workspace transaction aborted.'));try{callback(tx,value=>{result=value;},fail);}catch(error){fail(error);}}));}
function empty(id){const stamp=now();return{schemaVersion:1,projectId:id,revision:0,lastEventSeq:0,rootLabel:'',rootHandle:null,createdAt:stamp,updatedAt:stamp};}
function summary(w){return{schemaVersion:w.schemaVersion,projectId:w.projectId,revision:w.revision,lastEventSeq:w.lastEventSeq,rootLabel:w.rootLabel||'',hasRootHandle:Boolean(w.rootHandle),createdAt:w.createdAt,updatedAt:w.updatedAt};}
async function ensureWorkspace(id){id=cleanId(id);return transact(['workspaces'],'readwrite',(tx,set,fail)=>{const s=tx.objectStore('workspaces'),r=s.get(id);r.onsuccess=()=>{const w=r.result||empty(id);if(!r.result)s.add(w);set(summary(w));};r.onerror=()=>fail(r.error||new Error('Could not read workspace metadata.'));});}
async function getWorkspace(id){id=cleanId(id);return transact(['workspaces'],'readonly',(tx,set,fail)=>{const r=tx.objectStore('workspaces').get(id);r.onsuccess=()=>set(r.result?summary(r.result):null);r.onerror=()=>fail(r.error||new Error('Could not read workspace metadata.'));});}
async function getRootHandle(id){id=cleanId(id);return transact(['workspaces'],'readonly',(tx,set,fail)=>{const r=tx.objectStore('workspaces').get(id);r.onsuccess=()=>set(r.result?.rootHandle||null);r.onerror=()=>fail(r.error||new Error('Could not read the saved folder handle.'));});}
function safeDetails(type,details={}){const safe={};if(['root_selected','root_reauthorized','root_removed'].includes(type)&&typeof details.rootLabel==='string')safe.rootLabel=cleanLabel(details.rootLabel);if(['files_loaded','diff_prepared','files_written','files_changed','files_restored'].includes(type)){const count=Number(details.count);if(Number.isInteger(count)&&count>=0&&count<=1000)safe.count=count;if(type==='files_changed'){const deleted=Number(details.deleted);if(Number.isInteger(deleted)&&deleted>=0&&deleted<=1000)safe.deleted=deleted;}}if(type==='starter_template_staged'){const id=String(details.templateId??'').trim(),version=String(details.templateVersion??'').trim(),count=Number(details.count);if(/^[a-z0-9-]{1,64}$/.test(id))safe.templateId=id;if(/^\d+\.\d+\.\d+$/.test(version))safe.templateVersion=version;if(Number.isInteger(count)&&count>=1&&count<=20)safe.count=count;}if(type==='workspace_exported')safe.format='alandi-coding-workspace-v1';if(type==='workspace_history_imported'){try{safe.sourceProjectId=cleanId(details.sourceProjectId);}catch(_){}const count=Number(details.count);if(Number.isInteger(count)&&count>=0&&count<=MAX_EVENTS)safe.count=count;if(typeof details.bundleSha256==='string'&&/^[a-f0-9]{64}$/.test(details.bundleSha256))safe.bundleSha256=details.bundleSha256;}return safe;}
async function mutate(id,type,details={},changes={}){id=cleanId(id);assert(EVENT_TYPES.has(type),'Unsupported Coding Workspace event.');const safe=safeDetails(type,details);return transact(['workspaces','events'],'readwrite',(tx,set,fail)=>{const store=tx.objectStore('workspaces'),r=store.get(id);r.onsuccess=()=>{const old=r.result||empty(id),stamp=now(),next={...old,...changes,schemaVersion:1,projectId:id,revision:(Number(old.revision)||0)+1,lastEventSeq:(Number(old.lastEventSeq)||0)+1,updatedAt:stamp};store.put(next);const events=tx.objectStore('events');events.add({projectId:id,seq:next.lastEventSeq,type,createdAt:stamp,details:safe});const history=events.index('projectId').getAll(IDBKeyRange.only(id));history.onsuccess=()=>{const records=history.result||[];for(let i=0;i<records.length-MAX_EVENTS;i++)events.delete([id,records[i].seq]);};history.onerror=()=>fail(history.error||new Error('Could not trim workspace event history.'));set(summary(next));};r.onerror=()=>fail(r.error||new Error('Could not update workspace metadata.'));});}
async function saveRootHandle(id,handle){assert(handle&&handle.kind==='directory','Choose a directory before saving its workspace link.');const label=cleanLabel(handle.name);return mutate(id,'root_selected',{rootLabel:label},{rootHandle:handle,rootLabel:label});}
async function recordEvent(id,type,details={}){return mutate(id,type,details,{});}
async function removeRootHandle(id){const current=await getWorkspace(id);return mutate(id,'root_removed',{rootLabel:current?.rootLabel||''},{rootHandle:null,rootLabel:''});}
async function listEvents(id){id=cleanId(id);return transact(['events'],'readonly',(tx,set,fail)=>{const r=tx.objectStore('events').index('projectId').getAll(IDBKeyRange.only(id));r.onsuccess=()=>set((r.result||[]).sort((a,b)=>a.seq-b.seq));r.onerror=()=>fail(r.error||new Error('Could not read workspace events.'));});}
async function exportMetadata(id){id=cleanId(id);await recordEvent(id,'workspace_exported');const workspace=await getWorkspace(id),events=await listEvents(id);return{format:'alandi-coding-workspace',version:1,exportedAt:now(),workspace:workspace||{schemaVersion:1,projectId:id,revision:0,lastEventSeq:0,rootLabel:'',hasRootHandle:false},events:events.map(e=>({projectId:e.projectId,seq:e.seq,type:e.type,createdAt:e.createdAt,details:e.details||{}}))};}async function importMetadata(targetProjectId,bundle){
 targetProjectId=cleanId(targetProjectId);
 assert(bundle&&bundle.format==='alandi-coding-workspace'&&bundle.version===1&&typeof bundle.exportedAt==='string'&&!Number.isNaN(Date.parse(bundle.exportedAt))&&bundle.workspace&&Array.isArray(bundle.events),'Unsupported Coding Workspace metadata bundle.');
 const byteLength=new TextEncoder().encode(JSON.stringify(bundle)).byteLength;
 assert(byteLength<=1048576,'Coding Workspace metadata bundle exceeds 1 MiB.');
 const sourceProjectId=cleanId(bundle.workspace.projectId);
 const digestBytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(bundle)));
 const bundleSha256=Array.from(new Uint8Array(digestBytes),part=>part.toString(16).padStart(2,'0')).join('');
 assert(sourceProjectId!==targetProjectId,'Import into the source project is disabled; choose another Coding Project.');
 const workspaceKeys=['schemaVersion','projectId','revision','lastEventSeq','rootLabel','hasRootHandle','createdAt','updatedAt'];
 const workspace=bundle.workspace;
 assert(Object.keys(workspace).length===workspaceKeys.length&&workspaceKeys.every(key=>Object.prototype.hasOwnProperty.call(workspace,key)),'Workspace summary contains unsupported fields; directory handles and file data are never imported.');
 assert(workspace.schemaVersion===1&&Number.isSafeInteger(workspace.revision)&&workspace.revision>=0&&Number.isSafeInteger(workspace.lastEventSeq)&&workspace.lastEventSeq>=0&&typeof workspace.rootLabel==='string'&&workspace.rootLabel.length<=128&&typeof workspace.hasRootHandle==='boolean'&&!Number.isNaN(Date.parse(workspace.createdAt))&&!Number.isNaN(Date.parse(workspace.updatedAt)),'Workspace summary is invalid.');
 assert(bundle.events.length<=MAX_EVENTS,'Workspace metadata contains more than 500 events.');
 let previousSeq=0;
 const events=[];
 for(const event of bundle.events){
  const keys=['projectId','seq','type','createdAt','details'];
  assert(event&&typeof event==='object'&&Object.keys(event).length===keys.length&&keys.every(key=>Object.prototype.hasOwnProperty.call(event,key)),'Workspace event contains unsupported fields.');
  assert(event.projectId===sourceProjectId&&Number.isSafeInteger(event.seq)&&event.seq>previousSeq&&event.seq<=workspace.lastEventSeq&&EVENT_TYPES.has(event.type)&&!Number.isNaN(Date.parse(event.createdAt))&&event.details&&typeof event.details==='object'&&!Array.isArray(event.details),'Workspace event is invalid or out of order.');
  previousSeq=event.seq;
  events.push({type:event.type,createdAt:new Date(event.createdAt).toISOString(),details:safeDetails(event.type,event.details)});
 }
 await ensureWorkspace(targetProjectId);
 return transact(['workspaces','events'],'readwrite',(tx,set,fail)=>{
  const workspaces=tx.objectStore('workspaces'),targetRequest=workspaces.get(targetProjectId);
  const eventsStore=tx.objectStore('events'),historyRequest=eventsStore.index('projectId').getAll(IDBKeyRange.only(targetProjectId));
  let target,history,ready=2;
  const finish=()=>{
   ready--;if(ready!==0)return;
   try{
    assert(target,'Target Coding Workspace was not found.');
    const priorImport=(history||[]).find(event=>event.type==='workspace_history_imported'&&event.details?.sourceProjectId===sourceProjectId&&event.details?.bundleSha256===bundleSha256);
    if(priorImport){
     set({workspace:summary(target),importedEvents:0,hasLocalRootHandle:Boolean(target.rootHandle),alreadyImported:true});
     return;
    }
    let seq=Number(target.lastEventSeq)||0;
    const additions=[];
    for(const event of events){
     seq++;
     additions.push({projectId:targetProjectId,seq,type:event.type,createdAt:event.createdAt,details:{...event.details,importedFromProjectId:sourceProjectId}});
    }
    seq++;
    additions.push({projectId:targetProjectId,seq,type:'workspace_history_imported',createdAt:now(),details:{sourceProjectId,count:events.length,bundleSha256}});
    for(const event of additions)eventsStore.add(event);
    const updated={...target,revision:(Number(target.revision)||0)+1,lastEventSeq:seq,updatedAt:now()};
    // rootHandle and rootLabel are inherited only from the target device; source folder handles are not serialized.
    workspaces.put(updated);
    const combined=[...(history||[]),...additions].sort((a,b)=>a.seq-b.seq);
    for(const old of combined.slice(0,Math.max(0,combined.length-MAX_EVENTS)))eventsStore.delete([targetProjectId,old.seq]);
    set({workspace:summary(updated),importedEvents:events.length,hasLocalRootHandle:Boolean(updated.rootHandle),alreadyImported:false});
   }catch(error){fail(error);}
  };
  targetRequest.onsuccess=()=>{target=targetRequest.result;finish();};
  historyRequest.onsuccess=()=>{history=historyRequest.result||[];finish();};
  targetRequest.onerror=()=>fail(targetRequest.error||new Error('Could not read target workspace.'));
  historyRequest.onerror=()=>fail(historyRequest.error||new Error('Could not read target workspace history.'));
 });
}
async function forgetWorkspace(id){id=cleanId(id);return transact(['workspaces','events'],'readwrite',(tx,set,fail)=>{tx.objectStore('workspaces').delete(id);const r=tx.objectStore('events').index('projectId').openCursor(IDBKeyRange.only(id));r.onsuccess=()=>{const c=r.result;if(c){c.delete();c.continue();}else set(true);};r.onerror=()=>fail(r.error||new Error('Could not clear workspace metadata.'));});}
window.AlandiCodingWorkspaceStore=Object.freeze({schemaVersion:1,ensureWorkspace,getWorkspace,getRootHandle,saveRootHandle,recordEvent,removeRootHandle,listEvents,exportMetadata,importMetadata,forgetWorkspace});
})();
