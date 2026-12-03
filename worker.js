/* Offline concordance. Returns literal paragraphs, never a generated ruling. */
self.window=self;
var files={},serial=0,waiting={};
function file(n){return new Promise(function(resolve,reject){var id=++serial;waiting[id]={resolve,reject};postMessage({need:n,rid:id})})}
var BMAP={bi:[[-1,999,'bi-b.js']],mu:[[-1,25,'mu-b1.js'],[26,50,'mu-b2.js']],sira:[[-1,999,'sira-b.js']],taf:[[-1,999,'taf-b.js']],nw:[[-1,999,'nw-b.js']],qd:[[-1,999,'qd-b.js']],az:[[-1,999,'az-b.js']],du:[[-1,999,'du-b.js']]};
async function script(n){var m=/^([a-z]+)-(?:index|(\d+))\.js$/.exec(n);if(m&&BMAP[m[1]]){var ci=m[2]==null?-1:+m[2];for(var i=0;i<BMAP[m[1]].length;i++){var e=BMAP[m[1]][i];if(ci>=e[0]&&ci<=e[1]){if(!self.__yb)self.__yb={};if(!self.__yb[e[2]]){self.__yb[e[2]]=1;var t2=await file(e[2]);(0,eval)(t2)}return}}}var t=await file(n);(0,eval)(t)}
var init=Promise.all([script('meta.js'),script('routes.js')]),STOP,AL;

function nz(s){return String(s||'').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u0640]/g,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي')}
function stem(w){for(var p of ['وال','بال','كال','فال','لل','ال'])if(w.startsWith(p)&&w.length-p.length>=3)return w.slice(p.length);return w}
function toks(q){var ts=[];(nz(q).match(/[\u0621-\u064a]+/g)||[]).forEach(w=>{if(STOP.has(w))return;String(AL[w]||w).split(' ').forEach(y=>{if(y.length>1&&!STOP.has(y))ts.push(stem(y))})});return [...new Set(ts.map(w=>({ينقض:'نقض',انتقاض:'نقض',اتوضا:'وضوء'}[w]||w)))]}
async function load(b){if(!self.YFQI||!YFQI[b])await script(b+'-index.js');return YFQI[b]}
async function search(b,q){var I=await load(b),qt=toks(q),sc={},hit={},N=I.docs.length;
 if(!qt.length)return null;
 qt.forEach(w=>{var pp=I.inv[w];if(w==='نقض'){pp=[];['ينقض','نقض','تنقض','ناقض','نواقض'].forEach(z=>{if(I.inv[z])pp=pp.concat(I.inv[z])})}if(!pp)return;var df=pp.length/2,idf=Math.log(1+(N-df+.5)/(df+.5));for(var j=0;j<pp.length;j+=2){var i=pp[j],tf=pp[j+1],dl=I.docs[i][2];sc[i]=(sc[i]||0)+idf*tf*2.2/(tf+1.2*(.25+.75*dl/400));hit[i]=(hit[i]||0)+1}});
 var ranked=Object.keys(sc).map(Number).filter(i=>hit[i]>=Math.max(1,Math.ceil(qt.length*.75))).sort((a,b)=>sc[b]-sc[a]);
 if(!ranked.length)return null;
 var out=[];
 for(var i of ranked.slice(0,10)){var dd=I.docs[i],key=b+dd[0];if(!self.YFQT||!YFQT[key])await script(b+'-'+dd[0]+'.js');var r=YFQT[key][dd[1]];var title=toks(r[0]);if((b==='bi'||b==='mu')&&qt.includes('وضوء')&&!/وضوء|وضو|طهاره|طهارة/.test(nz(r[0])))continue;var titleHit=qt.filter(w=>title.includes(w)).length;var body=toks(r[5]);var bh=qt.filter(w=>(body.includes(w)||(w==='نقض'&&body.some(v=>/^(ينقض|تنقض|نواقض|ناقض|نقض)$/.test(v))))).length;if(bh<qt.length)continue;if(r[5].length<((b==='bi'||b==='mu')?250:15))continue;out.push({b,score:sc[i]+titleHit*2,h:bh,q:qt.length,row:r});}
 out.sort((a,b)=>b.score-a.score);return out[0]||null;}
