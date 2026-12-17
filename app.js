// ============================================================================
// EMBEDDED & AUTOMOTIVE MASTERY HUB — APPLICATION LOGIC
// ============================================================================
const STORAGE_KEY = "lav2000_embedded_hub_v1";

const ALL_TOPICS = [
  ...(window.TOPICS_CPP || []),
  ...(window.TOPICS_LINUX || []),
  ...(window.TOPICS_QNX || []),
  ...(window.TOPICS_AUTOMOTIVE || []),
  ...(window.TOPICS_SYSTEMS || [])
];

const ALL_QA = window.INTERVIEW_QA || [];
const ALL_QUIZ = window.QUIZ_QUESTIONS || [];
const ALL_CHEATSHEETS = window.CHEAT_SHEETS || [];

const PILLARS_META = [
  {
    id: "cpp",
    name: "Modern C++ (11–20)",
    desc: "Memory layout, Vtable, Smart Pointers, Move Semantics, Concurrency, Atomics & Zero-cost Abstractions",
    badgeClass: "bg-zinc-900 text-white",
    barColor: "bg-zinc-900"
  },
  {
    id: "linux",
    name: "Embedded Linux & Kernel",
    desc: "Boot Sequence (<2s), Virtual Memory/DMA, PREEMPT_RT Scheduler, Yocto/BitBake & Device Tree Drivers",
    badgeClass: "bg-emerald-600 text-white",
    barColor: "bg-emerald-500"
  },
  {
    id: "qnx",
    name: "QNX RTOS & Hypervisor",
    desc: "Microkernel (procnto), Thread Scheduling (0–255), Resource Manager, Pulse Multiplexing, qvm, VirtIO & vdev-shmem",
    badgeClass: "bg-violet-600 text-white",
    barColor: "bg-violet-500"
  },
  {
    id: "automotive",
    name: "Automotive Engineering",
    desc: "CAN/CAN-FD & SocketCAN, AUTOSAR Classic vs Adaptive, SOME/IP, UDS/DoIP & ISO 26262 FFI",
    badgeClass: "bg-blue-600 text-white",
    barColor: "bg-blue-500"
  },
  {
    id: "systems",
    name: "System, IPC & Debugging",
    desc: "Zero-Copy SHM, epoll Reactor, Core Dump Forensics, GDB, perf FlameGraph & ASan/TSan",
    badgeClass: "bg-amber-600 text-white",
    barColor: "bg-amber-500"
  }
];

let state = {
  masteredTopics: {},     // { topicId: true }
  masteredQA: {},         // { qaId: true }
  bookmarkedQA: {},       // { qaId: true }
  topicNotes: {},         // { topicId: "text" }
  bestQuizScore: null,    // number (0..10)
  streakDays: 1,
  lastVisitDate: ""
};

// UI Filter States
let currentTab = "overview";
let topicDomainFilter = "all";
let qaDomainFilter = "all";
let qaStatusFilter = "all";
let globalSearchQuery = "";
let activeModalTopicId = null;

// Flashcard & Quiz Runtime State
let fcDeck = [];
let fcIndex = 0;
let fcFlipped = false;

let quizIndex = 0;
let quizScore = 0;
let quizAnswered = false;
let quizFinished = false;

// ============================================================================
// PERSISTENCE & STREAK
// ============================================================================
function getTodayStr() {
  return new Date().toISOString().split("T")[0];
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = { ...state, ...parsed };
    }
  } catch (e) {
    console.error("Failed to load state:", e);
  }

  // Update daily study streak
  const today = getTodayStr();
  if (state.lastVisitDate !== today) {
    if (state.lastVisitDate) {
      const prev = new Date(state.lastVisitDate);
      const cur = new Date(today);
      const diffDays = Math.round((cur - prev) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        state.streakDays = (state.streakDays || 0) + 1;
      } else if (diffDays > 1) {
        state.streakDays = 1;
      }
    } else {
      state.streakDays = 1;
    }
    state.lastVisitDate = today;
    saveState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
}

// ============================================================================
// UTILITY: SAFE INLINE MARKDOWN FORMATTER (`code` & **bold**)
// ============================================================================
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatRichText(str) {
  let s = escapeHtml(str);
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  return s;
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast-msg");
  const txt = document.getElementById("toast-text");
  if (!el || !txt) return;
  txt.textContent = msg;
  el.classList.remove("opacity-0", "pointer-events-none");
  el.classList.add("opacity-100");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove("opacity-100");
    el.classList.add("opacity-0", "pointer-events-none");
  }, 2200);
}

// ============================================================================
// NAVIGATION & GLOBAL SEARCH
// ============================================================================
function switchTab(tabId) {
  currentTab = tabId;
  document.querySelectorAll(".tab-screen").forEach((s) => s.classList.add("hidden"));
  const target = document.getElementById(`screen-${tabId}`);
  if (target) target.classList.remove("hidden");

  // Update Desktop Sidebar Active Styles
  document.querySelectorAll(".desk-nav-item").forEach((btn) => {
    btn.classList.remove("bg-zinc-950", "text-white", "shadow-sm");
    btn.classList.add("text-zinc-600", "hover:bg-zinc-200/60", "hover:text-zinc-950");
  });
  const deskActive = document.getElementById(`desk-nav-${tabId}`);
  if (deskActive) {
    deskActive.classList.add("bg-zinc-950", "text-white", "shadow-sm");
    deskActive.classList.remove("text-zinc-600", "hover:bg-zinc-200/60", "hover:text-zinc-950");
  }

  // Update Mobile Bottom Nav Active Styles
  document.querySelectorAll(".mob-nav-item").forEach((btn) => {
    btn.classList.remove("text-zinc-950");
    btn.classList.add("text-zinc-400");
    const sp = btn.querySelector("span");
    if (sp) {
      sp.classList.remove("font-bold");
      sp.classList.add("font-semibold");
    }
  });
  const mobActive = document.getElementById(`mob-nav-${tabId}`);
  if (mobActive) {
    mobActive.classList.add("text-zinc-950");
    mobActive.classList.remove("text-zinc-400");
    const sp = mobActive.querySelector("span");
    if (sp) {
      sp.classList.add("font-bold");
      sp.classList.remove("font-semibold");
    }
  }

  const scroller = document.getElementById("main-scroll-container");
  if (scroller) scroller.scrollTop = 0;

  if (tabId === "overview") renderOverview();
  if (tabId === "knowledge") renderTopics();
  if (tabId === "interview") renderQA();
  if (tabId === "practice") {
    if (fcDeck.length === 0) initFlashcards();
    else renderFlashcard();
  }
  if (tabId === "cheatsheet") renderCheatSheets();
}

