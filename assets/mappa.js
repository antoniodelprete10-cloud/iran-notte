/* Motore della mappa satellitare: base Nasa inclusa + tessere Sentinel-2 dal vivo quando il sito le consente (dalla serie Ucraina) */
(function(){
"use strict";
var B=(document.currentScript&&document.currentScript.src||"").replace(/assets\/mappa\.js.*$/,"");
window.RIS=window.RIS||{}; // file incorporati, per l'anteprima in un solo file
var url=function(p){return window.RIS[p]||B+p};
var X=function(lon){return (lon+180)/360},Y=function(lat){return .5-Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))/(2*Math.PI)};
var BASI=[{src:"assets/sat-golfo.webp",w:28,s:0,e:70,n:44},{src:"assets/sat-hormuz.webp",w:53.5,s:23.5,e:59.5,n:28.5,dettaglio:1}];
var K=1e4,OX=X(28),OY=Y(44);
function traccia(a){var p=new Path2D();a.forEach(function(r){r.forEach(function(q,i){var x=(X(q[0])-OX)*K,y=(Y(q[1])-OY)*K;i?p.lineTo(x,y):p.moveTo(x,y)})});return p}
var immagini=Promise.all(BASI.map(function(b){return new Promise(function(ok,no){var i=new Image();i.onload=function(){b.img=i;ok(b)};i.onerror=function(){no(new Error("Immagine satellitare non caricata"))};i.src=url(b.src)})}));
var geo=(window.RIS["data/geo.json"]?Promise.resolve(window.RIS["data/geo.json"]):fetch(B+"data/geo.json").then(function(r){return r.json()})).then(function(g){return {bord:traccia(g.bord),iran:traccia(g.iran),costa:traccia(g.costa)}});
var T={ok:window.RIS.solo?false:null,err:0,cache:{},n:0};
function tessera(z,x,y,cb){var k=z+"/"+y+"/"+x,t=T.cache[k];if(t)return t;if(T.ok===false||T.n>7)return null;
  t=T.cache[k]={img:new Image(),pronta:0};T.n++;
  t.img.onload=function(){T.n--;T.ok=true;t.pronta=performance.now();cb()};
  t.img.onerror=function(){T.n--;if(!T.ok&&++T.err>2)T.ok=false;cb()};
  t.img.src="https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/"+k+".jpg";return t}
