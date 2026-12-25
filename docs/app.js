/* SPDX-License-Identifier: MIT */
'use strict';
const $=id=>document.getElementById(id);
let DATA=Archive.blank(), photos=new Map(), urls=new Map(), year='all', current=null, generation=0;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>esc(s).replace(/#/g,'\n');
function photo(kind,id) {
  const key=kind+'/'+id;
  if (!photos.has(key)) return '';
  if (!urls.has(key)) urls.set(key,URL.createObjectURL(photos.get(key)));
  return urls.get(key);
}
function pic(kind,id,alt) {
  const url=photo(kind,id);
  return url ? '<img loading="lazy" src="'+esc(url)+'" alt="'+esc(alt)+'">' : '<div class="placeholder">Photo unavailable</div>';
}
function rows(){return DATA[$('lang').value]||[]}
function families(){let f=[...new Set(rows().map(d=>d.familia).filter(Boolean))].sort();$('family').innerHTML='<option value="">All categories</option>'+f.map(x=>'<option>'+esc(x)+'</option>').join('')}
function render(){
  current=null;$('detail').hidden=true;$('grid').hidden=false;$('count').hidden=false;
  let q=$('search').value.toLowerCase().trim().split(/\s+/),f=$('family').value;
  let r=rows().filter(d=>(year==='all'||d.any===year)&&(!f||d.familia===f)&&q.every(t=>Object.values(d).join(' ').toLowerCase().includes(t)));
  $('count').textContent=r.length+' recipes';
  $('grid').innerHTML=r.map(d=>'<button class="tile" data-id="'+esc(d.num)+'">'+pic('minis',d.num,d.titol)+'<div><small>#'+esc(d.num)+' · '+esc(d.any)+'</small><b>'+esc(d.titol)+'</b><small>'+esc(d.familia)+'</small></div></button>').join('');
  if(!r.length)$('grid').innerHTML='<p class="empty">'+(rows().length?'No matching recipes.':'Select your archive folder to begin.')+'</p>';
}
function openRecipe(id){
  let d=rows().find(x=>x.num===id);if(!d)return;current=id;$('grid').hidden=true;$('count').hidden=true;$('detail').hidden=false;
  let sections='';for(let i=1;i<=30;i++){let t=d['titolelaboracio'+i],a=d['ingredientselaboracio'+i],b=d['descripcioelaboracio'+i];if(t||a||b)sections+='<h3>'+esc(t||'Preparation '+i)+'</h3><div class="section"><pre>'+fmt(a)+'</pre><pre>'+fmt(b)+'</pre></div>'}
  let meta=[['Category',d.familia],['Season',d.temporada],['Temperature',d.temperatura],['Servings',d.pers],['Utensils',d.cubiertos],['Tasting',d.maneraDegustar]].filter(x=>x[1]).map(x=>esc(x[0])+': '+esc(x[1])).join(' · ');
  $('detail').innerHTML='<button id="back">← Back to catalogue</button> <button id="print">Print recipe</button><p class="muted">#'+esc(d.num)+' / '+esc(d.any)+'</p><h2>'+esc(d.titol)+'</h2><p class="muted">'+meta+'</p><div class="photos">'+pic('completes',id,'Complete dish')+pic('detall',id,'Dish detail')+'</div>'+sections+'<h3>Finishing and presentation</h3><pre>'+fmt(d.acabatipresentacio)+'</pre>';
  $('back').onclick=render;$('print').onclick=()=>window.print();window.scrollTo(0,0);
}
function reset(){
  for(const url of urls.values())URL.revokeObjectURL(url);urls.clear();photos.clear();DATA=Archive.blank();
  $('clear').hidden=true;$('search').value='';families();render();
}
$('folder').onchange=async()=>{
  const token=++generation;reset();$('status').textContent='Reading selected local files…';
  try{
    const result=await Archive.importFiles($('folder').files);
    if(token!==generation)return;
    DATA=result.data;photos=result.photos;
    for(const opt of $('lang').options)opt.disabled=!DATA[opt.value].length;
    if(!rows().length)$('lang').value=Object.keys(DATA).find(k=>DATA[k].length);
    $('clear').hidden=false;families();render();
    $('status').textContent='Loaded locally: '+rows().length+' recipes in selected edition; '+photos.size+' photo files. No files uploaded.';
  }catch(e){if(token===generation)$('status').textContent='Could not open archive: '+e.message}
};
$('clear').onclick=()=>{generation++;$('folder').value='';reset();for(const opt of $('lang').options)opt.disabled=false;$('status').textContent='Archive closed. Select a folder to reopen it.'};
$('grid').onclick=e=>{let b=e.target.closest('[data-id]');if(b)openRecipe(b.dataset.id)};
document.querySelectorAll('[data-year]').forEach(b=>b.onclick=()=>{year=b.dataset.year;document.querySelectorAll('[data-year]').forEach(x=>x.classList.toggle('active',x===b));render()});
$('search').oninput=render;$('family').onchange=render;
$('lang').onchange=()=>{let id=current;families();if(id&&rows().some(x=>x.num===id))openRecipe(id);else render()};
families();render();