function onGlobalSearch(val) {
  globalSearchQuery = (val || "").trim().toLowerCase();
  const deskInput = document.getElementById("global-search-input");
  const mobInput = document.getElementById("mobile-search-input");
  if (deskInput && deskInput.value !== val) deskInput.value = val;
  if (mobInput && mobInput.value !== val) mobInput.value = val;

  const clearBtn = document.getElementById("clear-search-btn");
  if (clearBtn) clearBtn.classList.toggle("hidden", !globalSearchQuery);

  if (globalSearchQuery && currentTab === "overview") {
    switchTab("interview");
  } else {
    if (currentTab === "knowledge") renderTopics();
    if (currentTab === "interview") renderQA();
    if (currentTab === "cheatsheet") renderCheatSheets();
  }
}

function clearGlobalSearch() {
  onGlobalSearch("");
}

function toggleMobileSearch() {
  const bar = document.getElementById("mobile-search-bar");
  if (!bar) return;
  bar.classList.toggle("hidden");
  if (!bar.classList.contains("hidden")) {
    document.getElementById("mobile-search-input")?.focus();
  }
}

function startQuickReview() {
  switchTab("practice");
  setPracticeMode("flashcard");
  const sel = document.getElementById("fc-domain-select");
  if (sel) sel.value = "unmastered";
  initFlashcards();
  showToast("⚡ Chế độ ôn nhanh các câu chưa thuộc!");
}

// ============================================================================
// METRICS & OVERVIEW DASHBOARD
// ============================================================================
function computeDomainStats(domainId) {
  const topics = ALL_TOPICS.filter((t) => t.domain === domainId);
  const qas = ALL_QA.filter((q) => q.domain === domainId);
  const doneTopics = topics.filter((t) => state.masteredTopics[t.id]).length;
  const doneQAs = qas.filter((q) => state.masteredQA[q.id]).length;
  const total = topics.length + qas.length;
  const done = doneTopics + doneQAs;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return { topicsTotal: topics.length, topicsDone: doneTopics, qaTotal: qas.length, qaDone: doneQAs, total, done, pct };
}

function updateGlobalMetrics() {
  const topicsDone = ALL_TOPICS.filter((t) => state.masteredTopics[t.id]).length;
  const qaDone = ALL_QA.filter((q) => state.masteredQA[q.id]).length;
  const bookmarkedCount = ALL_QA.filter((q) => state.bookmarkedQA[q.id]).length;
  const totalItems = ALL_TOPICS.length + ALL_QA.length;
  const totalDone = topicsDone + qaDone;
  const overallPct = totalItems > 0 ? Math.round((totalDone / totalItems) * 100) : 0;

  // Sidebar & Counts
  const setTxt = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
  setTxt("sidebar-topics-count", ALL_TOPICS.length);
  setTxt("sidebar-qa-count", ALL_QA.length);
  setTxt("sidebar-readiness-pct", `${overallPct}%`);
  setTxt("sidebar-streak-text", `🔥 Chuỗi ôn tập: ${state.streakDays} ngày`);
  setTxt("hero-streak-pill", `🔥 Streak: ${state.streakDays} ngày`);

  const bar = document.getElementById("sidebar-readiness-bar");
  if (bar) bar.style.width = `${overallPct}%`;

  setTxt("metric-topics-done", topicsDone);
  setTxt("metric-topics-total", `/${ALL_TOPICS.length}`);
  setTxt("metric-qa-done", qaDone);
  setTxt("metric-qa-total", `/${ALL_QA.length}`);
  setTxt("metric-bookmarked", bookmarkedCount);
  setTxt("metric-best-quiz", state.bestQuizScore !== null ? `${state.bestQuizScore}/${ALL_QUIZ.length}` : "—");

  // Concentric SVG Rings
  const sCpp = computeDomainStats("cpp");
  const sLin = computeDomainStats("linux");
  const sQnx = computeDomainStats("qnx");
  const sAut = computeDomainStats("automotive");
  const sSys = computeDomainStats("systems");

  setTxt("hero-ring-pct", `${overallPct}%`);
  setTxt("stat-ring-cpp", `${sCpp.pct}%`);
  setTxt("stat-ring-linux", `${sLin.pct}%`);
  setTxt("stat-ring-qnx", `${sQnx.pct}%`);
  setTxt("stat-ring-auto", `${sAut.pct}%`);
  setTxt("stat-ring-sys", `${sSys.pct}%`);

  const setRing = (id, circ, pct) => {
    const el = document.getElementById(id);
    if (el) el.setAttribute("stroke-dashoffset", (circ * (1 - pct / 100)).toFixed(2));
  };
  setRing("ring-cpp", 314.15, sCpp.pct);
  setRing("ring-linux", 238.76, sLin.pct);
  setRing("ring-auto", 163.36, sAut.pct);
}

