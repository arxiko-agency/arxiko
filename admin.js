/* ARXIKO Admin: saves designs to the GitHub repo, so the live site updates. */
(() => {
  const ROOT = new URL("../", document.currentScript.src);
  const HASH = "cd35f3713727d08ad93ae3560dab473ed7bbe1075298288f218b2d9bcb3c857e"; // SHA-256 of the password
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
    open(`<h4 id="mode">Add work</h4><label>Name<input id="title"></label><label>Description<textarea id="desc" rows="2"></textarea></label>
      <label>Image<input id="file" type="file" accept="image/*"></label><label>Live URL<input id="demo" type="url" placeholder="https://"></label>
      <button id="add">Publish</button> <button id="cfg">Settings</button><h4>Work</h4><div id="list">Loading…</div>`);
    $("#cfg").onclick = setup;
    let items = [], editing = null;
    const list = async () => {
      items = (await load()).data.items; if (!panel || !$("#list")) return;
      $("#list").innerHTML = items.map(i => `<div class="row" data-id="${esc(i.id)}"><span style="flex:1">${esc(i.title)}</span><button data-a="up" aria-label="Move up">↑</button><button data-a="down" aria-label="Move down">↓</button><button data-a="edit">Edit</button><button data-a="del">Delete</button></div>`).join("") || "No work yet.";
    };
    const reset = () => { editing = null; ["#file", "#title", "#desc", "#demo"].forEach(s => $(s).value = ""); $("#mode").textContent = "Add work"; $("#add").textContent = "Publish"; };
    let busy = false;
    const run = async (fn, done) => { if (busy) return; busy = true; say("Saving…"); try { await fn(); await list(); say(done); } catch (err) { say(err.message); } busy = false; };
    const ok = "Saved. The site updates in about a minute.";
    $("#list").onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      const id = b.closest("[data-id]").dataset.id, act = b.dataset.a, it = items.find(i => i.id === id);
      if (act === "edit") { editing = id; $("#title").value = it.title; $("#desc").value = it.desc; $("#demo").value = it.demo; $("#file").value = ""; $("#mode").textContent = "Edit work"; $("#add").textContent = "Save changes"; panel.scrollTop = 0; return; }
      if (act === "del") {
        if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Confirm"; return; }
        return run(async () => { await change("Delete work", d => d.items = d.items.filter(i => i.id !== id)); if (editing === id) reset(); }, ok);
      }
      run(() => change("Reorder work", d => { const x = d.items.findIndex(i => i.id === id), y = x + (act === "up" ? -1 : 1); if (d.items[y]) [d.items[x], d.items[y]] = [d.items[y], d.items[x]]; }), ok);
    };
    $("#add").onclick = () => {
      const file = $("#file").files[0], title = $("#title").value.trim(), desc = $("#desc").value.trim(), demo = $("#demo").value.trim(), edit = editing;
      if (!title || (!file && !edit)) return say("Enter a name and choose an image.");
      if (!demo.startsWith("https://")) return say("The live URL must start with https://");
      run(async () => {
        const id = edit || String(Date.now()), patch = { title, desc, demo };
        if (file) { const name = `${Date.now()}.jpg`; await gh(`portfolio/img/${name}`, { message: "Add image", content: await shrink(file) }); patch.img = `img/${name}`; }
        await change("Save work", d => { const it = d.items.find(i => i.id === id); if (it) Object.assign(it, patch); else d.items.push({ id, ...patch }); });
        reset();
      }, ok);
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
