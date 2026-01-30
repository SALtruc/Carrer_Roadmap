export function mascotSVG(){
  // chibi bear/fox vibe giống hình bạn gửi (áo đỏ, vẫy tay)
  return `
  <svg viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mascot">
    <defs>
      <filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".14"/>
      </filter>
    </defs>

    <g filter="url(#softShadow)">
      <circle cx="70" cy="70" r="62" fill="#F4F7FF"/>
    </g>

    <!-- ears -->
    <path d="M38 44 C34 30, 45 20, 56 28 C52 36, 47 42, 38 44Z" fill="#FFF2E6" stroke="#E7D6C6" stroke-width="2" />
    <path d="M102 44 C106 30, 95 20, 84 28 C88 36, 93 42, 102 44Z" fill="#FFF2E6" stroke="#E7D6C6" stroke-width="2" />
    <path d="M45 40 C43 33, 49 28, 54 31 C52 36, 49 39, 45 40Z" fill="#FFD6E1" opacity=".9"/>
    <path d="M95 40 C97 33, 91 28, 86 31 C88 36, 91 39, 95 40Z" fill="#FFD6E1" opacity=".9"/>

    <!-- head -->
    <path d="M70 30
             C50 30, 36 45, 36 64
             C36 88, 50 104, 70 104
             C90 104, 104 88, 104 64
             C104 45, 90 30, 70 30Z"
          fill="#FFF7EF" stroke="#E7D6C6" stroke-width="2"/>

    <!-- cheeks -->
    <circle cx="50" cy="72" r="6" fill="#FFD6E1" opacity=".9"/>
    <circle cx="90" cy="72" r="6" fill="#FFD6E1" opacity=".9"/>

    <!-- eyes -->
    <circle cx="58" cy="63" r="4" fill="#243445"/>
    <circle cx="82" cy="63" r="4" fill="#243445"/>
    <circle cx="56.5" cy="61.8" r="1.2" fill="#fff" opacity=".9"/>
    <circle cx="80.5" cy="61.8" r="1.2" fill="#fff" opacity=".9"/>

    <!-- nose + mouth -->
    <path d="M70 70
             C67 70, 65 68, 65 66
             C65 63, 68 61, 70 61
             C72 61, 75 63, 75 66
             C75 68, 73 70, 70 70Z"
          fill="#6B4E3D" opacity=".85"/>
    <path d="M70 71 C70 77, 64 78, 60 76" stroke="#6B4E3D" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M70 71 C70 77, 76 78, 80 76" stroke="#6B4E3D" stroke-width="2" fill="none" stroke-linecap="round"/>

    <!-- body -->
    <path d="M44 114
             C44 96, 56 86, 70 86
             C84 86, 96 96, 96 114
             C96 118, 92 122, 88 122
             L52 122
             C48 122, 44 118, 44 114Z"
          fill="#FF5A7A" stroke="#E54A66" stroke-width="2"/>

    <!-- shirt badge -->
    <circle cx="70" cy="107" r="10" fill="#fff" opacity=".95"/>
    <path d="M70 100 L73 106 L80 106 L74 110 L76 117 L70 113 L64 117 L66 110 L60 106 L67 106 Z"
          fill="#FFE08A"/>

    <!-- arms -->
    <path d="M46 98 C38 98, 32 105, 34 112 C36 118, 44 118, 48 113"
          stroke="#E7D6C6" stroke-width="10" stroke-linecap="round" fill="none"/>
    <path d="M94 96 C106 88, 112 98, 104 108"
          stroke="#E7D6C6" stroke-width="10" stroke-linecap="round" fill="none"/>
    <circle cx="104" cy="108" r="6" fill="#FFF7EF" stroke="#E7D6C6" stroke-width="2"/>
  </svg>`;
}

