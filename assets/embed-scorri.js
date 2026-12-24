/* Radar – QN · scorrimento della mappa nel CMS. Va dopo embed.min.js nello snippet delle mappe a scorrimento.
   Tiene fermo l’iframe mentre la pagina scorre e gli manda l’avanzamento. Se un contenitore del sito
   lo impedisce (overflow), non fa nulla: la mappa si usa con i pulsanti */
(function(){
  var O="https://antoniodelprete10-cloud.github.io";
  Array.prototype.forEach.call(document.querySelectorAll('iframe[src*="/?cms"]'),function(f){
    if(f.__scorri||f.src.indexOf(O+"/")!==0)return;f.__scorri=1;
    for(var e=f.parentElement;e&&e!==document.body;e=e.parentElement){if(/hidden|auto|scroll/.test(getComputedStyle(e).overflowY))return}
    var w=document.createElement("div"),N=0,T=0,q=0,Y=0;w.style.position="relative";f.parentNode.insertBefore(w,f);w.appendChild(f);f.style.display="block";
    function misura(){if(!N)return;T=f.offsetHeight+76>innerHeight?72-Y:72;f.style.position="sticky";f.style.top=T+"px";w.style.height=f.offsetHeight+(N-1)*Math.max(420,innerHeight*.8)+"px";manda()}
    function manda(){q=0;if(!N)return;var c=w.offsetHeight-f.offsetHeight,p=(T-w.getBoundingClientRect().top)/c;f.contentWindow.postMessage({sentinel:"radar-qn",type:"scorri",p:Math.max(0,Math.min(1,p)),vh:innerHeight},O)}
    addEventListener("message",function(e){var d=e.data;if(e.origin!==O||e.source!==f.contentWindow||!d||d.sentinel!=="radar-qn")return;
      if(d.type==="tappe"){N=+d.n;Y=+d.y||0;misura()}else if(d.type==="height")setTimeout(misura,60);
      else if(d.type==="vai")scrollTo({top:scrollY+w.getBoundingClientRect().top-T+(w.offsetHeight-f.offsetHeight)*d.p+1,behavior:"smooth"})});
    addEventListener("scroll",function(){if(!q)q=requestAnimationFrame(manda)},{passive:true});addEventListener("resize",misura);
  });
})();
