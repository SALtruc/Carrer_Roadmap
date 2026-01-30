import { mountGuide, mountModal, track } from "./shared.js";

const KEY = "cj_done_v1";
const done = JSON.parse(localStorage.getItem(KEY) || "{}");

const modal = mountModal();
mountGuide({
  scripts:[
    "Hi! Tui là Mochi. Phase 1 là DOTS — vòng lặp phát triển nghề nghiệp.",
    "Tip: Career journey không phải ‘chọn 1 lần là xong’. Mình loop nhiều lần để refine.",
    "Kéo card vào đúng zone nha. Drop đúng tui giải thích siêu ngắn gọn."
  ]
});

const cards = [
  { id:"p1_self", name:"Self", emoji:"🧠", desc:"Reflect current position",
    why:"Nếu Self mơ hồ, bạn sẽ chọn việc theo cảm tính.",
    list:["3 strengths","1 constraint","1 short goal"]
  },
  { id:"p1_opps", name:"Opportunities", emoji:"🔎", desc:"Research & explore options",
    why:"Explore có cấu trúc giúp bạn không ‘apply đại’.",
    list:["Scan 3 roles","Save 3 links","Ask 1 question"]
  },
  { id:"p1_dec", name:"Decisions", emoji:"🎯", desc:"Plan & set goals",
    why:"Decision biến suy nghĩ thành action plan.",
    list:["Pick 1 direction","2 milestones","Next step"]
  },
  { id:"p1_trans", name:"Transitions", emoji:"🚀", desc:"Seek & secure opportunities",
    why:"Transition là execution: apply, network, interview.",
    list:["1 outreach","1 application","Track outcome"]
  },
];

const toolbox = document.getElementById("toolbox");
let dragged = null;

function updateP1(){
  const p1Done = ["p1_self","p1_opps","p1_dec","p1_trans"].filter(k => done[k]).length;
  const pct = Math.round((p1Done/4)*100);
  document.getElementById("p1Fill").style.width = pct + "%";
  document.getElementById("p1Txt").textContent = `${p1Done}/4`;
}

cards.forEach(c=>{
  const el = document.createElement("div");
  el.className = "item";
  el.draggable = true;
  el.dataset.id = c.id;
  el.innerHTML = `
    <div class="row">
      <div>
        <b>${c.emoji} ${c.name}</b>
        <small>${c.desc}</small>
      </div>
      <div class="badgeTiny">⋮⋮</div>
    </div>
  `;

  el.addEventListener("dragstart", ()=>{
    dragged = c;
    track("drag_start",{phase:1, item:c.id});
  });
  el.addEventListener("dragend", ()=> dragged = null);

  // Touch support for mobile: create a ghost element and track touch position
  function attachTouchHandlers(itemEl, cardObj){
    let ghost = null;
    let startTouch = null;

    const createGhost = (x,y)=>{
      ghost = itemEl.cloneNode(true);
      ghost.classList.add('drag-ghost');
      ghost.style.position = 'fixed';
      ghost.style.left = (x - 40) + 'px';
      ghost.style.top = (y - 28) + 'px';
      ghost.style.width = itemEl.offsetWidth + 'px';
      ghost.style.pointerEvents = 'none';
      ghost.style.zIndex = 9999;
      document.body.appendChild(ghost);
    };

    const moveGhost = (x,y)=>{
      if(!ghost) return;
      ghost.style.left = (x - (ghost.offsetWidth/2)) + 'px';
      ghost.style.top = (y - (ghost.offsetHeight/2)) + 'px';
    };

    const removeGhost = ()=>{ if(ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost); ghost = null; };

    itemEl.addEventListener('touchstart', (ev)=>{
      if(ev.touches.length !== 1) return;
      ev.preventDefault();
      const t = ev.touches[0];
      startTouch = t;
      dragged = cardObj;
      createGhost(t.clientX, t.clientY);
      track('drag_start_touch',{phase:1, item:cardObj.id});
    }, {passive:false});

    itemEl.addEventListener('touchmove', (ev)=>{
      if(!startTouch) return;
      ev.preventDefault();
      const t = ev.touches[0];
      moveGhost(t.clientX, t.clientY);
    }, {passive:false});

    const finishTouch = (ev)=>{
      if(!startTouch) return;
      const t = (ev.changedTouches && ev.changedTouches[0]) || startTouch;
      // detect drop target
      const elAtPoint = document.elementFromPoint(t.clientX, t.clientY);
      const zone = elAtPoint && elAtPoint.closest && elAtPoint.closest('.dropzone');
      if(zone && dragged){
        const accept = zone.dataset.accept;
        if(dragged.name === accept){
          zone.classList.add('done');
          zone.innerHTML = `<b>${accept}</b><div class="hint">Completed ✓</div>`;
          done[dragged.id] = true;
          localStorage.setItem(KEY, JSON.stringify(done));
          track('drop_correct_touch',{phase:1, item:dragged.id});
          modal.open({
            title:`DOTS — ${dragged.name}`,
            desc: dragged.desc,
            why: dragged.why,
            list: dragged.list
          });
          updateP1();
        } else {
          track('drop_wrong_touch',{phase:1, item:dragged.id, target:zone.dataset.accept});
          modal.open({
            title:'Oops — wrong zone',
            desc:`${dragged.name} không thuộc ô này.`,
            why:'Hint: nhìn keyword của zone để match.',
            list:['Try again','Read the zone title']
          });
        }
      }
      removeGhost();
      startTouch = null;
      dragged = null;
    };

    itemEl.addEventListener('touchend', finishTouch);
    itemEl.addEventListener('touchcancel', ()=>{ removeGhost(); startTouch=null; dragged=null; });
  }

  attachTouchHandlers(el, c);
  toolbox.appendChild(el);
});

document.querySelectorAll(".dropzone").forEach(zone=>{
  zone.addEventListener("dragover",(e)=>{ e.preventDefault(); zone.classList.add("over"); });
  zone.addEventListener("dragleave",()=>zone.classList.remove("over"));
  zone.addEventListener("drop",(e)=>{
    e.preventDefault();
    zone.classList.remove("over");
    if(!dragged) return;

    const accept = zone.dataset.accept;
    if(dragged.name === accept){
      zone.classList.add("done");
      zone.innerHTML = `<b>${accept}</b><div class="hint">Completed ✓</div>`;
      done[dragged.id] = true;
      localStorage.setItem(KEY, JSON.stringify(done));

      track("drop_correct",{phase:1, item:dragged.id});
      modal.open({
        title:`DOTS — ${dragged.name}`,
        desc: dragged.desc,
        why: dragged.why,
        list: dragged.list
      });
      updateP1();
    } else {
      track("drop_wrong",{phase:1, item:dragged.id, target:accept});
      modal.open({
        title:"Oops — wrong zone",
        desc:`${dragged.name} không thuộc ô này.`,
        why:"Hint: nhìn keyword của zone để match.",
        list:["Try again","Read the zone title"]
      });
    }
  });
});

updateP1();
