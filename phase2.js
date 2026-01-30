import { mountGuide, mountModal, track, getProgress, setProgress, isPhaseUnlocked } from "./shared.js";
const modal = mountModal();
mountGuide({ scripts:[
  "Phase 2: 3 stages = Explore (research) / Develop (build) / Transition (apply).",
  "Mục tiêu: phân biệt stage bằng hành động, không phải ‘cảm giác’.",
  "Tap 6 items → chọn stage. Đúng 6/6 thì unlock Phase 3."
]});

const list = [
  { key:"p2_1", title:"Research 3 job roles", hint:"tìm role + requirement", ans:"Explore" },
  { key:"p2_2", title:"Build a mini project", hint:"tạo evidence/portfolio", ans:"Develop" },
  { key:"p2_3", title:"Ask alumni 3 questions", hint:"collect insights", ans:"Explore" },
  { key:"p2_4", title:"Get feedback & iterate CV", hint:"improve quality", ans:"Develop" },
  { key:"p2_5", title:"Mock interview (STAR)", hint:"practice hiring process", ans:"Transition" },
  { key:"p2_6", title:"Apply 5 roles + follow up", hint:"execution & outreach", ans:"Transition" },
];

const box = document.getElementById("p2List");
const stageArea = document.getElementById("p2Stages");

function update(){
  const p = getProgress();
  const done = list.filter(x=>p[x.key]).length;
  document.getElementById("p2Txt").textContent = `${done}/6`;
  document.getElementById("p2Fill").style.width = Math.round(done/6*100) + "%";
}

function render(){
  const p = getProgress();
  box.innerHTML = "";
  list.forEach(x=>{
    const el = document.createElement("button");
    el.type = "button";
    el.className = "item";
    el.style.cursor = "pointer";
    el.dataset.key = x.key;
    el.innerHTML = `
      <div class="row">
        <div>
          <b>🏅 ${x.title}</b>
          <small>${x.hint}</small>
        </div>
        <div class="badgeTiny">${p[x.key] ? "✓" : "?"}</div>
      </div>
    `;
    if(p[x.key]){ el.classList.add("doneItem"); el.disabled = true; }
    el.onclick = ()=>pick(x);
    box.appendChild(el);
  });
  // show stage summary badges
  updateStageBadges();
}

function getStageCounts(){
  const p = getProgress();
  return {
    Explore: list.filter(x=>x.ans==='Explore' && p[x.key]).length,
    Develop: list.filter(x=>x.ans==='Develop' && p[x.key]).length,
    Transition: list.filter(x=>x.ans==='Transition' && p[x.key]).length,
  };
}

function updateStageBadges(){
  if(!stageArea) return;
  const counts = getStageCounts();
  stageArea.innerHTML = `
    <div class="stageBadge sExplore">🔎 Explore <span class="num">${counts.Explore}/2</span></div>
    <div class="stageBadge sDevelop">🛠 Develop <span class="num">${counts.Develop}/2</span></div>
    <div class="stageBadge sTransition">🚀 Transition <span class="num">${counts.Transition}/2</span></div>
  `;
}

function showStageWin(s){
  // small floating +1 badge
  const badge = document.createElement('div');
  badge.className = 'stageWin';
  badge.textContent = `+1 ${s}`;
  document.body.appendChild(badge);
  // trigger animation
  setTimeout(()=> badge.classList.add('visible'), 10);
  setTimeout(()=> badge.classList.remove('visible'), 1400);
  setTimeout(()=> badge.remove(), 1700);
  // update counts and if stage complete, show modal
  updateStageBadges();
  const counts = getStageCounts();
  const needed = list.filter(x=>x.ans===s).length;
  if(counts[s] === needed){
    setTimeout(()=>{
      modal.open({ title:`${s} Complete 🎉`, desc:`${s} stage completed — campaign unlocked!`, why:`You finished ${needed} missions.`, list:["Nice!"] });
    }, 450);
  }
}

function pick(item){
  track("p2_pick",{item:item.key});
  modal.open({
    title: item.title,
    desc: "Chọn stage đúng để unlock.",
    why: "Explore = research, Develop = build, Transition = apply.",
    list: ["Explore (research)","Develop (build)","Transition (apply)"]
  });

  const footer = document.querySelector(".modalBox .modalFooter");
  footer.querySelectorAll(".stagePick").forEach(n=>n.remove());

  ["Explore","Develop","Transition"].forEach(s=>{
    const b = document.createElement("button");
    b.className = "btn ghost stagePick";
    b.textContent = s;
    b.onclick = ()=>{
      const ok = (s === item.ans);
      track("p2_answer",{item:item.key, pick:s, ok});
      if(ok){
        setProgress(item.key, true);
        modal.open({ title:"Correct ✅", desc:`${item.title}`, why:`Because: ${item.hint}`, list:["Unlocked!"] });
        render(); update();
        // show temporary celebration badge for that stage
        showStageWin(s);
      } else {
        modal.open({ title:"Not yet ❗", desc:`Bạn chọn ${s}.`, why:`Hint: item này thiên về “${item.ans}”.`, list:["Try again"] });
      }
    };
    footer.insertBefore(b, footer.firstChild);
  });
}

render(); update();

const next = document.querySelector('a.btn[href="phase3.html"]');
if(next && !isPhaseUnlocked(3)){
  next.classList.add("disabledLink");
  next.onclick = (e)=>{ e.preventDefault(); modal.open({title:"Locked", desc:"Hoàn thành Phase 1 + Phase 2 trước nha.", why:"Unlock rule: P1 (4/4) + P2 (6/6).", list:[]}); };
}
