(function(){
  function rgb(c){var m=(c.match(/[\d.]+/g)||[0,0,0,0]).map(Number);return c.indexOf("color(")===0?null:[m[0],m[1],m[2],m.length>3?m[3]:1];}
  function lum(c){function f(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);}return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2]);}
  function ratio(a,b){var x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
  function background(e){
    var layers=[];
    for(var p=e;p;p=p.parentElement){
      var s=getComputedStyle(p);
      if(s.backgroundImage!=="none" && p!==document.body && p!==document.documentElement) return null;
      var c=rgb(s.backgroundColor); if(c && c[3]>0){layers.push(c); if(c[3]>=1) break;}
    }
    var dark=/dark/i.test(document.documentElement.className+" "+document.body.className+" "+(document.documentElement.getAttribute("data-theme")||""));
    var out=dark?[10,15,28]:[241,245,249];
    for(var i=layers.length-1;i>=0;i--){var l=layers[i];out=[0,1,2].map(function(k){return l[k]*l[3]+out[k]*(1-l[3]);});}
    return out;
  }
  function run(){
    document.querySelectorAll("[data-ku-cfix]").forEach(function(e){e.style.removeProperty("color");e.removeAttribute("data-ku-cfix");});
    var list=[];
    var __els=document.querySelectorAll("#app-shell .page-view.active :is(h1,h2,h3,h4,p,span,label,button,a)");var __cap=Math.min(__els.length,180);for(var __i=0;__i<__cap;__i++){(function(e){
      if(!e.offsetWidth||e.disabled) return;
      if(!Array.prototype.some.call(e.childNodes,function(n){return n.nodeType===3&&n.textContent.trim();})) return;
      var fg=rgb(getComputedStyle(e).color); if(!fg||fg[3]===0) return;
      var bg=background(e); if(!bg||ratio(fg,bg)>=2.2) return;
      list.push([e,lum(bg)>0.3?"#1e293b":"#e2e8f0"]);
    })(__els[__i]);}
    list.forEach(function(x){x[0].style.setProperty("color",x[1],"important");x[0].setAttribute("data-ku-cfix","1");});
  }
  var t;
  function scheduleIdle(){
    clearTimeout(t);
    t=setTimeout(function(){
      if(window.requestIdleCallback) window.requestIdleCallback(run,{timeout:1200});
      else run();
    }, 600);
  }
  window.addEventListener("load",scheduleIdle,{once:true});
  var mo=new MutationObserver(scheduleIdle);
  [document.documentElement,document.body].forEach(function(n){mo.observe(n,{attributes:true,attributeFilter:["class","data-theme"]});});
})();
