/* PDF A4 autonome (aucune dépendance, aucune fenêtre d'impression). */
'use strict';
(function(){
const W=210,H=297,M=10.8,CW=W-2*M,FOOT=284,LIMIT=279.5,SCALE=9.5;
const NAVY='#263d58',INK='#202c3a',MUTED='#65768a',LINE='#bbc9d6',LIGHT='#e0e6ec';
const FONT="Aptos, 'Aptos Display', 'Segoe UI', Carlito, Calibri, Arial, sans-serif";
const styles={title:[4.27,500,5.02,NAVY],body:[3.30,400,4.10,INK],note:[3.23,400,4,INK],reco:[3.52,400,4.35,INK],label:[2.87,400,3.65,MUTED],value:[3.4,400,4.1,INK]};
const nonempty=v=>v!==undefined&&v!==null&&String(v).trim()!=='';
const s=v=>String(v??'').trim();
function font(c,k){const a=styles[k];c.font=`${a[1]} ${a[0]}px ${FONT}`;c.textBaseline='top';c.textAlign='left';c.fillStyle=a[3];}
function wrap(c,text,width,k){font(c,k);const out=[];for(const paragraph of String(text||'').split(/\r?\n/)){if(!paragraph.trim()){out.push('');continue;}let current='';for(const token of paragraph.trim().split(/\s+/)){let word='';const chunks=[];for(const ch of token){if(word&&c.measureText(word+ch).width>width){chunks.push(word);word=ch;}else word+=ch;}if(word)chunks.push(word);for(const chunk of chunks){const next=current?current+' '+chunk:chunk;if(current&&c.measureText(next).width>width){out.push(current);current=chunk;}else current=next;}}out.push(current);}return out;}
function drawLines(c,lines,x,y,k){font(c,k);for(const line of lines){if(line)c.fillText(line,x,y);y+=styles[k][2];}return y;}
function rounded(c,x,y,w,h,r=2.8){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);}
function blankPage(){const p=document.createElement('canvas');p.width=Math.round(W*SCALE);p.height=Math.round(H*SCALE);const c=p.getContext('2d',{alpha:false});c.scale(p.width/W,p.height/H);c.fillStyle='#fff';c.fillRect(0,0,W,H);return {p,c};}
function imgContain(c,img,x,y,w,h){const k=Math.min(w/img.naturalWidth,h/img.naturalHeight),iw=img.naturalWidth*k,ih=img.naturalHeight*k;c.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih);}
function stages(c,photos,x,y,w,h){if(!photos.length)return;
 const portrait=photos.every(p=>p.naturalHeight>p.naturalWidth),gap=1.2*IMAGE_SCALE;
 if(portrait){const iw=(w-gap*(photos.length-1))/photos.length;photos.forEach((p,i)=>imgContain(c,p,x+i*(iw+gap),y,iw,h));}
 else {const ih=(h-gap*(photos.length-1))/photos.length;photos.forEach((p,i)=>imgContain(c,p,x,y+i*(ih+gap),w,ih));}
}
function tableValues(p){p=p||{};let arr=[];if(nonempty(p.sets))arr.push(['Séries',s(p.sets)]);
 for(const [key,label] of [['reps','Répétitions'],['duration','Durée'],['hold','Maintien'],['tempo','Tempo'],['side','Côté']])if(nonempty(p[key]))arr.push([label,s(p[key])]);
 if(nonempty(p.rest))arr.push(['Repos',s(p.rest)]);
 if(nonempty(p.rir))arr.push(['RIR',s(p.rir)]);
 if(nonempty(p.rpe))arr.push(['RPE (0–10)',s(p.rpe)]);
 if(nonempty(p.load))arr.push(['Charge',s(p.load)]);return arr;
}
function rows(values){
 const result=[],size=Math.ceil(values.length/Math.ceil(values.length/5));
 for(let i=0;i<values.length;i+=size)result.push(values.slice(i,i+size));
 return result;
}
function tableLayout(c,values,w){
 if(values.length>5)return {height:rows(values).reduce((h,r)=>h+tableLayout(c,r,w).height+1,0)-1};

 if(!values.length)return {height:0,lines:[],width:0};
 const width=w/values.length,lines=values.map(v=>wrap(c,v[1],width-3,'value'));
 return {width,lines,height:6.9+3.2+Math.max(...lines.map(l=>l.length))*styles.value[2]};
}
function table(c,values,x,y,w){
 if(values.length>5)return rows(values).reduce((q,r)=>table(c,r,x,q,w)+1,y)-1;

 if(!values.length)return y;
 const layout=tableLayout(c,values,w),h=layout.height;
 c.lineWidth=.18;c.strokeStyle=LINE;rounded(c,x,y,w,h,1.7);c.stroke();c.beginPath();c.moveTo(x,y+6.9);c.lineTo(x+w,y+6.9);c.stroke();
 values.forEach(([label],i)=>{const px=x+i*layout.width;if(i){c.beginPath();c.moveTo(px,y);c.lineTo(px,y+h);c.stroke();}font(c,'label');c.textAlign='center';c.fillText(label,px+layout.width/2,y+1.2);drawLines(c,layout.lines[i],px+1.5,y+8.5,'value');});return y+h;
}
// Scale both dimensions of the original V9 image area, including the space between steps.
const IMAGE_SCALE=1.25,IMG_PAD=1,IMG_H=66.5*IMAGE_SCALE;
const CARD_H=IMG_H+2*IMG_PAD,GAP=1.8,PAD=3.1,IMG_W=54*IMAGE_SCALE,IMG_X=M+PAD,DIV=IMG_X+IMG_W+2.6,TX=DIV+4.2,TW=W-M-PAD-TX;
function height(b){return Math.max(CARD_H,PAD*2+b.t.length*5.02+2.1+b.i.length*4.1+(b.p.length?4.2+b.ph:0)+(b.n.length?3.5+b.n.length*4:0));}
function paint(c,b,y,step){const h=height(b);c.strokeStyle=LINE;c.lineWidth=.24;rounded(c,M,y,CW,h,3);c.stroke();c.strokeStyle=LIGHT;c.lineWidth=.18;c.beginPath();c.moveTo(DIV,y+PAD);c.lineTo(DIV,y+h-PAD);c.stroke();stages(c,b.images,IMG_X,y+(h-IMG_H)/2,IMG_W,IMG_H);
 c.save();
 const cx=TX+3.1,cy=y+PAD+2.35;
 c.beginPath();c.arc(cx,cy,3.1,0,Math.PI*2);
 c.fillStyle='#f3f8fe';c.fill();c.lineWidth=.24;c.strokeStyle='#93b7d9';c.stroke();
 c.fillStyle='#255d92';c.textAlign='center';c.textBaseline='middle';
 c.font='500 '+(step>99?2.8:3.9)+'px '+FONT;c.fillText(String(step),cx,cy);
 c.restore();
 let q=drawLines(c,b.t,TX+8.5,y+PAD,'title')+2.1;q=drawLines(c,b.i,TX,q,'body');if(b.p.length){q+=4.2;q=table(c,b.p,TX,q,TW);}if(b.n.length){q+=3.5;q=drawLines(c,b.n,TX,q,'note');}if(q>y+h-PAD+.4)throw Error('Mise en page du texte trop chargée.');return h;}
