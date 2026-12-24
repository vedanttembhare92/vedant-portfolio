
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
/* Soft Minecraft-style click for interactive elements (buttons,
   links, toggles, scene dots, chest cards). Generated with
   WebAudio — no external file — and respects the sound toggle.
   Elements that already have their own sound are skipped so
   nothing doubles up: the Spotify CD, project chests/details
   (openProject beeps), Play/Play again (startGame beeps), and
   Fruit Run taps on the canvas (jump beeps; the canvas is not
   in the selector below). Clicks inside the Spotify embed live
   in its iframe, so they never reach this listener. */
function clickSound(){
  if(!soundOn)return;
  try{
    audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==="suspended")audioCtx.resume();
    var t=audioCtx.currentTime;
    var o=audioCtx.createOscillator(),g=audioCtx.createGain();
    o.type="triangle";
    o.frequency.setValueAtTime(620,t);
    o.frequency.exponentialRampToValueAtTime(240,t+.045);
    g.gain.setValueAtTime(.045,t);
    g.gain.exponentialRampToValueAtTime(.001,t+.055);
    o.connect(g);g.connect(audioCtx.destination);
    o.start(t);o.stop(t+.06);
  }catch(e){}
}
document.addEventListener("click",function(e){
  if(e.target.id==="modalBack"){clickSound();return;}
  var t=e.target.closest?e.target.closest("a,button,[role='button'],input,select,textarea,label"):null;
  if(!t)return;
  if(t.id==="cdBtn"||t.id==="playBtn"||t.id==="againBtn"||t.hasAttribute("data-open"))return;
  clickSound();
});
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
    ?"Stop the song and hide the Spotify player: Bloom by Matilda Mann"
    :"Play my favourite song: Bloom by Matilda Mann");
  btn.title=songOpen?"Stop the song":"My favourite song";
}
function openSongPlayer(){
  destroySongFrames(); /* never more than one player, ever */
  songOpen=true;
  var frame=document.createElement("iframe");
  frame.title="Spotify player: Bloom by Matilda Mann";
  frame.setAttribute("allow","autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture");
  frame.setAttribute("allowfullscreen","");
  frame.src="https://open.spotify.com/embed/track/53Mq10qpih00CLPph20MVp?utm_source=generator";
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
     so the chart is never blank or broken.
     24 Dec 2026 force-refresh: the cache key was bumped v1 -> v2, so
     every visitor's old 7-day cache is ignored and fresh data is
     fetched on their next load (65 in the last year, incl. 4 on
     24 Dec). That fresh copy is then cached under v2 and the normal
     weekly auto-refresh resumes from there. */
  var heat=$("#heat"),countEl=$("#heatCount"),subEl=$("#heatSub"),monthsEl=$("#heatMonths");
  var MONTHS=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var CACHE_KEY="gh-contributions-vedanttembhare92-v2";
  var WEEK_MS=7*24*60*60*1000;
  var API="https://github-contributions-api.jogruber.de/v4/vedanttembhare92?y=last";

  function renderStatic(){
    /* Snapshot of the live chart on 24 Dec 2026 (65 total), used for
       instant paint and as the offline fallback. */
    var active={"20,3":[1,"1 contribution on 13 May 2026"],"34,4":[3,"3 contributions on 20 Aug 2026"],"47,4":[3,"3 contributions on 19 Nov 2026"],"51,6":[4,"26 contributions on 19 Dec 2026"],"52,0":[3,"3 contributions on 20 Dec 2026"],"52,2":[4,"15 contributions on 22 Dec 2026"],"52,3":[4,"10 contributions on 23 Dec 2026"],"52,4":[4,"4 contributions on 24 Dec 2026"]};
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

  try{window.localStorage.removeItem("gh-contributions-vedanttembhare92-v1");}catch(e){}
  var cache=readCache();
  if(cache&&Date.now()-cache.fetchedAt<WEEK_MS){
    renderLive(cache.data,cache.fetchedAt); /* fresh enough: this week's chart */
    return;
  }
  if(!window.fetch)return;
  /* no-store: the forced refresh (and each weekly one after it) must
     come from GitHub, never from a stale HTTP cache. */
  fetch(API,{cache:"no-store"}).then(function(res){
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
  if(!bee||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  /* Roaming Minecraft bee, like Ritu's: it freely wanders the
     whole viewport — right, left, up and down — along smooth
     curved paths, hovers/pauses for a moment (often down near
     the flowers/grass at the bottom), then sets off somewhere
     new. She turns in real 3D toward her direction of travel:
     yaw +1 is the left 3/4 side, yaw 0 is the full front face
     looking at you, yaw -1 is the right 3/4 side, and changing
     direction sweeps smoothly through the front — the cube is
     redrawn from the yaw every frame (front foreshortens, the
     striped side wraps in/out, shading shifts, wings stay
     hinged on top and keep flapping). No flat flip. Steering
     with a capped speed + arrival slow-down gives the curving,
     unhurried flight instead of straight lines. */
  var W=52,H=42;
  function bounds(){
    W=bee.offsetWidth||52;H=bee.offsetHeight||42;
    return {minX:6,maxX:Math.max(6,window.innerWidth-W-6),
            minY:64,maxY:Math.max(64,window.innerHeight-H-10)};
  }
  var b=bounds();
  var x=b.maxX-4,y=Math.min(190,b.maxY),vx=0,vy=0;
  var tx=x,ty=y,pauseUntil=0,yaw=1,last=0,seed=Math.random()*1000;
  /* --- 3D yaw renderer -------------------------------------------
     Geometry matches the approved side pose exactly at |yaw|=1
     (front 16..50, side to 74, top to y18) and opens into a
     square front-facing bee at yaw=0 (front 23..65, wings out
     both sides). sd is the signed side reveal; everything is
     continuous through yaw=0, so turning never pops or flips. */
  var E={};
  ["WingFarP","WingFarV","Top","TopStripe","TopCap","Side","SideStripe",
   "SideCap","SideShade","Front","FrontTop","FrontEdge","FrontBase",
   "Brow1","Brow2","Eye1","Eye2","Cyan1","Cyan2","FrontShade",
   "WingNearP","WingNearV","Ant1S","Ant1T","Ant2S","Ant2T","Outline"]
   .forEach(function(n){E[n]=document.getElementById("bee"+n);});
  var sidePix=document.querySelectorAll("#beeSidePix rect");
  var frontPix=document.querySelectorAll("#beeFrontPix rect");
  /* wing keyframes: [front pose, left-side pose]; right side is the
     mirror about x=45. Vertices: hinge, hinge, tip, tip. */
  var WING_FAR=[[[30,23],[38,21],[22,6],[14,8]],[[39,24],[54,19],[35,6],[20,11]]];
  var WING_NEAR=[[[60,23],[52,21],[68,6],[76,8]],[[39,24],[54,19],[76,23],[61,28]]];
  var VEIN_FAR=[[[22,15.5],[30,13.5]],[[29.5,17.5],[44.5,12.5]]];
  var VEIN_NEAR=[[[66,15.5],[58,13.5]],[[50,26],[65,21]]];
  function pts(a){return a.map(function(p){return p[0].toFixed(1)+","+p[1].toFixed(1);}).join(" ");}
  function wingPts(key,s,dir,flap){
    return key[0].map(function(f,i){
      var side=key[1][i],sx=dir>0?side[0]:90-side[0];
      var px=f[0]+(sx-f[0])*s, py=f[1]+(side[1]-f[1])*s;
      if(i>=2)py+=flap; /* tips flap, hinge points stay attached */
      return [px,py];
    });
  }
  function veinPts(key,s,dir,flap){
    return key[0].map(function(f,i){
      var side=key[1][i],sx=dir>0?side[0]:90-side[0];
      return [f[0]+(sx-f[0])*s, f[1]+(side[1]-f[1])*s+flap*0.5];
    });
  }
  function renderBee(flap){
    var sd=Math.sin(yaw*Math.PI/2), s=Math.abs(sd), dir=yaw>=0?1:-1;
    var fw=42-8*s;                 /* front width: 42 front, 34 side */
    var dx=24*sd, dy=-(4+4*s);     /* depth vector to the back face */
    var total=fw+Math.abs(dx), fx=45-total/2+(dir>0?0:Math.abs(dx));
    var jx=dir>0?fx+fw:fx;         /* front/side junction edge x */
    var ox=dir>0?fx:fx+fw;         /* opposite front edge x */
    function band(f1,f2){ /* stripe band across the top, along depth */
      return pts([[fx+dx*f1,26+dy*f1],[fx+fw+dx*f1,26+dy*f1],
                  [fx+fw+dx*f2,26+dy*f2],[fx+dx*f2,26+dy*f2]]);
    }
    function sideBand(f1,f2){ /* stripe band down the side face */
      return pts([[jx+dx*f1,26+dy*f1],[jx+dx*f2,26+dy*f2],
                  [jx+dx*f2,64+dy*f2],[jx+dx*f1,64+dy*f1]]);
    }
    E.Top.setAttribute("points",band(0,1));
    E.TopStripe.setAttribute("points",band(0.375,0.583));
    E.TopCap.setAttribute("points",band(0.708,1));
    E.Side.setAttribute("points",sideBand(0,1));
    E.SideStripe.setAttribute("points",sideBand(0.375,0.583));
    E.SideCap.setAttribute("points",sideBand(0.708,1));
    E.SideShade.setAttribute("points",pts([[jx,58],[jx+dx,58+dy],[jx+dx,64+dy],[jx,64]]));
    /* side pixels ride along the depth direction */
    [[0.15,33],[0.2,43],[0.1,50]].forEach(function(p,i){
      sidePix[i].setAttribute("x",(jx+dx*p[0]).toFixed(1));
      sidePix[i].setAttribute("y",(p[1]+dy*p[0]).toFixed(1));
      sidePix[i].setAttribute("opacity",s<0.25?"0":"1");
    });
    function rect(el,x,w){el.setAttribute("x",x.toFixed(1));el.setAttribute("width",w.toFixed(1));}
    rect(E.Front,fx,fw);rect(E.FrontTop,fx,fw);rect(E.FrontBase,fx,fw);
    rect(E.FrontShade,fx,fw);
    E.FrontShade.setAttribute("opacity",(0.13*s).toFixed(3));
    E.FrontEdge.setAttribute("x",fx.toFixed(1));
    /* eyes/brows/cyan as fractions of the front face, so they
       spread apart facing you and foreshorten as she turns */
    rect(E.Brow1,fx+fw*0.088,fw*0.294);rect(E.Eye1,fx+fw*0.088,fw*0.294);
    rect(E.Brow2,fx+fw*0.618,fw*0.294);rect(E.Eye2,fx+fw*0.618,fw*0.294);
    rect(E.Cyan1,fx+fw*0.265,fw*0.118);rect(E.Cyan2,fx+fw*0.618,fw*0.118);
    [[0.235,31],[0.735,32],[0.441,54],[0.147,50],[0.794,52]].forEach(function(p,i){
      frontPix[i].setAttribute("x",(fx+fw*p[0]).toFixed(1));
      frontPix[i].setAttribute("y",p[1]);
    });
    /* antennae: stalks spread with the face, tips bend toward the
       way she faces at the sides and stand straight facing you */
    [0.147,0.647].forEach(function(f,i){
      var sx=fx+fw*f;
      (i?E.Ant2S:E.Ant1S).setAttribute("x",sx.toFixed(1));
      (i?E.Ant2T:E.Ant1T).setAttribute("x",(sx-1.5-dir*s*1.5).toFixed(1));
    });
    E.WingFarP.setAttribute("points",pts(wingPts(WING_FAR,s,dir,flap*0.85)));
    E.WingFarV.setAttribute("points",pts(veinPts(VEIN_FAR,s,dir,flap*0.85)));
    E.WingNearP.setAttribute("points",pts(wingPts(WING_NEAR,s,dir,flap)));
    E.WingNearV.setAttribute("points",pts(veinPts(VEIN_NEAR,s,dir,flap)));
    E.Outline.setAttribute("d",
      "M"+fx.toFixed(1)+" 26h"+fw.toFixed(1)+"v38h"+(-fw).toFixed(1)+"z"+
      "M"+jx.toFixed(1)+" 26L"+(jx+dx).toFixed(1)+" "+(26+dy).toFixed(1)+
      "L"+(jx+dx).toFixed(1)+" "+(64+dy).toFixed(1)+"L"+jx.toFixed(1)+" 64z"+
      "M"+fx.toFixed(1)+" 26h"+fw.toFixed(1)+
      "L"+(fx+fw+dx).toFixed(1)+" "+(26+dy).toFixed(1)+
      "L"+(fx+dx).toFixed(1)+" "+(26+dy).toFixed(1)+"z");
  }
  renderBee(0);
  function pickTarget(now){
    b=bounds();
    /* ~40% of trips end low, near the flowers/grass, to hover there */
    var low=Math.random()<0.4;
    tx=b.minX+Math.random()*(b.maxX-b.minX);
    ty=low? b.maxY-Math.random()*Math.min(150,(b.maxY-b.minY)*0.3)
          : b.minY+Math.random()*(b.maxY-b.minY);
    /* keep trips worthwhile: not a tiny hop */
    if(Math.hypot(tx-x,ty-y)<140){
      tx=b.minX+(b.maxX-b.minX)*(x<(b.minX+b.maxX)/2?0.65+Math.random()*0.35:Math.random()*0.35);
    }
  }
  pickTarget(0);
  window.addEventListener("resize",function(){
    b=bounds();
    x=Math.min(Math.max(x,b.minX),b.maxX);
    y=Math.min(Math.max(y,b.minY),b.maxY);
    tx=Math.min(Math.max(tx,b.minX),b.maxX);
    ty=Math.min(Math.max(ty,b.minY),b.maxY);
  });
  function move(now){
    requestAnimationFrame(move);
    var dt=Math.min(0.05,last?(now-last)/1000:0.016);last=now;
    if(document.hidden||document.body.classList.contains("agent"))return;
    var t=now/1000;
    if(now<pauseUntil){
      /* hovering in place: ease to a stop, just bob */
      vx*=0.9;vy*=0.9;x+=vx*dt;y+=vy*dt;
    }else{
      var dx=tx-x,dy=ty-y,dist=Math.hypot(dx,dy);
      if(dist<14){
        /* arrived: pause and hover (longer down near the bottom) */
        var nearBottom=ty>b.maxY-170;
        pauseUntil=now+(nearBottom?1800+Math.random()*2200:900+Math.random()*1600);
        pickTarget(now);
      }else{
        /* desired velocity toward target, slowing on approach,
           plus a gentle perpendicular wander so paths curve */
        var speed=Math.min(105,28+dist*0.55);
        var wob=Math.sin(t*1.7+seed)*26+Math.sin(t*0.63+seed*2)*18;
        var desX=(dx/dist)*speed+(-dy/dist)*wob;
        var desY=(dy/dist)*speed+(dx/dist)*wob*0.7+Math.sin(t*2.3+seed)*10;
        var ease=1-Math.pow(0.0015,dt); /* smooth steering */
        vx+=(desX-vx)*ease;vy+=(desY-vy)*ease;
        x+=vx*dt;y+=vy*dt;
        b=bounds();
        if(x<b.minX){x=b.minX;vx=Math.abs(vx)*0.6;}
        if(x>b.maxX){x=b.maxX;vx=-Math.abs(vx)*0.6;}
        if(y<b.minY){y=b.minY;vy=Math.abs(vy)*0.6;}
        if(y>b.maxY){y=b.maxY;vy=-Math.abs(vy)*0.6;}
      }
    }
    /* Turn toward travel direction in 3D: mostly-horizontal flight
       shows the full side, diagonal flight a 3/4 front, and
       hovering / vertical drift turns her to face you. Yaw eases
       at a steady rate, so reversing direction is a smooth turn
       through the front face (~0.7s), never a flip. */
    var yawTarget=Math.max(-1,Math.min(1,-vx/60))/(1+Math.abs(vy)/110);
    if(now<pauseUntil)yawTarget=0;
    yaw+=(yawTarget-yaw)*Math.min(1,dt*3.1);
    var flap=Math.sin(t*19.6)*3.1; /* ~3.1 wingbeats/sec, as before */
    renderBee(flap);
    var bob=Math.sin(t*3.4)*3.2;
    /* a touch bigger facing you (closer), gentle bank into travel */
    var scale=1+0.07*(1-Math.abs(Math.sin(yaw*Math.PI/2)));
    var bank=Math.max(-6,Math.min(6,vx*0.045));
    bee.style.transform="translate3d("+x.toFixed(1)+"px,"+(y+bob).toFixed(1)+"px,0) rotate("+bank.toFixed(2)+"deg) scale("+scale.toFixed(3)+")";
  }
  requestAnimationFrame(move);
})();
(function(){
  var cv=$("#scene"),ctx=cv.getContext("2d"),W=cv.width,H=cv.height;
  /* Three Minecraft background-image themes (like Ritu's profile):
     0 = sunflower field day, 1 = purple sunset grass,
     2 = green grass hills under a blue sky.
     The images cover the full banner/game area with a slow pan,
     and the classic grass-and-dirt ground strip stays on top, so
     the ground line Alex, the zombie and the ghast stand on is
     exactly where it always was. */
  var themes=[
    {src:"assets/images/theme-day.jpg",fallback:"#e8c98a",focal:.42},
    {src:"assets/images/theme-purple.jpg",fallback:"#b79ce0",focal:.24},
    {src:"assets/images/theme-grass.jpg",fallback:"#9fc7e8",focal:.30}
  ];
  themes.forEach(function(th){
    th.img=new Image();
    th.img.src=th.src;
  });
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
  function drawBg(idx,scroll){
    var th=themes[idx],img=th.img;
    /* fallback colour until the photo arrives (banner/game loops
       redraw every frame, so it swaps in as soon as it loads) */
    R(0,0,W,H,th.fallback);
    if(img.complete&&img.naturalWidth){
      /* cover the whole area, zoomed a touch so there is room to
         pan slowly sideways (ping-pong, so it never jumps) */
      var dw=W*1.12,dh=dw*img.naturalHeight/img.naturalWidth;
      if(dh<H){dh=H;dw=dh*img.naturalWidth/img.naturalHeight;}
      var range=Math.max(0,dw-W),off=0;
      if(range>0){
        var phase=(scroll*.05)%(range*2);
        off=phase<range?phase:range*2-phase;
      }
      ctx.drawImage(img,-off,-(dh-H)*th.focal,dw,dh);
    }
  }
  function drawGround(scroll){
    var x,k;
    /* grass-block ground: bright grass top, pixel dirt below —
       unchanged, scrolling speckles keep the sense of speed */
    R(0,H-64,W,64,"#8a5a2b");
    var cell=32,off2=Math.floor(scroll)%cell;
    for(x=-cell;x<W+cell;x+=cell){
      var wx=x-off2,col=Math.floor((x+scroll)/cell);
      for(k=0;k<4;k++){
        var hx2=wx+4+hash(col*7+k)*22,hy2=H-40+hash(col*11+k)*32;
        R(hx2,hy2,8,6,k%2?"#6e4520":"#a8743c");
      }
      R(wx,H-64,2,64,"rgba(0,0,0,.14)");
    }
    R(0,H-64,W,24,"#57a83c");
    R(0,H-64,W,7,"#7ed957");
    for(x=-cell;x<W+cell;x+=cell){
      var gx=x-off2,gcol=Math.floor((x+scroll)/cell);
      for(k=0;k<4;k++)R(gx+3+hash(gcol*5+k)*24,H-56+hash(gcol*9+k)*12,7,6,k%2?"#7ed957":"#1d5524");
      R(gx+6+hash(gcol*3)*18,H-40,8,7,"#57a83c"); /* grass hanging into dirt */
    }
  }
  function drawComposite(scroll){
    if(trans<1){
      var e=trans*trans*(3-2*trans);
      drawBg(prevIdx,scroll);
      ctx.globalAlpha=e;
      drawBg(sceneIdx,scroll);
      ctx.globalAlpha=1;
      trans=Math.min(1,trans+.016/1.6);
    }else{
      drawBg(sceneIdx,scroll);
    }
    /* in game only: a slight dark wash over the background (not
       the ground) so Alex, the zombie, the ghast and the fruit
       stay clearly readable against bright sky / grass */
    if(playing)R(0,0,W,H-64,"rgba(10,12,20,.22)");
    drawGround(scroll);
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
    if(Date.now()-lastSceneSwap>12000){setScene((sceneIdx+1)%3);lastSceneSwap=Date.now();}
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
