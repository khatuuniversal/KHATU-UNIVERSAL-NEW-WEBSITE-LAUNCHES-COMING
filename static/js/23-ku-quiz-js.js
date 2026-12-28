(function(){
  const LB_KEY = "ku_quiz_leaderboard_v1";
  const BANK = [
    { q: "What is the chemical symbol for Gold?", o: ["Ag", "Au", "Gd", "Go"], a: 1 },
    { q: "Which planet is known as the Red Planet?", o: ["Venus", "Mars", "Jupiter", "Saturn"], a: 1 },
    { q: "Which HTTP status code means 'Not Found'?", o: ["200", "301", "404", "500"], a: 2 },
    { q: "What is the powerhouse of the cell?", o: ["Nucleus", "Ribosome", "Mitochondria", "Golgi"], a: 2 },
    { q: "Which gas makes up about 78% of Earth's atmosphere?", o: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Argon"], a: 2 },
    { q: "Which language styles HTML web pages?", o: ["CSS", "SQL", "Python", "C"], a: 0 },
    { q: "What is the SI unit of electric current?", o: ["Volt", "Watt", "Ampere", "Ohm"], a: 2 },
    { q: "Which organ pumps blood through the human body?", o: ["Liver", "Heart", "Kidney", "Lung"], a: 1 },
    { q: "What does CPU stand for?", o: ["Central Processing Unit", "Computer Power Utility", "Core Program Unit", "Central Print Unit"], a: 0 },
    { q: "At sea level, pure water boils at what temperature?", o: ["90 C", "95 C", "100 C", "110 C"], a: 2 },
    { q: "Which HTML element embeds a bitmap drawing surface?", o: ["<canvas>", "<frame>", "<plot>", "<draw>"], a: 0 },
    { q: "What is the chemical formula of table salt?", o: ["H2O", "CO2", "NaCl", "KCl"], a: 2 },
    { q: "Which Indian city hosts ISRO headquarters?", o: ["Mumbai", "Bengaluru", "Pune", "Chennai"], a: 1 },
    { q: "Which data format uses key-value pairs in braces?", o: ["CSV", "XML", "JSON", "INI"], a: 2 },
    { q: "Which vitamin is synthesized in skin via sunlight?", o: ["Vitamin A", "Vitamin B12", "Vitamin C", "Vitamin D"], a: 3 },
    { q: "What is the speed of light in vacuum (approx.)?", o: ["300,000 km/s", "150,000 km/s", "30,000 km/s", "3,000 km/s"], a: 0 },
    { q: "Which port does HTTPS use by default?", o: ["21", "80", "443", "8080"], a: 2 },
    { q: "Which gas turns limewater milky?", o: ["Hydrogen", "Nitrogen", "Carbon Dioxide", "Helium"], a: 2 },
    { q: "What is the hardest naturally occurring mineral?", o: ["Quartz", "Diamond", "Topaz", "Granite"], a: 1 },
    { q: "Which protocol translates domain names to IP addresses?", o: ["FTP", "DNS", "SSH", "SMTP"], a: 1 }
  ];

  function getAcct(){
    try {
      if(typeof window.getKuAccountKey === "function"){
        return String(window.getKuAccountKey() || "guest").trim() || "guest";
      }
    } catch(e){}
    return "guest";
  }
  function isLoggedIn(){
    const a = getAcct();
    return Boolean(a && a.toLowerCase() !== "guest");
  }
  function userKey(){ return "ku_quiz_user_" + getAcct(); }

  function readJSON(k, fb){
    try {
      const r = localStorage.getItem(k);
      if(!r) return fb;
      const p = JSON.parse(r);
      return p === null ? fb : p;
    } catch(e){ return fb; }
  }
  function writeAndSync(k, v){
    const s = JSON.stringify(v);
    try { localStorage.setItem(k, s); } catch(e){}
    try {
      if(typeof window.kuSyncWorkspaceKey === "function" && isLoggedIn()){
        window.kuSyncWorkspaceKey(k, s);
      }
    } catch(e){}
  }

  function todayStr(offsetDays){
    const d = new Date();
    if(offsetDays) d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  // Deterministic 5-question pick keyed by YYYY-MM-DD
  function getDailyQuestions(dateStr){
    let hash = 0;
    for(let i = 0; i < dateStr.length; i++) hash = (hash * 31 + dateStr.charCodeAt(i)) % 100000;
    const picked = [];
    const used = {};
    for(let k = 0; k < 5; k++){
      let idx = (hash + k * 7) % BANK.length;
      while(used[idx]) idx = (idx + 1) % BANK.length;
      used[idx] = true;
      picked.push(BANK[idx]);
    }
    return picked;
  }

  function getDisplayProfile(){
    const custom = readJSON("ku_profile_custom_v1", {});
    const domName = (document.getElementById("prof-display-name")?.textContent || "").trim();
    const name = String(custom.name || domName || getAcct()).slice(0, 36).trim() || "Member";
    const avatar = String(custom.avatar || "");
    const safeAvatar = /^(https?:\/\/|data:image\/)/i.test(avatar) ? avatar : "";
    return { displayName: name, avatar: safeAvatar };
  }

  function getUserState(){
    return readJSON(userKey(), {
      totalPoints: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastCompletedDate: "",
      lastAnswers: []
    });
  }

  let selected = {};
  let currentDate = todayStr(0);
  let dailyQs = getDailyQuestions(currentDate);

  function updateStatsUI(){
    const st = getUserState();
    const ptsEl = document.getElementById("ku-qz-stat-pts");
    const strEl = document.getElementById("ku-qz-stat-streak");
    const bstEl = document.getElementById("ku-qz-stat-best");
    const lstEl = document.getElementById("ku-qz-stat-last");
    const dayPill = document.getElementById("ku-qz-today-pill");
    const badge = document.getElementById("ku-qz-status-badge");
    const guestNote = document.getElementById("ku-qz-guest-note");
    const submitBtn = document.getElementById("ku-qz-submit");

    if(dayPill) dayPill.textContent = currentDate;
    if(ptsEl) ptsEl.textContent = String(Number(st.totalPoints) || 0);
    if(strEl) strEl.textContent = String(Number(st.currentStreak) || 0);
    if(bstEl) bstEl.textContent = String(Number(st.longestStreak) || 0);
    if(lstEl) lstEl.textContent = st.lastCompletedDate || "--";

    const doneToday = isLoggedIn() && st.lastCompletedDate === currentDate;
    if(badge) badge.textContent = doneToday ? "Completed Today" : "Ready";
    if(submitBtn){
      submitBtn.disabled = doneToday;
      submitBtn.textContent = doneToday ? "Already Completed Today" : "Submit Daily Quiz";
    }
    if(guestNote) guestNote.classList.toggle("show", !isLoggedIn());
  }

  function renderQuestions(revealCorrect){
    const wrap = document.getElementById("ku-qz-questions");
    if(!wrap) return;
    wrap.textContent = "";
    const st = getUserState();
    const doneToday = isLoggedIn() && st.lastCompletedDate === currentDate;
    const savedAns = doneToday && Array.isArray(st.lastAnswers) ? st.lastAnswers : [];

    dailyQs.forEach(function(item, qi){
      const box = document.createElement("div");
      box.className = "ku-qz-qbox";

      const qt = document.createElement("div");
      qt.className = "ku-qz-qtitle";
      qt.textContent = (qi + 1) + ". " + item.q;
      box.appendChild(qt);

      const opts = document.createElement("div");
      opts.className = "ku-qz-opts";
      item.o.forEach(function(label, oi){
        const row = document.createElement("button");
        row.type = "button";
        row.className = "ku-qz-opt";
        const chosen = doneToday ? savedAns[qi] : selected[qi];
        if(chosen === oi) row.classList.add("selected");
        if(revealCorrect || doneToday){
          row.disabled = true;
          if(oi === item.a) row.classList.add("correct");
          else if(chosen === oi && oi !== item.a) row.classList.add("wrong");
        }
        const txt = document.createElement("span");
        txt.textContent = label;
        row.appendChild(txt);
        row.addEventListener("click", function(){
          if(doneToday) return;
          selected[qi] = oi;
          Array.from(opts.children).forEach(function(el, k){
            el.classList.toggle("selected", k === oi);
          });
        });
        opts.appendChild(row);
      });
      box.appendChild(opts);
      wrap.appendChild(box);
    });
  }

  // Strictly non-sensitive fields exposed on the public Top-10 Leaderboard
  function updateLeaderboard(acct, totalPoints, currentStreak){
    const prof = getDisplayProfile();
    const raw = readJSON(LB_KEY, []);
    const list = Array.isArray(raw) ? raw.filter(function(r){ return r && r.key; }) : [];
    const entry = {
      key: acct,
      displayName: prof.displayName,
      avatar: prof.avatar,
      totalPoints: Math.max(0, Math.floor(Number(totalPoints) || 0)),
      currentStreak: Math.max(0, Math.floor(Number(currentStreak) || 0))
    };
    const idx = list.findIndex(function(r){ return r.key === acct; });
    if(idx >= 0) list[idx] = entry; else list.push(entry);
    list.sort(function(a, b){ return (b.totalPoints - a.totalPoints) || (b.currentStreak - a.currentStreak); });
    writeAndSync(LB_KEY, list.slice(0, 10));
    renderLeaderboard();
  }

  function renderLeaderboard(){
    const ul = document.getElementById("ku-qz-lb-list");
    if(!ul) return;
    ul.textContent = "";
    const raw = readJSON(LB_KEY, []);
    const list = Array.isArray(raw) ? raw.slice(0, 10) : [];
    if(!list.length){
      const empty = document.createElement("li");
      empty.className = "ku-qz-lb-row";
      empty.textContent = "Complete today's quiz to claim Rank #1 on the leaderboard.";
      ul.appendChild(empty);
      return;
    }
    list.sort(function(a, b){ return (Number(b.totalPoints) || 0) - (Number(a.totalPoints) || 0); });
    list.forEach(function(item, i){
      const li = document.createElement("li");
      li.className = "ku-qz-lb-row" + (i === 0 ? " top1" : "");

      const rank = document.createElement("span");
      rank.className = "ku-qz-rank";
      rank.textContent = "#" + (i + 1);

      const av = document.createElement("div");
      av.className = "ku-qz-avatar";
      if(item.avatar && /^(https?:\/\/|data:image\/)/i.test(item.avatar)){
        const img = document.createElement("img");
        img.src = item.avatar;
        img.alt = "Avatar";
        av.appendChild(img);
      } else {
        av.textContent = String(item.displayName || "M").charAt(0).toUpperCase();
      }

      const name = document.createElement("span");
      name.className = "ku-qz-lb-name";
      name.textContent = String(item.displayName || "Member");

      const streak = document.createElement("span");
      streak.className = "ku-qz-lb-streak";
      streak.textContent = (Number(item.currentStreak) || 0) + "d streak";

      const pts = document.createElement("span");
      pts.className = "ku-qz-lb-pts";
      pts.textContent = (Number(item.totalPoints) || 0) + " pts";

      li.appendChild(rank);
      li.appendChild(av);
      li.appendChild(name);
      li.appendChild(streak);
      li.appendChild(pts);
      ul.appendChild(li);
    });
  }

  function handleSubmit(){
    const msg = document.getElementById("ku-qz-msg");
    if(!isLoggedIn()){
      updateStatsUI();
      if(msg){ msg.className = "ku-qz-msg"; msg.textContent = "Please sign in on the main website to submit your daily quiz."; }
      return;
    }
    const st = getUserState();
    if(st.lastCompletedDate === currentDate){
      if(msg){ msg.className = "ku-qz-msg"; msg.textContent = "Duplicate blocked: you already completed today's quiz (" + currentDate + ")."; }
      return;
    }
    const answers = [];
    for(let i = 0; i < dailyQs.length; i++){
      if(typeof selected[i] !== "number"){
        if(msg){ msg.className = "ku-qz-msg"; msg.textContent = "Answer all 5 questions before submitting."; }
        return;
      }
      answers.push(selected[i]);
    }
    let correct = 0;
    dailyQs.forEach(function(item, i){ if(answers[i] === item.a) correct++; });
    const earned = correct * 10 + 20; // +10 per correct + 20 completion bonus
    const yest = todayStr(-1);
    const nextStreak = (st.lastCompletedDate === yest) ? ((Number(st.currentStreak) || 0) + 1) : 1;
    const nextBest = Math.max(Number(st.longestStreak) || 0, nextStreak);
    const nextTotal = (Number(st.totalPoints) || 0) + earned;

    const updated = {
      totalPoints: nextTotal,
      currentStreak: nextStreak,
      longestStreak: nextBest,
      lastCompletedDate: currentDate,
      lastAnswers: answers
    };
    writeAndSync(userKey(), updated);
    updateLeaderboard(getAcct(), nextTotal, nextStreak);
    updateStatsUI();
    renderQuestions(true);
    if(msg){
      msg.className = "ku-qz-msg ok";
      msg.textContent = "Score: " + correct + "/5 correct! Earned +" + earned + " pts (+" + (correct * 10) + " answers +20 bonus). Streak: " + nextStreak + " day(s).";
    }
  }

  document.addEventListener("DOMContentLoaded", function(){
    document.getElementById("ku-qz-submit")?.addEventListener("click", handleSubmit);
    document.getElementById("ku-qz-goto-login")?.addEventListener("click", function(){
      const entryBtn = document.getElementById("btn-signout") || document.getElementById("logout-btn") || document.querySelector("[data-action=signout]");
      if(entryBtn){ entryBtn.click(); } else { window.location.reload(); }
    });
    document.querySelectorAll('[data-go="lab"]').forEach(function(el){
      el.addEventListener("click", function(){
        currentDate = todayStr(0);
        dailyQs = getDailyQuestions(currentDate);
        updateStatsUI();
        renderQuestions(false);
        renderLeaderboard();
      });
    });
    updateStatsUI();
    renderQuestions(false);
    renderLeaderboard();
  });
})();
