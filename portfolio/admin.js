/* ARXIKO Admin: saves designs to the GitHub repo, so the live site updates. */
(() => {
  const ROOT = new URL("../", document.currentScript.src);
  const HASH = "cd35f3713727d08ad93ae3560dab473ed7bbe1075298288f218b2d9bcb3c857e"; // SHA-256 of the password
  const CATS = { business: "Business Website", wedding: "Wedding Invitation", birthday: "Birthday Invitation", housewarming: "Housewarming Invitation", qr: "QR Digital Menu", cards: "Visiting Card" };
  const store = { get: () => { try { return JSON.parse(localStorage.arxGh || "{}"); } catch { return {}; } }, set: v => { try { localStorage.arxGh = JSON.stringify(v); } catch {} } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const css = document.createElement("style");
  css.textContent = `.arx-link{display:block;margin:0 auto;background:none;border:0;color:#8d84a8;font:12px Sora,sans-serif;cursor:pointer;padding:8px 16px}
  #arx{position:fixed;top:0;right:0;bottom:0;width:min(380px,100%);z-index:9999;background:#0e091c;color:#f3f0fa;border-left:1px solid #9b4dff;overflow:auto;padding:20px;font:14px Sora,sans-serif;box-sizing:border-box}
  #arx *{box-sizing:border-box}#arx label{display:block;margin:10px 0}#arx input,#arx select,#arx textarea{width:100%;margin-top:4px;padding:10px;border-radius:8px;border:1px solid #3a2c5c;background:#05030a;color:inherit;font:inherit}
  #arx button{padding:10px 16px;border-radius:99px;border:0;background:#8b3dff;color:#fff;font:inherit;cursor:pointer}#arx .row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:8px 0}`;
  document.head.append(css);

  let panel;
  const $ = s => panel.querySelector(s);
  const say = t => { $("#msg").textContent = t; };
  function open(html) {
    if (!panel) { panel = document.createElement("aside"); panel.id = "arx"; panel.setAttribute("data-lenis-prevent", ""); document.body.append(panel); }
    panel.innerHTML = `<div class="row"><b>ARXIKO Admin</b><button id="x">Close</button></div>${html}<p id="msg" role="status"></p>`;
    $("#x").onclick = () => { panel.remove(); panel = null; };
  }

  function login() {
    open(`<label>Password<input id="pw" type="password" inputmode="numeric"></label><button id="go">Open</button>`);
    const go = async () => {
      const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode($("#pw").value));
      if ([...new Uint8Array(h)].map(b => b.toString(16).padStart(2, "0")).join("") !== HASH) return say("Wrong password.");
      store.get().token ? main() : setup();
    };
    $("#go").onclick = go; $("#pw").onkeydown = e => { if (e.key === "Enter") go(); }; $("#pw").focus();
  }

  function setup() {
    const c = store.get();
    open(`<p>One-time setup for this device.</p>
      <label>GitHub repository (owner/name)<input id="repo" value="${esc(c.repo || "")}"></label>
      <label>Branch<input id="br" value="${esc(c.branch || "main")}"></label>
      <label>GitHub token<input id="tk" type="password"></label><button id="save">Save</button>`);
    $("#save").onclick = () => { store.set({ repo: $("#repo").value.trim(), branch: $("#br").value.trim(), token: $("#tk").value.trim() }); main(); };
  }

  async function gh(path, body, method) {
    const c = store.get();
    const url = `https://api.github.com/repos/${c.repo}/contents/${path}` + (body ? "" : `?ref=${c.branch}`);
    const r = await fetch(url, { cache: "no-store", method: method || (body ? "PUT" : "GET"), headers: { Authorization: "Bearer " + c.token, Accept: "application/vnd.github+json" }, body: body && JSON.stringify({ ...body, branch: c.branch }) });
    if (!r.ok) throw new Error(`GitHub error ${r.status}. Check the repository name and token.`);
    return r.json();
  }
  const b64 = s => btoa(Array.from(new TextEncoder().encode(s), b => String.fromCharCode(b)).join(""));
  async function load() {
    const f = await gh("portfolio/data.json");
    const text = new TextDecoder().decode(Uint8Array.from(atob(f.content.replace(/\n/g, "")), c => c.charCodeAt(0)));
    return { sha: f.sha, data: JSON.parse(text) };
  }
  async function change(message, fn) {
    const { sha, data } = await load(); fn(data);
    await gh("portfolio/data.json", { message, sha, content: b64(JSON.stringify(data, null, 1)) });
  }
  /* shrink the photo so uploads are quick */
  async function shrink(file) {
    const img = await createImageBitmap(file), k = Math.min(1, 1200 / Math.max(img.width, img.height));
    const c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k;
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", .85).split(",")[1];
  }

  async function main() {
    open(`<label>Category<select id="cat">${Object.entries(CATS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
      <label>Photo<input id="file" type="file" accept="image/*"></label><label>Name<input id="title"></label>
      <label>Description (optional)<textarea id="desc" rows="2"></textarea></label><label>Website link (optional)<input id="demo" type="url" placeholder="https://"></label>
      <button id="add">Publish</button> <button id="cfg">Settings</button><h4>Your designs</h4><div id="list">Loading…</div>`);
    $("#cfg").onclick = setup;
    const list = async () => {
      const { data } = await load(); if (!panel || !$("#list")) return;
      $("#list").innerHTML = data.items.map(i => `<div class="row"><span>${esc(i.title)}<br><small>${CATS[i.cat] || ""}</small></span><button data-id="${esc(i.id)}">Delete</button></div>`).join("") || "No designs yet. Add your first one above.";
    };
    $("#list").onclick = async e => {
      const b = e.target.closest("button"); if (!b) return;
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Tap again to delete"; return; }
      b.disabled = true;
      try { await change("Delete design", d => d.items = d.items.filter(i => i.id !== b.dataset.id)); await list(); say("Deleted. The site updates in about a minute."); }
      catch (err) { say(err.message); }
    };
    $("#add").onclick = async () => {
      const file = $("#file").files[0], title = $("#title").value.trim(), demo = $("#demo").value.trim(), cat = $("#cat").value;
      if (!file || !title) return say("Choose a photo and enter a name.");
      if (demo && !demo.startsWith("https://")) return say("The link must start with https://");
      const btn = $("#add"); btn.disabled = true; say("Publishing…");
      try {
        const id = String(Date.now());
        await gh(`portfolio/img/${id}.jpg`, { message: "Add photo", content: await shrink(file) });
        await change("Add design", d => d.items.push({ id, cat, title, type: CATS[cat], desc: $("#desc").value.trim(), img: `img/${id}.jpg`, tags: [], demo }));
        ["#file", "#title", "#desc", "#demo"].forEach(s => $(s).value = "");
        await list(); say("Published. It appears on the site in about a minute.");
      } catch (err) { say(err.message); }
      btn.disabled = false;
    };
    try { await list(); } catch (err) { say(err.message); }
  }

  /* small "Admin" button at the bottom of the footer (the home page footer loads late) */
  const add = () => {
    const f = document.querySelector("footer"); if (!f || f.querySelector(".arx-link")) return !!f;
    const b = document.createElement("button"); b.className = "arx-link"; b.textContent = "Admin"; b.onclick = login; f.append(b); return true;
  };
  if (!add()) new MutationObserver((_, o) => { if (add()) o.disconnect(); }).observe(document.body, { childList: true, subtree: true });
})();
