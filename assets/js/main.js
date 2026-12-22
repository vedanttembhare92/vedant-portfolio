
"use strict";
var $=function(s){return document.querySelector(s)};
var themeBtn=$("#themeBtn"),lanternBtn=$("#lanternBtn");
function setTheme(t){
  document.documentElement.setAttribute("data-theme",t);
  themeBtn.setAttribute("aria-label",t==="dark"?"Switch to light mode":"Switch to dark mode");
  if(lanternBtn)lanternBtn.setAttribute("aria-pressed",String(t==="dark"));
}
function toggleTheme(){setTheme(document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark");}
setTheme(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
themeBtn.addEventListener("click",toggleTheme);
if(lanternBtn)lanternBtn.addEventListener("click",toggleTheme);
var soundOn=true,audioCtx=null;
$("#soundBtn").addEventListener("click",function(){
  soundOn=!soundOn;this.setAttribute("aria-pressed",String(soundOn));
  this.querySelector(".snd-waves").style.opacity=soundOn?"1":".25";
});
function beep(freq,dur){
  if(!soundOn)return;
  try{
    audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==="suspended")audioCtx.resume();
    var o=audioCtx.createOscillator(),g=audioCtx.createGain();
    o.type="square";o.frequency.value=freq;g.gain.setValueAtTime(.06,audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+dur);
    o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+dur);
  }catch(e){}
}
function setMode(agent){
  /* Agent view hides the player; stop the song rather than leave
     it playing with no pause button on screen. */
  if(agent&&typeof songOpen!=="undefined"&&songOpen)closeSongPlayer();
  document.body.classList.toggle("agent",agent);
  $("#btnHuman").setAttribute("aria-pressed",String(!agent));
  $("#btnAgent").setAttribute("aria-pressed",String(agent));
  window.scrollTo({top:0,behavior:"smooth"});
}
/* Favourite-song player: plain Spotify embed, loaded on CD click.
   Play/pause is Spotify's own native button inside the embed.
   Stopping must fully unload that embed: merely hiding the player
   (or leaving a second copy of the iframe behind) keeps the audio
   playing with nothing on screen to pause, so closing destroys
   every Spotify iframe in the page, not just the visible one. */
var songOpen=false;
function destroySongFrames(){
  var frames=document.querySelectorAll('iframe[src*="open.spotify.com"]');
  for(var i=0;i<frames.length;i++){
    /* Point it at about:blank first so the embed unloads and its
       audio stops even before the node leaves the DOM. */
    try{frames[i].src="about:blank";}catch(e){}
    if(frames[i].parentNode)frames[i].parentNode.removeChild(frames[i]);
  }
  $("#songEmbed").innerHTML="";
}
function syncCdButton(){
  var btn=$("#cdBtn");
  btn.setAttribute("aria-expanded",String(songOpen));
  btn.setAttribute("aria-label",songOpen
    ?"Stop the song and hide the Spotify player: Too Many Nights by Metro Boomin, Future and Don Toliver"
    :"Play my favourite song: Too Many Nights by Metro Boomin, Future and Don Toliver");
  btn.title=songOpen?"Stop the song":"My favourite song";
}
function openSongPlayer(){
  destroySongFrames(); /* never more than one player, ever */
  songOpen=true;
  var frame=document.createElement("iframe");
  frame.title="Spotify player: Too Many Nights by Metro Boomin, Future and Don Toliver";
  frame.setAttribute("allow","autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture");
  frame.setAttribute("allowfullscreen","");
  frame.src="https://open.spotify.com/embed/track/2Hh3ETdQKrmSI3QS0hme7g?utm_source=generator";
  $("#songPlayer").hidden=false;
  $("#songEmbed").appendChild(frame);
  syncCdButton();
}
function closeSongPlayer(){
  songOpen=false;
  destroySongFrames();
  $("#songPlayer").hidden=true;
  if(document.activeElement&&document.activeElement.tagName==="IFRAME")document.activeElement.blur();
  syncCdButton();
}
$("#cdBtn").addEventListener("click",function(){
  if(songOpen)closeSongPlayer();else openSongPlayer();
  beep(songOpen?740:440,.08);
});
$("#btnHuman").addEventListener("click",function(){setMode(false);});
$("#btnAgent").addEventListener("click",function(){setMode(true);});
$("#copyBtn").addEventListener("click",function(){
  var btn=this,text=$("#agentText").textContent;
  function done(){btn.textContent="Copied ✓";setTimeout(function(){btn.textContent="Copy profile";},2000);}
  function fallback(){
    var ta=document.createElement("textarea");ta.value=text;document.body.appendChild(ta);
    ta.select();try{document.execCommand("copy");done();}catch(e){btn.textContent="Copy failed";}
    document.body.removeChild(ta);
  }
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done,fallback);}
  else fallback();
});
$("#copyEmailBtn").addEventListener("click",function(){
  var btn=this,email="vedanttembhare72@gmail.com",status=$("#copyEmailStatus");
  function done(){
    btn.classList.add("copied");btn.setAttribute("aria-label","Email copied");status.textContent="Email copied";
    setTimeout(function(){btn.classList.remove("copied");btn.setAttribute("aria-label","Copy email address");status.textContent="";},2000);
  }
  function fallback(){
    var ta=document.createElement("textarea");ta.value=email;document.body.appendChild(ta);
    ta.select();try{document.execCommand("copy");done();}catch(e){status.textContent="Copy failed";}
    document.body.removeChild(ta);
  }
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(email).then(done,fallback);}
  else fallback();
});
(function(){
  /* GitHub contribution chart: live data, refreshed weekly.
     Fetches @vedanttembhare92's real contributions from the public
     contributions API, caches them in localStorage for 7 days, and
     re-renders the green squares from that. If the fetch fails
     (offline / API down) the static snapshot below stays on screen,
     so the chart is never blank or broken. */
  var heat=$("#heat"),countEl=$("#heatCount"),subEl=$("#heatSub"),monthsEl=$("#heatMonths");
  var MONTHS=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var CACHE_KEY="gh-contributions-vedanttembhare92-v1";
  var WEEK_MS=7*24*60*60*1000;
  var API="https://github-contributions-api.jogruber.de/v4/vedanttembhare92?y=last";

  function renderStatic(){
    var active={"21,3":[1,"1 contribution on 13 May 2026"],"35,4":[3,"3 contributions on 20 Aug 2026"],"40,3":[3,"3 contributions on 23 Sep 2026"],"48,4":[3,"3 contributions on 19 Nov 2026"]};
    var html="";
    for(var c=0;c<53;c++){html+='<div class="col">';
      for(var r=0;r<7;r++){var k=c+","+r;
        html+='<div class="cell'+(active[k]?" l"+active[k][0]:"")+'"'+(active[k]?' title="'+active[k][1]+'"':"")+'></div>';}
      html+="</div>";}
    heat.innerHTML=html;
  }

  function fmtDate(iso){
    var p=iso.split("-");
    return parseInt(p[2],10)+" "+MONTHS[parseInt(p[1],10)-1]+" "+p[0];
  }

  function renderLive(data,fetchedAt){
    var days=data&&data.contributions;
    if(!days||!days.length)return false;
    /* Validate + normalise; bail to the static chart on bad data. */
    var clean=[],total=0,i,d;
    for(i=0;i<days.length;i++){
      d=days[i];
      if(!d||!/^\d{4}-\d{2}-\d{2}$/.test(d.date))return false;
      var count=Math.max(0,parseInt(d.count,10)||0);
      var level=Math.min(4,Math.max(0,parseInt(d.level,10)||0));
      clean.push({date:d.date,count:count,level:level});
      total+=count;
    }
    if(data.total&&typeof data.total.lastYear==="number")total=data.total.lastYear;

    /* Columns are weeks (Sun–Sat, like GitHub). Pad the first/last
       week with invisible cells so every column is 7 tall. */
    var first=new Date(clean[0].date+"T00:00:00Z");
    var cells=[],pad;
    for(pad=0;pad<first.getUTCDay();pad++)cells.push(null);
    for(i=0;i<clean.length;i++)cells.push(clean[i]);
    while(cells.length%7)cells.push(null);

    var html="";
    for(var c=0;c<cells.length;c+=7){
      html+='<div class="col">';
      for(var r=0;r<7;r++){
        d=cells[c+r];
        if(!d){html+='<div class="cell" style="visibility:hidden"></div>';continue;}
        var label=(d.count===0?"No contributions":d.count+(d.count===1?" contribution":" contributions"))+" on "+fmtDate(d.date);
        html+='<div class="cell'+(d.level?" l"+d.level:"")+'" title="'+label+'"></div>';
      }
      html+="</div>";
    }
    heat.innerHTML=html;

    countEl.textContent=total+(total===1?" contribution":" contributions");
    var when=new Date(fetchedAt);
    subEl.textContent="@vedanttembhare92 · updated "+when.getDate()+" "+MONTHS[when.getMonth()]+" "+when.getFullYear()+" · refreshes weekly";
    heat.setAttribute("aria-label","GitHub contribution heatmap: "+total+" contributions in the last year");

    /* Month labels from the first to the last day shown. */
    var startM=parseInt(clean[0].date.slice(5,7),10)-1;
    var startY=parseInt(clean[0].date.slice(0,4),10);
    var endM=parseInt(clean[clean.length-1].date.slice(5,7),10)-1;
    var endY=parseInt(clean[clean.length-1].date.slice(0,4),10);
    var labels="",y=startY,m=startM;
    while(y<endY||(y===endY&&m<=endM)){
      labels+="<span>"+MONTHS[m]+"</span>";
      m++;if(m===12){m=0;y++;}
    }
    monthsEl.innerHTML=labels;
    return true;
  }

  function readCache(){
    try{
      var raw=window.localStorage.getItem(CACHE_KEY);
      if(!raw)return null;
      var parsed=JSON.parse(raw);
      if(!parsed||typeof parsed.fetchedAt!=="number"||!parsed.data)return null;
      return parsed;
    }catch(e){return null;}
  }
  function writeCache(data){
    try{window.localStorage.setItem(CACHE_KEY,JSON.stringify({fetchedAt:Date.now(),data:data}));}catch(e){}
  }

  renderStatic(); /* instant paint + offline fallback */

  var cache=readCache();
  if(cache&&Date.now()-cache.fetchedAt<WEEK_MS){
    renderLive(cache.data,cache.fetchedAt); /* fresh enough: this week's chart */
    return;
  }
  if(!window.fetch)return;
  fetch(API).then(function(res){
    if(!res.ok)throw new Error("HTTP "+res.status);
    return res.json();
  }).then(function(data){
    if(renderLive(data,Date.now()))writeCache(data);
    else if(cache)renderLive(cache.data,cache.fetchedAt);
  }).catch(function(){
    /* Offline / API down: keep last week's cached chart if we have
       one, otherwise the static snapshot already on screen. */
    if(cache)renderLive(cache.data,cache.fetchedAt);
  });
})();
var PROJECTS={
  walmart:{name:"Walmart Sales Prediction",kind:"Machine Learning · Featured",color:"#8a5a2b",gem:"#46c173",
    desc:"A machine learning project that predicts Walmart sales from historical data, from raw preprocessing all the way to an evaluated Random Forest model.",
    feats:["Data preprocessing and exploratory analysis","Historical sales analysis","Feature engineering","Random Forest Regression","Model evaluation using MAE, RMSE and R²","Best Random Forest R² score: 95.61%"],
    tech:["Python","Pandas","NumPy","Machine Learning","Random Forest"],
    links:[["GitHub profile ↗","https://github.com/vedanttembhare92"]]},
  cafe:{name:"Cafe Management Website",kind:"Web · HTML / CSS / JavaScript",color:"#a05c22",gem:"#f59e42",
    desc:"A responsive cafe website built using HTML, CSS and JavaScript.",
    feats:["Responsive layout for phone and desktop","Built with plain HTML, CSS and JavaScript","Cafe menu and browsing experience"],
    tech:["HTML","CSS","JavaScript"],
    links:[["View repo ↗","https://github.com/vedanttembhare92/cafe-management-website"]]},
  portfolio:{name:"Vedant Portfolio (this website)",kind:"Web · HTML / CSS / JavaScript",color:"#6b4a8a",gem:"#57b8d6",
    desc:"Personal portfolio website with a Minecraft-inspired hero, Fruit Run mini-game, Human/Agent toggle and light/dark themes, built with HTML, CSS and JavaScript.",
    feats:["Minecraft-inspired animated hero","Fruit Run mini-game","Human/Agent toggle","Light and dark themes"],
    tech:["HTML","CSS","JavaScript"],
    links:[["View repo ↗","https://github.com/vedanttembhare92/vedant-portfolio"]]},
  project:{name:"Project",kind:"GitHub repository",color:"#3f6b4f",gem:"#e05260",
    desc:"A public project repository on my GitHub profile.",
    feats:["Open the repository to see the code and README"],
    tech:["GitHub"],
    links:[["View repo ↗","https://github.com/vedanttembhare92/Project"]]}
};
function chestSVG(p){
  return '<svg viewBox="0 0 96 80" aria-hidden="true">'
  +'<rect x="8" y="26" width="80" height="46" rx="4" fill="'+p.color+'"/>'
  +'<rect x="8" y="14" width="80" height="20" rx="9" fill="'+p.color+'"/>'
  +'<rect x="8" y="14" width="80" height="7" rx="3" fill="rgba(255,255,255,.25)"/>'
  +'<rect x="8" y="32" width="80" height="6" fill="rgba(0,0,0,.28)"/>'
  +'<rect x="14" y="14" width="7" height="58" fill="rgba(0,0,0,.22)"/><rect x="75" y="14" width="7" height="58" fill="rgba(0,0,0,.22)"/>'
  +'<rect x="41" y="28" width="14" height="18" rx="3" fill="#f7c948"/><rect x="45" y="34" width="6" height="7" fill="#7a5410"/>'
  +'<rect x="44" y="4" width="8" height="8" transform="rotate(45 48 8)" fill="'+p.gem+'"/></svg>';
}
(function(){
  var grid=$("#chestGrid"),html="";
  Object.keys(PROJECTS).forEach(function(id){var p=PROJECTS[id];
    html+='<button class="chest" data-open="'+id+'" aria-label="Open '+p.name+' details">'+chestSVG(p)
      +'<span class="name">'+p.name+'</span><span class="kind">'+p.kind+'</span><span class="open-hint">Open chest →</span></button>';});
  grid.innerHTML=html;
})();
var lastFocus=null;
function openProject(id){
  var p=PROJECTS[id];if(!p)return;lastFocus=document.activeElement;
  $("#modalTitle").textContent=p.name;$("#modalKind").textContent=p.kind;$("#modalDesc").textContent=p.desc;
  $("#modalFeats").innerHTML=p.feats.map(function(f){return "<li>"+f+"</li>";}).join("");
  $("#modalChips").innerHTML=p.tech.map(function(t){return '<span class="chip">'+t+"</span>";}).join("");
  $("#modalLinks").innerHTML=p.links.map(function(l){return '<a class="btn" target="_blank" rel="noopener" href="'+l[1]+'">'+l[0]+"</a>";}).join("");
  $("#modalBack").classList.add("show");$("#modalClose").focus();beep(660,.09);
}
function closeProject(){$("#modalBack").classList.remove("show");if(lastFocus&&lastFocus.focus)lastFocus.focus();}
document.addEventListener("click",function(e){
  var t=e.target.closest?e.target.closest("[data-open]"):null;if(t)openProject(t.getAttribute("data-open"));
});
$("#modalClose").addEventListener("click",closeProject);
$("#modalBack").addEventListener("click",function(e){if(e.target===this)closeProject();});
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeProject();});
$("#allBtn").addEventListener("click",function(){
  var s=$("#allProjects"),open=s.classList.toggle("open");
  this.setAttribute("aria-expanded",String(open));
  this.textContent=open?"Hide all projects ↑":"All projects →";
  if(open)s.scrollIntoView({behavior:"smooth",block:"start"});
});
(function(){
  var bee=$("#bee");
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  function move(){
    var max=document.documentElement.scrollHeight-window.innerHeight;
    var p=max>0?window.scrollY/max:0;
    bee.style.top=(190+p*Math.max(0,window.innerHeight-230))+"px";
    bee.style.transform="rotate("+Math.sin(window.scrollY/90)*9+"deg)";
  }
  window.addEventListener("scroll",move,{passive:true});window.addEventListener("resize",move);move();
})();
(function(){
  var cv=$("#scene"),ctx=cv.getContext("2d"),W=cv.width,H=cv.height;
  /* Three Minecraft themes:
     0 = lush forest day (blue-mint sky, square sun, dark canopy and
     vines across the top, sage hills — no mushrooms, no trees on
     the ground line, no floating lanterns), 1 = sunset/dusk village
     (orange-purple sky, square sun), 2 = night (square moon, stars). */
  var scenes=[
    {sky:["#79c7e8","#a8dfc9","#d8f3dc"],sun:"#ffdf6b",cloud:"#ffffff",
     hill1:"#4c8f49",hill2:"#2f6b35",ground:"#57a83c",grassLight:"#7ed957",
     dirt:"#8a5a2b",dirtDark:"#6e4520",dirtLight:"#a8743c",
     tree:"#2e7d32",treeDark:"#1d5524",treeLight:"#4caf50",trunk:"#6b4423",water:"#3d9bc4"},
    {sky:["#3b2f7a","#b84a7a","#ff9e57"],sun:"#ffd76b",cloud:"#e88bb0",
     hill1:"#5a3a5e",hill2:"#3d2b45",ground:"#6b7a35",grassLight:"#93a84b",
     dirt:"#6e4520",dirtDark:"#54331a",dirtLight:"#8a5a2b",
     tree:"#2e4a2a",treeDark:"#1d331c",treeLight:"#46663a",trunk:"#4a3018",water:"#7a4a7a"},
    {sky:["#0b1633","#16294f","#24406e"],sun:"#eef2ff",cloud:"#1c2f52",
     hill1:"#1a2e3a",hill2:"#12241c",ground:"#1e4d33",grassLight:"#2f7a4a",
     dirt:"#4a3018",dirtDark:"#36220f",dirtLight:"#5d4020",
     tree:"#14301f",treeDark:"#0c2013",treeLight:"#1e4d33",trunk:"#33200f",water:"#16324f"}
  ];
  var sceneIdx=0,prevIdx=0,trans=1,playing=false,over=false,t=0,lastSceneSwap=Date.now(),themeTimer=0;
  var dots=document.querySelectorAll(".scene-dots button");
  function setScene(i){
    if(i===sceneIdx)return;
    prevIdx=sceneIdx;sceneIdx=i;trans=0;
    dots.forEach(function(d,j){d.classList.toggle("on",j===i);});
  }
  dots.forEach(function(d){d.addEventListener("click",function(){setScene(+d.getAttribute("data-scene"));lastSceneSwap=Date.now();});});
  function R(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
  function hash(n){var x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x);}
  function wrapX(i,spacing,scroll,factor,margin){
    var span=W+margin*2;
    return ((i*spacing-scroll*factor)%span+span)%span-margin;
  }
  function drawWorld(sc,scroll,idx){
    var i,x,y,k;
    /* sky bands with pixel dither between them */
    for(i=0;i<3;i++){ctx.fillStyle=sc.sky[i];ctx.fillRect(0,Math.floor(i*H/3),W,Math.ceil(H/3)+1);}
    for(i=0;i<60;i++){x=(i*53)%W;y=(i%2?H/3:2*H/3)-6+((i*7)%3)*6;R(x,y,10,6,sc.sky[i%2?0:1]);}
    /* stars + square moon at night; square sun by day / sunset */
    if(idx===2){
      ctx.fillStyle="#ffffff";
      for(i=0;i<70;i++){var sx=(i*197)%W,sy=(i*89)%170+6;ctx.globalAlpha=.35+hash(i)*.65;ctx.fillRect(sx,sy,hash(i+9)>.8?4:2,hash(i+9)>.8?4:2);}
      ctx.globalAlpha=1;
      R(128,34,72,72,"rgba(220,232,255,.18)");R(140,46,48,48,sc.sun);
      R(150,56,12,12,"#c9d2e8");R(168,74,9,9,"#c9d2e8");R(146,80,7,7,"#d5ddef");
    }else if(idx===1){
      R(W*.56-52,H-252,128,128,"rgba(255,180,80,.28)");
      R(W*.56-32,H-232,64,64,sc.sun);R(W*.56-32,H-232,64,10,"#ffe89a");
    }else{
      R(W-228,26,92,92,"rgba(255,230,130,.30)");
      R(W-210,44,56,56,sc.sun);R(W-210,44,56,10,"#ffec9a");
    }
    /* blocky flat-bottomed clouds */
    for(i=0;i<5;i++){
      x=wrapX(i,290,t*16,1,190);y=30+(i%3)*36;
      ctx.globalAlpha=idx===2?.85:.92;
      R(x,y,120,20,sc.cloud);R(x+22,y-16,64,16,sc.cloud);R(x+10,y+20,84,10,sc.cloud);
      if(idx!==2)R(x+22,y-16,64,6,"rgba(255,255,255,.55)");
      ctx.globalAlpha=1;
    }
    /* stepped blocky far hills */
    var bars=[52,92,64,122,88,142,104,128,76,112];
    ctx.globalAlpha=.6;
    for(i=0;i<bars.length;i++){
      x=wrapX(i,W/6,scroll,.22,180);
      R(x,H-64-bars[i],W/6-16,bars[i],sc.hill1);
      R(x,H-64-bars[i],W/6-16,10,sc.hill1);
    }
    ctx.globalAlpha=1;
    /* mid hill silhouette */
    ctx.fillStyle=sc.hill2;ctx.beginPath();ctx.moveTo(0,H-64);
    for(x=0;x<=W;x+=16){y=H-116+Math.sin((x+scroll*.45)/150)*24;ctx.lineTo(x,y);}
    ctx.lineTo(W,H-64);ctx.closePath();ctx.fill();
    /* lake strip at sunset / night with light reflections */
    if(idx!==0){
      R(0,H-92,W,28,sc.water);
      for(i=0;i<26;i++){
        x=wrapX(i,74,scroll,.5,60);y=H-88+(i%3)*8;
        R(x,y,26,3,idx===2?"rgba(190,215,255,.5)":"rgba(255,190,110,.65)");
      }
      var rx2=idx===2?164:W*.56;
      for(i=0;i<5;i++)R(rx2-16+((i*13)%24),H-90+i*6,34-(i%3)*7,3,idx===2?"rgba(235,242,255,.8)":"rgba(255,215,120,.9)");
    }
    /* village silhouette with lit windows at dusk */
    if(idx===1){
      for(i=0;i<4;i++){
        x=wrapX(i,330,scroll,.38,240);
        var hw=86+(i%2)*26,hh=48+(i%3)*14,by=H-64;
        R(x,by-hh,hw,hh,"#33203d");
        R(x-8,by-hh-14,hw+16,14,"#241630");R(x+8,by-hh-26,hw-16,12,"#241630");
        R(x+hw/2-16,by-hh-36,32,10,"#1a0f24");
        for(k=0;k<4;k++)if(hash(i*10+k)>.3)R(x+12+(k%2)*(hw-34),by-hh+14+Math.floor(k/2)*22,11,13,"#ffd76b");
        R(x+hw/2-8,by-26,16,26,"#1a0f24");
      }
    }
    /* lush canopy + vines across the top in the day forest */
    if(idx===0){
      for(i=0;i<9;i++){
        x=wrapX(i,150,scroll,.3,120);
        var ch=26+hash(i*7)*44;
        R(x,0,132,ch,"#1d5524");R(x+14,ch,72,16,"#256b2e");R(x+34,ch+16,36,12,"#2e7d32");
        for(k=0;k<5;k++)R(x+8+hash(i*13+k)*110,6+hash(i*5+k)*(ch-12),10,10,k%2?"#2e7d32":"#4caf50");
        if(i%2===1){var vx=x+96;R(vx,ch,5,44+hash(i)*36,"#2e7d32");
          R(vx-5,ch+22,9,9,"#4caf50");R(vx+6,ch+44,9,9,"#388e3c");}
      }
    }
    /* fireflies in the forest / at night */
    if(idx!==1){
      for(i=0;i<16;i++){
        x=(i*173+Math.sin(t*1.3+i*2.1)*26)%W;y=H-120-hash(i*3)*90+Math.cos(t*1.7+i)*10;
        ctx.globalAlpha=.45+.55*Math.abs(Math.sin(t*2+i*1.7));
        R(x,y,4,4,"#ffe89a");
      }
      ctx.globalAlpha=1;
    }
    /* grass-block ground: bright grass top, pixel dirt below */
    R(0,H-64,W,64,sc.dirt);
    var cell=32,off=Math.floor(scroll)%cell;
    for(x=-cell;x<W+cell;x+=cell){
      var wx=x-off,col=Math.floor((x+scroll)/cell);
      for(k=0;k<4;k++){
        var hx2=wx+4+hash(col*7+k)*22,hy2=H-40+hash(col*11+k)*32;
        R(hx2,hy2,8,6,k%2?sc.dirtDark:sc.dirtLight);
      }
      R(wx,H-64,2,64,"rgba(0,0,0,.14)");
    }
    R(0,H-64,W,24,sc.ground);
    R(0,H-64,W,7,sc.grassLight);
    for(x=-cell;x<W+cell;x+=cell){
      var gx=x-off,gcol=Math.floor((x+scroll)/cell);
      for(k=0;k<4;k++)R(gx+3+hash(gcol*5+k)*24,H-56+hash(gcol*9+k)*12,7,6,k%2?sc.grassLight:sc.treeDark);
      R(gx+6+hash(gcol*3)*18,H-40,8,7,sc.ground); /* grass hanging into dirt */
    }
    /* tall grass tufts + pixel flowers on the grass line */
    var fc=["#f59e42","#e05260","#ffffff","#ffd93d"];
    for(i=0;i<20;i++){
      x=wrapX(i,97,scroll,1,50);
      R(x,H-76,5,13,sc.grassLight);R(x+8,H-71,5,8,sc.ground);
      if(i%3===0){R(x+18,H-80,4,17,sc.treeDark);R(x+13,H-90,14,12,fc[i%4]);R(x+17,H-86,6,5,"#fff7d6");}
    }
  }
  function drawComposite(scroll){
    if(trans<1){
      drawWorld(scenes[prevIdx],scroll,prevIdx);
      ctx.globalAlpha=trans*trans*(3-2*trans);
      drawWorld(scenes[sceneIdx],scroll,sceneIdx);
      ctx.globalAlpha=1;
      trans=Math.min(1,trans+.016/1.6);
    }else drawWorld(scenes[sceneIdx],scroll,sceneIdx);
  }
  /* Alex-like blocky runner: orange hair, green top, brown pants, iron sword */
  function limb(sx,sy,len,w,angle,c1,c2,split){
    ctx.save();ctx.translate(sx,sy);ctx.rotate(angle);
    R(-w/2,0,w,split,c1);R(-w/2,split,w,len-split,c2);
    ctx.restore();
    return [sx+Math.sin(angle)*len,sy+Math.cos(angle)*len];
  }
  function drawRunner(x,y,frame,air){
    var sw=air?0:Math.sin(frame*1.9)*.78;
    var legF=air?.85:sw,legB=air?-.55:-sw;
    var armF=air?-2.35:-sw*.9,armB=air?.7:sw*.9;
    /* ground shadow */
    var shY=H-62,shW=Math.max(16,42-(shY-y)*.16);
    ctx.globalAlpha=.28;R(x+21-shW/2,shY,shW,6,"#000000");ctx.globalAlpha=1;
    /* back limbs (darker) */
    limb(x+20,y-27,27,10,legB,"#5d3a1e","#2b2118",18);
    limb(x+20,y-45,24,9,armB,"#3d7a34","#d99a6c",9);
    /* torso: green top + belt */
    R(x+11,y-49,21,23,"#57a639");R(x+11,y-49,21,6,"#6fbf4a");
    R(x+11,y-31,21,5,"#3d7a34");R(x+11,y-27,21,3,"#4a3018");
    /* head: skin, short orange bob ending at chin, green eye */
    R(x+9,y-74,25,25,"#e8a87c");
    R(x+7,y-76,29,11,"#e8761e");R(x+7,y-76,29,4,"#f58a24");
    R(x+6,y-66,10,14,"#e8761e");R(x+6,y-54,8,5,"#d96a14"); /* bob side, stops at chin */
    R(x+24,y-66,10,6,"#e8761e"); /* fringe step */
    R(x+28,y-49,6,8,"#e8761e");R(x+29,y-43,4,3,"#d96a14"); /* small front strand */
    R(x+27,y-60,7,7,"#ffffff");R(x+30,y-60,4,7,"#2e8b3a");
    R(x+28,y-51,6,3,"#b85c4a");
    /* front leg + front arm holding a pixel iron sword */
    limb(x+22,y-27,27,10,legF,"#7a4a21","#3a2a1a",18);
    var hand=limb(x+23,y-45,24,9,armF,"#57a639","#f0b285",9);
    var hx=hand[0],hy=hand[1];
    R(hx-3,hy-3,7,7,"#3a2a1a"); /* grip */
    for(var s2=0;s2<4;s2++)R(hx+4+s2*6,hy-8-s2*7,8,8,s2%2?"#c8ccd4":"#e4e8ee");
    R(hx+28,hy-38,6,6,"#f2f4f8");
    R(hx-1,hy+2,10,4,"#26262b"); /* guard */
  }
  /* original Fruit Run stone obstacle, as it was first */
  function drawRock(x){
    var gy=H-64;
    R(x,gy-30,44,30,"#8d99a6");R(x+6,gy-42,30,14,"#a7b4c0");R(x+10,gy-24,10,8,"#6e7b88");
  }
  /* Minecraft zombie: green blocky head, teal shirt, purple pants.
     It actively WALKS toward Alex (extra leftward speed on top of the
     world scroll, added in step()), facing her with both arms
     stretched and grabbing toward her, legs striding in time with
     its own walk phase. If it touches Alex, the run is over. */
  function drawZombie(x,walk){
    var gy=H-64,sw=Math.sin(walk)*.68,bob=Math.abs(Math.cos(walk))*2.5;
    /* arms grab alternately toward Alex as it walks */
    var grab=Math.sin(walk)*4,grab2=Math.sin(walk+3.1416)*4;
    var nearHand=x-12-grab,farHand=x-6-grab2;
    ctx.globalAlpha=.28;R(x+2,gy+2,38,6,"#000000");ctx.globalAlpha=1;
    /* walking legs: purple pants, dark shoes, big strides */
    limb(x+19,gy-22,22,11,-sw,"#2e248f","#26262b",17);
    limb(x+23,gy-22,22,11,sw,"#3b2fb0","#3a3a40",17);
    /* torso: teal shirt, leaning in toward Alex */
    R(x+10,gy-44-bob,22,23,"#0e8f8f");R(x+10,gy-44-bob,22,6,"#12a5a5");
    R(x+26,gy-44-bob,6,23,"#0a6e7e");
    R(x+13,gy-32-bob,6,5,"#0a6e7e");R(x+22,gy-26-bob,5,5,"#12a5a5");
    /* far arm stretched forward (darker, slightly higher), grabbing */
    R(farHand,gy-46-bob,18-farHand+x,9,"#3d6626");
    R(farHand,gy-40-bob,18-farHand+x,3,"#2f521d");
    R(farHand,gy-46-bob,5,9,"#2f521d");
    /* head: dark green sides, lighter green face, black eyes */
    R(x+6,gy-72-bob,30,29,"#4a7c2f");
    R(x+6,gy-72-bob,30,6,"#3d6626");R(x+27,gy-72-bob,9,29,"#3a5f24");
    R(x+8,gy-64-bob,17,17,"#6aa84f");
    R(x+11,gy-58-bob,7,5,"#141414");R(x+23,gy-58-bob,6,5,"#141414");
    R(x+14,gy-49-bob,10,3,"#3d6626");
    R(x+9,gy-70-bob,5,5,"#5d9440");R(x+29,gy-66-bob,5,5,"#2f521d");
    R(x+28,gy-54-bob,5,6,"#2f521d");R(x+10,gy-47-bob,5,4,"#5d9440");
    /* near arm stretched forward toward Alex, grabbing as it walks */
    R(nearHand,gy-40-bob,18-nearHand+x,10,"#55873a");
    R(nearHand,gy-40-bob,18-nearHand+x,4,"#6aa84f");
    R(nearHand,gy-33-bob,18-nearHand+x,3,"#3d6626");
    R(nearHand,gy-40-bob,5,10,"#4a7c2f");
  }
  /* Minecraft ghast obstacle: pale blocky cube, closed eyes, tear streaks,
     small mouth, dangling tentacles, floating low over the ground */
  function drawGhast(x,frame,phase){
    var gy=H-64,bob=Math.sin(frame*.07+phase)*3,top=gy-64+bob;
    ctx.globalAlpha=.2;R(x+8,gy+2,34,6,"#000000");ctx.globalAlpha=1;
    /* dangling tentacles, swaying as it floats */
    for(var k=0;k<5;k++){
      var tx=x+4+k*10+Math.sin(frame*.09+phase+k*1.3)*2,tl=12+((k*7)%3)*5;
      R(tx,top+40,6,tl,k%2?"#8a8a91":"#a5a5ab");
      R(tx,top+40+tl-4,6,4,"#6e6e75");
    }
    /* cube body: pale face, grey side, lighter top */
    R(x,top,48,42,"#e3e3e6");
    R(x,top,48,7,"#f2f2f4");R(x+36,top,12,42,"#9a9aa1");R(x+36,top,12,7,"#b0b0b6");
    R(x,top+36,48,6,"#c9c9ce");R(x+36,top+36,12,6,"#82828a");
    /* pixel speckles */
    R(x+5,top+10,7,5,"#d0d0d5");R(x+24,top+8,8,5,"#d8d8dd");
    R(x+40,top+16,6,5,"#82828a");R(x+41,top+27,5,5,"#8a8a91");
    R(x+4,top+27,6,5,"#d0d0d5");
    /* closed eyes + tear streaks + small mouth */
    R(x+6,top+18,11,4,"#3a3a40");R(x+23,top+18,11,4,"#3a3a40");
    R(x+9,top+22,4,8,"#c4b8ba");R(x+27,top+22,4,8,"#c4b8ba");
    R(x+14,top+33,12,4,"#4a4a50");
  }
  function drawObstacle(o,frame){
    if(o.kind==="zombie")drawZombie(o.x,o.walk||0);
    else if(o.kind==="ghast")drawGhast(o.x,frame,o.phase);
    else drawRock(o.x);
  }
  /* Minecraft apple / golden apple / sweet berries */
  function drawFruit(x,y,kind){
    if(kind==="berry"){
      R(x+12,y,5,9,"#2e7d32");R(x+4,y+4,9,7,"#388e3c");
      R(x+2,y+10,13,13,"#c62828");R(x+16,y+13,13,13,"#d32f2f");R(x+9,y+22,13,12,"#b71c1c");
      R(x+5,y+13,4,4,"#ff8a80");R(x+19,y+16,4,4,"#ff8a80");
      return;
    }
    var body=kind==="gold"?"#f5c518":"#d32f2f",lite=kind==="gold"?"#ffd83d":"#e05260";
    R(x+13,y-7,5,10,"#6b4423");R(x+18,y-10,13,8,"#46a639");R(x+18,y-10,13,3,"#6fbf4a");
    R(x+3,y+3,24,24,body);R(x+3,y+3,24,6,lite);
    R(x+7,y+9,6,9,"rgba(255,255,255,.65)");
    R(x+3,y+23,24,4,kind==="gold"?"#d99a06":"#a51f2d");
  }
  var idleScroll=0;
  function banner(){
    if(playing)return;
    t+=.016;idleScroll+=1.1;
    if(Date.now()-lastSceneSwap>6000){setScene((sceneIdx+1)%3);lastSceneSwap=Date.now();}
    drawComposite(idleScroll);
    var bobY=H-64-Math.abs(Math.sin(t*7))*3;
    drawRunner(120+Math.sin(t*1.4)*8,bobY,Math.floor(t*7),false);
    drawFruit(310+Math.sin(t*2)*6,H-150+Math.cos(t*2.4)*8,"apple");
    drawFruit(650,H-170+Math.sin(t*2+2)*9,"gold");
    drawFruit(800+Math.sin(t*1.6+4)*6,H-130+Math.cos(t*2.1+1)*8,"berry");
    requestAnimationFrame(banner);
  }
  banner();
  /* Subway Surfers-style speed: every run starts at a normal,
     comfortable pace, then speed rises smoothly the further you
     run and the more fruit you score, up to a playable cap.
     reset() drops it back to normal for the next run. */
  var BASE_SPEED=4.6,MAX_SPEED=9.5;
  var hero=$("#hero"),score=0,best=0,speed=BASE_SPEED,dist=0,vy=0,groundY=H-64,py=groundY,rocks=[],fruits=[],frame=0,spawnT=0,fruitT=0,scroll=0,raf=null;
  function reset(){score=0;speed=BASE_SPEED;dist=0;vy=0;py=groundY;rocks=[];fruits=[];spawnT=70;fruitT=60;over=false;themeTimer=0;
    $("#score").textContent="0";$("#gameOver").classList.remove("show");}
  function jump(){if(playing&&!over&&py>=groundY-1){vy=-17.5;beep(520,.09);}}
  function step(){
    if(!playing)return;
    frame++;dist+=speed;scroll+=speed;
    /* gradual ramp: ~normal for the first stretch, noticeably
       faster after ~30s of running / scoring, capped at MAX_SPEED */
    speed=Math.min(MAX_SPEED,BASE_SPEED+dist/5200+score*.003);
    t+=.016;
    /* cycle the three Minecraft themes during play, ~every 12 seconds */
    if(++themeTimer>=720){themeTimer=0;setScene((sceneIdx+1)%3);}
    vy+=1.05;py+=vy;if(py>groundY){py=groundY;vy=0;}
    if(--spawnT<=0){
      /* jump over the original stone, a zombie, or a floating ghast;
         mobs come out more at night */
      var mr=Math.random(),kind;
      if(sceneIdx===2)kind=mr<.2?"rock":(mr<.6?"zombie":"ghast");
      else kind=mr<.4?"rock":(mr<.7?"zombie":"ghast");
      /* a zombie spawns a little further out: it walks toward Alex
         on top of the scroll, so this keeps the gap behind the
         previous obstacle (and your reaction time) fair */
      rocks.push({x:W+40+(kind==="zombie"?120:0),kind:kind,
        phase:Math.random()*6.28,walk:Math.random()*6.28});
      /* space obstacles by distance, not time, and widen the gap
         as speed rises so there is always room to land and jump
         again even at top speed */
      spawnT=Math.round((560+Math.random()*380+speed*30)/speed);
    }
    if(--fruitT<=0){
      var r=Math.random();
      fruits.push({x:W+40,y:groundY-96-Math.random()*70,kind:r<.18?"gold":(r<.38?"berry":"apple")});
      fruitT=130+Math.random()*140;
    }
    var rx=130,rw=42,rh=76;
    rocks.forEach(function(r2){
      if(r2.kind==="zombie"){
        /* only the green zombie walks toward Alex: extra leftward
           pace on top of the world scroll, growing a little with
           game speed, legs/arms animated from its own walk phase.
           Stone and ghast keep moving with the scroll only. */
        var walkSpeed=1.2+speed*.18;
        r2.x-=speed+walkSpeed;
        r2.walk=(r2.walk||0)+.24+walkSpeed*.02;
      }else r2.x-=speed;
    });fruits.forEach(function(f){f.x-=speed;});
    rocks=rocks.filter(function(r2){return r2.x>-70;});fruits=fruits.filter(function(f){return f.x>-50&&!f.got;});
    fruits.forEach(function(f){
      if(f.x<rx+rw&&f.x+30>rx&&f.y<py&&f.y+30>py-rh){f.got=true;score+=10;$("#score").textContent=score;beep(880,.1);}});
    var hit=rocks.some(function(r2){
      /* hitbox per obstacle: ghast floats low, stone as before.
         The zombie's box covers its grabbing hands and head, so
         if the zombie touches Alex at all, she is out. */
      var left=r2.kind==="zombie"?r2.x-12:(r2.kind==="ghast"?r2.x+6:r2.x+8);
      var right=r2.kind==="zombie"?r2.x+36:(r2.kind==="ghast"?r2.x+40:r2.x+38);
      var top=r2.kind==="zombie"?groundY-70:(r2.kind==="ghast"?groundY-54:groundY-40);
      return left<rx+rw-8&&right>rx+8&&py>top;
    });
    drawComposite(scroll);
    fruits.forEach(function(f){drawFruit(f.x,f.y,f.kind);});
    rocks.forEach(function(r2){drawObstacle(r2,frame);});
    drawRunner(rx,py,Math.floor(frame/6),py<groundY-2);
    if(hit){over=true;best=Math.max(best,score);$("#best").textContent=best;
      $("#finalScore").textContent="You collected "+(score/10)+" fruit · Score "+score+" · Best "+best;
      $("#gameOver").classList.add("show");beep(180,.3);return;}
    raf=requestAnimationFrame(step);
  }
  function startGame(){playing=true;hero.classList.add("playing");reset();beep(660,.1);
    cancelAnimationFrame(raf);raf=requestAnimationFrame(step);}
  function exitGame(){playing=false;hero.classList.remove("playing");$("#gameOver").classList.remove("show");
    cancelAnimationFrame(raf);lastSceneSwap=Date.now();banner();}
  $("#playBtn").addEventListener("click",startGame);
  $("#againBtn").addEventListener("click",startGame);
  $("#exitBtn").addEventListener("click",exitGame);
  $("#overExitBtn").addEventListener("click",exitGame);
  cv.addEventListener("pointerdown",function(){if(playing)jump();});
  document.addEventListener("keydown",function(e){
    if(playing&&(e.code==="Space"||e.code==="ArrowUp")){e.preventDefault();jump();}
  });
})();
(function(){
  var cv=$("#grass");
  if(!cv||!cv.getContext)return;
  var ctx=cv.getContext("2d"),H=110,GROUND=86;
  var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W=0,back=[],front=[],speckles=[],flowers=[];
  function rng(seed){
    return function(){
      seed|=0;seed=seed+0x6D2B79F5|0;
      var t=Math.imul(seed^seed>>>15,1|seed);
      t=t+Math.imul(t^t>>>7,61|t)^t;
      return((t^t>>>14)>>>0)/4294967296;
    };
  }
  function pick(rand,arr){return arr[Math.floor(rand()*arr.length)];}
  function build(){
    var rand,x,w,top;
    back=[];rand=rng(11235813);
    for(x=-18;x<W+18;){
      w=9+Math.floor(rand()*4);
      back.push({x:x,w:w,top:14+rand()*48,color:pick(rand,["#256b2a","#2b7a30"]),
        tip:null,bandY:0,amp:1.1+rand()*1.3,speed:.7+rand()*.8,phase:rand()*6.283});
      x+=w+3+rand()*5;
    }
    front=[];rand=rng(20261219);
    for(x=-16;x<W+16;){
      w=9+Math.floor(rand()*5);
      top=rand()<.18?52+rand()*24:6+rand()*42;
      front.push({x:x,w:w,top:top,
        color:pick(rand,["#66c44a","#46b03f","#2f8f2e","#4cb944","#57b93e","#3da33a","#35963a"]),
        tip:pick(rand,["#8ee66a","#7ed957","#9be15d","#6fd35a"]),
        bandY:(rand()<.35&&GROUND-top>42)?top+22+rand()*28:0,
        band:pick(rand,["#256b2a","#2b7a30"]),
        amp:2.1+rand()*2.1,speed:.75+rand()*1.05,phase:rand()*6.283});
      x+=w+2.5+rand()*5;
    }
    [-6,W-6].forEach(function(ex){
      front.push({x:ex,w:12,top:16+rand()*30,
        color:pick(rand,["#66c44a","#46b03f","#2f8f2e","#4cb944","#57b93e","#3da33a","#35963a"]),
        tip:pick(rand,["#8ee66a","#7ed957","#9be15d","#6fd35a"]),
        bandY:0,band:"#256b2a",
        amp:2.1+rand()*2.1,speed:.75+rand()*1.05,phase:rand()*6.283});
    });
    [-8,W-8].forEach(function(ex){
      back.push({x:ex,w:12,top:20+rand()*32,color:pick(rand,["#256b2a","#2b7a30"]),
        tip:null,bandY:0,amp:1.1+rand()*1.3,speed:.7+rand()*.8,phase:rand()*6.283});
    });
    speckles=[];rand=rng(777001);
    for(x=4;x<W;x+=26+rand()*44){
      speckles.push({x:x,y:pick(rand,[91,97,103]),
        color:pick(rand,["#256b2a","#1a5222","#17491e"])});
    }
    flowers=[];
    var tile=W<=640?480:960,tx;
    for(tx=0;tx<W+tile;tx+=tile){
      var yx=tx+(tile===480?104:178),bx=tx+(tile===480?356:742);
      var yCx=Math.min(yx,W-52),bCx=Math.min(bx,W-44);
      if(yx<W+70)flowers.push({kind:"yellow",cx:yCx,cy:40,stemW:8,leafY:66,leafW:16,
        speed:.8,phase:yx*.008});
      if(bx<W+70)flowers.push({kind:"blue",cx:bCx,cy:54,stemW:6,leafY:74,leafW:12,
        speed:.95,phase:bx*.008+1.3});
    }
  }
  function drawBlade(b,t,wind){
    var base=GROUND+4,height=base-b.top;
    var sway=Math.sin(t*b.speed+b.phase+b.x*.008)*b.amp*wind;
    for(var y=base;y>b.top;y-=8){
      var segTop=Math.max(b.top,y-8);
      var frac=(base-segTop)/height;
      var off=Math.round(sway*frac*frac*2)/2;
      ctx.fillStyle=segTop<=b.top+.1?(b.tip||b.color)
        :(b.bandY&&segTop<=b.bandY&&segTop>b.bandY-8?b.band:b.color);
      ctx.fillRect(b.x+off,segTop,b.w,y-segTop);
    }
  }
  function drawFlower(f,t,wind){
    var sway=Math.round(Math.sin(t*f.speed+f.phase)*2.6*wind*2)/2;
    var base=GROUND+4,height=base-f.cy,y,segTop,frac;
    ctx.fillStyle="#2b7a30";
    for(y=base;y>f.cy;y-=8){
      segTop=Math.max(f.cy,y-8);frac=(base-segTop)/height;
      ctx.fillRect(f.cx-f.stemW/2+Math.round(sway*frac*frac*2)/2,segTop,f.stemW,y-segTop);
    }
    ctx.fillStyle="#3da33a";
    ctx.fillRect(f.cx+f.stemW/2+sway*.35,f.leafY,f.leafW,f.kind==="yellow"?8:6);
    var hx=f.cx+sway,hy=f.cy;
    if(f.kind==="yellow"){
      ctx.fillStyle="#ffc91f";
      ctx.fillRect(hx-30,hy-13,60,26);
      ctx.fillRect(hx-13,hy-30,26,60);
      ctx.fillRect(hx-21,hy-21,42,42);
      ctx.fillStyle="#e07b1f";
      ctx.fillRect(hx-6,hy-6,12,12);
    }else{
      ctx.fillStyle="#4a90e2";
      ctx.fillRect(hx-23,hy-10,47,20);
      ctx.fillRect(hx-10,hy-23,20,47);
      ctx.fillRect(hx-16,hy-16,33,33);
      ctx.fillStyle="#1d4f9c";
      ctx.fillRect(hx-5,hy-5,9,9);
    }
  }
  function draw(t){
    if(!W)return;
    ctx.clearRect(0,0,W,H);
    var wind=.82+.34*Math.sin(t*.45)+.14*Math.sin(t*1.13+1.7),i;
    for(i=0;i<back.length;i++)drawBlade(back[i],t,wind);
    for(i=0;i<front.length;i++)drawBlade(front[i],t,wind);
    for(i=0;i<flowers.length;i++)drawFlower(flowers[i],t,wind);
    ctx.fillStyle="#1e5c26";
    ctx.fillRect(0,GROUND,W,H-GROUND);
    for(i=0;i<speckles.length;i++){
      ctx.fillStyle=speckles[i].color;
      ctx.fillRect(speckles[i].x,speckles[i].y,12,5);
    }
  }
  var running=false,raf=null,visible=true;
  function frame(now){
    if(!running)return;
    draw(now/1000);
    raf=requestAnimationFrame(frame);
  }
  function start(){
    if(reduced||running||!visible||document.hidden)return;
    running=true;raf=requestAnimationFrame(frame);
  }
  function stop(){
    running=false;
    if(raf)cancelAnimationFrame(raf);
    raf=null;
  }
  function resize(){
    var cssW=Math.ceil(cv.clientWidth)||window.innerWidth;
    if(cssW===W&&back.length)return;
    W=cssW;
    var dpr=Math.min(window.devicePixelRatio||1,2);
    cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    build();
    draw(reduced?0:performance.now()/1000);
  }
  var resizeQueued=false;
  window.addEventListener("resize",function(){
    if(resizeQueued)return;
    resizeQueued=true;
    requestAnimationFrame(function(){resizeQueued=false;resize();});
  });
  document.addEventListener("visibilitychange",function(){
    if(document.hidden)stop();else start();
  });
  resize();
  if("IntersectionObserver" in window){
    new IntersectionObserver(function(entries){
      visible=entries[0].isIntersecting;
      if(visible)start();else stop();
    },{threshold:0}).observe(cv);
  }else{
    start();
  }
})();
