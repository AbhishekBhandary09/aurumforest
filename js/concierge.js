/* ═══════════════════════════════════════════════════
   FEATURE 6 — AI CONCIERGE (Groq Powered)
═══════════════════════════════════════════════════ */
(function concierge(){
  const fab     = document.getElementById("concierge-fab");
  const panel   = document.getElementById("concierge-panel");
  const closeBtn= document.getElementById("c-close");
  const msgs    = document.getElementById("c-msgs");
  const input   = document.getElementById("c-input");
  const send    = document.getElementById("c-send");
  let open=false, busy=false;
  const history=[];

  /* ── API Key management ── */
  let apiKey = localStorage.getItem("aurum_groq_key") || "";

  function showKeyPrompt(){
    if(document.getElementById("key-prompt")) return;
    const d=document.createElement("div");
    d.className="msg msg-a"; d.id="key-prompt";
    d.innerHTML=`<strong style="color:var(--gold-light)">🔑 Groq API Key Required</strong>
      <p style="font-size:.8rem;color:var(--slate-light);line-height:1.6;margin:10px 0 12px">
        Enter your free
        <a href="https://console.groq.com/keys" target="_blank"
           style="color:var(--gold-light);text-decoration:underline">Groq API key</a>
        to activate the AI Concierge. Stored only in your browser.
      </p>
      <div style="display:flex;gap:8px">
        <input id="key-input" type="password" placeholder="gsk_…"
          style="flex:1;background:rgba(255,255,255,.06);border:1px solid var(--glass-border);
                 outline:none;color:var(--white);font-family:'DM Sans',sans-serif;
                 font-size:.8rem;padding:9px 12px" />
        <button id="key-save"
          style="background:var(--gold);border:none;padding:9px 16px;color:var(--forest);
                 font-size:.75rem;font-weight:500;cursor:pointer;white-space:nowrap">
          Save Key
        </button>
      </div>
      <p style="font-size:.68rem;color:var(--slate);margin-top:8px">
        Your key never leaves your device.
      </p>`;
    msgs.appendChild(d); msgs.scrollTop=msgs.scrollHeight;
    const ki=document.getElementById("key-input");
    const ks=document.getElementById("key-save");
    if(ki) ki.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();saveKey();}});
    if(ks) ks.addEventListener("click",saveKey);
  }

  function saveKey(){
    const ki=document.getElementById("key-input");
    const val=(ki?.value||"").trim();
    if(!val.startsWith("gsk_")){
      if(ki){ ki.style.borderColor="#e05555"; ki.focus(); }
      return;
    }
    apiKey=val;
    localStorage.setItem("aurum_groq_key",apiKey);
    const kp=document.getElementById("key-prompt");
    if(kp) kp.remove();
    addMsg("✦ Key saved! Tell me your dream journey — I'll craft a bespoke itinerary.","assistant");
    input.focus();
  }

  const SYS=`You are AurumForest Concierge, the AI travel planner for AurumForest — an ultra-luxury travel company. You craft exquisite, highly personalised travel itineraries.

When asked for a trip, reply with:
1. One elegant opening sentence (evocative, aspirational tone)
2. A JSON block in EXACTLY this format — no extra text inside the block:
\`\`\`json
{"destination":"...","duration":"X days","theme":"...","days":[{"day":1,"title":"...","activities":"..."}],"accommodation":"...","priceFrom":"£X,XXX per person"}
\`\`\`
3. One closing sentence offering to personalise further.
Keep the tone refined, evocative, world-class. Suggest only premium experiences.`;

  function toggle(){
    open=!open;
    panel.classList.toggle("open",open);
    if(open){
      input.focus();
    }
  }

  fab.addEventListener("click",toggle);
  closeBtn.addEventListener("click",toggle);
  if(typeof cHover==="function") [fab,closeBtn,send].forEach(cHover);

  const suggBox=document.getElementById("c-sugg");
  if(suggBox){
    suggBox.querySelectorAll(".sugg-chip").forEach(c=>{
      c.addEventListener("click",()=>{ input.value=c.textContent; sendMsg(); });
      if(typeof cHover==="function") cHover(c);
    });
  }

  function addMsg(html,role){
    const d=document.createElement("div");
    d.className=`msg msg-${role==="assistant"?"a":"u"}`;
    d.innerHTML = role==="user"
      ? `<span style="font-size:.85rem">${html}</span>`
      : html;
    msgs.appendChild(d);

    const bookBtn = d.querySelector(".af-itin-book-btn");
    if(bookBtn){
      bookBtn.addEventListener("click", () => {
        const pkg = JSON.parse(decodeURIComponent(bookBtn.getAttribute("data-itin")));
        if(open) toggle();
        if(window.openBookingModal) window.openBookingModal(pkg);
      });
    }

    const saveBtn = d.querySelector(".af-itin-save-btn");
    if(saveBtn){
      saveBtn.addEventListener("click", async () => {
        const pkg = JSON.parse(decodeURIComponent(saveBtn.getAttribute("data-itin")));
        if(window.toggleWishlistItem){
          const res = await window.toggleWishlistItem(pkg);
          if(res && typeof res.saved === "boolean"){
            saveBtn.textContent = res.saved ? "✦ Saved" : "♡ Save";
          }
        }
      });
    }

    msgs.scrollTop=msgs.scrollHeight;
  }

  function showTyping(){
    const d=document.createElement("div");
    d.className="typing"; d.id="typing";
    d.innerHTML="<div class=\"td\"></div><div class=\"td\"></div><div class=\"td\"></div>";
    msgs.appendChild(d); msgs.scrollTop=msgs.scrollHeight;
  }
  function hideTyping(){ const t=document.getElementById("typing"); if(t) t.remove(); }

  function renderItinerary(text){
    const m=text.match(/```json\n?([\s\S]*?)\n?```/);
    if(!m) return text.replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>").replace(/\n/g,"<br>");
    const pre =text.slice(0, text.indexOf("```json")).trim();
    const post=text.slice(text.indexOf("```json")+m[0].length).trim();
    let card="";
    try{
      const d=JSON.parse(m[1]);
      card="<div class=\"itin-card\">";
      if(d.destination) card+=`<div style="font-size:.95rem;color:var(--gold-light);font-family:'Cormorant Garamond',serif;margin-bottom:8px">✦ ${d.destination} · ${d.duration}</div>`;
      if(d.theme) card+=`<div style="font-size:.68rem;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);margin-bottom:10px">${d.theme}</div>`;
      if(d.days) d.days.forEach(dy=>{
        card+=`<div class="itin-card-day"><div class="itin-day-num">Day ${dy.day}</div><div class="itin-day-text"><span class="itin-day-hi">${dy.title}</span>${dy.activities}</div></div>`;
      });
      if(d.accommodation) card+=`<div style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(201,168,76,.15);font-size:.75rem;color:var(--slate)">🏨 ${d.accommodation}</div>`;
      if(d.priceFrom) card+=`<div style="margin-top:6px;font-size:.82rem;color:var(--gold-light);font-weight:500">From ${d.priceFrom}</div>`;

      const encodedPayload = encodeURIComponent(JSON.stringify({
        title: d.destination ? `${d.destination}${d.duration ? " (" + d.duration + ")" : ""}` : "Bespoke Journey",
        location: d.destination || "Global",
        price: d.priceFrom || "4500",
        summary: `${d.theme || "Custom AI-crafted luxury itinerary"}${d.accommodation ? " · Stay: " + d.accommodation : ""}`,
        aiItinerary: d
      }));

      card+=`<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="af-itin-book-btn" data-itin="${encodedPayload}"
          style="background:var(--gold);border:none;padding:8px 16px;color:var(--forest);
                 font-size:.65rem;letter-spacing:.12em;text-transform:uppercase;font-family:'DM Sans',sans-serif;
                 font-weight:500;cursor:pointer;transition:background .2s"
          onmouseover="this.style.background='var(--gold-light)'"
          onmouseout="this.style.background='var(--gold)'">✦ Book This Journey</button>
        <button type="button" class="af-itin-save-btn" data-itin="${encodedPayload}"
          style="background:transparent;border:1px solid rgba(201,168,76,.45);padding:8px 14px;color:var(--gold-light);
                 font-size:.65rem;letter-spacing:.12em;text-transform:uppercase;font-family:'DM Sans',sans-serif;
                 font-weight:500;cursor:pointer;transition:border-color .2s">♡ Save</button>
      </div>`;
      card+="</div>";
    } catch(e){
      card=`<p style="color:var(--slate-light);font-size:.85rem;line-height:1.7">${text.replace(/\n/g,"<br>")}</p>`;
    }
    return (pre?`<p style="margin-bottom:10px;line-height:1.7">${pre}</p>`:"")+card+(post?`<p style="margin-top:10px;line-height:1.7">${post}</p>`:"");
  }

  async function getGroqModel(){
    const res = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { "Authorization": `Bearer ${apiKey}` }
    });
    if(!res.ok) return "llama-3.1-8b-instant";
    const { data = [] } = await res.json();
    const ids = data.map(m => m.id).filter(id =>
      !id.includes("whisper") && !id.includes("guard") && !id.includes("tts") && !id.includes("embed")
    );
    const preferred = ["llama-3.3-70b", "llama-3.1-70b", "llama3-70b", "qwen", "llama-3.1-8b", "gemma2"];
    for(const p of preferred){
      const found = ids.find(id => id.toLowerCase().includes(p));
      if(found) return found;
    }
    return ids[0] || "llama-3.1-8b-instant";
  }

  async function sendMsg(){
    const txt=input.value.trim();
    if(!txt||busy) return;

    busy=true;
    input.value=""; input.style.height="auto";
    if(suggBox) suggBox.style.display="none";
    addMsg(txt,"user"); showTyping();
    history.push({role:"user",content:txt});

    try{
      let reply="";
      const srv=await fetch((window.AF_API||"")+"/ai/concierge",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:history})}).catch(()=>null);
      if(srv&&srv.ok){
        const sd=await srv.json();
        reply=sd.reply;
        hideTyping();
      }else{
        if(!apiKey){hideTyping();busy=false;showKeyPrompt();return;}
        const res=await fetch("https://api.groq.com/openai/v1/chat/completions",{
          method:"POST",
          headers:{
            "Content-Type":"application/json",
            "Authorization": `Bearer ${apiKey}`
          },
          body:JSON.stringify({
            model: await getGroqModel(),
            max_tokens:1024,
            messages:[
              {role:"system",content:SYS},
              ...history
            ]
          })
        });

        if(!res.ok){
          const err=await res.json().catch(()=>({}));
          throw new Error(err?.error?.message||`HTTP ${res.status}`);
        }

        const data=await res.json();
        hideTyping();
        reply=data.choices?.[0]?.message?.content||"I could not generate a response. Please try again.";
      }
      history.push({role:"assistant",content:reply});
      addMsg(renderItinerary(reply),"assistant");

    } catch(e){
      hideTyping();
      const isAuth=e.message.includes("401")||e.message.includes("403")||e.message.toLowerCase().includes("invalid");
      const isNet =e.message.includes("Failed to fetch")||e.message.includes("NetworkError");
      const msg = isAuth
        ? "🔑 Invalid Groq API key. Please re-enter your gsk_ key."
        : isNet
        ? "🌐 Network error — check your internet connection and try again."
        : `⚠️ ${e.message}`;
      addMsg(msg,"assistant");
      if(isAuth){ apiKey=""; localStorage.removeItem("aurum_groq_key"); showKeyPrompt(); }
    }
    busy=false;
  }

  send.addEventListener("click",sendMsg);
  input.addEventListener("keydown",e=>{ if(e.key==="Enter"&&!e.shiftKey){ e.preventDefault(); sendMsg(); } });
  input.addEventListener("input",()=>{ input.style.height="auto"; input.style.height=Math.min(input.scrollHeight,80)+"px"; });

  window.openConciergeWith=function(query){
    if(!open) toggle();
    input.value=query; input.focus();
  };
})();