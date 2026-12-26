/* KinéFiches v9 — application locale autonome, sans dépendances réseau. */
'use strict';
const SEED=[
 {id:'row',name:'Rowing unilatéral avec haltère sur chaise',category:'Membre supérieur',instructions:'Placez une main sur la chaise pour vous stabiliser, un pied légèrement en arrière. Avec l’autre main, tirez l’haltère vers votre hanche en gardant le dos stable et l’épaule basse, puis redescendez lentement. Faites toutes les répétitions d’un côté avant de changer de bras.',images:[{src:'assets/rowing_a.jpg',label:'Position de départ'},{src:'assets/rowing_b.jpg',label:'Tirez l’haltère vers la hanche'}]},
 {id:'curl-press',name:'Flexion de coude puis développé militaire',category:'Membre supérieur',instructions:'Debout, tenez un haltère dans chaque main. Fléchissez les coudes pour ramener les haltères vers les épaules, puis poussez les bras au-dessus de la tête. Revenez lentement à la position de départ, sans vous cambrer.',images:[{src:'assets/curl_a.jpg',label:'Flexion des coudes'},{src:'assets/curl_b.jpg',label:'Développé au-dessus de la tête'}]},
 {id:'rdl',name:'Soulevé de terre roumain avec haltères',category:'Membre inférieur',instructions:'Tenez un haltère dans chaque main. Gardez le dos droit, poussez les hanches vers l’arrière et descendez les haltères le long des jambes jusqu’à sentir une tension à l’arrière des cuisses. Remontez ensuite en contractant les fessiers et en revenant en position debout.',images:[{src:'assets/rdl_a.jpg',label:'Départ debout'},{src:'assets/rdl_b.jpg',label:'Hanches vers l’arrière'}]},
 {id:'lunge',name:'Fentes avant avec haltères',category:'Membre inférieur',instructions:'Tenez un haltère dans chaque main. Faites un grand pas en avant, fléchissez les deux genoux en gardant le buste droit, puis poussez sur la jambe avant pour revenir à la position de départ. Répétez du même côté ou alternez selon la consigne.',images:[{src:'assets/lunge_a.jpg',label:'Départ debout'},{src:'assets/lunge_b.jpg',label:'Pas en avant et descente'}]},
 {id:'situp',name:'Relevé de buste avec haltère léger',category:'Tronc',instructions:'Allongé sur le dos, genoux fléchis, maintenez un haltère léger près de la poitrine. Relevez progressivement le buste en contrôlant le mouvement, puis redescendez lentement jusqu’au sol.',images:[{src:'assets/situp_a.jpg',label:'Allongé au sol'},{src:'assets/situp_b.jpg',label:'Buste relevé'}]},
 {id:'floor-press',name:'Développé couché au sol avec haltères',category:'Membre supérieur',instructions:'Allongé sur le dos, genoux fléchis, tenez les haltères au-dessus des coudes. Poussez les haltères vers le plafond jusqu’à tendre les bras sans verrouiller brutalement les coudes. Redescendez de manière contrôlée.',images:[{src:'assets/press_a.jpg',label:'Départ : coudes fléchis'},{src:'assets/press_b.jpg',label:'Arrivée : bras tendus'}]}
].map(ex=>({...ex,defaults:{sets:'3',mode:'reps',reps:'10',duration:'',rest:'',load:'',rir:'',rpe:'',frequency:''}}));
const DEFINITION_SEED=[{"id": "rir", "title": "RIR — Répétitions en réserve", "text": "Nombre de répétitions supplémentaires que vous estimez pouvoir faire en gardant une bonne technique. Exemple : RIR 2 = arrêter la série en pouvant encore faire environ 2 répétitions."}, {"id": "rpe", "title": "RPE — Effort ressenti (0 à 10)", "text": "Notez la difficulté de l’effort de 0 (aucun effort) à 10 (effort maximal). Cette note concerne l’effort, pas la douleur. Exemple : RPE 7/10 = un effort ressenti comme difficile."}, {"id": "rest", "title": "Temps de repos", "text": "Temps de récupération entre deux séries ou deux exercices, selon la consigne. Exemple : repos 60 s = attendre une minute avant de recommencer."}, {"id": "circuit", "title": "Circuit", "text": "Enchaînement de plusieurs exercices dans l’ordre indiqué, avec les pauses prévues. Un tour correspond à l’ensemble des exercices. Exemple : faire A, puis B, puis C ; répéter ce tour 3 fois."}, {"id": "intensity", "title": "Intensité", "text": "Niveau de difficulté de l’exercice, précisé par la charge ou l’effort demandé. Exemple : une consigne RPE 6/10 indique l’effort à viser, pas un poids en kilogrammes."}, {"id": "sets", "title": "Série", "text": "Groupe de répétitions réalisées avant une pause. Exemple : 3 séries de 10 = faire 10 répétitions, se reposer, puis recommencer deux fois."}, {"id": "reps", "title": "Répétition", "text": "Réalisation complète d’un mouvement, avec retour à la position de départ. Exemple : se lever d’une chaise puis se rasseoir compte pour une répétition."}, {"id": "tempo", "title": "Tempo", "text": "Vitesse à respecter pendant les différentes phases du mouvement. Exemple : descendre en 3 secondes, puis remonter en 1 seconde."}, {"id": "hold", "title": "Maintien isométrique", "text": "Contraction musculaire en maintenant une position sans mouvement visible. Exemple : garder la position de la chaise au mur pendant 20 secondes."}];
const NOTE_LIMIT=10000;
const DEFAULT_STATE=()=>({circuits:true,textParams:true,library:structuredClone(SEED),program:[],templates:[],definitions:structuredClone(DEFINITION_SEED),general:{note:''}});
let state=DEFAULT_STATE(),db=null,storageReady=true,editId=null,editStages=[],timer=null,toastTimer=null;
const $=id=>document.getElementById(id);
function esc(v=''){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function safeImage(src){return typeof src==='string'&&(/^(assets\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|svg))$/.test(src)||/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src))?src:'assets/icon.svg';}
function uid(){return (typeof crypto!=='undefined'&&crypto.randomUUID)?crypto.randomUUID():'local-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);}
function announce(msg){const t=$('toast');t.textContent=msg;t.classList.add('shown');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('shown'),3200);}
function saved(msg){$('save-status').textContent=msg;}
function isoDate(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function findExercise(id){return state.library.find(x=>x.id===id);}
function blankParams(){return {sets:'',mode:'reps',reps:'',duration:'',rest:'',load:'',rir:'',rpe:'',frequency:'',rounds:'',between:'',roundRest:'',hold:'',tempo:'',side:''};}
function cleanParams(input){const p=blankParams();for(const k of Object.keys(p)){if(typeof input?.[k]==='number'||typeof input?.[k]==='string')p[k]=String(input[k]).slice(0,100);}p.mode=p.mode==='duration'?'duration':'reps';return p;}
function cleanExercise(v){if(!v||typeof v!=='object'||!String(v.name||'').trim())return null;return {id:String(v.id||uid()).slice(0,120),name:String(v.name).slice(0,120),category:String(v.category||'Autre').slice(0,60),instructions:String(v.instructions||'').slice(0,2500),favorite:v.favorite===true,defaults:cleanParams(v.defaults),images:Array.isArray(v.images)?v.images.slice(0,20).filter(x=>x&&typeof x.src==='string'&&x.src===safeImage(x.src)).map(x=>({src:x.src,label:String(x.label||'').slice(0,120)})):[]};}
function cleanItem(v,ids){if(!v||!ids.has(String(v.exerciseId)))return null;return {id:uid(),exerciseId:String(v.exerciseId),params:cleanParams(v.params),notes:String(v.notes||'').slice(0,1400)};}
function cleanTemplate(v,ids){if(!v||!String(v.name||'').trim()||!Array.isArray(v.program))return null;return {id:String(v.id||uid()).slice(0,120),name:String(v.name).slice(0,90),kind:v.kind==='model'?'model':'program',program:v.program.slice(0,200).map(x=>cleanBlock(x,ids)).filter(Boolean),general:{note:String(v.general?.note||'').slice(0,NOTE_LIMIT)}};}
const PREVIOUS_EXERCISES={
 row:{name:'Rowing unilatéral avec haltère',instructions:'Placez une main sur une chaise stable et inclinez le buste. Avec l’autre main, tirez l’haltère vers la hanche en ramenant le coude en arrière, sans hausser l’épaule. Redescendez lentement. Faites toutes les répétitions d’un côté avant de changer de bras.'},
 rdl:{instructions:'Tenez un haltère dans chaque main. Gardez les genoux légèrement fléchis, reculez les hanches et descendez les haltères le long des jambes, dos stable. Remontez en contractant les fessiers et en revenant en position debout.'},
 lunge:{instructions:'Tenez un haltère dans chaque main. Faites un pas en avant, fléchissez les deux genoux en gardant le buste droit, puis poussez sur la jambe avant pour revenir à la position de départ. Alternez les jambes, ou réalisez un côté puis l’autre selon la consigne.'}
};
function updateDefaultNamesAndInstructions(library){
 for(const ex of library){const old=PREVIOUS_EXERCISES[ex.id],current=SEED.find(item=>item.id===ex.id);if(!old||!current)continue;
 if(old.name&&ex.name===old.name)ex.name=current.name;
 if(ex.instructions===old.instructions)ex.instructions=current.instructions;
 }
 return library;
}
function normalize(raw){raw=structuredClone(raw||{});if(!raw.circuits){
 for(const x of [raw.program,...(raw.templates||[]).map(t=>t.program)].flat()){
  if(x?.params) x.params[x.params.mode==='duration'?'reps':'duration']='';
 }
}if(!raw.textParams){const addUnits=p=>{if(!p)return;for(const k of ['rest','duration'])if(/^\d+(?:[.,]\d+)?$/.test(String(p[k]??'')))p[k]=String(p[k])+' s';};(raw.library||[]).forEach(e=>addUnits(e.defaults));(raw.program||[]).forEach(e=>addUnits(e.params));(raw.templates||[]).forEach(t=>(t.program||[]).forEach(e=>addUnits(e.params)));}const base=DEFAULT_STATE();const library=Array.isArray(raw?.library)?raw.library.slice(0,500).map(cleanExercise).filter(Boolean):base.library;updateDefaultNamesAndInstructions(library);const ids=new Set(library.map(x=>x.id));const program=Array.isArray(raw?.program)?raw.program.slice(0,200).map(x=>cleanBlock(x,ids)).filter(Boolean):[];const templates=Array.isArray(raw?.templates)?raw.templates.slice(0,200).map(x=>cleanTemplate(x,ids)).filter(Boolean):[];let note=String(raw?.general?.note||'').slice(0,NOTE_LIMIT);const freq=String(raw?.general?.frequency||'').trim();if(freq&&!note.includes(freq))note=(freq?'Fréquence : '+freq+(note?'\n':''):'')+note;return {circuits:true,textParams:true,library,program,templates,definitions:Array.isArray(raw.definitions)?raw.definitions.slice(0,200).map(cleanDefinition).filter(Boolean):base.definitions,general:{note},editingId:templates.some(t=>t.id===raw?.editingId)?raw.editingId:null};}
function newItem(ex){const params=blankParams();return {id:uid(),exerciseId:ex.id,params,notes:''};}
function openDB(){return new Promise((resolve,reject)=>{if(!window.indexedDB)return reject(Error('IndexedDB absent'));const req=indexedDB.open('kinefiches-jules-louis',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('settings'))req.result.createObjectStore('settings');};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function dbGet(){return new Promise((resolve,reject)=>{const req=db.transaction('settings','readonly').objectStore('settings').get('content');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function dbPut(){return new Promise((resolve,reject)=>{const tr=db.transaction('settings','readwrite');tr.objectStore('settings').put(state,'content');tr.oncomplete=resolve;tr.onerror=()=>reject(tr.error);tr.onabort=()=>reject(tr.error);});}
function persist(){clearTimeout(timer);saved('Enregistrement…');timer=setTimeout(async()=>{if(!storageReady||!db){saved('Stockage indisponible');return;}try{await dbPut();saved('Enregistré sur cet appareil');}catch(e){storageReady=false;saved('Sauvegarde impossible');announce('Stockage local indisponible : exporte une sauvegarde JSON.');}},270);}
function catList(){return [...new Set(state.library.map(x=>x.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));}
function renderFilters(){const s=$('category-filter'),was=s.value;s.innerHTML='<option value="all">Toutes les catégories</option>'+catList().map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('');s.value=catList().includes(was)?was:'all';$('category-options').innerHTML=catList().map(x=>`<option value="${esc(x)}"></option>`).join('');}
function cardImages(ex){
 const images=ex.images.length?ex.images.slice(0,2):[{}];
 const tags=images.map((im,i)=>{
   const step=images.length>1?' — étape '+(i+1):'';
   return `<img src="${safeImage(im.src)}" alt="${esc(ex.name+step)}" loading="lazy">`;
 });
 return tags.length===1?tags[0]:`<div class="exercise-pair">${tags.join('')}</div>`;
}
let starsOnly=false,replacing=null;
const expanded=new Set(),folded=new Set(),settings=new Set(),extra=new Set(),notesOpen=new Set();
let toolsFor=null;
function photo(ex){
 const im=ex?.images?.[1]||ex?.images?.[0];
 return im?'<img alt="" src="'+safeImage(im.src)+'">':'<span class="no-photo">+</span>';
}
// Les filtres changent la liste ; une modification de séance ne change que les badges.
let catalogRows=[],catalogQuery=null;
const tileObserver=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(!entry.isIntersecting)continue;
  const target=entry.target;
  target.innerHTML=photo(findExercise(target.dataset.tile));
  tileObserver.unobserve(target);
 }
},{rootMargin:'500px 0px'});
function renderCatalog(){
 const cat=$('category-filter').value||'all';
 const visible=state.library.filter(ex=>(!starsOnly||ex.favorite)&&(cat==='all'||ex.category===cat)&&matchesSearch([ex.name,ex.category,ex.instructions].join(' '),$('exercise-search').value));
 const used=new Set(exercises(state.program).map(it=>it.exerciseId));
 const grid=$('exercise-grid');
 const query=JSON.stringify([cat,starsOnly,$('exercise-search').value]);
 const position=query===catalogQuery?grid.scrollTop:0;
 catalogQuery=query;
 $('library-count').textContent=visible.length+' exercice'+(visible.length>1?'s':'');
 $('filter-btn').textContent=cat==='all'?'Filtres':'Filtres • 1';
 $('stars').setAttribute('aria-pressed',String(starsOnly));
 const label=inUse=>replacing?'Remplacer par cet exercice':inUse?'+ Ajouter à nouveau':'+ Ajouter';
 if(grid.children&&visible.length&&visible.length===catalogRows.length&&visible.every((ex,i)=>ex===catalogRows[i])){
  visible.forEach((ex,i)=>{
   const tile=grid.children[i],inUse=used.has(ex.id);
   if(tile.classList.contains('used')!==inUse){
    tile.classList.toggle('used',inUse);
    tile.querySelector('.check').hidden=!inUse;
   }
   const heart=tile.querySelector('.heart'),add=tile.querySelector('.add');
   if(heart.getAttribute('aria-pressed')!==String(!!ex.favorite)){
    heart.setAttribute('aria-pressed',String(!!ex.favorite));
    heart.textContent=ex.favorite?'♥':'♡';
   }
   if(add.textContent!==label(inUse))add.textContent=label(inUse);
  });
  grid.scrollTop=position;
  return;
 }
 catalogRows=visible;
 tileObserver?.disconnect();
 grid.innerHTML=visible.map(ex=>{
  const id=esc(ex.id),inUse=used.has(ex.id);
  return `<article class="tile ${inUse?'used':''}">
   <button class="photo" data-tile="${id}" title="Voir les étapes de ${esc(ex.name)}">${tileObserver?'':photo(ex)}</button>
   <span class="check" title="Déjà ajouté" ${inUse?'':'hidden'}>✓</span>
   <button class="heart" data-fav="${id}" aria-label="Favori · ${esc(ex.name)}" aria-pressed="${!!ex.favorite}">${ex.favorite?'♥':'♡'}</button>
   <div class="tile-label"><button data-tile="${id}" title="${esc(ex.name)}">${esc(ex.name)}</button><small title="${esc(ex.category)}">${esc(ex.category)}</small></div>
   <button class="add" data-add="${id}">${label(inUse)}</button></article>`;
 }).join('')||'<div class="empty">Aucun exercice trouvé. Vérifie tes filtres ou ta recherche.</div>';
 grid.scrollTop=position;
 if(tileObserver)grid.querySelectorAll('.photo').forEach(button=>tileObserver.observe(button));
}
function toggle(set,id){if(!set.delete(id))set.add(id)}
function pane(name){
 $('workspace').dataset.pane=name;
 if(window.matchMedia?.('(max-width: 940px)').matches)window.scrollTo(0,0);
}
function showNote(){
 const open=!$('notes-panel').hidden;
 $('note-toggle').textContent=(open?'− ':'+ ')+'Recommandations'+($('general-note').value.trim()?' •':'');
 $('note-toggle').setAttribute('aria-expanded',String(open));
}
function uiClick(d){
 if(d.pane){pane(d.pane);return true}
 if(d.general!==undefined){$('notes-panel').hidden=!$('notes-panel').hidden;showNote();return true}
 if(d.filter!==undefined){
  const el=$('category-filter');el.hidden=!el.hidden;$('filter-btn').setAttribute('aria-expanded',String(!el.hidden));return true
 }
 if(d.tile){
  const ex=findExercise(d.tile);
  $('tile-name').textContent=ex.name;
  $('tile-body').innerHTML=ex.images.map(im=>`<img src="${safeImage(im.src)}" alt="${esc(im.label)}">`).join('')+'<p>'+esc(ex.instructions)+'</p>';
  $('tile-dialog').showModal();return true
 }
 if(d.tileClose!==undefined){$('tile-dialog').close();return true}
 if(d.stars!==undefined){starsOnly=!starsOnly}
 else if(d.fav){const ex=findExercise(d.fav);ex.favorite=!ex.favorite;persist()}
 else if(d.fold){
  expanded.clear();folded.clear();settings.clear();extra.clear();notesOpen.clear();
  if(d.fold==='open')exercises(state.program).forEach(x=>expanded.add(x.id));
  else state.program.filter(x=>x.items).forEach(x=>folded.add(x.id));
 }else if(d.expand)toggle(expanded,d.expand);
 else if(d.collapse)toggle(folded,d.collapse);
 else if(d.settings){folded.delete(d.settings);toggle(settings,d.settings)}
 else if(d.extra)toggle(extra,d.extra);
 else if(d.notes)toggle(notesOpen,d.notes);
 else if(d.tools){toolsFor=toolsFor===d.tools?null:d.tools;renderProgram();return true}
 else if(d.replace){replacing=d.replace;pane('catalog');$('exercise-search').focus()}
 else if(d.cancelReplace!==undefined)replacing=null;
 else return false;
 toolsFor=null;
 if(d.stars!==undefined||d.fav)renderCatalog();else renderProgram();
 if(d.replace)$('cancel-replace').scrollIntoView?.({block:'nearest'});
 if(d.cancelReplace!==undefined)pane('selected');
 return true;
}
function paramInput(item,k,label,opts={}){const v=item.params[k]??'';return `<label>${esc(label)}<input data-param="${k}" data-item="${esc(item.id)}" type="text" maxlength="100" value="${esc(v)}"></label>`;}
const exercises=program=>program.flatMap(x=>x.items||[x]);
function cleanBlock(v,ids){
 if(v?.type!=='circuit')return cleanItem(v,ids);
 return {type:'circuit',id:uid(),params:cleanParams(v.params),notes:String(v.notes||'').slice(0,600),
 items:Array.isArray(v.items)?v.items.slice(0,100).map(x=>cleanItem(x,ids)).filter(Boolean):[]};
}
function withoutExercise(program,id){
 return program.flatMap(x=>x.items?[{...x,items:x.items.filter(it=>it.exerciseId!==id)}]:x.exerciseId===id?[]:[x]);
}
function locate(id){
 for(const list of [state.program,...state.program.filter(x=>x.items).map(x=>x.items)]){
  const index=list.findIndex(x=>x.id===id);
  if(index>=0)return {list,index,item:list[index]};
 }
}
function findItem(id){return locate(id)?.item}
function changed(){renderProgram();persist()}
function moveBlock(id,to,index){
 const from=locate(id);
 if(!from||!to||(from.item.items&&to!==state.program))return;
 from.list.splice(from.index,1);
 to.splice(index??to.length,0,from.item);
 changed();
}
function pick(id){
 replacing=null;renderProgram();pane('catalog');
 $('destination').value=id;
 $('exercise-search').focus();
 $('destination').scrollIntoView({block:'center'});
}
function builderClick(d){
 if(uiClick(d))return true;
 toolsFor=null;
 if(d.circuit!==undefined){
  if(state.program.length>=100)return announce('Limite de 100 éléments sur la fiche.');
  const group={type:'circuit',id:uid(),params:blankParams(),notes:'',items:[]};
  replacing=null;settings.add(group.id);state.program.push(group);changed();$('destination').value=group.id;
  $('program-list').lastElementChild.scrollIntoView({block:'nearest'});
 }else if(d.pick!==undefined)pick(d.pick);
 else if(d.add){
  const ex=findExercise(d.add),group=findItem($('destination').value);
  if(!ex)return true;
  if(replacing){
   const item=findItem(replacing);
   if(item)item.exerciseId=ex.id;
   replacing=null;changed();pane('selected');announce('Exercice remplacé, paramètres conservés.');return true;
  }
  if(exercises(state.program).length>=100||(!group&&state.program.length>=100))return announce('Limite de la fiche atteinte.');
  const added=newItem(ex);
  (group?.items||state.program).push(added);
  expanded.clear();expanded.add(added.id);
  if(group){folded.delete(group.id);settings.delete(group.id)}
  changed();
  if(!window.matchMedia?.('(max-width: 940px)').matches)document.querySelector?.('[data-block="'+added.id+'"]')?.scrollIntoView({block:'nearest'});
  announce('Exercice ajouté · '+$('destination').selectedOptions[0].textContent);
 }else if(d.remove){
  const {list,index,item}=locate(d.remove);
  if(item.items?.length&&!confirm('Dissocier ce circuit ? Ses exercices resteront sur la fiche.'))return;
  list.splice(index,1,...(item.items||[]));changed();
 }else if(d.move){
  const {list,index}=locate(d.item);
  moveBlock(d.item,list,index+(d.move==='up'?-1:1));
 }else return false;
 return true;
}
function bindBuilder(){
 const root=$('program-list');
 root.addEventListener('change',e=>{
  if(e.target.dataset.both){
   const it=findItem(e.target.dataset.both);it.params.side=e.target.checked?'Bilatéral':'';changed();
  }
  if(e.target.dataset.place){
   toolsFor=null;folded.delete(e.target.value);
   moveBlock(e.target.dataset.place,findItem(e.target.value)?.items||state.program);
  }
 });
 let drag,over;
 function reset(){over?.classList.remove('drop-target');over=null}
 root.addEventListener('dragstart',e=>{
  const handle=e.target.closest('.grip');if(!handle)return;
  drag=handle.closest('[data-block]').dataset.block;e.dataTransfer.setData('text/plain',drag);
 });
 root.addEventListener('dragend',()=>{reset();drag=null});
 root.addEventListener('dragover',e=>{
  if(!drag)return;
  e.preventDefault();reset();
  over=e.target.closest(findItem(drag)?.items?'.program-list > [data-block]':'[data-block]');
  if(over&&over.dataset.block!==drag)over.classList.add('drop-target');
 });
 root.addEventListener('drop',e=>{
  if(!drag)return;
  e.preventDefault();const id=drag,target=over;drag=null;reset();
  if(!target||target.dataset.block===id)return;
  const dest=locate(target.dataset.block);
  if(dest.item.items&&!findItem(id).items)folded.delete(dest.item.id);
  if(dest.item.items&&!findItem(id).items)return moveBlock(id,dest.item.items);
  const rect=target.getBoundingClientRect(),from=locate(id);
  let index=dest.index+Number(e.clientY>rect.top+rect.height/2);
  if(from.list===dest.list&&from.index<index)index--;
  moveBlock(id,dest.list,index);
 });
}
function circuitInfo(item){
 const p=item.params;
 return [item.items.length+' exercice'+(item.items.length>1?'s':''),p.rounds&&p.rounds+(p.rounds==='1'?' tour':' tours'),p.between&&p.between+' entre exercices',p.roundRest&&p.roundRest+' entre tours'].filter(Boolean).join(' · ');
}
function renderProgram(){
 renderEditing();showNote();
 const activeIds=new Set([...state.program,...exercises(state.program)].map(x=>x.id));
 for(const set of [expanded,folded,settings,extra,notesOpen])for(const id of set)if(!activeIds.has(id))set.delete(id);
 const groups=state.program.filter(x=>x.items),n=exercises(state.program).length;
 const count=(n,label)=>n+' '+label+(n>1?'s':'');
 $('program-count').textContent=count(n,'exercice')+(groups.length?' · '+count(groups.length,'circuit'):'');
 const options=id=>'<option value="">Hors circuit</option>'+groups.map((g,i)=>`<option value="${g.id}" ${g.id===id?'selected':''}>Circuit ${i+1}</option>`).join('');
 const dest=$('destination');
 dest.innerHTML=options(dest.value);
 if(!findItem(replacing))replacing=null;
 dest.disabled=!!replacing;
 $('cancel-replace').hidden=!replacing;
 if(replacing)$('cancel-replace').textContent='Remplacer « '+findExercise(findItem(replacing).exerciseId).name+' » · Annuler';
 renderCatalog();
 function card(item,i,list,parent){
  const id=item.id,group=!!item.items,ex=findExercise(item.exerciseId),p=item.params;
  const open=group?!folded.has(id):expanded.has(id);
  const title=group?'Circuit '+(groups.indexOf(item)+1):ex.name;
  const mark=parent?'':`<span class="step">${i+1}</span>`;
  const grip='<span class="grip" draggable="true" title="Glisser pour déplacer">⠿</span>';
  const more=`<button class="dots" title="Actions" data-tools="${id}" aria-expanded="${toolsFor===id}">•••</button>`;
  const actions=toolsFor!==id?'':`<div class="row-tools">
   <button data-move="up" data-item="${id}" ${i?'':'disabled'}>↑ Monter</button>
   <button data-move="down" data-item="${id}" ${i===list.length-1?'disabled':''}>↓ Descendre</button>
   ${!group&&groups.length?`<select aria-label="Emplacement" data-place="${id}">${options(parent)}</select>`:''}
   <button data-remove="${id}">${group?'Dissocier le circuit':'Retirer'}</button></div>`;
  const note=`<label class="row-note">${group?'Consignes du circuit':'Consignes personnalisées'}<textarea data-note="${id}" rows="2" maxlength="${group?600:1400}">${esc(item.notes)}</textarea></label>`;
  const inputs=fields=>fields.map(f=>paramInput(item,...f)).join('');
  const arrow=`<span class="arrow">${open?'⌄':'›'}</span>`;
  if(group){
   const info=circuitInfo(item);
   return `<article data-block="${id}" class="rounds">
    <div class="row-top">${grip}<button class="group-title" data-collapse="${id}" aria-expanded="${open}">${arrow}${mark}<strong>${title}</strong><span title="${esc(info)}">${esc(info)}</span></button>
    <button class="gear" title="Paramètres du circuit" data-settings="${id}">⚙</button><button class="gear" data-pick="${id}" title="Ajouter à ce circuit">+</button>${more}</div>${actions}
    ${open&&settings.has(id)?`<div class="round-editor"><div class="params">${inputs([['rounds','Tours'],['between','Repos entre exercices'],['roundRest','Repos entre tours']])}</div>${note}<button data-settings="${id}">Terminé</button></div>`:''}
    ${open?item.items.map((it,j,a)=>card(it,j,a,id)).join('')||`<button class="empty-round" data-pick="${id}">+ Ajouter à ce circuit</button>`:''}</article>`;
  }
  const effort=[p.reps,p.duration].filter(Boolean).join(' / ');
  const info=[p.sets?(effort?p.sets+' × '+effort:p.sets+' série(s)'):effort,p.load,p.rest&&p.rest+' repos',p.rpe&&'RPE '+p.rpe,p.rir&&'RIR '+p.rir].filter(Boolean).join(' · ');
  const rep=p.duration&&!p.reps;
  const fields=[['sets','Séries'],rep?['duration','Durée']:['reps','Répétitions'],['load','Charge'],['rest','Repos'],['rpe','RPE'],['rir','RIR']];
  const other=[rep?['reps','Répétitions']:['duration','Durée'],['hold','Maintien'],['tempo','Tempo'],['side','Côté']];
  return `<article data-block="${id}" class="rx ${open?'opened':''}">
   <div class="row-top">${grip}${mark}
   <button class="rx-title" data-expand="${id}" aria-expanded="${open}"><span class="thumb">${photo(ex)}</span><strong title="${esc(title)}">${esc(title)}</strong>
   ${open?'':`<span title="${esc(info)}">${esc(info)}</span>`}</button>
   ${open?`<button class="swap" data-replace="${id}">Remplacer</button>`:''}${more}<button class="gear" aria-label="Afficher ou masquer les réglages" data-expand="${id}">${arrow}</button></div>${actions}
   ${open?`<div class="rx-body"><div class="params">${inputs(fields)}</div>
   <div class="extras"><label><input type="checkbox" data-both="${id}" ${p.side==='Bilatéral'?'checked':''}> Des deux côtés</label>
   <button data-extra="${id}">${extra.has(id)?'−':'+'} Paramètres${other.some(([k])=>p[k])?' •':''}</button>
   <button data-notes="${id}">${notesOpen.has(id)?'−':'+'} Note${item.notes?' •':''}</button></div>
   ${extra.has(id)?`<div class="params secondary">${inputs(other)}</div>`:''}
   ${notesOpen.has(id)?note:''}</div>`:''}</article>`;
 }
 $('program-list').innerHTML=state.program.map((x,i,a)=>card(x,i,a)).join('')||'<div class="empty">Choisis un exercice dans la bibliothèque ou ajoute un circuit.</div>';
}
function searchText(value){return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').replace(/[’']/g,' ');}
function matchesSearch(text,query){const hay=searchText(text);return searchText(query).trim().split(/\s+/).filter(Boolean).every(word=>hay.includes(word));}
function renderLibrary(){const visible=state.library.filter(ex=>matchesSearch([ex.name,ex.category,ex.instructions].join(' '),$('library-search').value));$('library-search-count').textContent=visible.length+' exercice(s) trouvé(s)';$('library-grid').innerHTML=visible.length?visible.map(ex=>`<article class="panel library-card">${cardImages(ex)}<div class="library-body"><span class="eyebrow">${esc(ex.category)} · ${ex.images.length} image${ex.images.length>1?'s':''}</span><h2>${esc(ex.name)}</h2><p>${esc(ex.instructions||'Pas encore de consigne.')}</p><div class="library-actions"><button type="button" class="btn btn-outline" data-edit="${esc(ex.id)}">Modifier</button><button type="button" class="btn btn-danger" data-delete="${esc(ex.id)}">Supprimer</button></div></div></article>`).join(''):'<div class="empty"><h3>Aucun exercice trouvé</h3><p>Modifie la recherche ou crée un nouvel exercice.</p></div>';}
function renderTemplates(){const visible=state.templates.filter(t=>($('template-kind-filter').value==='all'||(t.kind||'program')===$('template-kind-filter').value)&&matchesSearch([t.name,t.general?.note,...exercises(t.program).map(p=>findExercise(p.exerciseId)?.name||'')].join(' '),$('template-search').value));$('template-search-count').textContent=visible.length+' programme(s) trouvé(s)';$('template-grid').innerHTML=visible.length?visible.map(t=>`<article class="panel template-card"><div class="template-header"><h2>${esc(t.name)}</h2><span class="count">${t.kind==='model'?'Modèle':'Programme'}</span><span class="count">${exercises(t.program).length} exercice${exercises(t.program).length>1?'s':''}</span></div><p>${exercises(t.program).slice(0,4).map(p=>esc(findExercise(p.exerciseId)?.name||'Exercice supprimé')).join(' · ')}${exercises(t.program).length>4?'…':''}</p><div class="template-actions"><button type="button" class="btn btn-outline" data-template-preview="${esc(t.id)}">Aperçu</button><button type="button" class="btn btn-outline" data-template-pdf="${esc(t.id)}">Télécharger le PDF</button><button type="button" class="btn btn-outline" data-template-share="${esc(t.id)}">Partager le PDF</button><button type="button" class="btn btn-primary" data-template-load="${esc(t.id)}">Utiliser une copie</button><button type="button" class="btn btn-outline" data-template-edit="${esc(t.id)}">Modifier</button><button type="button" class="btn btn-outline" data-template-duplicate="${esc(t.id)}">Dupliquer</button><button type="button" class="btn btn-quiet" data-template-rename="${esc(t.id)}">Renommer</button><button type="button" class="btn btn-danger" data-template-delete="${esc(t.id)}">Supprimer</button></div></article>`).join(''):'<div class="empty"><h3>Aucun programme trouvé</h3><p>Modifie la recherche ou enregistre un programme depuis Prescription.</p></div>';}
function refresh(){renderFilters();renderCatalog();renderProgram();renderLibrary();renderTemplates();renderDefinitions();}
function view(name){if(replacing){replacing=null;renderProgram()}document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+name));document.querySelectorAll('[data-nav]').forEach(n=>n.classList.toggle('active',n.dataset.nav===name));$('topbar-title').textContent=({prescription:'Prescription d’exercices',templates:'Mes programmes',library:'Bibliothèque',definitions:'Définitions',backup:'Sauvegardes',help:'Mode d’emploi'})[name]||'KinéFiches';window.scrollTo(0,0);}
function openExercise(id){const ex=id?findExercise(id):null;editId=ex?.id||null;editStages=ex?ex.images.map(x=>({...x})):[];$('editor-title').textContent=ex?'Modifier un exercice':'Ajouter un exercice';$('edit-name').value=ex?.name||'';$('edit-category').value=ex?.category||'';$('edit-instructions').value=ex?.instructions||'';$('edit-sets').value=ex?.defaults?.sets??'3';$('edit-reps').value=ex?.defaults?.reps??'10';$('edit-rest').value=ex?.defaults?.rest??'';$('edit-image-input').value='';renderStages();$('editor-dialog').showModal();}
function renderStages(){$('edit-stages').innerHTML=editStages.length?editStages.map((x,i)=>`<div class="edit-stage"><img src="${safeImage(x.src)}" alt="Étape ${i+1}"><label>Étape ${i+1}<input type="text" data-stage-label="${i}" maxlength="120" value="${esc(x.label)}"></label><div class="edit-stage-tools"><button type="button" class="icon-button" data-stage-move="up" data-stage-index="${i}" title="Monter">↑</button><button type="button" class="icon-button" data-stage-move="down" data-stage-index="${i}" title="Descendre">↓</button><button type="button" class="icon-button" data-stage-delete="${i}" title="Supprimer">×</button></div></div>`).join(''):'<p class="field-help">Aucune image. Tu peux en ajouter maintenant ou plus tard.</p>';}
function resizeImage(file){return new Promise((resolve,reject)=>{if(!file.type.startsWith('image/')||file.size>20*1024*1024){reject(Error('Image invalide ou supérieure à 20 Mo.'));return;}const url=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(url);const sc=Math.min(1,1150/Math.max(im.naturalWidth,im.naturalHeight)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(im.naturalWidth*sc));canvas.height=Math.max(1,Math.round(im.naturalHeight*sc));const cx=canvas.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,canvas.width,canvas.height);cx.drawImage(im,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/jpeg',.8));};im.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Impossible de lire cette image.'));};im.src=url;});}
function saveExercise(e){e.preventDefault();const name=$('edit-name').value.trim(),category=$('edit-category').value.trim();if(!name||!category){announce('Saisis un nom et une catégorie.');return;}const old=editId?findExercise(editId):null,defaults=old?cleanParams(old.defaults):blankParams();defaults.sets=$('edit-sets').value;defaults.reps=$('edit-reps').value;defaults.rest=$('edit-rest').value;defaults.rir='';const ex={id:editId||uid(),name,category,instructions:$('edit-instructions').value.trim(),favorite:!!old?.favorite,images:editStages.map(x=>({...x})),defaults};if(old)state.library[state.library.findIndex(x=>x.id===editId)]=ex;else state.library.push(ex);$('editor-dialog').close();refresh();persist();announce(old?'Exercice modifié.':'Exercice ajouté.');}
function renderEditing(){
 const t=state.templates.find(t=>t.id===state.editingId);
 $('editing-name').textContent=t?'Modification '+(t.kind==='model'?'du modèle : ':'du programme : ')+t.name:'Nouvelle fiche';
 $('save-changes').hidden=!t;
 $('editing-name').hidden=!t;
 $('quick-save').dataset.action=t?'save-changes':'save-template';
 $('save-copy').textContent=t?'Enregistrer une copie':'Enregistrer ce programme';
}
function openTemplateSave(kind='program'){
 if(!exercises(state.program).length){announce('Ajoute au moins un exercice.');return;}
 const t=state.templates.find(t=>t.id===state.editingId);
 $('template-name').value=t?t.name+' — copie':'';
 $('save-kind').value=kind;
 $('template-dialog').showModal();$('template-name').focus();
}
function saveTemplate(e){
 e.preventDefault();const name=$('template-name').value.trim();if(!name||!exercises(state.program).length)return;
 const t={id:uid(),name,kind:$('save-kind').value==='model'?'model':'program',program:structuredClone(state.program),general:{note:$('general-note').value}};
 state.templates.push(t);state.editingId=t.id;
 $('template-dialog').close();renderTemplates();renderEditing();persist();announce(t.kind==='model'?'Modèle enregistré.':'Programme enregistré.');
}
function saveChanges(){
 const t=state.templates.find(t=>t.id===state.editingId);if(!t)return;
 if(!exercises(state.program).length){announce('Ajoute au moins un exercice avant d’enregistrer.');return;}
 t.program=structuredClone(state.program);t.general={note:$('general-note').value};
 renderTemplates();persist();announce('Modifications enregistrées.');
}
function loadSaved(id,editing=false){
 const t=state.templates.find(t=>t.id===id);if(!t)return;
 if(state.program.length&&!confirm('Remplacer la fiche en cours ? Les programmes enregistrés restent conservés.'))return;
 state.program=t.program.map(x=>cleanBlock(x,new Set(state.library.map(e=>e.id)))).filter(Boolean);
 state.general={note:t.general?.note||''};state.editingId=editing?t.id:null;
 $('general-note').value=state.general.note;renderProgram();persist();view('prescription');pane('selected');
 announce(editing?'Modifie la fiche puis appuie sur « Enregistrer les modifications ».':'Copie chargée : l’original reste conservé.');
}
function duplicateSaved(id,model=false){
 const t=state.templates.find(t=>t.id===id);if(!t)return;
 const name=prompt(model?'Nom du modèle :':'Nom de la copie :',t.name+(model?' — modèle':' — copie'));
 if(!name?.trim())return;
 const copy=structuredClone(t);copy.id=uid();copy.name=name.trim().slice(0,90);copy.kind=model?'model':(t.kind||'program');copy.program.forEach(x=>x.id=uid());
 state.templates.push(copy);$('template-kind-filter').value='all';$('template-search').value='';renderTemplates();persist();announce(model?'Modèle créé.':'Programme dupliqué.');
}

