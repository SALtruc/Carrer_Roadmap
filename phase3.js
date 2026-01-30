import { mountGuide, mountModal, track, getProgress, setProgress, isPhaseUnlocked } from "./shared.js";
const modal = mountModal();
mountGuide({ scripts:[
  "Phase 3: connect activities với đúng stage.",
  "Explore = research, Develop = build, Transition = apply.",
  "Chọn đúng 9/9 → unlock Career Studio (roadmap full details)."
]});

if(!isPhaseUnlocked(3)) window.location.href = "./phase2.html";

const activities = [
  { id:"ACT1", title:"Interest & values snapshot", desc:"Viết 3 strengths + 2 values + 1 constraint", stage:"Explore", key:"p3_1" },
  { id:"ACT2", title:"Role research", desc:"Research 3 roles + skills + salary range (quick)", stage:"Explore", key:"p3_2" },
  { id:"ACT3", title:"Talk to people", desc:"Ask alumni/mentor 3 questions → notes", stage:"Explore", key:"p3_3" },
  { id:"ACT4", title:"Skill sprint plan", desc:"Chọn 1 skill → plan 4 tuần + milestones", stage:"Develop", key:"p3_4" },
  { id:"ACT5", title:"Mini portfolio artifact", desc:"Build 1 small project/poster/report", stage:"Develop", key:"p3_5" },
  { id:"ACT6", title:"Feedback loop", desc:"Get feedback → iterate 1 lần", stage:"Develop", key:"p3_6" },
  { id:"ACT7", title:"CV + LinkedIn polish", desc:"Fix CV structure + update LinkedIn", stage:"Transition", key:"p3_7" },
  { id:"ACT8", title:"Interview practice", desc:"Write 3 STAR answers + mock", stage:"Transition", key:"p3_8" },
  { id:"ACT9", title:"Targeted applications", desc:"Apply 5 roles + follow up message", stage:"Transition", key:"p3_9" },
];

const pool = document.getElementById("p3Pool");
const buckets = {
  Explore: document.getElementById("bucketExplore"),
  Develop: document.getElementById("bucketDevelop"),
  Transition: document.getElementById("bucketTransition"),
};
const assigned = new Map();

function pill(act){
  const el = document.createElement("button");
  el.type = "button";
  el.className = "pillTask";
  el.dataset.id = act.id;
  el.innerHTML = `<span class="tDot">${act.id.replace("ACT","")}</span> <b>${act.id}</b> — ${act.title}`;
  el.title = act.desc;
  el.onclick = ()=>openPick(act);
  return el;
}

function chip(act){
  const el = document.createElement("button");
  el.type = "button";
  el.className = "chip";
  el.dataset.id = act.id;
  el.innerHTML = `<span class="mini">${act.id.replace("ACT","")}</span> ${act.title}`;
  el.title = "Tap để gỡ khỏi bucket";
  el.onclick = ()=>unassign(act.id);
  return el;
}

function renderPool(){ pool.innerHTML = ""; activities.forEach(a=> pool.appendChild(pill(a))); }

function openPick(act){
  track("p3_pick",{id:act.id});
  modal.open({ title:`${act.id} — ${act.title}`, desc:act.desc, why:"Chọn stage đúng.", list:["Explore (research)","Develop (build)","Transition (apply)"] });
  const footer = document.querySelector(".modalBox .modalFooter");
  footer.querySelectorAll(".stagePick").forEach(n=>n.remove());
  ["Explore","Develop","Transition"].forEach(s=>{
    const b = document.createElement("button");
    b.className = "btn ghost stagePick";
    b.textContent = s;
    b.onclick = ()=>{ assign(act.id, s); modal.close(); };
    footer.insertBefore(b, footer.firstChild);
  });
}

function assign(id, stage){
  assigned.set(id, stage);
  Object.values(buckets).forEach(b=>[...b.querySelectorAll("[data-id]")].forEach(x=>{ if(x.dataset.id===id) x.remove(); }));
  const act = activities.find(x=>x.id===id);
  buckets[stage].appendChild(chip(act));
  update();
}

function unassign(id){
  assigned.delete(id);
  Object.values(buckets).forEach(b=>[...b.querySelectorAll("[data-id]")].forEach(x=>{ if(x.dataset.id===id) x.remove(); }));
  update();
}

function update(){
  const vals = [...assigned.values()];
  document.getElementById("bE").textContent = vals.filter(x=>x==="Explore").length;
  document.getElementById("bD").textContent = vals.filter(x=>x==="Develop").length;
  document.getElementById("bT").textContent = vals.filter(x=>x==="Transition").length;

  let correct = 0;
  activities.forEach(a=>{ if(assigned.get(a.id)===a.stage) correct++; });
  document.getElementById("p3Txt").textContent = `${correct}/9`;
  document.getElementById("p3Fill").style.width = Math.round(correct/9*100) + "%";
  document.getElementById("finishBtn").disabled = !(correct===9);
}

document.getElementById("finishBtn").onclick = ()=>{
  activities.forEach(a=>{ if(assigned.get(a.id)===a.stage) setProgress(a.key,true); });
  track("p3_finish");
  modal.open({ title:"Unlocked ✅", desc:"Bạn đã map đúng 9/9.", why:"Mở Career Studio để xem roadmap.", list:["Go Career Studio"] });
  setTimeout(()=>window.location.href="./roadmap.html", 450);
};

renderPool(); update();
