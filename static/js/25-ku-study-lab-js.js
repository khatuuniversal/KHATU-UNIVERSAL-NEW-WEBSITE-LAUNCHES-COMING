(function(){
  const VIALS = [
    { id: "h2o", label: "H2O", name: "Pure Water", color: "#38bdf8", note: "Neutral solvent diluted the solution safely." },
    { id: "na", label: "Na", name: "Sodium", color: "#f97316", note: "Exothermic reaction! Sodium releases heat and bubbles in water." },
    { id: "hcl", label: "HCl", name: "Hydrochloric Acid", color: "#facc15", note: "Acidic shift! Handle with goggles and gloves." },
    { id: "naoh", label: "NaOH", name: "Sodium Hydroxide", color: "#a855f7", note: "Alkaline base added — neutralizes acids into salt & water." },
    { id: "cuso4", label: "CuSO4", name: "Copper Sulfate", color: "#2563eb", note: "Vibrant deep blue ionic solution formed." },
    { id: "kmno4", label: "KMnO4", name: "Permanganate", color: "#c026d3", note: "Rich violet oxidizing solution added to the beaker." }
  ];

  let poured = [];
  let broken = {};
  let dragState = null;

  function setLabStatus(txt, isShatter){
    const el = document.getElementById("ku-sl-status");
    if(!el) return;
    el.textContent = txt;
    el.className = "ku-sl-status" + (isShatter ? " shatter" : "");
  }

  function renderShelf(){
    const shelf = document.getElementById("ku-sl-shelf");
    if(!shelf) return;
    shelf.textContent = "";
    VIALS.forEach(function(v){
      const el = document.createElement("div");
      el.className = "ku-sl-vial" + (broken[v.id] ? " broken" : "");
      el.dataset.vid = v.id;

      const dot = document.createElement("div");
      dot.style.cssText = "width:22px;height:22px;border-radius:6px 6px 10px 10px;border:1.5px solid #ffffff;background:" + v.color + ";";
      const lbl = document.createElement("span");
      lbl.textContent = v.label;
      el.appendChild(dot);
      el.appendChild(lbl);

      el.addEventListener("pointerdown", function(e){
        if(broken[v.id]) return;
        e.preventDefault();
        startDrag(v, e);
      });
      shelf.appendChild(el);
    });
  }

  function startDrag(vial, e){
    const arena = document.getElementById("ku-sl-arena");
    if(!arena) return;
    const rect = arena.getBoundingClientRect();
    const ghost = document.createElement("div");
    ghost.className = "ku-sl-drag-ghost";
    ghost.style.background = vial.color;
    ghost.textContent = vial.label;
    arena.appendChild(ghost);

    dragState = { vial: vial, ghost: ghost, arena: arena, rect: rect, x: e.clientX - rect.left, y: e.clientY - rect.top };
    moveGhost(e.clientX, e.clientY);
    setLabStatus("Holding " + vial.name + " (" + vial.label + ") — drop inside the beaker or watch it shatter!", false);

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  function moveGhost(cx, cy){
    if(!dragState) return;
    const r = dragState.arena.getBoundingClientRect();
    const x = Math.max(20, Math.min(r.width - 20, cx - r.left));
    const y = Math.max(20, Math.min(r.height - 30, cy - r.top));
    dragState.x = x;
    dragState.y = y;
    dragState.ghost.style.left = (x - 29) + "px";
    dragState.ghost.style.top = (y - 34) + "px";

    const beaker = document.getElementById("ku-sl-beaker");
    if(beaker){
      const br = beaker.getBoundingClientRect();
      const inside = cx >= br.left - 18 && cx <= br.right + 18 && cy >= br.top - 50 && cy <= br.bottom + 10;
      beaker.classList.toggle("hover", inside);
    }
  }

  function onMove(e){ moveGhost(e.clientX, e.clientY); }

  function spawnShatter(arena, x, color){
    const puddle = document.createElement("div");
    puddle.className = "ku-sl-puddle";
    puddle.style.left = x + "px";
    puddle.style.background = color;
    arena.appendChild(puddle);

    for(let i = 0; i < 16; i++){
      const sh = document.createElement("div");
      sh.className = "ku-sl-shard";
      sh.style.left = x + "px";
      sh.style.bottom = "24px";
      const dx = (Math.random() - 0.5) * 180;
      const dy = -(25 + Math.random() * 85);
      const rot = (Math.random() - 0.5) * 420;
      sh.style.setProperty("--dx", dx + "px");
      sh.style.setProperty("--dy", dy + "px");
      sh.style.setProperty("--rot", rot + "deg");
      arena.appendChild(sh);
      setTimeout(function(){ sh.remove(); }, 700);
    }
  }

  function onUp(e){
    if(!dragState) return;
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);

    const ds = dragState;
    dragState = null;
    const beaker = document.getElementById("ku-sl-beaker");
    let inside = false;
    if(beaker){
      const br = beaker.getBoundingClientRect();
      inside = e.clientX >= br.left - 18 && e.clientX <= br.right + 18 && e.clientY >= br.top - 50 && e.clientY <= br.bottom + 10;
      beaker.classList.remove("hover");
    }

    if(inside){
      ds.ghost.remove();
      poured.push(ds.vial);
      const liq = document.getElementById("ku-sl-liquid");
      if(liq){
        liq.style.height = Math.min(92, 20 + poured.length * 14) + "%";
        liq.style.background = ds.vial.color;
      }
      const combo = poured.slice(-2).map(function(x){ return x.label; }).join(" + ");
      setLabStatus("Poured " + ds.vial.name + " (" + combo + "): " + ds.vial.note, false);
    } else {
      // Gravity fall & shatter on floor
      const floorY = ds.arena.getBoundingClientRect().height - 54;
      ds.ghost.style.transition = "top 0.36s cubic-bezier(.55,.06,.99,.45), transform 0.36s ease";
      ds.ghost.style.top = floorY + "px";
      ds.ghost.style.transform = "rotate(" + (Math.random() > 0.5 ? 65 : -65) + "deg)";
      setTimeout(function(){
        ds.ghost.remove();
        broken[ds.vial.id] = true;
        spawnShatter(ds.arena, ds.x, ds.vial.color);
        renderShelf();
        setLabStatus("GLASS SHATTERED! You released " + ds.vial.name + " (" + ds.vial.label + ") in mid-air. Clean up with Reset Bench.", true);
      }, 360);
    }
  }

  function resetBench(){
    poured = [];
    broken = {};
    const liq = document.getElementById("ku-sl-liquid");
    if(liq){ liq.style.height = "20%"; liq.style.background = "rgba(56, 189, 248, 0.55)"; }
    document.querySelectorAll("#ku-sl-arena .ku-sl-puddle").forEach(function(p){ p.remove(); });
    renderShelf();
    setLabStatus("Bench cleaned and reset. Ready for your next experiment!", false);
  }

  // Career Tracks (Doctor / Engineer / Software / Scientist)
  const CAREERS = [
    { id: "doctor", title: "Doctor (MBBS / NEET)", desc: "Human anatomy, physiology, organic chemistry & clinical basics.", tasks: ["Human Heart & Circulation", "Organic Reactions (Class 11–12)", "Cell Biology & Genetics"] },
    { id: "engineer", title: "Engineer (JEE / Core)", desc: "Physics mechanics, calculus, thermodynamics & electrical basics.", tasks: ["Newton Laws & Kinematics", "Ohm Law & Circuits", "Chemical Bonding & Electrochem"] },
    { id: "dev", title: "Software & AI Developer", desc: "Web engineering, algorithms, APIs, databases & AI agents.", tasks: ["HTML/CSS/JS Mastery", "Node.js + PostgreSQL Basics", "Prompt & AI Agent Design"] },
    { id: "scientist", title: "Research Scientist", desc: "Experimental method, lab safety, error analysis & publication.", tasks: ["Safe Chemical Handling", "Controlled Lab Notes", "Daily Quiz Streak (7 days)"] }
  ];

  function careerKey(){
    let acct = "guest";
    try { if(typeof window.getKuAccountKey === "function") acct = String(window.getKuAccountKey() || "guest"); } catch(e){}
    return "ku_study_careers_" + acct;
  }
  function renderCareers(){
    const grid = document.getElementById("ku-sc-grid");
    if(!grid) return;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(careerKey()) || "{}"); } catch(e){}
    grid.textContent = "";
    CAREERS.forEach(function(c){
      const card = document.createElement("div");
      card.className = "ku-sc-card";
      const h = document.createElement("h4");
      h.textContent = c.title;
      const p = document.createElement("p");
      p.textContent = c.desc;
      card.appendChild(h);
      card.appendChild(p);
      c.tasks.forEach(function(t, idx){
        const tid = c.id + "_" + idx;
        const lbl = document.createElement("label");
        lbl.className = "ku-sc-task";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = Boolean(saved[tid]);
        cb.addEventListener("change", function(){
          saved[tid] = cb.checked;
          const str = JSON.stringify(saved);
          try { localStorage.setItem(careerKey(), str); } catch(e){}
          try { if(typeof window.kuSyncWorkspaceKey === "function") window.kuSyncWorkspaceKey(careerKey(), str); } catch(e){}
        });
        const span = document.createElement("span");
        span.textContent = t;
        lbl.appendChild(cb);
        lbl.appendChild(span);
        card.appendChild(lbl);
      });
      grid.appendChild(card);
    });
  }

  document.addEventListener("DOMContentLoaded", function(){
    renderShelf();
    renderCareers();
    document.getElementById("ku-sl-reset")?.addEventListener("click", resetBench);
  });
})();
