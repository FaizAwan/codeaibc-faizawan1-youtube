/* StreamHub app logic — filtering, search, watch overlay, comments, localStorage saves. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const store = {
    get(k, fb) { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch { return fb; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  const likes = store.get("sh_likes", []);       // liked video ids
  const saved = store.get("sh_saved", []);       // watch-later ids
  const subs  = store.get("sh_subs", []);        // subscribed channels
  const comments = store.get("sh_comments", {}); // id -> [{user,text,age}]

  const CATS = ["All", "Coding", "Music", "Travel", "Fitness", "Sports", "Design"];
  let state = { filter: "all", cat: "All", query: "" };
  let currentVideo = null;

  /* ---------- Rendering: chips, categories, grid ---------- */
  function renderChips() {
    const wrap = $("#chips");
    wrap.innerHTML = "";
    CATS.forEach((c) => {
      const b = document.createElement("button");
      b.className = "chip" + (state.cat === c ? " is-active" : "");
      b.textContent = c;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(state.cat === c));
      b.addEventListener("click", () => { state.cat = c; renderChips(); renderGrid(); });
      wrap.appendChild(b);
    });
  }

  function renderCats() {
    const list = $("#catList");
    list.innerHTML = "";
    CATS.slice(1).forEach((c) => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.className = "side-link";
      b.textContent = c;
      b.addEventListener("click", () => {
        state.cat = c; state.filter = "all";
        setActiveSide(null); renderChips(); renderGrid(); closeSidebar();
        $("#feedTitle").textContent = c + " videos";
      });
      li.appendChild(b);
      list.appendChild(li);
    });
  }

  function visibleVideos() {
    let list = [...VIDEOS];
    if (state.filter === "trending") list.sort((a, b) => parseViews(b.views) - parseViews(a.views));
    if (state.filter === "watchlater") list = list.filter((v) => saved.includes(v.id));
    if (state.filter === "liked") list = list.filter((v) => likes.includes(v.id));
    if (state.cat !== "All") list = list.filter((v) => v.cat === state.cat);
    if (state.query) {
      const q = state.query.toLowerCase();
      list = list.filter((v) => (v.title + " " + v.channel + " " + v.cat).toLowerCase().includes(q));
    }
    return list;
  }
  function parseViews(s) { const n = parseFloat(s); return s.includes("M") ? n * 1e6 : n * 1e3; }

  function renderGrid() {
    const grid = $("#grid"), empty = $("#emptyMsg");
    const list = visibleVideos();
    grid.innerHTML = "";
    empty.hidden = list.length > 0;
    list.forEach((v) => grid.appendChild(card(v)));
  }

  function card(v) {
    const el = document.createElement("button");
    el.className = "card";
    el.setAttribute("aria-label", "Play video: " + v.title);
    el.innerHTML =
      '<div class="card__thumb"><img loading="lazy" alt="' + v.thumbAlt + '" src="' + v.thumb + '">' +
      '<span class="card__dur">' + v.dur + '</span></div>' +
      '<div class="card__body"><span class="avatar" aria-hidden="true">' + v.channel[0] + '</span>' +
      '<div class="card__meta"><h3></h3><p>' + v.channel + '</p><p>' + v.views + ' · ' + v.age + '</p></div></div>';
    el.querySelector("h3").textContent = v.title; // textContent = safe against XSS
    el.addEventListener("click", () => openWatch(v.id));
    return el;
  }

  /* ---------- Watch overlay ---------- */
  function openWatch(id) {
    const v = VIDEOS.find((x) => x.id === id);
    if (!v) return;
    currentVideo = v;
    $("#wTitle").textContent = v.title;
    $("#wChannel").textContent = v.channel;
    $("#wSubs").textContent = v.subs;
    $("#wDesc").textContent = v.desc;
    $("#wAvatar").textContent = v.channel[0];
    $("#wLikeCount").textContent = fmt(v.likes + (likes.includes(v.id) ? 1 : 0));
    $("#wLike").setAttribute("aria-pressed", String(likes.includes(v.id)));
    $("#wSave").setAttribute("aria-pressed", String(saved.includes(v.id)));
    $("#wSubBtn").textContent = subs.includes(v.channel) ? "Subscribed ✓" : "Subscribe";
    $("#wSubBtn").setAttribute("aria-pressed", String(subs.includes(v.channel)));
    // Demo player: gradient thumbnail with a play affordance (no real video files)
    $("#wPlayer").innerHTML =
      '<img src="' + v.thumb + '" alt="' + v.thumbAlt + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' +
      '<button class="play-big" aria-label="Play demo video (preview only)">' +
      '<svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor"><path d="M8 5l12 7-12 7z"/></svg></button>';
    $("#wPlayer").style.position = "relative";
    renderComments(v.id);
    renderUpNext(v);
    $("#watch").hidden = false;
    document.body.style.overflow = "hidden";
    $("#watchClose").focus();
  }

  function closeWatch() {
    $("#watch").hidden = true;
    document.body.style.overflow = "";
    currentVideo = null;
  }

  function renderUpNext(v) {
    const box = $("#upNext");
    box.innerHTML = "";
    VIDEOS.filter((x) => x.id !== v.id).slice(0, 6).forEach((n) => {
      const b = document.createElement("button");
      b.className = "upnext-item";
      b.innerHTML = '<img loading="lazy" alt="' + n.thumbAlt + '" src="' + n.thumb + '">' +
        '<div><h3></h3><p>' + n.channel + '</p><p>' + n.views + ' · ' + n.dur + '</p></div>';
      b.querySelector("h3").textContent = n.title;
      b.addEventListener("click", () => openWatch(n.id));
      box.appendChild(b);
    });
  }

  /* ---------- Comments ---------- */
  function renderComments(id) {
    const list = $("#cList");
    const all = [...(comments[id] || []), ...(SEED_COMMENTS[id] || [])];
    $("#cCount").textContent = "(" + all.length + ")";
    list.innerHTML = "";
    if (!all.length) {
      const li = document.createElement("li");
      li.className = "muted";
      li.textContent = "No comments yet — be the first!";
      list.appendChild(li);
      return;
    }
    all.forEach((c) => {
      const li = document.createElement("li");
      li.className = "comment";
      const av = document.createElement("span");
      av.className = "avatar";
      av.textContent = c.user[0].toUpperCase();
      const body = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = c.user; // textContent prevents XSS
      const time = document.createElement("time");
      time.textContent = " · " + c.age;
      const p = document.createElement("p");
      p.textContent = c.text;
      const head = document.createElement("div");
      head.append(name, time);
      body.append(head, p);
      li.append(av, body);
      list.appendChild(li);
    });
  }

  $("#cForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#cInput");
    const text = input.value.trim();
    if (!text || !currentVideo) return;
    const id = currentVideo.id;
    comments[id] = comments[id] || [];
    comments[id].unshift({ user: "You", text: text, age: "just now" });
    store.set("sh_comments", comments);
    input.value = "";
    renderComments(id);
    toast("Comment posted");
  });

  /* ---------- Actions ---------- */
  $("#wLike").addEventListener("click", () => {
    if (!currentVideo) return;
    toggle(likes, currentVideo.id, "sh_likes");
    $("#wLike").setAttribute("aria-pressed", String(likes.includes(currentVideo.id)));
    $("#wLikeCount").textContent = fmt(currentVideo.likes + (likes.includes(currentVideo.id) ? 1 : 0));
    toast(likes.includes(currentVideo.id) ? "Added to liked videos" : "Removed from liked videos");
  });
  $("#wSave").addEventListener("click", () => {
    if (!currentVideo) return;
    toggle(saved, currentVideo.id, "sh_saved");
    $("#wSave").setAttribute("aria-pressed", String(saved.includes(currentVideo.id)));
    toast(saved.includes(currentVideo.id) ? "Saved to Watch later" : "Removed from Watch later");
  });
  $("#wSubBtn").addEventListener("click", () => {
    if (!currentVideo) return;
    toggle(subs, currentVideo.channel, "sh_subs");
    const on = subs.includes(currentVideo.channel);
    $("#wSubBtn").textContent = on ? "Subscribed ✓" : "Subscribe";
    $("#wSubBtn").setAttribute("aria-pressed", String(on));
    toast(on ? "Subscribed to " + currentVideo.channel : "Unsubscribed");
  });
  function toggle(arr, val, key) {
    const i = arr.indexOf(val);
    if (i > -1) arr.splice(i, 1); else arr.push(val);
    store.set(key, arr);
  }
  function fmt(n) {
    return n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(0) + "K" : String(n);
  }

  /* ---------- Sidebar / search / theme ---------- */
  function setActiveSide(btn) {
    document.querySelectorAll(".side-link[data-filter]").forEach((b) => b.classList.remove("is-active"));
    if (btn) btn.classList.add("is-active");
  }
  document.querySelectorAll(".side-link[data-filter]").forEach((b) => {
    b.addEventListener("click", () => {
      state.filter = b.dataset.filter;
      state.cat = "All";
      renderChips(); renderGrid(); setActiveSide(b); closeSidebar();
      $("#feedTitle").textContent = { all: "Recommended", trending: "Trending now",
        watchlater: "Watch later", liked: "Liked videos" }[state.filter];
    });
  });
  function openSidebar() {
    $("#sidebar").classList.add("is-open");
    $("#scrim").hidden = false;
    $("#menuBtn").setAttribute("aria-expanded", "true");
  }
  function closeSidebar() {
    $("#sidebar").classList.remove("is-open");
    $("#scrim").hidden = true;
    $("#menuBtn").setAttribute("aria-expanded", "false");
  }
  $("#menuBtn").addEventListener("click", () =>
    $("#sidebar").classList.contains("is-open") ? closeSidebar() : openSidebar());
  $("#scrim").addEventListener("click", closeSidebar);

  $("#searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.query = $("#searchInput").value.trim();
    state.filter = "all"; setActiveSide(null);
    $("#feedTitle").textContent = state.query ? 'Results for "' + state.query + '"' : "Recommended";
    renderGrid(); closeSidebar();
  });

  $("#themeBtn").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "" : "light";
    document.documentElement.dataset.theme = next;
    store.set("sh_theme", next);
  });

  $("#watchClose").addEventListener("click", closeWatch);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#watch").hidden) closeWatch(); });
  $("#brandLink").addEventListener("click", (e) => {
    e.preventDefault();
    state = { filter: "all", cat: "All", query: "" };
    $("#searchInput").value = "";
    setActiveSide(document.querySelector('.side-link[data-filter="all"]'));
    renderChips(); renderGrid();
    $("#feedTitle").textContent = "Recommended";
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2200);
  }

  /* ---------- Init ---------- */
  document.documentElement.dataset.theme = store.get("sh_theme", "");
  renderChips();
  renderCats();
  renderGrid();
})();