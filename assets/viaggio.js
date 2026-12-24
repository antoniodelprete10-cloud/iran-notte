/* La guerra oggi: viaggio a scorrimento sulla mappa satellitare */
(function(){
"use strict";
var tutti=document.querySelectorAll(".viaggio");if(!tutti.length)return;
var R=window.Radar,U=window.MappaIR,cms=document.documentElement.classList.contains("cms"),piu=!!document.querySelector("[data-altezza]");
var kr='<span><i class="k-r"></i>Attribuito all’Iran o ai suoi alleati</span>',kx='<span><i class="k-r" style="border-bottom-color:#fff"></i>Autore non indicato</span>',kv='<span><i class="k-r" style="border-bottom:4px dotted #ff8d7c"></i>Solo rivendicato</span>',kz='<span><i class="k-z"></i>Posizione indicativa</span>',ku='<span><i class="k-u"></i>Attacchi e blocco degli Stati Uniti</span>',ki='<span><i class="k-r" style="border-bottom:4px dashed #76b7f7"></i>Colpito da Israele a marzo</span>',kn='<span><i class="k-r" style="border-bottom-color:#8a8e91"></i>Altro</span>';
// v: [lon, lat, zoom desktop, zoom telefono]
var TAPPE=[
{id:"inizio",v:[49.2,25.6,5.15,4.42],t:"La guerra che non si vede",p:"Non c’è un fronte, non ci sono territori conquistati. Dalla fine della tregua, a luglio, il duello è tra Iran e Stati Uniti: navi, basi, porti. Israele ha sospeso i raid sull’Iran a giugno. Ogni punto è un episodio recente",A:{velo:.1,punti:1},k:'<span><i class="k-p" style="background:#e63633"></i>Attribuito all’Iran o ai suoi alleati</span><span><i class="k-p" style="background:#3f8bed"></i>Attacchi e blocco degli Stati Uniti</span><span><i class="k-p" style="background:#fff"></i>Autore non indicato</span>'},
{id:"hormuz",v:[56.5,26.36,8.45,7.62],t:"Lo Stretto sotto tiro",p:"Petroliere, una metaniera, perfino una barca tradizionale. La marina britannica registra gli attacchi senza dire chi li ha compiuti. Per l’Isw dietro la campagna contro le navi c’è l’Iran",A:{velo:.08},c:{i:"petroliera",n:"7",d:"attacchi nello Stretto elencati dal bollettino della marina britannica tra l’11 e il 16 dicembre"},k:kx+'<span>Tocca le icone per i dettagli</span>'},
{id:"blocco",v:[54.9,27.5,6.05,5.2],t:"Il cappio americano",p:"Dal 14 luglio la marina degli Stati Uniti impedisce a chiunque di entrare o uscire dai porti iraniani. Il greggio resta nelle stive. Teheran promette di spezzare l’assedio e denuncia raid sulla costa, che Washington non conferma",A:{blocco:1,velo:.18},c:{i:"fregata",n:"175",d:"navi respinte da luglio, altre 8 messe fuori uso, secondo i comandi Usa"},k:'<span><i style="background:#b3dcfd;height:3px"></i>Costa sotto blocco navale</span>'+ku+kv.replace("#ff8d7c","#3f8bed")+kz},
{id:"vicini",v:[48.3,30.05,6.75,5.85],t:"I vicini nel mirino",p:"L’Iran colpisce le basi americane in Kuwait e le navi davanti a Bassora. In Iraq un raid, americano secondo funzionari Usa, uccide uomini dei pasdaran. In mezzo finisce chi non c’entra: anche due tecnici italiani",A:{velo:.2},c:{i:"geran",n:"775",d:"come minimo i missili e droni lanciati dall’Iran dal 7 luglio al 16 dicembre, secondo il centro studi Jinsa"},k:kr+ku+kx+kz},
{id:"houthi",v:[45.9,20.2,5.3,4.5],t:"La seconda strozzatura",p:"Gli Houthi, alleati di Teheran, assediano le navi legate all’Arabia Saudita tra Mar Rosso e Golfo di Aden. Se Hormuz è la porta principale del petrolio, Bab el-Mandeb è l’uscita di sicurezza",A:{velo:.24},c:{i:"petroliera",n:"16 dicembre",d:"affonda la petroliera Lilac, a 33 miglia dalla costa di Gibuti"},k:kr+kv+kz},
{id:"dentro",v:[53.4,32.9,5.62,4.75],t:"Dentro la fortezza",p:"Il Paese con le seconde riserve di gas al mondo chiude le scuole perché non riesce a scaldarle. E nessuno sa più dove siano i 440 chili di uranio per cui la guerra, almeno a parole, è cominciata",A:{velo:.2},c:{i:"scuola",n:"22 su 31",d:"le province con le lezioni a distanza fino al 21 dicembre"},k:ki+kn+kz}];
var CIT=[["Teheran",51.39,35.69,"inizio","right"],["Bagdad",44.36,33.31,"inizio vicini","right"],["Riad",46.67,24.71,"inizio","right"],["Kuwait City",47.98,29.37,"inizio","right"],["Dubai",55.27,25.2,"inizio hormuz blocco","right"],["Bandar Abbas",56.27,27.18,"blocco","right"],["Khasab",56.25,26.18,"hormuz","right"],["Bassora",47.8,30.5,"vicini","right"],["Bushehr",50.84,28.97,"blocco"],["Sana’a",44.2,15.35,"houthi"],["Mashhad",59.6,36.3,"dentro"],["Shiraz",52.53,29.6,"dentro"],["Doha",51.53,25.29,"inizio","right"]];
var MARI=[["IRAN",55.6,32.6,"inizio"],["IRAN",57.2,27.0,"hormuz"],["IRAN",56.3,29.6,"blocco"],["IRAN",50.9,31.2,"vicini"],["OMAN",56.28,25.95,"hormuz"],["OMAN",56.8,21.6,"inizio"],["ARABIA SAUDITA",44.3,23.4,"inizio"],["ARABIA SAUDITA",45.4,27.9,"vicini"],["IRAQ",43.4,31.8,"inizio"],["YEMEN",47.6,16,"inizio houthi"],["Golfo Persico",51.6,27.1,"inizio"],["Golfo dell’Oman",61.2,23.6,"inizio"],["Mar Rosso",38.6,20.4,"houthi"]];
Promise.all([U.pronta,U.csv("data/luoghi.csv")]).then(function(r){Array.prototype.forEach.call(tutti,function(host){
  var S=TAPPE,N=S.length,g=r[0],L=r[1].map(function(d){return Object.assign({},d)});
  L.forEach(function(d){["lon","lat","dx","dy"].forEach(function(k){d[k]=R.num(d[k])})});
  host.innerHTML='<div class="palco"><div class="scena" role="region" aria-label="Mappa satellitare del Golfo in '+N+' tappe"><canvas aria-hidden="true"></canvas><div class="segni"></div><div class="cifra"></div><div class="testo" aria-live="polite"></div></div><div class="l-ctrl"><button class="ind" aria-label="Tappa precedente">←</button><select aria-label="Scegli la tappa">'+S.map(function(s,i){return '<option value="'+i+'">'+(i+1)+". "+s.t+"</option>"}).join("")+'</select><button class="av">Avanti&nbsp;→</button></div></div>';
  var palco=host.firstChild,sc=palco.firstChild,cv=sc.querySelector("canvas"),box=sc.querySelector(".segni"),tx=sc.querySelector(".testo"),cf=sc.querySelector(".cifra"),sel=host.querySelector("select"),ind=host.querySelector(".ind"),av=host.querySelector(".av");
  var M=U.crea(cv,g),tip=R.tooltip(sc),p=0,att=-1,fermo,passo,chiude;function dopo(){clearTimeout(chiude);chiude=setTimeout(tip.hide,450)}
  M.punti=L.filter(function(d){return (d.chi==="r"||d.chi==="u"||d.chi==="x")&&d.id!=="b4"}).map(function(d){return {lon:d.lon,lat:d.lat,col:{r:"#e63633",u:"#3f8bed",x:"#ffffff"}[d.chi]}});
  L.forEach(function(d){var b=document.createElement("button");b.className="segno "+d.chi+(/^Solo/.test(d.prova)?" riv":"");b.innerHTML=icona(d.icona)+"<span>"+d.nome+"</span>";b.setAttribute("aria-label",d.nome+": "+d.stato);d.el=b;box.appendChild(b);
    function su(){clearTimeout(chiude);var a=b.getBoundingClientRect(),o=sc.getBoundingClientRect();tip.show(R.tipHTML({title:d.nome,rows:[["Quando",d.quando],["Chi lo dice",d.chi_lo_dice]],note:"<b>"+d.prova+"</b><br>"+d.stato+(d.indicativa?"<br>Posizione indicativa":"")+'<br><a href="'+d.link+'" target="_blank" rel="noopener">Fonte: '+d.fonte+" ↗</a>"}),a.left-o.left+a.width/2,a.top-o.top+a.height/2)}
    b.addEventListener("pointerenter",su);b.addEventListener("focus",su);b.addEventListener("click",su);b.addEventListener("pointerleave",function(e){if(e.pointerType==="mouse")dopo()});b.addEventListener("blur",dopo)});
  tip.node.addEventListener("pointerenter",function(){clearTimeout(chiude)});tip.node.addEventListener("pointerleave",dopo);tip.node.addEventListener("focusin",function(){clearTimeout(chiude)});
  R.dismissOutside(sc,tip.hide);sc.addEventListener("pointerdown",function(e){if(!e.target.closest(".segno,.r-tip"))tip.hide()});
  function stretto(){return M.W<520}
  function vista(i){var v=S[i].v,z=stretto()?v[3]+(M.W-328)/328*.55:v[2]+Math.log2(M.W/728);var q=S[i].id==="inizio"?M.punti:L.filter(function(d){return d.tappa===S[i].id}),y=U.Y(v[1]),g=S[i].g;
    if(q.length){var e=d3.extent(q,function(d){return U.Y(d.lat)});y=(e[0]+e[1])/2;z=Math.min(z,Math.log2(Math.max(60,g.b-g.a-(stretto()?70:96))/(e[1]-e[0])/256));z=Math.max(z,Math.log2(M.W/(40.5/360)/256))}
    return [U.X(v[0]),y,M.W/(256*Math.pow(2,z))]}
  // spazio libero di ogni tappa: sotto la cifra e sopra il titolo
  function spazi(){S.forEach(function(s,i){testo(i);s.g={a:s.c?cf.offsetTop+cf.offsetHeight+4:30,b:tx.offsetTop+tx.querySelector("h2").offsetTop-8}});testo(att<0?0:att)}
  // schede: partono dalla posizione voluta, restano nello spazio libero e si scostano tra loro e dai punti
  function disponi(){S.forEach(function(s,i){var q=L.filter(function(d){return d.tappa===s.id});if(!q.length)return;var v=vista(i);M.cam={x:v[0],y:v[1],z:Math.log2(M.W/v[2]/256)};M.centro=(s.g.a+s.g.b)/2/M.H;var k=stretto()?.66:1,su=stretto()?19:24;
    q.forEach(function(d){var p=M.pt(d.lon,d.lat);d.px=p[0];d.py=p[1];d.w=d.el.offsetWidth+4;d.h=d.el.offsetHeight+5;d.x=p[0]+d.dx*k;d.y=p[1]+d.dy*k-su+d.h/2});
    var lim=function(d){d.x=Math.max(d.w/2+2,Math.min(M.W-d.w/2-2,d.x));d.y=Math.max(s.g.a+d.h/2,Math.min(s.g.b-d.h/2,d.y))};
    for(var n=0;n<400;n++){var mosso=false;q.forEach(function(a,j){lim(a);
        q.forEach(function(b,m){if(m>j){var ox=(a.w+b.w)/2-Math.abs(a.x-b.x),oy=(a.h+b.h)/2-Math.abs(a.y-b.y);if(ox>0&&oy>0){mosso=true;if(ox<oy*1.15){var t=(a.x<b.x?-1:1)*(ox/2+.6);a.x+=t;b.x-=t}else{t=(a.y<b.y?-1:1)*(oy/2+.6);a.y+=t;b.y-=t}}}
          if(n<260){ox=a.w/2+6-Math.abs(a.x-b.px);oy=a.h/2+6-Math.abs(a.y-b.py);if(ox>0&&oy>0){mosso=true;if(ox<oy)a.x+=(a.x<b.px?-1:1)*(ox*.5+.4);else a.y+=(a.y<b.py?-1:1)*(oy*.5+.4)}}})});q.forEach(lim);if(!mosso)break}
    q.forEach(function(d){d.ux=d.x-d.px;d.uy=d.y-d.h/2+su-d.py})})}
  var liscia=function(t){return t*t*(3-2*t)};
  function monta(){spazi();disponi();var v=S.map(function(_,i){return vista(i)});passo=[];for(var i=0;i<N-1;i++)passo.push(d3.interpolateZoom.rho(1.1)(v[i],v[i+1]))}
  function testo(i){var s=S[i];tx.innerHTML="<h2>"+s.t+"</h2><p>"+s.p+"</p>"+(s.k?'<div class="chiave">'+s.k+"</div>":"");cf.innerHTML=s.c?icona(s.c.i)+"<b>"+s.c.n+"</b><span>"+s.c.d+"</span>":"";sel.value=i;ind.disabled=!i;av.textContent=i===N-1?"Ricomincia":"Avanti\u00a0→"}
  function pinta(q){p=Math.max(0,Math.min(N-1,q));var i=Math.min(N-2,Math.floor(p)),f=p-i,t=R.reduced?(f<.5?0:1):liscia(Math.max(0,Math.min(1,(f-.2)/.6))),v=passo[i](t),ora=f<.5?i:i+1;
    M.cam={x:v[0],y:v[1],z:Math.log2(M.W/v[2]/256)};M.centro=((S[i].g.a+S[i].g.b)*(1-t)+(S[i+1].g.a+S[i+1].g.b)*t)/2/M.H;
    var a=S[i].A,b=S[i+1].A,A={};["velo","blocco","punti"].forEach(function(k){A[k]=(a[k]||0)*(1-t)+(b[k]||0)*t});M.A=A;M.pa=A.punti;
    if(ora!==att){att=ora;testo(ora);tip.hide()}
    var via=t>.18&&t<.82;tx.classList.toggle("via",via);cf.classList.toggle("via",via);
    var id=via?"":S[ora].id;M.linee=[];
    L.forEach(function(d){var on=d.tappa===id,q=M.pt(d.lon,d.lat);d.el.classList.toggle("on",on);d.el.tabIndex=on?0:-1;if(d.tappa===S[i].id||d.tappa===S[i+1].id){var u=q[0]+d.ux,w=q[1]+d.uy;d.el.style.transform="translate("+u.toFixed(1)+"px,"+w.toFixed(1)+"px)";if(on)M.linee.push({x:q[0],y:q[1],u:u,v:w,i:!!d.indicativa})}});
    var op=function(s){s=s.split(" ");return (s.indexOf(S[i].id)>=0?1-t:0)+(s.indexOf(S[i+1].id)>=0?t:0)};
    M.nomi=CIT.map(function(c){return {n:c[0],lon:c[1],lat:c[2],a:op(c[3]),t:c[4]}}).concat(MARI.map(function(c){return {n:c[0],lon:c[1],lat:c[2],a:op(c[3])*.85,solo:1}}));
    M.ferma=false;clearTimeout(fermo);fermo=setTimeout(function(){M.ferma=true;M.disegna()},140);M.disegna()}
  function altezza(){var vh=window.innerHeight;host.style.height=cms||R.reduced?"":palco.offsetHeight+(N-1)*Math.max(420,vh*.8)+"px"}
  function daScroll(){if(cms||R.reduced)return;var r=host.getBoundingClientRect(),c=host.offsetHeight-palco.offsetHeight,top=parseFloat(getComputedStyle(palco).top)||0;pinta((top-r.top)/c*(N-1))}
  var corsa;
  function vai(i){i=Math.max(0,Math.min(N-1,i));
    if(cms&&window.__scorri){parent.postMessage({sentinel:"radar-qn",type:"vai",p:i/(N-1)},"*");return}
    if(!cms&&!R.reduced){var c=host.offsetHeight-palco.offsetHeight,top=parseFloat(getComputedStyle(palco).top)||0,y=window.scrollY+host.getBoundingClientRect().top-top+c*i/(N-1);window.scrollTo({top:y,behavior:Math.abs(i-p)<1.6?"smooth":"auto"});return}
    cancelAnimationFrame(corsa);if(R.reduced||Math.abs(i-p)>1.6){pinta(i);return}
    var a=p,t0=performance.now();(function f(n){var t=Math.min(1,(n-t0)/1500);pinta(a+(i-a)*t);if(t<1)corsa=requestAnimationFrame(f)})(t0)}
  av.onclick=function(){vai(att===N-1?0:att+1)};ind.onclick=function(){vai(att-1)};sel.onchange=function(){vai(+sel.value)};
  var chiedi=0,giro=0,vhOra=0;
  window.addEventListener("message",function(e){var d=e.data;if(piu||!d||d.sentinel!=="radar-qn"||d.type!=="scorri"||!(d.p>=0))return;window.__scorri=true;if(d.vh>0&&(!vhOra||Math.abs(d.vh-vhOra)>110)){vhOra=d.vh;palco.style.setProperty("--h",Math.max(520,Math.min(660,d.vh-140))+"px")}chiedi=d.p*(N-1);if(!giro)giro=requestAnimationFrame(function(){giro=0;pinta(chiedi)})});
  window.addEventListener("message",function(e){var d=e.data;if(cms||!d||d.sentinel!=="radar-qn"||d.type!=="theme"||window.parent===window)return;setTimeout(function(){cms=true;document.documentElement.classList.add("cms");rifai();R.scheduleHeight()},0)});
  function rifai(){M.misura();altezza();monta();if(cms&&!piu)parent.postMessage({sentinel:"radar-qn",type:"tappe",n:N,y:Math.round(palco.getBoundingClientRect().top+window.scrollY)},"*");if(cms||R.reduced)pinta(p);else daScroll()}
  window.addEventListener("scroll",function(){if(!giro)giro=requestAnimationFrame(function(){giro=0;daScroll()})},{passive:true});
  var lw=0;new ResizeObserver(function(){var w=sc.clientWidth+"x"+sc.clientHeight;if(w!==lw){lw=w;rifai()}}).observe(sc);
  rifai();if(document.fonts)document.fonts.ready.then(rifai);R.scheduleHeight();
})}).catch(function(e){R.fail(tutti[0],e)});
})();