let makingPdf=false;
async function printProgram(){
 if(makingPdf)return;
 if(!exercises(state.program).length){announce('Ajoute au moins un exercice avant de créer le PDF.');view('prescription');return;}
 makingPdf=true;
 const buttons=[...document.querySelectorAll('[data-action="print"]')];
 buttons.forEach(b=>{b.disabled=true;b.textContent='Création du PDF…';});
 try{
   const output=await window.KinePDF.exportPrescription(state.program,state.library,$('general-note').value);
   announce('PDF téléchargé : '+output.pages+' page'+(output.pages>1?'s':'')+'.');
 }catch(e){console.error(e);announce('Erreur PDF : '+e.message);}
 finally{makingPdf=false;buttons.forEach(b=>{b.disabled=false;b.textContent='Télécharger le PDF';});}
}
let previewResult=null,previewRequest=0;
function closePreview(){previewRequest++;$('preview-dialog').close();$('preview-pages').replaceChildren();previewResult=null;}
function previewCurrent(){
 if(!exercises(state.program).length){announce('Ajoute un exercice pour voir l’aperçu.');return;}
 return previewProgram({name:'Fiche en cours',program:state.program,general:{note:$('general-note').value}},'Programme_exercices');
}
async function previewProgram(t,filename=t?.name){
 if(!t)return;
 const request=++previewRequest;previewResult=null;
 $('preview-title').textContent=t.name;$('preview-pages').textContent='Préparation de l’aperçu…';$('preview-download').disabled=true;
 if(!$('preview-dialog').open)$('preview-dialog').showModal();
 try{const output=await window.KinePDF.exportPrescription(structuredClone(t.program),structuredClone(state.library),t.general?.note||'',{download:false});
 if(request!==previewRequest||!$('preview-dialog').open)return;
 previewResult={pdf:output.pdf,name:filename};$('preview-pages').replaceChildren();
 output.canvases.forEach((canvas,i)=>{const figure=document.createElement('figure'),caption=document.createElement('figcaption');caption.textContent='Page '+(i+1)+' / '+output.pages;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Page '+(i+1)+' du programme '+t.name);figure.append(caption,canvas);$('preview-pages').append(figure);});$('preview-download').disabled=false;
 }catch(e){if(request===previewRequest)$('preview-pages').textContent='Aperçu indisponible : '+e.message;}
}
async function downloadTemplate(id,button){const t=state.templates.find(t=>t.id===id);if(!t||button.disabled)return;button.disabled=true;try{await window.KinePDF.exportPrescription(structuredClone(t.program),structuredClone(state.library),t.general?.note||'',{filename:t.name});announce('PDF téléchargé.');}catch(e){announce('Erreur PDF : '+e.message);}finally{button.disabled=false;}}
async function blobData(blob){return await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob);});}
async function exportBackup(){const copy=structuredClone(state);let embedded=0,missing=0;for(const ex of copy.library){for(const im of ex.images){if(im.src.startsWith('assets/')){try{const res=await fetch(im.src);if(!res.ok)throw Error('missing');im.src=await blobData(await res.blob());embedded++;}catch(err){missing++;}}}}if(missing){announce('Certaines images n’ont pas pu être ajoutées : sauvegarde annulée.');return;}const data={format:'KineFichesBackup',version:3,circuits:true,textParams:true,exportedAt:new Date().toISOString(),library:copy.library,program:copy.program,templates:copy.templates,definitions:copy.definitions,general:copy.general,editingId:copy.editingId};const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='KineFiches_sauvegarde_'+isoDate()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);announce(`Sauvegarde exportée : ${copy.library.length} exercices, ${copy.templates.length} programmes.`);}
async function importBackup(file){if(!file)return;try{if(file.size>120*1024*1024)throw Error('Le fichier est trop volumineux.');const d=JSON.parse(await file.text());if(d.format!=='KineFichesBackup'||![1,2,3].includes(d.version)||!Array.isArray(d.library)||d.library.length>500)throw Error('Format de sauvegarde invalide.');const next=normalize(d);if(next.library.length!==d.library.length)throw Error('Des exercices sont invalides.');if(new Set(next.library.map(x=>x.id)).size!==next.library.length)throw Error('Identifiants en double.');if(!confirm(`Importer ${next.library.length} exercices et ${next.templates.length} programmes ?\n\nLes données actuelles de cet appareil seront remplacées. Fais une sauvegarde avant si nécessaire.`))return;state=next;$('general-note').value=state.general.note;refresh();persist();view('library');announce('Sauvegarde importée.');}catch(e){announce('Import impossible : '+e.message);}finally{$('backup-file').value='';}}
function onClick(e){const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.definitionAction){definitionAction(d.definitionAction,d.definitionId);return;}if(d.templateEdit){loadSaved(d.templateEdit,true);return;}if(d.templateDuplicate){duplicateSaved(d.templateDuplicate);return;}if(d.templatePreview){previewProgram(state.templates.find(t=>t.id===d.templatePreview));return;}if(d.templateShare){shareProgram(d.templateShare,b);return;}if(d.templatePdf){downloadTemplate(d.templatePdf,b);return;}if(d.nav){view(d.nav);return;}if(builderClick(d))return;if(d.edit){openExercise(d.edit);return;}if(d.delete){const ex=findExercise(d.delete);if(!ex||!confirm(`Supprimer « ${ex.name} » ?\nIl sera également retiré des fiches et programmes enregistrés.`))return;state.library=state.library.filter(x=>x.id!==ex.id);state.program=withoutExercise(state.program,ex.id);state.templates.forEach(t=>t.program=withoutExercise(t.program,ex.id));refresh();persist();announce('Exercice supprimé.');return;}if(d.stageDelete!==undefined){editStages.splice(Number(d.stageDelete),1);renderStages();return;}if(d.stageMove){const ix=Number(d.stageIndex),jx=ix+(d.stageMove==='up'?-1:1);if(jx>=0&&jx<editStages.length){[editStages[ix],editStages[jx]]=[editStages[jx],editStages[ix]];renderStages();}return;}if(d.templateLoad){loadSaved(d.templateLoad);return;}if(d.templateRename){const t=state.templates.find(x=>x.id===d.templateRename);if(!t)return;const name=prompt('Nouveau nom du programme :',t.name);if(name===null)return;if(!name.trim()){announce('Le nom ne peut pas être vide.');return;}t.name=name.trim().slice(0,90);renderEditing();renderTemplates();persist();return;}if(d.templateDelete){const t=state.templates.find(x=>x.id===d.templateDelete);if(!t||!confirm(`Supprimer le programme « ${t.name} » ?`))return;state.templates=state.templates.filter(x=>x.id!==t.id);if(state.editingId===t.id)state.editingId=null;renderEditing();renderTemplates();persist();return;}switch(d.action){case 'new-definition':openDefinition();break;case 'close-definition':$('definition-dialog').close();break;case 'close-copy':$('copy-dialog').close();break;case 'preview-current':previewCurrent();break;case 'close-preview':closePreview();break;case 'download-preview':if(previewResult)window.KinePDF.savePDF(previewResult.pdf,previewResult.name);break;case 'clear-program':if(state.program.length&&confirm('Vider la fiche en cours ?')){state.program=[];state.editingId=null;state.general.note='';$('general-note').value='';renderProgram();persist();}break;case 'print':printProgram();break;case 'share-pdf':shareProgram(null,b);break;case 'retry-share':sendPreparedShare();break;case 'download-share':if(preparedShare)window.KinePDF.savePDF(preparedShare.pdf,preparedShare.name);break;case 'close-share':$('share-dialog').close();preparedShare=null;break;case 'new-exercise':openExercise(null);break;case 'close-editor':$('editor-dialog').close();break;case 'save-template':openTemplateSave();break;case 'save-model':openTemplateSave('model');break;case 'save-changes':saveChanges();break;case 'close-template':$('template-dialog').close();break;case 'export-backup':exportBackup();break;case 'import-backup':$('backup-file').click();break;}}
function onInput(e){const target=e.target;if(target.id==='definition-search'){renderDefinitions();return;}if(target.id==='library-search'){renderLibrary();return;}if(target.id==='template-search'||target.id==='template-kind-filter'){renderTemplates();return;}if(target.dataset.param){const it=findItem(target.dataset.item);if(it){it.params[target.dataset.param]=target.value;
 if(it.items){
  const summary=target.closest('.rounds').querySelector('.group-title span:last-child');
  summary.textContent=summary.title=circuitInfo(it);
 }
 if(target.dataset.param==='side'){
  const box=target.closest('.rx-body').querySelector('[data-both]');box.checked=target.value==='Bilatéral';
 }
 persist();}return;}if(target.dataset.note){const it=findItem(target.dataset.note);if(it){it.notes=target.value;persist();}return;}if(target.dataset.stageLabel!==undefined){const im=editStages[Number(target.dataset.stageLabel)];if(im)im.label=target.value;return;}if(target.id==='exercise-search'||target.id==='category-filter'){renderCatalog();return;}if(target.id==='general-note'){state.general.note=target.value;showNote();persist();return;}}
