{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const GR=['','4-6 yaş','7-8 yaş','8-10 yaş','9-12 yaş','12+ ve yetişkin başlangıç','Orta seviye','Performans'];
const TOP=['','Kırmızı veya sünger top, küçük alan','Kırmızı top, kırmızı kort','Turuncu top, turuncu kort','Yeşil top, tam kort','Yeşil top, gerekirse kısaltılmış kort','Normal top, tam kort','Normal top, tam kort'];
const KON=['Isınma','Forehand ve backhand','Ralli','Servis','Return','File','Ayak işi','Taktik','Çiftler','Kondisyon','Oyun'];
// ---- kayıt (yalnız bu cihazda) ----
const KEY='tenis-drill-1',BOS={fav:[],not:{},plan:[],kayit:[],ozel:[],ekip:[],wk:{},g:'',h:13};
const oku=o=>{const s={...structuredClone(BOS),...(o&&typeof o==='object'?o:{})};for(const k of['fav','plan','kayit','ozel','ekip'])if(!Array.isArray(s[k]))s[k]=[];for(const k of['not','wk'])if(!s[k]||typeof s[k]!=='object')s[k]={};return s};
let S=oku();try{S=oku(JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const yaz=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){$('ymsg').textContent='Kayıt yapılamıyor. Telefonda yer açıp yeniden dene.'}};
const hepsi=()=>[...S.ozel,...DRILL],bul=id=>hepsi().find(d=>d.id===id);
const grup=d=>[...String(d.g)].map(c=>GR[+c]).filter(Boolean).join(', ');
// ---- resimler: tek paket, istenince açılır ----
let RES=null;const url={};
const src=id=>{if(!RES||!RES[id])return'';if(!url[id]){const b=atob(RES[id]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);url[id]=URL.createObjectURL(new Blob([u],{type:'image/webp'}))}return url[id]};
const img=(id,alt='')=>`<img data-im="${esc(id)}" ${src(id)?`src="${src(id)}"`:''} alt="${esc(alt)}" width="720" height="480">`;
fetch('resim.json').then(r=>r.json()).then(j=>{RES=j;document.querySelectorAll('img[data-im]').forEach(i=>{const u=src(i.dataset.im);if(u)i.src=u})}).catch(()=>{});
// ---- drill listesi ----
let say=24;
const opt=(a,ilk)=>(ilk?`<option value="">${ilk}</option>`:'')+a.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
const kop=KON.map(k=>[k,k]),gop=GR.slice(1).map((t,i)=>[i+1,t]);
$('gr').innerHTML=['Tüm gruplar',...GR.slice(1)].map((t,i)=>`<button data-g="${i||''}">${t}</button>`).join('');
$('k').innerHTML=opt(kop,'Tüm konular');$('hg').innerHTML=opt(gop);$('hk').innerHTML=opt(kop.filter(x=>!['Isınma','Oyun'].includes(x[0])),'Karışık');$('fy').g.innerHTML=opt(gop);$('fy').k.innerHTML=opt(kop);
const kucuk=s=>String(s??'').toLocaleLowerCase('tr');
const kart=d=>`<button class="card" data-d="${esc(d.id)}">${d.im?img(d.im[d.im.length-1]):''}<div><h3>${esc(d.ad)}</h3><p>${esc(d.k)}, ${+d.dk} dk${S.fav.includes(d.id)?', favori':''}</p><p class="soft">${esc(grup(d))}</p></div></button>`;
const liste=()=>{const q=kucuk($('q').value.trim()),k=$('k').value,f=$('f').value;
 const l=(f==='oz'?S.ozel:hepsi()).filter(d=>(!S.g||String(d.g).includes(S.g))&&(!k||d.k===k)&&(f!=='fav'||S.fav.includes(d.id))&&(!q||kucuk([d.ad,d.k,d.kur,d.yap,d.ip].join(' ')).includes(q)));
 document.querySelectorAll('#gr button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===String(S.g||'')));
 $('adet').textContent=l.length+' drill';$('list').innerHTML=l.slice(0,say).map(kart).join('')||'<p>Bu seçimde drill yok. Konuyu veya grubu değiştir.</p>';$('more').hidden=l.length<=say};
$('gr').onclick=e=>{const b=e.target.closest('button');if(b){S.g=b.dataset.g;yaz();say=24;liste()}};
for(const i of['q','k','f'])$(i).oninput=()=>{say=24;liste()};$('more').onclick=()=>{say+=24;liste()};
// ---- drill ayrıntısı ----
const govde=d=>`${d.im?`<div class="im2">${d.im.map((x,i)=>img(x,d.ad+(d.im.length>1?(i?', hareket':', kurulum'):''))).join('')}</div>`:''}${d.ip?`<p class="say">${esc(d.ip)}</p>`:''}<dl>${[['Kurulum',d.kur],['Yapılışı',d.yap],['Hedef',d.hedef],['Kolayı',d.kolay],['Zoru',d.zor]].filter(x=>x[1]).map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
let acik=null;
const ac=id=>{const d=bul(id);if(!d)return;acik=id;$('ddt').textContent=d.ad;
 $('ddb').innerHTML=`${govde(d)}<p class="soft">${esc(grup(d))}. ${esc(d.k)}, ${+d.dk} dakika${d.n?', '+esc(d.n)+' kişi':''}. ${esc(TOP[+String(d.g)[0]]||'')}.</p><div class="row"><button class="pri" id="pekle">Derse ekle</button><button id="pfav"></button>${d.id.startsWith('z')?'<button id="psil">Drilli sil</button>':''}</div><label>Notun<textarea id="pnot" rows="3">${esc(S.not[id])}</textarea></label>`;
 const fv=()=>$('pfav').textContent=S.fav.includes(id)?'Favoriden çıkar':'Favoriye ekle';fv();
 $('pfav').onclick=()=>{S.fav=S.fav.includes(id)?S.fav.filter(x=>x!==id):[...S.fav,id];yaz();fv();liste()};
 $('pekle').onclick=function(){S.plan.push({id,dk:+d.dk});yaz();plan();this.textContent='Eklendi, derste '+S.plan.length+' drill var'};
 $('pnot').oninput=function(){if(this.value)S.not[id]=this.value;else delete S.not[id];yaz()};
 if($('psil'))$('psil').onclick=function(){if(this.dataset.e){S.ozel=S.ozel.filter(x=>x.id!==id);S.plan=S.plan.filter(x=>x.id!==id);S.fav=S.fav.filter(x=>x!==id);yaz();liste();plan();$('dd').close()}else{this.dataset.e=1;this.textContent='Silmek için yeniden bas'}};
 $('dd').showModal();$('dd').scrollTop=0};
document.addEventListener('click',e=>{const d=e.target.closest('[data-d]');if(d)ac(d.dataset.d);const k=e.target.closest('[data-kapat]');if(k)k.closest('dialog').close()});
$('yeni').onclick=()=>{$('fy').reset();if(S.g)$('fy').g.value=S.g;$('dy').showModal()};
$('fy').onsubmit=e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));S.ozel.unshift({...o,dk:+o.dk,id:'z'+Date.now().toString(36)});yaz();$('dy').close();$('f').value='oz';$('k').value='';$('q').value='';S.g='';liste();scrollTo(0,0)};
// ---- ders planı ----
const plan=()=>{S.plan=S.plan.filter(p=>bul(p.id));const t=S.plan.reduce((a,p)=>a+(+p.dk||0),0);
 $('top').textContent=S.plan.length?`${S.plan.length} drill, ${t} dakika. Su ve geçişler ayrıca.`:'Henüz drill yok. Drillerden "Derse ekle"ye bas veya aşağıdan hazır ders kur.';
 $('plan').innerHTML=S.plan.map((p,i)=>{const d=bul(p.id);return`<div class="pl">${d.im?img(d.im[d.im.length-1]):'<span></span>'}<div><button class="ad" data-d="${esc(d.id)}">${esc(d.ad)}</button><p class="soft">${esc(d.k)}</p></div><div class="ac"><button data-y="${i}" data-n="-1" aria-label="Yukarı taşı" ${i?'':'disabled'}>↑</button><button data-y="${i}" data-n="1" aria-label="Aşağı taşı" ${i<S.plan.length-1?'':'disabled'}>↓</button><input data-dk="${i}" type="number" inputmode="numeric" min="1" max="90" value="${+p.dk}" aria-label="${esc(d.ad)} süresi">dk<button class="x" data-sil="${i}">Çıkar</button></div></div>`}).join('');
 for(const b of['bas2','sakla','bos'])$(b).disabled=!S.plan.length;
 $('kayit').innerHTML=S.kayit.map((k,i)=>`<div class="pl" style="grid-template-columns:minmax(0,1fr) auto"><div><b>${esc(k.ad)}</b><p class="soft">${k.l.length} drill, ${k.l.reduce((a,p)=>a+ +p.dk,0)} dakika</p></div><div class="row"><button data-kac="${i}">Aç</button><button data-ksil="${i}">Sil</button></div></div>`).join('')||'<p class="soft" style="margin-top:8px">Saklanan ders yok.</p>'};
$('plan').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.y){const i=+b.dataset.y,j=i+ +b.dataset.n;[S.plan[i],S.plan[j]]=[S.plan[j],S.plan[i]]}else if(b.dataset.sil)S.plan.splice(+b.dataset.sil,1);else return;yaz();plan()};
$('plan').onchange=e=>{const i=e.target.dataset.dk;if(i!=null){S.plan[i].dk=Math.min(90,Math.max(1,Math.round(+e.target.value)||1));yaz();plan()}};
const iki=(b,ilk,fn)=>{if(b.dataset.e){delete b.dataset.e;b.textContent=ilk;fn()}else{b.dataset.e=1;b.textContent='Emin misin?';setTimeout(()=>{if(b.isConnected&&b.dataset.e){delete b.dataset.e;b.textContent=ilk}},3000)}};
$('bos').onclick=function(){iki(this,'Planı boşalt',()=>{S.plan=[];yaz();plan()})};
$('sakla').onclick=()=>{const ad=new Date().toLocaleDateString('tr',{day:'numeric',month:'long',weekday:'long'})+' dersi';S.kayit.unshift({ad,l:structuredClone(S.plan)});yaz();plan()};
$('kayit').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.kac){S.plan=structuredClone(S.kayit[+b.dataset.kac].l);yaz();plan();scrollTo(0,0)}else iki(b,'Sil',()=>{S.kayit.splice(+b.dataset.ksil,1);yaz();plan()})};
// hazır ders: ısınma, ana konu, tamamlayıcı driller, en sonda oyun; toplamın %10'u su ve geçişe kalır
const karis=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const kur=(g,k,sure)=>{const hv=karis(hepsi().filter(d=>String(d.g).includes(g))),al=[],sinir=Math.round(sure*.9);const top=()=>al.reduce((a,d)=>a+ +d.dk,0);
 const isi=hv.find(d=>d.k==='Isınma'),oyun=hv.filter(d=>d.k==='Oyun').slice(0,g==='1'?3:1),oy=oyun.reduce((a,d)=>a+ +d.dk,0);if(isi)al.push(isi);
 const orta=hv.filter(d=>!['Isınma','Oyun'].includes(d.k)&&!(d.k==='Çiftler'&&k!=='Çiftler'));const ana=k?orta.filter(d=>d.k===k):[];
 for(const d of[...ana,...orta.filter(d=>!ana.includes(d))])if(top()+oy+ +d.dk<=sinir)al.push(d);
 return[...al,...oyun].map(d=>({id:d.id,dk:+d.dk}))};
$('hazir').onclick=()=>{S.plan=kur($('hg').value,$('hk').value,+$('hs').value);yaz();plan();scrollTo(0,0)};
// ---- ders sayacı ----
let c={i:0,kalan:0,bit:0,on:false},tik=null,ses=null,kilit=null;
const bip=()=>{try{for(const t of[0,.35,.7]){const o=ses.createOscillator(),g=ses.createGain();o.frequency.value=880;g.gain.value=.25;o.connect(g).connect(ses.destination);o.start(ses.currentTime+t);o.stop(ses.currentTime+t+.2)}}catch(e){}};
const kal=()=>c.on?Math.max(0,Math.ceil((c.bit-Date.now())/1000)):c.kalan;
const goster=()=>{const k=kal();$('saat').textContent=Math.floor(k/60)+':'+String(k%60).padStart(2,'0');$('saat').classList.toggle('son',k<=10);if(c.on&&k===0){c.on=false;c.kalan=0;bip()}$('cdur').textContent=c.on?'Durdur':k?'Başlat':c.i<S.plan.length-1?'Süre bitti':'Ders bitti'};
const git=i=>{if(i<0||i>=S.plan.length)return;const d=bul(S.plan[i].id);const dev=c.on;c={i,kalan:S.plan[i].dk*60,bit:Date.now()+S.plan[i].dk*60000,on:dev};$('dct').textContent=d.ad;$('cic').innerHTML=govde(d);$('csira').textContent=`${i+1} / ${S.plan.length}${S.plan[i+1]?'. Sırada: '+bul(S.plan[i+1].id).ad:'. Son drill'}`;$('cgeri').disabled=!i;$('cileri').disabled=i===S.plan.length-1;$('dc').scrollTop=0;goster()};
const uyan=async()=>{try{kilit=await navigator.wakeLock?.request('screen')}catch(e){}};
$('bas2').onclick=()=>{c.on=false;git(0);$('dc').showModal();uyan();clearInterval(tik);tik=setInterval(goster,250)};
$('cdur').onclick=()=>{try{ses??=new(window.AudioContext||window.webkitAudioContext)();ses.resume()}catch(e){}if(c.on){c.kalan=kal();c.on=false}else if(c.kalan){c.bit=Date.now()+c.kalan*1000;c.on=true}goster()};
$('cgeri').onclick=()=>git(c.i-1);$('cileri').onclick=()=>git(c.i+1);
$('dc').addEventListener('close',()=>{clearInterval(tik);c.on=false;try{kilit?.release()}catch(e){}});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('dc').open)uyan()});
// ---- 25 haftalık program ----
const wk=()=>S.wk[S.h]||{},wput=v=>{S.wk[S.h]={...wk(),...v};yaz()};
const rekor=id=>{const b=HAFTA.map(w=>[w.h,S.wk[w.h]?.s?.[id]]).filter(x=>x[1]!=null&&x[0]!==S.h);if(!b.length)return'Henüz başka kayıt yok';const m=b.reduce((a,x)=>x[1]>a[1]?x:a);return`Rekoru ${+m[1]} (${m[0]}. hafta)`};
const prog=()=>{const w=HAFTA.find(x=>x.h===S.h)||HAFTA[0];S.h=w.h;$('blok').textContent=`${w.h}. hafta. ${BLOK.find(b=>w.h>=b[1]&&w.h<=b[2])[0]}${w.hafif?'. Hafif hafta, tempo düşük':''}`;
 $('hw').innerHTML=HAFTA.map(x=>`<button data-h="${x.h}" aria-label="${x.h}. hafta" aria-current="${x.h===w.h}" class="${S.wk[x.h]?.bitti?'ok':''}">${x.h}</button>`).join('');
 const b=$('hw').querySelector('[aria-current=true]');$('hw').scrollLeft=b.offsetLeft-$('hw').offsetLeft-$('hw').clientWidth/2+24;
 $('hkonu').textContent=w.konu;$('holcu').textContent=w.olcu;$('hkart').innerHTML=['h','o'].map(t=>kart(bul(t+w.h))).join('');
 $('kids').innerHTML=S.ekip.map((k,i)=>`<div class="kid"><div><b>${esc(k.ad)}</b><small>${esc(rekor(k.id))}</small></div><div class="st"><button data-c="${i}" data-n="-1" aria-label="${esc(k.ad)}, bir azalt">−</button><input data-ci="${i}" inputmode="numeric" maxlength="3" value="${wk().s?.[k.id]??''}" aria-label="${esc(k.ad)}, ralli sayısı"><button data-c="${i}" data-n="1" aria-label="${esc(k.ad)}, bir artır">+</button></div><button data-cs="${i}">Sil</button></div>`).join('')||'<p class="soft">Önce çocukları ekle.</p>';
 $('hnot').value=wk().not||'';$('hbit').textContent=wk().bitti?w.h+'. hafta bitti, geri al':w.h+'. haftayı bitir'};
const puan=(i,v)=>{const s={...(wk().s||{})},id=S.ekip[i].id;if(v==null)delete s[id];else s[id]=Math.max(0,Math.min(999,v));wput({s});return s[id]??''};
$('hw').onclick=e=>{const b=e.target.closest('button');if(b){S.h=+b.dataset.h;yaz();prog()}};
$('kids').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.c){const i=+b.dataset.c;$('kids').querySelector(`[data-ci="${i}"]`).value=puan(i,(wk().s?.[S.ekip[i].id]??0)+ +b.dataset.n)}else iki(b,'Sil',()=>{S.ekip.splice(+b.dataset.cs,1);yaz();prog()})};
$('kids').oninput=e=>{const n=e.target.value.replace(/\D/g,'');e.target.value=n;puan(+e.target.dataset.ci,n===''?null:+n)};
$('ekle').onsubmit=e=>{e.preventDefault();const ad=$('cad').value.trim();if(ad){S.ekip.push({id:'c'+Date.now().toString(36),ad});$('cad').value='';yaz();prog()}};
$('hnot').oninput=()=>wput({not:$('hnot').value});$('hbit').onclick=()=>{const b=!wk().bitti;wput({bitti:b});if(b&&S.h<37){S.h++;yaz();scrollTo(0,0)}prog()};
const adla=a=>DRILL.find(d=>d.ad===a).id;
$('hders').onclick=()=>{S.plan=[[adla('Renk avcısı'),4],[adla('Ayna'),4],['h'+S.h,10],['h13',10],['o'+S.h,10],[adla('Öğretmene karşı'),10]].map(([id,dk])=>({id,dk}));if(S.h===13||S.h===37)S.plan.splice(3,1,{id:adla('Yakala ve söyle'),dk:5},{id:adla('Dur, bak, vur'),dk:5});yaz();plan();sekme('ders')};
// ---- yedek ----
const metin=()=>JSON.stringify(S);
$('yal').onclick=async()=>{const f=new File([metin()],'tenis-drill-yedek.json',{type:'application/json'});try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});$('ymsg').textContent='Yedek hazır.';return}}catch(e){if(e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();$('ymsg').textContent='Yedek dosyası indirildi.'};
$('ykop').onclick=async()=>{try{await navigator.clipboard.writeText(metin());$('ymsg').textContent='Kopyalandı. Notlar uygulamasına yapıştırıp sakla.'}catch(e){$('ytxt').value=metin();$('ytxt').select();$('ymsg').textContent='Aşağıdaki kutudaki metni kopyala.'}};
const yukle=t=>{try{const o=JSON.parse(t);if(!o||!Array.isArray(o.fav)||!Array.isArray(o.plan))throw 0;S=oku(o);yaz();hepsiCiz();$('ytxt').value='';$('ymsg').textContent='Yedek yüklendi.'}catch(e){$('ymsg').textContent='Bu bir yedek değil. Hiçbir şey değişmedi.'}};
$('yfile').onchange=async e=>{const f=e.target.files[0];if(f)yukle(await f.text());e.target.value=''};$('yyuk').onclick=()=>yukle($('ytxt').value);
// ---- sekmeler ----
const AD={drill:'Tenis drill defteri',ders:'Ders',prog:'Program',yedek:'Yedek'};
const sekme=t=>{for(const x in AD)$(x).hidden=x!==t;document.querySelectorAll('#tab button').forEach(b=>b.dataset.t===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));$('bas').textContent=AD[t];$('adet').hidden=t!=='drill';if(t==='prog')prog();scrollTo(0,0)};
$('tab').onclick=e=>{const b=e.target.closest('button');if(b)sekme(b.dataset.t)};
const hepsiCiz=()=>{liste();plan();prog()};
hepsiCiz();sekme('drill');
const kurulu=navigator.standalone||matchMedia('(display-mode:standalone)').matches,cerceve=window.top!==window;
$('ipucu').hidden=kurulu||cerceve||!/iPhone|iPad/.test(navigator.userAgent);$('yal').hidden=cerceve;
if('serviceWorker'in navigator&&!cerceve)navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.storage?.persist?.().catch(()=>{});
}
