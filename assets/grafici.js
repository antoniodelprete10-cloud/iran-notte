/* Iran, la notte più lunga: i cinque grafici animati su scena notturna */
(function(){
"use strict";
var R=window.Radar,U=window.MappaIR,F=R.fmt,TAU=Math.PI*2;
var MESI=["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"],BR=["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"];
function mese(s){var q=s.split("-");return {a:+q[0],m:+q[1]-1,n:MESI[+q[1]-1]+" "+q[0],N:MESI[+q[1]-1].replace(/^./,function(c){return c.toUpperCase()})+" "+q[0],b:BR[+q[1]-1]}}
function rnd(s){return function(){s=(s*16807)%2147483647;return s/2147483647}}
var liscia=function(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
/* scena: canvas a densità piena, etichetta in alto a destra, comandi facoltativi, animazione solo quando è in vista */
function scena(host,o){
  host.innerHTML=(o.play?'<div class="l-ctrl rt-c"><button class="av">Avvia</button><input type="range" min="0" max="1000" value="1000" aria-label="Posizione nel tempo"></div>':"")+'<div class="scena rt gx" role="img" aria-label="'+o.aria+'"><canvas></canvas><div class="rt-l"></div></div>';
  var sc=host.querySelector(".scena"),cv=sc.querySelector("canvas"),c=cv.getContext("2d"),S={el:sc,l:sc.querySelector(".rt-l"),c:c,p:1,vista:false,t:0,fermo:R.reduced},corre=false,visto=false,pb=host.querySelector(".av"),rg=host.querySelector("input"),t0=0,raf=0;
  function misura(){S.W=sc.clientWidth;S.st=S.W<520;S.H=typeof o.h==="function"?o.h(S.W,S.st):o.h;sc.style.height=S.H+"px";S.D=Math.min(devicePixelRatio||1,2);cv.width=S.W*S.D;cv.height=S.H*S.D;if(o.monta)o.monta(S);un();R.scheduleHeight()}
  function un(){if(!S.W)return;c.setTransform(S.D,0,0,S.D,0,0);c.globalAlpha=1;c.globalCompositeOperation="source-over";o.disegna(S,c,S.W,S.H)}
  function tasto(){if(pb)pb.textContent=corre?"Ferma":visto&&S.p>=1?"Rivedi":visto&&S.p>0?"Riprendi":"Avvia"}
  function giro(n){raf=0;if(!S.vista)return;var dt=Math.min(50,n-(t0||n));t0=n;S.t+=dt/1000;if(corre){S.p=Math.min(1,S.p+dt/(o.durata||9000));if(rg)rg.value=S.p*1000;if(S.p>=1)corre=false;tasto()}un();if(corre||S.anima||(o.vivo&&!S.fermo))parti()}
  function parti(){if(!raf&&S.vista)raf=requestAnimationFrame(giro)}
  S.parti=parti;S.ridisegna=function(){un()};
  if(pb){pb.onclick=function(){if(!corre&&(S.p>=1||!visto))S.p=0;corre=!corre;visto=true;S.fermo=false;tasto();un();if(corre){var b=sc.getBoundingClientRect();if(b.bottom>innerHeight||b.top<0)host.scrollIntoView({behavior:R.reduced?"auto":"smooth",block:b.height+60>innerHeight?"start":"nearest"})}t0=0;S.vista=true;parti()};rg.oninput=function(){corre=false;visto=true;S.p=rg.value/1000;tasto();un();parti()}}
  function tocca(e){if(!o.play)return;var b=sc.getBoundingClientRect();if(e.type==="pointermove"&&!e.buttons)return;corre=false;visto=true;S.p=Math.max(0,Math.min(1,o.daX(S,e.clientX-b.left)));rg.value=S.p*1000;tasto();un();parti()}
  sc.addEventListener("pointerdown",tocca);sc.addEventListener("pointermove",tocca);
  new IntersectionObserver(function(e){S.vista=e[e.length-1].isIntersecting;t0=0;parti()},{threshold:0}).observe(sc);
  var lw=0;new ResizeObserver(function(){if(sc.clientWidth!==lw){lw=sc.clientWidth;misura()}}).observe(sc);if(document.fonts)document.fonts.ready.then(misura);tasto();return S}
function T(c,s,x,y,o){o=o||{};c.font=(o.w||500)+" "+(o.s||12)+"px 'Libre Franklin',Arial,sans-serif";c.textAlign=o.a||"left";c.textBaseline="alphabetic";c.lineJoin="round";if(o.k!==0){c.strokeStyle="rgba(5,7,12,.8)";c.lineWidth=o.k||3.2;c.strokeText(s,x,y)}c.fillStyle=o.c||"#e8edf3";c.fillText(s,x,y)}
function etich(S,a,b,d){var h="<span>"+a+"</span><b>"+b+"</b><span>"+d+"</span>";if(S._h!==h){S._h=h;S.l.innerHTML=h}}

// ---------- 1. Lo Stretto svuotato ----------
var h1=document.querySelector("#stretto");
if(h1)Promise.all([U.csv("data/transiti.csv"),U.immagini]).then(function(r){
  var D=r[0].map(function(d){return Object.assign(mese(d.mese),{v:R.num(d.transiti),g:+d.giorni,nota:d.nota})});D.forEach(function(d){d.q=d.v/d.g});var N=D.length,mx=d3.max(D,function(d){return d.q}),im=U.basi[1];
  // rotte schematiche: entrata a nord, uscita a sud
  var IN=[[58.9,24.75],[57.6,25.35],[57.0,25.95],[56.78,26.5],[56.4,26.68],[55.9,26.5],[55.2,26.2],[54.3,25.95],[53.4,25.9]],OUT=[[53.4,25.72],[54.4,25.76],[55.3,26.03],[55.95,26.33],[56.38,26.53],[56.68,26.4],[56.86,25.9],[57.45,25.2],[58.9,24.5]],rn=rnd(7);
  var NAVI=d3.range(92).map(function(i){return {o:rn(),v:.85+rn()*.3,l:i%2,s:(rn()-.5)*7,g:.85+rn()*.4}});
  function curva(P,S){var q=P.map(S.pt),o=[],L=[0];var ln=d3.line().curve(d3.curveCatmullRom)(q),pa=document.createElementNS("http://www.w3.org/2000/svg","path");pa.setAttribute("d",ln);var T=pa.getTotalLength();for(var i=0;i<=240;i++){var z=pa.getPointAtLength(T*i/240);o.push([z.x,z.y])}return o}
  function barca(c,x,y,a,g,f){c.save();c.translate(x,y);c.rotate(a);c.scale(g,g);c.beginPath();c.moveTo(-8,-2.1);c.lineTo(5,-2.1);c.quadraticCurveTo(8,-1.6,9.5,0);c.quadraticCurveTo(8,1.6,5,2.1);c.lineTo(-8,2.1);c.closePath();if(f){c.strokeStyle="#b3dcfd";c.lineWidth=.9;c.setLineDash([2,1.6]);c.stroke();c.setLineDash([])}else{c.fillStyle="#ead9a6";c.fill();c.fillStyle="#05070c";c.fillRect(-7,-1.4,2.6,2.8);c.fillRect(-2.5,-.4,7,.8)}c.restore()}
  scena(h1,{play:1,vivo:1,durata:11000,h:function(w,st){return st?520:560},aria:"Transiti medi al giorno nello Stretto di Hormuz: "+D.map(function(d){return d.n+" "+F(d.q,1)}).join(", "),
  daX:function(S,x){return (x-S.bx(0))/(S.bx(N-1)-S.bx(0))},
  monta:function(S){var hm=S.hm=S.H-(S.st?150:158),k=S.st?S.W/3.35:S.W/4.3,lo=56.25,la=26.05;S.pt=function(q){return [(q[0]-lo)*k+S.W/2,(U.Y(q[1])-U.Y(la))*360*k+hm*.56]};S.rotte=[curva(IN,S),curva(OUT,S)];
    S.bx=d3.scaleLinear([0,N-1],[S.st?20:34,S.W-(S.st?20:34)]);S.by=d3.scaleLinear([0,mx],[S.H-26,hm+22])},
  disegna:function(S,c,W,H){var i=Math.round(S.p*(N-1)),d=D[i],a=S.pt([im.w,im.n]),b=S.pt([im.e,im.s]),hm=S.hm;
    c.fillStyle="#020610";c.fillRect(0,0,W,H);c.save();c.beginPath();c.rect(0,0,W,hm);c.clip();c.imageSmoothingQuality="high";c.drawImage(im.img,a[0],a[1],b[0]-a[0],b[1]-a[1]);
    var gr=c.createLinearGradient(0,0,0,hm);gr.addColorStop(0,"rgba(5,7,12,.62)");gr.addColorStop(.42,"rgba(5,7,12,.12)");gr.addColorStop(.8,"rgba(5,7,12,.1)");gr.addColorStop(1,"rgba(5,7,12,.9)");c.fillStyle=gr;c.fillRect(0,0,W,hm);
    S.rotte.forEach(function(o){c.strokeStyle="rgba(234,217,166,.28)";c.lineWidth=1;c.setLineDash([3,5]);c.beginPath();o.forEach(function(q,j){j?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.stroke();c.setLineDash([])});
    var s=S.st?10.5:12.5;[["IRAN",57.6,26.75],["OMAN",56.32,25.62],["EMIRATI",55.75,25.3],["Bandar Abbas",56.27,27.18,1],["Dubai",55.27,25.2,1]].forEach(function(z){var q=S.pt([z[1],z[2]]);if(z[3]){c.fillStyle="#fff";c.beginPath();c.arc(q[0],q[1],2.2,0,TAU);c.fill();T(c,z[0],q[0]-7,q[1]+4,{a:"right",s:s,w:600,c:"#fff"})}else T(c,z[0],q[0],q[1],{a:"center",s:s,c:"#c9d2de"})});
    var n=Math.round(d.q);S.op=S.op||NAVI.map(function(_,j){return j<n?1:0});
    NAVI.forEach(function(v,j){var vuoi=j<n?1:0;S.op[j]+=(vuoi-S.op[j])*(S.fermo?1:.09);if(S.op[j]<.02)return;var o=S.rotte[v.l],t=(v.o+S.t*.028*v.v)%1,f=t*240,m=Math.min(239,Math.floor(f)),q=o[m],z=o[m+1],an=Math.atan2(z[1]-q[1],z[0]-q[0]),x=q[0]+(z[0]-q[0])*(f-m)-Math.sin(an)*v.s*(S.st?.7:1),y=q[1]+(z[1]-q[1])*(f-m)+Math.cos(an)*v.s*(S.st?.7:1);c.globalAlpha=S.op[j];barca(c,x,y,an,(S.st?.92:1.25)*v.g)});c.globalAlpha=1;c.restore();
    // barre
    var bw=Math.min(34,(S.bx(1)-S.bx(0))*.62);D.forEach(function(q,j){var y=S.by(q.q),on=j===i;c.fillStyle=on?(j>2?"#e63633":"#ead9a6"):(j>2?"rgba(230,54,51,.5)":"rgba(234,217,166,.42)");c.fillRect(S.bx(j)-bw/2,y,bw,H-26-y);T(c,S.st?q.b.slice(0,3):q.b+(q.m===0?" ’26":""),S.bx(j),H-10,{a:"center",s:S.st?10:12,c:on?"#fff":"#aab4c0",w:on?700:500,k:0});if(!S.st||on||j===2)T(c,F(q.q,1),S.bx(j),y-6,{a:"center",s:S.st?10.5:12,w:700,c:"#fff"})});
    T(c,"Transiti al giorno",S.st?14:S.bx(3)-bw/2,hm+(S.st?-8:26),{s:12,c:"#c9d2de"});
    etich(S,d.N,F(d.q,1)+" <small>al giorno</small>",d.nota||"navi con il transponder acceso")}})
}).catch(function(e){R.fail(h1,e)});

// ---------- 2. La febbre dei prezzi ----------
var h2=document.querySelector("#febbre");
if(h2)U.csv("data/inflazione.csv").then(function(r){
  // ogni mese persiano è collocato alla sua data di chiusura, intorno al 21
  var D=r.map(function(d){var m=mese(d.mese);return Object.assign(m,{t:new Date(m.a,m.m,21),v:R.num(d.prezzi)})}),N=D.length,rn=rnd(11),EV=[[new Date(2025,11,28),"La rivolta","28 dicembre"],[new Date(2026,1,28),"La guerra","28 febbraio"],[new Date(2026,6,14),"Torna il blocco","14 luglio"]];
  var STE=d3.range(120).map(function(){return [rn(),rn()*.62,rn()*1.1+.3,rn()*6]}),CASE=d3.range(150).map(function(){return [rn(),rn(),rn(),rn()]});
  scena(h2,{play:1,vivo:1,durata:8500,h:function(w,st){return st?470:520},aria:"Inflazione iraniana sull’anno precedente: "+D.map(function(d){return d.n+" "+F(d.v,1)+"%"}).join(", "),
  daX:function(S,x){return (x-S.x(D[0].t))/(S.x(D[N-1].t)-S.x(D[0].t))},
  monta:function(S){S.x=d3.scaleTime([D[0].t,D[N-1].t],[S.st?22:44,S.W-(S.st?34:52)]);S.y=d3.scaleLinear([0,100],[S.H-36,S.st?108:118]);var pa=document.createElementNS("http://www.w3.org/2000/svg","path");pa.setAttribute("d",d3.line().x(function(d){return S.x(d.t)}).y(function(d){return S.y(d.v)}).curve(d3.curveMonotoneX)(D));var L=pa.getTotalLength();S.P=d3.range(401).map(function(i){var q=pa.getPointAtLength(L*i/400);return [q.x,q.y]});
    // skyline fissa su un canvas a parte
    var k=document.createElement("canvas");k.width=S.W*S.D;k.height=S.H*S.D;var c=k.getContext("2d");c.scale(S.D,S.D);var W=S.W,H=S.H,g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,"#070d1c");g.addColorStop(.55,"#16243f");g.addColorStop(.85,"#33303c");g.addColorStop(1,"#1a1418");c.fillStyle=g;c.fillRect(0,0,W,H);
    STE.forEach(function(s){c.globalAlpha=.25+s[2]*.4;c.fillStyle="#fff";c.fillRect(s[0]*W,s[1]*H*.55,s[2],s[2])});c.globalAlpha=1;
    // Elburz innevato
    var q=rnd(5),pr=[];for(var i=0;i<=46;i++){var u=i/46;pr.push([u*W,H*.56-Math.exp(-Math.pow((u-.74)/.13,2))*H*.17-Math.exp(-Math.pow((u-.3)/.2,2))*H*.07-q()*H*.05])}
    c.beginPath();c.moveTo(0,H);pr.forEach(function(p){c.lineTo(p[0],p[1])});c.lineTo(W,H);c.closePath();g=c.createLinearGradient(0,H*.36,0,H*.72);g.addColorStop(0,"#8fa0b8");g.addColorStop(.28,"#4a5a74");g.addColorStop(.6,"#26314a");g.addColorStop(1,"#1a2236");c.fillStyle=g;c.fill();
    c.save();c.clip();for(i=0;i<pr.length-1;i+=1){c.fillStyle=i%2?"rgba(6,10,20,.28)":"rgba(255,255,255,.05)";c.beginPath();c.moveTo(pr[i][0],pr[i][1]);c.lineTo(pr[i+1][0],pr[i+1][1]);c.lineTo(pr[i+1][0]+W*.02,H*.8);c.lineTo(pr[i][0]-W*.01,H*.8);c.fill()}c.restore();
    // città
    [[.70,"#141b2c",.10],[.77,"#0e1422",.13],[.86,"#080c16",.16]].forEach(function(f,z){CASE.forEach(function(b,j){if(j%3!==z)return;var w=(S.st?12:18)+b[1]*(S.st?16:28),h=H*(.03+b[2]*f[2]),x=b[0]*(W+40)-20,y=H*f[0]-h;c.fillStyle=f[1];c.fillRect(x,y,w,H-y);c.fillStyle="rgba(246,205,120,.75)";for(var yy=y+5;yy<H*f[0]+H*.05;yy+=7)for(var xx=x+3;xx<x+w-4;xx+=6)if(q()<.17)c.fillRect(xx,yy,2,2.6)})});
    // torre Milad
    var mx=W*(S.st?.60:.565),bs=H*.88,tp=H*.40;c.fillStyle="#0a0f1b";c.beginPath();c.moveTo(mx-7,bs);c.lineTo(mx-2.6,tp+52);c.lineTo(mx+2.6,tp+52);c.lineTo(mx+7,bs);c.fill();c.beginPath();c.moveTo(mx-5,tp+56);c.lineTo(mx-15,tp+40);c.quadraticCurveTo(mx-15,tp+28,mx-6,tp+25);c.lineTo(mx+6,tp+25);c.quadraticCurveTo(mx+15,tp+28,mx+15,tp+40);c.lineTo(mx+5,tp+56);c.fill();c.fillRect(mx-2,tp+8,4,20);c.fillRect(mx-.8,tp-22,1.6,34);c.fillStyle="#f6cd78";c.fillRect(mx-13,tp+36,26,1.6);c.fillRect(mx-12,tp+42,24,1.2);c.fillStyle="#ff5b46";c.beginPath();c.arc(mx,tp-22,1.8,0,TAU);c.fill();
    S.fondo=k},
  disegna:function(S,c,W,H){c.drawImage(S.fondo,0,0,W,H);var st=S.st,P=S.P,xe=S.x(D[0].t)+(S.x(D[N-1].t)-S.x(D[0].t))*S.p,j=0;while(j<400&&P[j+1][0]<=xe)j++;var u=j<400?(xe-P[j][0])/Math.max(.001,P[j+1][0]-P[j][0]):0,ye=j<400?P[j][1]+(P[j+1][1]-P[j][1])*u:P[400][1],y0=S.y(0);
    [25,50,75,100].forEach(function(v){c.strokeStyle="rgba(255,255,255,.16)";c.lineWidth=1;c.beginPath();c.moveTo(0,S.y(v));c.lineTo(W,S.y(v));c.stroke();T(c,v+"%",W-7,S.y(v)-5,{a:"right",c:"#c9d2de"})});
    c.beginPath();c.moveTo(P[0][0],y0);for(var i=0;i<=j;i++)c.lineTo(P[i][0],P[i][1]);c.lineTo(xe,ye);c.lineTo(xe,y0);c.closePath();var g=c.createLinearGradient(0,S.y(95),0,y0);g.addColorStop(0,"rgba(230,54,51,.72)");g.addColorStop(.5,"rgba(196,48,36,.36)");g.addColorStop(1,"rgba(92,18,18,.10)");c.fillStyle=g;c.fill();
    var tr=function(){c.beginPath();for(var i=0;i<=j;i++)i?c.lineTo(P[i][0],P[i][1]):c.moveTo(P[0][0],P[0][1]);c.lineTo(xe,ye)};c.lineJoin=c.lineCap="round";tr();c.strokeStyle="rgba(255,91,70,.25)";c.lineWidth=11;c.stroke();tr();c.strokeStyle="#ff8d7c";c.lineWidth=2.8;c.stroke();
    EV.forEach(function(e,i){var x=S.x(e[0]);if(x>xe+1)return;var b=i===2?(st?S.y(33):S.y(40)):S.y(st?[24,40][i]:[27,40][i]);c.strokeStyle="#ead9a6";c.lineWidth=1;var k=0;while(k<400&&P[k][0]<x)k++;c.beginPath();c.moveTo(x,P[k][1]);c.lineTo(x,b+18);c.stroke();c.fillStyle="#ead9a6";c.beginPath();c.arc(x,P[k][1],3.4,0,TAU);c.fill();T(c,e[1],x+6,b+6,{w:700,s:st?12:13.5,c:"#fff"});T(c,e[2],x+6,b+21,{s:12,c:"#e8edf3"})});
    D.forEach(function(d,i){var x=S.x(d.t);if(!st||i%2===0)T(c,d.b+(d.m===0||i===0?" ’"+String(d.a).slice(2):""),x,H-12,{a:"center",s:st?10.5:12,c:"#c9d2de"})});
    var k=0;D.forEach(function(d,i){if(S.x(d.t)<=xe+2)k=i});var pu=1+Math.sin(S.t*4)*.18;g=c.createRadialGradient(xe,ye,0,xe,ye,24*pu);g.addColorStop(0,"rgba(255,214,150,.95)");g.addColorStop(.3,"rgba(255,110,70,.55)");g.addColorStop(1,"rgba(255,80,50,0)");c.fillStyle=g;c.beginPath();c.arc(xe,ye,24*pu,0,TAU);c.fill();c.fillStyle="#fff";c.beginPath();c.arc(xe,ye,3.6,0,TAU);c.fill();
    T(c,F(D[0].v,1)+"%",S.x(D[0].t)-(st?14:20),S.y(D[0].v)-20,{w:700,s:13,c:"#fff"});
    etich(S,D[k].N,"+"+F(D[k].v,1)+"<small>%</small>","rispetto a un anno prima")}})
}).catch(function(e){R.fail(h2,e)});

// ---------- 3. Il petrolio che si spegne ----------
var h3=document.querySelector("#petrolio");
if(h3)U.csv("data/greggio.csv").then(function(r){
  var D=r.map(function(d,i){return Object.assign(mese(d.mese),{v:R.num(d.barili),nota:d.nota,stima:/Vortexa sui/.test(d.nota),parz:/primi venti/.test(d.nota),br:R.num(d.brent)})}),N=D.length,rn=rnd(3),ST=d3.range(110).map(function(){return [rn(),rn(),rn()]}),SEM=D.map(function(){return rn()*9});
  function fiamma(c,x,y,h,w,t,s,stima){c.save();c.globalCompositeOperation="lighter";
    [[1,1,"rgba(196,40,20,.55)"],[.72,.93,"rgba(240,110,40,.6)"],[.42,.7,"rgba(255,200,110,.75)"],[.2,.42,"rgba(255,246,220,.85)"]].forEach(function(l,k){var hh=h*l[1],ww=w*l[0],n=16,a=[],b=[];for(var i=0;i<=n;i++){var u=i/n,pr=Math.sin(Math.PI*Math.pow(u,.62))*(1-u*.35)+(1-u)*.22,on=(Math.sin(t*5.2+s+u*6+k)*.5+Math.sin(t*8.7+s*2+u*11)*.3)*ww*.34*u*(1-Math.pow(u,6));a.push([x+on-ww*pr/2,y-hh*u]);b.push([x+on+ww*pr/2,y-hh*u])}a[n]=b[n]=[x+Math.sin(t*5.2+s+6+k)*ww*.05,y-hh];
      c.beginPath();c.moveTo(a[0][0],a[0][1]);a.concat(b.reverse()).forEach(function(q){c.lineTo(q[0],q[1])});c.closePath();c.fillStyle=stima?l[2].replace(/[\d.]+\)$/,function(m){return parseFloat(m)*.42+")"}):l[2];c.fill()});c.restore()}
  scena(h3,{play:1,vivo:1,durata:9000,h:function(w,st){return st?640:690},aria:"Greggio iraniano esportato, milioni di barili al giorno: "+D.map(function(d){return d.n+" "+F(d.v,2)}).join(", "),
  daX:function(S,x){return (x-S.x(0))/(S.x(N-1)-S.x(0))},
  monta:function(S){S.x=d3.scaleLinear([0,N-1],[S.st?24:52,S.W-(S.st?24:52)]);S.sea=S.H-(S.st?244:252);S.yb=d3.scaleLinear([0,130],[S.H-14,S.H-(S.st?104:108)]);S.bo=S.sea-(S.st?56:66);S.y=d3.scaleLinear([0,2.4],[S.bo,S.st?142:118])},
  disegna:function(S,c,W,H){var g=c.createLinearGradient(0,0,0,S.sea);g.addColorStop(0,"#05070c");g.addColorStop(.6,"#0c1526");g.addColorStop(1,"#27222b");c.fillStyle=g;c.fillRect(0,0,W,H);ST.forEach(function(s){c.globalAlpha=.2+s[2]*.5;c.fillStyle="#fff";c.fillRect(s[0]*W,s[1]*S.sea*.7,1+s[2],1+s[2])});c.globalAlpha=1;
    g=c.createLinearGradient(0,S.sea,0,H);g.addColorStop(0,"#0d1522");g.addColorStop(1,"#030509");c.fillStyle=g;c.fillRect(0,S.sea,W,H-S.sea);
    var y17=S.y(1.7);
    var q=S.p*(N-1),fw=Math.min(46,(S.x(1)-S.x(0))*.86),i=Math.round(q);
    D.forEach(function(d,j){var a=liscia((q-j+1)*1),x=S.x(j),h=(S.bo-S.y(d.v))*a;
      // torcia e piattaforma
      if(d.v>0&&a>0&&!d.stima){g=c.createRadialGradient(x,S.bo-h*.4,0,x,S.bo-h*.4,h*.75+18);g.addColorStop(0,"rgba(255,120,50,"+(.3*(d.stima?.5:1))+")");g.addColorStop(1,"rgba(255,90,40,0)");c.fillStyle=g;c.fillRect(x-h-30,S.bo-h*1.4-30,h*2+60,h*2+60);
        c.save();c.globalCompositeOperation="lighter";for(var k=0;k<9;k++){var yy=S.sea+4+k*((S.sea+88)-S.sea-30)/9;c.fillStyle="rgba(255,130,60,"+(.3*(1-k/9)*(d.v/2.3)*a+.02)+")";var ww=fw*(.35+.3*Math.sin(S.t*2.2+k*1.7+j))*(1+k*.08);c.fillRect(x-ww/2,yy,ww,2)}c.restore()}
      c.strokeStyle="#070a11";c.lineWidth=S.st?1.6:2.2;var hw=S.st?5:8;c.beginPath();c.moveTo(x-hw,S.sea);c.lineTo(x-1.6,S.bo+2);c.moveTo(x+hw,S.sea);c.lineTo(x+1.6,S.bo+2);for(k=0;k<4;k++){var u=k/4,v=(k+1)/4,A=hw*(1-u)+1.6*u,B=hw*(1-v)+1.6*v,ya=S.sea+(S.bo-S.sea)*u,yb=S.sea+(S.bo-S.sea)*v;c.moveTo(x-A,ya);c.lineTo(x+B,yb);c.moveTo(x+A,ya);c.lineTo(x-B,yb)}c.stroke();c.strokeStyle="rgba(201,210,222,.35)";c.lineWidth=.7;c.stroke();c.fillStyle="#05070c";c.fillRect(x-hw*1.6,S.sea-5,hw*3.2,7);
      if(d.v>0&&a>.01&&!d.stima)fiamma(c,x,S.bo,h,Math.min(fw,10+h*.42),S.t,SEM[j]);
      if(d.stima&&a>.01){var fh=Math.min(fw,10+h*.42)/2;c.strokeStyle="#c9d2de";c.lineWidth=1.2;c.setLineDash([4,3]);c.beginPath();c.moveTo(x,S.bo);c.bezierCurveTo(x-fh*1.7,S.bo-h*.34,x-fh*.5,S.bo-h*.62,x,S.bo-h);c.bezierCurveTo(x+fh*.5,S.bo-h*.62,x+fh*1.7,S.bo-h*.34,x,S.bo);c.stroke();c.setLineDash([])}
      if(d.v===0&&a>.02)for(k=0;k<7;k++){var f=((S.fermo?.4:S.t*.13)+k/7+SEM[j])%1;c.fillStyle="rgba(150,158,168,"+(.2*(1-f)*a)+")";c.beginPath();c.arc(x+Math.sin(f*5+SEM[j])*7*f+f*10,S.bo-4-f*88,3+f*11,0,TAU);c.fill()}
      if(a>.5){if(d.stima)T(c,"altra fonte",x,S.y(d.v)+(S.st?18:22),{a:"center",s:S.st?9.5:11,c:"#c9d2de"});if(d.parz)T(c,"primi 20 gg",x,S.y(d.v)-(S.st?23:27),{a:"center",s:S.st?9.5:11,c:"#c9d2de"});T(c,(d.stima?"≈":"")+F(d.v,d.v?2:0),x,(d.v?S.y(d.v):S.bo)-10,{a:"center",w:700,s:S.st?11:14.5,c:d.stima?"#c9d2de":d.v?"#fff":"#ff8d7c"})}
      T(c,d.b,x,S.sea+20,{a:"center",s:S.st?11:12.5,c:j===i?"#fff":"#aab4c0",w:j===i?700:500})});
    c.strokeStyle="#ead9a6";c.lineWidth=1.2;c.setLineDash([6,4]);c.beginPath();c.moveTo(0,y17);c.lineTo(W,y17);c.stroke();c.setLineDash([]);T(c,"Media 2025: 1,7",W-(S.st?8:14),y17-7,{a:"right",w:600,s:S.st?11:12.5,c:"#ead9a6"});
    // Brent: riquadro a parte, scala propria in dollari
    var pt=S.H-(S.st?148:152);c.fillStyle="#0a1120";c.fillRect(0,pt,W,H-pt);c.fillStyle="rgba(234,217,166,.6)";c.fillRect(0,pt,W,1);T(c,"Il Brent",S.st?12:20,pt+22,{w:700,s:13.5,c:"#fff"});T(c,S.st?"dollari al barile, media mensile":"dollari al barile, media mensile. Scala diversa dal grafico in alto",S.st?66:78,pt+22,{s:S.st?11:12,c:"#c9d2de"});
    c.beginPath();var lb=d3.line().x(function(d,j){return S.x(j)}).y(function(d){return S.yb(d.br)}).curve(d3.curveMonotoneX).context(c);c.save();c.beginPath();c.rect(0,pt,q>=N-1?W:S.x(q)+3,H-pt);c.clip();c.beginPath();lb(D);c.strokeStyle="#76b7f7";c.lineWidth=2.4;c.stroke();D.forEach(function(d,j){c.fillStyle="#fff";c.beginPath();c.arc(S.x(j),S.yb(d.br),2.8,0,TAU);c.fill();T(c,F(d.br),S.x(j),S.yb(d.br)-9,{a:"center",w:700,s:S.st?11:12.5,c:"#fff"})});c.restore();
    // i due periodi di blocco navale, sull'asse dei mesi (giorno/giorni del mese)
    var X=function(m,g){return S.x(m-2)+((g-1)/30-.5)*(S.x(1)-S.x(0))},by=S.H-(S.st?148:152)-(S.st?38:42);[[X(4,13),X(6,18)],[X(7,14),W]].forEach(function(b,k){c.fillStyle="rgba(63,139,237,.5)";c.fillRect(b[0],by,b[1]-b[0],S.st?20:22);c.fillStyle="#b3dcfd";c.fillRect(b[0],by,b[1]-b[0],1.6);T(c,k||!S.st?"Blocco navale Usa":"Blocco Usa",(b[0]+b[1])/2,by+(S.st?14:15.5),{a:"center",s:S.st?10.5:12,w:600,c:"#fff",k:0})});
    var d=D[i];etich(S,d.N,(d.stima?"≈ ":"")+F(d.v,d.v?2:0)+" <small>"+(d.v?"mln di barili":"barili")+"</small>",d.v?"esportati al giorno"+(d.stima?", stima Vortexa":""):"nessun carico di greggio partito")}})
}).catch(function(e){R.fail(h3,e)});

// ---------- 4. Le esecuzioni ----------
var h4=document.querySelector("#esecuzioni");
if(h4)U.csv("data/esecuzioni.csv").then(function(r){
  var A=[],B=[];r.forEach(function(d){var o={a:d.anno,v:R.num(d.numero),m:+d.mesi};(d.serie==="tutte"?A:B).push(o)});var AL={};function alone(k){if(AL[k])return AL[k];var q=document.createElement("canvas");q.width=q.height=48;var z=q.getContext("2d"),g=z.createRadialGradient(24,24,0,24,24,24);g.addColorStop(0,k);g.addColorStop(.35,k+"66");g.addColorStop(1,k+"00");z.fillStyle=g;z.fillRect(0,0,48,48);return AL[k]=q}var rn=rnd(17),FL=d3.range(400).map(function(){return rn()*9});
  scena(h4,{vivo:1,h:function(w,st){return st?690:700},aria:"Esecuzioni totali: "+A.map(function(d){return d.a+" "+F(d.v)+" in "+d.m+" mesi"}).join(", ")+". Per sicurezza nazionale: "+B.map(function(d){return d.a+" "+d.v+" in "+d.m+" mesi"}).join(", "),
  disegna:function(S,c,W,H){var st=S.st,h1=st?430:452,ml=st?12:20,g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,"#0a0d14");g.addColorStop(.6,"#10131b");g.addColorStop(1,"#07090e");c.fillStyle=g;c.fillRect(0,0,W,H);
    S.a=Math.min(1,(S.a||(R.reduced?1:0))+.008);var e=liscia(S.a);
    function lume(x,y,s,col,f,al){var p=R.reduced?1:.82+.18*Math.sin(S.t*3+f*7)*Math.sin(S.t*1.7+f);c.globalAlpha=.6*p*al;var al_=alone(col[0]);c.drawImage(al_,x-s*2.6,y-s*2.6,s*5.2,s*5.2);c.globalAlpha=al;c.fillStyle=col[1];c.beginPath();c.moveTo(x,y-s*1.5);c.quadraticCurveTo(x+s*1.05,y,x,y+s*.75);c.quadraticCurveTo(x-s*1.05,y,x,y-s*1.5);c.fill();c.globalAlpha=1}
    // in alto: ogni lume vale 10 persone
    T(c,"Tutte le esecuzioni",ml,26,{w:700,s:14,c:"#fff"});T(c,"Ogni lume rappresenta dieci persone",ml,43,{c:"#c9d2de"});
    var cw=(W-ml*2)/5,per=st?6:8,dx=(cw-(st?12:22))/per,dy=st?10.4:14,bs=h1-(st?56:58);
    A.forEach(function(d,i){var n=Math.round(d.v/10),x0=ml+cw*i+(cw-dx*per)/2+dx/2,on=i===4,col=on?["#ffb35c","#ffe2ab"]:i===3?["#ffb35c","#ffe2ab"]:["#c08a4a","#dcb87c"];for(var k=0;k<n;k++){var al=Math.max(0,Math.min(1,e*(n+20)/6-k/6));if(al>0)lume(x0+(k%per)*dx,bs-Math.floor(k/per)*dy,st?2.5:3.5,col,FL[(k*7+i*31)%400],al)}
      var top=bs-Math.ceil(n/per)*dy-(st?6:8);T(c,F(d.v),ml+cw*(i+.5),top,{a:"center",w:700,s:st?16:22,c:"#fff"});T(c,d.a,ml+cw*(i+.5),bs+22,{a:"center",w:on||i===3?700:500,s:st?12:13.5,c:"#fff"});if(on)T(c,st?"11 mesi":"primi 11 mesi",ml+cw*(i+.5),bs+37,{a:"center",s:st?10.5:12,c:"#c9d2de"})});
    T(c,"137 al mese",ml+cw*3.5,bs+(st?37:37),{a:"center",s:st?10.5:12,c:"#ead9a6",w:600});T(c,"68 al mese",ml+cw*4.5,bs+(st?50:52),{a:"center",s:st?10.5:12,c:"#ead9a6",w:600});
    // in basso: ogni lume è una persona
    c.fillStyle="rgba(92,18,18,.32)";c.fillRect(0,h1,W,H-h1);c.fillStyle="#ead9a6";c.globalAlpha=.6;c.fillRect(0,h1,W,1);c.globalAlpha=1;
    T(c,"Per reati contro la sicurezza nazionale",ml,h1+26,{w:700,s:14,c:"#fff"});T(c,"Ogni lume rappresenta una persona",ml,h1+43,{c:"#ffd9d2"});
    B.forEach(function(d,i){var p2=st?13:20,wx=(W/2-ml*1.5)/p2,x0=(i?W/2+ml*.5:ml)+wx/2,y0=h1+(st?118:120);T(c,F(d.v),i?W/2+ml*.5:ml,h1+(st?88:92),{w:700,s:st?26:32,c:"#fff"});var tx=(i?W/2+ml*.5:ml)+(st?42:52);T(c,d.a+(i?", nove mesi":", tutto l’anno"),tx,h1+(st?74:76),{s:st?11:12.5,c:"#fff",w:600});T(c,F(d.v/d.m,1)+" al mese",tx,h1+(st?88:92),{s:st?11:12.5,c:"#ff8d7c",w:700});
      for(var k=0;k<d.v;k++){var al=Math.max(0,Math.min(1,e*(d.v+20)/6-k/6));if(al>0)lume(x0+(k%p2)*wx,y0+Math.floor(k/p2)*(st?17:21),st?3.6:4.6,["#e63633","#ffc0b0"],FL[(k*13+i*50)%400],al)}});
    S.l.style.display="none"}})
}).catch(function(e){R.fail(h4,e)});

// ---------- 5. I morti di gennaio: quattro conteggi separati ----------
var h5=document.querySelector("#cifre");
if(h5)U.csv("data/cifre.csv").then(function(r){
  var D=r.map(function(d){return Object.assign({},d,{v:R.num(d.morti)})}),MX=d3.max(D,function(d){return d.v}),GA=Math.PI*(3-Math.sqrt(5));
  h5.innerHTML='<div class="scena cf4">'+D.map(function(d){return '<div class="cf"><div class="cf-d"><canvas aria-hidden="true"></canvas></div><div class="cf-t"><b>'+(d.prefisso?"<small>"+d.prefisso+"</small> ":"")+F(d.v)+"</b><h3>"+d.fonte+"</h3><p><i>"+d.periodo+"</i>"+d.testo+'</p><a href="'+d.link+'" target="_blank" rel="noopener">'+d.nomelink+" ↗</a></div></div>"}).join("")+"</div>";
  var sc=h5.firstChild,cv=[].slice.call(sc.querySelectorAll("canvas")),a=R.reduced?1:0,raf=0,rm;
  function un(){cv.forEach(function(k,i){var d=D[i],z=rm*2+8,c=k.getContext("2d"),DP=Math.min(devicePixelRatio||1,2),n=Math.round(d.v*a),rr=rm*Math.sqrt(d.v/MX);c.setTransform(DP,0,0,DP,0,0);c.clearRect(0,0,z,z);var g=c.createRadialGradient(z/2,z/2,0,z/2,z/2,rr+4);g.addColorStop(0,"rgba(255,170,90,.30)");g.addColorStop(1,"rgba(255,120,60,0)");c.fillStyle=g;c.fillRect(0,0,z,z);c.fillStyle="#ffdca6";var s=rm>90?.95:.72;for(var j=0;j<n;j++){var q=rm*Math.sqrt((j+.5)/MX),an=j*GA;c.globalAlpha=.5+.5*((j*7919%100)/100);c.fillRect(z/2+Math.cos(an)*q-s/2,z/2+Math.sin(an)*q-s/2,s,s)}c.globalAlpha=1})}
  function misura(){var w=sc.clientWidth,st=w<620;sc.classList.toggle("st",st);rm=st?Math.min(66,w*.19):(w-76)/8;cv.forEach(function(k,i){var z=rm*2+8,DP=Math.min(devicePixelRatio||1,2);k.width=k.height=z*DP;k.style.width=k.style.height=z+"px"});un();R.scheduleHeight()}
  var lw=0;new ResizeObserver(function(){if(sc.clientWidth!==lw){lw=sc.clientWidth;misura()}}).observe(sc);
  if(!R.reduced)R.onFirstView(sc,function(){var t0=performance.now();(function f(n){a=liscia((n-t0)/1800);un();if(a<1)raf=requestAnimationFrame(f)})(t0)});
}).catch(function(e){R.fail(h5,e)});
})();