function updateOnline(){const cached=!!navigator.serviceWorker?.controller;$('connection-status').textContent=(navigator.onLine?'En ligne':'Hors ligne')+(cached?' · prêt hors ligne':' · cache à vérifier');$('status-dot').classList.toggle('no-offline',!cached);}
async function init(){bindBuilder();try{db=await openDB();const found=await dbGet();state=found&&Array.isArray(found.library)?normalize(found):DEFAULT_STATE();await dbPut();}catch(e){storageReady=false;announce('Stockage local indisponible. Pense à exporter une sauvegarde.');}
 $('preview-dialog').addEventListener('cancel',e=>{e.preventDefault();closePreview();});$('preview-dialog').addEventListener('click',e=>{if(e.target===$('preview-dialog'))closePreview();});$('general-note').value=state.general.note||'';document.addEventListener('click',onClick);document.addEventListener('input',onInput);$('category-filter').addEventListener('change',renderCatalog);$('template-kind-filter').addEventListener('change',renderTemplates);$('exercise-editor').addEventListener('submit',saveExercise);$('template-form').addEventListener('submit',saveTemplate);$('definition-form').addEventListener('submit',saveDefinition);
 $('edit-image-input').addEventListener('change',async e=>{const files=[...e.target.files].slice(0,20);if(editStages.length+files.length>20){announce('20 images maximum par exercice.');e.target.value='';return;}for(const f of files){try{editStages.push({src:await resizeImage(f),label:'Étape '+(editStages.length+1)});}catch(err){announce(err.message);}}renderStages();e.target.value='';});$('backup-file').addEventListener('change',e=>importBackup(e.target.files[0]));for(const id of ['editor-dialog','template-dialog','definition-dialog','copy-dialog'])$(id).addEventListener('click',e=>{if(e.target===$(id))$(id).close();});window.addEventListener('online',updateOnline);window.addEventListener('offline',updateOnline);refresh();saved(storageReady?'Enregistré sur cet appareil':'Stockage indisponible');updateOnline();if('serviceWorker' in navigator&&location.protocol.startsWith('http')){try{await navigator.serviceWorker.register('./service-worker.js');await navigator.serviceWorker.ready;updateOnline();}catch(e){console.warn('Mode hors ligne non initialisé',e);}}}