export function mountGuide({ name="Mochi", scripts=[] } = {}){
  const guide = document.createElement("div");
  guide.className = "guide";
  guide.innerHTML = `
    <div class="bubble">
      <div class="top">
        <span>${name} • Career Buddy</span>
        <span class="step" id="gStep"></span>
      </div>
      <div class="text" id="gText"></div>
      <div class="row">
        <button class="pillBtn" id="gPrev">Prev</button>
        <button class="pillBtn" id="gNext">Next</button>
        <button class="pillBtn" id="gHide">Hide</button>
      </div>
    </div>
    <div class="avatar">${mascotSVG()}</div>
  `;
  document.body.appendChild(guide);

  const gText = guide.querySelector("#gText");
  const gStep = guide.querySelector("#gStep");
  const gPrev = guide.querySelector("#gPrev");
  const gNext = guide.querySelector("#gNext");
  const gHide = guide.querySelector("#gHide");

  let i = 0;
  let timer = null;

  function type(text){
    clearInterval(timer);
    gText.textContent = "";
    let k = 0;
    timer = setInterval(()=>{
      gText.textContent += text.charAt(k);
      k++;
      if(k >= text.length) clearInterval(timer);
    }, 14);
  }

  function render(){
    if(!scripts.length){
      gStep.textContent = "";
      type("Hi! Let’s do a cute career journey together.");
      return;
    }
    gStep.textContent = `${i+1}/${scripts.length}`;
    type(scripts[i]);
  }

  gPrev.onclick = ()=>{ i = Math.max(0, i-1); render(); };
  gNext.onclick = ()=>{ i = Math.min(scripts.length-1, i+1); render(); };
  gHide.onclick = ()=>{ guide.style.display = "none"; };

  render();
  return { show:()=>guide.style.display="flex" };
}

export function mountModal(){
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.innerHTML = `
    <div class="modalBox">
      <h3 id="mTitle"></h3>
      <p id="mDesc"></p>
      <div class="modalCols">
        <div class="miniCard">
          <b>Why it matters</b>
          <div id="mWhy" style="color:var(--muted); line-height:1.55"></div>
        </div>
        <div class="miniCard">
          <b>Checklist</b>
          <ul id="mList"></ul>
        </div>
      </div>
      <div class="modalFooter">
        <button class="btn ghost" id="mClose">Close</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const mTitle = modal.querySelector("#mTitle");
  const mDesc  = modal.querySelector("#mDesc");
  const mWhy   = modal.querySelector("#mWhy");
  const mList  = modal.querySelector("#mList");
  const mClose = modal.querySelector("#mClose");

  modal.addEventListener("click", (e)=>{ if(e.target === modal) close(); });
  mClose.onclick = close;

  function open({title="", desc="", why="", list=[]}){
    mTitle.textContent = title;
    mDesc.textContent = desc;
    mWhy.textContent = why;
    mList.innerHTML = "";
    list.forEach(x=>{
      const li = document.createElement("li");
      li.textContent = x;
      mList.appendChild(li);
    });
    modal.classList.add("open");
  }
  function close(){ modal.classList.remove("open"); }

  return { open, close };
}

export function track(eventName, payload={}){
  // demo tracking (no login)
  console.log("[track]", eventName, payload);
}

export const PROGRESS_KEY = "cj_done_v1";
export function getProgress(){
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}"); } catch { return {}; }
}
export function setProgress(key, val=true){
  const p = getProgress(); p[key]=val; localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); return p;
}
export function countProgress(prefix=""){
  const p = getProgress();
  return Object.keys(p).filter(k=>prefix? k.startsWith(prefix):true).length;
}
export function isPhaseUnlocked(n){
  const p = getProgress();
  const p1 = ["p1_self","p1_opps","p1_dec","p1_trans"].every(k=>p[k]);
  const p2 = ["p2_1","p2_2","p2_3","p2_4","p2_5","p2_6"].every(k=>p[k]);
  const p3 = ["p3_1","p3_2","p3_3","p3_4","p3_5","p3_6","p3_7","p3_8","p3_9"].every(k=>p[k]);
  if(n===1) return true;
  if(n===2) return p1;
  if(n===3) return p1 && p2;
  if(n===4) return p1 && p2 && p3;
  return false;
}