function footer(c){c.strokeStyle=LINE;c.lineWidth=.20;c.beginPath();c.moveTo(M,FOOT);c.lineTo(W-M,FOOT);c.stroke();c.save();c.font=`italic 3.35px ${FONT}`;c.fillStyle=MUTED;c.textBaseline='top';c.textAlign='right';c.fillText('Exercices prescrits par Jules Louis',W-M,FOOT+3);c.restore();}
function blocks(c,ex,item,images){const inst=wrap(c,ex.instructions||'',TW,'body'),note=nonempty(item.notes)?wrap(c,'Commentaire : '+s(item.notes),TW,'note'):[],params=tableValues(item.params);const result=[];let at=0;
 do{const chunk=inst.slice(at,at+23);at+=chunk.length;const last=at>=inst.length,first=result.length===0;
 const b={t:wrap(c,ex.name+(first?'':' (suite)'),TW-8.5,'title'),i:chunk,p:last?params:[],n:last?note:[],images:first?images.slice(0,2):[]};
 b.ph=tableLayout(c,b.p,TW).height;
 if(height(b)>246&&b.n.length){const all=b.n;b.n=all.slice(0,12);result.push(b);for(let j=12;j<all.length;j+=24)result.push({t:wrap(c,ex.name+' (commentaire, suite)',TW-8.5,'title'),i:[],p:[],n:all.slice(j,j+24),images:[]});}
 else result.push(b);
 }while(at<inst.length);
 for(let i=2;i<images.length;i+=2)result.push({t:wrap(c,ex.name+' (étapes suivantes)',TW-8.5,'title'),i:[],p:[],n:[],images:images.slice(i,i+2)});
 return result;
}
function bytes(src){const v=atob(src.slice(src.indexOf(',')+1)),a=new Uint8Array(v.length);for(let i=0;i<v.length;i++)a[i]=v.charCodeAt(i);return a;}
function makePDF(pages){const enc=new TextEncoder(),parts=[],offs=[0];let len=0;const add=v=>{const a=typeof v==='string'?enc.encode(v):v;parts.push(a);len+=a.length;};function object(id,head,stream){offs[id]=len;add(`${id} 0 obj\n${head}`);if(stream){add('\nstream\n');add(stream);add('\nendstream');}add('\nendobj\n');}
 add('%PDF-1.4\n%generated\n');object(1,'<< /Type /Catalog /Pages 2 0 R >>');object(2,`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_,i)=>`${3+3*i} 0 R`).join(' ')}] >>`);
 pages.forEach((p,i)=>{const id=3+3*i,jpeg=bytes(p.toDataURL('image/jpeg',.9)),code=enc.encode('q\n595.276 0 0 841.890 0 0 cm\n/Pic Do\nQ\n');object(id,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.276 841.890] /Resources << /XObject << /Pic ${id+1} 0 R >> >> /Contents ${id+2} 0 R >>`);object(id+1,`<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`,jpeg);object(id+2,`<< /Length ${code.length} >>`,code);});const xref=len,n=3+pages.length*3;add(`xref\n0 ${n}\n0000000000 65535 f \n`);for(let i=1;i<n;i++)add(`${String(offs[i]).padStart(10,'0')} 00000 n \n`);add(`trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);return new Blob(parts,{type:'application/pdf'});}
function image(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Image introuvable pour un exercice.'));img.src=src;});}
function savePDF(pdf,filename="Programme_exercices"){const link=document.createElement('a'),url=URL.createObjectURL(pdf);link.download=(String(filename).replace(/[\\/:*?"<>|]/g,'_').slice(0,100)||'Programme_exercices')+'.pdf';link.href=url;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),25000);}
async function exportPrescription(program,library,recommendation,options={}){if(!program.length)throw Error('Ajoute un exercice.');const all=[];let number=0;
 for(const block of program){
  const group=block.items;
  if(group)number++;
  const entries=group||[block];
  for(const [index,item] of entries.entries()){
   const ex=library.find(x=>x.id===item.exerciseId);
   if(!ex)continue;
   const name=ex.name;
   const header=[];
   if(group&&!index){
    const p=block.params;
    if(nonempty(p.rounds))header.push(s(p.rounds)+(s(p.rounds)==='1'?' tour':' tours'));
    if(nonempty(p.between))header.push('Repos entre exercices : '+s(p.between));
    if(nonempty(p.roundRest))header.push('Repos entre tours : '+s(p.roundRest));
    if(nonempty(block.notes))header.push('Consignes : '+s(block.notes).replace(/\s+/g,' '));
   }
   all.push({rawName:ex.name,group,number,ex:{...ex,name},item,header:header.length?'Circuit '+number+'  ·  '+header.join('   /   '):'',images:await Promise.all((ex.images||[]).map(i=>image(i.src)))});
  }
 }
 if(!all.length)throw Error('Aucun exercice à exporter.');
 const pages=[];let page=blankPage(),c=page.c,y=11.7;pages.push(page.p);function next(){footer(c);page=blankPage();c=page.c;pages.push(page.p);y=11.7;}
 const shortNote='Recommandation : '+s(recommendation);
 if(nonempty(recommendation)&&wrap(c,shortNote,CW,'reco').length===1){
   drawLines(c,[shortNote],M,9,'reco');
   c.strokeStyle=LIGHT;c.lineWidth=.22;c.beginPath();c.moveTo(M,16.5);c.lineTo(W-M,16.5);c.stroke();y=20;
 }else if(nonempty(recommendation)){font(c,'title');c.fillText('Recommandation :',M,y);y+=5.8;const lines=wrap(c,recommendation,CW,'reco');for(const t of lines){if(y+styles.reco[2]>LIMIT-7)next();drawLines(c,[t],M,y,'reco');y+=styles.reco[2];}y+=6;c.strokeStyle=LIGHT;c.lineWidth=.22;c.beginPath();c.moveTo(M,y);c.lineTo(W-M,y);c.stroke();y+=7.2;}else y=14;
// Tableau de séance : une étape par circuit ou exercice indépendant.
function summary(){
 const reps=all.some(a=>nonempty(a.item.params?.reps));
 const duration=all.some(a=>nonempty(a.item.params?.duration));
 const fields=[
  ['Séries',p=>s(p.sets),14],
  [reps&&duration?'Répétitions\n/ durée':reps?'Répétitions':'Durée',p=>[s(p.reps),s(p.duration)].filter(Boolean).join(' / '),24],
  ['Charge',p=>s(p.load),18],['Repos',p=>s(p.rest),19],
  ['RPE',p=>s(p.rpe),12],['RIR',p=>s(p.rir),12],
  ['Maintien',p=>s(p.hold),19],['Tempo',p=>s(p.tempo),16],['Côté',p=>s(p.side),15]
 ].filter(([,get])=>all.some(a=>get(a.item.params||{})));
 const kind=fields.length>7?'note':'reco',lh=styles[kind][2];
 font(c,kind);
 const sizes=fields.map(([,get,min])=>Math.max(min,Math.min(31,Math.max(...all.map(a=>c.measureText(get(a.item.params||{})).width))+3)));
 const total=sizes.reduce((a,b)=>a+b,0);
 const space=Math.min(CW-48,Math.max(CW*.5,total));
 const widths=sizes.map(w=>w*space/total);
 widths.unshift(fields.length?CW-space:CW);
 function line(values,bg,step,wide=false){
  const ws=wide?[CW]:widths;
  const cells=values.map((v,i)=>wrap(c,v,ws[i]-(i?2.4:12),kind));
  const h=Math.max(7.5,Math.max(...cells.map(a=>a.length))*lh+3);
  return {h,paint(){
   c.save();c.fillStyle=bg;c.fillRect(M,y,CW,h);
   let x=M;
   cells.forEach((lines,i)=>{
    c.strokeStyle='#dce6ee';c.lineWidth=.16;c.strokeRect(x,y,ws[i],h);
    font(c,kind);c.textAlign=i?'center':'left';
    c.fillStyle=bg==='#153451'?'white':'#203444';
    lines.forEach((v,j)=>c.fillText(v,i?x+ws[i]/2:x+10,y+(h-lines.length*lh)/2+j*lh));
    x+=ws[i];
   });
   if(step){
    c.beginPath();c.arc(M+5,y+h/2,2.55,0,Math.PI*2);
    c.fillStyle='#f3f8fe';c.fill();c.lineWidth=.21;c.strokeStyle='#93b7d9';c.stroke();
    c.fillStyle='#255d92';c.textAlign='center';c.textBaseline='middle';
    c.font='500 '+(step>99?2.3:3.2)+'px '+FONT;c.fillText(String(step),M+5,y+h/2);
   }
   c.restore();y+=h;
  }};
 }
 const head=line(['Exercices',...fields.map(f=>f[0])],'#153451');
 let top;
 function outline(){
  if(!started)return;
  c.save();c.strokeStyle='#153451';c.lineWidth=.72;
  c.strokeRect(M,top,CW,y-top);c.restore();
 }
 let step=0,previous=null,started=false,band;
 for(const a of all){
  const first=!a.group||a.group!==previous;
  if(first)step++;
  if(first)band=a.group?line([a.header||'Circuit '+a.number],'#eff6fc',step,true):null;
  const row=line([a.rawName,...fields.map(([,get])=>get(a.item.params||{}))],'#ffffff',a.group?null:step);
  const gap=previous&&first?6:0;
  if(y+gap+(!started?head.h:0)+(first&&band?band.h:0)+row.h>LIMIT){
   outline();next();started=false;
  }
  if(!started){top=y;head.paint();started=true;if(band)band.paint();}
  else{
   if(gap){c.fillStyle='#3477bb';c.fillRect(M,y,CW,gap);y+=gap;}
   if(first&&band)band.paint();
  }
  a.step=step;row.paint();
  previous=a.group;
 }
 outline();y+=6;
}
summary();
 for(const {ex,item,images,header,step} of all){
  let lines=header?wrap(c,header,CW-8,'reco'):[];
  for(const b of blocks(c,ex,item,images)){
   const h=height(b),band=lines.length?lines.length*4.35+7:0;
   if(y+h+band>LIMIT)next();
   if(band){
    c.fillStyle='#e7f2fc';rounded(c,M,y,CW,band-2,2);c.fill();
    drawLines(c,lines,M+4,y+2.5,'reco');y+=band;lines=[];
   }
   if(y+h>LIMIT)next();
   if(y+h>LIMIT)throw Error('Texte trop long pour une page.');
   y+=paint(c,b,y,step)+GAP;
  }
 }
 footer(c);const pdf=makePDF(pages);if(options.download!==false)savePDF(pdf,options.filename);return {pdf,pages:pages.length,canvases:pages};}
window.KinePDF={exportPrescription,savePDF};
})();