window.addEventListener('DOMContentLoaded',init);

// Keep the prepared PDF for a fresh user gesture if rendering outlasts activation.
let preparedShare=null,sharingPdf=false;
function shareFallback(message,supported=true){
 $('share-message').textContent=message;$('share-retry').hidden=!supported;
 if(!$('share-dialog').open)$('share-dialog').showModal();
}
async function sendPreparedShare(){
 if(!preparedShare||sharingPdf)return;
 const data=preparedShare;
 if(!data.file||!navigator.share||!navigator.canShare||!navigator.canShare({files:[data.file]})){
  shareFallback('Le partage de fichiers n’est pas disponible dans ce navigateur. Télécharge le PDF, puis partage-le depuis tes fichiers.',false);return;
 }
 sharingPdf=true;$('share-retry').disabled=true;
 try{
  await navigator.share({files:[data.file]});
  $('share-dialog').close();preparedShare=null;
  announce('PDF transmis au menu de partage.');
 }catch(error){
  if(error.name==='AbortError'){$('share-dialog').close();preparedShare=null;announce('Partage annulé.');}
  else shareFallback('Ton PDF est prêt. Appuie sur « Ouvrir le partage » pour réessayer, ou télécharge-le.');
 }finally{sharingPdf=false;$('share-retry').disabled=false;}
}
async function shareProgram(id,button){
 if(sharingPdf||shareProgram.busy)return;
 const t=id?state.templates.find(t=>t.id===id):null;
 if(id&&!t)return;
 const program=structuredClone(t?t.program:state.program);
 if(!exercises(program).length){announce('Ajoute au moins un exercice avant de partager le PDF.');return;}
 const library=structuredClone(state.library),note=t?(t.general?.note||''):$('general-note').value;
 shareProgram.busy=true;const label=button.textContent;button.disabled=true;button.textContent='Préparation du PDF…';
 try{
  const result=await window.KinePDF.exportPrescription(program,library,note,{download:false});
  // A neutral filename avoids exposing an internal program label to the recipient.
  preparedShare={pdf:result.pdf,name:'Programme_exercices_Jules_Louis',file:typeof File==='function'?new File([result.pdf],'Programme_exercices_Jules_Louis.pdf',{type:'application/pdf'}):null};
  await sendPreparedShare();
 }catch(error){announce('Impossible de préparer le PDF : '+error.message);}
 finally{shareProgram.busy=false;button.disabled=false;button.textContent=label;}
}

