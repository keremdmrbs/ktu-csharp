const fs = require('fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { test } = require('node:test');
const src = fs.readFileSync(require('node:path').join(__dirname, '..', 'script.js'), 'utf8');
const extract = (a,b) => src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
function fixture() {
  const now = Date.now();
  const nodes = Object.fromEntries(['pr-list','pr-summary','pr-search','pr-filter','pr-kind-filter','pr-filter-count'].map(id => [id,{value:'',innerHTML:'',textContent:''}]));
  nodes['pr-filter'].value = nodes['pr-kind-filter'].value = 'all';
  const adminPresence = [
    {id:'guest1',kind:'guest',lastSeenMs:now-1000,userName:'',device:'Windows • Edge'},
    {id:'guest2',kind:'guest',lastSeenMs:now-360000,userName:'',device:'Android • Chrome'},
    {id:'legacy',lastSeenMs:now-1000,visible:false,device:'iOS'},
    {id:'temp1',kind:'temp',lastSeenMs:now-2000,userName:'Öğrenci',label:'TEST-DEMO',totalSeconds:120},
    {id:'key1',kind:'key',lastSeenMs:now-360000,userName:'Kerem',totalSeconds:180},
    {id:'temp2',kind:'temp',lastSeenMs:now-5000,visible:false,userName:'Deneme'},
  ];
  const context = vm.createContext({A:id=>nodes[id],adminPresence,adminPresenceErr:'',PRESENCE_ONLINE_MS:150000,escapeHtml:x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))});
  vm.runInContext(extract('function presenceDayKey(', 'function presenceDevice(')+extract('function presenceFmtDur(', 'function startAdminPresence(')+extract('function renderAdminPresence(', 'function renderAdminLessons('),context);
  const render=({kind='all',status='all',search=''}={})=>{
    nodes['pr-kind-filter'].value=kind; nodes['pr-filter'].value=status; nodes['pr-search'].value=search;
    context.renderAdminPresence();
    return [...nodes['pr-list'].innerHTML.matchAll(/data-id="([^"]+)"/g)].map(x=>x[1]);
  };
  return {nodes,context,render};
}
test('all and guest filters classify legacy visitors consistently with visible badges',()=>{
  const {render,nodes}=fixture();
  assert.equal(render().length,6);
  const summary=nodes['pr-summary'].innerHTML;
  assert.deepEqual(new Set(render({kind:'guest'})),new Set(['guest1','guest2','legacy']));
  assert.deepEqual(new Set(render({kind:'licensed'})),new Set(['temp1','temp2','key1']));
  assert.equal(nodes['pr-summary'].innerHTML,summary);
  assert.match(nodes['pr-filter-count'].textContent,/3 \/ 6/);
});
test('status, type, and text filters combine without losing away status',()=>{
  const {render}=fixture();
  assert.deepEqual(render({kind:'licensed',status:'online'}),['temp1','temp2']);
  assert.deepEqual(render({kind:'guest',status:'offline'}),['guest2']);
  assert.deepEqual(render({kind:'temp',search:'öğrenci'}),['temp1']);
  assert.deepEqual(render({kind:'key',status:'offline',search:'kerem'}),['key1']);
  assert.deepEqual(render({kind:'guest',search:'misafir'}).length,3);
});
test('empty result and read errors do not leave stale count',()=>{
  const {render,nodes,context}=fixture();
  assert.deepEqual(render({kind:'key',status:'online'}),[]);
  assert.match(nodes['pr-list'].innerHTML,/Seçilen filtrelerle/);
  assert.match(nodes['pr-filter-count'].textContent,/0 \/ 6/);
  context.adminPresenceErr='permission-denied';
  context.renderAdminPresence();
  assert.equal(nodes['pr-filter-count'].textContent,'');
  assert.match(nodes['pr-list'].innerHTML,/permission-denied/);
});
test('type selector wired to same renderer, responsive rows and accessible names',()=>{
  assert.match(src,/id="pr-kind-filter" aria-label="Ziyaretçi türü"/);
  assert.match(src,/A\("pr-kind-filter"\).addEventListener\("change", renderAdminPresence\)/);
  assert.match(src,/grid grid-cols-2 sm:grid-cols-\[minmax\(0,1fr\)_auto_auto\]/);
});
