const KEY="yearbook-planner-2027";
const defaults={name:"",habits:[],top:[],goals:[],week:["Plan & prepare","Deep work","Learn something","Make progress","Review & finish","Friends & family","Rest & reset"],cards:["water","sleep","move"],move:"30 minute walk",daily:{},habitChecks:{}};
let state=loadState(),editingGoalIndex=null;
const $=id=>document.getElementById(id);
const todayKey=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
function loadState(){try{return Object.assign({},defaults,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){return JSON.parse(JSON.stringify(defaults))}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));renderAll()}
function toast(s){const el=$("toast");el.textContent=s;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2300)}
function safe(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function lines(s){return s.split("\n").map(x=>x.trim()).filter(Boolean)}
function renderAll(){renderOverview();renderGoals();renderHabits();renderWeek();renderDaily();$("greeting").textContent=state.name?"A good year begins, "+state.name+".":"Your year at a glance"}
function renderOverview(){
 $("goalCount").textContent=state.goals.length;$("habitCount").textContent=state.habits.length;$("weekCount").textContent=state.week.filter(Boolean).length+"/7";
 $("todayCount").textContent=(state.daily[todayKey()]||[]).length+"/"+state.cards.length;
 $("priorityList").innerHTML=state.top.length?state.top.slice(0,3).map(x=>"<li>"+safe(x)+"</li>").join(""):'<li class="empty-state">Add your first priorities in Edit my plan.</li>';
}
function renderGoals(){
 $("goalSubtitle").textContent=state.goals.length+" goal"+(state.goals.length===1?"":"s")+" for 2027";
 $("goalList").innerHTML=state.goals.length?state.goals.map((g,i)=>{
 const steps=(g.steps||[]).slice(0,4),done=steps.filter(s=>s.done).length;
 return '<article class="goal-card"><div class="goal-card-head"><div><div class="goal-number">GOAL 0'+(i+1)+'</div><h3>'+safe(g.name)+'</h3></div><button class="goal-menu" data-goal-edit="'+i+'" aria-label="Edit goal">···</button></div><div class="steps">'+steps.map((s,j)=>'<label class="step-row '+(s.done?"done":"")+'"><input type="checkbox" data-goal="'+i+'" data-step="'+j+'" '+(s.done?"checked":"")+'><span>'+safe(s.text)+'</span></label>').join("")+'</div><div class="goal-progress"><span style="width:'+(steps.length?done/steps.length*100:0)+'%"></span></div></article>';
 }).join(""):'<div class="panel empty-state">No goals yet. Add one goal and break it into small steps.</div>';
}
function renderHabits(){
 $("habitList").innerHTML=state.habits.length?state.habits.map((h,i)=>'<div class="habit-row"><label><input type="checkbox" data-habit="'+i+'" '+((state.habitChecks[todayKey()]||[]).includes(h)?"checked":"")+'><span>'+safe(h)+'</span></label><button data-habit-delete="'+i+'" aria-label="Delete habit">×</button></div>').join(""):'<p class="empty-state">Add a few small habits to get started.</p>';
}
function renderWeek(){const days=["MON","TUE","WED","THU","FRI","SAT","SUN"];$("weekGrid").innerHTML=days.map((d,i)=>'<article class="day-card"><div class="day-name">'+d+'</div><div class="day-focus">'+safe(state.week[i]||"Make space")+'</div><div class="day-index">DAY 0'+(i+1)+'</div></article>').join("")}
const meta={water:["Water","◌","Stay hydrated"],sleep:["Sleep","☾","Give yourself rest"],move:["Move","↗",null],read:["Read","▤","Make time to learn"],save:["Save","⌁","Put something aside"],mood:["Mood","☼","Check in with yourself"]};
function renderDaily(){
 const d=new Date();$("todayDate").textContent=d.toLocaleDateString(undefined,{weekday:"long",year:"numeric",month:"long",day:"numeric"});
 const checks=state.daily[todayKey()]||[];
 $("dailyGrid").innerHTML=state.cards.map(k=>{const m=meta[k]||meta.water,yes=checks.includes(k),desc=k==="move"?(state.move||"Move your body"):m[2];return '<article class="daily-card '+(yes?"checked":"")+'" data-daily="'+k+'" role="button" tabindex="0"><span class="daily-check">'+(yes?"✓":"")+'</span><div class="daily-symbol">'+m[1]+'</div><h3>'+m[0]+'</h3><p>'+safe(desc)+'</p></article>'}).join("");
 $("dailyProgressText").textContent=checks.length+" of "+state.cards.length+" completed";$("dailyProgress").style.width=(checks.length/state.cards.length*100)+"%";
}
function editPlan(){$("nameInput").value=state.name||"";$("habitsInput").value=state.habits.join("\n");$("topInput").value=state.top.join("\n");$("goalsInput").value=state.goals.map(g=>g.name).join("\n");$("weekInput").value=state.week.join("\n");$("planDialog").showModal()}
function savePlan(){
 state.name=$("nameInput").value.trim();state.habits=lines($("habitsInput").value).slice(0,5);state.top=lines($("topInput").value).slice(0,3);
 const old=state.goals;state.goals=lines($("goalsInput").value).slice(0,4).map(name=>old.find(g=>g.name.toLowerCase()===name.toLowerCase())||({name:name,steps:["Choose the first step","Make a simple plan","Stay consistent","Review progress"].map(text=>({text:text,done:false}))}));
 state.week=lines($("weekInput").value).slice(0,7);while(state.week.length<7)state.week.push("");$("planDialog").close();save();toast("Your plan has been saved.");
}
function backup(){const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="2027-planner-backup.json";a.click();URL.revokeObjectURL(url);toast("Backup downloaded.")}
function restore(file){if(!file)return;const r=new FileReader();r.onload=()=>{try{const data=JSON.parse(r.result);if(!data||typeof data!=="object")throw Error();state=Object.assign({},defaults,data);save();toast("Backup restored.")}catch(e){toast("That backup file could not be read.")}};r.readAsText(file)}
function addGoal(){editingGoalIndex=null;$("goalDialogTitle").textContent="Add a goal";$("goalNameInput").value="";$("goalStepsInput").value="";$("goalDialog").showModal()}
function saveGoal(){const name=$("goalNameInput").value.trim();if(!name){toast("Give your goal a name first.");return}const texts=lines($("goalStepsInput").value).slice(0,4);while(texts.length<4)texts.push(["Choose the first step","Make a simple plan","Stay consistent","Review progress"][texts.length]);const g={name:name,steps:texts.map(text=>({text:text,done:false}))};if(editingGoalIndex===null)state.goals.push(g);else state.goals[editingGoalIndex]=g;$("goalDialog").close();save();toast("Goal saved.")}
function editGoal(i){editingGoalIndex=i;const g=state.goals[i];$("goalDialogTitle").textContent="Edit your goal";$("goalNameInput").value=g.name;$("goalStepsInput").value=(g.steps||[]).map(s=>s.text).join("\n");$("goalDialog").showModal()}
function addHabit(){const n=$("habitNameInput").value.trim();if(!n)return;state.habits.push(n);$("habitNameInput").value="";$("habitDialog").close();save();toast("Habit added.")}
function editWeek(){const v=prompt("Enter seven short notes separated by commas (Monday to Sunday):",state.week.join(", "));if(v===null)return;state.week=v.split(",").map(x=>x.trim()).slice(0,7);while(state.week.length<7)state.week.push("");save();toast("Your week has been updated.")}
function navigate(v){document.querySelectorAll(".view").forEach(x=>x.classList.toggle("active-view",x.id===v));document.querySelectorAll(".nav-link").forEach(x=>x.classList.toggle("active",x.dataset.view===v));$("currentSection").textContent=v.toUpperCase();history.replaceState(null,"","#"+v);window.scrollTo({top:0,behavior:"smooth"})}
document.querySelectorAll(".nav-link").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();navigate(a.dataset.view)}));
$("menuBtn").addEventListener("click",()=>$("menuPopover").hidden=!$("menuPopover").hidden);document.addEventListener("click",e=>{if(!e.target.closest(".top-actions"))$("menuPopover").hidden=true});
["editPlanBtn","editOverviewBtn"].forEach(id=>$(id).addEventListener("click",editPlan));$("savePlanBtn").addEventListener("click",e=>{e.preventDefault();savePlan()});
$("addGoalBtn").addEventListener("click",addGoal);$("saveGoalBtn").addEventListener("click",e=>{e.preventDefault();saveGoal()});
$("addHabitBtn").addEventListener("click",()=>$("habitDialog").showModal());$("saveHabitBtn").addEventListener("click",e=>{e.preventDefault();addHabit()});$("editWeekBtn").addEventListener("click",editWeek);
$("startTodayBtn").addEventListener("click",()=>navigate("daily"));$("resetDailyBtn").addEventListener("click",()=>{state.daily[todayKey()]=[];save();toast("Today's check-in has been reset.")});
["backupBtn","backupMenuBtn"].forEach(id=>$(id).addEventListener("click",backup));["restoreBtn","restoreMenuBtn"].forEach(id=>$(id).addEventListener("click",()=>$("restoreInput").click()));
$("restoreInput").addEventListener("change",e=>restore(e.target.files[0]));
$("resetBtn").addEventListener("click",()=>{if(confirm("Reset all planner data on this device? Download a backup first if you want to keep it.")){state=JSON.parse(JSON.stringify(defaults));save();toast("Planner reset.")}});
$("goalList").addEventListener("change",e=>{if(e.target.matches("[data-goal]")){state.goals[+e.target.dataset.goal].steps[+e.target.dataset.step].done=e.target.checked;save()}});
$("goalList").addEventListener("click",e=>{const b=e.target.closest("[data-goal-edit]");if(b)editGoal(+b.dataset.goalEdit)});
$("habitList").addEventListener("change",e=>{if(e.target.matches("[data-habit]")){const h=state.habits[+e.target.dataset.habit],a=state.habitChecks[todayKey()]||[];state.habitChecks[todayKey()]=e.target.checked?[...new Set(a.concat(h))]:a.filter(x=>x!==h);save()}});
$("habitList").addEventListener("click",e=>{const b=e.target.closest("[data-habit-delete]");if(b){const h=state.habits.splice(+b.dataset.habit,1)[0];Object.keys(state.habitChecks).forEach(k=>state.habitChecks[k]=(state.habitChecks[k]||[]).filter(x=>x!==h));save()}});
$("dailyGrid").addEventListener("click",e=>{const c=e.target.closest("[data-daily]");if(!c)return;const k=c.dataset.daily,a=state.daily[todayKey()]||[];state.daily[todayKey()]=a.includes(k)?a.filter(x=>x!==k):a.concat(k);save()});
$("dailyGrid").addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-daily]")){e.preventDefault();e.target.click()}});
const initial=location.hash.slice(1);if(["overview","goals","habits","week","daily"].includes(initial))navigate(initial);renderAll();