function renderOverview() {
  updateGlobalMetrics();

  // Render 4 Pillars
  const pillarsEl = document.getElementById("overview-pillars-grid");
  if (pillarsEl) {
    pillarsEl.innerHTML = PILLARS_META.map((p) => {
      const st = computeDomainStats(p.id);
      return `
        <div onclick="openDomainKnowledge('${p.id}')" class="bg-zinc-50 hover:bg-white border border-zinc-100 hover:border-zinc-300 rounded-3xl p-4 lg:p-5 cursor-pointer transition-all group">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full ${p.badgeClass}">${p.name}</span>
            <span class="text-xs font-extrabold text-zinc-900">${st.pct}%</span>
          </div>
          <p class="text-xs text-zinc-500 leading-relaxed mb-3">${p.desc}</p>
          <div class="w-full h-2 bg-zinc-200/80 rounded-full overflow-hidden mb-2.5">
            <div class="h-full ${p.barColor} rounded-full transition-all duration-500" style="width: ${st.pct}%;"></div>
          </div>
          <div class="flex items-center justify-between text-[11px] font-semibold text-zinc-500">
            <span>${st.topicsDone}/${st.topicsTotal} Chuyên đề • ${st.qaDone}/${st.qaTotal} Q&amp;A</span>
            <span class="text-zinc-900 font-bold group-hover:translate-x-0.5 transition-transform">Học ngay ➔</span>
          </div>
        </div>
      `;
    }).join("");
  }

  // Render Recommended / Weak Topics
  const recEl = document.getElementById("overview-recommended-list");
  if (recEl) {
    const unmasteredTopics = ALL_TOPICS.filter((t) => !state.masteredTopics[t.id]).slice(0, 4);
    const items = unmasteredTopics.length > 0 ? unmasteredTopics : ALL_TOPICS.slice(0, 4);
    recEl.innerHTML = items.map((t) => `
      <div onclick="openTopicModal('${t.id}')" class="bg-white border border-zinc-200/70 hover:border-zinc-400 rounded-2xl p-3.5 cursor-pointer transition-all flex items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="flex items-center gap-1.5 mb-1">
            <span class="text-[9.5px] font-extrabold uppercase tracking-wider text-zinc-500">${t.domainLabel}</span>
            <span class="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600">${t.level}</span>
          </div>
          <h4 class="text-xs font-bold text-zinc-900 truncate">${t.title}</h4>
        </div>
        <span class="w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center text-xs font-bold text-zinc-700 shrink-0">➔</span>
      </div>
    `).join("");
  }
}

function openDomainKnowledge(domainId) {
  setTopicDomain(domainId);
  switchTab("knowledge");
}

// ============================================================================
// KNOWLEDGE HUB (VISUAL TOPICS + DEEP-DIVE MODAL)
// ============================================================================
function setTopicDomain(domain) {
  topicDomainFilter = domain;
  document.querySelectorAll(".topic-domain-pill").forEach((btn) => {
    const active = btn.dataset.domain === domain;
    btn.classList.toggle("bg-zinc-950", active);
    btn.classList.toggle("text-white", active);
    btn.classList.toggle("shadow-sm", active);
    btn.classList.toggle("text-zinc-600", !active);
  });
  renderTopics();
}