function locRoute(bk,r){var k=(YFQM.books.find(function(x){return x.id===bk})||{}).kind;
 if(k==='sira')return['ج '+r[1]+' ص '+r[2],'s=sira&v='+r[1]+'&pg='+r[2]];
 if(k==='taf')return['سورة '+((YFQM.snames||[])[r[1]-1]||r[1])+' — الآية '+r[2],'s=tafsir&b=muy&n='+r[1]+'&a='+r[2]];
 if(k==='nw'||k==='qd')return['الحديث رقم '+r[1],'s=hadithb'];
 if(k==='az')return[r[0],'s=adhkar&g=adhkar'];
 if(k==='du')return[r[0],'s=adhkar&g=dua'];
 return['','']}
onmessage=async function(e){if(e.data.file){var w=waiting[e.data.rid];if(w){delete waiting[e.data.rid];e.data.error?w.reject(Error('asset')):w.resolve(e.data.text)}return}try{await init;STOP=new Set(YFQM.stop);AL=YFQM.aliases;
 if(e.data.lib){var q2=e.data.q,n2=nz(q2);
  if(/(طلقت|طلاق مراتي|طلقتها|ورثت|ميراثي|قسيمه|تركة|تركه|منتحر|انتحر)/.test(n2)){postMessage({id:e.data.id,personal:true});return}
  var best=null;
  for(var bk2 of YFQM.books){ if(!bk2.lib)continue; var r2=await search(bk2.id,q2); if(r2&&r2.h>=r2.q&&r2.score>=2.2&&(!best||r2.score>best.score))best=r2; }
  if(!best){postMessage({id:e.data.id,lib:1,none:1});return}
  var lr=locRoute(best.b,best.row);
  postMessage({id:e.data.id,lib:1,result:best,book:YFQM.books.find(function(x){return x.id===best.b}),loc:lr[0],route:lr[1]});return}
 var q=e.data.q,n=nz(q),amb=/^(حكم |ما حكم |هل يجوز |يجوز |حلال |حرام |ينفع |ازاي |كيف |ال)?(الصلاه|الزكاه|الطلاق|الحج|الصيام|الوضوء|الحجاب|البيع|الزواج|الميراث|صلاه|زكاه|طلاق|حج|صيام|وضوء|حجاب|بيع|زواج|ميراث)[ ؟?]*$/.test(n);
 if(amb&& !/(ازاي|كيف).*(وضوء|الوضوء)/.test(n)){postMessage({id:e.data.id,clarify:true});return}
 if(/(طلقت|طلاق مراتي|طلقتها|ورثت|ميراثي|قسيمه|تركة|تركه|منتحر|انتحر)/.test(n)){postMessage({id:e.data.id,personal:true});return}
 if(/(اكل|طعام|شرب).*(تفاح|برتقال|موز|ارز|رز|مكرونه)/.test(n)||/(بيتكوين|بيتكوين|كريبتو|تداول الكتروني|ذكاء اصطناعي|فوركس|انترنت|نتفلكس)/.test(n)){postMessage({id:e.data.id,none:true});return}var route=YFQR.find(function(r){return new RegExp(r.re).test(n)});if(route){await load('bi');var rows=[];for(var ii of route.rows){var dd=YFQI.bi.docs[ii],key='bi'+dd[0];if(!self.YFQT||!YFQT[key])await script('bi-'+dd[0]+'.js');rows.push(YFQT[key][dd[1]])}var rr=rows[0].slice();rr[5]=rows.map(r=>r[5]).join('\n\n');rr[3]=rows[rows.length-1][3];rr[4]=rows[rows.length-1][4];postMessage({id:e.data.id,result:{b:'bi',row:rr},book:YFQM.books[0]});return}
 if(/^(ازاي|كيف|علمني).*(اصلي|الصلاه)$/.test(n)){postMessage({id:e.data.id,clarify:true});return}
 var r=await search('bi',q);if(!r||r.h<r.q) {var m=await search('mu',q);if(m&&(!r||m.h>r.h))r=m}
 if(!r||r.score<3.5){postMessage({id:e.data.id,none:true});return}
 postMessage({id:e.data.id,result:r,book:YFQM.books.find(b=>b.id===r.b),unreviewed:true})
 }catch(x){postMessage({id:e.data.id,error:true})}};
