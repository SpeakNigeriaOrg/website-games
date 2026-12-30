# Changes the first page of BigBlueButton (class-tune.service calls it; the page as it came is kept as index.html.first).
#   letters     five of the eight weights that it fetches before anything else are never seen in a class
#   ahead       the list of languages, the English words and the class slides come while the program is still on its way or starting
#   a welcome   on a weak phone the page is dark and empty for half a minute: a sun moves until the class is there
#   stuck       if nothing has come 20 seconds after the program did (up to 45 on a slow line), or it says that something went wrong, the page starts again by itself, three times at most
#   lost        if the class server loses the class later on, the page waits for the server and goes in again by the link it came by (trial.py leaves it in the tab)
import re, sys
f = sys.argv[1]; was = open(f + '.first', encoding='utf-8').read(); v = re.search(r'\?v=\w+', was).group(0)
HEAD = """<link rel="icon" href="/class-slides/slides/tab.png"><link rel="prefetch" href="locales/" as="fetch" crossorigin="anonymous"><link rel="prefetch" href="locales/en.json%s" as="fetch" crossorigin="anonymous">
<style>#sn-wait{position:fixed;inset:0;z-index:9;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;text-align:center;font:600 1.25rem/1.4 'Source Sans Pro',system-ui,sans-serif;color:#fff8ec;background:#102133;pointer-events:none}#sn-wait b{font-size:2rem}#sn-wait i{width:88px;height:88px;border-radius:50%%;background:radial-gradient(circle at 40%% 35%%,#ffe9a8,#ffb347 60%%,#f0862e);animation:sn-up 1.5s ease-in-out infinite alternate}@keyframes sn-up{from{transform:translateY(14px) scale(.94)}to{transform:translateY(-14px) scale(1.04)}}@media (prefers-reduced-motion:reduce){#sn-wait i{animation-duration:6s}}</style>
<script>fetch("/trial/ahead").then(function(r){return r.json()}).then(function(l){l.forEach(function(f){if(!f.indexOf("/class-slides/"))fetch(f,{priority:"low"}).catch(function(){})})}).catch(function(){})</script></head>""" % v
BODY = """<div id="sn-wait" role="status"><i></i><b lang="yo">Ẹ káàbọ̀!</b><span>Your class is opening.</span></div><script>(function(){var w=document.getElementById("sn-wait"),at=0,lim=45000,k="sn-again"+location.search,n=0;try{n=+sessionStorage.getItem(k)||0}catch(e){}addEventListener("load",function(){at=Date.now();lim=Math.min(45000,Math.max(20000,2*performance.now()))});
function again(){clearInterval(t);try{sessionStorage.setItem(k,n+1)}catch(e){return}location.reload()}
function wrong(){var a=document.getElementById("app");return !document.getElementById("layout")&&a&&/something went wrong|refresh the page/i.test(a.innerText)}
/* the class server lost this class (it started again, or this device slept for long): wait until it answers, then go in by the same link */
function back(){var way,b=[];try{way=sessionStorage.getItem("sn-way");b=JSON.parse(sessionStorage.getItem("sn-back")||"[]").filter(function(d){return Date.now()-d<9e5})}catch(e){}if(!way||way.indexOf("/trial/")||b.length>7)return false;
clearInterval(t);clearInterval(u);w.style.display="";w.lastChild.textContent="Your class is coming back. Wait a moment.";w.style.zIndex=99999;document.body.appendChild(w);var on=setInterval(function(){fetch("/bigbluebutton/api",{cache:"no-store"}).then(function(r){return r.ok?r.text():""}).then(function(x){if(x.indexOf("SUCCESS")<0||!on)return;clearInterval(on);on=0;setTimeout(function(){b.push(Date.now());try{sessionStorage.setItem("sn-back",JSON.stringify(b));sessionStorage.removeItem(k)}catch(e){}location.replace(way)},500+Math.random()*2000+b.length*1500)}).catch(function(){})},3000);return true}
var u=0,seen=0;function watch(){u=setInterval(function(){seen=wrong()?seen+1:0;if(seen>1&&!back())clearInterval(u)},1500)}
var bad=0,t=setInterval(function(){var a=document.getElementById("app"),x=a?a.innerText.trim():"";if(document.getElementById("layout")){clearInterval(t);w.remove();try{sessionStorage.removeItem(k)}catch(e){}watch();return}
if(/something went wrong|refresh the page/i.test(x)){if(!bad)bad=Date.now();if(Date.now()-bad>2500*(n+1)){if(n<1)again();else if(!back()&&n<3)again()}return}if(x){w.style.display="none";return}
if(performance.now()>15000)w.lastChild.textContent="Your class is still coming. The first time takes longest.";if(at&&Date.now()-at>lim&&n<3)again()},250)})()</script>"""
s = re.sub(r'<link rel="preload"[^>]*SourceSansPro-(?:Light|LightItalic|Italic|SemiboldItalic|BoldItalic)\.[^>]*>', '', was).replace('</head>', HEAD, 1)
s, n = re.subn(r'(<body\b[^>]*>)', lambda m: m[1] + BODY, s, count=1)
if n and '#sn-wait' in s and s != open(f, encoding='utf-8').read(): open(f, 'w', encoding='utf-8').write(s)
