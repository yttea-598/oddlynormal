// Run with node tools/check-storage.cjs. No browser profile or user data is involved.
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const data=new Map();
const ctx={URLSearchParams,location:{search:''},clinicStoragePrefix:'test.',
 localStorage:{setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k)}};
ctx.window=ctx.parent=ctx;
vm.runInNewContext(readFileSync(require.resolve('../public/state.js'),'utf8'),ctx);
const storage=ctx.StoryStorage, key='save.current';
const row=i=>({id:'event-'+i,text:'调查记录 '+i,at:{flags:{done:true},bench:{cells:Array(36).fill('EL'),phase:'pipe',step:i%3}}});
const journal=Array.from({length:450},(_,i)=>row(i));
const record={version:1,chapter:4,createdAt:1,payload:{name:'测试',at:{stage:'chapter3',flags:{},payload:null},row:row(1),journal}};
function check(rows){
 record.createdAt++;
 record.payload.journal=rows.slice();
 storage.setCurrent(key,record);
 assert.deepEqual(JSON.parse(storage.getItem(key)),record);
}
check([]);
check(journal);
const saved=data.get('test.'+key);
assert(saved.startsWith('ODDLY/1\n'));
const bank={version:1,manual:[record,null,null],chapters:{}};
storage.setItem('slots',JSON.stringify(bank));
assert.deepEqual(JSON.parse(storage.getItem('slots')),bank);
const previous=JSON.parse(storage.unpack(saved));
for(let i=0;i<50;i++){
 record.payload.at.flags.count=i;
 storage.setCurrent(key,record);
}
check(journal);
assert(data.get('test.'+key).length<saved.length+100);
check(journal.concat({id:'message',kind:'notice',speaker:'系统提示',text:'收起报告'}));
check(journal);
check([row(999),...journal.slice(1)]);
check([]);
check(previous.payload.journal);
assert.deepEqual(JSON.parse(storage.getItem('slots')).manual[0],previous);
console.log('OK: autosave, slot isolation, journal append, replacement, rewind and reset');
