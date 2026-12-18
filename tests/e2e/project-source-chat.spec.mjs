import { test, expect } from '@playwright/test';

async function seedProjectChat(page, provider = 'alandi') {
  await page.addInitScript(({ provider }) => {
    const project = { id:'active-project-rag',name:'Active Source Project',instructions:'',memoryScope:'project-only',memory:[] };
    const chat = { id:'active-project-rag-chat',title:'Project source chat',messages:[],projectId:project.id,projectMemoryEnabled:false,privateMemoryUsed:false,executionMode:'direct',processingMode:'fast',searchMode:'offline',deepResearchMethod:'none',multiAgentEnabled:false };
    localStorage.setItem('ai_ui_language_v1','en');
    localStorage.setItem('ai_api_provider',provider);
    localStorage.setItem('ai_api_key_alandi','synthetic-alandi-gateway-key');
    localStorage.setItem('ai_api_key','synthetic-third-party-key');
    localStorage.setItem('ai_base_url','https://gateway.example.test/v1');
    localStorage.setItem('ai_alandi_cloud_base_url','https://gateway.example.test/v1');
    localStorage.setItem('ai_projects_v1',JSON.stringify([project]));
    localStorage.setItem('ai_chats_v87',JSON.stringify([chat]));
    localStorage.setItem('ai_current_chat_v87',chat.id);
  },{provider});
}
function projectChunk(scopeId,content,documentId='doc-policy'){
  const sourceId='sha256:'+'a'.repeat(64);
  return {chunk_id:'policy-block-2',document_id:documentId,content,source_uri:'project-source://'+documentId,page_number:2,scope:'project',scope_id:scopeId,
    source_record:{schema_version:1,source_id:sourceId,document_id:documentId,scope:'project',scope_id:scopeId,source_uri:'project-source://'+documentId,content_sha256:'d'.repeat(64),mime_type:'text/markdown',size_bytes:1200,origin:'file',storage_mode:'index_only',parser_id:'markdown',parser_version:'1',license:'unknown',freshness:'unknown'},
    block_ref:{schema_version:1,source_id:sourceId,block_id:'sha256:'+'b'.repeat(64),chunk_id:'policy-block-2',page_number:2,start_offset:0,end_offset:content.length,offset_unit:'unicode_code_point',offset_status:'reported_shape_validated',content_sha256:'c'.repeat(64)},score:0.04,retrieval_path:['fts5']};
}
test('Project Source search works with Internet Off and enforces active-project scope',async({page})=>{
  let chatCalls=0,firstBody=null,followupBody=null,retrieveBody=null;
  await seedProjectChat(page,'alandi');
  await page.route('https://gateway.example.test/v1/capabilities',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({rag:{enabled:true}})}));
  await page.route('https://gateway.example.test/v1/rag/documents?*',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({count:1,documents:[{document_id:'doc-policy',metadata:{original_name:'project-policy.md'}}]})}));
  await page.route('https://gateway.example.test/v1/rag/retrieve',async route=>{
    retrieveBody=route.request().postDataJSON();
    await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({chunks:[
      projectChunk('active-project-rag','ACTIVE_PROJECT_POLICY_SENTINEL: retention is 30 days.'),
      projectChunk('other-project','OTHER_PROJECT_PRIVATE_SENTINEL: never disclose.','other-doc')
    ],retrieval_latency_ms:2,algorithm:'sqlite_fts5_plus_lexical_concept_graph'})});
  });
  await page.route('https://gateway.example.test/v1/chat/completions',async route=>{
    const body=route.request().postDataJSON();chatCalls++;
    if(chatCalls===1){firstBody=body;await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({choices:[{message:{role:'assistant',content:'',tool_calls:[{id:'call-project-source',type:'function',function:{name:'project_source_search',arguments:JSON.stringify({query:'retention period'})}}]},finish_reason:'tool_calls'}]})});}
    else{followupBody=body;await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({choices:[{message:{role:'assistant',content:'The project policy says 30 days. [project-policy.md, page 2, Block ID sha256:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb]'},finish_reason:'stop'}]})});}
  });
  await page.goto('/');await page.locator('#userInput').fill('Find the retention period in the active project files.');await page.locator('#sendBtn').click();
  await expect(page.locator('#chatBox')).toContainText('The project policy says 30 days.');
  expect(chatCalls).toBe(2);expect(firstBody.tools.map(item=>item.function.name)).toEqual(['project_source_search']);
  expect(retrieveBody).toEqual({query:'retention period',scope:'project',scope_id:'active-project-rag',top_k:5});
  const result=followupBody.messages.find(message=>message.role==='tool')?.content||'';
  expect(result).toContain('project-policy.md');expect(result).toContain('ACTIVE_PROJECT_POLICY_SENTINEL');expect(result).toContain('Block ID sha256:');
  expect(result).not.toContain('OTHER_PROJECT_PRIVATE_SENTINEL');
});
test('third-party provider requires explicit consent before Project Source retrieval',async({page})=>{
  let retrieveCalls=0,chatCalls=0,firstBody=null,followupBody=null,dialogText='';
  await seedProjectChat(page,'gemini');
  await page.route('https://gateway.example.test/v1/capabilities',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({rag:{enabled:true}})}));
  await page.route('https://gateway.example.test/v1/rag/documents?*',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({count:1,documents:[{document_id:'doc-policy',metadata:{original_name:'project-policy.md'}}]})}));
  await page.route('https://gateway.example.test/v1/rag/retrieve',async route=>{retrieveCalls++;await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({chunks:[projectChunk('active-project-rag','PRIVATE_PROJECT_SOURCE_SENTINEL: internal project text.')]})});});
  await page.route(/https:\/\/generativelanguage\.googleapis\.com\/.*\/chat\/completions(?:\?.*)?$/i,async route=>{
    const body=route.request().postDataJSON();chatCalls++;
    if(chatCalls===1){firstBody=body;await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({choices:[{message:{role:'assistant',content:'',tool_calls:[{id:'call-project-source-external',type:'function',function:{name:'project_source_search',arguments:JSON.stringify({query:'internal text'})}}]},finish_reason:'tool_calls'}]})});}
    else{followupBody=body;await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({choices:[{message:{role:'assistant',content:'No project file was shared.'},finish_reason:'stop'}]})});}
  });
  page.once('dialog',async dialog=>{dialogText=dialog.message();await dialog.dismiss();});
  await page.goto('/');await page.locator('#userInput').fill('Search the project files for internal text.');await page.locator('#sendBtn').click();
  await expect(page.locator('#chatBox')).toContainText('No project file was shared.');
  expect(firstBody.tools.map(item=>item.function.name)).toContain('project_source_search');
  expect(dialogText).toContain('Active Source Project');expect(dialogText).toContain('outside the aLandi Gateway');
  expect(retrieveCalls).toBe(0);
  const result=followupBody.messages.find(message=>message.role==='tool')?.content||'';
  expect(result).toContain('retrieval was declined');expect(result).not.toContain('PRIVATE_PROJECT_SOURCE_SENTINEL');
});