// Definitions are reusable text; only explicit additions enter a prescription.
let definitionEditId=null;
function cleanDefinition(v){
 if(!v||typeof v!=='object'||!String(v.title||'').trim()||!String(v.text||'').trim())return null;
 return {id:String(v.id||uid()).slice(0,120),title:String(v.title).trim().slice(0,120),text:String(v.text).trim().slice(0,1200)};
}
function renderDefinitions(){
 const visible=state.definitions.filter(d=>matchesSearch(d.title+' '+d.text,$('definition-search').value));
 $('definition-count').textContent=visible.length+' définition(s)';
 $('definition-grid').innerHTML=visible.length?visible.map(d=>`<article class="panel definition-card"><h2>${esc(d.title)}</h2><p>${esc(d.text)}</p><div class="definition-actions"><button type="button" class="btn btn-outline" data-definition-action="copy" data-definition-id="${esc(d.id)}">Copier</button><button type="button" class="btn btn-primary" data-definition-action="append" data-definition-id="${esc(d.id)}">Ajouter aux recommandations</button><button type="button" class="btn btn-quiet" data-definition-action="edit" data-definition-id="${esc(d.id)}">Modifier</button><button type="button" class="btn btn-danger" data-definition-action="delete" data-definition-id="${esc(d.id)}">Supprimer</button></div></article>`).join(''):'<div class="empty"><h3>Aucune définition trouvée</h3><p>Modifie la recherche ou ajoute une définition.</p></div>';
}
function openDefinition(id){
 const d=state.definitions.find(x=>x.id===id);definitionEditId=d?.id||null;
 if(!d&&state.definitions.length>=200){announce('Maximum 200 définitions.');return;}
 $('definition-dialog-title').textContent=d?'Modifier la définition':'Nouvelle définition';
 $('definition-title').value=d?.title||'';$('definition-text').value=d?.text||'';
 $('definition-dialog').showModal();$('definition-title').focus();
}
function saveDefinition(e){
 e.preventDefault();const d=cleanDefinition({id:definitionEditId||uid(),title:$('definition-title').value,text:$('definition-text').value});
 if(!d){announce('Complète le titre et la définition.');return;}
 const i=state.definitions.findIndex(x=>x.id===definitionEditId);
 if(i>=0)state.definitions[i]=d;else {if(state.definitions.length>=200)return;state.definitions.push(d);}
 $('definition-dialog').close();$('definition-search').value='';renderDefinitions();persist();announce('Définition enregistrée.');
}
async function definitionAction(action,id){
 const d=state.definitions.find(x=>x.id===id);if(!d)return;
 if(action==='edit'){openDefinition(id);return;}
 if(action==='delete'){
  if(!confirm('Supprimer « '+d.title+' » ? Les textes déjà ajoutés aux programmes seront conservés.'))return;
  state.definitions=state.definitions.filter(x=>x.id!==id);renderDefinitions();persist();return;
 }
 const text=d.title+' : '+d.text;
 if(action==='copy'){
  try{await navigator.clipboard.writeText(text);announce('Définition copiée.');}
  catch(e){$('copy-text').value=text;$('copy-dialog').showModal();$('copy-text').focus();$('copy-text').select();}
  return;
 }
 if(action==='append'){
  const current=$('general-note').value;
  if(current.includes(text)){announce('Cette définition est déjà dans les recommandations.');return;}
  const next=current+(current?'\n\n':'')+text;
  if(next.length>NOTE_LIMIT){announce('Recommandations trop longues : raccourcis le texte avant cet ajout.');return;}
  state.general.note=next;$('general-note').value=next;showNote();persist();
  announce('Définition ajoutée aux recommandations de la fiche en cours.');
 }
}