function renderTopics() {
  const grid = document.getElementById("topics-grid");
  if (!grid) return;

  const filtered = ALL_TOPICS.filter((t) => {
    if (topicDomainFilter !== "all" && t.domain !== topicDomainFilter) return false;
    if (globalSearchQuery) {
      const secText = (t.sections || []).map((s) => `${s.title} ${s.body || ""} ${(s.points || []).join(" ")}`).join(" ");
      const hay = `${t.title} ${t.subtitle} ${t.tldr} ${t.domainLabel} ${t.code || ""} ${t.markdown || ""} ${secText}`.toLowerCase();
      if (!hay.includes(globalSearchQuery)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="col-span-full text-center py-12 text-xs font-semibold text-zinc-400">Không tìm thấy chuyên đề phù hợp với "${escapeHtml(globalSearchQuery)}".</div>`;
    return;
  }

  grid.innerHTML = filtered.map((t) => {
    const isMastered = !!state.masteredTopics[t.id];
    const hasNote = !!(state.topicNotes[t.id] && state.topicNotes[t.id].trim());
    return `
      <article onclick="openTopicModal('${t.id}')" class="bg-zinc-50 hover:bg-white border ${isMastered ? "border-emerald-200 bg-emerald-50/20" : "border-zinc-200/70"} hover:border-zinc-400 rounded-3xl p-5 cursor-pointer transition-all flex flex-col justify-between gap-4 group">
        <div>
          <div class="flex items-center justify-between gap-2 mb-2.5">
            <span class="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-zinc-900 text-white">${t.domainLabel}</span>
            <div class="flex items-center gap-1.5">
              ${hasNote ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">📝 Note</span>` : ""}
              ${isMastered
                ? `<span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">✓ Đã nắm</span>`
                : `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-200/80 text-zinc-600">${t.level}</span>`}
            </div>
          </div>
          <h3 class="text-sm lg:text-[15px] font-extrabold text-zinc-950 tracking-tight leading-snug mb-1.5 group-hover:text-black">${t.title}</h3>
          <p class="text-xs text-zinc-500 leading-relaxed line-clamp-2">${t.subtitle}</p>
        </div>

        <div class="pt-3 border-t border-zinc-200/60 flex items-center justify-between text-[11px]">
          <span class="text-zinc-400 font-semibold">📐 Sơ đồ SVG • ⏱ ${t.readTime}</span>
          <span class="font-bold text-zinc-900 group-hover:translate-x-0.5 transition-transform">Mở chi tiết ➔</span>
        </div>
      </article>
    `;
  }).join("");
}

function openTopicModal(topicId) {
  const topic = ALL_TOPICS.find((t) => t.id === topicId);
  if (!topic) return;
  activeModalTopicId = topicId;

  document.getElementById("modal-topic-domain").textContent = topic.domainLabel;
  document.getElementById("modal-topic-level").textContent = topic.level;
  document.getElementById("modal-topic-time").textContent = `⏱ ${topic.readTime}`;
  document.getElementById("modal-topic-title").textContent = topic.title;
  document.getElementById("modal-topic-tldr").innerHTML = formatRichText(topic.tldr);

  // Diagram (optional)
  const diagWrap = document.getElementById("modal-topic-diagram-wrap");
  const diagEl = document.getElementById("modal-topic-diagram");
  if (topic.diagram && topic.diagram.trim()) {
    diagWrap.classList.remove("hidden");
    diagEl.innerHTML = topic.diagram;
  } else {
    diagWrap.classList.add("hidden");
    diagEl.innerHTML = "";
  }

  // Full Textbook Markdown Rendering (with Mermaid + Callouts + TOC)
  const mdWrap = document.getElementById("modal-topic-markdown-wrap");
  const mdEl = document.getElementById("modal-topic-markdown");
  const secWrap = document.getElementById("modal-topic-sections-wrap");
  const secEl = document.getElementById("modal-topic-sections");
  const tocList = document.getElementById("modal-toc-list");

  if (topic.markdown && topic.markdown.trim() && typeof marked !== "undefined") {
    mdWrap.classList.remove("hidden");
    secWrap.classList.add("hidden");
    secEl.innerHTML = "";

    mdEl.innerHTML = marked.parse(topic.markdown);

    // Style GitHub-style Callouts (> [!NOTE], [!TIP], [!IMPORTANT], [!WARNING], [!CAUTION])
    mdEl.querySelectorAll("blockquote").forEach((bq) => {
      const txt = bq.innerHTML;
      const m = txt.match(/\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i);
      if (m) {
        const kind = m[1].toLowerCase();
        bq.classList.add(`callout-${kind}`);
        const labels = { note: "ℹ️ NOTE", tip: "💡 TIP", important: "📌 IMPORTANT", warning: "⚠️ WARNING", caution: "🚨 CAUTION" };
        bq.innerHTML = txt.replace(/\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(<br\s*\/?>)?/i, `<strong class="block mb-1 text-[11px] uppercase tracking-wider">${labels[kind]}</strong>`);
      }
    });

    // Convert ```mermaid code blocks into live Mermaid containers
    const mermaidBlocks = [];
    mdEl.querySelectorAll("pre > code.language-mermaid").forEach((codeEl) => {
      const pre = codeEl.parentElement;
      const box = document.createElement("div");
      box.className = "mermaid-box";
      const div = document.createElement("div");
      div.className = "mermaid";
      div.textContent = codeEl.textContent;
      box.appendChild(div);
      pre.replaceWith(box);
      mermaidBlocks.push(div);
    });

    if (mermaidBlocks.length > 0 && typeof mermaid !== "undefined") {
      try {
        mermaid.run({ nodes: mermaidBlocks });
      } catch (e) {
        console.warn("Mermaid render warning:", e);
      }
    }

    // Build Sticky Table of Contents from H2 headings
    const h2s = Array.from(mdEl.querySelectorAll("h2"));
    if (tocList) {
      tocList.innerHTML = h2s.map((h, i) => {
        const hid = `lesson-h2-${i}`;
        h.id = hid;
        return `<button onclick="scrollModalTo('${hid}')" class="w-full text-left px-2.5 py-1.5 rounded-xl text-[11.5px] font-semibold text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-950 transition-all truncate">${escapeHtml(h.textContent)}</button>`;
      }).join("");
    }
  } else {
    mdWrap.classList.add("hidden");
    mdEl.innerHTML = "";
    if (secWrap && secEl) {
      if (topic.sections && topic.sections.length > 0) {
        secWrap.classList.remove("hidden");
        secEl.innerHTML = topic.sections.map((sec, idx) => `
          <div id="lesson-sec-${idx}" class="bg-zinc-50 border border-zinc-200/70 rounded-2xl p-4 space-y-2.5">
            <div class="flex items-center gap-2">
              <span class="w-5 h-5 rounded-full bg-zinc-900 text-white text-[10px] font-extrabold flex items-center justify-center shrink-0">${idx + 1}</span>
              <h4 class="text-xs lg:text-sm font-extrabold text-zinc-950 tracking-tight">${escapeHtml(sec.title)}</h4>
            </div>
            ${sec.body ? `<p class="rich-text text-xs lg:text-[13px] text-zinc-700 leading-relaxed">${formatRichText(sec.body)}</p>` : ""}
            ${sec.points && sec.points.length > 0 ? `
              <ul class="rich-text text-xs lg:text-[13px] text-zinc-700 space-y-1.5 pl-4 list-disc leading-relaxed">
                ${sec.points.map((pt) => `<li>${formatRichText(pt)}</li>`).join("")}
              </ul>
            ` : ""}
            ${sec.table ? `
              <div class="overflow-x-auto rounded-xl border border-zinc-200 bg-white mt-2">
                <table class="w-full text-left border-collapse text-[11.5px] lg:text-xs">
                  <thead>
                    <tr class="bg-zinc-100/90 border-b border-zinc-200">
                      ${sec.table.headers.map((h) => `<th class="py-2 px-3 text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 whitespace-nowrap">${escapeHtml(h)}</th>`).join("")}
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-zinc-100">
                    ${sec.table.rows.map((r) => `
                      <tr class="hover:bg-zinc-50/70">
                        ${r.map((c, ci) => `<td class="py-2 px-3 ${ci === 0 ? "font-bold text-zinc-950 whitespace-nowrap" : "text-zinc-700"} rich-text">${formatRichText(c)}</td>`).join("")}
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              </div>
            ` : ""}
          </div>
        `).join("");
        if (tocList) {
          tocList.innerHTML = topic.sections.map((sec, idx) =>
            `<button onclick="scrollModalTo('lesson-sec-${idx}')" class="w-full text-left px-2.5 py-1.5 rounded-xl text-[11.5px] font-semibold text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-950 transition-all truncate">${idx + 1}. ${escapeHtml(sec.title)}</button>`
          ).join("");
        }
      } else {
        secWrap.classList.add("hidden");
        secEl.innerHTML = "";
        if (tocList) tocList.innerHTML = "";
      }
    }
  }

  // Code block (optional)
  const codeWrap = document.getElementById("modal-topic-code-wrap");
  const codeEl = document.getElementById("modal-topic-code");
  if (topic.code && topic.code.trim()) {
    codeWrap.classList.remove("hidden");
    codeEl.textContent = topic.code;
  } else {
    codeWrap.classList.add("hidden");
    codeEl.textContent = "";
  }

  // Pitfalls (optional)
  const pitWrap = document.getElementById("modal-topic-pitfalls-wrap");
  const pitEl = document.getElementById("modal-topic-pitfalls");
  if (topic.pitfalls && topic.pitfalls.length > 0) {
    pitWrap.classList.remove("hidden");
    pitEl.innerHTML = topic.pitfalls.map((p) => `<li>${formatRichText(p)}</li>`).join("");
  } else {
    pitWrap.classList.add("hidden");
    pitEl.innerHTML = "";
  }

  document.getElementById("modal-topic-note").value = state.topicNotes[topicId] || "";

  updateModalMasterButton();
  document.getElementById("topic-modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
  const bodyScroll = document.getElementById("modal-scroll-body");
  if (bodyScroll) bodyScroll.scrollTop = 0;
}

function scrollModalTo(elId) {
  const target = document.getElementById(elId);
  if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeTopicModal() {
  document.getElementById("topic-modal").classList.add("hidden");
  document.body.style.overflow = "";
  activeModalTopicId = null;
}

function updateModalMasterButton() {
  const btn = document.getElementById("modal-topic-master-btn");
  if (!btn || !activeModalTopicId) return;
  const mastered = !!state.masteredTopics[activeModalTopicId];
  if (mastered) {
    btn.className = "px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5";
    btn.innerHTML = "<span>✓ Đã nắm vững (Bấm để bỏ)</span>";
  } else {
    btn.className = "px-5 py-2.5 rounded-full bg-zinc-950 hover:bg-black text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5";
    btn.innerHTML = "<span>✓ Đánh dấu đã nắm vững</span>";
  }
}

function toggleCurrentTopicMastered() {
  if (!activeModalTopicId) return;
  state.masteredTopics[activeModalTopicId] = !state.masteredTopics[activeModalTopicId];
  saveState();
  updateModalMasterButton();
  updateGlobalMetrics();
  if (currentTab === "knowledge") renderTopics();
  if (currentTab === "overview") renderOverview();
  showToast(state.masteredTopics[activeModalTopicId] ? "✓ Đã đánh dấu nắm vững chuyên đề!" : "Đã bỏ đánh dấu chuyên đề");
}

function saveTopicNote(val) {
  if (!activeModalTopicId) return;
  state.topicNotes[activeModalTopicId] = val;
  saveState();
}

function copyModalCode() {
  const code = document.getElementById("modal-topic-code")?.textContent || "";
  if (navigator.clipboard) {
    navigator.clipboard.writeText(code).then(() => showToast("📋 Đã copy code snippet!"));
  }
}

// ============================================================================
// INTERVIEW Q&A BANK
// ============================================================================
function setQaDomain(domain) {
  qaDomainFilter = domain;
  document.querySelectorAll(".qa-domain-chip").forEach((btn) => {
    const active = btn.dataset.qaDomain === domain;
    btn.classList.toggle("bg-zinc-900", active);
    btn.classList.toggle("text-white", active);
    btn.classList.toggle("bg-zinc-100", !active);
    btn.classList.toggle("text-zinc-600", !active);
  });
  renderQA();
}

function filterInterviewStatus(status) {
  qaStatusFilter = status;
  document.querySelectorAll(".qa-status-pill").forEach((btn) => {
    const active = btn.dataset.status === status;
    btn.classList.toggle("bg-zinc-950", active);
    btn.classList.toggle("text-white", active);
    btn.classList.toggle("shadow-sm", active);
    btn.classList.toggle("text-zinc-600", !active);
  });
  renderQA();
}

function renderQA() {
  const list = document.getElementById("qa-list");
  if (!list) return;

  const filtered = ALL_QA.filter((q) => {
    if (qaDomainFilter !== "all" && q.domain !== qaDomainFilter) return false;
    const isMastered = !!state.masteredQA[q.id];
    const isBookmarked = !!state.bookmarkedQA[q.id];
    if (qaStatusFilter === "mastered" && !isMastered) return false;
    if (qaStatusFilter === "unmastered" && isMastered) return false;
    if (qaStatusFilter === "bookmarked" && !isBookmarked) return false;
    if (globalSearchQuery) {
      const hay = `${q.question} ${q.answer.join(" ")} ${q.keywords.join(" ")} ${q.followup} ${q.domainLabel}`.toLowerCase();
      if (!hay.includes(globalSearchQuery)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    list.innerHTML = `<div class="text-center py-12 bg-zinc-50 rounded-3xl border border-zinc-100 text-xs font-semibold text-zinc-400">Không có câu hỏi nào trong bộ lọc này.</div>`;
    return;
  }

  list.innerHTML = filtered.map((q, idx) => {
    const isMastered = !!state.masteredQA[q.id];
    const isBookmarked = !!state.bookmarkedQA[q.id];
    return `
      <div class="bg-zinc-50 border ${isMastered ? "border-emerald-200/90" : "border-zinc-200/70"} rounded-3xl overflow-hidden transition-all">
        <button onclick="toggleQaAccordion('${q.id}')" class="w-full text-left p-4 lg:p-5 flex items-start justify-between gap-3 hover:bg-white/70 transition-all">
          <div class="space-y-1.5 min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-[9.5px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-zinc-900 text-white">${q.domainLabel}</span>
              <span class="text-[9.5px] font-bold px-2 py-0.5 rounded-full ${q.level === "Expert" ? "bg-rose-50 text-rose-700" : "bg-zinc-200/80 text-zinc-700"}">${q.level}</span>
              ${isMastered ? `<span class="text-[9.5px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">✓ Đã thuộc</span>` : ""}
              ${isBookmarked ? `<span class="text-[9.5px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">⭐ Cần ôn</span>` : ""}
            </div>
            <h3 class="rich-text text-xs lg:text-sm font-extrabold text-zinc-950 leading-snug">${idx + 1}. ${formatRichText(q.question)}</h3>
          </div>
          <svg id="qa-chev-${q.id}" class="w-4 h-4 text-zinc-400 shrink-0 mt-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M19 9l-7 7-7-7"/>
          </svg>
        </button>

        <div id="qa-body-${q.id}" class="hidden px-4 lg:px-5 pb-4 lg:pb-5 pt-1 border-t border-zinc-200/60 bg-white space-y-3.5">
          <ul class="rich-text text-xs lg:text-[13px] text-zinc-700 space-y-2 pl-4 list-disc leading-relaxed pt-2">
            ${q.answer.map((a) => `<li>${formatRichText(a)}</li>`).join("")}
          </ul>

          <div class="flex flex-wrap gap-1.5">
            ${q.keywords.map((kw) => `<span class="text-[10px] font-bold px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-800 border border-zinc-200/70"># ${escapeHtml(kw)}</span>`).join("")}
          </div>

          <div class="bg-amber-50/80 border border-amber-200/70 rounded-2xl p-3 text-xs text-amber-950 rich-text leading-relaxed">
            <span class="font-extrabold text-amber-800">🎯 Câu hỏi xoáy (Follow-up): </span>${formatRichText(q.followup)}
          </div>

          <div class="flex items-center justify-end gap-2 pt-1">
            <button onclick="toggleQaBookmark('${q.id}')" class="px-3 py-1.5 rounded-full text-[11px] font-bold transition-all ${isBookmarked ? "bg-amber-100 text-amber-900 border border-amber-300" : "bg-zinc-100 hover:bg-zinc-200 text-zinc-700"}">
              ${isBookmarked ? "⭐ Đã đánh dấu" : "☆ Đánh dấu ôn lại"}
            </button>
            <button onclick="toggleQaMastered('${q.id}')" class="px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all ${isMastered ? "bg-emerald-600 text-white" : "bg-zinc-950 hover:bg-black text-white"}">
              ${isMastered ? "✓ Đã thuộc" : "Đánh dấu đã thuộc ✓"}
            </button>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function toggleQaAccordion(id) {
  const body = document.getElementById(`qa-body-${id}`);
  const chev = document.getElementById(`qa-chev-${id}`);
  if (!body) return;
  body.classList.toggle("hidden");
  if (chev) chev.classList.toggle("rotate-180");
}

function toggleQaMastered(id) {
  state.masteredQA[id] = !state.masteredQA[id];
  if (state.masteredQA[id]) state.bookmarkedQA[id] = false;
  saveState();
  updateGlobalMetrics();
  renderQA();
  showToast(state.masteredQA[id] ? "✓ Đã đánh dấu thuộc câu này!" : "Đã chuyển về chưa thuộc");
}

function toggleQaBookmark(id) {
  state.bookmarkedQA[id] = !state.bookmarkedQA[id];
  saveState();
  updateGlobalMetrics();
  renderQA();
  showToast(state.bookmarkedQA[id] ? "⭐ Đã thêm vào danh sách ôn lại" : "Đã bỏ đánh dấu");
}

// ============================================================================
// PRACTICE: FLASHCARDS & QUIZ
// ============================================================================
function setPracticeMode(mode) {
  const fcView = document.getElementById("practice-flashcard-view");
  const qzView = document.getElementById("practice-quiz-view");
  const btnFc = document.getElementById("btn-mode-flashcard");
  const btnQz = document.getElementById("btn-mode-quiz");

  if (mode === "flashcard") {
    fcView.classList.remove("hidden");
    qzView.classList.add("hidden");
    btnFc.className = "px-5 py-1.5 text-xs font-bold rounded-full bg-zinc-950 text-white shadow-sm transition-all";
    btnQz.className = "px-5 py-1.5 text-xs font-bold rounded-full text-zinc-600 hover:text-black transition-all";
    initFlashcards();
  } else {
    fcView.classList.add("hidden");
    qzView.classList.remove("hidden");
    btnQz.className = "px-5 py-1.5 text-xs font-bold rounded-full bg-zinc-950 text-white shadow-sm transition-all";
    btnFc.className = "px-5 py-1.5 text-xs font-bold rounded-full text-zinc-600 hover:text-black transition-all";
    startQuiz();
  }
}

function initFlashcards() {
  const domain = document.getElementById("fc-domain-select")?.value || "all";
  if (domain === "all") {
    fcDeck = [...ALL_QA];
  } else if (domain === "unmastered") {
    fcDeck = ALL_QA.filter((q) => !state.masteredQA[q.id]);
    if (fcDeck.length === 0) fcDeck = [...ALL_QA];
  } else {
    fcDeck = ALL_QA.filter((q) => q.domain === domain);
  }
  fcIndex = 0;
  fcFlipped = false;
  renderFlashcard();
}

function shuffleFlashcards() {
  for (let i = fcDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [fcDeck[i], fcDeck[j]] = [fcDeck[j], fcDeck[i]];
  }
  fcIndex = 0;
  fcFlipped = false;
  renderFlashcard();
  showToast("🔀 Đã xáo trộn bộ thẻ!");
}

function renderFlashcard() {
  if (fcDeck.length === 0) return;
  const card = fcDeck[fcIndex];
  document.getElementById("fc-counter").textContent = `Thẻ ${fcIndex + 1} / ${fcDeck.length}`;
  document.getElementById("fc-domain-badge").textContent = `${card.domainLabel} • ${card.level}`;
  document.getElementById("fc-question-text").innerHTML = formatRichText(card.question);

  document.getElementById("fc-answer-bullets").innerHTML = card.answer
    .map((a) => `<p>• ${formatRichText(a)}</p>`)
    .join("");
  document.getElementById("fc-keywords").innerHTML = card.keywords
    .map((k) => `<span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-zinc-200/80 text-zinc-800"># ${escapeHtml(k)}</span>`)
    .join("");
  document.getElementById("fc-followup").innerHTML = `<strong>🎯 Follow-up:</strong> ${formatRichText(card.followup)}`;

  const front = document.getElementById("fc-front-content");
  const back = document.getElementById("fc-back-content");
  const indicator = document.getElementById("fc-side-indicator");
  if (fcFlipped) {
    front.classList.add("hidden");
    back.classList.remove("hidden");
    indicator.textContent = "ĐÁP ÁN CHUẨN SENIOR";
  } else {
    front.classList.remove("hidden");
    back.classList.add("hidden");
    indicator.textContent = "CÂU HỎI • BẤM HOẶC SPACE ĐỂ LẬT";
  }

  const stEl = document.getElementById("fc-status-text");
  if (state.masteredQA[card.id]) {
    stEl.textContent = "✓ Đã thuộc";
    stEl.className = "font-bold text-emerald-600";
  } else if (state.bookmarkedQA[card.id]) {
    stEl.textContent = "⭐ Cần ôn lại";
    stEl.className = "font-bold text-amber-600";
  } else {
    stEl.textContent = "Chưa đánh dấu";
    stEl.className = "font-semibold text-zinc-400";
  }
}

function flipFlashcard() {
  fcFlipped = !fcFlipped;
  renderFlashcard();
}

function prevFlashcard() {
  if (fcDeck.length === 0) return;
  fcIndex = (fcIndex - 1 + fcDeck.length) % fcDeck.length;
  fcFlipped = false;
  renderFlashcard();
}

function markFlashcard(isKnown) {
  if (fcDeck.length === 0) return;
  const card = fcDeck[fcIndex];
  if (isKnown) {
    state.masteredQA[card.id] = true;
    state.bookmarkedQA[card.id] = false;
  } else {
    state.bookmarkedQA[card.id] = true;
    state.masteredQA[card.id] = false;
  }
  saveState();
  updateGlobalMetrics();
  fcIndex = (fcIndex + 1) % fcDeck.length;
  fcFlipped = false;
  renderFlashcard();
}

// --- QUIZ ENGINE ---
function startQuiz() {
  quizIndex = 0;
  quizScore = 0;
  quizAnswered = false;
  quizFinished = false;
  renderQuiz();
}

function renderQuiz() {
  const box = document.getElementById("quiz-container");
  if (!box) return;

  if (quizFinished) {
    const pct = Math.round((quizScore / ALL_QUIZ.length) * 100);
    if (state.bestQuizScore === null || quizScore > state.bestQuizScore) {
      state.bestQuizScore = quizScore;
      saveState();
      updateGlobalMetrics();
    }
    box.innerHTML = `
      <div class="text-center py-6 space-y-4">
        <div class="w-16 h-16 rounded-full bg-zinc-950 text-white text-2xl font-black flex items-center justify-center mx-auto shadow-lg">${pct}%</div>
        <div>
          <h3 class="text-xl font-extrabold text-zinc-950">Hoàn thành bài kiểm tra thực chiến!</h3>
          <p class="text-xs text-zinc-500 mt-1">Bạn trả lời đúng <strong class="text-zinc-900">${quizScore} / ${ALL_QUIZ.length}</strong> câu hỏi tình huống Senior C++ / Embedded Linux / Automotive.</p>
        </div>
        <button onclick="startQuiz()" class="px-6 py-3 rounded-full bg-zinc-950 hover:bg-black text-white text-xs font-bold shadow-md transition-all">
          🔄 Làm lại bài test
        </button>
      </div>
    `;
    return;
  }

  const q = ALL_QUIZ[quizIndex];
  box.innerHTML = `
    <div class="flex items-center justify-between text-xs">
      <span class="font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-zinc-900 text-white">Câu ${quizIndex + 1} / ${ALL_QUIZ.length}</span>
      <span class="font-bold text-emerald-700">Điểm hiện tại: ${quizScore}</span>
    </div>
    <h3 class="rich-text text-sm lg:text-base font-extrabold text-zinc-950 leading-snug">${formatRichText(q.question)}</h3>
    <div id="quiz-options" class="space-y-2.5">
      ${q.options.map((opt, idx) => `
        <button onclick="selectQuizOption(${idx})" id="qopt-${idx}" class="w-full text-left p-3.5 rounded-2xl bg-white border border-zinc-200 hover:border-zinc-900 text-xs lg:text-[13px] font-semibold text-zinc-800 transition-all flex items-start gap-2.5">
          <span class="w-5 h-5 rounded-full bg-zinc-100 text-zinc-700 text-[10px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">${String.fromCharCode(65 + idx)}</span>
          <span class="rich-text">${formatRichText(opt)}</span>
        </button>
      `).join("")}
    </div>
    <div id="quiz-explanation" class="hidden rounded-2xl p-4 text-xs leading-relaxed"></div>
    <div class="flex justify-end">
      <button id="quiz-next-btn" onclick="nextQuizQuestion()" class="hidden px-5 py-2.5 rounded-full bg-zinc-950 hover:bg-black text-white text-xs font-bold shadow-md transition-all">
        ${quizIndex === ALL_QUIZ.length - 1 ? "Xem kết quả ➔" : "Câu tiếp theo ➔"}
      </button>
    </div>
  `;
}

function selectQuizOption(idx) {
  if (quizAnswered) return;
  quizAnswered = true;
  const q = ALL_QUIZ[quizIndex];
  const isCorrect = idx === q.correct;
  if (isCorrect) quizScore++;

  q.options.forEach((_, i) => {
    const btn = document.getElementById(`qopt-${i}`);
    if (!btn) return;
    btn.disabled = true;
    if (i === q.correct) {
      btn.classList.add("border-emerald-500", "bg-emerald-50", "text-emerald-950");
    } else if (i === idx && !isCorrect) {
      btn.classList.add("border-rose-400", "bg-rose-50", "text-rose-950");
    } else {
      btn.classList.add("opacity-60");
    }
  });

  const exp = document.getElementById("quiz-explanation");
  exp.className = `rich-text rounded-2xl p-4 text-xs leading-relaxed border ${isCorrect ? "bg-emerald-50 border-emerald-200 text-emerald-950" : "bg-amber-50 border-amber-200 text-amber-950"}`;
  exp.innerHTML = `<strong>${isCorrect ? "✓ Chính xác!" : "✕ Chưa chính xác."}</strong> ${formatRichText(q.explanation)}`;
  exp.classList.remove("hidden");

  document.getElementById("quiz-next-btn")?.classList.remove("hidden");
}

function nextQuizQuestion() {
  if (quizIndex < ALL_QUIZ.length - 1) {
    quizIndex++;
    quizAnswered = false;
  } else {
    quizFinished = true;
  }
  renderQuiz();
}

// ============================================================================
// CHEAT SHEETS
// ============================================================================
function renderCheatSheets() {
  const container = document.getElementById("cheatsheets-container");
  if (!container) return;

  const filtered = ALL_CHEATSHEETS.filter((cs) => {
    if (!globalSearchQuery) return true;
    const hay = `${cs.title} ${cs.badge} ${cs.rows.flat().join(" ")}`.toLowerCase();
    return hay.includes(globalSearchQuery);
  });

  container.innerHTML = filtered.map((cs) => `
    <div class="bg-zinc-50 border border-zinc-200/70 rounded-3xl p-4 lg:p-5 space-y-3">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-sm lg:text-base font-extrabold text-zinc-950 tracking-tight">${cs.title}</h3>
        <span class="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-zinc-900 text-white shrink-0">${cs.badge}</span>
      </div>
      <div class="overflow-x-auto rounded-2xl border border-zinc-200/80 bg-white">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="bg-zinc-100/80 border-b border-zinc-200/80">
              ${cs.headers.map((h) => `<th class="py-2.5 px-3.5 text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 whitespace-nowrap">${h}</th>`).join("")}
            </tr>
          </thead>
          <tbody class="divide-y divide-zinc-100">
            ${cs.rows.map((row) => `
              <tr class="hover:bg-zinc-50/80">
                ${row.map((cell, ci) => `<td class="py-2.5 px-3.5 ${ci === 0 ? "font-bold text-zinc-950 whitespace-nowrap" : "text-zinc-700"} rich-text">${formatRichText(cell)}</td>`).join("")}
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `).join("");
}

// ============================================================================
// SETTINGS: EXPORT / IMPORT / RESET
// ============================================================================
function openSettingsModal() {
  document.getElementById("settings-modal")?.classList.remove("hidden");
}
function closeSettingsModal() {
  document.getElementById("settings-modal")?.classList.add("hidden");
}

function exportProgress() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `embedded_mastery_backup_${getTodayStr()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("📤 Đã tải xuống file backup tiến độ!");
}

function importProgress(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      state = { ...state, ...parsed };
      saveState();
      updateGlobalMetrics();
      switchTab(currentTab);
      closeSettingsModal();
      showToast("📥 Đã khôi phục tiến độ thành công!");
    } catch (err) {
      showToast("❌ File JSON không hợp lệ!");
    }
  };
  reader.readAsText(file);
}

function resetAllProgress() {
  if (!confirm("Bạn có chắc muốn đặt lại toàn bộ tiến độ học tập về 0%?")) return;
  state = {
    masteredTopics: {},
    masteredQA: {},
    bookmarkedQA: {},
    topicNotes: {},
    bestQuizScore: null,
    streakDays: 1,
    lastVisitDate: getTodayStr()
  };
  saveState();
  updateGlobalMetrics();
  switchTab(currentTab);
  closeSettingsModal();
  showToast("Đã đặt lại toàn bộ tiến độ!");
}

// ============================================================================
// KEYBOARD SHORTCUTS (Desktop Power-User Experience)
// ============================================================================
document.addEventListener("keydown", (e) => {
  const tag = (e.target.tagName || "").toLowerCase();
  const isTyping = tag === "input" || tag === "textarea" || tag === "select";

  if (e.key === "Escape") {
    closeTopicModal();
    closeSettingsModal();
    return;
  }

  if (e.key === "/" && !isTyping) {
    e.preventDefault();
    document.getElementById("global-search-input")?.focus();
    return;
  }

  if (currentTab === "practice" && !isTyping && !document.getElementById("practice-flashcard-view")?.classList.contains("hidden")) {
    if (e.code === "Space") {
      e.preventDefault();
      flipFlashcard();
    } else if (e.key === "ArrowLeft") {
      prevFlashcard();
    } else if (e.key === "ArrowRight") {
      markFlashcard(true);
    }
  }
});

// ============================================================================
// BOOTSTRAP
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
  if (typeof mermaid !== "undefined") {
    mermaid.initialize({
      startOnLoad: false,
      theme: "neutral",
      securityLevel: "loose",
      fontFamily: "Plus Jakarta Sans, sans-serif"
    });
  }
  loadState();
  updateGlobalMetrics();
  switchTab("overview");
});