function Mappa(cv,g){
  var c=cv.getContext("2d"),W,H,D,M={cam:{x:.64,y:.42,z:5},A:{},linee:[]},attesa=0;
  M.misura=function(){W=cv.clientWidth;H=cv.clientHeight;D=Math.min(devicePixelRatio||1,2);cv.width=W*D;cv.height=H*D;M.W=W;M.H=H};
  M.scala=function(){return 256*Math.pow(2,M.cam.z)};
  M.cy=function(){return H*(M.centro||.42)};
  M.pt=function(lon,lat){var s=M.scala();return [(X(lon)-M.cam.x)*s+W/2,(Y(lat)-M.cam.y)*s+M.cy()]};
  M.disegna=function(){
    var s=M.scala(),A=M.A,cy=M.cy();c.setTransform(D,0,0,D,0,0);c.globalAlpha=1;c.fillStyle="#020610";c.fillRect(0,0,W,H);c.imageSmoothingQuality="high";
    BASI.forEach(function(b){var x0=(X(b.w)-M.cam.x)*s+W/2,x1=(X(b.e)-M.cam.x)*s+W/2,y0=(Y(b.n)-M.cam.y)*s+cy,y1=(Y(b.s)-M.cam.y)*s+cy;if(b.dettaglio){var a=Math.max(0,Math.min(1,(M.cam.z-6.6)/.9));if(!a)return;c.globalAlpha=a}c.drawImage(b.img,x0,y0,x1-x0,y1-y0);c.globalAlpha=1});
    if(T.ok!==false){var z=Math.max(4,Math.min(12,Math.round(M.cam.z+(D>1?.6:.1)))),n=Math.pow(2,z),q=s/n,xa=Math.floor((M.cam.x-W/2/s)*n),xb=Math.floor((M.cam.x+W/2/s)*n),ya=Math.floor((M.cam.y-cy/s)*n),yb=Math.floor((M.cam.y+(H-cy)/s)*n),ora=performance.now(),sfuma=false,any=false;
      for(var x=xa;x<=xb;x++)for(var y=ya;y<=yb;y++){var t=M.ferma?tessera(z,x,y,ridisegna):T.cache[z+"/"+y+"/"+x];if(!t||!t.pronta)continue;any=true;
        var a=Math.min(1,(ora-t.pronta)/350);if(a<1)sfuma=true;c.globalAlpha=a;c.drawImage(t.img,(x/n-M.cam.x)*s+W/2,(y/n-M.cam.y)*s+cy,q+.6,q+.6);c.fillStyle="rgba(5,7,12,.34)";c.fillRect((x/n-M.cam.x)*s+W/2,(y/n-M.cam.y)*s+cy,q+.6,q+.6)}
      c.globalAlpha=1;if(sfuma)ridisegna()}
    c.fillStyle="rgba(5,7,12,"+(A.velo||0)+")";c.fillRect(0,0,W,H);
    c.save();var k=s/K;c.translate((OX-M.cam.x)*s+W/2,(OY-M.cam.y)*s+cy);c.scale(k,k);c.lineJoin=c.lineCap="round";
    var lin=function(p,col,w,a){if(!(a>0))return;c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=w/k;c.stroke(p)};
    lin(g.bord,"#c9d2de",.8,.5);lin(g.iran,"#fff",1.4,.85);
    if(A.blocco>0){lin(g.costa,"#3f8bed",22,A.blocco*.2);lin(g.costa,"#3f8bed",11,A.blocco*.38);lin(g.costa,"#b3dcfd",2.6,A.blocco)}
    c.restore();c.setTransform(D,0,0,D,0,0);c.globalAlpha=1;
    (M.punti||[]).forEach(function(d){if(!(M.pa>0))return;var p=M.pt(d.lon,d.lat);c.globalAlpha=M.pa*.35;c.fillStyle=d.col;c.beginPath();c.arc(p[0],p[1],9,0,7);c.fill();c.globalAlpha=M.pa;c.beginPath();c.arc(p[0],p[1],4,0,7);c.fill();c.strokeStyle="#fff";c.lineWidth=1;c.stroke()});
    c.lineWidth=1;M.linee.forEach(function(l){c.globalAlpha=1;c.strokeStyle="#ead9a6";c.beginPath();c.moveTo(l.x,l.y);c.lineTo(l.u,l.v);c.stroke();c.fillStyle="#ead9a6";if(l.i){c.setLineDash([3,3]);c.beginPath();c.arc(l.x,l.y,13,0,7);c.globalAlpha=.16;c.fill();c.globalAlpha=1;c.stroke();c.setLineDash([])}else{c.beginPath();c.arc(l.x,l.y,3.4,0,7);c.fill()}});
    c.textBaseline="middle";(M.nomi||[]).forEach(function(n){if(!(n.a>0))return;var p=M.pt(n.lon,n.lat);if(p[0]<4||p[0]>W-4||p[1]<4||p[1]>H)return;c.globalAlpha=n.a;c.font=(n.solo?"500 ":"600 ")+(W<520?11:12.5)+"px 'Libre Franklin',Arial,sans-serif";c.textAlign=n.solo?"center":n.t||"left";var lw=c.measureText(n.n).width,dx=n.solo?0:n.t==="right"?-7:7,sx=n.solo?p[0]-lw/2:n.t==="right"?p[0]+dx-lw:p[0]+dx;if(sx<4||sx+lw>W-4)return;if(!n.solo){c.fillStyle="#fff";c.beginPath();c.arc(p[0],p[1],2.4,0,7);c.fill()}c.strokeStyle="rgba(5,7,12,.85)";c.lineWidth=3;c.strokeText(n.n,p[0]+dx,p[1]);c.fillStyle=n.solo?"#c9d2de":"#fff";c.fillText(n.n,p[0]+dx,p[1])});
    c.globalAlpha=1};
  function ridisegna(){if(attesa)return;attesa=requestAnimationFrame(function(){attesa=0;M.disegna()})}
  M.ridisegna=ridisegna;M.misura();return M}
window.MappaIR={X:X,Y:Y,url:url,basi:BASI,immagini:immagini,crea:Mappa,pronta:Promise.all([geo,immagini]).then(function(r){return r[0]}),
  csv:function(p){return window.RIS[p]?Promise.resolve(Radar.parseCSV(window.RIS[p])):Radar.loadCSV(B+p)}};
})();
