const {test}=require('node:test');
const assert=require('node:assert/strict');
const A=require('../docs/archive.js');
const recipe={num:'1',any:'2003',titol:'Synthetic example',familia:'Test',ingredientselaboracio1:'water#salt'};
test('restored JSON parsed without execution',()=> {
 assert.equal(A.parseRestored('const DATA='+JSON.stringify({us:[recipe]})+';').us[0].titol,'Synthetic example');
 assert.throws(()=>A.parseRestored('const DATA=alert(1);'));
});
test('DAT parser retains multiline fields',()=>{
 let d=A.parseDat('num=1\r\n&any=2003\r\n&titol=Example\r\n&ingredientselaboracio1=first\r\nsecond');
 assert.equal(d.ingredientselaboracio1,'first\r\nsecond');
});
test('validation rejects invalid recipe IDs and removes unknown fields',()=>{
 const d=A.validate({us:[{...recipe,evil:'anything'}, {...recipe,num:'../1'}]});
 assert.equal(d.us.length,1);assert.equal(d.us[0].evil,undefined);
});
test('encoding supports UTF-16LE BOM',()=> {
 assert.equal(A.decode(Buffer.concat([Buffer.from([255,254]),Buffer.from('Example','utf16le')])),'Example');
});
test('raw folder import accepts recipe and matching image',async()=>{
 const text='num=1\n&any=2003\n&titol=Example';
 const result=await A.importFiles([{webkitRelativePath:'disc/data/us/receptes/1.dat',size:text.length,arrayBuffer:async()=>new TextEncoder().encode(text).buffer},{webkitRelativePath:'disc/pics/minis/1.jpg',size:10}]);
 assert.equal(result.data.us.length,1);assert.equal(result.photos.size,1);
});
