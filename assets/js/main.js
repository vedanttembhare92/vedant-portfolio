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
  var cv=$("#scene"),ctx=cv.getContext("2d"),W=cv.width,H=cv.height,U=8;
  var scenes=[
    {sky:["#7fd0f2","#a8e2f7","#d8f4e4"],sun:"#ffd93d",hill1:"#7cc95e",hill2:"#4da84e",ground:"#3d9e57",dirt:"#8a5a2b",tree:"#2e7d46",trunk:"#7a4a21",cloud:"#ffffff"},
    {sky:["#ff9e64","#ffb98a","#ffe3b3"],sun:"#ffdf6b",hill1:"#c97b4a",hill2:"#9e5a34",ground:"#7d8a3d",dirt:"#6e4520",tree:"#5d6b2e",trunk:"#5d3a1a",cloud:"#ffe8d6"},
    {sky:["#14264a","#1d3a66","#2a4a7a"],sun:"#f4f1de",hill1:"#24402e",hill2:"#1a3324",ground:"#1e4d33",dirt:"#4a3018",tree:"#14301f",trunk:"#3a2612",cloud:"#33507e"}
  ];
  var sceneIdx=0,playing=false,over=false,t=0,lastSceneSwap=Date.now();
  var dots=document.querySelectorAll(".scene-dots button");
  function setScene(i){sceneIdx=i;dots.forEach(function(d,j){d.classList.toggle("on",j===i);});}
  dots.forEach(function(d){d.addEventListener("click",function(){setScene(+d.getAttribute("data-scene"));lastSceneSwap=Date.now();});});
  function px(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x/U)*U,Math.round(y/U)*U,w,h);}
  function drawWorld(sc,scroll){
    var i,x,y;
    for(i=0;i<3;i++){ctx.fillStyle=sc.sky[i];ctx.fillRect(0,i*H/3,W,H/3+1);}
    px(W-190,44,56,56,sc.sun);px(W-182,36,40,72,sc.sun);px(W-198,52,72,40,sc.sun);
    if(sceneIdx===2){px(W-178,56,14,14,"#d8d2ba");px(W-156,78,10,10,"#d8d2ba");
      ctx.fillStyle="#ffffff";for(i=0;i<46;i++){ctx.fillRect((i*197)%W,(i*89)%150+8,4,4);}}
    ctx.fillStyle=sc.cloud;
    for(i=0;i<4;i++){x=((i*300+140-(t*14+i*40)%(W+320))%(W+320))-160;y=34+i*30;
      ctx.fillRect(x,y,88,20);ctx.fillRect(x+18,y-14,52,16);ctx.fillRect(x+8,y+16,66,10);}
    var bars=[46,78,58,104,84,128,108,146];
    ctx.fillStyle=sc.hill1;ctx.globalAlpha=.55;
    for(i=0;i<bars.length;i++){var bx=i*(W/bars.length)-((scroll*.25)%(W/bars.length));
      ctx.fillRect(bx,H-64-bars[i],W/bars.length-14,bars[i]);}ctx.globalAlpha=1;
    ctx.fillStyle=sc.hill2;ctx.beginPath();ctx.moveTo(0,H-64);
    for(x=0;x<=W;x+=16){y=H-118+Math.sin((x+scroll*.5)/150)*26;ctx.lineTo(x,y);}
    ctx.lineTo(W,H-64);ctx.closePath();ctx.fill();
    for(i=0;i<6;i++){x=((i*190+70-(scroll*.7)%(W+200))%(W+200))-100;var gy=H-96+Math.sin((x+scroll*.5)/150)*10;
      px(x+14,gy+34,12,30,sc.trunk);px(x,gy,40,24,sc.tree);px(x+6,gy-18,28,20,sc.tree);px(x+12,gy-32,16,16,sc.tree);}
    ctx.fillStyle=sc.ground;ctx.fillRect(0,H-64,W,26);
    ctx.fillStyle=sc.dirt;ctx.fillRect(0,H-38,W,38);
    ctx.fillStyle="rgba(0,0,0,.18)";
    for(i=0;i<26;i++){x=((i*83-(scroll)%(W+60))%(W+60))-30;ctx.fillRect(x,H-28+(i%3)*9,22,6);}
    var fc=["#f59e42","#e05260","#ffffff","#ffd93d"];
    for(i=0;i<18;i++){x=((i*131+30-(scroll)%(W+60))%(W+60))-30;y=H-58+(i%2)*10;
      ctx.fillStyle=fc[i%4];ctx.fillRect(x,y,8,8);ctx.fillStyle="#fff7d6";ctx.fillRect(x+2,y+2,4,4);}
  }
  function drawRunner(x,y,frame){
    var leg=frame%2;
    px(x+8,y-58,26,10,"#46c173");px(x+16,y-70,10,14,"#46c173");
    px(x+2,y-52,38,34,"#f7c948");
    px(x+2,y-30,38,6,"#33302a");
    px(x+28,y-44,7,7,"#33302a");
    px(x+36,y-38,6,5,"#e05260");
    px(x+6,y-18+(leg?0:4),11,16,"#33302a");px(x+25,y-18+(leg?4:0),11,16,"#33302a");
  }
  function drawRock(x){var gy=H-64;px(x,gy-30,44,30,"#8d99a6");px(x+6,gy-42,30,14,"#a7b4c0");px(x+10,gy-24,10,8,"#6e7b88");}
  function drawFruit(x,y){px(x+4,y+8,22,22,"#e05260");px(x+8,y+4,14,8,"#e05260");px(x+13,y-6,5,11,"#7a4a21");px(x+18,y-9,13,8,"#46c173");px(x+9,y+13,6,6,"rgba(255,255,255,.65)");}
  var idleScroll=0;
  function banner(){
    if(playing)return;
    t+=.016;idleScroll+=.7;
    if(Date.now()-lastSceneSwap>6000){setScene((sceneIdx+1)%3);lastSceneSwap=Date.now();}
    drawWorld(scenes[sceneIdx],idleScroll);
    drawRunner(120+Math.sin(t*1.4)*8,H-64,Math.floor(t*7));
    drawFruit(300+Math.sin(t*2)*6,H-150+Math.cos(t*2.4)*8);
    drawFruit(640,H-170+Math.sin(t*2+2)*9);
    requestAnimationFrame(banner);
  }
  banner();
  var hero=$("#hero"),score=0,best=0,speed=6,vy=0,groundY=H-64,py=groundY,rocks=[],fruits=[],frame=0,spawnT=0,fruitT=0,scroll=0,raf=null;
  function reset(){score=0;speed=6;vy=0;py=groundY;rocks=[];fruits=[];spawnT=70;fruitT=60;over=false;
    $("#score").textContent="0";$("#gameOver").classList.remove("show");}
  function jump(){if(playing&&!over&&py>=groundY-1){vy=-17.5;beep(520,.09);}}
  function step(){
    if(!playing)return;
    frame++;scroll+=speed;speed=Math.min(13,speed+.004);t+=.016;
    vy+=1.05;py+=vy;if(py>groundY){py=groundY;vy=0;}
    if(--spawnT<=0){rocks.push({x:W+40});spawnT=Math.max(62,105+Math.random()*80-speed*3);}
    if(--fruitT<=0){fruits.push({x:W+40,y:groundY-96-Math.random()*70});fruitT=130+Math.random()*140;}
    var rx=130,rw=42,rh=70;
    rocks.forEach(function(r){r.x-=speed;});fruits.forEach(function(f){f.x-=speed;});
    rocks=rocks.filter(function(r){return r.x>-70;});fruits=fruits.filter(function(f){return f.x>-50&&!f.got;});
    fruits.forEach(function(f){
      if(f.x<rx+rw&&f.x+30>rx&&f.y<py&&f.y+30>py-rh){f.got=true;score+=10;$("#score").textContent=score;beep(880,.1);}});
    var hit=rocks.some(function(r){return r.x+8<rx+rw-8&&r.x+38>rx+8&&py>groundY-40;});
    drawWorld(scenes[sceneIdx],scroll);
    fruits.forEach(function(f){drawFruit(f.x,f.y);});
    rocks.forEach(function(r){drawRock(r.x);});
    drawRunner(rx,py,Math.floor(frame/6));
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
