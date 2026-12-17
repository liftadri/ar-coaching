import { createClient } from "@supabase/supabase-js";

/* ================= Configuración y cliente ================= */
const CFG = window.APP_CONFIG || {};
const sb = window.__SB_MOCK || createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce" }
});

/* ================= Utilidades ================= */
const $ = s => document.querySelector(s);
// Solo enlaces https (evita javascript:, data:, etc.)
const safeUrl = u => { try { const x = new URL(String(u || "")); return x.protocol === "https:" ? x.href : ""; } catch { return ""; } };
// No permitir que otra web meta la app dentro de un marco (clickjacking)
if (window.top !== window.self) { try { window.top.location = window.self.location.href; } catch { document.documentElement.innerHTML = ""; } }
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = v => (v === null || v === undefined || v === "" || isNaN(+String(v).replace(",", "."))) ? null : +String(v).replace(",", ".");
const fmt = (v, d = 1) => v == null || isNaN(v) ? "—" : (+v).toLocaleString("es-ES", { maximumFractionDigits: d });
const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const today = () => iso(new Date());
const parseD = s => { if (!s) return null; const [y, m, d] = String(s).slice(0, 10).split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return iso(d); };
const fdate = (s, o) => { const d = parseD(s); return d ? d.toLocaleDateString("es-ES", o || { day: "numeric", month: "short" }) : "—"; };
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const e1rm = (kg, reps, rir) => { kg = num(kg); reps = num(reps); if (kg == null || reps == null || !kg || !reps) return null; return kg * (1 + (reps + (num(rir) || 0)) / 30); };
const lines = s => (s || "").split("\n").map(x => x.trim()).filter(Boolean);
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));
const slug = s => (s || "cliente").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30);
function splitItem(x) { if (x && typeof x === "object") return { t: String(x.t || ""), p: String(x.p || "") }; const [t, ...r] = String(x || "").split("|"); return { t: t.trim(), p: r.join("|").trim() }; }
// Aproximaciones al principio de un «sxr» de texto («1 aprox. + 3×6» → 1)
function aproxOf(sxr) { let t = 0; for (const p of String(sxr || "").split(/\s+\+\s+/)) { const m = p.trim().match(/^(\d+)?\s*aprox/i); if (!m) break; t += +(m[1] || 1); } return t; }
// Nº de series de un «sxr» de texto. Suma partes con «+»: «1 aprox. + 3×6» = 4, «Top 5 + 2 back-off ×5» = 3
function seriesOf(sxr) { let t = 0; String(sxr || "").split(/\s+\+\s+/).forEach(p => { p = p.trim(); let m; if ((m = p.match(/^(\d+)\s*[x×]/i))) t += +m[1]; else if ((m = p.match(/^(\d+)?\s*(aprox|top|back-?off|drop|myo|cluster|amrap|rest-?pause)/i))) t += +(m[1] || 1); else if ((m = p.match(/^(\d+)\s+\D/))) t += 0; }); return Math.min(t, 12); }
const WK = [
  ["sueno", "Calidad del sueño", "Muy mala", "Excelente"],
  ["fatiga", "Energía", "Muy cansado", "Recuperado"],
  ["dolor", "Agujetas", "Muchas", "Ninguna"],
  ["estres", "Estrés", "Muy alto", "Muy tranquilo"],
  ["animo", "Ánimo", "Muy bajo", "Muy bueno"],
  ["motivacion", "Ganas de entrenar", "Ninguna", "Muchísimas"],
  ["articular", "Articulaciones", "Con dolor", "Perfectas"]
];
const wellIdx = w => { const v = WK.map(([k]) => num(w && w[k])).filter(x => x != null); return v.length ? avg(v) : null; };

function toast(t) { const r = $("#toast-root"); r.innerHTML = `<div class="toast" role="status">${esc(t)}</div>`; clearTimeout(toast.t); toast.t = setTimeout(() => r.innerHTML = "", 3000); }
// Con una ventana abierta, la página de atrás queda quieta (en iPhone el gesto movía la de atrás en vez de la ventana)
const SL = { on: false, y: 0 };
function scrollLock(on) { const b = document.body; if (on === SL.on) return; SL.on = on;
  if (on) { SL.y = window.scrollY; Object.assign(b.style, { position: "fixed", top: -SL.y + "px", left: "0", right: "0", width: "100%" }); }
  else { Object.assign(b.style, { position: "", top: "", left: "", right: "", width: "" }); window.scrollTo(0, SL.y); } }
try { new MutationObserver(() => { const r = document.getElementById("modal-root"); scrollLock(!!(r && r.children.length)); }).observe(document.getElementById("modal-root") || document.body, { childList: true }); } catch { }
function sheet(html, cls = "") { $("#modal-root").innerHTML = html ? `<div class="ov" data-act="close-bg"><div class="sheet ${cls}" role="dialog" aria-modal="true">${html}</div></div>` : ""; if (html) requestAnimationFrame(() => document.querySelectorAll("#modal-root textarea").forEach(grow)); }
function errMsg(e) {
  const m = (e && (e.message || e.error_description)) || "";
  if (/rate limit|too many/i.test(m)) return "Demasiados intentos. Espera unos minutos y vuelve a probar.";
  if (/invalid|expired/i.test(m) && /otp|token|code/i.test(m)) return "El código no es válido o ha caducado. Pide uno nuevo.";
  if (/row-level security/i.test(m)) return "No tienes permiso para guardar esto.";
  if (/Failed to fetch|NetworkError/i.test(m)) return "Sin conexión. Revisa tu internet y vuelve a intentarlo.";
  if (/Demasiados registros/i.test(m)) return "Has llegado al límite de registros de hoy.";
  if (/JWT|session|not authenticated|refresh token/i.test(m)) return "Tu sesión ha caducado. Vuelve a entrar.";
  // Mensajes escritos a propósito por la base de datos (en español) sí se enseñan; el resto, nunca: solo a la consola
  if (e && e.code === "P0001" && m && m.length < 160 && !/[_{}()]|select|insert|update|relation|column/i.test(m)) return m;
  try { console.error("[ARC]", e); } catch { }
  return "Algo ha fallado. Inténtalo de nuevo en un momento.";
}
/* ================= Modo sin conexión ================= */
// Lectura: guarda en el móvil solo la planificación (tareas, plan, entrenos registrados, eventos) y la identidad.
// Escritura: si no hay red, los registros se guardan en cola y se envían solos al volver la conexión.
const OFF_K = "arc-off", OFFQ_K = "arc-offq";
const OFF_RE = /\/rest\/v1\/(assignments|plans|workouts|events)$/;
const isNet = e => !navigator.onLine || /failed to fetch|networkerror|network request|load failed|fetch failed|the internet connection/i.test(String((e && (e.message || e.details)) || e || ""));
function offKey(p) {
  try { if (!p || !p.url) return null; const u = p.url; const path = u.pathname || "";
    if (/\/rpc\/my_profile$/.test(path)) return "rpc:my_profile";
    if (p.method !== "GET" || !OFF_RE.test(path)) return null;
    if (!S.me || S.me.role === "coach") return null;
    return path.replace(/^.*\/rest\/v1\//, "") + u.search;
  } catch { return null; }
}
function offLoad() { try { return JSON.parse(localStorage.getItem(OFF_K) || "{}"); } catch { return {}; } }
function offSave(m) { try { const ks = Object.keys(m).sort((a, b) => m[b].t - m[a].t); const keep = {}; ks.slice(0, 120).forEach(k => keep[k] = m[k]); let s = JSON.stringify(keep); if (s.length > 2.5e6) return; localStorage.setItem(OFF_K, s); } catch { } }
function offPut(k, d) { const m = offLoad(); m[k] = { t: Date.now(), d }; offSave(m); }
function offGet(k) { const m = offLoad(); return m[k] ? m[k].d : undefined; }
async function q(p) {
  const k = offKey(p); let res;
  try { res = await p; } catch (e) { res = { error: e }; }
  if (res.error) {
    if (k && isNet(res.error)) { const c = offGet(k); if (c !== undefined) { setOffline(true); return c; } }
    // sin red y sin copia: el cliente ve la pantalla vacía en vez de un error (lo indica la barra «Sin conexión»)
    if (isNet(res.error) && S.me && S.me.role !== "coach" && p && p.method === "GET") { setOffline(true); return []; }
    throw res.error;
  }
  if (k) { offPut(k, res.data); }
  if (S.offline && k) setOffline(false);
  return res.data;
}
function setOffline(v) { if (S.offline === v) return; S.offline = v; offBanner(); }
// ---- cola de envíos
const offQ = () => { try { return JSON.parse(localStorage.getItem(OFFQ_K) || "[]"); } catch { return []; } };
const offQset = a => { try { localStorage.setItem(OFFQ_K, JSON.stringify(a)); } catch { } offBanner(); };
function opBuild(o) {
  if (o.t === "rpc") return sb.rpc(o.fn, o.args);
  const t = sb.from(o.table);
  if (o.t === "insert") return t.insert(o.row);
  if (o.t === "upsert") return t.upsert(o.row, { onConflict: o.oc });
  if (o.t === "delete") { let b = t.delete(); Object.entries(o.match).forEach(([k, v]) => { b = b.eq(k, v); }); return b; }
}
// Ejecuta una operación; sin red la deja en cola (manteniendo el orden) y devuelve {queued:true}
async function op(o) {
  if (offQ().length) { offQset([...offQ(), o]); offMark(o); S.queued = true; return { queued: true }; }
  try { const { data, error } = await opBuild(o); if (error) throw error; return data; }
  catch (e) { if (!isNet(e)) throw e; offQset([...offQ(), o]); offMark(o); S.queued = true; setOffline(true); return { queued: true }; }
}
function offMark(o) { // refleja en lo guardado en el móvil que la tarea ya está hecha
  if (o.t !== "rpc" || o.fn !== "completar_asignacion" || !o.args.p_hecho) return;
  const m = offLoad(); Object.values(m).forEach(v => { if (Array.isArray(v.d)) v.d.forEach(x => { if (x && x.id === o.args.p_id) { x.hecho = true; x.hecho_en = new Date().toISOString(); } }); }); offSave(m);
}
let flushing = false;
async function offFlush() {
  if (flushing || !navigator.onLine) return; const a = offQ(); if (!a.length) return; flushing = true; let n = 0;
  try {
    while (offQ().length) { const o = offQ()[0];
      try { const { error } = await opBuild(o); if (error) { if (isNet(error)) break; console.warn("Descartado de la cola", error); } } catch (e) { if (isNet(e)) break; }
      offQset(offQ().slice(1)); n++; }
  } finally { flushing = false; }
  if (n && !offQ().length) { toast(n > 1 ? `Conexión recuperada: ${n} registros enviados` : "Conexión recuperada: registro enviado"); setOffline(false); if (S.me && S.me.role !== "coach") route(); }
}
const savedMsg = m => { const qd = S.queued; S.queued = false; return qd ? "Guardado en el móvil · se enviará al conectarte" : m; };
function offBanner() {
  let b = document.getElementById("offbar"); const pend = offQ().length; const show = S.me && S.me.role !== "coach" && (S.offline || !navigator.onLine || pend);
  if (!show) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement("div"); b.id = "offbar"; document.body.appendChild(b); }
  b.innerHTML = `<span class="odot"></span><span>${!navigator.onLine || S.offline ? "Sin conexión · ves lo último guardado" : "Enviando registros…"}${pend ? ` · <b>${pend} pendiente${pend > 1 ? "s" : ""}</b>` : ""}</span>`;
}
window.addEventListener("online", () => { setOffline(false); offFlush(); offBanner(); });
window.addEventListener("offline", () => offBanner());
// Precarga en segundo plano los entrenos de los próximos días para poder abrirlos sin cobertura
async function offPrefetch(asig) {
  if (!navigator.onLine) return;
  try { const ws = asig.filter(x => x.tipo === "workout" && !x.hecho && x.fecha >= addDays(today(), -2) && x.fecha <= addDays(today(), 7)).slice(0, 10);
    if (!ws.length) return;
    await q(sb.from("workouts").select("fecha,dia,sets").order("fecha", { ascending: false }).limit(150));
    for (const w of ws) await q(sb.from("assignments").select("*").eq("id", w.id).limit(1));
  } catch { }
}

/* ================= Gráfica sencilla ================= */
function niceTicks(a, b, n) { const span = b - a || 1; const s0 = span / n; const mag = 10 ** Math.floor(Math.log10(s0)); const st = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= s0) || 10 * mag; const t = []; for (let v = Math.floor(a / st) * st; v <= b + st * 0.999; v += st) t.push(+v.toFixed(6)); return t; }
// En el móvil la gráfica se dibuja al ancho real de la pantalla: así el texto se ve a su tamaño y no diminuto
const chW = def => { const w = window.innerWidth || 1000; return w < 760 ? Math.max(280, Math.min(def, w - 72)) : def; };
function lineChart(pts, o = {}) {
  pts = pts.filter(p => p.y != null && parseD(p.x)).sort((a, b) => a.x.localeCompare(b.x));
  if (pts.length < 2) return `<div class="empty">${esc(o.empty || "Aún no hay suficientes datos para la gráfica")}</div>`;
  const W = chW(560), H = W < 400 ? 180 : 210, P = { l: 36, r: 40, t: 12, b: 24 };
  const xs = pts.map(p => parseD(p.x).getTime()); const x0 = Math.min(...xs), x1 = Math.max(...xs) || x0 + 1;
  let y0 = Math.min(...pts.map(p => p.y)), y1 = Math.max(...pts.map(p => p.y)); if (o.yMin != null) { y0 = o.yMin; y1 = o.yMax; } else { const pd = (y1 - y0) * .15 || 1; y0 -= pd; y1 += pd; if (o.minSpan && y1 - y0 < o.minSpan) { const m = (y0 + y1) / 2; y0 = m - o.minSpan / 2; y1 = m + o.minSpan / 2; } }
  const tk = niceTicks(y0, y1, 4); if (o.yMin == null) { y0 = tk[0]; y1 = tk[tk.length - 1]; }
  const X = t => P.l + (t - x0) / ((x1 - x0) || 1) * (W - P.l - P.r), Y = v => P.t + (1 - (v - y0) / (y1 - y0)) * (H - P.t - P.b);
  let g = tk.filter(v => v >= y0 && v <= y1).map(v => `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${P.l - 6}" y="${Y(v) + 4}" text-anchor="end">${fmt(v, y1 - y0 < 1 ? 2 : 1)}</text>`).join("");
  const c = pts.map(p => [X(parseD(p.x).getTime()), Y(p.y), p.y]);
  const d = c.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  g += `<path d="${d} L${c[c.length - 1][0]} ${H - P.b} L${c[0][0]} ${H - P.b} Z" fill="var(--accent)" opacity=".1"/><path d="${d}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round"/>`;
  g += c.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i === c.length - 1 ? 4.5 : 2.6}" fill="${i === c.length - 1 ? "var(--accent)" : "var(--surface)"}" stroke="var(--accent)" stroke-width="2"/>`).join("");
  const l = c[c.length - 1]; g += `<text x="${l[0] + 8}" y="${l[1] + 4}" style="fill:var(--accent);font-weight:700">${fmt(l[2], o.dec ?? 1)}</text>`;
  const step = Math.max(1, Math.ceil(pts.length / Math.max(2, Math.floor((W - P.l - P.r) / 75)))); g += pts.filter((p, i) => i % step === 0 || i === pts.length - 1).map(p => `<text x="${X(parseD(p.x).getTime())}" y="${H - 5}" text-anchor="middle">${esc(fdate(p.x))}</text>`).join("");
  g += `<line class="guide" x1="0" x2="0" y1="${P.t}" y2="${H - P.b}" stroke="var(--muted)" stroke-dasharray="3 3" style="display:none"/><circle class="hl" r="6" fill="var(--accent)" stroke="#fff" stroke-width="2" style="display:none"/>`;
  const data = c.map((q2, i) => [+q2[0].toFixed(1), +q2[1].toFixed(1), (pts[i].lbl || fdate(pts[i].x, { weekday: "short", day: "numeric", month: "short" })) + " · " + fmt(q2[2], o.dec ?? 1) + (o.unit ? " " + o.unit : "") + (pts[i].tip ? " · " + pts[i].tip : "")]);
  return `<div class="chart" data-pts="${esc(JSON.stringify(data))}" data-w="${W}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || "Gráfica")}">${g}</svg><div class="ctip" role="status" hidden></div></div>`;
}
function chartHover(ev) {
  const ch = ev.target.closest && ev.target.closest(".chart[data-pts]"); if (!ch) return;
  const svg = ch.querySelector("svg"); const r = svg.getBoundingClientRect(); const W = +ch.dataset.w;
  const pts = JSON.parse(ch.dataset.pts); const mx = (ev.clientX - r.left) / r.width * W;
  let best = pts[0]; for (const p of pts) if (Math.abs(p[0] - mx) < Math.abs(best[0] - mx)) best = p;
  const k = r.width / W; const g = svg.querySelector(".guide"), h = svg.querySelector(".hl"), tip = ch.querySelector(".ctip");
  g.setAttribute("x1", best[0]); g.setAttribute("x2", best[0]); g.style.display = ""; h.setAttribute("cx", best[0]); h.setAttribute("cy", best[1]); h.style.display = "";
  tip.hidden = false; tip.textContent = best[2];
  const left = Math.min(Math.max(best[0] * k - tip.offsetWidth / 2, 0), r.width - tip.offsetWidth); tip.style.left = left + "px"; tip.style.top = Math.max(best[1] * k - 44, 0) + "px";
}
function chartLeave(ev) { const ch = ev.target.closest && ev.target.closest(".chart[data-pts]"); if (!ch) return; ch.querySelectorAll(".guide,.hl").forEach(x => x.style.display = "none"); const t = ch.querySelector(".ctip"); if (t) t.hidden = true; }
document.addEventListener("pointermove", chartHover);
document.addEventListener("pointerdown", chartHover);
document.addEventListener("pointerleave", chartLeave, true);
document.addEventListener("pointerout", ev => { if (ev.target.closest && ev.target.closest(".chart[data-pts]") && !(ev.relatedTarget && ev.relatedTarget.closest && ev.relatedTarget.closest(".chart[data-pts]"))) chartLeave(ev); });

/* ================= Estado ================= */
const S = { me: null, email: "", view: "hoy", plan: null, sub: {}, coach: { list: [], cid: null, tab: "hoy", evo: null }, lib: { tab: "workouts", ex: null } };
const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ICON = {
  readapt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 3.5h3v7h7v3h-7v7h-3v-7h-7v-3h7z"/></svg>`,
  t_cardio: svg('<path d="M3 12h4l2-5 4 10 2-5h6"/>'),
  t_msg: svg('<path d="M4 5h16v11H9l-5 4z"/>'),
  t_peso: svg('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 9a4 4 0 0 1 8 0M12 9l1.5-2"/>'),
  t_foto: svg('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  t_med: svg('<path d="M3 15 15 3l6 6L9 21z"/><path d="M7 11l2 2M10 8l2 2M13 5l2 2"/>'),
  t_tarea: svg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>'),
  comunidad: svg('<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 9a3 3 0 0 1 0 6M18 6a7 7 0 0 1 0 12"/>'),
  euro: svg('<path d="M18 6.5A7 7 0 1 0 18 17.5"/><path d="M4 10h10M4 14h10"/>'),
  bell: svg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/>'),
  rev: svg('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 12l2 2 4-4"/>'),
  hoy: svg('<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>'),
  cal: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  entreno: svg('<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>'),
  nutri: svg('<path d="M12 21c-4 0-7-3.5-7-8 0-3 2-5 4.5-5 1.2 0 1.8.5 2.5.5s1.3-.5 2.5-.5C17 8 19 10 19 13c0 4.5-3 8-7 8z"/><path d="M12 8c0-2 1-4 3-5"/>'),
  progreso: svg('<path d="M3 20h18M5 16l5-5 4 3 6-7"/>'),
  mas: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6"/>'),
  clientes: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-3.5 4-5 7-5s6 1.5 7 5M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.5 2.3 4 5"/>'),
  lib: svg('<path d="M4 4h4v16H4zM10 4h4v16h-4zM16 5l3.5-1 3 15-3.5 1z"/>'),
  info: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2.5"/><path d="M5.5 17c.8-2 2-3 3.5-3s2.7 1 3.5 3M14 9h5M14 13h4"/>'),
  evo: svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  doc: svg('<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/>'),
  key: svg('<circle cx="8" cy="14" r="4"/><path d="M11 11l9-9M16 6l3 3M14 8l2 2"/>'),
  seg: svg('<path d="M3 12h4l3-7 4 14 3-7h4"/>'),
  plan: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h3M7 17h6"/>')
};
const initials = n => String(n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
// Foto de perfil del cliente (bucket privado «avatares», URL firmada de 1 h en memoria)
const avatar = (n, cls = "", cid) => { const u = cid && S.av && S.av[cid] && S.av[cid].url; return u ? `<span class="av ${cls} img" aria-hidden="true"><img src="${esc(u)}" alt="" loading="lazy" decoding="async"></span>` : `<span class="av ${cls}" aria-hidden="true">${esc(initials(n))}</span>`; };
async function avLoad(rows) {
  S.av = S.av || {}; const now = Date.now(); const need = (rows || []).filter(r => r && r.id && r.avatar_path && !(S.av[r.id] && S.av[r.id].path === r.avatar_path && S.av[r.id].exp > now + 6e4));
  (rows || []).forEach(r => { if (r && r.id && !r.avatar_path) delete S.av[r.id]; });
  if (!need.length) return;
  try { const { data } = await sb.storage.from("avatares").createSignedUrls(need.map(r => r.avatar_path), 3600); (data || []).forEach(d => { const r = need.find(x => x.avatar_path === d.path); if (r && d.signedUrl) S.av[r.id] = { path: r.avatar_path, url: d.signedUrl, exp: now + 3500e3 }; }); } catch { }
}
const TIPOS = { workout: "Workout", cardio: "Cardio", formulario: "Formulario", nota: "Mensaje", peso: "Peso", fotos: "Fotos", medidas: "Medidas", tarea: "Tarea" };
// Abanico de medidas que Adrián puede pedir (cm)
const MEDIDAS = [["cuello", "Cuello", "Justo debajo de la nuez"], ["hombros", "Hombros", "Contorno a la altura de los deltoides"], ["pecho", "Pecho", "A la altura de los pezones, tras soltar el aire"], ["brazo_rel", "Brazo relajado", "Parte media del brazo, colgando"], ["brazo", "Brazo contraído", "Parte más gruesa del bíceps en tensión"], ["antebrazo", "Antebrazo", "Parte más gruesa"], ["cintura", "Cintura", "A la altura del ombligo, tras soltar el aire"], ["abdomen", "Abdomen", "Parte más ancha de la barriga"], ["cadera", "Cadera", "Parte más ancha del glúteo"], ["muslo", "Muslo", "Parte más ancha, de pie"], ["gemelo", "Gemelo", "Parte más gruesa, de pie"]];
const MED_DEF = ["cintura", "cadera", "pecho", "brazo", "muslo"];
const medLabel = k => (MEDIDAS.find(m => m[0] === k) || [k, k])[1];
// Un mensaje programado no se muestra al cliente hasta su fecha y hora
const nowHM = () => { const d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
const yaVisible = x => x.tipo !== "nota" || x.fecha < today() || (x.fecha === today() && (!(x.contenido || {}).hora || x.contenido.hora <= nowHM()));
// Al registrar peso, fotos, medidas o cuestionario se completan solas las tareas pendientes de ese tipo (hoy o atrasadas)
async function completarAccion(tipo) {
  try { const xs = await q(sb.from("assignments").select("id,hecho,fecha").eq("tipo", tipo).eq("hecho", false).lte("fecha", today()).gte("fecha", addDays(today(), -14)));
    for (const x of xs) await op({ t: "rpc", fn: "completar_asignacion", args: { p_id: x.id, p_hecho: true, p_respuesta: "", p_resultado: null } });
  } catch { }
}
const EV_TIPOS = { competicion: "Competición", test: "Test", control: "Control", recordatorio: "Recordatorio", otro: "Otro" };
const DSEM = ["", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const dow = s => ((parseD(s).getDay() + 6) % 7) + 1;
const monday = s => addDays(s, 1 - dow(s));
const daysBetween = (a, b) => Math.round((parseD(b) - parseD(a)) / 864e5);
const tipoChip = t => `<span class="tp tp-${esc(t)}">${esc(TIPOS[t] || EV_TIPOS[t] || t)}</span>`;


/* ================= Actualización automática ================= */
// Cada vez que se publica una versión nueva, index.html cambia el ?v= de app.js.
// La app lo comprueba al volver a abrirla, al cambiar de pantalla y cada 2 minutos.
// Si no estás escribiendo nada, recarga sola; si hay un formulario a medias, avisa con un botón.
const MY_V = (document.querySelector('script[src*="app.js"]')?.getAttribute("src") || "").split("v=")[1] || "";
let dirty = false, updPending = false;
document.addEventListener("input", () => { dirty = true; }, true);
window.addEventListener("hashchange", () => { dirty = false; if (updPending) safeReload(); });
function safeReload() {
  const busy = dirty || $("#modal-root")?.innerHTML || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
  if (!busy) { location.reload(); return; }
  if (!$("#upd-bar")) document.body.insertAdjacentHTML("beforeend", `<div id="upd-bar" class="upd" role="status">Hay una versión nueva de la app <button type="button" class="btn sm pri" data-act="reload">Actualizar</button></div>`);
}
async function checkUpdate() {
  if (!MY_V || updPending || location.protocol !== "https:") return;
  try {
    const t = await fetch("./index.html", { cache: "no-store" }).then(r => r.ok ? r.text() : "");
    const v = (t.match(/app\.js\?v=(\w+)/) || [])[1];
    if (v && v !== MY_V) { updPending = true; navigator.serviceWorker?.getRegistration().then(r => r?.update()).catch(() => { }); safeReload(); }
  } catch { }
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") checkUpdate(); });
window.addEventListener("focus", checkUpdate);
window.addEventListener("online", checkUpdate);
setInterval(checkUpdate, 120000);

/* Sin zoom en la app (iOS ignora user-scalable=no) */
["gesturestart", "gesturechange", "gestureend"].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
/* ================= Arranque y acceso ================= */
const LOGO = `<img class="logo" src="./logo.jpg" alt="">`;
async function init() {
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("./sw.js").catch(() => { });
  if (!CFG.supabaseUrl || /TU-PROYECTO/.test(CFG.supabaseUrl)) { if (!window.__SB_MOCK) { $("#app").innerHTML = `<div class="login">${LOGO}<h1>Falta configurar</h1><p>Pon la URL y la clave pública de Supabase en config.js.</p></div>`; return; } }
  sb.auth.onAuthStateChange((ev) => {
    if (ev === "SIGNED_OUT") { S.me = null; clearLocal(); renderLogin(); }
    if (ev === "PASSWORD_RECOVERY") { S.recovery = true; renderLogin("nueva"); }
  });
  const { data } = await sb.auth.getSession();
  if (S.recovery) return;
  const errUrl = new URLSearchParams((location.hash.includes("error") ? location.hash.slice(1) : "") || location.search).get("error_description");
  if (errUrl && !(data && data.session)) { history.replaceState(null, "", location.pathname); renderLogin("olvido"); toast(/expired|invalid/i.test(errUrl) ? "Ese enlace ha caducado o ya se usó. Pide uno nuevo aquí." : "No se pudo abrir el enlace. Pide uno nuevo aquí."); return; }
  if (!data || !data.session) return location.hash === "#empezar" ? renderEmpezar() : ["#legal", "#privacidad"].includes(location.hash) ? renderLegal(location.hash.slice(1)) : renderLogin();
  S.email = data.session.user.email || "";
  await afterLogin();
}
function clearLocal() { try { Object.keys(localStorage).filter(k => k.startsWith("arc-")).forEach(k => localStorage.removeItem(k)); } catch { } }
async function afterLogin() {
  try {
    if (await mfaPendiente()) { renderMfa(); return; } const rows = await q(sb.rpc("my_profile")); const p = (rows || []).find(r => r.es_entrenador) || (rows || [])[0];
    if (!p) return renderNoAccess();
    S.me = { role: p.es_entrenador ? "coach" : "client", cid: p.id, nombre: p.nombre, avatar: p.avatar_path || null }; S.plan = null;
    if (!p.es_entrenador && p.avatar_path) await avLoad([{ id: p.id, avatar_path: p.avatar_path }]);
    const hc = isCoachHash(location.hash.slice(1));
    if (!location.hash || (S.me.role === "coach") !== hc) location.hash = S.me.role === "coach" ? "inicio" : "hoy";
    S.gate = S.me.role === "client" && await needConsent();
    if (S.gate && !["legal", "privacidad"].includes(location.hash.slice(1))) { renderConsent(); return; }
    if (S.me.role === "client") { const ob = await q(sb.from("onboarding").select("client_id").limit(1)).catch(() => [{}]); S.needCom = !ob.length; if (S.needCom && location.hash !== "#comienzo") { location.hash = "comienzo"; return; } }
    await route();
  } catch (e) { $("#app").innerHTML = `<div class="login">${LOGO}<h1>No se pudo cargar</h1><p>${esc(errMsg(e))}</p><button class="btn pri" data-act="reload">Reintentar</button><button class="btn ghost" data-act="logout">Cerrar sesión</button></div>`; }
}
/* ================= Legal: aviso legal, privacidad y consentimientos ================= */
const LEGAL_V = "2026-11";
async function legalDatos() {
  if (S.legal) return S.legal;
  try { const r = await q(sb.from("ajustes").select("valor").eq("clave", "legal").limit(1)); S.legal = (r[0] || {}).valor || {}; } catch { S.legal = {}; }
  return S.legal;
}
const pend = v => v ? esc(v) : `<span class="lpend">[pendiente de completar]</span>`;
async function renderLegal(cual) {
  const L = await legalDatos(); const tit = L.marca || "Adrián Rodríguez Coaching";
  const contacto = L.email ? `email ${esc(L.email)}` : pend("");
  const aviso = `<h1>Aviso legal</h1><p class="lmeta">Versión ${LEGAL_V}</p>
  <h2>Titular</h2><ul><li><b>Nombre:</b> ${pend(L.nombre)}</li><li><b>NIF:</b> ${pend(L.nif)}</li><li><b>Domicilio:</b> ${pend(L.domicilio)}</li><li><b>Contacto:</b> ${contacto}</li><li><b>Actividad:</b> ${esc(L.actividad || "Asesoría online de entrenamiento personal")}</li></ul>
  <h2>Objeto</h2><p>Esta aplicación permite a los clientes de ${esc(tit)} recibir su planificación de entrenamiento, registrar su progreso y comunicarse con su entrenador. El formulario de contacto sirve para solicitar información sobre las asesorías.</p>
  <h2>Uso</h2><p>El acceso a la app es personal e intransferible. Cada usuario es responsable de custodiar su contraseña y de que los datos que registra sean veraces. No está permitido usarla con fines distintos a los del servicio.</p>
  <h2>Salud y responsabilidad</h2><p>Las pautas de entrenamiento y de hábitos que se ofrecen no sustituyen el consejo médico, fisioterapéutico ni dietético-nutricional. Si tienes una lesión, una enfermedad, dolor o cualquier síntoma, consulta a un profesional sanitario antes de entrenar y avísale a tu entrenador. ${esc(tit)} no pauta dietas ni cantidades de calorías o macronutrientes con fines terapéuticos.</p>
  <h2>Propiedad intelectual</h2><p>Los contenidos de la app (programas, textos, vídeos, imágenes y diseño) pertenecen a su titular o se usan con permiso. No pueden copiarse ni distribuirse sin autorización.</p>
  <h2>Legislación</h2><p>Se rige por la legislación española. Para cualquier controversia, las partes se someten a los juzgados y tribunales que correspondan conforme a la ley.</p>`;
  const priv = `<h1>Política de privacidad</h1><p class="lmeta">Versión ${LEGAL_V}</p>
  <h2>Responsable</h2><p>${pend(L.nombre)} (${esc(tit)}) · NIF ${pend(L.nif)} · ${pend(L.domicilio)} · Contacto: ${contacto}.</p>
  <h2>Qué datos tratamos</h2><ul><li><b>Identificación y contacto:</b> nombre, email, teléfono, edad y sexo.</li><li><b>Datos del servicio:</b> objetivos, disponibilidad, material, planificación, entrenos registrados, cargas y repeticiones.</li><li><b>Datos de salud y bienestar</b> (categoría especial): lesiones y limitaciones, sueño, fatiga, estrés, molestias, frecuencia cardiaca y variabilidad, peso, medidas corporales y fotos de progreso.</li><li><b>Comunicaciones:</b> respuestas a formularios, comentarios, revisiones y reacciones en la comunidad.</li></ul>
  <h2>Para qué</h2><ul><li>Atender tu solicitud de información (formulario de contacto).</li><li>Prestarte el servicio de asesoría: diseñar y ajustar tu entrenamiento, hacer el seguimiento y las revisiones semanales.</li><li>Gestionar la relación con el cliente, incluidos los cobros.</li></ul>
  <h2>Base legal</h2><ul><li>Formulario de contacto: tu <b>consentimiento</b> (art. 6.1.a RGPD).</li><li>Servicio de asesoría: la <b>ejecución del contrato</b> (art. 6.1.b RGPD).</li><li>Datos de salud: tu <b>consentimiento explícito</b> (art. 9.2.a RGPD), que puedes retirar en cualquier momento. Si lo retiras, no podremos usar esos datos para adaptar tu entrenamiento.</li><li>Obligaciones fiscales y contables: <b>obligación legal</b> (art. 6.1.c RGPD).</li></ul>
  <h2>Cuánto tiempo</h2><p>Mientras seas cliente y, después, el tiempo necesario para atender posibles responsabilidades legales. Las solicitudes de contacto que no terminen en alta se borran como máximo a los 12 meses. Los datos fiscales se conservan los plazos que marca la ley.</p>
  <h2>Quién más accede</h2><p>Nadie salvo tu entrenador. Para que la app funcione se usan proveedores que actúan como encargados del tratamiento: <b>Supabase</b> (base de datos y archivos, servidores en la Unión Europea, París) y <b>GitHub Pages</b> (alojamiento de la web de la app, sin datos de clientes). No se venden ni se ceden datos a terceros ni se usan para publicidad.</p>
  <h2>Seguridad</h2><p>Los datos viajan cifrados, cada cliente solo puede ver los suyos y el acceso del entrenador está protegido. Las copias de seguridad se guardan cifradas.</p>
  <h2>Tus derechos</h2><p>Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad de tus datos, y retirar tu consentimiento, escribiendo a ${contacto}. Si crees que no se han tratado bien, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>`;
  const body = cual === "privacidad" ? priv : aviso;
  const otro = cual === "privacidad" ? `<a href="#legal">Aviso legal</a>` : `<a href="#privacidad">Política de privacidad</a>`;
  if (S.me) { shell(cual === "privacidad" ? "Privacidad" : "Aviso legal", `<article class="card legal">${body}<p class="lmeta">${otro}</p></article>`, S.me.role === "coach" ? { crumb: [["mas", "Perfil"], [null, cual === "privacidad" ? "Privacidad" : "Aviso legal"]] } : { back: "mas" }); return; }
  document.body.classList.add("pub");
  $("#app").innerHTML = `<div class="ctw"><header class="cth"><img src="./logo-blanco.png" alt="" class="ctlogo"><span class="ctbrand">${esc(tit)}</span></header><article class="ctcard legal">${body}<p class="lmeta">${otro} · <a href="javascript:history.back()">Volver</a></p></article></div>`;
  window.scrollTo(0, 0);
}
// Puerta de consentimiento: la primera vez (y si cambia la versión)
async function needConsent() {
  if (!S.me || S.me.role === "coach") return false;
  try { const r = await q(sb.from("consentimientos").select("tipo").eq("version", LEGAL_V)); const t = new Set(r.map(x => x.tipo)); return !(t.has("privacidad") && t.has("salud")); } catch { return false; }
}
function renderConsent() {
  $("#app").innerHTML = `<form class="login consent-g" id="f-consent">${LOGO}<h1>Antes de empezar</h1>
  <p>Para prepararte el entrenamiento y hacer tu seguimiento, tu entrenador necesita guardar algunos datos tuyos, entre ellos datos de salud y bienestar (peso, medidas, sueño, molestias, fotos de progreso…). Solo los ve él.</p>
  <label class="cchk"><input type="checkbox" name="priv" required><span>He leído el <a href="#legal">Aviso legal</a> y la <a href="#privacidad">Política de privacidad</a> y los acepto.</span></label>
  <label class="cchk"><input type="checkbox" name="salud" required><span>Doy mi <b>consentimiento explícito</b> para que se traten mis datos de salud con la única finalidad de prestarme el servicio de entrenamiento. Puedo retirarlo cuando quiera.</span></label>
  <button class="btn pri block">Aceptar y continuar</button><button type="button" class="btn ghost" data-act="logout">Ahora no (cerrar sesión)</button></form>`;
}
async function saveConsent(f) {
  if (!f.priv.checked || !f.salud.checked) { toast("Marca las dos casillas para continuar"); return; }
  try { await q(sb.rpc("registrar_consentimientos", { p_version: LEGAL_V, p_tipos: ["privacidad", "salud"] })); S.gate = false; toast("¡Gracias!"); await afterLogin(); } catch (e) { toast(errMsg(e)); }
}
async function legalCard() {
  const L = await legalDatos(); const f = (k, l, ph = "") => `<div class="f"><label for="lg-${k}">${l}</label><input id="lg-${k}" name="${k}" value="${esc(L[k] || "")}" placeholder="${esc(ph)}"></div>`;
  const falta = ["nif", "domicilio"].some(k => !L[k]) || !L.email;
  return `<form class="card" id="f-legal" style="display:flex;flex-direction:column;gap:12px"><h2 class="hh">${ICON.doc}Datos legales</h2>
  ${falta ? `<div class="banner">Completa tu NIF, domicilio y un email de contacto: aparecen en el Aviso legal y la Política de privacidad, y la ley exige que estén.</div>` : ""}
  <div class="grid2">${f("nombre", "Nombre del titular")}${f("marca", "Marca")}${f("nif", "NIF", "12345678Z")}${f("email", "Email de contacto", "contacto@…")}</div>${f("domicilio", "Domicilio (puede ser profesional)")}<p class="tiny muted" style="margin:0">Estos datos son públicos. Por seguridad no se muestra ningún teléfono.</p>
  <div class="row"><a class="lnk" href="#legal">Ver aviso legal</a><a class="lnk" href="#privacidad">Ver privacidad</a><span class="grow"></span><button class="btn pri">Guardar</button></div></form>`;
}
async function saveLegal(f) {
  const v = n => f[n].value.trim(); const valor = { ...(S.legal || {}), nombre: v("nombre"), marca: v("marca"), nif: v("nif").toUpperCase(), domicilio: v("domicilio"), email: v("email") }; delete valor.telefono;
  try { await q(sb.from("ajustes").upsert({ clave: "legal", valor, updated_at: new Date().toISOString() }, { onConflict: "clave" })); S.legal = valor; toast("Datos legales guardados"); route(); } catch (e) { toast(errMsg(e)); }
}
function renderNoAccess() {
  $("#app").innerHTML = `<form class="login" id="f-alta-codigo">${LOGO}<h1>Activa tu cuenta</h1><p>Has entrado como <b>${esc(S.email)}</b>. Escribe el código de alta que te ha dado Adrián para vincular tu cuenta.</p>
  <div class="f"><label for="ac">Código de alta</label><input id="ac" name="codigo" autocomplete="off" autocapitalize="characters" required maxlength="12"></div>
  <button class="btn pri block">Activar</button><button type="button" class="btn ghost" data-act="logout">Cerrar sesión</button></form>`;
}
const EYE = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`;
const EYE_OFF = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6A17.4 17.4 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M3 3l18 18"/></svg>`;
const pwField = (id, label, ac) => `<div class="f"><label for="${id}">${label}</label><div class="pw"><input id="${id}" name="${id}" type="password" autocomplete="${ac}" ${ac === "new-password" ? 'minlength="10"' : ""} maxlength="72" required><button type="button" class="eye" data-act="ver-pw" aria-label="Mostrar contraseña" title="Mostrar contraseña">${EYE}</button></div></div>`;
function renderLogin(stage) {
  const head = `${LOGO}<h1>${esc(CFG.nombre || "Adrián Rodríguez Coaching")}</h1>`;
  const tabs = cur => `<div class="seg" role="group" aria-label="Acceso"><button type="button" data-act="login-tab" data-t="" aria-pressed="${cur === "entrar"}">Entrar</button><button type="button" data-act="login-tab" data-t="alta" aria-pressed="${cur === "alta"}">Nuevo atleta</button></div>`;
  if (stage === "alta") {
    $("#app").innerHTML = `<form class="login" id="f-alta">${head}${tabs("alta")}<p>¿Es tu primera vez? Crea tu cuenta con el email que le diste a Adrián y el código de alta que te ha enviado.</p>
    <div class="f"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required></div>
    ${pwField("pw", "Crea una contraseña (mínimo 10, con letras y números)", "new-password")}${pwField("pw2", "Repite la contraseña", "new-password")}
    <div class="f"><label for="codigo">Código de alta</label><input id="codigo" name="codigo" autocomplete="off" autocapitalize="characters" required maxlength="12" placeholder="8 caracteres"></div>
    <button class="btn pri block">Crear mi cuenta</button><p class="tiny muted" style="margin:0">Al crear tu cuenta aceptas el <a href="#legal">Aviso legal</a> y la <a href="#privacidad">Política de privacidad</a>.</p></form>`; return;
  }
  if (stage === "olvido") {
    $("#app").innerHTML = `<form class="login" id="f-olvido">${head}<p>Te enviaremos un email con un código para crear una contraseña nueva.</p>
    <div class="f"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required value="${esc(S.recEmail || "")}"></div>
    <button class="btn pri block">Enviar código</button><button type="button" class="btn ghost" data-act="login-tab" data-t="">Volver</button></form>`; return;
  }
  if (stage === "codigo") {
    $("#app").innerHTML = `<form class="login" id="f-rcod">${head}<p>Te hemos enviado un email a <b>${esc(S.recEmail || "")}</b>. Escribe aquí el código que aparece (mira también en spam) y tu nueva contraseña.</p>
    <div class="f"><label for="otp">Código del email</label><input id="otp" name="otp" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" maxlength="10" required placeholder="123456" style="letter-spacing:.3em;font-size:20px;text-align:center"></div>
    ${pwField("pw", "Nueva contraseña (mínimo 10, con letras y números)", "new-password")}${pwField("pw2", "Repítela", "new-password")}
    <button class="btn pri block">Guardar contraseña</button><button type="button" class="btn ghost" data-act="login-tab" data-t="olvido">No me ha llegado: reenviar</button><button type="button" class="btn ghost" data-act="login-tab" data-t="">Volver</button></form>`; return;
  }
  if (stage === "nueva") {
    $("#app").innerHTML = `<form class="login" id="f-nueva">${head}<p>Escribe tu nueva contraseña.</p>${pwField("pw", "Nueva contraseña (mínimo 10, con letras y números)", "new-password")}${pwField("pw2", "Repítela", "new-password")}<button class="btn pri block">Guardar contraseña</button></form>`; return;
  }
  $("#app").innerHTML = `<form class="login" id="f-login">${head}${tabs("entrar")}
  <div class="f"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="username" required></div>
  ${pwField("pw", "Contraseña", "current-password")}
  <button class="btn pri block">Entrar</button><button type="button" class="btn ghost" data-act="login-tab" data-t="olvido">He olvidado mi contraseña</button><p class="tiny muted" style="text-align:center;margin:6px 0 0">¿Aún no eres cliente? <a href="#empezar">Quiero empezar</a></p></form>`;
}
const PW_TXT = "Usa al menos 10 caracteres, con letras y números.";
const pwDebil = pw => !pw || pw.length < 10 || !/[A-Za-zÀ-ÿ]/.test(pw) || !/\d/.test(pw);
function authMsg(e) {
  const m = (e && e.message) || "";
  if (/^El código/.test(m)) return m;
  if (/code verifier|flow state|auth code/i.test(m)) return "Abre el enlace en el mismo navegador donde lo pediste, o usa el código del email.";
  if (/invalid login credentials/i.test(m)) return "Email o contraseña incorrectos.";
  if (/already registered|already exists/i.test(m)) return "Ese email ya tiene cuenta. Entra desde «Entrar».";
  if (/password/i.test(m) && /(short|least|weak|characters)/i.test(m)) return "La contraseña es demasiado débil. " + PW_TXT;
  if (/email not confirmed/i.test(m)) return "Tienes que confirmar tu email antes de entrar.";
  return errMsg(e);
}
/* ===== Verificación en dos pasos (TOTP) del entrenador ===== */
async function mfaFactors() { try { const { data } = await sb.auth.mfa.listFactors(); return ((data && data.totp) || []).filter(f => f.status === "verified"); } catch { return []; } }
async function mfaPendiente() { try { const { data } = await sb.auth.mfa.getAuthenticatorAssuranceLevel(); return !!(data && data.nextLevel === "aal2" && data.currentLevel !== "aal2"); } catch { return false; } }
function renderMfa() {
  $("#app").innerHTML = `<form class="login" id="f-mfa">${LOGO}<h1>Verificación en dos pasos</h1><p>Abre tu app de autenticación y escribe el código de 6 cifras de «Adrián Rodríguez Coaching».</p>
  <div class="f"><label for="mfa-c">Código</label><input id="mfa-c" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required class="mfa-in" autofocus></div>
  <button class="btn pri block">Entrar</button><button type="button" class="btn ghost" data-act="logout">Cerrar sesión</button></form>`;
  setTimeout(() => { const i = $("#mfa-c"); if (i) i.focus(); }, 50);
}
async function doMfa(f) {
  const b = f.querySelector("button.pri"); b.disabled = true;
  try { const fs = await mfaFactors(); if (!fs.length) throw new Error("sin factor"); const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: fs[0].id, code: f.code.value.trim() }); if (error) throw error; await afterLogin(); }
  catch (e) { toast(/invalid|expired|code/i.test((e && e.message) || "") ? "Código incorrecto o caducado. Prueba con el siguiente." : errMsg(e)); b.disabled = false; f.code.value = ""; f.code.focus(); }
}
async function openMfa() {
  const fs = await mfaFactors();
  if (fs.length) { sheet(`<h2>Verificación en dos pasos</h2><p class="small" style="margin:0">Está <b>activada</b>. Cada vez que entres desde un dispositivo nuevo te pedirá el código de tu app de autenticación.</p><p class="tiny muted" style="margin:0">Si pierdes el móvil con la app de códigos no podrás entrar: guarda la clave de respaldo que te dio al activarla.</p><button type="button" class="btn ghost bad block" data-act="mfa-off" data-id="${esc(fs[0].id)}">Desactivar</button><button type="button" class="btn block" data-act="close">Cerrar</button>`); return; }
  try {
    const { data: l } = await sb.auth.mfa.listFactors(); for (const x of ((l && l.all) || []).filter(x => x.status !== "verified")) await sb.auth.mfa.unenroll({ factorId: x.id });
    const { data, error } = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: "ARC " + new Date().toISOString().slice(0, 10) }); if (error) throw error;
    sheet(`<h2>Activar verificación en dos pasos</h2>
    <ol class="mfa-steps"><li>Instala una app de códigos en tu móvil: Google Authenticator, Microsoft Authenticator o la de Contraseñas del iPhone.</li><li>Escanea este código QR con ella.</li><li>Escribe el código de 6 cifras que te aparece.</li></ol>
    <div class="mfa-qr"><img src="${esc(data.totp.qr_code)}" alt="Código QR para la app de autenticación"></div>
    <details class="small"><summary>¿No puedes escanearlo? Clave para escribirla a mano</summary><code class="mfa-k">${esc(data.totp.secret)}</code><p class="tiny muted">Guárdala en un sitio seguro: te sirve de respaldo si cambias de móvil.</p></details>
    <form id="f-mfa-on" data-id="${esc(data.id)}" style="display:flex;flex-direction:column;gap:12px"><div class="f"><label for="mfa-on-c">Código de 6 cifras</label><input id="mfa-on-c" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required class="mfa-in"></div><button class="btn pri block">Activar</button></form>`);
  } catch (e) { toast(errMsg(e)); }
}
async function mfaOn(f) {
  const b = f.querySelector("button.pri"); b.disabled = true;
  try { const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: f.dataset.id, code: f.code.value.trim() }); if (error) throw error; sheet(""); toast("Verificación en dos pasos activada"); viewMas(); }
  catch (e) { toast(/invalid|expired|code/i.test((e && e.message) || "") ? "Código incorrecto. Espera al siguiente y vuelve a probar." : errMsg(e)); b.disabled = false; }
}
const LG_KEY = "arc-login-fallos";
function loginEspera() { try { const d = JSON.parse(localStorage.getItem(LG_KEY) || "{}"); return d.hasta && d.hasta > Date.now() ? Math.ceil((d.hasta - Date.now()) / 1000) : 0; } catch { return 0; } }
function loginFallo() { try { const d = JSON.parse(localStorage.getItem(LG_KEY) || "{}"); const n = (d.t && Date.now() - d.t < 30 * 60000 ? d.n || 0 : 0) + 1; const esp = n >= 5 ? Math.min(15 * 60, 30 * 2 ** (n - 5)) : 0; localStorage.setItem(LG_KEY, JSON.stringify({ n, t: Date.now(), hasta: esp ? Date.now() + esp * 1000 : 0 })); } catch { } }
async function doLogin(f) {
  const w = loginEspera(); if (w) { toast(`Demasiados intentos. Espera ${w >= 60 ? Math.ceil(w / 60) + " min" : w + " s"} y vuelve a probar.`); return; }
  const b = f.querySelector("button.pri"); b.disabled = true;
  try { const email = f.email.value.trim().toLowerCase(); await q(sb.auth.signInWithPassword({ email, password: f.pw.value })); try { localStorage.removeItem(LG_KEY); } catch { } S.email = email; await afterLogin(); }
  catch (e) { if (/invalid login credentials/i.test((e && e.message) || "")) loginFallo(); toast(authMsg(e)); b.disabled = false; }
}
async function doAlta(f) {
  const email = f.email.value.trim().toLowerCase(), pw = f.pw.value, codigo = f.codigo.value.trim();
  if (pw !== f.pw2.value) { toast("Las contraseñas no coinciden"); return; }
  if (pwDebil(pw)) { toast(PW_TXT); return; }
  const b = f.querySelector("button.pri"); b.disabled = true;
  try {
    let r = await sb.auth.signUp({ email, password: pw });
    if (r.error && /already registered|already exists/i.test(r.error.message)) r = await sb.auth.signInWithPassword({ email, password: pw });
    if (r.error) throw r.error;
    if (!r.data.session) { toast("Revisa tu email para confirmar la cuenta y luego entra con tu contraseña."); b.disabled = false; return; }
    S.email = email;
    const ok = await q(sb.rpc("alta_atleta", { p_codigo: codigo }));
    if (!ok) { toast("El código no coincide con ese email. Revísalo o pídele uno nuevo a Adrián."); renderNoAccess(); return; }
    toast("¡Cuenta creada!"); await afterLogin();
  } catch (e) { toast(authMsg(e)); b.disabled = false; }
}
async function doAltaCodigo(f) {
  const b = f.querySelector("button.pri"); b.disabled = true;
  try { const ok = await q(sb.rpc("alta_atleta", { p_codigo: f.codigo.value.trim() })); if (!ok) { toast("Código no válido para este email"); b.disabled = false; return; } await afterLogin(); }
  catch (e) { toast(errMsg(e)); b.disabled = false; }
}
async function doOlvido(f) {
  const b = f.querySelector("button.pri"); b.disabled = true;
  const email = f.email.value.trim().toLowerCase();
  try { await q(sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname })); S.recEmail = email; toast("Si ese email tiene cuenta, te llegará en unos minutos."); renderLogin("codigo"); }
  catch (e) { toast(/rate|seconds|too many/i.test(e.message || "") ? "Has pedido varios emails seguidos. Espera un minuto y vuelve a intentarlo." : errMsg(e)); b.disabled = false; }
}
async function doRecCodigo(f) {
  if (f.pw.value !== f.pw2.value) { toast("Las contraseñas no coinciden"); return; }
  if (pwDebil(f.pw.value)) { toast(PW_TXT); return; }
  const b = f.querySelector("button.pri"); b.disabled = true;
  try {
    const { error } = await sb.auth.verifyOtp({ email: S.recEmail, token: f.otp.value.trim(), type: "recovery" });
    if (error) throw new Error(/expired|invalid/i.test(error.message) ? "El código no es correcto o ha caducado. Pide otro." : error.message);
    await q(sb.auth.updateUser({ password: f.pw.value })); S.recovery = false; toast("Contraseña cambiada");
    const { data } = await sb.auth.getSession(); S.email = (data.session && data.session.user.email) || S.recEmail; await afterLogin();
  } catch (e) { toast(authMsg(e)); b.disabled = false; }
}
async function doNueva(f) {
  if (f.pw.value !== f.pw2.value) { toast("Las contraseñas no coinciden"); return; }
  if (pwDebil(f.pw.value)) { toast(PW_TXT); return; }
  const b = f.querySelector("button.pri"); b.disabled = true;
  try { await q(sb.auth.updateUser({ password: f.pw.value })); S.recovery = false; toast("Contraseña cambiada"); history.replaceState(null, "", location.pathname); const { data } = await sb.auth.getSession(); S.email = (data.session && data.session.user.email) || ""; await afterLogin(); }
  catch (e) { toast(authMsg(e)); b.disabled = false; }
}

/* ================= Navegación ================= */
const CLIENT_TABS = [["hoy", "Hoy", "hoy"], ["cal", "Calendario", "cal"], ["entreno", "Entreno", "entreno"], ["nutri", "Nutrición", "nutri"], ["progreso", "Progreso", "progreso"]];
const COACH_TABS = [["inicio", "Inicio", "hoy"], ["c", "Clientes", "clientes"], ["rev", "Revisiones", "rev"], ["lib", "Librería", "lib"], ["tablon", "Comunidad", "comunidad"], ["cobros", "Cobros", "euro"], ["mas", "Perfil", "mas"]];
const isCoachHash = h => ["inicio", "c", "rev", "lib", "tablon", "cobros", "opiniones"].includes(h) || h.startsWith("rev-") || h.startsWith("c-") || h.startsWith("lib-") || h.startsWith("mz-");
function grow(t) { if (!t || t.closest("[hidden]")) return; t.style.height = "auto"; let h = t.scrollHeight; if (!t.value && t.placeholder) { t.value = t.placeholder; h = Math.max(h, t.scrollHeight); t.value = ""; } const cap = Math.max(160, Math.min(460, Math.round(window.innerHeight * .5))); t.style.height = Math.min(Math.max(h + 2, 64), cap) + "px"; t.classList.toggle("tscroll", h + 2 > cap); }
function shell(title, body, opts = {}) {
  const coach = S.me.role === "coach";
  const v = S.view; document.body.classList.toggle("is-coach", coach);
  S.backTo = coach ? ((opts.crumb || []).filter(c => c[0]).slice(-1)[0] || [null])[0] : (opts.back || null);
  if (coach) {
    const cur = v === "c" || v.startsWith("c-") ? "c" : v.startsWith("lib") ? "lib" : v.startsWith("rev") ? "rev" : v;
    const crumb = opts.crumb || [[null, title]];
    $("#app").innerHTML = `<header class="hnav"><a class="hlogo" href="#inicio" aria-label="Inicio"><img src="./icon-192.png" alt=""></a>
    <nav class="hmenu" aria-label="Secciones">${COACH_TABS.filter(t => t[0] !== "mas").map(([k, l, i]) => `<button data-act="go" data-h="${k}" aria-current="${cur === k}">${ICON[i]}<span>${l}</span>${k === "rev" && S.rvN ? `<i class="nbdg">${S.rvN}</i>` : ""}</button>`).join("")}</nav>
    <span class="grow"></span><button class="hme" data-act="go" data-h="mas" aria-label="Tu perfil" aria-current="${cur === "mas"}">${avatar(S.me.nombre || "A", "dark", S.me.role === "client" ? S.me.cid : null)}</button></header>
    <div class="crumb"><div class="crumbin">${S.backTo ? `<button class="cback" data-act="go-back" aria-label="Volver">‹</button>` : ""}${crumb.map(([h, l, av], k) => `${k ? `<span class="sep">/</span>` : ""}${h ? `<a href="#${esc(h)}">${esc(l)}</a>` : `<b>${av ? avatar(l, "xs") : ""}${esc(l)}</b>`}`).join("")}${opts.sub ? `<span class="csub">${esc(opts.sub)}</span>` : ""}<span class="grow"></span>${opts.right || ""}</div></div>
    <main class="wide" id="main">${body}</main>`;
  } else {
    if (S.needCom && v === "comienzo") { opts = { ...opts, noTabs: true, lock: true, right: `<span class="tright"><button class="lnkb" data-act="logout">Salir</button></span>` }; }
    const tabs = CLIENT_TABS; const cur = v.split("-")[0];
    const nb = (S.tab && S.tab.n) || 0; const right = opts.lock ? opts.right : !opts.back ? `<span class="tright"><button class="bell" data-act="go" data-h="tablon" aria-label="Comunidad${nb ? ", " + nb + " publicaciones nuevas" : ""}">${ICON.bell}${nb ? `<i>${nb > 9 ? "9+" : nb}</i>` : ""}</button><button class="back" data-act="go" data-h="mas" aria-label="Tu perfil">${avatar(S.me.nombre, "", S.me.role === "client" ? S.me.cid : null)}</button></span>` : (opts.right || "");
    $("#app").innerHTML = `<header class="top">${opts.back ? `<button class="back" data-act="go" data-h="${esc(opts.back)}" aria-label="Volver">←</button>` : `<img src="./logo.jpg" alt="">`}${opts.brand ? `<div class="brand"><b>Adrián Rodríguez</b><span>Coaching</span></div>` : `<h1>${esc(title)}${opts.sub ? `<div class="sub">${esc(opts.sub)}</div>` : ""}</h1>`}${right}</header>
    <main id="main">${body}</main>
    ${opts.noTabs ? "" : `<nav class="tabs" style="grid-template-columns:repeat(${tabs.length},1fr)" aria-label="Secciones">${tabs.map(([k, l, i]) => `<button data-act="go" data-h="${k}" aria-current="${cur === k}">${ICON[i]}<span>${l}</span></button>`).join("")}</nav>`}`;
  }
  if (S.lastView !== v) { const m = $("#main"); if (m) m.classList.add("pgin"); S.lastView = v; }
  if (!opts.keepScroll && !S.keepScroll) window.scrollTo(0, 0);
  requestAnimationFrame(() => { document.querySelectorAll("#app textarea").forEach(grow); document.querySelectorAll('#app [aria-current="true"],#app [aria-selected="true"],#app .tabs .on').forEach(r => { const p = r.parentElement; if (p && p.classList.contains("rail") && S.railX != null) { p.scrollLeft = S.railX; S.railX = null; return; } if (p && p.scrollWidth > p.clientWidth + 4) { const pr = p.getBoundingClientRect(), rr = r.getBoundingClientRect(), c = (rr.left + rr.right) / 2; if (c < pr.left) p.scrollLeft += rr.left - pr.left - 12; else if (c > pr.right) p.scrollLeft += rr.right - pr.right + 12; } }); });
}
function loading(title) { shell(title, `<div class="empty">Cargando…</div>`); }
async function route() {
  if (!location.hash.startsWith("#a-")) { keepAwake(false); if (RT.end) restStop(); }
  offBanner(); if (navigator.onLine && offQ().length) offFlush();
  if (["legal", "privacidad"].includes(location.hash.slice(1))) return renderLegal(location.hash.slice(1));
  if (S.gate) return renderConsent();
  if (!S.me) { const h0 = location.hash.slice(1); if (h0 === "empezar") renderEmpezar(); else if (document.body.classList.contains("pub")) { document.body.classList.remove("pub"); renderLogin(); } return; }
  if (location.hash === "#empezar") { renderEmpezar(); return; }
  document.body.classList.remove("pub");
  const coach = S.me.role === "coach";
  let h = location.hash.slice(1) || (coach ? "inicio" : "hoy");
  if (!coach && isCoachHash(h) && h !== "tablon") h = "hoy"; // la vista de entrenador no existe para clientes
  if (coach && !isCoachHash(h) && h !== "mas" && h !== "legal" && h !== "privacidad") h = "inicio";
  S.view = h;
  try {
    if (coach) {
      if (h.startsWith("mz-")) return await viewMeso(h);
      if (h.startsWith("c-")) return await viewCoachClient(decodeURIComponent(h.slice(2)));
      if (h === "c") return await viewCoachList();
      if (h === "rev") return await viewRev();
      if (h.startsWith("rev-")) return await viewRevCli(decodeURIComponent(h.slice(4)));
      if (h === "lib") return await viewLib();
      if (h.startsWith("lib-w-")) return await viewLibWorkout(h.slice(6));
      if (h.startsWith("lib-p-")) return await viewLibProgram(h.slice(6));
      if (h.startsWith("lib-r-")) return await viewLibRecipe(h.slice(6));
      if (h === "mas") return await viewMas();
      if (h === "tablon") return await viewTablonCoach();
      if (h === "opiniones") { location.hash = "c"; return; }
      if (h === "cobros") return await viewCobros();
      return await viewInicio();
    }
    if (S.needCom && h !== "comienzo") { location.hash = "comienzo"; return; }
    if (h !== "tablon") await tablonUnread();
    if (h === "tablon") return await viewTablon();
    if (h === "comienzo") return await viewComienzo();
    if (h === "cal") return await (viewCal2());
    if (h === "entreno") return await viewEntreno();
    if (h.startsWith("a-")) return await viewWorkout(h.slice(2));
    if (h === "nutri") return await viewNutri();
    if (h === "progreso") return await viewProgreso();
    if (h === "informes") return await viewInformes();
    if (h.startsWith("informe-")) return await viewInforme(decodeURIComponent(h.slice(8)));
    if (h === "mas") return await viewMas();
    return await viewHoy();
  } catch (e) { shell("Error", `<div class="banner">${esc(errMsg(e))}</div><button class="btn" data-act="reload">Reintentar</button>`); }
}
/* ================= Navegación fluida: gestos ================= */
// Cerrar hojas con animación
function closeSheet() {
  const sh = document.querySelector("#modal-root .sheet"); if (!sh) return;
  const ov = sh.parentElement; sh.style.transition = "transform .2s cubic-bezier(.2,.8,.2,1)"; sh.style.transform = "translateY(105%)";
  ov.style.transition = "opacity .2s"; ov.style.opacity = "0"; setTimeout(() => { if (document.querySelector("#modal-root .sheet") === sh) sheet(""); }, 190);
}
// Teclado del móvil: la hoja se ajusta a la parte visible y el campo activo queda a la vista
(() => {
  const vv = window.visualViewport; if (!vv) return;
  const set = () => { const r = document.documentElement.style; r.setProperty("--vvh", vv.height + "px"); r.setProperty("--vvt", vv.offsetTop + "px"); };
  vv.addEventListener("resize", set); vv.addEventListener("scroll", set); set();
})();
document.addEventListener("focusin", ev => {
  const el = ev.target; if (!el || !el.matches || !el.matches("input:not([type=radio]):not([type=checkbox]),textarea,select")) return;
  const sh = el.closest("#modal-root .sheet"); if (!sh) return;
  setTimeout(() => { const a = sh.getBoundingClientRect(), b = el.getBoundingClientRect(); const fondo = a.bottom - 84; if (b.bottom > fondo || b.top < a.top + 60) sh.scrollBy({ top: b.bottom > fondo ? b.bottom - fondo + 12 : b.top - a.top - 72, behavior: "smooth" }); }, 320);
});
// Arrastrar hacia abajo para cerrar una hoja
(() => {
  let g = null;
  document.addEventListener("touchstart", ev => {
    const sh = ev.target.closest && ev.target.closest("#modal-root .sheet"); if (!sh || ev.touches.length !== 1) return;
    if (ev.target.closest("textarea")) return;
    if (ev.target.closest("input,select,[data-drag],.scale,.tpick,.prows,.tbl,.heat")) { const r = sh.getBoundingClientRect(); if (ev.touches[0].clientY - r.top > 64) return; }
    const t = ev.touches[0]; g = { sh, y0: t.clientY, x0: t.clientX, t0: Date.now(), dy: 0, on: false, top: sh.scrollTop <= 0, head: t.clientY - sh.getBoundingClientRect().top < 64 };
  }, { passive: true });
  document.addEventListener("touchmove", ev => {
    if (!g) return; const t = ev.touches[0]; const dy = t.clientY - g.y0, dx = t.clientX - g.x0;
    if (!g.on) { if (dy > 6 && Math.abs(dy) > Math.abs(dx) * 1.2 && (g.head || (g.top && g.sh.scrollTop <= 0))) { g.on = true; g.sh.style.transition = "none"; } else if (Math.abs(dy) > 10 || Math.abs(dx) > 10) { g = null; return; } else return; }
    g.dy = Math.max(0, dy); const k = g.dy < 0 ? 0 : g.dy; g.sh.style.transform = `translateY(${k}px)`; g.sh.parentElement.style.opacity = String(Math.max(.35, 1 - k / 600));
    if (ev.cancelable) ev.preventDefault();
  }, { passive: false });
  document.addEventListener("touchend", () => {
    if (!g) return; const s = g; g = null; if (!s.on) return;
    const v = s.dy / Math.max(1, Date.now() - s.t0);
    if (s.dy > 120 || (v > .55 && s.dy > 40)) closeSheet();
    else { s.sh.style.transition = "transform .22s cubic-bezier(.2,.8,.2,1)"; s.sh.style.transform = ""; s.sh.parentElement.style.transition = "opacity .2s"; s.sh.parentElement.style.opacity = ""; }
  });
})();
// Volver atrás deslizando desde el borde izquierdo (como en iPhone)
function goBack() {
  if (document.querySelector("#modal-root .sheet")) { closeSheet(); return; }
  if (S.backTo) { location.hash = S.backTo; return; }
}
(() => {
  let g = null; let tip = null;
  document.addEventListener("touchstart", ev => {
    if (ev.touches.length !== 1 || document.querySelector("#modal-root .sheet") || !S.backTo) return;
    const t = ev.touches[0]; if (t.clientX > 24) return; g = { x0: t.clientX, y0: t.clientY, dx: 0, on: false };
  }, { passive: true });
  document.addEventListener("touchmove", ev => {
    if (!g) return; const t = ev.touches[0]; const dx = t.clientX - g.x0, dy = t.clientY - g.y0;
    if (!g.on) { if (dx > 8 && Math.abs(dx) > Math.abs(dy) * 1.5) { g.on = true; tip = document.createElement("div"); tip.className = "backtip"; tip.innerHTML = "‹"; document.body.appendChild(tip); } else if (Math.abs(dy) > 10) { g = null; return; } else return; }
    g.dx = Math.max(0, dx); const p = Math.min(1, g.dx / 90); tip.style.transform = `translate(${Math.min(70, g.dx * .6) - 40}px,-50%) scale(${.7 + p * .3})`; tip.style.opacity = String(p); tip.classList.toggle("go", p >= 1);
    const m = $("#main"); if (m) { m.style.transition = "none"; m.style.transform = `translateX(${Math.min(60, g.dx * .25)}px)`; }
    if (ev.cancelable) ev.preventDefault();
  }, { passive: false });
  document.addEventListener("touchend", () => {
    if (!g) return; const s = g; g = null; const m = $("#main");
    if (tip) { tip.remove(); tip = null; }
    if (m) { m.style.transition = "transform .2s"; m.style.transform = ""; }
    if (s.on && s.dx >= 90) goBack();
  });
})();
// Botón atrás de Android / gesto del navegador: si hay una hoja abierta, solo la cierra
S.navIdx = 0; try { history.replaceState({ i: 0 }, ""); } catch { }
window.addEventListener("hashchange", () => {
  const st = history.state;
  if (S.skipNext) { S.skipNext = false; S.skipRoute = true; return; }
  if (st && typeof st.i === "number") { // viaje por el historial (atrás/adelante)
    if (st.i < S.navIdx && document.querySelector("#modal-root .sheet")) { closeSheet(); S.skipNext = true; S.skipRoute = true; history.forward(); return; }
    S.navIdx = st.i;
  } else { S.navIdx++; try { history.replaceState({ i: S.navIdx }, ""); } catch { } }
}, true);
window.addEventListener("hashchange", () => { if (S.skipRoute) { S.skipRoute = false; return; } route(); });

/* ================= Cliente: datos ================= */
async function getPlan() {
  if (S.plan) return S.plan;
  const rows = await q(sb.from("plans").select("objetivo,bloques,habitos,nutricion,progreso_visible").limit(1));
  S.plan = rows[0] || { bloques: [], habitos: [], objetivo: "", progreso_visible: ["peso", "fuerza", "medidas", "fotos", "bienestar", "tests"] };
  return S.plan;
}
function weekNow(plan, d = today()) { for (const b of plan.bloques || []) { const w = (b.semanas || []).find(s => s.inicio <= d && d <= s.fin); if (w) return { ...w, bloque: b.nombre }; } return null; }
const getAsig = async (from, to) => (await q(sb.from("assignments").select("*").gte("fecha", from).lte("fecha", to).order("fecha").order("orden"))).filter(yaVisible);
const semTxt = n => { const m = /^S(\d+)$/i.exec(String(n || "").trim()); return m ? "Semana " + m[1] : String(n || ""); };
/* ===== Tareas atrasadas: caducan solas según el tipo y se pueden marcar como «No lo hice» con motivo ===== */
const SKIP_M = [["tiempo", "Sin tiempo"], ["molestia", "Molestia o dolor"], ["enfermo", "Enfermo"], ["viaje", "De viaje"], ["otro", "Otro motivo"]];
const skipTxt = r => { const s = (r || {}); if (!s.saltado) return ""; return ((SKIP_M.find(m => m[0] === s.motivo) || [])[1] || "Sin motivo") + (s.nota ? " · " + s.nota : ""); };
const esSaltada = x => !!(x && x.resultado && x.resultado.saltado);
// Qué se sigue mostrando como pendiente de días anteriores
function sigueAtrasada(x, t, asig) {
  if (x.hecho || x.fecha >= t || x.tipo === "nota" || esSaltada(x)) return false;
  const d = daysBetween(x.fecha, t);
  if (x.tipo === "formulario") return false; // el cuestionario de un día pasado ya no tiene sentido
  if (["peso", "fotos", "medidas"].includes(x.tipo)) return d <= 3 && !asig.some(y => y.tipo === x.tipo && y.fecha === t); // si hay una de hoy, vale la de hoy
  return d <= 3; // entrenos, cardio y tareas: 3 días y pasan solos a «no hecho»
}
function openSkip(id) {
  sheet(`<h2>¿Qué ha pasado?</h2><p class="small muted" style="margin:-4px 0 0">No pasa nada. Se lo cuento a Adrián para que ajuste lo que haga falta y se quita de tu lista.</p>
  <form id="f-skip" data-id="${esc(id)}" style="display:flex;flex-direction:column;gap:12px"><div class="skipm">${SKIP_M.map(([k, l], i) => `<label><input type="radio" name="motivo" value="${k}" ${i ? "" : ""} required><span>${l}</span></label>`).join("")}</div>
  <div class="f"><label for="sk-n">Cuéntale algo más <span class="opt-l">opcional</span></label><textarea id="sk-n" name="nota" maxlength="300" rows="2" placeholder="Por ejemplo, me molestaba la rodilla al bajar escaleras"></textarea></div>
  <button class="btn pri block">Quitar de mi lista</button><button type="button" class="btn ghost block" data-act="close">Cancelar</button></form>`);
}
async function saveSkip(f) {
  const motivo = f.motivo.value; if (!motivo) { toast("Elige un motivo"); return; }
  const nota = f.nota.value.trim(); if (motivo === "molestia" && !nota) { toast("Cuéntale dónde te molesta"); f.nota.focus(); return; }
  const b = f.querySelector("button.pri"); b.disabled = true;
  try { await q(sb.rpc("completar_asignacion", { p_id: f.dataset.id, p_hecho: false, p_respuesta: nota, p_resultado: { saltado: true, motivo, nota, el: new Date().toISOString() } })); sheet(""); toast("Hecho. Adrián ya lo sabe"); route(); }
  catch (e) { toast(errMsg(e)); b.disabled = false; }
}
function asigRow(x) {
  const t = today(); const late = !x.hecho && x.fecha < t;
  const h = x.tipo === "workout" ? `data-act="go" data-h="a-${esc(x.id)}"` : `data-act="item" data-id="${esc(x.id)}"`;
  const n = x.tipo === "workout" ? ((x.contenido && x.contenido.ejercicios) || []).length : 0;
  const sub = [TIPOS[x.tipo], n ? n + " ejercicios" : "", x.fecha !== t ? (late ? "era para el " : "") + fdate(x.fecha, { weekday: "short", day: "numeric", month: "short" }) : ""].filter(Boolean).join(" · ");
  const btn = x.fecha > t && !["workout", "cardio", "nota"].includes(x.tipo) ? "Ver" : { workout: "Empezar", nota: "Leer", peso: "Apuntar", fotos: "Subir", medidas: "Medir", formulario: "Rellenar" }[x.tipo] || (late ? "Pendiente" : "Abrir");
  const tst = x.tipo === "workout" && !x.hecho && (testsDe(x.contenido).length || /\btest\b/i.test(x.titulo || ""));
  return `<button class="it${tst ? " ittest" : ""}" ${h}><span class="itl"><i class="dot dot-${esc(x.tipo)}"></i><span>${tst ? TEST_BADGE + " " : ""}<b>${esc(x.titulo)}</b><br><span class="tiny muted">${esc(sub)}</span></span></span>${x.hecho ? `<span class="done">${x.tipo === "nota" ? "Leído ✓" : "Hecho ✓"}</span>` : `<span class="chip ${late && x.tipo !== "nota" ? "warn" : "acc"}">${btn}</span>`}</button>`;
}

/* ================= Cobros (todos los clientes) ================= */
const PER = { mensual: 1, trimestral: 3, semestral: 6, anual: 12, "pago único": 0 };
const addMonths = (d, n) => { const x = parseD(d); const day = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + n); const last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(); x.setDate(Math.min(day, last)); return iso(x); };
const eur = v => v == null || v === "" ? "—" : Number(v).toLocaleString("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: Number(v) % 1 ? 2 : 0 });
async function viewCobros() {
  loading("Cobros"); const t = today(); const m0 = t.slice(0, 7) + "-01", m1 = iso(new Date(+t.slice(0, 4), +t.slice(5, 7), 0));
  const [cl, pays] = await Promise.all([q(sb.from("clients").select("id,nombre,estado,ficha").is("archivado_en", null).order("nombre")), q(sb.from("payments").select("*").order("fecha", { ascending: false }).limit(300))]);
  S.coach.cobCl = cl;
  const act = cl.filter(c => c.estado !== "baja");
  const rows = act.map(c => { const p = (c.ficha || {}).pago || {}; const last = pays.find(x => x.client_id === c.id); return { c, p, last, prox: p.proximoCobro || "" }; });
  const venc = rows.filter(r => r.prox && r.prox < t && num(r.p.cuota));
  const semana = rows.filter(r => r.prox && r.prox >= t && r.prox <= addDays(t, 7));
  const cobradoMes = pays.filter(x => x.fecha >= m0 && x.fecha <= m1).reduce((a, x) => a + (+x.importe || 0), 0);
  const pendMes = rows.filter(r => r.prox && r.prox <= m1 && num(r.p.cuota)).reduce((a, r) => a + num(r.p.cuota), 0);
  const mrr = rows.reduce((a, r) => { const k = PER[r.p.periodicidad || "mensual"]; return a + (k && num(r.p.cuota) ? num(r.p.cuota) / k : 0); }, 0);
  const st = r => !r.prox ? `<span class="chip">Sin fecha</span>` : r.prox < t ? `<span class="chip bad">Vencido · ${esc(fdate(r.prox, { day: "numeric", month: "short" }))}</span>` : r.prox <= addDays(t, 7) ? `<span class="chip warn">${r.prox === t ? "Hoy" : esc(fdate(r.prox, { weekday: "short", day: "numeric", month: "short" }))}</span>` : `<span class="chip ok">${esc(fdate(r.prox, { day: "numeric", month: "short" }))}</span>`;
  const orden = [...rows].sort((a, b) => (a.prox || "9999").localeCompare(b.prox || "9999"));
  shell("Cobros", `<div class="pghead"><h1 class="ptitle">Cobros</h1><button class="btn pri" data-act="pay-new">+ Registrar pago</button></div>
  <div class="kpis cob"><div class="ktile"><span>Cobrado este mes</span><b>${eur(cobradoMes)}</b><em>${(n => n === 1 ? "1 pago" : n + " pagos")(pays.filter(x => x.fecha >= m0).length)}</em></div><div class="ktile"><span>Pendiente este mes</span><b>${eur(pendMes)}</b><em>${(n => n === 1 ? "1 cobro" : n + " cobros")(rows.filter(r => r.prox && r.prox <= m1 && num(r.p.cuota)).length)}</em></div><div class="ktile ${venc.length ? "hot" : ""}"><span>Vencidos</span><b>${venc.length}</b><em>${venc.length ? eur(venc.reduce((a, r) => a + num(r.p.cuota), 0)) : "Todo al día"}</em></div><div class="ktile"><span>Ingreso mensual</span><b>${eur(Math.round(mrr))}</b><em>estimado con las cuotas</em></div></div>
  <div class="card flat"><h2 class="hh" style="padding:16px 20px 12px;margin:0">${ICON.clientes}Clientes y próximos cobros <span class="cnt">${act.length}</span></h2><div class="tbl"><table class="htable cobt"><thead><tr><th>Cliente</th><th class="n">Cuota</th><th>Periodicidad</th><th>Método</th><th>Próximo cobro</th><th>Último pago</th><th></th></tr></thead><tbody>
  ${orden.map(r => `<tr><td><span class="feedn">${avatar(r.c.nombre, "sm", r.c.id)}<a class="lnk" href="#c-${esc(encodeURIComponent(r.c.id))}">${esc(r.c.nombre)}</a></span></td><td class="n"><b>${num(r.p.cuota) ? eur(r.p.cuota) : "—"}</b></td><td>${esc(cap(r.p.periodicidad || "mensual"))}</td><td>${esc(r.p.metodo || "—")}</td><td>${st(r)}</td><td class="tiny muted">${r.last ? `${esc(fdate(r.last.fecha, { day: "numeric", month: "short" }))} · ${eur(r.last.importe)}` : "—"}</td><td class="n"><div class="row" style="flex-wrap:nowrap;gap:6px;justify-content:flex-end"><button class="btn sm ${r.prox && r.prox <= addDays(t, 7) ? "pri" : ""}" data-act="pay-new" data-cid="${esc(r.c.id)}">Cobrado</button><button class="btn sm ghost" data-act="pay-cfg" data-cid="${esc(r.c.id)}">Editar</button></div></td></tr>`).join("") || `<tr><td colspan="7" class="muted">Sin clientes activos.</td></tr>`}</tbody></table></div></div>
  <div class="card flat"><h2 class="hh" style="padding:16px 20px 12px;margin:0">${ICON.doc}Historial de pagos <span class="cnt">${pays.length}</span></h2><div class="tbl"><table class="htable payh"><thead><tr><th>Fecha</th><th>Cliente</th><th>Concepto</th><th>Método</th><th class="n">Importe</th><th></th></tr></thead><tbody>
  ${pays.slice(0, 80).map(x => `<tr><td>${esc(fdate(x.fecha, { day: "numeric", month: "short", year: "numeric" }))}</td><td>${esc(clientName(x.client_id))}</td><td>${esc(x.concepto || "—")}</td><td>${esc(x.metodo || "—")}</td><td class="n"><b>${eur(x.importe)}</b></td><td class="n"><button class="btn ghost sm" data-act="pay-del" data-id="${esc(x.id)}" aria-label="Borrar pago">✕</button></td></tr>`).join("") || `<tr><td colspan="6" class="muted">Aún no has registrado pagos.</td></tr>`}</tbody></table></div></div>`, { crumb: [[null, "Cobros"]] });
}
function payForm(cid) {
  const cl = S.coach.cobCl || []; const c = cl.find(x => x.id === cid); const p = ((c || {}).ficha || {}).pago || {};
  const k = PER[p.periodicidad || "mensual"]; const nx = p.proximoCobro && k ? addMonths(p.proximoCobro, k) : "";
  sheet(`<h2>Registrar pago</h2><form id="f-pay" class="sform"><div class="f"><label for="py-c">Cliente</label><select id="py-c" name="cid" required data-act-change="pay-cli">${cl.filter(x => x.estado !== "baja").map(x => `<option value="${esc(x.id)}" ${x.id === cid ? "selected" : ""}>${esc(x.nombre)}</option>`).join("")}</select></div>
  <div class="grid2"><div class="f"><label for="py-i">Importe (€)</label><input id="py-i" name="importe" inputmode="decimal" required value="${esc(p.cuota ?? "")}"></div><div class="f"><label for="py-f">Fecha</label><input id="py-f" name="fecha" type="date" required value="${today()}"></div></div>
  <div class="grid2"><div class="f"><label for="py-m">Método</label><input id="py-m" name="metodo" value="${esc(p.metodo || "")}" placeholder="Bizum, transferencia…" list="py-ml"><datalist id="py-ml"><option value="Bizum"><option value="Transferencia"><option value="Efectivo"><option value="Tarjeta"><option value="PayPal"></datalist></div><div class="f"><label for="py-k">Concepto</label><input id="py-k" name="concepto" value="${esc(cap(p.periodicidad || "mensual"))} ${esc(new Date().toLocaleDateString("es-ES", { month: "long" }))}"></div></div>
  <label class="chkrow"><input type="checkbox" name="avanzar" ${k ? "checked" : ""}><span><b>Pasar el próximo cobro${nx ? " al " + esc(fdate(nx, { day: "numeric", month: "long" })) : ""}</b><small>Según su periodicidad (${esc(p.periodicidad || "mensual")})</small></span></label>
  <button class="btn pri block">Guardar pago</button><button type="button" class="btn ghost" data-act="close">Cancelar</button></form>`);
}
async function savePay(f) {
  const cid = f.cid.value; const imp = num(f.importe.value); if (imp == null || imp <= 0) { toast("Escribe el importe"); return; }
  const c = (S.coach.cobCl || []).find(x => x.id === cid) || {}; const ficha = c.ficha || {}; const p = ficha.pago || {};
  try { await q(sb.from("payments").insert({ client_id: cid, fecha: f.fecha.value, importe: imp, metodo: f.metodo.value.trim(), concepto: f.concepto.value.trim() }));
    const k = PER[p.periodicidad || "mensual"];
    if (f.avanzar.checked && k) { const base = p.proximoCobro || f.fecha.value; await q(sb.from("clients").update({ ficha: { ...ficha, pago: { ...p, metodo: p.metodo || f.metodo.value.trim(), cuota: p.cuota ?? imp, proximoCobro: addMonths(base, k) } } }).eq("id", cid)); }
    sheet(""); toast("Pago registrado"); viewCobros();
  } catch (e) { toast(errMsg(e)); }
}
function payCfg(cid) {
  const c = (S.coach.cobCl || []).find(x => x.id === cid); if (!c) return; const p = (c.ficha || {}).pago || {};
  sheet(`<h2>Cuota de ${esc(c.nombre)}</h2><form id="f-paycfg" class="sform" data-cid="${esc(cid)}"><div class="grid2"><div class="f"><label for="pc-c">Cuota (€)</label><input id="pc-c" name="cuota" inputmode="decimal" value="${esc(p.cuota ?? "")}"></div><div class="f"><label for="pc-p">Periodicidad</label><select id="pc-p" name="periodicidad">${Object.keys(PER).map(k => `<option value="${k}" ${(p.periodicidad || "mensual") === k ? "selected" : ""}>${cap(k)}</option>`).join("")}</select></div></div>
  <div class="grid2"><div class="f"><label for="pc-m">Método</label><input id="pc-m" name="metodo" value="${esc(p.metodo || "")}" placeholder="Bizum, transferencia…"></div><div class="f"><label for="pc-x">Próximo cobro</label><input id="pc-x" name="proximoCobro" type="date" value="${esc(p.proximoCobro || "")}"></div></div>
  <button class="btn pri block">Guardar</button><button type="button" class="btn ghost" data-act="close">Cancelar</button></form>`);
}
async function savePayCfg(f) {
  const cid = f.dataset.cid; const c = (S.coach.cobCl || []).find(x => x.id === cid) || {}; const ficha = c.ficha || {};
  const pago = { ...(ficha.pago || {}), cuota: num(f.cuota.value), periodicidad: f.periodicidad.value, metodo: f.metodo.value.trim(), proximoCobro: f.proximoCobro.value };
  try { await q(sb.from("clients").update({ ficha: { ...ficha, pago } }).eq("id", cid)); sheet(""); toast("Cuota guardada"); viewCobros(); } catch (e) { toast(errMsg(e)); }
}

/* ================= Comunidad: tablón de Adrián ================= */
const POST_T = { pildora: ["Píldora educativa", "💡"], enlace: ["Enlace recomendado", "🔗"], motivacion: ["Motivación", "🔥"], aviso: ["Aviso", "📣"] };
const linkify = t => esc(t).replace(/https:\/\/[^\s<]+/g, u => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u.length > 48 ? u.slice(0, 45) + "…" : u}</a>`);
function postCard(p, o = {}) {
  const [tl, ic] = POST_T[p.tipo] || POST_T.pildora; const u = safeUrl(p.url);
  return `<article class="post t-${esc(p.tipo)}${p.fijado ? " pin" : ""}${o.nuevo ? " nuevo" : ""}">
    <header class="ph"><span class="pic">${ic}</span><span class="grow"><span class="ptl">${esc(tl)}${p.fijado ? ` · <b>Fijado</b>` : ""}</span><span class="pdt">${esc(o.fecha || relTime(p.publicar_en))}</span></span>${o.nuevo ? `<span class="pnew">Nuevo</span>` : ""}${o.right || ""}</header>
    <h3>${esc(p.titulo)}</h3>${p.cuerpo ? `<div class="pbody">${linkify(p.cuerpo)}</div>` : ""}
    ${u ? `<a class="plink" href="${esc(u)}" target="_blank" rel="noopener noreferrer"><span>${esc(u.replace(/^https:\/\/(www\.)?/, "").split("/")[0])}</span><b>Abrir enlace ↗</b></a>` : ""}
    ${o.foot || ""}</article>`;
}
const REACTS = ["👍", "❤️", "🔥", "💪", "👏", "😂"];
const reactCount = rows => { const m = {}; (rows || []).forEach(r => { (m[r.post_id] = m[r.post_id] || {})[r.emoji] = (m[r.post_id] || {})[r.emoji] ? m[r.post_id][r.emoji] + r.n : r.n; }); return m; };
function reactBar(pid, cnt = {}, mine = new Set(), interactive = true, names = {}) {
  const list = interactive ? REACTS : REACTS.filter(e => cnt[e]);
  if (!list.length) return `<span class="tiny muted">Sin reacciones todavía</span>`;
  return `<div class="reacts">${list.map(e => { const n = cnt[e] || 0; const on = mine.has(e);
    return interactive ? `<button type="button" class="rx${on ? " on" : ""}${n ? " has" : ""}" data-act="post-react" data-id="${esc(pid)}" data-e="${e}" aria-pressed="${on}" aria-label="Reaccionar ${e}${n ? ", " + n : ""}"><span>${e}</span><b>${n || ""}</b></button>`
      : `<span class="rx has" title="${esc((names[e] || []).join(", "))}"><span>${e}</span><b>${n}</b></span>`; }).join("")}</div>`;
}
// ---- Cliente
async function tablonUnread(force) {
  if (!S.me || S.me.role === "coach" || !S.me.cid) return 0;
  if (!force && S.tab && Date.now() - S.tab.t < 60000) return S.tab.n;
  try { const [ps, rs] = await Promise.all([q(sb.from("posts").select("id").lte("publicar_en", new Date().toISOString()).order("publicar_en", { ascending: false }).limit(60)), q(sb.from("post_reads").select("post_id"))]);
    const leidos = new Set(rs.map(r => r.post_id)); S.tab = { t: Date.now(), n: ps.filter(p => !leidos.has(p.id)).length }; } catch { S.tab = { t: Date.now(), n: 0 }; }
  return S.tab.n;
}
async function viewTablon() {
  loading("Comunidad");
  const [ps, rs, mine] = await Promise.all([q(sb.from("posts").select("*").lte("publicar_en", new Date().toISOString()).order("publicar_en", { ascending: false }).limit(60)), q(sb.from("post_reads").select("post_id")), q(sb.from("post_reactions").select("post_id,emoji")).catch(() => [])]);
  const cnt = reactCount(ps.length ? await q(sb.rpc("reacciones_posts", { p_ids: ps.map(p => p.id) })).catch(() => []) : []);
  const M = {}; mine.forEach(r => (M[r.post_id] = M[r.post_id] || new Set()).add(r.emoji));
  const R = new Set(rs.map(r => r.post_id)); const orden = [...ps.filter(p => p.fijado), ...ps.filter(p => !p.fijado)];
  const opc = await opHoy().catch(() => "");
  shell("Comunidad", `<p class="small muted" style="margin:0">Píldoras, recursos y avisos de Adrián para todo el equipo. Las reacciones son anónimas: solo se ve cuántas hay.</p>
  ${opc}
  ${orden.length ? orden.map(p => postCard(p, { nuevo: !R.has(p.id), foot: `<footer class="pf2">${reactBar(p.id, cnt[p.id], M[p.id])}</footer>` })).join("") : `<div class="card empty">Aún no hay publicaciones. Cuando Adrián comparta algo aparecerá aquí.</div>`}`, { back: "hoy", noTabs: true });
  const nuevos = ps.filter(p => !R.has(p.id)).map(p => ({ post_id: p.id, client_id: S.me.cid }));
  if (nuevos.length) { try { await q(sb.from("post_reads").upsert(nuevos, { onConflict: "post_id,client_id", ignoreDuplicates: true })); } catch { } }
  S.tab = { t: Date.now(), n: 0 };
}
async function postReact(b) {
  const on = b.getAttribute("aria-pressed") !== "true"; const n0 = +(b.querySelector("b").textContent || 0); const n = Math.max(0, n0 + (on ? 1 : -1));
  b.setAttribute("aria-pressed", on); b.classList.toggle("on", on); b.classList.toggle("has", n > 0); b.querySelector("b").textContent = n || "";
  try { if (on) await q(sb.from("post_reactions").insert({ post_id: b.dataset.id, client_id: S.me.cid, emoji: b.dataset.e }));
    else await q(sb.from("post_reactions").delete().eq("post_id", b.dataset.id).eq("client_id", S.me.cid).eq("emoji", b.dataset.e));
  } catch (e) { toast(errMsg(e)); b.setAttribute("aria-pressed", !on); b.classList.toggle("on", !on); b.querySelector("b").textContent = n0 || ""; }
}
async function tablonHoy() { // bloque para «Hoy»: fijados + lo no leído
  try { const [ps, rs] = await Promise.all([q(sb.from("posts").select("*").lte("publicar_en", new Date().toISOString()).order("publicar_en", { ascending: false }).limit(20)), q(sb.from("post_reads").select("post_id"))]);
    const L = new Set(rs.map(r => r.post_id)); const nuevos = ps.filter(p => !L.has(p.id)); const fij = ps.filter(p => p.fijado && L.has(p.id));
    const show = [...nuevos.slice(0, 2), ...fij.slice(0, Math.max(0, 1 - nuevos.length))];
    if (!ps.length) return "";
    return `<section class="card tbh"><h2 class="hh">${ICON.comunidad}Comunidad ${nuevos.length ? `<span class="pnew">${nuevos.length} nuevo${nuevos.length > 1 ? "s" : ""}</span>` : ""}<span class="grow"></span><a href="#tablon" class="tiny">Ver todo</a></h2>
    ${show.length ? show.map(p => `<button class="tbi" data-act="go" data-h="tablon"><span class="pic">${(POST_T[p.tipo] || POST_T.pildora)[1]}</span><span class="grow"><b>${esc(p.titulo)}</b><span class="tiny muted">${esc((POST_T[p.tipo] || POST_T.pildora)[0])} · ${esc(relTime(p.publicar_en))}</span></span>${L.has(p.id) ? "" : `<i class="ndot"></i>`}</button>`).join("") : `<button class="tbi" data-act="go" data-h="tablon"><span class="grow tiny muted">Estás al día. Toca para ver todas las publicaciones.</span></button>`}</section>`;
  } catch { return ""; }
}
// ---- Entrenador
async function viewTablonCoach() {
  loading("Comunidad");
  const [ps, rs, cl, rx] = await Promise.all([q(sb.from("posts").select("*").order("publicar_en", { ascending: false }).limit(200)), q(sb.from("post_reads").select("post_id,client_id")), loadClients(), q(sb.from("post_reactions").select("post_id,client_id,emoji")).catch(() => [])]);
  const act = cl.filter(c => c.estado === "activo" && c.user_id); const ahora = new Date().toISOString();
  const st = p => { const r = rs.filter(x => x.post_id === p.id); const dest = p.para && p.para.length ? act.filter(c => p.para.includes(c.id)) : act; const cnt = {}, names = {}; rx.filter(x => x.post_id === p.id).forEach(x => { cnt[x.emoji] = (cnt[x.emoji] || 0) + 1; (names[x.emoji] = names[x.emoji] || []).push(clientName(x.client_id)); }); return { vistos: r.length, total: dest.length, cnt, names }; };
  const prog = ps.filter(p => p.publicar_en > ahora), pub = ps.filter(p => p.publicar_en <= ahora);
  const orden = [...pub.filter(p => p.fijado), ...pub.filter(p => !p.fijado)];
  const card = p => { const s = st(p); const prx = p.publicar_en > ahora;
    return postCard(p, { fecha: prx ? "Programado · " + new Date(p.publicar_en).toLocaleString("es-ES", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : relTime(p.publicar_en) + (p.publicado ? "" : " · oculto"),
      right: `<details class="more"><summary class="btn ghost sm" aria-label="Opciones">•••</summary><div class="menu"><button data-act="post-edit" data-id="${esc(p.id)}">Editar</button><button data-act="post-pin" data-id="${esc(p.id)}">${p.fijado ? "Quitar de fijados" : "Fijar arriba"}</button><button data-act="post-hide" data-id="${esc(p.id)}">${p.publicado ? "Ocultar" : "Volver a mostrar"}</button><button data-act="post-del" data-id="${esc(p.id)}" style="color:var(--bad)">Borrar</button></div></details>`,
      foot: `<footer class="pf2 muted tiny"><span>${p.para && p.para.length ? "Para " + esc(p.para.map(clientName).join(", ")) : "Para todos"}</span><span class="grow"></span>${prx ? "" : `${reactBar(p.id, s.cnt, new Set(), false, s.names)}<span title="Clientes que lo han visto">👁 ${s.vistos}/${s.total}</span>`}</footer>` }); };
  shell("Comunidad", `<div class="pghead"><h1 class="ptitle">Comunidad <span class="cnt">${pub.length}</span></h1><span class="row" style="gap:8px"><button class="btn pri" data-act="post-new">+ Publicar</button></span></div>
  <p class="small muted" style="margin:-6px 0 4px">Tu tablón para todos los clientes: píldoras educativas, enlaces, mensajes motivadores y avisos. Les aparece en «Hoy» con aviso de novedad.</p>
  <div class="tbgrid"><div class="tbcol">${orden.length ? orden.map(card).join("") : `<div class="card empty">Todavía no has publicado nada. Empieza con una píldora educativa o un mensaje para el equipo.</div>`}</div>
  <aside class="tbcol">${prog.length ? `<h2 class="tbh2">${ICON.cal}Programados <span class="cnt">${prog.length}</span></h2>${prog.sort((a, b) => a.publicar_en.localeCompare(b.publicar_en)).map(card).join("")}` : `<div class="card"><h2 class="hh">${ICON.cal}Programados</h2><p class="small muted" style="margin:0">Puedes dejar publicaciones programadas para que salgan en la fecha y hora que elijas.</p></div>`}</aside></div>`, { crumb: [[null, "Comunidad"]] });
}
async function openPostForm(id) {
  const p = id ? (await q(sb.from("posts").select("*").eq("id", id).limit(1)))[0] || {} : { tipo: "pildora" };
  const cl = (S.coach.list || await loadClients()).filter(c => c.estado === "activo");
  const loc = p.publicar_en ? new Date(new Date(p.publicar_en).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";
  const todos = !(p.para && p.para.length);
  sheet(`<h2>${id ? "Editar publicación" : "Nueva publicación"}</h2>
  <form id="f-post" data-id="${esc(id || "")}" style="display:flex;flex-direction:column;gap:12px">
    <div class="choice-row" role="radiogroup" aria-label="Tipo">${Object.entries(POST_T).map(([k, [l, ic]]) => `<label class="ptype"><input type="radio" name="tipo" value="${k}" ${(p.tipo || "pildora") === k ? "checked" : ""}><span>${ic} ${l}</span></label>`).join("")}</div>
    <div class="f"><label for="po-t">Título</label><input id="po-t" name="titulo" required maxlength="160" value="${esc(p.titulo || "")}" placeholder="Por qué dormir bien te hace progresar más"></div>
    <div class="f"><label for="po-c">Texto</label><textarea id="po-c" name="cuerpo" maxlength="6000" placeholder="Explícalo en pocas líneas. Los enlaces https se convierten en clicables.">${esc(p.cuerpo || "")}</textarea></div>
    <div class="f"><label for="po-u">Enlace <span class="opt-l">opcional</span></label><input id="po-u" name="url" type="url" inputmode="url" value="${esc(p.url || "")}" placeholder="https://…"></div>
    <div class="grid2"><div class="f"><label for="po-w">Publicar</label><input id="po-w" name="cuando" type="datetime-local" value="${esc(loc)}"><span class="tiny muted">Vacío = ahora mismo</span></div>
    <div class="f"><label>Opciones</label><label class="mchk"><input type="checkbox" name="fijado" ${p.fijado ? "checked" : ""}><span>Fijar arriba del tablón</span></label></div></div>
    <fieldset class="opts"><legend>¿Quién lo ve?</legend><label class="mchk"><input type="checkbox" name="todos" data-act-change="post-todos" ${todos ? "checked" : ""}><span>Todos los clientes</span></label>
    <div class="post-para" ${todos ? "hidden" : ""}>${cl.map(c => `<label class="mchk"><input type="checkbox" name="para" value="${esc(c.id)}" ${(p.para || []).includes(c.id) ? "checked" : ""}><span>${esc(c.nombre)}</span></label>`).join("")}</div></fieldset>
    <button class="btn pri block">${id ? "Guardar cambios" : "Publicar"}</button><button type="button" class="btn ghost" data-act="close">Cancelar</button></form>`);
}
async function savePost(f) {
  const url = f.url.value.trim(); if (url && !safeUrl(url)) { toast("El enlace debe empezar por https://"); return; }
  const para = f.todos.checked ? null : [...f.querySelectorAll('[name="para"]:checked')].map(i => i.value);
  if (para && !para.length) { toast("Elige al menos un cliente o marca «Todos»"); return; }
  const row = { tipo: f.tipo.value, titulo: f.titulo.value.trim(), cuerpo: f.cuerpo.value.trim(), url: url || null, fijado: f.fijado.checked, para, publicar_en: f.cuando.value ? new Date(f.cuando.value).toISOString() : new Date().toISOString() };
  const b = f.querySelector("button.pri"); b.disabled = true;
  try { if (f.dataset.id) await q(sb.from("posts").update(row).eq("id", f.dataset.id)); else await q(sb.from("posts").insert({ ...row, publicado: true }));
    sheet(""); toast(f.dataset.id ? "Publicación guardada" : row.publicar_en > new Date(Date.now() + 60000).toISOString() ? "Publicación programada" : "¡Publicado en la comunidad!"); route();
  } catch (e) { toast(errMsg(e)); b.disabled = false; }
}

/* ================= Opinión del mes: feedback mensual aparte de las tareas ================= */
// Banco de preguntas pensadas para dar testimonios potentes (y una privada para mejorar). El permiso va siempre al final.
const OP_BANCO = [
  { id: "antes", tipo: "texto", p: "¿Cómo estabas antes de empezar y cómo te ves ahora?" },
  { id: "logro", tipo: "texto", p: "¿Cuál ha sido tu mayor logro este mes?" },
  { id: "momento", tipo: "texto", p: "¿En qué momento notaste que esto estaba funcionando?" },
  { id: "sorpresa", tipo: "texto", p: "¿Qué es lo que más te ha sorprendido de entrenar conmigo?" },
  { id: "amigo", tipo: "texto", p: "Si un amigo te pregunta por mis asesorías, ¿qué le dirías?" },
  { id: "puedes", tipo: "texto", p: "¿Qué puedes hacer ahora que antes no podías?" },
  { id: "valoras", tipo: "texto", p: "¿Qué es lo que más valoras del seguimiento?" },
  { id: "dia", tipo: "texto", p: "¿Cómo ha cambiado tu día a día desde que empezaste?" },
  { id: "palabra", tipo: "palabra", p: "Resume este mes en una palabra o un emoji" },
  { id: "nps", tipo: "nps", p: "Del 0 al 10, ¿cuánto me recomendarías a un amigo?" },
  { id: "mejorar", tipo: "texto", p: "¿Qué mejorarías? Sé sincero, me ayuda mucho", priv: true }];
// (las preguntas del cierre de bloque se crean en la base de datos: función crear_cierre)
const OP_ROT = [["antes", "logro", "palabra", "nps", "mejorar"], ["momento", "amigo", "palabra", "nps", "mejorar"], ["sorpresa", "puedes", "palabra", "nps", "mejorar"], ["valoras", "dia", "palabra", "nps", "mejorar"]];
const OP_PERM = { nombre: "Sí, con mi nombre", anonimo: "Sí, pero sin mi nombre", no: "No, solo para Adrián" };
const opQ = id => OP_BANCO.find(b => b.id === id);
const opMeses = c => { if (!c) return ""; const f0 = ((c.ficha || {}).fechaInicio || "").slice(0, 10) || (c.created_at ? iso(new Date(c.created_at)) : ""); if (!f0) return ""; // «Cliente desde» de su ficha; si falta, cuando se creó en la app
  const m = Math.max(1, Math.floor(daysBetween(f0, today()) / 30.44)); if (m < 12) return `cliente desde hace ${m} ${m === 1 ? "mes" : "meses"}`;
  const y = Math.floor(m / 12), r = m % 12; return `cliente desde hace ${y} ${y === 1 ? "año" : "años"}${r ? ` y ${r} ${r === 1 ? "mes" : "meses"}` : ""}`; };
const opAutor = (r, c) => { const desde = opMeses(c); if (r.permiso === "nombre" && c) return (c.nombre || "").split(" ")[0] + (desde ? ", " + desde : ""); return desde ? cap(desde) : "Cliente"; };
const OP_NOPUB = ["molestias", "agenda"]; // salud y horarios: nunca salen en una historia
const opTextosAll = (e, r) => (e.preguntas || []).filter(p => p.tipo === "texto" && !OP_NOPUB.includes(p.id) && String((r.respuestas || {})[p.id] || "").trim()).map(p => ({ p: p.p, v: String(r.respuestas[p.id]).trim(), tipo: p.tipo, priv: opPriv(p) }));
const opPriv = p => !!(p.priv || (opQ(p.id) || {}).priv);
const opTextos = (e, r) => (e.preguntas || []).filter(p => (p.tipo === "texto" || p.tipo === "palabra") && !opPriv(p) && String((r.respuestas || {})[p.id] || "").trim()).map(p => ({ p: p.p, v: String(r.respuestas[p.id]).trim(), tipo: p.tipo }));
const opNps = (e, r) => { const p = (e.preguntas || []).find(x => x.tipo === "nps"); const v = p ? (r.respuestas || {})[p.id] : null; return v === "" || v == null ? null : +v; };
const opAbierta = e => !e.cerrada && e.abre <= new Date().toISOString() && (!e.cierra || e.cierra > new Date().toISOString());

// ---- Cliente: tarjeta en «Hoy» y hoja para responder
async function opHoy() {
  const [es, rs] = await Promise.all([q(sb.from("encuestas").select("id,titulo,cierra,tipo").order("abre", { ascending: false }).limit(3)), q(sb.from("encuesta_respuestas").select("encuesta_id"))]);
  const ya = new Set(rs.map(r => r.encuesta_id)); const e = es.find(x => !ya.has(x.id)); if (!e) return "";
  const cie = e.tipo === "cierre";
  return `<button class="card opcard" data-act="op-open" data-id="${esc(e.id)}"><span class="opic" aria-hidden="true">${cie ? "🎯" : "💬"}</span><span class="grow"><b>${cie ? "Cerramos tu bloque" : "¿Me ayudas 1 minuto?"}</b><br><span class="small">${cie ? "Cuéntame qué buscas ahora con el entrenamiento y qué tal te ha ido. Con eso te preparo el siguiente bloque a tu medida." : "Cuéntame qué tal te va. Son solo unas preguntas y me ayudan muchísimo."}</span>${e.cierra ? `<br><span class="tiny muted">Hasta el ${esc(fdate(e.cierra.slice(0, 10), { weekday: "long", day: "numeric" }))}</span>` : ""}</span><span class="chev">›</span></button>`;
}
async function openOpinion(id) {
  const e = (await q(sb.from("encuestas").select("*").eq("id", id).limit(1)))[0]; if (!e) { toast("Esta opinión ya está cerrada"); route(); return; }
  const cie = e.tipo === "cierre";
  const P = e.preguntas || []; const tot = P.length + 1;
  // Cada pregunta en su tarjeta: número, etiqueta si es muy importante, título, ayuda y respuesta
  const oqs = (i, p, body, extra = "") => `<section class="oq${p.importante ? " imp" : ""}" role="group" aria-labelledby="oqt${i}" ${extra}><div class="oqh"><span class="oqn">${i + 1} de ${tot}</span>${p.importante ? `<span class="oqtag">Muy importante</span>` : p.req ? `<span class="oqtag req">Obligatoria</span>` : ""}</div><h3 class="oqt" id="oqt${i}">${esc(p.p)}</h3>${p.ayuda ? `<p class="oqa">${esc(p.ayuda)}</p>` : ""}${body}</section>`;
  const opt = (type, n, v, label, data = "") => `<label class="oqo"><input type="${type}" name="${n}" value="${esc(v)}" ${data}><i aria-hidden="true"></i><span>${esc(label)}</span></label>`;
  const escala = (n, k0, k1, a, b) => `<div class="oqsc${k1 - k0 > 5 ? " s11" : ""}" role="radiogroup">${Array.from({ length: k1 - k0 + 1 }, (_, j) => `<label><input type="radio" name="${n}" value="${k0 + j}"><span>${k0 + j}</span></label>`).join("")}</div><div class="oqsl"><span>${esc(a)}</span><span>${esc(b)}</span></div>`;
  const campo = (p, i) => { const n = "op_" + i;
    if (p.tipo === "nps") return oqs(i, p, escala(n, 0, 10, "Nada", "Muchísimo"));
    if (p.tipo === "escala5") return oqs(i, p, escala(n, 1, 5, p.min || "Muy mal", p.max || "Genial"));
    if (p.tipo === "multi") return oqs(i, p, `<div class="oqg">${(p.opciones || []).map(o => opt("checkbox", n, o, o, `data-multi="${esc(p.id)}"`)).join("")}${p.otros ? opt("checkbox", n, "__otros", "Otros", `data-multi="${esc(p.id)}"`) : ""}</div>${p.otros ? `<input name="${n}_otros" class="oqot" maxlength="200" placeholder="Cuéntame cuáles" aria-label="Otros objetivos" hidden>` : ""}`);
    if (p.tipo === "uno") return oqs(i, p, `<div class="oql opuno"><p class="oqe">Marca primero tus objetivos de arriba.</p></div>`, `data-uno="${esc(p.de || "")}" data-n="${n}"`);
    if (p.tipo === "palabra") return oqs(i, p, `<input name="${n}" maxlength="40" autocomplete="off" placeholder="Por ejemplo: constancia 💪" aria-labelledby="oqt${i}">`);
    return oqs(i, p, `<textarea name="${n}" maxlength="1500" rows="${p.importante ? 4 : 2}" placeholder="${esc(p.ph || "Escríbelo como se lo contarías a un amigo")}" aria-labelledby="oqt${i}"></textarea>`); };
  const permiso = oqs(P.length, { p: "¿Puedo compartir tu opinión en mi Instagram?", req: true }, `<div class="oql">${Object.entries(OP_PERM).map(([k, l]) => opt("radio", "permiso", k, l, "required")).join("")}</div>`);
  sheet(`<h2>${esc(e.titulo || "Tu opinión")}</h2><p class="small muted" style="margin:-4px 0 0">${cie ? "Con esto preparo tu siguiente bloque. Son unos 3 minutos. Las preguntas marcadas son obligatorias y el resto respóndelas si te apetece." : "Un minuto y me ayudas un montón a seguir mejorando. Responde lo que quieras, nada es obligatorio salvo la última."}</p>
  <form id="f-op" class="oqf" data-id="${esc(e.id)}">${P.map(campo).join("")}${permiso}
  <button class="btn pri block">Enviar</button><button type="button" class="btn ghost block" data-act="close">Ahora no</button></form>`);
  S.opE = e;
}
// «¿Cuál es el más importante?» se rellena con los objetivos que ha marcado
function opSync(f) {
  const e = S.opE; if (!f || !e) return;
  (e.preguntas || []).forEach((p, i) => { if (p.tipo !== "multi") return; const ot = f.elements["op_" + i + "_otros"];
    if (ot) { ot.hidden = !f.querySelector(`input[name="op_${i}"][value="__otros"]:checked`); }
    f.querySelectorAll(`[data-uno="${p.id}"]`).forEach(fs => { const box = fs.querySelector(".opuno"); const n = fs.dataset.n; const prev = fs.dataset.picked;
      const vals = [...f.querySelectorAll(`input[name="op_${i}"]:checked`)].map(x => x.value === "__otros" ? (ot && ot.value.trim() ? ot.value.trim() : "Otros") : x.value);
      box.innerHTML = vals.length ? vals.map(v => `<label class="oqo"><input type="radio" name="${n}" value="${esc(v)}" ${vals.length === 1 || v === prev ? "checked" : ""}><i aria-hidden="true"></i><span>${esc(v)}</span></label>`).join("") : `<p class="oqe">Marca primero tus objetivos de arriba.</p>`; }); });
}
async function saveOpinion(f) {
  const e = (await q(sb.from("encuestas").select("id,preguntas").eq("id", f.dataset.id).limit(1)))[0]; if (!e) { toast("Esta opinión ya está cerrada"); sheet(""); route(); return; }
  const resp = {}; let falta = null;
  (e.preguntas || []).forEach((p, i) => { const nm = "op_" + i; let v;
    if (p.tipo === "multi") { const ot = f.elements[nm + "_otros"]; v = [...f.querySelectorAll(`input[name="${nm}"]:checked`)].map(x => x.value === "__otros" ? "Otros" + (ot && ot.value.trim() ? ": " + ot.value.trim() : "") : x.value); if (!v.length) v = ""; }
    else if (p.tipo === "uno" || p.tipo === "nps" || p.tipo === "escala5") { const el = f.querySelector(`input[name="${nm}"]:checked`); v = el ? el.value : ""; if (v !== "" && p.tipo !== "uno") v = +v; }
    else { const el = f.elements[nm]; v = el ? String(el.value || "").trim() : ""; }
    if (v !== "") resp[p.id] = v; else if (p.obligatoria && !falta) falta = p; });
  if (falta) { toast("Te falta: " + falta.p); const el = f.querySelector(`[name^="op_${e.preguntas.indexOf(falta)}"]`); if (el) el.closest(".oq").scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  if (!Object.keys(resp).length) { toast("Responde al menos una pregunta"); return; }
  const b = f.querySelector("button.pri"); b.disabled = true;
  try { await q(sb.from("encuesta_respuestas").insert({ encuesta_id: e.id, client_id: S.me.cid, respuestas: resp, permiso: f.permiso.value || "no" })); sheet(""); toast("¡Gracias! Me ayuda muchísimo 🙏"); route(); }
  catch (err) { toast(/duplicate|unique/i.test(String(err && err.message)) ? "Ya me habías respondido. ¡Gracias!" : errMsg(err)); b.disabled = false; if (/duplicate|unique/i.test(String(err && err.message))) { sheet(""); route(); } }
}

// ---- Entrenador: ficha del cliente › Cierres de bloque (objetivos + opinión)
const opVal = (p, v) => Array.isArray(v) ? v.map(x => `<span class="chip">${esc(x)}</span>`).join(" ") : p.tipo === "escala5" ? `${esc(v)} de 5` : p.tipo === "nps" ? `${esc(v)} de 10` : esc(v);
const bloqFin = b => { const ws = b.semanas || []; return (ws.length && ws[ws.length - 1].fin) || b.fin || ""; };
const bloqIni = b => { const ws = b.semanas || []; return (ws.length && ws[0].inicio) || b.inicio || ""; };
async function tabCierres(c, pl) {
  const [es, rs] = await Promise.all([q(sb.from("encuestas").select("*").eq("client_id", c.id).order("abre", { ascending: false })), q(sb.from("encuesta_respuestas").select("*").eq("client_id", c.id))]);
  S.op = { es, rs, cl: [c] };
  const bl = (pl.bloques || []).filter(b => b.id && bloqFin(b)); const t = today();
  const act = bl.filter(b => bloqIni(b) <= t).sort((a, b) => bloqIni(b).localeCompare(bloqIni(a)))[0];
  const nomB = id => ((bl.find(b => String(b.id) === String(id)) || {}).nombre) || "";
  const pend = act && !es.some(e => String(e.bloque_id) === String(act.id));
  const card = e => { const r = rs.find(x => x.encuesta_id === e.id); const ab = opAbierta(e); const R = (r && r.respuestas) || {}; const P = e.preguntas || [];
    const imp = P.filter(p => p.importante && R[p.id] != null); const resto = P.filter(p => !p.importante && R[p.id] != null && R[p.id] !== "");
    return `<section class="card cierc"><div class="ophd"><span class="grow"><h2 style="margin:0">${esc(e.tipo === "cierre" ? (nomB(e.bloque_id) || "Cierre de bloque") : e.titulo || "Opinión")}</h2><span class="tiny muted">${esc(fdate(e.abre.slice(0, 10), { day: "numeric", month: "long" }))} · ${r ? "respondido " + esc(relTime(r.created_at)) : ab ? `pendiente${e.cierra ? ", abierto hasta el " + esc(fdate(e.cierra.slice(0, 10), { weekday: "short", day: "numeric" })) : ""}` : "cerrado sin respuesta"}</span></span>
      <span class="chip ${r ? "ok" : ab ? "warn" : ""}">${r ? "Respondido" : ab ? "Pendiente" : "Sin respuesta"}</span>${!r && ab ? `<button class="btn sm ghost" data-act="op-close" data-id="${esc(e.id)}">Cerrar</button>` : ""}</div>
      ${r ? `${imp.length ? `<div class="cierimp">${imp.map(p => `<div class="opa"><span class="tiny muted">${esc(p.p)}</span><p>${opVal(p, R[p.id])}</p></div>`).join("")}</div>` : ""}
      ${resto.map(p => `<div class="opa${opPriv(p) ? " priv" : ""}"><span class="tiny muted">${esc(p.p)}${opPriv(p) ? " · solo para ti" : ""}</span><p>${opVal(p, R[p.id])}</p></div>`).join("")}
      <footer class="row" style="flex-wrap:wrap;gap:8px;margin-top:10px"><span class="chip ${r.permiso === "no" ? "" : "acc"}">${r.permiso === "nombre" ? "📸 Con su nombre" : r.permiso === "anonimo" ? "📸 Sin su nombre" : "Solo para ti"}</span>${r.publicada ? `<span class="chip ok">Historia creada</span>` : ""}<span class="grow"></span>
      <button class="btn sm ghost" data-act="op-copy" data-id="${esc(r.id)}">Copiar texto</button>${r.permiso !== "no" && opTextosAll(e, r).length ? `<button class="btn sm pri" data-act="op-story" data-id="${esc(r.id)}">Crear historia</button>` : ""}</footer>`
      : `<p class="small muted" style="margin:6px 0 0">${ab ? "Le llegó un aviso y lo tiene en «Hoy» y en «Comunidad». Si no responde en 3 días le llega un recordatorio." : "Se cerró sin que respondiera."}</p>`}</section>`; };
  return `<div class="card"><h2>Cierres de bloque</h2><p class="small muted" style="margin:0">En la última semana de cada mesociclo le llega solo un cuestionario: qué busca ahora con sus palabras, sus objetivos, cómo ha ido el bloque y su opinión. Úsalo para el cierre y para diseñar el siguiente bloque.${c.user_id ? "" : " Todavía no tiene cuenta en la app, así que aún no le puede llegar."}</p>
    ${pend && c.user_id ? `<button class="btn pri" style="margin-top:10px" data-act="op-send" data-b="${esc(act.id)}" data-f="${esc(bloqFin(act))}">Enviárselo ya (${esc(act.nombre || "bloque actual")})</button>` : ""}</div>
  ${es.length ? es.map(card).join("") : `<div class="card empty">Aún no ha tenido ningún cierre de bloque.</div>`}`;
}
const opFind = id => { const r = ((S.op || {}).rs || []).find(x => x.id === id); return r ? { r, e: S.op.es.find(x => x.id === r.encuesta_id) || {}, c: S.op.cl.find(c => c.id === r.client_id) } : null; };
function opCopy(id) {
  const o = opFind(id); if (!o) return; const nps = opNps(o.e, o.r);
  const txt = opTextos(o.e, o.r).map(x => `${x.p}\n${x.v}`).join("\n\n") + (nps != null ? `\n\nMe recomendaría con un ${nps} de 10` : "") + `\n\n${o.r.permiso === "no" ? (o.c ? o.c.nombre : "Cliente") + " (no autoriza a publicarlo)" : opAutor(o.r, o.c)}`;
  (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast("Texto copiado"), () => toast("No se pudo copiar"));
}
/* ===== Historia de cierre de bloque: elegir frase → vista previa → aprobación → exportar (3/12/2026) ===== */
// Solo ortografía, tildes, puntuación y mayúsculas: no cambia palabras ni ideas
const OP_TILDE = { mas: "más", tambien: "también", despues: "después", facil: "fácil", dificil: "difícil", rapido: "rápido", rapida: "rápida", musculo: "músculo", musculos: "músculos", energia: "energía", dia: "día", dias: "días", asi: "así", aqui: "aquí", ahi: "ahí", ademas: "además", ultimo: "último", ultima: "última", ultimos: "últimos", ultimas: "últimas", tecnica: "técnica", progresion: "progresión", sesion: "sesión", motivacion: "motivación", alimentacion: "alimentación", recuperacion: "recuperación", nutricion: "nutrición", atencion: "atención", comunicacion: "comunicación", fisico: "físico", fisica: "física", fisicamente: "físicamente", habitos: "hábitos", habito: "hábito", segun: "según", ningun: "ningún", algun: "algún", increible: "increíble", increibles: "increíbles", util: "útil", utiles: "útiles", comodo: "cómodo", comoda: "cómoda", exito: "éxito", record: "récord", records: "récords", metodo: "método", basico: "básico", maximo: "máximo", minimo: "mínimo", buenisimo: "buenísimo", buenisima: "buenísima", muchisimo: "muchísimo", muchisima: "muchísima", muchisimos: "muchísimos", muchisimas: "muchísimas", sentia: "sentía", podia: "podía", tenia: "tenía", queria: "quería", todavia: "todavía", mejoria: "mejoría", estetica: "estética", estetico: "estético", facilmente: "fácilmente", rapidamente: "rápidamente", practicamente: "prácticamente", animica: "anímica", animicamente: "anímicamente", cansancio: "cansancio", jamas: "jamás" };
const OP_SIG = { bjj: "BJJ", mma: "MMA", rm: "RM", hiit: "HIIT", crossfit: "CrossFit" };
const OP_ABR = { d: "de",  q: "que", k: "que", xq: "porque", pq: "porque", tb: "también", tmb: "también", tbn: "también" };
function opFix(t) {
  let s = String(t || "").replace(/\s+/g, " ").trim();
  s = s.replace(/[A-Za-zÀ-ÿñÑ]+/g, w => { const l = w.toLowerCase(); if (OP_SIG[l]) return OP_SIG[l]; const r = OP_TILDE[l] || OP_ABR[l]; if (!r) return w; return w[0] !== w[0].toLowerCase() ? r[0].toUpperCase() + r.slice(1) : r; });
  s = s.replace(/\s+([,.;:!?…])/g, "$1").replace(/([,;:])(?=[A-Za-zÀ-ÿ¿¡])/g, "$1 ").replace(/([.!?…])(?=[A-Za-zÀ-ÿ¿¡])/g, "$1 ");
  s = s.replace(/\.{3,}/g, "…").replace(/\.{2}/g, ".").replace(/!{2,}/g, "!").replace(/\?{2,}/g, "?");
  s = s.replace(/(^|[.!?…]\s+)([^¿¡.!?…]+)\?/g, (m, a, b) => /^[¿]/.test(b) ? m : a + "¿" + b + "?").replace(/(^|[.!?…]\s+)([^¿¡.!?…]+)!/g, (m, a, b) => /^[¡]/.test(b) ? m : a + "¡" + b + "!");
  s = s.replace(/(^|[.!?…]\s+[¿¡]?)([a-zà-ÿñ])/g, (m, a, b) => a + b.toUpperCase()).replace(/^([¿¡]?)([a-zà-ÿñ])/, (m, a, b) => a + b.toUpperCase());
  s = s.replace(/^[\s"'«“”]+|[\s"'«»“”]+$/g, "").replace(/[.,;:]+$/, "");
  return s;
}
const OP_POS = /(\d|kg|kilo|fuerza|fuerte|progres|mejor|cambi|not[oaé]|notado|siento|sentido|energ|confian|ganas|disfrut|motiv|técnica|tecnica|récord|record|marca|músculo|musculo|masa|bajad|perdid|ganad|dolor|lesi|constan|disciplin|resultado|aprend|segur|cuerpo|rendi|bjj|combate|sentadilla|press|peso muerto|dominad|nunca|por fin|antes|ahora|cansad|ágil|agil|movilidad|aguant)/gi;
const OP_GEN = /^(todo bien|muy bien|bien|nada|ninguna?|no sé|no se|todo|perfecto|genial|nada que mejorar|sin quejas)[\s.!]*$/i;
const OP_PRAISE = /(día tras día|dia tras dia|persona que|superand|siempre|ayud|pendiente|explica|confianza|propia app|equipo|cercan|profesional|recomiend|aprend|cambiado|mejorando|motivad)/gi;
function opCands(e, r) {
  const frag = [];
  opTextosAll(e, r).forEach(x => String(x.v).split(/(?<=[.!?…])\s+|\n+/).forEach(sn => {
    sn = sn.trim(); if (!sn) return; frag.push([sn, x]);
    const parts = sn.split(/,\s*|;\s*|\s+(?=pero\s)/i);
    if (parts.length > 1) for (let i = 0; i < parts.length; i++) { let acc = ""; for (let j = i; j < parts.length; j++) { acc = acc ? acc + ", " + parts[j] : parts[j]; if (acc.length > 120) break; if (j > i || i > 0) frag.push([acc, x]); } }
  }));
  const sc = f => { const m = (f.match(OP_POS) || []).length + (f.match(OP_PRAISE) || []).length; let s = Math.min(m, 4) * 2; if (/\b(me|mi|he|estoy|siento|noto|veo|eres|das|tienes)\b/i.test(f)) s += 1; if (/\b(todo bien|bien en general)\b/i.test(f) && m < 2) s -= 3; if (f.length >= 40 && f.length <= 110) s += 2 + (f.length >= 60 ? 1 : 0); else s -= Math.min(4, Math.ceil(Math.abs(f.length < 40 ? 40 - f.length : f.length - 110) / 10)); return s; };
  const all = frag.map(([f, x]) => ({ f: opFix(String(f).trim().replace(/^(nada|además|ademas|y|pero|también|tambien|porque|aunque|que|así que|asi que)[,\s]+/i, "")), x })).filter(o => o.f.length >= 20 && o.f.length <= 140 && !OP_GEN.test(o.f)).map(o => ({ ...o, s: sc(o.f) }))
    .sort((a, b) => b.s - a.s || Math.abs(80 - a.f.length) - Math.abs(80 - b.f.length));
  const res = []; for (const o of all) { const k = o.f.toLowerCase(); if (res.some(z => z.f.toLowerCase().includes(k) || k.includes(z.f.toLowerCase()))) continue; res.push({ f: o.f, src: o.x.p, priv: o.x.priv, ok: o.s >= 4 && o.f.length >= 40 && o.f.length <= 110 }); if (res.length === 3) break; }
  return res;
}
function openOpStory(id) {
  const o = opFind(id); if (!o) return; const xs = opTextosAll(o.e, o.r); const cs = opCands(o.e, o.r);
  S.opStory = { id, cs: cs.map(c => c.f), frase: (cs[0] || {}).f || "" };
  const orig = `<details class="card stori"><summary><b>Todo lo que escribió</b> <span class="tiny muted">(${xs.length} respuestas)</span></summary>${xs.map(x => `<div class="opa"><span class="tiny muted">${esc(x.p)}${x.priv ? " · solo para ti" : ""}</span><p>${esc(x.v)}</p></div>`).join("")}</details>`;
  if (!cs.length) { sheet(`<h2>Crear historia</h2>${orig}<div class="cxav" style="font-size:14px">No escribió nada de lo que se pueda sacar una frase.</div><button type="button" class="btn ghost block" data-act="close">Cerrar</button>`); return; }
  const weak = !cs.some(c => c.ok);
  sheet(`<h2>Crear historia</h2><p class="tiny muted" style="margin:-4px 0 0">Paso 1 de 2 · Las mejores frases de todo su cuestionario. ${o.r.permiso === "anonimo" ? "Sale sin su nombre, como pidió." : "Sale con su nombre, como autorizó."}</p>
  ${weak ? `<div class="cxav" style="font-size:13.5px">Ninguna es muy buena (son cortas o genéricas). Te dejo las mejores por si quieres usar alguna.</div>` : ""}
  <div class="stc" role="radiogroup" aria-label="Frases propuestas">${cs.map((c, i) => `<label class="stci"><input type="radio" name="stc" value="${i}"${i === 0 ? " checked" : ""}><span>«${esc(c.f)}»</span><em>${c.f.length} caracteres · de «${esc(c.src.length > 48 ? c.src.slice(0, 47) + "…" : c.src)}»${c.priv ? ` · <b class="warn-t">era solo para ti, confírmalo con él</b>` : ""}</em></label>`).join("")}</div>
  ${orig}
  <div class="f"><label for="st-frase">Frase final <span class="tiny muted">(puedes editarla)</span></label><textarea id="st-frase" rows="3" maxlength="140">${esc(cs[0].f)}</textarea><span id="st-n" class="tiny muted">${cs[0].f.length} caracteres · entre 40 y 110</span></div>
  <div class="row" style="gap:8px"><button type="button" class="btn ghost grow" data-act="close">No hacer historia</button><button type="button" class="btn pri grow" data-act="st-prev">Ver vista previa</button></div>`);
  stFraseSync();
}
function stFraseSync() { const ta = $("#st-frase"), n = $("#st-n"); if (!ta || !n) return; const l = ta.value.trim().length; n.textContent = `${l} caracteres · entre 40 y 110`; n.classList.toggle("warn-t", l < 40 || l > 110); }
const loadImg = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
async function opStoryImage(o, txt) {
  const W = 1080, H = 1920; const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  await document.fonts.ready.catch(() => { }); const logo = await loadImg("logo-color.png").catch(() => null);
  const F = (w, sz) => `${w} ${sz}px Geist, system-ui, sans-serif`; const OR = "#ff7a3d", RED = "#e8491a";
  x.fillStyle = "#17181b"; x.fillRect(0, 0, W, H);
  const g = x.createRadialGradient(W, 0, 0, W, 0, 1400); g.addColorStop(0, "rgba(140,52,24,.75)"); g.addColorStop(.6, "rgba(40,24,20,.25)"); g.addColorStop(1, "rgba(23,24,27,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (logo) { x.save(); x.globalAlpha = .06; x.drawImage(logo, 400, 1020, 960, 960 * logo.height / logo.width); x.restore(); x.drawImage(logo, 80, 150, 52, 52 * logo.height / logo.width); }
  const sp = (t, X, Y, s, al) => { let w = 0; for (const ch of t) w += x.measureText(ch).width + s; w -= s; let cx = al === "center" ? X - w / 2 : X; x.textAlign = "left"; for (const ch of t) { x.fillText(ch, cx, Y); cx += x.measureText(ch).width + s; } };
  x.textBaseline = "alphabetic"; x.textAlign = "left";
  x.font = F(500, 28); x.fillStyle = "#fff"; x.fillText(IG, 146, 186);
  // frase
  let maxW = W - 113 - 110; const wrap = sz => { x.font = F(700, sz); const out = []; let line = ""; String(txt).split(/\s+/).forEach(wd => { const tst = line ? line + " " + wd : wd; if (x.measureText(tst).width > maxW && line) { out.push(line); line = wd; } else line = tst; }); if (line) out.push(line); return out; };
  let sz = 64, lines; for (; sz >= 44; sz -= 2) { lines = wrap(sz); if (lines.length <= 4) break; }
  for (let k = 0; k < 6 && lines.length > 1 && lines[lines.length - 1].split(" ").length < 2; k++) { maxW *= .92; const n = wrap(sz); if (n.length > 4) break; lines = n; }
  const lh = sz * 1.2, y0 = 560;
  x.font = F(700, 25); x.fillStyle = OR; sp(o.eyebrow, 113, y0, 7);
  x.font = F(800, 150); x.fillStyle = OR; x.fillText("“", 106, y0 + 160);
  const yq = y0 + 200; x.font = F(700, sz); x.fillStyle = "#fff"; lines.forEach((l, i) => x.fillText(l, 113, yq + i * lh));
  const yEnd = yq + (lines.length - 1) * lh + sz * .32; x.fillStyle = RED; x.fillRect(80, y0 - 22, 6, yEnd - y0 + 22);
  let y = yEnd + 86; x.font = F(700, 34); x.fillStyle = "#fff"; x.fillText(o.nom, 113, y);
  if (o.desde) { x.font = F(400, 26); x.fillStyle = "rgba(255,255,255,.72)"; x.fillText(o.desde, 113, y + 42); }
  if (o.nps != null && o.nps >= 9) {
    const t = y + 100, bh = 190; x.fillStyle = "rgba(0,0,0,.22)"; x.strokeStyle = "rgba(255,255,255,.18)"; x.lineWidth = 2; x.beginPath(); x.roundRect(80, t, 920, bh, 24); x.fill(); x.stroke();
    x.font = F(700, 20); x.fillStyle = "rgba(255,255,255,.78)"; sp("ME RECOMENDARÍA CON UN", 117, t + 52, 6);
    x.font = F(800, 100); x.fillStyle = OR; x.fillText(String(o.nps), 112, t + 150); const nw = x.measureText(String(o.nps)).width; x.font = F(600, 36); x.fillStyle = "#fff"; x.fillText("/ 10", 112 + nw + 12, t + 150);
    for (let i = 0; i < 10; i++) { x.fillStyle = i < o.nps ? RED : "rgba(255,255,255,.14)"; x.fillRect(460 + i * 52, t + 105, 42, 9); }
  }
  x.fillStyle = "rgba(255,255,255,.22)"; x.fillRect(80, 1600, 920, 2); x.fillStyle = RED; x.fillRect(80, 1599, 120, 4);
  x.font = F(500, 30); x.fillStyle = "#fff"; x.fillText("Asesorías online", 80, 1662);
  x.font = F(400, 22); x.fillStyle = "rgba(255,255,255,.72)"; x.fillText("Plan individual y seguimiento semanal", 80, 1696);
  x.fillStyle = RED; x.beginPath(); x.roundRect(730, 1638, 270, 50, 25); x.fill(); x.font = F(700, 19); x.fillStyle = "#fff"; sp("ENLACE EN LA BIO", 865, 1670, 4.5, "center");
  return await new Promise(ok => c.toBlob(b => ok(b), "image/jpeg", .92));
}
function opStoryMeta(o) {
  const pl = S.coach.pl || {}; const bl = pl.bloques || []; const i = bl.findIndex(b => String(b.id) === String(o.e.bloque_id));
  const nom = o.r.permiso === "nombre" && o.c ? (o.c.nombre || "").split(" ")[0] : "Cliente";
  return { ...o, eyebrow: i >= 0 ? `FIN DE MESOCICLO ${i + 1}` : "FIN DE MESOCICLO", nom, desde: cap(opMeses(o.c)), nps: opNps(o.e, o.r) };
}
async function opStoryPreview() {
  const st = S.opStory; const o = st && opFind(st.id); if (!o) return; const ta = $("#st-frase"); const f = opFix(ta ? ta.value : st.frase);
  if (f.length < 20) { toast("La frase es demasiado corta"); return; } st.frase = f;
  sheet(`<h2>Crear historia</h2><p class="tiny muted" style="margin:-4px 0 0">Paso 2 de 2 · Revisa la vista previa</p><div id="op-prev" class="empty">Preparando la imagen…</div>`);
  try {
    const blob = await opStoryImage(opStoryMeta(o), f); const file = new File([blob], "cierre-liftadri.jpg", { type: "image/jpeg" });
    if (S.shareUrl) URL.revokeObjectURL(S.shareUrl); const url = S.shareUrl = URL.createObjectURL(blob); S.shareFile = file; const can = !!(navigator.canShare && navigator.canShare({ files: [file] }));
    const box = $("#op-prev"); if (!box || S.opStory !== st) return;
    box.outerHTML = `<div id="op-prev" style="display:flex;flex-direction:column;gap:10px"><img class="shprev" src="${url}" alt="Vista previa de la historia">
    <label class="stok"><input type="checkbox" id="st-ok"><span>El cliente ha aprobado la frase</span></label>
    <div id="st-exp" class="stexp" aria-disabled="true">${can ? `<button type="button" class="btn pri block opexp" data-act="sh-compartir" disabled>Subir a mi historia</button>` : ""}<a class="btn ${can ? "" : "pri "}block opexp" href="${url}" download="cierre-liftadri.jpg" tabindex="-1">Guardar en mi galería</a></div>
    <button type="button" class="btn ghost block" data-act="op-story" data-id="${esc(st.id)}">Cambiar la frase</button></div>`;
  } catch (e) { toast(errMsg(e)); }
}
document.addEventListener("change", e => { if (e.target && e.target.id === "st-ok") { const on = e.target.checked, b = $("#st-exp"); if (!b) return; b.setAttribute("aria-disabled", String(!on)); b.querySelectorAll("button").forEach(x => x.disabled = !on); b.querySelectorAll("a").forEach(a => a.tabIndex = on ? 0 : -1); }
  if (e.target && e.target.name === "stc") { const ta = $("#st-frase"); if (ta && S.opStory) { ta.value = S.opStory.cs[+e.target.value] || ""; stFraseSync(); } } });
document.addEventListener("input", e => { if (e.target && e.target.id === "st-frase") stFraseSync(); });
document.addEventListener("click", e => { const a = e.target.closest && e.target.closest(".opexp"); if (!a) return; const b = $("#st-exp"); if (b && b.getAttribute("aria-disabled") === "true") { e.preventDefault(); e.stopPropagation(); toast("Marca antes que el cliente ha aprobado la frase"); return; }
  const o = S.opStory && opFind(S.opStory.id); if (o && !o.r.publicada) { o.r.publicada = true; q(sb.from("encuesta_respuestas").update({ publicada: true }).eq("id", o.r.id)).catch(() => { }); } }, true);

/* ================= Hábitos diarios con racha ================= */
const habId = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "habito";
function habStreak(dias, hoy) { // días seguidos hasta hoy (o hasta ayer si hoy aún no está)
  const set = new Set(dias); let d = set.has(hoy) ? hoy : addDays(hoy, -1), n = 0;
  while (set.has(d)) { n++; d = addDays(d, -1); } return n;
}
async function habitosHoy(plan) {
  const hs = (plan.habitos || []).filter(Boolean); if (!hs.length) return "";
  const t = today(); const logs = await q(sb.from("habit_logs").select("fecha,habito").gte("fecha", addDays(t, -60))).catch(() => []);
  const by = {}; logs.forEach(l => (by[l.habito] = by[l.habito] || []).push(l.fecha));
  const hechosHoy = hs.filter(h => (by[habId(h)] || []).includes(t)).length;
  const todos = d => hs.every(h => (by[habId(h)] || []).includes(d)); let full = 0, d0 = todos(t) ? t : addDays(t, -1); while (todos(d0) && full < 365) { full++; d0 = addDays(d0, -1); }
  return `<section class="card habs"><div class="habh"><h2>Tus hábitos de hoy</h2><span class="habn">${hechosHoy}/${hs.length}</span></div>
  ${full >= 2 ? `<p class="habfull">🔥 ${full} días seguidos cumpliéndolos todos</p>` : ""}
  <div class="habl">${hs.map(h => { const id = habId(h); const on = (by[id] || []).includes(t); const st = habStreak(by[id] || [], t);
    return `<button class="hab${on ? " on" : ""}" data-act="hab" data-h="${esc(id)}" aria-pressed="${on}"><span class="hchk">${on ? "✓" : ""}</span><span class="htx">${esc(h)}</span>${st >= 2 ? `<span class="hst" title="Días seguidos">🔥 ${st}</span>` : ""}</button>`; }).join("")}</div></section>`;
}
async function habToggle(b) {
  const on = b.getAttribute("aria-pressed") !== "true"; const id = b.dataset.h; const t = today();
  b.setAttribute("aria-pressed", on); b.classList.toggle("on", on); b.querySelector(".hchk").textContent = on ? "✓" : "";
  const card = b.closest(".habs"); const n = card.querySelectorAll(".hab.on").length, tot = card.querySelectorAll(".hab").length; card.querySelector(".habn").textContent = `${n}/${tot}`;
  if (on && n === tot) { toast("¡Todos los hábitos de hoy hechos! 💪"); try { navigator.vibrate && navigator.vibrate(30); } catch { } }
  try { if (on) await op({ t: "upsert", table: "habit_logs", row: { client_id: S.me.cid, fecha: t, habito: id }, oc: "client_id,fecha,habito" });
    else await op({ t: "delete", table: "habit_logs", match: { client_id: S.me.cid, fecha: t, habito: id } });
    if (S.queued) { S.queued = false; }
  } catch (e) { toast(errMsg(e)); }
}
async function habitosCoach(cid, pl) {
  const hs = (pl.habitos || []).filter(Boolean); if (!hs.length) return `<div class="card"><h2>Hábitos diarios</h2><p class="small muted" style="margin:0">No tiene hábitos diarios. Añádelos en Nutrición → Hábitos y pautas.</p></div>`;
  const t = today(); const D = Array.from({ length: 14 }, (_, i) => addDays(t, -13 + i));
  const logs = await q(sb.from("habit_logs").select("fecha,habito").eq("client_id", cid).gte("fecha", addDays(t, -60))).catch(() => []);
  const by = {}; logs.forEach(l => (by[l.habito] = by[l.habito] || []).push(l.fecha));
  return `<div class="card"><h2>Hábitos diarios <small class="hd14">últimos 14 días</small><small class="hd7">últimos 7 días</small></h2><div class="tbl"><table class="habt"><thead><tr><th>Hábito</th>${D.map(d => `<th class="n">${esc(fdate(d, { day: "numeric" }))}</th>`).join("")}<th class="n">%</th><th class="n">Racha</th></tr></thead><tbody>${hs.map(h => { const ds = by[habId(h)] || []; const p = Math.round(100 * D.filter(d => ds.includes(d)).length / D.length);
    return `<tr><td>${esc(h)}</td>${D.map(d => `<td class="n"><i class="hd${ds.includes(d) ? " on" : ""}"></i></td>`).join("")}<td class="n"><span class="chip ${p >= 80 ? "ok" : p >= 50 ? "warn" : "bad"}">${p} %</span></td><td class="n">${habStreak(ds, t) ? "🔥 " + habStreak(ds, t) : "—"}</td></tr>`; }).join("")}</tbody></table></div></div>`;
}

/* ================= Estado del sistema (espacio, copias) ================= */
async function sysEstado() { try { const { data, error } = await sb.rpc("estado_sistema"); if (error) throw error; return data; } catch { return null; } }
const mb = b => b >= 1073741824 ? (b / 1073741824).toFixed(2).replace(".", ",") + " GB" : Math.max(0.1, b / 1048576).toFixed(1).replace(".", ",") + " MB";
async function sysBanner() {
  const e = await sysEstado(); let pushOn = "on"; try { pushOn = await pushEstado(); } catch { }
  const al = e && e.nivel > 0 ? (e.alertas || []).sort((a, b) => b.n - a.n) : [];
  const ph = pushOn === "off" ? `<div class="sysal info"><span class="ricon">${ICON.bell}</span><span class="grow"><b>Activa los avisos urgentes en este móvil</b><span>Si te quedas sin espacio o fallan las copias, te llega una notificación.</span></span><button class="btn sm pri" data-act="push-on">Activar</button></div>` : "";
  if (!al.length) return ph;
  return `<div class="sysal ${e.nivel >= 2 ? "bad" : "warn"}" role="alert"><span class="ricon">${e.nivel >= 2 ? "🚨" : "⚠️"}</span><span class="grow">${al.map(a => `<b>${esc(a.t)}</b><span>${esc(a.d)}</span>`).join("")}</span><button class="btn sm" data-act="go" data-h="mas">Ver</button></div>${ph}`;
}
async function sysCard() {
  const e = await sysEstado(); if (!e) return "";
  const bar = (l, pct, used, tot) => `<div class="sysb"><div class="row" style="justify-content:space-between"><span class="small"><b>${l}</b></span><span class="tiny muted">${mb(used)} de ${tot} · ${String(pct).replace(".", ",")} %</span></div><div class="sysbar ${pct >= 85 ? "bad" : pct >= 70 ? "warn" : ""}"><i style="width:${Math.max(1.5, Math.min(100, pct))}%"></i></div></div>`;
  const uc = e.ultima_copia ? relTime(e.ultima_copia) : "nunca";
  return `<div class="card"><h2 class="hh">${ICON.evo}Estado del sistema ${e.nivel >= 2 ? `<span class="chip bad">Urgente</span>` : e.nivel ? `<span class="chip warn">Revisar</span>` : `<span class="chip ok">Todo bien</span>`}</h2>
  ${bar("Datos", e.db_pct, e.db_bytes, "500 MB")}${bar("Fotos y archivos", e.files_pct, e.files_bytes, "1 GB")}
  <p class="small" style="margin:10px 0 0">Última copia de seguridad: <b>${esc(uc)}</b></p>
  ${(e.alertas || []).map(a => `<div class="alr ${a.n >= 2 ? "bad" : "warn"}">${a.n >= 2 ? "🚨" : "⚠"} <b>${esc(a.t)}</b> — ${esc(a.d)}</div>`).join("")}
  <p class="tiny muted" style="margin:8px 0 0">Se revisa cada 10 minutos. Al 70 % te aviso; al 85 % o si fallan las copias, te llega un aviso urgente cada día.</p></div>`;
}
/* ================= Avisos (notificaciones push) ================= */
const VAPID_PUB = "BEzch7JN7Vexv3QYdcwwkXmBn1BYTwDYqvvCUP4k039BnsbVjtQt-eEZP4_7bXTBFh05EADrcZ4rIe39d1OGEWU";
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const pushOK = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const b64u = s => { const p = "=".repeat((4 - s.length % 4) % 4); const r = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(r, c => c.charCodeAt(0)); };
const swReg = () => Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(() => r(null), 2500))]);
async function pushSub() { try { const r = await navigator.serviceWorker.getRegistration(); return r ? await r.pushManager.getSubscription() : null; } catch { return null; } }
async function pushEstado() { // "on" | "off" | "denegado" | "ios" (falta instalar) | "no"
  if (isIOS() && !isStandalone()) return "ios";
  if (!pushOK()) return "no";
  if (Notification.permission === "denied") return "denegado";
  return (await pushSub()) && Notification.permission === "granted" ? "on" : "off";
}
async function pushActivar() {
  if (!pushOK()) { toast("Este móvil no permite avisos"); return false; }
  const perm = await Notification.requestPermission(); if (perm !== "granted") { toast("Sin permiso no podemos enviarte avisos"); return false; }
  try { const r = await swReg(); if (!r) throw new Error("la app aún se está instalando, prueba en unos segundos"); let s = await r.pushManager.getSubscription();
    if (!s) s = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUB) });
    const j = s.toJSON(); const { error } = await sb.rpc("push_registrar", { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_ua: navigator.userAgent }); if (error) throw error;
    toast("¡Avisos activados!"); return true;
  } catch (e) { toast("No se pudieron activar: " + (e.message || e)); return false; }
}
async function pushDesactivar() { const s = await pushSub(); if (s) { try { await q(sb.from("push_subs").delete().eq("endpoint", s.endpoint)); } catch { } await s.unsubscribe().catch(() => { }); } toast("Avisos desactivados en este móvil"); }
async function pushCardHoy() {
  if (S.me.role === "coach") return ""; let dism = false; try { dism = !!localStorage.getItem("arc-push-no"); } catch { }
  const e = await pushEstado(); if (e === "on" || e === "no" || dism) return "";
  if (e === "denegado") return "";
  if (e === "ios") return `<div class="card pushc"><span class="ricon">${ICON.bell}</span><span class="grow"><b>Recibe avisos de Adrián</b><span class="tiny muted">En iPhone, primero añade la app a tu pantalla de inicio: botón Compartir → «Añadir a pantalla de inicio». Luego ábrela desde ahí.</span></span><button class="btn ghost sm" data-act="push-no" aria-label="Cerrar">✕</button></div>`;
  return `<div class="card pushc"><span class="ricon">${ICON.bell}</span><span class="grow"><b>Activa los avisos</b><span class="tiny muted">Te aviso cuando tengas tareas nuevas, tu revisión o un mensaje.</span></span><span class="pushb"><button class="btn pri sm" data-act="push-on">Activar</button><button class="btn ghost sm" data-act="push-no">Ahora no</button></span></div>`;
}
async function pushCardPerfil() {
  const e = await pushEstado();
  const txt = { on: "Activados en este móvil", off: "Desactivados", denegado: "Bloqueados en los ajustes del móvil", ios: "Añade la app a la pantalla de inicio para activarlos", no: "Este navegador no los permite" }[e];
  const co = S.me.role === "coach";
  return `<div class="card"><h2 class="hh">${ICON.bell}${co ? "Tus avisos en este móvil" : "Avisos"}</h2>${co ? `<p class="tiny muted" style="margin:-4px 0 8px">Para enterarte al momento si falta espacio o fallan las copias.</p>` : ""}<div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px 12px"><span class="small">${esc(txt)}</span><span class="row" style="gap:6px">${e === "on" && co ? `<button class="btn sm" data-act="push-test" data-cid="__coach">Probar</button>` : ""}${e === "on" ? `<button class="btn sm" data-act="push-off">Desactivar</button>` : e === "off" ? `<button class="btn pri sm" data-act="push-on">Activar</button>` : ""}</span></div>${e === "denegado" ? `<p class="tiny muted" style="margin:8px 0 0">Para activarlos: Ajustes del móvil → Notificaciones → esta app.</p>` : ""}</div>`;
}
const BIENV_TXT = "¡Bienvenido/a al equipo! Aquí vas a tener tus entrenos, tu progreso y tus revisiones semanales. Empieza por el cuestionario inicial para que pueda prepararte el plan a tu medida. Cualquier duda me escribes.";
async function bienvenidaAuto(cid, nombre) {
  try { const r = await q(sb.from("ajustes").select("valor").eq("clave", "push").limit(1)); const v = (r[0] || {}).valor || {}; if (v.bienv === false) return;
    const txt = (v.bienv_txt || BIENV_TXT).replace(/\{nombre\}/g, String(nombre || "").split(" ")[0]);
    await q(sb.from("assignments").insert({ client_id: cid, fecha: today(), tipo: "nota", titulo: "Bienvenida", contenido: { detalle: txt, hora: "00:00" }, visible: true, orden: 0 }));
  } catch (e) { console.warn("bienvenida", e); }
}
async function pushCoachCard() {
  let v = {}; try { const r = await q(sb.from("ajustes").select("valor").eq("clave", "push").limit(1)); v = (r[0] || {}).valor || {}; } catch { }
  const on = k => v[k] !== false; const subs = await q(sb.from("push_subs").select("client_id")).catch(() => []); const n = new Set(subs.map(x => x.client_id).filter(Boolean)).size;
  const it = (k, l, d) => `<label class="chkrow"><input type="checkbox" name="${k}" ${on(k) ? "checked" : ""}><span><b>${l}</b><small>${d}</small></span></label>`;
  return `<form class="card" id="f-pushcfg" style="display:flex;flex-direction:column;gap:10px"><h2 class="hh">${ICON.bell}Avisos a clientes <span class="cnt">${n} con avisos</span></h2>
  ${it("nuevas", "Tareas nuevas", "Cuando les programas algo (agrupado en un solo aviso).")}
  <div class="pushdia"><label class="chkrow"><input type="checkbox" name="dia" ${on("dia") ? "checked" : ""}><span><b>Aviso del día</b><small>Lo que les toca hoy.</small></span></label><label class="pushh"><span class="tiny muted">Hora</span><input name="hora_dia" type="time" value="${esc(v.hora_dia || "08:00")}"></label></div>
  ${it("mensajes", "Mensajes programados", "A la hora que pusiste en el mensaje.")}${it("revision", "Revisión publicada", "Cuando publicas su revisión semanal.")}${it("comunidad", "Comunidad", "Cuando publicas algo en el tablón.")}
  <div class="pushdia"><label class="chkrow"><input type="checkbox" name="cuest" ${on("cuest") ? "checked" : ""}><span><b>Recordatorio del cuestionario</b><small>Si a esa hora no ha rellenado el cuestionario diario de hoy.</small></span></label><label class="pushh"><span class="tiny muted">Hora</span><input name="hora_cuest" type="time" value="${esc(v.hora_cuest || "11:00")}"></label></div>
  <h3 class="pushsub">Automatizaciones</h3>
  ${it("meso", "Fin de mesociclo (aviso a ti)", "Una semana antes de que termine el mesociclo de un cliente, para preparar el siguiente y el informe de cierre.")}
  <label class="chkrow"><input type="checkbox" name="bienv" ${on("bienv") ? "checked" : ""}><span><b>Bienvenida a clientes nuevos</b><small>Al darlo de alta le dejo este mensaje en su app. El cuestionario inicial le sale solo al entrar. Los entrenos los programas tú.</small></span></label>
  <textarea name="bienv_txt" rows="3" aria-label="Mensaje de bienvenida">${esc(v.bienv_txt || BIENV_TXT)}</textarea>
  <div class="row"><span class="tiny muted grow">Se revisa cada 10 minutos.</span><button class="btn pri">Guardar</button></div></form>`;
}
async function savePushCfg(f) {
  let prev = {}; try { const r = await q(sb.from("ajustes").select("valor").eq("clave", "push").limit(1)); prev = (r[0] || {}).valor || {}; } catch { }
  const valor = { ...prev, nuevas: f.nuevas.checked, dia: f.dia.checked, mensajes: f.mensajes.checked, revision: f.revision.checked, comunidad: f.comunidad.checked, hora_dia: f.hora_dia.value || "08:00", cuest: f.cuest.checked, hora_cuest: f.hora_cuest.value || "11:00", meso: f.meso.checked, bienv: f.bienv.checked, bienv_txt: f.bienv_txt.value.trim() || BIENV_TXT };
  try { await q(sb.from("ajustes").upsert({ clave: "push", valor, updated_at: new Date().toISOString() }, { onConflict: "clave" })); toast("Avisos guardados"); } catch (e) { toast(errMsg(e)); }
}
async function pushTest(cid, b) {
  b.disabled = true; try { const { data, error } = await sb.functions.invoke("push", { method: "POST", body: { test: cid } }); if (error) throw error; toast(data && data.ok ? "Aviso de prueba enviado" : (data && data.motivo) || "No se pudo enviar"); } catch (e) { toast("No se pudo enviar: " + (e.message || e)); } b.disabled = false;
}

/* ================= Cliente: Hoy ================= */
async function viewHoy() {
  loading("Hoy");
  const t = today(); const extras = Promise.all([tablonHoy().catch(() => ""), pushCardHoy().catch(() => ""), readaptHoy().catch(() => ""), opHoy().catch(() => "")]);
  const [plan, wl, wt, asig, rp, ev] = await Promise.all([getPlan(), q(sb.from("wellness").select("id").eq("fecha", t).limit(1)), q(sb.from("weights").select("*").order("fecha", { ascending: false }).limit(1)), getAsig(addDays(t, -7), addDays(t, 7)), q(sb.from("reports").select("id,fecha,titular,semana,leido_en").order("fecha", { ascending: false }).limit(1)), q(sb.from("events").select("*").gte("fecha", t).order("fecha").limit(3))]);
  const w = weekNow(plan); const lastW = wt[0]; const habsP = habitosHoy(plan).catch(() => ""); const [tbh, pushc, rah, oph] = await extras; const habs = await habsP;
  const msgs = asig.filter(x => x.tipo === "nota" && x.fecha <= t && (!x.hecho || x.fecha === t)).slice(-3);
  const hoy = asig.filter(x => x.fecha === t && x.tipo !== "nota"), atras = asig.filter(x => sigueAtrasada(x, t, asig)), prox = asig.filter(x => x.fecha > t && x.tipo !== "nota").slice(0, 4);
  shell(CFG.nombre || "Hoy", `
  ${S.needCom ? `<button class="card com-cta" data-act="go" data-h="comienzo"><b>Antes de empezar: tu cuestionario inicial</b><span class="small">10 minutos para que Adrián prepare tu plan. Pulsa aquí →</span></button>` : ""}
  <section class="hero"><p class="hdate">${esc(cap(new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })))}</p><h2>Hola, ${esc((S.me.nombre || "").split(" ")[0])}</h2>${w ? `<div class="hweek"><span>${esc(semTxt(w.nombre))}</span>${esc([w.bloque, w.tipo && w.tipo !== "carga" ? cap(w.tipo) : ""].filter(Boolean).join(" · "))}</div>` : ""}</section>
  ${msgs.map(m => `<button class="msg ${m.hecho ? "leido" : ""}" data-act="item" data-id="${esc(m.id)}">${avatar("Adrián Rodríguez", "sm")}<span><b>Adrián</b> <span class="tiny muted">${esc(fdate(m.fecha, { weekday: "short", day: "numeric" }))}${(m.contenido || {}).hora ? " · " + esc(m.contenido.hora) : ""}</span><br>${esc(((m.contenido || {}).detalle || m.titulo).slice(0, 220))}</span></button>`).join("")}
  ${rp[0] && !rp[0].leido_en ? `<button class="card revnew" data-act="go" data-h="informe-${esc(encodeURIComponent(rp[0].id))}"><span class="ricon">${ICON.doc}</span><span class="grow"><span class="pnew">Nueva</span> <span class="tiny">Revisión del ${esc(fdate(rp[0].fecha, { day: "numeric", month: "long" }))}</span><br><b>${esc(rp[0].titular || "Tu revisión semanal")}</b><br><span class="tiny muted">Toca para leerla</span></span><span class="chev">›</span></button>` : ""}
  ${oph}${pushc}${rah}${tbh}
  <div class="card"><h2>Para hoy</h2><div class="list">
    ${hoy.length ? hoy.map(asigRow).join("") : `<div class="it rest" style="cursor:default"><span><b>${prox[0] || atras.length ? "Día de descanso" : "Nada programado para hoy"}</b><br><span class="tiny muted">${prox[0] ? `Lo siguiente: ${esc(prox[0].titulo)} · ${esc(fdate(prox[0].fecha, { weekday: "long" }))}` : atras.length ? "Recupera bien" : "Cuando Adrián te programe algo, aparecerá aquí"}</span></span></div>`}
  </div></div>
  ${habs}
  ${atras.length ? `<div class="card"><h2>Pendiente de días anteriores</h2><div class="list">${atras.map(x => `<div class="atr">${asigRow(x)}<button type="button" class="btn ghost sm skipb" data-act="skip" data-id="${esc(x.id)}">No lo hice</button></div>`).join("")}</div><p class="tiny muted" style="margin:8px 0 0">Si no lo vas a hacer, toca «No lo hice». Lo que no hagas se quita solo a los 3 días.</p></div>` : ""}
  ${prox.length ? `<div class="card"><h2>Próximos días <small><a href="#cal">Ver calendario</a></small></h2><div class="list">${prox.map(asigRow).join("")}</div></div>` : ""}
  ${ev.length ? `<div class="card"><h2>Fechas importantes</h2><div class="evl">${ev.map(e => `<div class="evi"><span class="evd"><b>${esc(fdate(e.fecha, { day: "numeric" }))}</b><span>${esc(fdate(e.fecha, { month: "short" }))}</span></span><span class="grow"><b>${esc(e.titulo)}</b><br><span class="tiny muted">${daysBetween(t, e.fecha) === 0 ? "Hoy" : "En " + daysBetween(t, e.fecha) + " días"}</span></span></div>`).join("")}</div></div>` : ""}
  ${rp[0] && rp[0].leido_en ? `<button class="card rowcard" data-act="go" data-h="informe-${esc(encodeURIComponent(rp[0].id))}"><span class="ricon">${ICON.doc}</span><span class="grow"><span class="tiny muted">Tu última revisión · ${esc(fdate(rp[0].fecha))}</span><br><b>${esc(rp[0].titular || rp[0].semana || "Revisión semanal")}</b></span><span class="chev">›</span></button>` : ""}
  <div class="qlog"><span>Apuntar por tu cuenta</span><button class="btn sm" data-act="extra-open">Actividad extra</button><button class="btn sm" data-act="peso">Peso${lastW && lastW.fecha === t ? " ✓" : ""}</button></div>`, { brand: true });
  offPrefetch(asig);
}
async function openItem(id, editar) {
  const x = (await q(sb.from("assignments").select("*").eq("id", id).limit(1)))[0]; if (!x) return;
  const c = x.contenido || {};
  if (x.hecho && !editar && x.tipo !== "nota") {
    const dd = await doneData(x).catch(() => ""); const R0 = x.resultado || {};
    const resp = (R0.respuestas || []).filter(r => r.r); const puede = x.tipo !== "fotos" && x.tipo !== "medidas";
    sheet(`<h2>${esc(x.titulo)}</h2><p class="tiny muted" style="margin:-4px 0 0">${esc(cap(fdate(x.fecha, { weekday: "long", day: "numeric", month: "long" })))} · <span class="ok-t">Hecho ✓</span></p>
    ${dd}${resExtra(x)}${resp.length || x.respuesta ? `<div class="card"><h2>Lo que respondiste</h2>${resp.map(r => `<p class="small" style="margin:4px 0"><b>${esc(r.p)}</b><br>${esc(r.r)}</p>`).join("")}${x.respuesta ? `<p class="small" style="margin:4px 0;white-space:pre-wrap">${esc(x.respuesta)}</p>` : ""}</div>` : ""}
    ${!dd && !resExtra(x) && !resp.length && !x.respuesta ? `<p class="small muted">Lo marcaste como hecho.</p>` : ""}
    ${puede ? `<button type="button" class="btn pri block" data-act="item-edit" data-id="${esc(id)}">Editar</button>` : ""}<button type="button" class="btn ghost block" data-act="close">Cerrar</button>`);
    return;
  }
  // Tareas de días que aún no han llegado: se pueden ver, pero no rellenar (entrenos y cardio sí se pueden adelantar)
  if (!x.hecho && x.fecha > today() && !["workout", "cardio", "nota"].includes(x.tipo)) {
    const preg = (c.preguntas || []).map(p => String(p).replace(/^(1-10|1-5|Sí\/No):\s*/i, "")).filter(Boolean);
    sheet(`<h2>${esc(x.titulo)}</h2><p class="tiny muted" style="margin:-4px 0 0">${esc(cap(fdate(x.fecha, { weekday: "long", day: "numeric", month: "long" })))}</p>
    ${c.detalle ? `<div class="card wkc">${notasHtml(c.detalle)}</div>` : ""}${preg.length ? `<div class="card wkc"><h2>Lo que te preguntaré</h2><p>${esc(preg.join("\n"))}</p></div>` : ""}
    <div class="futnote">Podrás hacerlo el ${esc(fdate(x.fecha, { weekday: "long", day: "numeric" }))}.</div>
    <button type="button" class="btn ghost block" data-act="close">Cerrar</button>`);
    return;
  }
  if (x.hecho && x.tipo === "peso") { const d = (x.hecho_en || "").slice(0, 10) || x.fecha; const w = (await q(sb.from("weights").select("fecha,kg").in("fecha", [d, x.fecha]).limit(1)).catch(() => []))[0]; return openPeso(c, w); }
  if (!x.hecho) { if (x.tipo === "peso") return openPeso(c); if (x.tipo === "fotos") return openFotos(c); if (x.tipo === "medidas") return openMedidas(c.medidas, c); }
  if (x.tipo === "formulario" && c.wellness) { const d = x.hecho ? ((x.hecho_en || "").slice(0, 10) || x.fecha) : today(); const r = await q(sb.from("wellness").select("*").eq("fecha", d).limit(1)).catch(() => []); return openWellness(r[0], c); }
  const pre = (c.preguntas || []).map(parseQ); const R0 = x.resultado || {}; const prevR = R0.respuestas || [];
  const regs = x.tipo === "cardio" ? (c.registrar && c.registrar.length ? c.registrar : ["min", "rpe"]) : [];
  const ck = c.checklist || []; const resumen = x.tipo === "cardio" ? cardioResumen(c) : "";
  const responde = x.tipo !== "nota" || c.responder;
  const scale = (i, n, v) => `<div class="scale${n > 5 ? " s10" : ""}" role="group">${Array.from({ length: n }, (_, k) => k + 1).map(k => `<button type="button" data-act="qscale" data-q="${i}" data-v="${k}" aria-pressed="${String(v) === String(k)}">${k}</button>`).join("")}</div>`;
  sheet(`<h2>${esc(x.titulo)}</h2><p class="tiny muted" style="margin:0">${esc(TIPOS[x.tipo] || "")} · ${esc(fdate(x.fecha, { weekday: "long", day: "numeric", month: "long" }))}${x.tipo === "nota" && c.hora ? " · " + esc(c.hora) : ""}</p>
  ${resumen ? `<div class="obj">🎯 ${esc(resumen)}</div>` : ""}
  ${c.detalle ? `<p class="small" style="white-space:pre-wrap;margin:0">${esc(c.detalle)}</p>` : ""}
  ${safeUrl(c.enlace) ? `<a class="btn sm" href="${esc(safeUrl(c.enlace))}" target="_blank" rel="noopener noreferrer" style="align-self:flex-start">Abrir enlace ↗</a>` : ""}
  <form id="f-item" data-id="${esc(x.id)}" style="display:flex;flex-direction:column;gap:12px">
  ${ck.length ? `<div class="cklist">${ck.map((t, i) => `<label class="mchk"><input type="checkbox" name="ck" value="${i}" ${(R0.check || [])[i] ? "checked" : ""}><span>${esc(t)}</span></label>`).join("")}</div>` : ""}
  ${pre.map((qq, i) => { const v = (prevR[i] && prevR[i].r) || ""; return `<div class="f"><label for="q${i}">${esc(qq.texto)}</label>${qq.tipo === "txt" ? `<textarea id="q${i}" name="q${i}" maxlength="1000" style="min-height:60px">${esc(v)}</textarea>` : `<input type="hidden" id="q${i}" name="q${i}" value="${esc(v)}">${qq.tipo === "sn" ? `<div class="scale sn" role="group">${["Sí", "No"].map(k => `<button type="button" data-act="qscale" data-q="${i}" data-v="${k}" aria-pressed="${v === k}">${k}</button>`).join("")}</div>` : scale(i, qq.tipo === "1-10" ? 10 : 5, v)}${qq.tipo !== "sn" ? (/estr[eé]s|dolor|fatiga|molest|cansa|agujet/i.test(qq.texto) ? `<div class="anchors"><span>Nada</span><span>Muchísimo</span></div>` : `<div class="anchors"><span>Muy mal</span><span>Muy bien</span></div>`) : ""}`}</div>`; }).join("")}
  ${regs.length ? `<div class="grid2">${regs.map(k => { const l = (CARDIO_REG.find(r => r[0] === k) || [k, k])[1]; return k === "rpe" ? `<div class="f span2"><label>¿Qué tan dura ha sido la sesión? <span class="req-l">obligatorio</span></label>${rpePick("r_rpe", R0.rpe)}</div>` : `<div class="f"><label for="r-${k}">${l}</label><input id="r-${k}" name="r_${k}" inputmode="decimal" value="${esc(R0[k] ?? "")}"></div>`; }).join("")}</div>` : ""}
  ${responde && (x.tipo !== "tarea" || c.pedir_comentario || !ck.length) ? `<div class="f"><label for="it-r">${x.tipo === "nota" ? "Tu respuesta" : x.tipo === "tarea" && c.pedir_comentario ? "Comentario para Adrián" : "Comentario para Adrián (opcional)"}</label><textarea id="it-r" name="respuesta" maxlength="2000" style="min-height:60px" ${x.tipo === "tarea" && c.pedir_comentario ? "required" : ""}>${esc(x.respuesta || "")}</textarea></div>` : ""}
  <button class="btn pri block">${x.tipo === "nota" ? (c.responder ? "Enviar" : x.hecho ? "Leído ✓" : "Marcar como leído") : x.hecho ? "Guardar" : x.tipo === "formulario" ? "Enviar respuestas" : "Marcar como hecho"}</button>
  ${x.hecho && x.tipo !== "nota" ? `<button type="button" class="btn ghost" data-act="item-undo" data-id="${esc(x.id)}">Marcar como no hecho</button>` : ""}<button type="button" class="btn ghost" data-act="close">Cerrar</button></form>`);
}
async function saveItem(f) {
  const x = (await q(sb.from("assignments").select("tipo,contenido").eq("id", f.dataset.id).limit(1)))[0] || {}; const c = x.contenido || {};
  const pre = (c.preguntas || []).map(parseQ); const resultado = {};
  if (pre.length) { const rs = pre.map((qq, i) => ({ p: qq.texto, r: ((f[`q${i}`] || {}).value || "").trim() })); if (rs.some(r => !r.r)) { toast("Te falta alguna respuesta"); return; } resultado.respuestas = rs; }
  if ((c.checklist || []).length) resultado.check = c.checklist.map((_, i) => !!f.querySelector(`input[name=ck][value="${i}"]:checked`));
  if (x.tipo === "cardio" && f.querySelector('input[name="r_rpe"]') && rpeMissing(f, "r_rpe")) return;
  if (x.tipo === "cardio") ["min", "km", "pasos", "fc", "rpe"].forEach(k => { const e = f[`r_${k}`]; if (e && num(e.value) != null) resultado[k] = num(e.value); });
  try { await op({ t: "rpc", fn: "completar_asignacion", args: { p_id: f.dataset.id, p_hecho: true, p_respuesta: f.respuesta ? f.respuesta.value.trim() : "", p_resultado: Object.keys(resultado).length ? resultado : null } }); sheet(""); toast(savedMsg(x.tipo === "nota" ? (c.responder ? "Enviado" : "Leído") : "¡Hecho!")); route(); } catch (e) { toast(errMsg(e)); }
}

/* ================= Cliente: Calendario ================= */

/* Leyenda discreta del calendario: solo lo que aparece este mes + estados */
const LEY_T = { workout: "Entreno", cardio: "Cardio", formulario: "Formulario", tarea: "Tarea", nota: "Mensaje", peso: "Peso", fotos: "Fotos", medidas: "Medidas", evento: "Evento" };
function calLegend(tipos, est) {
  const ts = Object.keys(LEY_T).filter(k => tipos.has(k)); if (!ts.length) return "";
  const st = { hecho: `<span class="lgs"><i class="lg-ok"></i>Hecho</span>`, late: `<span class="lgs"><i class="lg-late"></i>Sin hacer</span>`, hid: `<span class="lgs"><i class="lg-hid"></i>Oculto</span>` };
  return `<div class="cleg" aria-label="Leyenda"><div class="cleg-t">${ts.map(k => `<span><i class="lg-sw tp-${k}"></i>${LEY_T[k]}</span>`).join("")}</div>${est.length ? `<div class="cleg-s">${est.map(k => st[k]).join("")}</div>` : ""}</div>`;
}
// Calendario del cliente con el estilo del calendario del entrenador (activar con localStorage arc-cal2=1)
async function viewCal2() {
  loading("Calendario");
  const t = today(); const m = S.sub.calM || t.slice(0, 7); const sel = S.sub.calD && S.sub.calD.startsWith(m) ? S.sub.calD : (t.startsWith(m) ? t : m + "-01");
  const first = m + "-01"; const last = iso(new Date(+m.slice(0, 4), +m.slice(5, 7), 0));
  const g0 = monday(first), g1 = addDays(monday(last), 6);
  const [plan, asig, ev, wo] = await Promise.all([getPlan(), getAsig(g0, g1), q(sb.from("events").select("*").lte("fecha", g1).order("fecha")), q(sb.from("workouts").select("fecha,dia,assignment_id,actividad,duracion_min,rpe_sesion").gte("fecha", g0).lte("fecha", g1))]);
  const evOn = d => ev.filter(e => e.fecha <= d && d <= (e.fin || e.fecha));
  const libres = wo.filter(w => !w.assignment_id);
  let rows = "";
  for (let wk = g0; wk <= g1; wk = addDays(wk, 7)) {
    const w = weekNow(plan, wk) || weekNow(plan, addDays(wk, 3));
    rows += `<div class="c2row">`;
    for (let i = 0; i < 7; i++) {
      const d = addDays(wk, i); const out = !d.startsWith(m); const a = asig.filter(x => x.fecha === d);
      const bars = [...a.map(x => `<i class="tp-${esc(x.tipo)}${x.hecho ? " ok" : d < t ? " late" : ""}"></i>`), ...evOn(d).map(() => `<i class="tp-evento"></i>`), ...libres.filter(x => x.fecha === d).map(() => `<i class="tp-workout ok"></i>`)].join("");
      rows += `<button class="c2d${d === t ? " hoy" : ""}${out ? " out" : ""}" data-act="cal-d" data-d="${d}" aria-pressed="${d === sel}" aria-label="${esc(fdate(d, { weekday: "long", day: "numeric", month: "long" }))}"><b>${+d.slice(8)}</b><span class="c2bars">${bars}</span></button>`;
    }
    rows += `</div>`;
  }
  S.sub.calData = { plan, asig, libres, evOn };
  const mName = cap(parseD(first).toLocaleDateString("es-ES", { month: "long" })), yr = first.slice(0, 4);
  const prevM = iso(new Date(+m.slice(0, 4), +m.slice(5, 7) - 2, 1)).slice(0, 7), nextM = iso(new Date(+m.slice(0, 4), +m.slice(5, 7), 1)).slice(0, 7);
  const inM = asig.filter(x => x.fecha >= g0 && x.fecha <= g1); const tps = new Set(inM.map(x => x.tipo)); if (ev.some(e => (e.fin || e.fecha) >= g0 && e.fecha <= g1)) tps.add("evento"); if (libres.length) tps.add("workout");
  const est = [inM.some(x => x.hecho) || libres.length ? "hecho" : "", inM.some(x => !x.hecho && x.fecha < t) ? "late" : ""].filter(Boolean);
  shell("Calendario", `<div class="card c2"><div class="c2head"><button class="cnav" data-act="cal-m" data-m="${prevM}" aria-label="Mes anterior">‹</button><h2>${esc(mName)} <span>${yr}</span></h2><button class="cnav" data-act="cal-m" data-m="${nextM}" aria-label="Mes siguiente">›</button>${m !== t.slice(0, 7) ? `<button class="btn sm" data-act="cal-m" data-m="${t.slice(0, 7)}">Hoy</button>` : ""}</div>
  <div class="c2dh">${["L", "M", "X", "J", "V", "S", "D"].map(x => `<span>${x}</span>`).join("")}</div>${rows}
  ${calLegend(tps, est)}</div>
  <p class="tiny muted c2hint">Toca un día para ver lo que tienes.</p>`);
}
function calDia(d) {
  const D = S.sub.calData; if (!D) return; const t = today();
  const w = weekNow(D.plan, d);
  const items = [...D.asig.filter(x => x.fecha === d).map(asigRow), ...D.libres.filter(x => x.fecha === d).map(x => `<div class="it" style="cursor:default"><span><b>${esc(x.dia || "Entreno")}</b><br><span class="tiny muted">${x.actividad ? `Actividad extra${x.duracion_min ? " · " + esc(x.duracion_min) + " min" : ""}${x.rpe_sesion != null ? " · dureza " + esc(x.rpe_sesion) + "/10" : ""}` : "Entreno registrado"}</span></span><span class="done">Hecho ✓</span></div>`), ...D.evOn(d).map(e => `<div class="it" style="cursor:default"><span class="itl"><i class="dot dot-evento"></i><span><b>${esc(e.titulo)}</b><br><span class="tiny muted">${esc(EV_TIPOS[e.tipo] || cap(e.tipo || ""))}</span></span></span></div>`)];
  const rel = d === t ? "Hoy" : d === addDays(t, 1) ? "Mañana" : d === addDays(t, -1) ? "Ayer" : "";
  sheet(`<h2>${esc(cap(fdate(d, { weekday: "long", day: "numeric", month: "long" })))}${rel ? ` <span class="c2rel">${rel}</span>` : ""}</h2>${w ? `<p class="tiny muted" style="margin:-6px 0 0">${esc([semTxt(w.nombre), w.bloque].filter(Boolean).join(" · "))}</p>` : ""}
  ${items.length ? `<div class="list caldia">${items.join("")}</div>` : `<div class="empty" style="padding:22px 0">Nada previsto este día.</div>`}
  <button type="button" class="btn ghost block" data-act="close">Cerrar</button>`);
}

/* ================= Cliente: Entreno ================= */
async function viewEntreno() {
  loading("Entreno"); const t = today(); const mon = monday(t);
  const [asig, wo] = await Promise.all([getAsig(mon, addDays(mon, 13)), q(sb.from("workouts").select("id,fecha,dia,sets").order("fecha", { ascending: false }).limit(20))]);
  const ent = asig.filter(x => x.tipo === "workout" || x.tipo === "cardio");
  const sem1 = ent.filter(x => x.fecha <= addDays(mon, 6)), sem2 = ent.filter(x => x.fecha > addDays(mon, 6));
  shell("Entreno", `<div class="card"><h2>Esta semana</h2>${sem1.length ? `<div class="list">${sem1.map(asigRow).join("")}</div>` : `<div class="empty">Adrián aún no te ha programado entrenos esta semana.</div>`}</div>
  ${sem2.length ? `<div class="card"><h2>La semana que viene</h2><div class="list">${sem2.map(asigRow).join("")}</div></div>` : ""}
  <div class="card"><h2>Últimos entrenos</h2>${wo.length ? `<div class="list">${wo.slice(0, 10).map(x => `<div class="it" style="cursor:default"><span><b>${esc(x.dia || "Entreno")}</b><br><span class="tiny muted">${esc(fdate(x.fecha, { weekday: "short", day: "numeric", month: "short" }))} · ${(x.sets || []).length} series</span></span></div>`).join("")}</div>` : `<div class="empty">Aún no has registrado ningún entreno.</div>`}</div>`);
}
// Reps que pide el entrenador en el modo sencillo («3×8–10» → «8–10»; «4×5/lado» → «5»; aproximaciones aparte)
const repsPide = (sxr, si) => { const t = String(sxr || ""); const m = t.match(/\d+\s*[x×]\s*(\d+(?:\s*[-–]\s*\d+)?)/i); return m ? m[1].replace(/\s*[-–]\s*/, "–") : ""; };
const draftKey = id => `arc-draft-${S.me.cid}-${id}`;
/* ================= Temporizador de descanso ================= */
function restSecs(t) {
  const s = String(t || "").toLowerCase().replace(",", ".").trim(); if (!s || s === "—") return 0;
  let m = s.match(/(\d+):(\d{1,2})/); if (m) return +m[1] * 60 + +m[2];
  m = s.match(/(\d+)\s*(?:'|’|min|m)\s*(\d{1,2})\s*(?:''|"|”|s)?$/); if (m) return +m[1] * 60 + +m[2];
  m = s.match(/(\d+)\s*(?:-\s*\d+)?\s*(''|’’|"|”|seg|s\b)/); if (m) return +m[1];
  m = s.match(/(\d+(?:\.\d+)?)\s*(?:-\s*\d+(?:\.\d+)?)?\s*(min|m\b|'|’)/); if (m) return Math.round(+m[1] * 60);
  m = s.match(/^(\d+(?:\.\d+)?)$/); if (m) return +m[1] <= 10 ? Math.round(+m[1] * 60) : +m[1];
  return 0;
}
const RT = { end: 0, dur: 0, iv: null, done: false };
const mmss = x => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, "0")}`;
const restLong = x => !x ? "" : x < 60 ? `${x}\u00a0s` : x % 60 ? `${Math.floor(x / 60)}\u00a0min ${x % 60}\u00a0s` : `${x / 60}\u00a0min`;
const restTxt = x => !x ? "" : x < 60 ? `${x} s` : x % 60 ? mmss(x) : `${x / 60} min`;
const IC_INFO = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>`;
const IC_HIST = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/></svg>`;
const IC_PLAY = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 6.2v11.6l9.6-5.8z"/></svg>`;
const IC_OK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
// Vídeos: el de la tarea o, si no, el de la librería (nombre parecido)
const vKey = n => tKey(n).replace(/\(.*?\)/g, "").replace(/[^a-z0-9ñ ]/g, " ").replace(/\b(con|de|en|el|la|los|las|a|al)\b/g, " ").replace(/\s+/g, " ").trim();
const exNota = e => { const t = String(e.notas || e.claves || "").replace(/importad[oa] (de|desde) harbiz\.?/gi, "").trim(); return t; };
function exVideo(e) {
  const u = safeUrl(e.video); if (u) return u;
  const lib = S.lib.ex || []; const k = tKey(e.nombre), v = vKey(e.nombre);
  const hit = lib.find(x => x.video_url && tKey(x.nombre) === k) || lib.find(x => x.video_url && vKey(x.nombre) === v);
  return hit ? safeUrl(hit.video_url) : "";
}
const ytId = u => { const m = String(u || "").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/); return m ? m[1] : null; };
function openVideo(url, nombre) {
  const id = ytId(url);
  if (!id) { window.open(url, "_blank", "noopener"); return; }
  sheet(`<h2>${esc(nombre)}</h2><div class="vwrap${/\/shorts\//.test(url) ? " vshort" : ""}"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1" title="${esc(nombre)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div><a class="btn ghost block" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Abrir en YouTube</a><button type="button" class="btn block" data-act="close">Volver al entreno</button>`);
}
// Cabecera común de cada ejercicio en el entreno del cliente
// Bloques del entreno: ejercicios seguidos con el mismo bloque («Fuerza», o A1/A2 → A). Solo si hay más de uno.
const wkGroups = exs => { const G = []; exs.forEach((e, ei) => { const b = String(e.bloque || "").trim(); const m = b.match(/^([A-Z])\d*$/i); const key = m ? m[1].toUpperCase() : b.toLowerCase(); const last = G[G.length - 1]; if (last && last.key === key) last.idx.push(ei); else G.push({ key, nombre: m ? ({ P: "Potencia" })[key] || "" : b.replace(/^bloque\s+[a-z0-9]+\s*:\s*/i, "").trim(), idx: [ei] }); });
  // Solo agrupa si son bloques de verdad: más de uno y que la mayoría tenga varios ejercicios o un nombre (no «1», «2», «4A»…)
  if (G.length < 2 || G.some(g => !g.key) || G.filter(g => g.idx.length === 1 && !/[a-zá-ú]{3}/i.test(g.nombre)).length > G.length / 2) return null; G.forEach((g, i) => g.letra = String.fromCharCode(65 + i)); return G; };
// Superseries (8/12/2026): ejercicios seguidos con la misma letra y número (A1, A2…) o un bloque llamado superserie, biserie, triserie o circuito
const SUP_RX = /super\s*-?serie|bi\s*-?serie|tri\s*-?serie|circuito/i;
function supRuns(exs) {
  const out = []; let i = 0;
  while (i < exs.length) { const b = String(exs[i].bloque || "").trim(); const m = b.match(/^([A-Z])(\d+)$/i); let j = i + 1;
    if (m) { while (j < exs.length) { const m2 = String(exs[j].bloque || "").trim().match(/^([A-Z])(\d+)$/i); if (!m2 || m2[1].toUpperCase() !== m[1].toUpperCase()) break; j++; } }
    else if (AMR_RX.test(b)) { while (j < exs.length && String(exs[j].bloque || "").trim().toLowerCase() === b.toLowerCase()) j++; out.push({ amr: true, sup: false, idx: Array.from({ length: j - i }, (_, k) => i + k) }); i = j; continue; }
    else if (SUP_RX.test(b)) { while (j < exs.length && String(exs[j].bloque || "").trim() === b) j++; }
    out.push(j - i >= 2 ? { sup: true, idx: Array.from({ length: j - i }, (_, k) => i + k) } : { sup: false, idx: [i] }); i = j; }
  return out;
}
const supNombre = n => n === 2 ? "Superserie" : n === 3 ? "Triserie" : "Circuito";
const supWrap = (idx, html) => `<div class="wsup" data-n="${idx.length}"><div class="wsuph"><b>🔗 ${supNombre(idx.length)}</b><span>Haz una serie de cada ejercicio seguidas, sin descanso entre ellos. Descansa al terminar la ronda y repite.</span></div>${html}</div>`;
// AMRAP por tiempo (17/12/2026): ejercicios seguidos con un bloque que contiene «AMRAP» (p. ej. «AMRAP 12'»).
// El cliente solo apunta los kg de cada ejercicio, las rondas que hizo y el RPE final. Se guarda con tipo «amrap_t».
const AMR_RX = /\bamrap\b/i;
const esAmrT = e => !!e && AMR_RX.test(String(e.bloque || ""));
const amrMin = b => { const m = String(b || "").match(/(\d+(?:[.,]\d+)?)\s*(?:'|min)/i) || String(b || "").match(/amrap\s*(\d+(?:[.,]\d+)?)/i); return m ? m[1].replace(".", ",") : ""; };
const amrIni = (exs, ei) => { const b = String(exs[ei].bloque || "").trim().toLowerCase(); let i = ei; while (i > 0 && String(exs[i - 1].bloque || "").trim().toLowerCase() === b) i--; return i; };
const amrReps = e => { const x = (e.series || []).find(y => !esAprox(y)) || {}; const r = x.reps != null && x.reps !== "" ? `${x.reps}${udS(x.ud) || " reps"}` : String(e.sxr || "").replace(/^\s*\d+\s*[x×]\s*/i, "") ; return [r, x.kg != null && x.kg !== "" ? `${fmt(num(x.kg), 2)} kg` : ""].filter(Boolean).join(" · "); };
const amrTxt = y => [y.kg != null && y.kg !== "" ? `${fmt(num(y.kg), 2)} kg` : "", y.rondas != null ? `${fmt(num(y.rondas), 1)} rondas` : "", y.rpe != null ? `RPE ${fmt(num(y.rpe), 1)}` : ""].filter(Boolean).join(" · ") || "Hecho";
function amrBlk(el) { const blk = el.closest(".wblk"); if (!blk) return; const bc = blk.querySelector(".wkbc"); if (!bc) return; const n = +bc.dataset.n; const amr = blk.querySelectorAll(".wamr"); let d = blk.querySelectorAll(".wxc.ok").length; amr.forEach(w => { if (String(w.querySelector('[data-f="rondas"]').value).trim()) d += w.querySelectorAll(".wamre").length; }); bc.textContent = (d >= n ? "✓ " : "") + d + "/" + n; bc.classList.toggle("ok", d >= n); }
function amrHtml(idx, exs, draft) {
  const k0 = `amr-${idx[0]}`, dv = draft[k0] || {}, min = amrMin(exs[idx[0]].bloque);
  return `<div class="wamr" data-amr="${idx[0]}"><div class="wamrh"><b>⏱ AMRAP${min ? ` ${esc(min)} min` : ""}</b><span>Haz rondas seguidas de todo${min ? ` durante ${esc(min)} min` : ""}, sin parar más de lo justo. Al acabar apunta los kilos, las rondas y lo duro que fue.</span></div>
  ${idx.map(ei => { const e = exs[ei], d = draft[`${ei}-0`] || {}; const x = (e.series || []).find(y => !esAprox(y)) || {}; return `<div class="wamre"><span class="wamrn"><b>${esc(String(e.nombre).replace(/\.$/, ""))}</b><small>${esc(amrReps(e))}</small>${e.notas ? `<small class="wamrno">${esc(String(e.notas).split("\n")[0])}</small>` : ""}</span><label class="wamrk"><input inputmode="decimal" data-k="${ei}-0" data-f="kg" value="${esc(d.kg ?? "")}" placeholder="${esc(x.kg != null && x.kg !== "" ? x.kg : "–")}" aria-label="Kilos ${esc(e.nombre)}"><span>kg</span></label></div>`; }).join("")}
  <div class="wamrf"><label><span>Rondas</span><input inputmode="decimal" data-k="${k0}" data-f="rondas" value="${esc(dv.rondas ?? "")}" placeholder="0" aria-label="Rondas hechas"></label><label><span>RPE final</span><select data-k="${k0}" data-f="rpe" aria-label="RPE final"><option value="">–</option>${[6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10].map(v => `<option value="${v}"${String(dv.rpe) === String(v) ? " selected" : ""}>${String(v).replace(".", ",")}</option>`).join("")}</select></label></div>
  <p class="wamrhelp">Rondas: las completas. Si te quedaste a mitad, pon por ejemplo 5,5. RPE: lo duro que fue del 6 (fácil) al 10 (no podías más).</p></div>`;
}
// Texto de notas por párrafos: si un párrafo empieza con una línea corta sin punto, va como subtítulo
// Texto legible a partir de cualquier nota (también las antiguas): un párrafo por bloque, una idea por línea,
// listas con «·» en líneas, frases largas separadas, y 8' / 30'' como «8 min» / «30 s».
const txtClean = x => x.replace(/(\d)\s*''/g, "$1 s").replace(/(\d)\s*'/g, "$1 min").replace(/(\d)-(\d)/g, "$1–$2").replace(/\s*→\s*/g, ", ").replace(/\s+/g, " ").trim();
const txtParas = (t, larga = 90) => String(t || "").trim().split(/\n\s*\n/).map(par => {
  let ls = par.split("\n").map(x => x.trim()).filter(Boolean), head = "";
  if (ls.length === 1) {
    let l = ls[0]; const m = l.match(/^([^:·.]{2,45}):\s+(.+)$/);
    if (m && /\s·\s/.test(m[2])) { head = m[1]; l = m[2]; }
    ls = /\s·\s/.test(l) ? l.split(/\s+·\s+/) : l.length > larga ? l.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡])/) : [l];
  } else if (ls[0].length <= 28 && !/[.,;:]$/.test(ls[0])) { head = ls[0]; ls = ls.slice(1); }
  ls = ls.map(txtClean).filter(Boolean).map(x => x[0].toUpperCase() + x.slice(1));
  return { head: head ? txtClean(head) : "", ls };
});
const notasHtml = (t, larga) => txtParas(t, larga).map(({ head, ls }) => `<p${head ? ' class="ntp"' : ""}>${head ? `<b>${esc(head)}</b>` : ""}${esc(ls.join("\n"))}</p>`).join("");
// Ejercicios de test: se marcan muy visibles para que el cliente llegue preparado
const esTestEj = e => !!e && (e.test === true || /^\s*test\b/i.test(String(e.notas || "")) || /\btest\b/i.test(String(e.bloque || "")) || /^\s*test\b/i.test(String(e.nombre || "")));
// Sin RIR ni RPE: series de reps máximas con un peso (tipo «amrap» por dentro; no es un AMRAP por tiempo) y cualquier serie de un test (se mide, no se entrena). Solo kilos, reps y, si toca, velocidad
const sinEsfuerzo = (x, e) => (x && x.tipo === "amrap") || esTestEj(e);
const testsDe = c => ((c && c.ejercicios) || []).filter(esTestEj);
const sinTest = t => String(t || "").replace(/^\s*test\b\s*[:.\-–]?\s*/i, "");
const TEST_BADGE = `<span class="tstb">🎯 TEST</span>`;
/* ===== Perfil carga-velocidad por ejercicio (7/12/2026): sale de un test «Perfil carga–velocidad» o de una sesión con velocidad medida en 3 o más cargas ===== */
const vmtDe = n => { const k = tKey(n); const m = VMT.find(([x]) => k.includes(tKey(x).split(" ").slice(0, 2).join(" ")) || tKey(x).includes(k)); return m ? m[1] : /sentadilla/.test(k) ? 0.32 : /muerto/.test(k) ? 0.15 : /banca/.test(k) ? 0.17 : 0.2; };
async function lvPerfiles(cid) {
  if (!cid) return {};
  const [ws, ts] = await Promise.all([q(sb.from("workouts").select("fecha,sets").eq("client_id", cid).gte("fecha", addDays(today(), -365)).order("fecha", { ascending: false }).limit(200)).catch(() => []), q(sb.from("tests").select("fecha,nombre,clave,datos").eq("client_id", cid).eq("clave", "lv").order("fecha", { ascending: false })).catch(() => [])]);
  const out = {};
  for (const t of ts) { const d = t.datos || {}; const n = d.ej || String(t.nombre || "").split(" · ").slice(1).join(" · "); const p = (d.pts || []).filter(x => num(x.kg) != null && num(x.v)).map(x => ({ kg: num(x.kg), v: num(x.v) })); if (!n || p.length < 3 || out[n]) continue; out[n] = { fecha: t.fecha, pts: p, vmt: num(d.vmt) || vmtDe(n), fuente: "test" }; }
  for (const w of ws) { const by = {}; (w.sets || []).forEach(x => { const v = num(x.vel), kg = num(x.kg); if (!v || kg == null || !x.ejercicio) return; (by[x.ejercicio] = by[x.ejercicio] || {}); by[x.ejercicio][kg] = Math.max(by[x.ejercicio][kg] || 0, v); });
    for (const [n, m] of Object.entries(by)) { const p = Object.entries(m).map(([kg, v]) => ({ kg: +kg, v })); if (p.length < 3) continue; if (out[n] && out[n].fecha >= w.fecha) continue; out[n] = { fecha: w.fecha, pts: p, vmt: (out[n] && out[n].vmt) || vmtDe(n), fuente: "entreno" }; } }
  for (const n of Object.keys(out)) { const P = out[n]; const L = linreg(P.pts.map(x => x.kg), P.pts.map(x => x.v)); if (!L || L.b >= 0) { delete out[n]; continue; } P.L = L; P.rm = (P.vmt - L.a) / L.b; }
  return out;
}
function lvVer(n, kgHoy) {
  const P = (S.lvP || {})[n]; if (!P) return; const L = P.L, rm = P.rm;
  const W = 320, H = 190, pd = 34; const xs = P.pts.map(p => p.kg), xmin = Math.min(...xs) * 0.85, xmax = Math.max(rm, ...xs) * 1.04, vs = P.pts.map(p => p.v), ymin = Math.max(0, Math.min(P.vmt, ...vs) - 0.06), ymax = Math.max(...vs, L.a + L.b * xmin) + 0.06;
  const X = kg => pd + (W - pd - 10) * (kg - xmin) / (xmax - xmin), Y = v => H - 24 - (H - 34) * (v - ymin) / (ymax - ymin);
  const x0 = xmin;
  const svg = `<svg viewBox="0 0 ${W} ${H}" class="lvsvg" role="img" aria-label="Perfil carga y velocidad"><line x1="${pd}" y1="${H - 24}" x2="${W - 8}" y2="${H - 24}" class="ax"/><line x1="${pd}" y1="8" x2="${pd}" y2="${H - 24}" class="ax"/>
    <line x1="${X(x0)}" y1="${Y(L.a + L.b * x0)}" x2="${X(rm)}" y2="${Y(P.vmt)}" class="ln"/>${P.pts.map(p => `<circle cx="${X(p.kg)}" cy="${Y(p.v)}" r="4.5" class="pt"/>`).join("")}
    <circle cx="${X(rm)}" cy="${Y(P.vmt)}" r="5" class="rm"/><text x="${X(rm) - 8}" y="${Y(P.vmt) - 18}" text-anchor="end" class="tl">1RM ≈ ${esc(kgR(rm))}</text>
    ${kgHoy ? `<line x1="${X(kgHoy)}" y1="8" x2="${X(kgHoy)}" y2="${H - 24}" class="hoy"/>` : ""}
    <text x="${pd}" y="${H - 8}" class="tx">${esc(fmt(Math.round(xmin)))} kg</text><text x="${W - 10}" y="${H - 8}" text-anchor="end" class="tx">${esc(fmt(Math.round(xmax)))} kg</text><text x="4" y="14" class="tx">m/s</text></svg>`;
  const filas = [95, 90, 85, 80, 75, 70, 65, 60, 50].map(pc => { const kg = rm * pc / 100; return `<tr${kgHoy && Math.abs(kg - kgHoy) < rm * 0.025 ? ` class="hv"` : ""}><td>${pc} %</td><td>${esc(kgR(kg))}</td><td>${esc(fmt(L.a + L.b * kg, 2))} m/s</td></tr>`; }).join("");
  sheet(`<h2>📈 ${esc(n)}</h2><p class="small muted" style="margin:-4px 0 0">Perfil del ${esc(fdate(P.fecha, { day: "numeric", month: "long" }))} · ${P.pts.length} cargas${P.L.r2 < 0.9 ? " · ajuste poco fiable, conviene repetirlo" : ""}</p>
    <div class="lvk"><div><span>1RM estimado</span><b>${esc(kgR(rm))}</b></div>${kgHoy ? `<div><span>Con ${esc(fmt(kgHoy, 2))} kg hoy</span><b>${esc(fmt(L.a + L.b * kgHoy, 2))} m/s</b><em>≈ ${Math.round(100 * kgHoy / rm)} % de tu máximo</em></div>` : ""}</div>
    ${svg}
    <table class="cxt"><thead><tr><th>% de tu máximo</th><th>Carga</th><th>Velocidad</th></tr></thead><tbody>${filas}</tbody></table>
    <p class="tiny muted" style="margin:0">Si un día mueves una carga bastante más lenta de lo que marca la tabla, vienes más cansado. Si la mueves más rápido, has ganado fuerza.</p>
    <button type="button" class="btn ghost block" data-act="close">Cerrar</button>`);
}
/* ===== Vídeos de técnica (idea de Tom, 3/12/2026): Adrián pide un vídeo de una serie, el cliente lo graba desde el entreno y Adrián lo revisa ===== */
const tecBanner = exs => { const v = (exs || []).filter(e => e.grabar); return v.length ? `<div class="tecban"><b>🎥 Hoy te pido un vídeo</b><span>${esc(v.map(e => String(e.nombre).replace(/\.$/, "")).join(" · "))}</span><small>Apoya el móvil de lado, que se te vea entero, y graba una serie. Lo tienes en el ejercicio.</small></div>` : ""; };
function tecBox(e) {
  if (!S.tecA || !S.me || S.me.role === "coach") return "";
  const vs = (S.tecV || []).filter(v => v.ejercicio === e.nombre); const mine = vs.find(v => v.assignment_id === S.tecA); const rev = vs.find(v => v.estado === "visto" && v.comentario);
  let h = rev ? `<div class="wxtec"><b>🎥 Tu última corrección de técnica <span class="tiny muted">${esc(fdate(String(rev.visto_en || rev.created_at).slice(0, 10), { day: "numeric", month: "short" }))}</span></b><p>${esc(rev.comentario)}</p></div>` : "";
  const inp = cap => `<input type="file" accept="video/*"${cap ? ' capture="environment"' : ""} hidden data-act-change="tec-file" data-n="${esc(e.nombre)}">`;
  if (e.grabar) h += mine ? `<div class="wxcam ok"><span>✓ Vídeo enviado${mine.estado === "visto" ? " · Adrián ya lo ha visto" : ""}</span>${mine.estado === "nuevo" ? `<label class="lnk">Repetir${inp(true)}</label>` : ""}</div>`
    : `<div class="wxcamw"><label class="wxcam">🎥 Grábame una serie${inp(true)}</label><label class="wxgal">o de la galería${inp(false)}</label></div>`;
  return h;
}
async function vidComprimir(file, onp) { // vuelve a codificar a 720p y ~2,5 Mbps en el propio móvil (tarda lo que dura el vídeo)
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return null;
  const mime = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"].find(m => MediaRecorder.isTypeSupported(m)); if (!mime) return null;
  const url = URL.createObjectURL(file); const v = document.createElement("video"); v.src = url; v.muted = true; v.playsInline = true; v.setAttribute("playsinline", "");
  try {
    await new Promise((ok, ko) => { v.onloadedmetadata = ok; v.onerror = ko; });
    const sc = Math.min(1, 720 / Math.min(v.videoWidth, v.videoHeight)); const w = Math.round(v.videoWidth * sc / 2) * 2, h = Math.round(v.videoHeight * sc / 2) * 2;
    const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); const rec = new MediaRecorder(c.captureStream(30), { mimeType: mime, videoBitsPerSecond: 2500000 });
    const ch = []; rec.ondataavailable = ev => { if (ev.data && ev.data.size) ch.push(ev.data); }; const fin = new Promise(ok => rec.onstop = ok);
    rec.start(1000); await v.play(); const draw = () => { x.drawImage(v, 0, 0, w, h); if (onp && v.duration) onp(v.currentTime / v.duration); if (!v.ended) requestAnimationFrame(draw); }; draw();
    await new Promise(ok => v.onended = ok); rec.stop(); await fin;
    return { blob: new Blob(ch, { type: mime.split(";")[0] }), dur: v.duration };
  } catch { return null; } finally { URL.revokeObjectURL(url); }
}
const vidDur = file => new Promise(ok => { const u = URL.createObjectURL(file); const v = document.createElement("video"); v.preload = "metadata"; v.onloadedmetadata = () => { ok(v.duration); URL.revokeObjectURL(u); }; v.onerror = () => { ok(null); URL.revokeObjectURL(u); }; v.src = u; });
async function tecSubir(n, file) {
  if (!file || !/^video\//.test(file.type || "video/")) { toast("Elige un vídeo"); return; }
  const cid = S.me.cid, aid = S.tecA; if (!cid || !aid) return;
  sheet(`<h2>🎥 ${esc(n)}</h2><p class="small muted" id="tec-st">Preparando el vídeo…</p><div class="tecbar"><i id="tec-pb" style="width:4%"></i></div><p class="tiny muted">No cierres la app hasta que termine.</p>`);
  const st = t => { const e = $("#tec-st"); if (e) e.textContent = t; }, pb = f => { const e = $("#tec-pb"); if (e) e.style.width = Math.round(4 + f * 92) + "%"; };
  try {
    let blob = file, dur = await vidDur(file);
    if (dur && dur > 150) { sheet(""); toast("El vídeo es muy largo: graba solo una serie (menos de 2 min)"); return; }
    if (file.size > 20 * 1048576) { st("Reduciendo el tamaño del vídeo…"); const r = await vidComprimir(file, f => pb(f * .7)); if (r && r.blob.size) { blob = r.blob; dur = r.dur || dur; } }
    if (blob.size > 50 * 1048576) { sheet(""); toast("El vídeo pesa demasiado: graba solo una serie, más corta"); return; }
    st("Enviándoselo a Adrián…"); pb(.8);
    const ext = /webm/.test(blob.type) ? "webm" : /quicktime/.test(blob.type) ? "mov" : "mp4"; const path = `${cid}/${aid}/${Date.now()}.${ext}`;
    const { error } = await sb.storage.from("tecnica").upload(path, blob, { contentType: blob.type || "video/mp4", upsert: false }); if (error) throw error;
    const old = (S.tecV || []).filter(v => v.assignment_id === aid && v.ejercicio === n && v.estado === "nuevo");
    await q(sb.from("tec_videos").insert({ client_id: cid, assignment_id: aid, fecha: today(), ejercicio: n, path, dur_s: dur ? Math.round(dur) : null, bytes: blob.size }));
    for (const v of old) { await q(sb.from("tec_videos").delete().eq("id", v.id)).catch(() => { }); if (v.path) sb.storage.from("tecnica").remove([v.path]).catch(() => { }); }
    pb(1); S.tecV = await q(sb.from("tec_videos").select("id,assignment_id,ejercicio,estado,comentario,visto_en,created_at,path").order("created_at", { ascending: false }).limit(80)).catch(() => S.tecV);
    sheet(""); toast("Vídeo enviado. Adrián lo revisará ✓");
    document.querySelectorAll(".ex.wx").forEach(box => { if (box.dataset.exn !== n) return; const t = box.querySelector(".wxcam.ok, .wxcamw"); if (t) t.outerHTML = `<div class="wxcam ok"><span>✓ Vídeo enviado</span><label class="lnk">Repetir<input type="file" accept="video/*" capture="environment" hidden data-act-change="tec-file" data-n="${esc(n)}"></label></div>`; });
  } catch (e) { sheet(""); toast(errMsg(e)); }
}
function testBanner(c, titulo) {
  const ts = testsDe(c); if (!ts.length && !/\btest\b/i.test(String(titulo || ""))) return "";
  return `<div class="tstban"><span class="tstban-t">🎯 Hoy hay test</span>${ts.length ? `<b>${esc(ts.map(e => String(e.nombre).replace(/\s*\(.*\)\s*$/, "")).join(" · "))}</b>` : ""}<span>Duerme bien, calienta con calma y dalo todo con buena técnica. Es tu momento de demostrar lo que has mejorado.</span></div>`;
}
function exHead(e, meta, pg, n = 0, done = 0, open = false) {
  return `<details class="wxd" data-exd${open ? " open" : ""}><summary class="wxs"><div class="wxt">${e.bloque ? `<span class="wxb${/^[A-Z]\d+$/i.test(String(e.bloque).trim()) ? "" : " wxbn"}">${esc(e.bloque)}</span>` : ""}${esTestEj(e) ? TEST_BADGE : ""}<h3>${esc(String(e.nombre).replace(/\.$/, ""))}</h3>${meta ? `<p class="wxm">${esc(meta).replace(/\n/g, '<span class="wxsep"> · </span><br>')}</p>` : ""}</div>${n ? `<span class="wxc${done >= n ? " ok" : ""}" data-c="${n}">${done >= n ? "✓ " : ""}${done}/${n}</span>` : ""}<span class="wxchev" aria-hidden="true"></span></summary><div class="wxbody"><div class="wxtools"><div class="wxa">${exHasFicha(e.nombre) ? `<button type="button" class="wxi" data-act="ex-info" data-n="${esc(e.nombre)}" aria-label="Cómo se hace">${IC_INFO}</button>` : ""}<button type="button" class="wxi" data-act="ex-hist" data-n="${esc(e.nombre)}" aria-label="Historial">${IC_HIST}</button></div>
  ${(() => { const u = exVideo(e); return u ? `<button type="button" class="wxv" data-act="ex-video" data-u="${esc(u)}" data-n="${esc(e.nombre)}">${IC_PLAY}<span>Ver cómo se hace</span></button>` : `<a class="wxv buscar" href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.nombre + " técnica")}" target="_blank" rel="noopener noreferrer">${IC_PLAY}<span>Buscar vídeo</span></a>`; })()}${S.lvP && S.lvP[e.nombre] ? `<button type="button" class="wxv lvb" data-act="lv-ver" data-n="${esc(e.nombre)}"><span aria-hidden="true">📈</span><span>Mi perfil de velocidad</span></button>` : ""}</div>
  ${tecBox(e)}${pg ? (pg.kg != null ? recHtml(pg.kg, pg.src) : `<div class="wxp">${esc(pg.t)}</div>`) : ""}${sinTest(e.notas).trim() ? `<div class="wxn">${notasHtml(esTestEj(e) ? sinTest(e.notas) : e.notas, 60)}</div>` : ""}`;
}
const okBtn = (k, on) => `<button type="button" class="sok" data-act="set-ok" data-k="${k}" aria-pressed="${!!on}" aria-label="Serie hecha">${IC_OK}</button>`;
let wakeLock = null;
async function keepAwake(on) { try { if (on && "wakeLock" in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request("screen"); wakeLock.addEventListener("release", () => { wakeLock = null; }); } if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; } } catch { } }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && $("#f-workout")) keepAwake(true); });
function beep() { try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = beep.c || (beep.c = new C()); [0, .22, .44].forEach((d, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = i === 2 ? 1180 : 880; g.gain.setValueAtTime(0, c.currentTime + d); g.gain.linearRampToValueAtTime(.25, c.currentTime + d + .02); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + d + .18); o.connect(g).connect(c.destination); o.start(c.currentTime + d); o.stop(c.currentTime + d + .2); }); } catch { } }
function restStart(secs, label) {
  if (!secs) return; RT.dur = secs; RT.end = Date.now() + secs * 1000; RT.done = false; RT.label = label || "Descanso";
  try { localStorage.setItem("arc-rest", JSON.stringify({ end: RT.end, dur: RT.dur, label: RT.label })); } catch { }
  if (beep.c && beep.c.state === "suspended") beep.c.resume();
  restTick(); clearInterval(RT.iv); RT.iv = setInterval(restTick, 250);
}
function restStop() { clearInterval(RT.iv); RT.iv = null; RT.end = 0; try { localStorage.removeItem("arc-rest"); } catch { } const el = $("#rest"); if (el) el.remove(); }
function restTick() {
  if (!RT.end) return; if (!$("#f-workout")) { const el = $("#rest"); if (el) el.remove(); return; }
  let el = $("#rest"); if (!el) { el = document.createElement("div"); el.id = "rest"; el.setAttribute("role", "timer"); document.body.appendChild(el); el.innerHTML = `<svg viewBox="0 0 44 44" class="rring"><circle cx="22" cy="22" r="19"/><circle cx="22" cy="22" r="19" class="rp"/></svg><div class="rtxt"><span class="rl"></span><b class="rt"></b></div><div class="rbtns"><button type="button" data-act="rest-add" data-s="-15" aria-label="Quitar 15 segundos">−15</button><button type="button" data-act="rest-add" data-s="15" aria-label="Añadir 15 segundos">+15</button><button type="button" class="rx" data-act="rest-stop" aria-label="Cerrar temporizador">✕</button></div>`; }
  const left = Math.max(0, Math.round((RT.end - Date.now()) / 1000));
  el.querySelector(".rt").textContent = left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "¡Vamos!";
  el.querySelector(".rl").textContent = left ? RT.label : "Siguiente serie";
  el.querySelector(".rp").style.strokeDashoffset = String(119.4 * (1 - left / Math.max(1, RT.dur)));
  el.classList.toggle("fin", !left);
  if (!left && !RT.done) { RT.done = true; beep(); try { navigator.vibrate && navigator.vibrate([250, 120, 250]); } catch { } setTimeout(() => { if (RT.done && !(RT.end > Date.now())) restStop(); }, 6000); }
}
function restResume() { try { const r = JSON.parse(localStorage.getItem("arc-rest") || "null"); if (r && r.end > Date.now() - 5000) { RT.end = r.end; RT.dur = r.dur; RT.label = r.label; RT.done = false; clearInterval(RT.iv); RT.iv = setInterval(restTick, 250); restTick(); } } catch { } }
// Referencia discreta: lo que hizo la última vez en ese ejercicio
function exMarks(nombre, wo, prev) {
  if (!prev || !prev.s.length) return { html: "", best: 0 };
  const ss = prev.s.map(x => `<i><b>${esc(x.kg != null ? fmt(x.kg, 2) : "?")}</b> kg × <b>${esc(x.reps ?? "?")}</b></i>`).join("");
  return { best: 0, html: `<div class="mk-prev"><span class="mkl"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>Anterior · ${esc(fdate(prev.fecha, { day: "numeric", month: "short" }))}</span><span class="mks">${ss}</span></div>` };
}
async function viewWorkout(id) {
  loading("Entreno");
  const [ar, wo] = await Promise.all([q(sb.from("assignments").select("*").eq("id", id).limit(1)), q(sb.from("workouts").select("fecha,dia,sets").order("fecha", { ascending: false }).limit(150)), exLib().catch(() => [])]);
  const a = ar[0]; if (!a) { location.hash = "entreno"; return; }
  S.lvP = await lvPerfiles(a.client_id).catch(() => ({}));
  S.tecA = a.id; S.tecV = ((a.contenido || {}).ejercicios || []).length ? await q(sb.from("tec_videos").select("id,assignment_id,ejercicio,estado,comentario,visto_en,created_at,path").order("created_at", { ascending: false }).limit(80)).catch(() => []) : [];
  const c = a.contenido || {}; let draft = {}; try { draft = JSON.parse(localStorage.getItem(draftKey(id)) || "{}"); } catch { }
  const lastSets = name => { for (const w of wo) { const s = (w.sets || []).filter(x => x.ejercicio === name); if (s.length) return { fecha: w.fecha, s }; } return null; };
  const exs = c.ejercicios || [];
  const sub = cap(fdate(a.fecha, { weekday: "long", day: "numeric", month: "short" }));
  const nSeries = exs.reduce((t, e) => t + (e.series && e.series.length ? e.series.filter(x => x.tipo !== "aprox").length : seriesOf(e.sxr) || 0), 0);
  const metaOf = exMeta;
  const notas = [c.notas, c.detalle].filter(Boolean).join("\n\n");
  // Paso previo: resumen de la sesión y botón para empezar
  if (a.hecho && !draft.t0 && !S.sub.repetir) {
    const logs = await q(sb.from("workouts").select("*").eq("assignment_id", id).order("created_at", { ascending: false })).catch(() => []);
    if (logs.length) {
      S.coach.wo = { ...(S.coach.wo || {}), ...Object.fromEntries(logs.map(w => [w.id, w])) };
      shell(a.tipo === "cardio" ? "Cardio" : "Entreno", `<div class="wkhero"><p class="wkd">${esc(sub)}</p><h2>${esc(a.titulo)}</h2><p class="wkdn">Hecho ✓</p></div>
      ${logs.map(w => `<div class="card svin solo wkres"><div class="svk full">${sesKpis(w).map(([v, l]) => `<span><b>${esc(v)}</b><em>${l}</em></span>`).join("")}</div>${sesBody(w)}<button type="button" class="btn block" data-act="wo-edit" data-id="${esc(w.id)}">Editar</button><button type="button" class="btn ghost block" data-act="w-foto" data-id="${esc(w.id)}">📸 Foto para tu historia</button></div>`).join("")}
      <button type="button" class="lnk ddedit" data-act="w-repetir" data-id="${esc(id)}">Hacerlo otra vez</button>`, { back: "entreno", noTabs: true });
      return;
    }
  }
  S.sub.repetir = false;
  if (exs.length && !draft.t0) {
    shell(a.tipo === "cardio" ? "Cardio" : "Entreno", `<div class="wkhero"><p class="wkd">${esc(sub)}</p><h2>${esc(a.titulo)}</h2>
      <div class="wkst"><span><b>${exs.length}</b> ejercicios</span>${nSeries ? `<span><b>${nSeries}</b> series</span>` : ""}${c.dur_est ? `<span><b>≈ ${esc(c.dur_est)}</b> min</span>` : ""}</div>
      ${c.objetivo ? `<p class="wko">${esc(c.objetivo)}</p>` : ""}</div>
    ${testBanner(c, a.titulo)}${tecBanner(exs)}
    ${a.hecho ? `<div class="wkdone">Lo vas a hacer otra vez. Se guarda como un registro nuevo.</div>` : ""}
    ${c.calentamiento ? `<div class="card wkc"><h2>Calentamiento</h2>${notasHtml(c.calentamiento)}</div>` : ""}
    ${notas ? `<div class="card wkc"><h2>Notas de Adrián</h2>${notasHtml(notas)}</div>` : ""}
    <div class="card wkc"><h2>Lo que toca hoy</h2><ol class="wkl">${(() => { const G = wkGroups(exs); const li = e => `<li${esTestEj(e) ? ' class="wktest"' : ""}><b>${esTestEj(e) ? TEST_BADGE : ""}${esc(String(e.nombre).replace(/\.$/, ""))}</b><span>${esc(metaOf(e))}</span></li>`; return G ? G.map(g => `<li class="wkg"><span class="wkbl">${g.letra}</span>${esc(g.nombre || "Bloque " + g.letra)}</li>${g.idx.map(i => li(exs[i])).join("")}`).join("") : exs.map(li).join(""); })()}</ol></div>
    <div class="wkgo"><button type="button" class="btn pri block" data-act="w-start" data-id="${esc(id)}">Empezar entreno</button></div>`, { back: "entreno", noTabs: true });
    return;
  }
  S.wkOpen = exs.findIndex((e, ei) => { if (esAmrT(e)) { const v = (draft[`amr-${amrIni(exs, ei)}`] || {}).rondas; return v == null || v === ""; } const n = e.series && e.series.length ? e.series.length : seriesOf(e.sxr); if (!n) return !(draft[`${ei}-done`] || {}).hecho; for (let si = 0; si < n; si++) if (!(draft[`${ei}-${si}`] || {}).ok) return true; return false; });
  const exHtml = (e, ei) => {
    const n = seriesOf(e.sxr); const prev = lastSets(e.nombre); if (e.series && e.series.length) return presClient(e, ei, prev, draft, wo);
    const prevKg = prev ? Math.max(...prev.s.filter(x => !esAprox(x)).map(x => num(x.kg)).filter(x => x != null), -Infinity) : null; const pk = prevKg != null && isFinite(prevKg) ? prevKg : null;
    let pg = progTxt(e.prog, pk); const mk = exMarks(e.nombre, wo, prev); const rs = restSecs(e.descanso);
    if ((!pg || pg.kg == null) && !esTestEj(e)) { const b = base1rm(e, wo); const kg = cargaRec(repsPide(e.sxr), /^\s*\d/.test(String(e.rir || "")) ? e.rir : "", "", b); if (kg != null) pg = { t: "", kg, src: b.src }; }
    const nd = n ? Array.from({ length: n }, (_, si) => (draft[`${ei}-${si}`] || {}).ok ? 1 : 0).reduce((a, b) => a + b, 0) : ((draft[`${ei}-done`] || {}).hecho ? 1 : 0);
    return `<div class="ex wx" data-rest="${rs}" data-exn="${esc(e.nombre)}">${exHead(e, metaOf(e), pg, n || 1, nd, ei === S.wkOpen)}${n ? mk.html : ""}
    ${n ? `<div class="seth"><span></span><span>Kg</span><span>Reps</span><span>${esTestEj(e) ? "" : "RIR"}</span><span></span></div><div class="sets">${Array.from({ length: n }, (_, si) => { const k = `${ei}-${si}`; const dv = draft[k] || {}; const pv = prev && prev.s[si]; return `<div class="set${si < aproxOf(e.sxr) ? " t-aprox" : ""}${dv.ok ? " done" : ""}" data-k="${k}"><span class="n">${si + 1}</span><input inputmode="decimal" aria-label="Kilos serie ${si + 1}" data-k="${k}" data-f="kg" value="${esc(dv.kg ?? "")}" placeholder="${esc(pg && pg.kg != null ? pg.kg : "–")}"><input inputmode="numeric" aria-label="Repeticiones serie ${si + 1}" data-k="${k}" data-f="reps" value="${esc(dv.reps ?? "")}" placeholder="${esc(repsPide(e.sxr, si) || "–")}">${esTestEj(e) ? "<span></span>" : `<input inputmode="numeric" aria-label="Repeticiones que te quedaban serie ${si + 1}" data-k="${k}" data-f="rir" value="${esc(dv.rir ?? "")}" placeholder="${esc(/^\s*\d+([.,]\d+)?(\s*[-–]\s*\d+([.,]\d+)?)?\s*$/.test(String(e.rir || "")) ? String(e.rir).trim().replace(/\s*-\s*/g, "–") : "–")}">`}${okBtn(k, dv.ok)}</div>`; }).join("")}</div>`
      : `<label class="wxdone"><input type="checkbox" data-k="${ei}-done" data-f="hecho" ${draft[`${ei}-done`] && draft[`${ei}-done`].hecho ? "checked" : ""}><span>Hecho</span></label>`}</div>`;
  };
  shell(a.titulo, `
  ${testBanner(c, a.titulo)}
  ${c.calentamiento || notas || c.objetivo ? `<details class="card wkinfo"><summary>Calentamiento y notas</summary>${c.objetivo ? `<p class="ntp"><b>Objetivo</b>${esc(c.objetivo)}</p>` : ""}${c.calentamiento ? `<p class="ntp"><b>Calentamiento</b>${esc(txtParas(c.calentamiento).map(p => [p.head, ...p.ls].filter(Boolean).join("\n")).join("\n"))}</p>` : ""}${notas ? notasHtml(notas) : ""}</details>` : ""}
  <form id="f-workout" data-id="${esc(id)}" class="wkform">
  ${(() => { const G = wkGroups(exs); const runs = supRuns(exs); const one = ei => exNotaWrap(ei, draft, exHtml(exs[ei], ei));
    const pinta = idx => runs.filter(r => r.idx.some(i => idx.includes(i))).map(r => { const ii = r.idx.filter(i => idx.includes(i)); if (r.amr) return amrHtml(ii, exs, draft); return r.sup && ii.length >= 2 ? supWrap(ii, ii.map(one).join("")) : ii.map(one).join(""); }).join("");
    if (!G) return pinta(exs.map((_, i) => i));
    const exOk = (e, ei) => { if (esAmrT(e)) { const v = (draft[`amr-${amrIni(exs, ei)}`] || {}).rondas; return v != null && v !== ""; } const n = e.series && e.series.length ? e.series.length : seriesOf(e.sxr); if (!n) return !!(draft[`${ei}-done`] || {}).hecho; for (let si = 0; si < n; si++) if (!(draft[`${ei}-${si}`] || {}).ok) return false; return true; };
    return G.map(g => { const d = g.idx.filter(i => exOk(exs[i], i)).length, n = g.idx.length, op = g.idx.includes(S.wkOpen);
      return `<details class="wblk"${op ? " open" : ""}><summary class="wkbh"><span class="wkbl">${g.letra}</span><span class="wkbn">${esc(g.nombre || "Bloque " + g.letra)}${runs.some(r => r.sup && g.idx.filter(i => r.idx.includes(i)).length >= 2) ? ` <span class="wsupc">🔗 ${supNombre(Math.max(...runs.filter(r => r.sup).map(r => g.idx.filter(i => r.idx.includes(i)).length)))}</span>` : ""}</span><span class="wkbc${d >= n ? " ok" : ""}" data-n="${n}">${d >= n ? "✓ " : ""}${d}/${n}</span><span class="wxchev" aria-hidden="true"></span></summary><div class="wkbb">${pinta(g.idx)}</div></details>`; }).join(""); })()}
  <input type="hidden" name="rpe"><input type="hidden" name="com">
  <p class="wkhelp">Toca ✓ al acabar cada serie. Si dejas una casilla vacía se usa el número gris. RIR: repeticiones que aún podías hacer con buena técnica.</p>
  <div class="wkend"><button type="button" class="btn pri block" data-act="w-fin">Terminar entreno</button></div>
  </form>`, { back: "entreno", noTabs: true, sub, right: exs.length ? `<button type="button" class="wkclock" data-act="w-clock" data-id="${esc(id)}" aria-label="Tiempo de entreno, toca para ver opciones"><i></i><b id="w-dur">${esc(clockTxt(draft))}</b></button>` : "" });
  keepAwake(true); restResume(); clearInterval(S.durT); S.durT = setInterval(durTick, 1000);
}
// Tocar el cronómetro: seguir, poner el tiempo a cero o cancelar el entreno (por si se empezó sin querer)
function wClock(id) {
  let d = {}; try { d = JSON.parse(localStorage.getItem(draftKey(id)) || "{}"); } catch { }
  const n = Object.keys(d).filter(k => /^\d+-/.test(k) && d[k] && (d[k].ok || d[k].kg || d[k].reps || d[k].hecho || d[k].t)).length;
  sheet(`<h2>Tiempo de entreno</h2><p class="small muted" style="margin:-4px 0 0">${n ? `Llevas ${n} ${n === 1 ? "dato apuntado" : "datos apuntados"}.` : "Aún no has apuntado nada."}</p>
  <div style="display:flex;flex-direction:column;gap:10px">
  <button type="button" class="btn pri block" data-act="close">Seguir entrenando</button>
  <button type="button" class="btn block" data-act="w-cero" data-id="${esc(id)}">Poner el tiempo a cero</button>
  <button type="button" class="btn block danger" data-act="w-cancel" data-id="${esc(id)}">Cancelar entreno</button>
  ${n ? `<p class="tiny muted" style="margin:0">Al cancelar se borra lo que has apuntado en este entreno. No se guarda nada.</p>` : `<p class="tiny muted" style="margin:0">Al cancelar vuelves a la pantalla de antes de empezar y el tiempo se para.</p>`}</div>`);
}
function wCancelar(id, cero) {
  let d = {}; try { d = JSON.parse(localStorage.getItem(draftKey(id)) || "{}"); } catch { }
  if (cero) { d.t0 = Date.now(); d.tl = d.t0; delete d.tf; try { localStorage.setItem(draftKey(id), JSON.stringify(d)); } catch { } sheet(""); const b = $("#w-dur"); if (b) b.textContent = clockTxt(d); toast("Tiempo a cero"); return; }
  try { localStorage.removeItem(draftKey(id)); } catch { }
  clearInterval(S.durT); S.durT = null; restStop(); keepAwake(false); sheet(""); toast("Entreno cancelado. No se ha guardado nada"); viewWorkout(id);
}
function wStart(id) { let d = {}; try { d = JSON.parse(localStorage.getItem(draftKey(id)) || "{}"); } catch { } d.t0 = Date.now(); d.tl = d.t0; delete d.tf; try { localStorage.setItem(draftKey(id), JSON.stringify(d)); } catch { } if (beep.c && beep.c.state === "suspended") beep.c.resume(); viewWorkout(id); }
function setOk(btn) {
  const row = btn.closest(".set,.pset"); const f = btn.closest("#f-workout"); if (!row || !f) return;
  const on = btn.getAttribute("aria-pressed") !== "true";
  const ins = [...row.querySelectorAll("input[data-k]")];
  if (on) {
    ins.forEach(i => { if (!i.value.trim() && i.dataset.f !== "vel" && num(i.placeholder) != null) { i.value = i.placeholder; saveDraftFrom(i); } });
    const reps = ins.find(i => i.dataset.f === "reps"); if (reps && !reps.value.trim()) { toast("Apunta las repeticiones"); reps.focus(); return; }
  }
  btn.setAttribute("aria-pressed", String(on)); row.classList.toggle("done", on);
  let d = {}; try { d = JSON.parse(localStorage.getItem(draftKey(f.dataset.id)) || "{}"); } catch { }
  const o = d[btn.dataset.k] || {}; o.ok = on; d[btn.dataset.k] = o; d.tl = Date.now(); if (!d.t0) d.t0 = d.tl;
  try { localStorage.setItem(draftKey(f.dataset.id), JSON.stringify(d)); } catch { }
  wkProgress(row.closest(".ex.wx"), on);
  if (on) { try { navigator.vibrate && navigator.vibrate(30); } catch { } const r = row.closest("[data-rest]") && row.matches("[data-rest]") ? row : row.closest("[data-rest]"); const s2 = r ? +r.dataset.rest : 0; const ex = row.closest("[data-exn]"); const next = [...row.parentElement.children].slice([...row.parentElement.children].indexOf(row) + 1).some(x => !x.classList.contains("done"));
    const sup = row.closest(".wsup");
    if (sup) { // superserie: de un ejercicio al siguiente sin descanso; al cerrar la ronda, descanso y vuelta al primero
      const mem = [...sup.querySelectorAll(".ex.wx")]; const j = mem.indexOf(row.closest(".ex.wx")); const pend = x => x.querySelector(".set:not(.done):not(.t-aprox), .pset:not(.done):not(.t-aprox)");
      const ir = x => { if (!x) return; const d = x.querySelector(".wxd"); if (d) d.open = true; const p = pend(x); x.classList.add("wsupnow"); setTimeout(() => x.classList.remove("wsupnow"), 1400); setTimeout(() => (p || x).scrollIntoView({ behavior: "smooth", block: "center" }), 250); };
      const sig = mem.slice(j + 1).find(pend); const quedan = mem.some(pend);
      if (sig) ir(sig);
      else if (quedan) { const rs = Math.max(0, ...mem.map(x => +x.dataset.rest || 0)); if (rs) restStart(rs, "Descanso · " + supNombre(mem.length).toLowerCase()); ir(mem.find(pend)); }
      return; }
    if (s2 && next) restStart(s2, ex ? ex.dataset.exn : "Descanso"); }
}
function wkProgress(ex, justDone) {
  if (!ex) return; const c = ex.querySelector(".wxc"); if (!c) return;
  const n = +c.dataset.c; const d = ex.querySelectorAll(".set.done,.pset.done").length + ex.querySelectorAll('input[data-f="hecho"]:checked').length;
  c.textContent = (d >= n ? "✓ " : "") + d + "/" + n; c.classList.toggle("ok", d >= n);
  const blk = ex.closest(".wblk"); if (blk) { const bc = blk.querySelector(".wkbc"), bn = +bc.dataset.n, bd = blk.querySelectorAll(".wxc.ok").length; bc.textContent = (bd >= bn ? "✓ " : "") + bd + "/" + bn; bc.classList.toggle("ok", bd >= bn); }
  if (justDone && d >= n) { const all = [...document.querySelectorAll("#f-workout .ex.wx")]; const next = all.slice(all.indexOf(ex) + 1).find(x => { const cc = x.querySelector(".wxc"); return cc && !cc.classList.contains("ok"); });
    setTimeout(() => { const dd = ex.querySelector(".wxd"); if (dd) dd.open = false; if (blk && blk.querySelector(".wkbc.ok") && (!next || next.closest(".wblk") !== blk)) blk.open = false; if (next) { const nb = next.closest(".wblk"); if (nb) nb.open = true; const nd = next.querySelector(".wxd"); if (nd) nd.open = true; next.scrollIntoView({ behavior: "smooth", block: "start" }); } }, 600); }
}
function workoutSets(f, a) {
  const sets = [];
  // Solo cuentan las series marcadas con ✓. Si no se ha marcado ninguna (registro sin ✓), cuentan las que tengan datos.
  const anyOk = !!f.querySelector(".set.done,.pset.done");
  const rowOk = k => { if (!anyOk) return true; const el = f.querySelector(`[data-k="${k}"][data-f]`); const r = el && el.closest(".set,.pset"); return r ? r.classList.contains("done") : true; };
  const exsA = (a.contenido || {}).ejercicios || [];
  exsA.forEach((e, ei) => {
    if (esAmrT(e)) { const s0 = amrIni(exsA, ei); const v = (k, fl) => { const el = f.querySelector(`[data-k="${k}"][data-f="${fl}"]`); return el ? num(el.value) : null; };
      const rondas = v(`amr-${s0}`, "rondas"), rpe = v(`amr-${s0}`, "rpe"); let kg = v(`${ei}-0`, "kg"); if (kg == null && rondas != null) { const el = f.querySelector(`[data-k="${ei}-0"][data-f="kg"]`); if (el && num(el.placeholder) != null) kg = num(el.placeholder); }
      if (rondas != null || kg != null || rpe != null) sets.push({ ejercicio: e.nombre, serie: 1, kg, reps: null, rir: null, tipo: "amrap_t", rondas, rpe, amrap: String(e.bloque || "").trim() }); return; }
    if (e.series && e.series.length) { e.series.forEach((x, si) => { const g = fld => { const el = f.querySelector(`[data-k="${ei}-${si}"][data-f="${fld}"]`); return el ? num(el.value) : null; }; let kg = g("kg"); const reps = g("reps"), rpe = g("rpe"), esf = g("esf"), vel = g("vel"); let rir = g("rir");
      if (kg == null) { const el = f.querySelector(`[data-k="${ei}-${si}"][data-f="kg"]`); if (el && el.dataset.plan != null && reps != null && num(el.placeholder) != null) kg = num(el.placeholder); }
      if (rir == null && rpe != null) rir = Math.max(0, 10 - rpe);
      if ((kg != null || reps != null) && rowOk(`${ei}-${si}`)) { const o = { ejercicio: e.nombre, serie: si + 1, kg, reps, rir }; if (rpe != null) o.rpe = rpe; if (esf != null) o.esf = esf; if (vel != null) o.vel = vel; if (x.tipo && x.tipo !== "normal") o.tipo = x.tipo;
        if (x.tipo === "drop") { let dk = g("dkg"); const dr = g("dreps"); if (dk == null && dr != null) dk = dropKg(x); if (dr != null) o.bajada = { kg: dk, reps: dr }; } sets.push(o); } }); return; }
    const n = seriesOf(e.sxr);
    if (!n) { const c = f.querySelector(`[data-k="${ei}-done"]`); if (c && c.checked) sets.push({ ejercicio: e.nombre, serie: 1, hecho: true }); return; }
    for (let si = 0; si < n; si++) { const g = fld => { const el = f.querySelector(`[data-k="${ei}-${si}"][data-f="${fld}"]`); return el ? num(el.value) : null; }; const kg = g("kg"), reps = g("reps"), rir = g("rir"); if ((kg != null || reps != null) && rowOk(`${ei}-${si}`)) sets.push(Object.assign({ ejercicio: e.nombre, serie: si + 1, kg, reps, rir }, si < aproxOf(e.sxr) ? { tipo: "aprox" } : {})); }
  });
  return sets;
}
async function openFin() {
  const f = $("#f-workout"); if (!f) return; const id = f.dataset.id;
  const a = (await q(sb.from("assignments").select("*").eq("id", id).limit(1)))[0]; if (!a) return;
  const sets = workoutSets(f, a); const exs = (a.contenido || {}).ejercicios || [];
  if (!sets.length && a.tipo === "workout" && exs.length) { toast("Apunta al menos una serie"); return; }
  let d = {}; try { d = JSON.parse(localStorage.getItem(draftKey(id)) || "{}"); } catch { }
  if (d.t0 && !d.tf) { d.tf = durFin(d); try { localStorage.setItem(draftKey(id), JSON.stringify(d)); } catch { } }
  restStop(); const st = sesStats({ sets }); const dur = durFiable(d); const est = num((a.contenido || {}).dur_est);
  const durV = d.dur != null && d.dur !== "" ? d.dur : dur != null ? dur : est != null ? est : "";
  // Día del entreno: si lo ha ido apuntando en directo, el día en que empezó (aunque guarde pasada la medianoche); si no, se lo pregunto
  const fDef = dur != null ? iso(new Date(d.t0)) : a.fecha && a.fecha < today() ? a.fecha : today();
  sheet(`<h2>Entreno terminado</h2>
  <div class="finst"><div><b>${st.series}</b><span>Series</span></div>${st.vol ? `<div><b>${esc(fmt(Math.round(st.vol)))} kg</b><span>Volumen</span></div>` : ""}</div>
  <form id="f-fin"><div class="f"><label for="fin-dur">¿Cuánto has entrenado? <span class="req-l">minutos</span></label><input id="fin-dur" name="dur" inputmode="numeric" maxlength="3" required value="${esc(durV)}" placeholder="Por ejemplo: 60"><span class="tiny muted">${dur != null ? "Calculado con tus series. Cámbialo si no es correcto." : "Pon el tiempo real de la sesión, sin contar descansos largos ni lo que hiciste después."}</span></div>
  ${dur != null ? `<input type="hidden" name="fecha" value="${esc(fDef)}">` : `<div class="f"><label for="fin-fecha">¿Qué día lo hiciste?</label><input id="fin-fecha" name="fecha" type="date" required value="${esc(fDef)}" max="${esc(today())}"></div>`}<div class="f"><label>¿Qué tan dura ha sido la sesión?</label>${rpePick("rpe", d.rpe)}</div>
  <div class="f"><label for="fin-com">Comentario para Adrián <span class="opt-l">opcional</span></label><textarea id="fin-com" name="com" rows="3" maxlength="2000" placeholder="Cómo te has sentido, molestias, algo que quieras contarme…">${esc(d.com || "")}</textarea></div>
  <button class="btn pri block">Guardar entreno</button><button type="button" class="btn ghost block" data-act="w-seguir">Seguir entrenando</button></form>`);
}
/* ===== Entrenador: corregir un entreno registrado por el cliente ===== */
const woSet = (x = {}, i = "") => `<div class="wes" data-i="${i}"><span class="wesn"></span><input name="e_kg" inputmode="decimal" value="${esc(x.kg ?? "")}" placeholder="–" aria-label="Kilos"><input name="e_r" inputmode="numeric" value="${esc(x.reps ?? "")}" placeholder="–" aria-label="Repeticiones"><input name="e_rir" inputmode="decimal" value="${esc(x.rir ?? "")}" placeholder="–" aria-label="RIR"><button type="button" class="wesx" data-act="wes-del" aria-label="Quitar serie">✕</button></div>`;
const woGroup = (nombre = "", sets = [{}], open = true) => `<details class="weg"${open ? " open" : ""}><summary><span class="wegn">${esc(nombre || "Ejercicio nuevo")}</span><span class="wegc">${sets.length} ${sets.length === 1 ? "serie" : "series"}</span><span class="wxchev" aria-hidden="true"></span></summary>
  <div class="wegb"><input name="g_n" list="dl-ex" value="${esc(nombre)}" placeholder="Nombre del ejercicio" aria-label="Ejercicio" class="wegin"><div class="wes wesh"><span>#</span><span>Kg</span><span>Reps</span><span>RIR</span><span></span></div><div class="wegs">${sets.map(([x, i]) => woSet(x, i)).join("")}</div>
  <div class="wega"><button type="button" class="btn sm" data-act="wes-add">+ Serie</button><button type="button" class="btn ghost sm bad" data-act="weg-del">Quitar ejercicio</button></div></div></details>`;
async function openWoEdit(id) {
  const w = (S.coach.wo || {})[id]; if (!w) return; await exLib().catch(() => []);
  const idx = new Map(); (w.sets || []).forEach((x, i) => { if (x.hecho) return; if (!idx.has(x.ejercicio)) idx.set(x.ejercicio, []); idx.get(x.ejercicio).push([x, i]); });
  const yo = S.me.role !== "coach";
  sheet(`<h2>${yo ? "Editar entreno" : "Corregir entreno"}</h2>
  <form id="f-woe" data-id="${esc(id)}" class="woe">
  <div class="woe-d"><div class="f"><label>Nombre</label><input name="dia" value="${esc(w.dia || "")}"></div><div class="f"><label>Fecha</label><input type="date" name="fecha" value="${esc(w.fecha)}" required></div><div class="f"><label>Dureza</label><input name="rpe" inputmode="numeric" value="${esc(w.rpe_sesion ?? "")}" placeholder="1–10"></div><div class="f"><label>Min</label><input name="dur" inputmode="numeric" value="${esc(w.duracion_min ?? "")}"></div></div>
  ${w.actividad ? "" : `<div class="woe-l"><b>Ejercicios</b><span class="tiny muted">Toca un ejercicio para ver y corregir sus series</span></div><div id="weg-list">${[...idx].map(([n, ss]) => woGroup(n, ss, false)).join("")}</div><button type="button" class="btn sm" data-act="weg-add" style="align-self:flex-start">+ Añadir ejercicio</button>`}
  <div class="f"><label>${yo ? "Tu comentario" : "Comentario del cliente"}</label><textarea name="com" rows="2">${esc(w.comentario || "")}</textarea></div>
  ${exDatalist()}
  <button class="btn pri block">Guardar cambios</button>${yo ? `<button type="button" class="btn ghost block" data-act="close">Cancelar</button>` : `<button type="button" class="btn ghost bad block" data-act="wo-del" data-id="${esc(id)}">Borrar este entreno</button>`}</form>`);
  woRenum();
}
function woRenum() { document.querySelectorAll("#weg-list .weg").forEach(g => { const rows = g.querySelectorAll(".wegs .wes"); rows.forEach((r, k) => r.querySelector(".wesn").textContent = k + 1); const c = g.querySelector(".wegc"); if (c) c.textContent = rows.length + (rows.length === 1 ? " serie" : " series"); }); }
async function saveWoEdit(f) {
  const id = f.dataset.id; const w = (S.coach.wo || {})[id]; if (!w) return;
  const rpe = num(f.rpe.value), dur = num(f.dur.value);
  if (rpe != null && (rpe < 1 || rpe > 10)) { toast("La dureza va de 1 a 10"); return; }
  let sets = w.sets || [];
  if (!w.actividad) {
    const keep = sets.filter(x => x.hecho); const out = [];
    for (const g of f.querySelectorAll("#weg-list .weg")) { const ej = g.querySelector('[name="g_n"]').value.trim(); const rows = [...g.querySelectorAll(".wegs .wes")]; if (!ej) { if (rows.some(r => [...r.querySelectorAll("input")].some(i => i.value.trim()))) { toast("Pon el nombre del ejercicio"); g.open = true; g.querySelector('[name="g_n"]').focus(); return; } continue; }
      let k = 0; for (const r of rows) { const v = n => num(r.querySelector(`[name="${n}"]`).value); const kg = v("e_kg"), reps = v("e_r"), rir = v("e_rir"); if (kg == null && reps == null) continue; const orig = r.dataset.i !== "" ? sets[+r.dataset.i] || {} : {}; out.push({ ...orig, ejercicio: ej, serie: ++k, kg, reps, rir }); } }
    sets = [...out, ...keep];
  }
  const b = f.querySelector("button.pri"); b.disabled = true;
  try { await q(sb.from("workouts").update({ dia: f.dia.value.trim() || w.dia, fecha: f.fecha.value || w.fecha, rpe_sesion: rpe, duracion_min: dur, comentario: f.com.value.trim(), sets }).eq("id", id)); sheet(""); toast(S.me.role === "coach" ? "Entreno corregido" : "Cambios guardados"); if (S.me.role === "coach") { S.coach.keep = true; viewCoachClient(S.coach.cid); } else route(); }
  catch (e) { toast(errMsg(e)); b.disabled = false; }
}
/* ===== Al terminar: animar a compartir el entreno etiquetando a @liftadri ===== */
const IG = "@liftadri";
const shareStats = d => [d.dur != null ? [durTxt(d.dur), "Duración"] : null, d.ej ? [String(d.ej), d.ej === 1 ? "Ejercicio" : "Ejercicios"] : null, d.pr ? [String(d.pr), d.pr === 1 ? "Récord" : "Récords"] : null, d.vol ? [fmt(Math.round(d.vol)) + " kg", "Volumen"] : null].filter(Boolean);
function openShareDone() {
  const d = S.share; if (!d) return;
  sheet(`<div class="shdone"><div class="shok">${IC_OK}</div><h2>${d.otra ? esc(d.titulo) : "¡Entreno completado!"}</h2><p class="small muted">${d.otra ? esc(cap(fdate(d.fecha, { weekday: "long", day: "numeric", month: "long" }))) : "Buen trabajo. Ya le llega todo a Adrián."}</p>
  <div class="finst">${shareStats(d).map(([v, l]) => `<div${/^Récord/.test(l) ? ' class="pr"' : ""}><b>${esc(v)}</b><span>${l}</span></div>`).join("")}</div></div>
  <div class="shcta"><b>¿Lo celebras?</b><span>Hazte una foto, súbela a tu historia y etiqueta a <b>${IG}</b>. Te pongo tu entreno encima de la foto.</span></div>
  <button type="button" class="btn pri block" data-act="cam-open">📸 Abrir la cámara</button>
  <label class="btn block shpick">Elegir una de la galería<input type="file" accept="image/*" data-act-change="sh-foto" hidden></label>
  <button type="button" class="btn ghost block" data-act="sh-sinfoto">Compartir sin foto</button>
  <button type="button" class="btn ghost block" data-act="close">Ahora no</button>`);
}
async function shareImage(file, est = "clasico") {
  const d = S.share || {}; const W = 1080, H = 1920; const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  const load = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
  let im = null;
  if (file) { const url = URL.createObjectURL(file); try { im = await load(url); } finally { URL.revokeObjectURL(url); } }
  const cover = (ctx, f = "") => { if (!im) { const g = ctx.createRadialGradient(W, 0, 0, W, 0, 1500); g.addColorStop(0, "#6a2a12"); g.addColorStop(1, "#141518"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); return; } const r = Math.max(W / im.width, H / im.height), w = im.width * r, h = im.height * r; ctx.filter = f || "none"; ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); ctx.filter = "none"; };
  cover(x);
  await document.fonts.ready.catch(() => { });
  const F = (w, sz) => `${w} ${sz}px Geist, system-ui, sans-serif`;
  const t = String(d.titulo || "Entreno").replace(/\s+/g, " ").trim();
  const st = shareStats(d);
  const M = 96, BOT = H - 330; // márgenes: fuera de las zonas que tapa Instagram
  const fade = (h, a) => { const g = x.createLinearGradient(0, H - h, 0, H); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(.5, `rgba(0,0,0,${a * .6})`); g.addColorStop(1, `rgba(0,0,0,${a})`); x.fillStyle = g; x.fillRect(0, H - h, W, h); };
  x.textBaseline = "alphabetic";
  {
    fade(900, .72); x.textAlign = "left"; x.shadowColor = "rgba(0,0,0,.3)"; x.shadowBlur = 10;
    // Título que se ajusta al ancho: tamaño normal si cabe; si no, más pequeño; si aun así no cabe, en dos líneas (y «…» solo si no hay otra)
    const maxW = W - M * 2, wid = (s, sz) => { x.font = F(800, sz); return x.measureText(s).width; };
    let sz = 92, lines = [t];
    while (sz > 64 && wid(t, sz) > maxW) sz -= 2;
    if (wid(t, sz) > maxW) {
      const two = s2 => { const ws = t.split(" "); let best = null; for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(" "), b = ws.slice(i).join(" "); const m = Math.max(wid(a, s2), wid(b, s2)); if (!best || m < best.m) best = { a, b, m }; } return best; };
      // Si el nombre trae « · », se corta ahí (sin dejar el punto colgando); si no, por la palabra que deja las dos líneas más parejas
      const cut = t.split(/\s+[·|\-–—]\s+/); let byDot = null;
      if (cut.length > 1) { let best = null; for (let i = 1; i < cut.length; i++) { const a = cut.slice(0, i).join(" · "), b = cut.slice(i).join(" · "); const m = Math.max(wid(a, 76), wid(b, 76)); if (!best || m < best.m) best = { a, b, m }; } byDot = best; }
      sz = 76; if (byDot) { while (sz > 52 && Math.max(wid(byDot.a, sz), wid(byDot.b, sz)) > maxW) sz -= 2; }
      if (byDot && Math.max(wid(byDot.a, sz), wid(byDot.b, sz)) <= maxW) lines = [byDot.a, byDot.b];
      else { sz = 76; let b2 = two(sz); while (sz > 52 && (!b2 || b2.m > maxW)) { sz -= 2; b2 = two(sz); } if (b2) lines = [b2.a, b2.b]; }
      lines = lines.map(l => { if (wid(l, sz) <= maxW) return l; let c = l; while (c.length > 1 && wid(c + "…", sz) > maxW) c = c.slice(0, -1); return c.trimEnd() + "…"; });
    }
    const lh = Math.round(sz * 1.08), yT = BOT - 160, up = (lines.length - 1) * lh;
    x.font = F(600, 32); x.fillStyle = "#ff7a3d"; x.fillText("Entreno completado", M, BOT - 160 - Math.max(90, sz) - up);
    x.font = F(800, sz); x.fillStyle = "#fff"; lines.forEach((l, i) => x.fillText(l, M, yT - up + i * lh));
    const ws = st.map(([v, l]) => { x.font = F(750, 54); const a1 = x.measureText(v).width; x.font = F(500, 26); return Math.max(a1, x.measureText(l).width, 90); });
    const gap = Math.max(36, Math.min(72, (W - M * 2 - ws.reduce((a, b) => a + b, 0)) / Math.max(1, st.length - 1)));
    let sx = M; st.forEach(([v, l], k) => { x.font = F(750, 54); x.fillStyle = /^Récord/.test(l) ? "#ff7a3d" : "#fff"; x.fillText(v, sx, BOT - 40); x.font = F(500, 26); x.fillStyle = "rgba(255,255,255,.7)"; x.fillText(l, sx, BOT); sx += ws[k] + gap; });
    x.shadowBlur = 0; x.fillStyle = "rgba(255,255,255,.35)"; x.fillRect(M, BOT + 46, W - M * 2, 2);
    x.shadowBlur = 10; x.font = F(600, 30); x.fillStyle = "#fff"; x.textAlign = "right"; x.fillText(IG, W - M, BOT + 100); x.textAlign = "left"; x.fillStyle = "rgba(255,255,255,.7)"; x.fillText(fdate(d.fecha || today(), { day: "numeric", month: "long" }), M, BOT + 100);
  }
  return await new Promise(ok => c.toBlob(b => ok(b), "image/jpeg", .92));
}
/* ===== Cámara propia: trasera por defecto, cambiar a la delantera y tirar de la galería ===== */
const CAM = { st: null, facing: "environment" };
function camStop() { if (CAM.st) CAM.st.getTracks().forEach(t => t.stop()); CAM.st = null; }
function camClose() { camStop(); const el = $("#cam"); if (el) el.remove(); }
async function camStart() {
  camStop(); const v = $("#cam video"); if (!v) return;
  try { CAM.st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: CAM.facing }, width: { ideal: 1920 }, height: { ideal: 1920 } }, audio: false }); v.srcObject = CAM.st; v.classList.toggle("mirror", CAM.facing === "user"); await v.play().catch(() => { }); }
  catch (e) { camClose(); toast("No se pudo abrir la cámara. Usa el botón de la galería o revisa los permisos."); const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.setAttribute("capture", "environment"); i.onchange = () => { const f = i.files && i.files[0]; if (f) shareFlow(f); }; i.click(); }
}
function camOpen() {
  if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) { const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.setAttribute("capture", "environment"); i.onchange = () => { const f = i.files && i.files[0]; if (f) shareFlow(f); }; i.click(); return; }
  sheet(""); CAM.facing = "environment";
  document.body.insertAdjacentHTML("beforeend", `<div id="cam" role="dialog" aria-label="Cámara"><video playsinline muted autoplay></video>
  <button type="button" class="camx" data-act="cam-close" aria-label="Cerrar cámara">✕</button>
  <div class="cambar"><label class="camb" aria-label="Elegir de la galería"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg><input type="file" accept="image/*" data-act-change="sh-foto" hidden></label>
  <button type="button" class="camshot" data-act="cam-shot" aria-label="Hacer foto"></button>
  <button type="button" class="camb" data-act="cam-flip" aria-label="Cambiar de cámara"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7h-3l-2-3H9L7 7H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1Z"/><path d="M9 13a3 3 0 0 1 5-2.2M15 13a3 3 0 0 1-5 2.2"/><path d="m14 9 .5 2-2 .3M10 17l-.5-2 2-.3"/></svg></button></div></div>`);
  camStart();
}
function camShot() {
  const v = $("#cam video"); if (!v || !v.videoWidth) return;
  const c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight; const x = c.getContext("2d");
  if (CAM.facing === "user") { x.translate(c.width, 0); x.scale(-1, 1); }
  x.drawImage(v, 0, 0); const el = $("#cam"); if (el) el.classList.add("flash");
  c.toBlob(b => { camClose(); if (b) shareFlow(new File([b], "foto.jpg", { type: "image/jpeg" })); }, "image/jpeg", .92);
}
async function shareFlow(file) {
  if (file !== undefined) S.shareSrc = file; const est = "clasico";
  if (!$("#modal-root .shprev")) sheet(`<h2>Preparando tu foto…</h2><div class="empty">Un segundo</div>`);
  try {
    const blob = await shareImage(S.shareSrc, est); const f = new File([blob], "entreno-liftadri.jpg", { type: "image/jpeg" }); if (S.shareUrl) URL.revokeObjectURL(S.shareUrl); const url = S.shareUrl = URL.createObjectURL(blob);
    try { await navigator.clipboard.writeText(IG); } catch { }
    S.shareFile = f; const can = !!(navigator.canShare && navigator.canShare({ files: [f] }));
    sheet(`<h2>Tu foto, lista</h2><img class="shprev" src="${url}" alt="Vista previa de la foto para compartir">
    <div class="shcta"><b>Último paso</b><span>${can ? `Toca el botón, elige <b>Instagram</b> y luego <b>Historia</b>. Etiqueta a <b>${IG}</b>, que ya lo tienes copiado para pegarlo.` : `Guárdala, ábrela desde Instagram y <b>etiqueta a ${IG}</b>. Ya lo he copiado: solo tienes que pegarlo.`}</span></div>
    ${can ? `<button type="button" class="btn pri block" data-act="sh-compartir">Subir a mi historia</button>` : ""}
    <a class="btn ${can ? "" : "pri "}block" href="${url}" download="entreno-liftadri.jpg">Guardar en mi galería</a>
    <button type="button" class="btn ghost block" data-act="close">Cerrar</button>`);
  } catch (e) { toast(errMsg(e)); sheet(""); }
}
function wSeguir() { const f = $("#f-workout"); if (f) { let d = {}; try { d = JSON.parse(localStorage.getItem(draftKey(f.dataset.id)) || "{}"); } catch { } delete d.tf; try { localStorage.setItem(draftKey(f.dataset.id), JSON.stringify(d)); } catch { } } closeSheet(); }

/* Series ordenadas: carga, repeticiones y RIR */
const kgTxt = v => v == null || v === "" ? "—" : fmt(v, 2) + " kg";
const setPill = y => y.hecho ? `<span class="sp ok">Hecho ✓</span>` : `<span class="sp"><b>${esc(y.kg != null ? fmt(y.kg, 2) : "—")}</b><small>kg</small> × <b>${esc(y.reps ?? "—")}</b>${y.rpe != null ? `<em>RPE ${esc(y.rpe)}</em>` : y.rir != null && y.rir !== "" ? `<em>RIR ${esc(y.rir)}</em>` : ""}${y.vel != null ? `<em>${esc(y.vel)} m/s</em>` : ""}${y.bajada ? `<em>+ ${esc(y.bajada.kg != null ? fmt(y.bajada.kg, 2) : "—")} kg × ${esc(y.bajada.reps ?? "—")}</em>` : ""}${y.tipo ? `<i>${esc(tipoHum(y.tipo))}</i>` : ""}</span>`;
const groupSets = sets => { const g = []; (sets || []).forEach(x => { let e = g.find(z => z.n === x.ejercicio); if (!e) g.push(e = { n: x.ejercicio, s: [] }); e.s.push(x); }); return g; };
function sessionTable(sets, notas = {}) {
  const g = groupSets(sets); if (!g.length) return `<div class="empty">Sin series registradas.</div>`;
  return `<div class="tbl"><table class="stab"><thead><tr><th>Ejercicio</th><th class="n">Serie</th><th class="n">Carga</th><th class="n">Reps</th><th class="n">RIR</th><th class="n">1RM est.</th></tr></thead><tbody>${g.map(e => e.s.map((y, i) => `<tr class="${i === 0 ? "first" : ""}">${i === 0 ? `<td rowspan="${e.s.length}" class="exn"><button class="lnk linkbtn" data-act="ex-hist" data-n="${esc(e.n)}">${esc(e.n)}</button></td>` : ""}<td class="n muted">${esAprox(y) ? `<span class="tiny">Aprox.</span>` : `${e.s.filter(z => !esAprox(z)).indexOf(y) + 1}${y.tipo && y.tipo !== "normal" ? `<div class="tiny">${esc(pTipo(y.tipo))}</div>` : ""}`}</td>${y.hecho ? `<td class="n" colspan="4"><span class="sp ok">Hecho ✓</span></td>` : `<td class="n"><b>${esc(kgTxt(y.kg))}</b></td><td class="n">${esc(y.reps ?? "—")}</td><td class="n">${y.rpe != null ? "RPE " + esc(y.rpe) : esc(y.rir ?? "—")}${y.vel != null ? `<div class="tiny muted">${esc(y.vel)} m/s</div>` : ""}</td><td class="n muted">${!esAprox(y) && e1rm(y.kg, y.reps, y.rir) ? fmt(e1rm(y.kg, y.reps, y.rir)) + " kg" : "—"}</td>`}</tr>`).join("") + (notas && notas[e.n] ? `<tr class="nrow"><td colspan="6"><div class="exn-nota"><span>Comentario</span>${esc(notas[e.n])}</div></td></tr>` : "")).join("")}</tbody></table></div>`;
}
// Solo cuentan las series efectivas: las de aproximación/calentamiento no suman series ni volumen
const esAprox = x => /aprox|calent|warm/i.test(String(x.tipo || ""));
// Récords de la sesión: ejercicios cuyo mejor 1RM estimado supera la mejor marca anterior (+0,5 %)
const prCount = (sets, prev) => { const ok = x => !x.hecho && !esAprox(x) && num(x.kg) != null && num(x.reps) != null; const best = {}; (prev || []).forEach(w => (w.sets || []).filter(ok).forEach(x => { const e = e1rm(x.kg, x.reps, x.rir); if (e && e > (best[x.ejercicio] || 0)) best[x.ejercicio] = e; })); const hoy = {}; (sets || []).filter(ok).forEach(x => { const e = e1rm(x.kg, x.reps, x.rir); if (e && e > (hoy[x.ejercicio] || 0)) hoy[x.ejercicio] = e; }); return Object.keys(hoy).filter(k => best[k] && hoy[k] > best[k] * 1.005).length; };
const sesStats = w => { const all = (w.sets || []).filter(x => !esAprox(x)); const ss = all.filter(x => !x.hecho); const vol = ss.reduce((a, x) => a + (num(x.kg) || 0) * (num(x.reps) || 0) + (x.bajada ? (num(x.bajada.kg) || 0) * (num(x.bajada.reps) || 0) : 0), 0); return { series: ss.length, ej: new Set(all.map(x => x.ejercicio)).size, vol }; };
// Vista ordenada de un entreno registrado: datos clave y ejercicios desplegables
function sesKpis(w) { const st = sesStats(w); return [w.rpe_sesion != null ? [w.rpe_sesion + "/10", "Dureza"] : null, w.duracion_min ? [w.duracion_min + " min", "Duración"] : null, !w.actividad ? [st.series, "Series"] : null, st.vol ? [fmt(st.vol, 0) + " kg", "Volumen"] : null, w.rpe_sesion != null && w.duracion_min ? [w.rpe_sesion * w.duracion_min + " UA", "Carga"] : null].filter(Boolean); }
function sesBody(w) {
  if (w.actividad) return `<p class="small muted" style="margin:0">Actividad extra apuntada por el cliente${w.comentario ? "" : "."}</p>${w.comentario ? `<div class="sescom"><span>Comentario</span>${esc(w.comentario)}</div>` : ""}`;
  const g = groupSets(w.sets); const notas = w.notas_ej || {};
  const ex = g.map(e => { if (e.s.some(y => y.tipo === "amrap_t")) { const y = e.s.find(z => z.tipo === "amrap_t"); return `<details class="svx"><summary><span class="svn">${esc(e.n)}${notas[e.n] ? ` <i class="svnota" title="Tiene comentario">💬</i>` : ""}</span><span class="svr">${esc(amrTxt(y))}</span><span class="wxchev" aria-hidden="true"></span></summary><p class="small muted" style="margin:6px 0 0">${esc(y.amrap || "AMRAP")}</p>${notas[e.n] ? `<div class="sescom"><span>Comentario</span>${esc(notas[e.n])}</div>` : ""}</details>`; } const ss = e.s.filter(y => !y.hecho); const ef = ss.filter(y => !esAprox(y)); const top = ef.filter(y => num(y.kg) != null).sort((a, b) => b.kg - a.kg || (b.reps || 0) - (a.reps || 0))[0]; const best = Math.max(0, ...ef.map(y => e1rm(y.kg, y.reps, y.rir) || 0));
    const res = e.s.every(y => y.hecho) ? "Hecho ✓" : `${ef.length} ${ef.length === 1 ? "serie" : "series"}${top ? ` · máx. ${fmt(top.kg, 2)} kg × ${esc(top.reps ?? "?")}` : ""}`;
    return `<details class="svx"><summary><span class="svn">${esc(e.n)}${notas[e.n] ? ` <i class="svnota" title="Tiene comentario">💬</i>` : ""}</span><span class="svr">${res}</span><span class="wxchev" aria-hidden="true"></span></summary>
    ${ss.length ? `<table class="svt"><thead><tr><th>Serie</th><th>Kg</th><th>Reps</th><th>RIR</th></tr></thead><tbody>${ss.map(y => `<tr${esAprox(y) ? ' class="ap"' : ""}><td>${esAprox(y) ? `<small>Aprox.</small>` : `${ef.indexOf(y) + 1}${y.tipo && y.tipo !== "normal" ? ` <small>${esc(pTipo(y.tipo))}</small>` : ""}`}</td><td><b>${esc(y.kg != null ? fmt(y.kg, 2) : "—")}</b></td><td>${esc(y.reps ?? "—")}</td><td>${y.rpe != null ? "RPE " + esc(y.rpe) : esc(y.rir ?? "—")}</td></tr>`).join("")}</tbody></table>${best ? `<p class="svb">1RM estimado <b>${fmt(best)} kg</b> · <button type="button" class="lnk linkbtn" data-act="ex-hist" data-n="${esc(e.n)}">Ver historial</button></p>` : ""}` : ""}
    ${notas[e.n] ? `<div class="sescom"><span>Comentario</span>${esc(notas[e.n])}</div>` : ""}</details>`; }).join("");
  const sn = new Set(g.map(e => e.n)); const otras = Object.entries(notas).filter(([k]) => !sn.has(k));
  return `<div class="svxs">${ex || `<p class="small muted">Sin series registradas.</p>`}</div>${otras.map(([k, v]) => `<div class="sescom"><span>${esc(k)}</span>${esc(v)}</div>`).join("")}${w.comentario ? `<div class="sescom"><span>Comentario de la sesión</span>${esc(w.comentario)}</div>` : ""}`;
}
function sesCard(w, open) {
  return `<details class="card svc"${open ? " open" : ""}><summary><div class="svh"><b>${esc(w.dia || (w.actividad ? "Actividad extra" : "Entreno"))}</b><span>${esc(cap(fdate(w.fecha, { weekday: "short", day: "numeric", month: "short" })))}</span></div><div class="svk">${sesKpis(w).slice(0, 3).map(([v, l]) => `<span><b>${esc(v)}</b><em>${l}</em></span>`).join("")}</div><span class="wxchev" aria-hidden="true"></span></summary>
  <div class="svin"><div class="svk full">${sesKpis(w).map(([v, l]) => `<span><b>${esc(v)}</b><em>${l}</em></span>`).join("")}</div>${sesBody(w)}<div class="svact"><button type="button" class="btn sm" data-act="wo-edit" data-id="${esc(w.id)}">Corregir datos</button></div></div></details>`;
}

async function openHist(nombre) {
  let qy = sb.from("workouts").select("fecha,dia,sets").order("fecha", { ascending: false }).limit(200);
  if (S.me.role === "coach") qy = qy.eq("client_id", S.coach.cid);
  const wo = await q(qy);
  const ses = wo.map(w => ({ fecha: w.fecha, s: (w.sets || []).filter(x => x.ejercicio === nombre && !x.hecho && !esAprox(x)) })).filter(x => x.s.length);
  const best = ses.flatMap(x => x.s.map(y => ({ ...y, fecha: x.fecha, e: e1rm(y.kg, y.reps, y.rir) }))).filter(y => y.e).sort((a, b) => b.e - a.e)[0];
  const top = ses.flatMap(x => x.s.map(y => ({ ...y, fecha: x.fecha }))).filter(y => num(y.kg) != null).sort((a, b) => b.kg - a.kg)[0];
  sheet(`<h2>${esc(nombre)}</h2>${ses.length ? `<div class="kpis hk3"><div class="kpi"><span>Última vez</span><b>${esc(fdate(ses[0].fecha))}</b><em>${ses[0].s.length} series</em></div><div class="kpi"><span>Mayor carga</span><b>${top ? fmt(top.kg) + " kg" : "—"}</b><em>${top ? `${esc(top.reps ?? "?")} reps · ${esc(fdate(top.fecha))}` : ""}</em></div><div class="kpi"><span>Mejor 1RM estimado</span><b>${best ? fmt(best.e) + " kg" : "—"}</b><em>${best ? "con " + esc(kgTxt(best.kg)) + " × " + esc(best.reps) + (best.rir != null ? " · RIR " + esc(best.rir) : "") : ""}</em></div></div>
  ${ses.length < 2 ? `<p class="tiny muted hk-one">Cuando lo registres otro día verás aquí tu evolución.</p>` : lineChart(ses.map(x => ({ x: x.fecha, y: Math.max(...x.s.map(y => e1rm(y.kg, y.reps, y.rir) || 0)) || null, tip: x.s.map(y => `${y.kg ?? "?"}×${y.reps ?? "?"}`).join(" ") })), { label: "1RM estimado", unit: "kg", empty: "Hace falta registrar al menos dos días para ver la evolución" })}
  <div class="hses">${ses.slice(0, 20).map(x => { const e = Math.max(...x.s.map(y => e1rm(y.kg, y.reps, y.rir) || 0));
    return `<section class="hs"><header><b>${esc(cap(fdate(x.fecha, { weekday: "short", day: "numeric", month: "short" })))}</b><span class="tiny muted">${x.s.length} ${x.s.length === 1 ? "serie" : "series"}${e ? ` · 1RM est. <b>${fmt(e)} kg</b>` : ""}</span></header>
    ${x.s.map(y => `<div class="hsr"><span class="hsk"><b>${esc(y.kg != null ? fmt(y.kg, 2) : "—")}</b> kg × <b>${esc(y.reps ?? "—")}</b></span><span class="hsm">${y.bajada ? `<span class="hsb">+ ${esc(y.bajada.kg != null ? fmt(y.bajada.kg, 2) : "—")} kg × ${esc(y.bajada.reps ?? "—")}</span> ` : ""}${[y.rpe != null ? "RPE " + y.rpe : y.rir != null && y.rir !== "" ? "RIR " + y.rir : "", y.vel != null ? y.vel + " m/s" : ""].filter(Boolean).map(esc).join(" · ")}</span>${y.tipo && y.tipo !== "normal" ? `<span class="hst">${esc(tipoHum(y.tipo))}</span>` : ""}</div>`).join("")}</section>`; }).join("")}</div>` : `<p class="small muted">Aún no hay registros de este ejercicio.</p>`}<button class="btn" data-act="close">Cerrar</button>`);
}
// Dureza de la sesión (escala CR-10 de Borg/Foster): obligatoria, con botones grandes
const RPE_TXT = ["", "Muy, muy fácil", "Fácil", "Moderado", "Algo duro", "Duro", "Duro +", "Muy duro", "Muy duro +", "Casi al máximo", "Máximo"];
const rpePick = (name, v) => `<div class="rpep" role="radiogroup" aria-label="Dureza de la sesión">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<label style="--i:${n}"><input type="radio" name="${name}" value="${n}" ${String(v) === String(n) ? "checked" : ""}><span>${n}</span></label>`).join("")}</div><div class="rpe-a"><span>Muy fácil</span><b class="rpe-t" aria-live="polite">${v && RPE_TXT[v] ? RPE_TXT[v] : "Toca un número"}</b><span>Máximo</span></div>`;
const rpeMissing = (f, name) => { const r = f.querySelector(`input[name="${name}"]:checked`); if (r) return false; const g = f.querySelector(".rpep"); if (g) { g.classList.remove("need"); void g.offsetWidth; g.classList.add("need"); g.scrollIntoView({ behavior: "smooth", block: "center" }); } toast("Marca la dureza de la sesión (1–10)"); return true; };
// Comentario por ejercicio (se guarda en workouts.notas_ej)
const exNotaWrap = (ei, draft, html) => { const t = (draft[`${ei}-nota`] || {}).t || ""; return html.replace(/<\/div>\s*$/, `<details class="exnota"${t ? " open" : ""}><summary>${ICON.t_msg}<span>Comentario para Adrián</span></summary><textarea data-k="${ei}-nota" data-f="t" maxlength="500" rows="2" placeholder="Ej.: molestia en el hombro en la última serie, iba muy fácil…">${esc(t)}</textarea></details></div></details></div>`); };
// Duración automática de la fuerza: desde la primera serie apuntada hasta guardar (o la última serie si se guarda mucho después)
// Si entre la última serie y el final pasan más de 15 min (se fue y pulsó «Terminar» tarde), cuenta hasta la última serie + 3 min
const durFin = d => { let end = d.tf || Date.now(); if (d.tl && end - d.tl > 15 * 60000) end = d.tl + 3 * 60000; return end; };
const durAuto = d => { if (!d || !d.t0) return null; const m = Math.round((durFin(d) - d.t0) / 60000); return m >= 1 && m <= 300 ? m : null; };
// La duración automática solo vale si es creíble (10–180 min); si no (lo apuntó todo al final, por ejemplo), se pide a mano junto con el día
const durFiable = d => { const m = durAuto(d); return m != null && m >= 10 && m <= 180 ? m : null; };
const durTxt = m => m == null ? "0 min" : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`;
const clockTxt = d => { if (!d || !d.t0) return "0:00"; const x = Math.max(0, Math.floor(((d.tf || Date.now()) - d.t0) / 1000)); const h = Math.floor(x / 3600), m = Math.floor(x % 3600 / 60), sg = x % 60; return h ? `${h}:${String(m).padStart(2, "0")}:${String(sg).padStart(2, "0")}` : `${m}:${String(sg).padStart(2, "0")}`; };
function durTick() { const el = $("#w-dur"), f = $("#f-workout"); if (!el || !f) { clearInterval(S.durT); S.durT = 0; return; } let d = {}; try { d = JSON.parse(localStorage.getItem(draftKey(f.dataset.id)) || "{}"); } catch { } el.textContent = clockTxt(d); }
function saveDraftFrom(el) {
  const f = el.closest("#f-workout"); if (!f) return; const id = f.dataset.id; let d = {}; try { d = JSON.parse(localStorage.getItem(draftKey(id)) || "{}"); } catch { }
  if (el.dataset.k) { const o = d[el.dataset.k] || {}; const nv = el.type === "checkbox" ? el.checked : el.value; const cambia = o[el.dataset.f] !== nv; o[el.dataset.f] = nv; d[el.dataset.k] = o; if (el.dataset.f !== "t" && cambia) { /* el «change» al salir del campo no cuenta como actividad */ const n = Date.now(); if (!d.t0) { d.t0 = n; setTimeout(durTick, 0); } d.tl = n; } } else if (["rpe", "dur", "com"].includes(el.name)) d[el.name] = el.value;
  try { localStorage.setItem(draftKey(id), JSON.stringify(d)); } catch { }
}
// Vista del cliente para un ejercicio programado serie a serie: solo ve lo que se le pauta
function presClient(e, ei, prev, draft, wo) {
  const cols = e.cols || []; const ss = e.series;
  const best = wo.flatMap(w => (w.sets || []).filter(x => x.ejercicio === e.nombre)).map(x => e1rm(x.kg, x.reps, x.rir)).filter(Boolean);
  const rm = best.length ? Math.max(...best) : null; const r125 = v => Math.round(v / 1.25) * 1.25;
  const eff = cols.includes("rpe") ? ["rpe", "RPE"] : cols.includes("rpe_e") ? ["esf", "Esfuerzo"] : ["rir", "RIR"];
  const topI = ss.findIndex(x => x.tipo === "top");
  // Si las series ya llevan los kilos escritos, mandan ellas: no se calcula ningún «sube X kg» sobre la sesión anterior (puede ser otro día: pesado, volumen…)
  const kgFijo = ss.some(x => !esAprox(x) && x.kg != null && String(x.kg).trim() !== "");
  const pg = kgFijo ? null : progTxt(e.prog, prev ? Math.max(...prev.s.filter(x => !esAprox(x)).map(x => num(x.kg)).filter(x => x != null), -Infinity) : null);
  const rows = ss.map((x, si) => {
    const k = `${ei}-${si}`; const dv = draft[k] || {}; const pv = prev && prev.s[si];
    // En gris solo lo que se pide: la variable dependiente (lo que no se prescribe) va vacía para no sugestionar
    let kgPh = serieDep(x, cols) === "kg" ? "–" : x.kg || (cols.includes("pct") && x.pct && rm ? fmt(r125(rm * x.pct / 100)) : "") || (pg && pg.kg != null ? pg.kg : "") || "–";
    const top = (x.tipo === "backoff" && topI >= 0 && x.rel ? ` data-rel="${esc(x.rel)}" data-ei="${ei}"` : "") + (x.kg || (cols.includes("pct") && x.pct && rm) || (x.tipo === "backoff" && x.rel) ? " data-plan" : "");
    const inp = (f, ph, mode = "decimal", extra = "") => `<label><span>${ph}</span><input inputmode="${mode}" data-k="${k}" data-f="${f}" value="${esc(dv[f] ?? "")}" placeholder="${esc(f === "kg" ? kgPh : (f === "reps" && serieDep(x, cols) === "reps") || (f !== "reps" && serieDep(x, cols) === "ef") ? "–" : (x[f] != null && String(x[f]).trim() !== "" ? String(x[f]).replace(/-/g, "–") : "–"))}"${extra} aria-label="${ph} serie ${si + 1}"></label>`;
    return `<div class="pset t-${esc(x.tipo)}${dv.ok ? " done" : ""}" data-rest="${restSecs(x.desc || e.descanso)}"><div class="pl"><span class="n">${si + 1}</span>${x.tipo !== "normal" ? `<span class="ptag">${esc(({ top: "Serie pesada", backoff: "Más ligera", iso: "Isométrico", amrap: "Reps máximas" })[x.tipo] || pTipo(x.tipo))}</span>` : ""}<span class="pt">${esc(presTarget(x, cols, { rm, test: esTestEj(e) }))}</span></div>${(() => { if (esAprox(x) || esTestEj(e) || x.tipo === "amrap") return ""; const dep = serieDep(x, cols); const dp = dobleProg(e, x, prev); if (dep === "kg") { const ck = num(x.kg); return dp && dp.techo && (ck == null || dp.kg > ck) ? recHtml(dp.kg, "techo") : recHtml(ck, ""); } if (x.kg != null && String(x.kg).trim() !== "") return ""; if (cols.includes("pct") && x.pct) return ""; if (x.tipo === "backoff" && x.rel) return ""; if (pg && pg.kg != null) return recHtml(pg.kg, ""); if (dp) return recHtml(dp.kg, dp.techo ? "techo" : ""); const b = base1rm(e, wo); return recHtml(cargaRec(x.reps, x.rir, x.rpe, b), b && b.src); })()}${x.nota ? `<div class="tiny muted pnote">${esc(x.nota)}</div>` : ""}
      <div class="pin">${inp("kg", "Kg", "decimal", (si === topI ? ` data-top data-ei="${ei}"` : "") + top)}${inp("reps", x.ud ? udL(x.ud) : x.tipo === "iso" ? "Seg." : x.tipo === "cluster" ? "Reps tot." : "Reps", x.ud ? "decimal" : "numeric")}${sinEsfuerzo(x, e) ? "" : inp(eff[0], eff[1], "decimal")}${cols.includes("vel") || cols.includes("vl") ? inp("vel", "m/s", "decimal") : ""}${okBtn(k, dv.ok)}</div>${x.tipo === "drop" ? `<div class="pin pdrop"><span class="pdl">Bajada sin descanso</span><label><span>Kg</span><input inputmode="decimal" data-k="${k}" data-f="dkg" value="${esc(dv.dkg ?? "")}" placeholder="${esc(dropKg(x) != null ? fmt(dropKg(x)) : "kg")}" aria-label="Kg de la bajada, serie ${si + 1}"></label><label><span>Reps</span><input inputmode="numeric" data-k="${k}" data-f="dreps" value="${esc(dv.dreps ?? "")}" placeholder="${esc(x.drop_reps || "máx")}" aria-label="Reps de la bajada, serie ${si + 1}"></label></div>` : ""}</div>`;
  }).join("");
  const mk = exMarks(e.nombre, wo, prev);
  const nd = ss.filter((_, si) => (draft[`${ei}-${si}`] || {}).ok).length;
  return `<div class="ex wx" data-rest="${restSecs(e.descanso)}" data-exn="${esc(e.nombre)}">${exHead(e, exMeta(e), pg && pg.kg == null ? pg : null, ss.length, nd, ei === S.wkOpen)}
${mk.html}
  <div class="psets">${rows}</div>
  ${eff[0] === "rpe" ? `<p class="tiny muted" style="margin:6px 0 0">RPE: 10 = no podías hacer ni una más · 9 = te quedaba 1 · 8 = te quedaban 2.</p>` : eff[0] === "esf" ? `<p class="tiny muted" style="margin:6px 0 0">Esfuerzo: cómo de dura te ha parecido la serie, de 0 a 10.</p>` : ""}</div>`;
}
function topSync(el) { // back-off: se calcula con lo que levantas en el top set
  const kg = num(el.value); document.querySelectorAll(`[data-rel][data-ei="${el.dataset.ei}"]`).forEach(i => { i.placeholder = kg ? fmt(Math.round(kg * num(i.dataset.rel) / 100 / 1.25) * 1.25) : "kg"; });
}
async function saveWorkout(fin) {
  const f = $("#f-workout"); if (!f) return; const id = f.dataset.id; const a = (await q(sb.from("assignments").select("*").eq("id", id).limit(1)))[0]; if (!a) return;
  const sets = workoutSets(f, a);
  if (!sets.length && a.tipo === "workout" && ((a.contenido || {}).ejercicios || []).length) { toast("Apunta al menos una serie"); return; }
  if (rpeMissing(fin, "rpe")) return;
  let dr = {}; try { dr = JSON.parse(localStorage.getItem(draftKey(id)) || "{}"); } catch { }
  const notas_ej = {}; f.querySelectorAll('textarea[data-f="t"]').forEach(t => { const ei = +t.dataset.k.split("-")[0], e = ((a.contenido || {}).ejercicios || [])[ei], v = t.value.trim(); if (e && v) notas_ej[e.nombre] = notas_ej[e.nombre] ? notas_ej[e.nombre] + " · " + v : v; });
  const rpe = num((fin.querySelector('input[name="rpe"]:checked') || {}).value), com = fin.com.value.trim();
  const durM = Math.round(num(fin.dur && fin.dur.value)); if (!(durM >= 5 && durM <= 300)) { toast("Pon cuántos minutos has entrenado (entre 5 y 300)"); if (fin.dur) fin.dur.focus(); return; }
  const fv = fin.fecha && fin.fecha.value; const fechaW = /^\d{4}-\d{2}-\d{2}$/.test(fv || "") && fv <= today() ? fv : (a.fecha && a.fecha < today() ? a.fecha : today()); // el día en que entrenó de verdad
  const b = fin.querySelector("button.pri"); b.disabled = true;
  const prev = await Promise.race([q(sb.from("workouts").select("sets").eq("client_id", S.me.cid).order("fecha", { ascending: false }).limit(300)), new Promise(ok => setTimeout(() => ok([]), 4000))]).catch(() => []);
  try {
    await op({ t: "insert", table: "workouts", row: { client_id: S.me.cid, fecha: fechaW, dia: a.titulo, sets, rpe_sesion: rpe, duracion_min: durM, comentario: com, notas_ej, assignment_id: id } });
    await op({ t: "rpc", fn: "completar_asignacion", args: { p_id: id, p_hecho: true, p_respuesta: com } });
    try { localStorage.removeItem(draftKey(id)); } catch { } clearInterval(S.durT); restStop(); sheet(""); const st = sesStats({ sets }); S.share = { titulo: a.titulo, dur: durM, series: st.series, ej: st.ej, pr: prCount(sets, prev), vol: st.vol, rpe }; location.hash = "hoy"; setTimeout(openShareDone, 450);
  } catch (e) { toast(errMsg(e)); b.disabled = false; }
}

/* ================= Cliente: Nutrición ================= */

function openWellness(prev, c = {}) {
  const w = prev || {}; S.sub.well = { ...w }; S.sub.wellFecha = w.fecha || today(); const on = k => !(c.campos) || c.campos.includes(k);
  sheet(`<h2>¿Cómo estás hoy?</h2><p class="small muted" style="margin:0">${c.detalle ? esc(c.detalle) + " " : ""}Toca un número del 1 al 5. El 5 siempre es lo mejor.</p>
  <form id="f-well" class="col" style="display:flex;flex-direction:column;gap:14px">
  ${WK.map(([k, l, a, b]) => `<div><div class="small" style="font-weight:700;margin-bottom:6px">${l}</div><div class="scale" role="group" aria-label="${l}">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-act="scale" data-k="${k}" data-v="${n}" aria-pressed="${num(w[k]) === n}">${n}</button>`).join("")}</div><div class="anchors"><span>${a}</span><span>${b}</span></div></div>`).join("")}
  <div class="grid2">${on("sueno_h") ? `<div class="f"><label for="w-h">Horas dormidas</label><input id="w-h" name="sueno_h" inputmode="decimal" value="${esc(w.sueno_h ?? "")}" placeholder="7,5"></div>` : ""}${on("fc") ? `<div class="f"><label for="w-fc">Pulso en reposo</label><input id="w-fc" name="fc" inputmode="numeric" value="${esc(w.fc ?? "")}" placeholder="lpm, nada más despertar"></div>` : ""}${on("hrv") ? `<div class="f"><label for="w-hrv">HRV en ms <span class="opt-l">opcional</span></label><input id="w-hrv" name="hrv" inputmode="numeric" value="${esc(w.hrv ?? "")}" placeholder="Solo si tu reloj la mide"></div>` : ""}${on("apetito") ? `<div class="f"><label for="w-ap">Apetito</label><select id="w-ap" name="apetito"><option value="">—</option>${[[1, "1 · Sin ganas de comer"], [2, "2 · Poco apetito"], [3, "3 · Normal"], [4, "4 · Más hambre de lo normal"], [5, "5 · Hambre voraz"]].map(([v, l]) => `<option value="${v}" ${num(w.apetito) === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>` : ""}${c.campos && on("peso") ? `<div class="f"><label for="w-kg">Peso en ayunas (kg)</label><input id="w-kg" name="kg" inputmode="decimal" placeholder="80,5"></div>` : ""}</div>
  ${on("molestia") ? `<div class="grid2"><div class="f"><label for="w-mz">¿Alguna molestia? Zona</label><input id="w-mz" name="molestia_zona" value="${esc(w.molestia_zona || "")}" placeholder="Rodilla derecha"></div><div class="f"><label for="w-mi">Dolor 0–10</label><input id="w-mi" name="molestia_0a10" inputmode="numeric" value="${esc(w.molestia_0a10 ?? "")}"></div></div>` : ""}
  ${on("comentario") ? `<div class="f"><label for="w-c">Comentario (opcional)</label><textarea id="w-c" name="comentario" maxlength="1000">${esc(w.comentario || "")}</textarea></div>` : ""}
  <button class="btn pri block">Guardar</button><button type="button" class="btn ghost" data-act="close">Cancelar</button></form>`);
}
async function saveWellness(f) {
  const v = S.sub.well || {}; const missing = WK.filter(([k]) => num(v[k]) == null);
  if (missing.length === WK.length) { toast("Marca al menos una respuesta"); return; }
  const val = n => f[n] ? f[n].value : null; const prev = S.sub.well || {};
  const row = { client_id: S.me.cid, fecha: S.sub.wellFecha || today(), comentario: f.comentario ? f.comentario.value.trim() : (prev.comentario || ""), molestia_zona: f.molestia_zona ? f.molestia_zona.value.trim() : (prev.molestia_zona || "") };
  ["sueno_h", "fc", "hrv", "apetito", "molestia_0a10"].forEach(k => { row[k] = f[k] ? num(val(k)) : (prev[k] ?? null); });
  WK.forEach(([k]) => row[k] = num(v[k]));
  const kg = f.kg ? num(f.kg.value) : null; if (kg != null && (kg < 25 || kg > 350)) { toast("Revisa el peso"); return; }
  try { await op({ t: "upsert", table: "wellness", row, oc: "client_id,fecha" });
    if (kg != null) { await op({ t: "upsert", table: "weights", row: { client_id: S.me.cid, fecha: today(), kg }, oc: "client_id,fecha" }); await completarAccion("peso"); }
    // completa los formularios de wellness pendientes (hoy o atrasados)
    try { const xs = await q(sb.from("assignments").select("id,contenido").eq("tipo", "formulario").eq("hecho", false).lte("fecha", today()).gte("fecha", addDays(today(), -14)));
      for (const x of xs.filter(x => (x.contenido || {}).wellness)) await op({ t: "rpc", fn: "completar_asignacion", args: { p_id: x.id, p_hecho: true, p_respuesta: "", p_resultado: null } }); } catch { }
    sheet(""); toast(savedMsg("Guardado. ¡Gracias!")); route(); } catch (e) { toast(errMsg(e)); }
}
// Actividad extra que el cliente hace por su cuenta: rápida (tipo + minutos + dureza). Cuenta para la carga (dureza × minutos).
const EXTRA = [["caminar", "Caminar / senderismo", "🚶"], ["correr", "Correr", "🏃"], ["bici", "Bici", "🚴"], ["deporte", "Deporte", "⚽"], ["clase", "Clase / combate", "🥋"], ["gimnasio", "Gimnasio", "🏋️"], ["otra", "Otra", "✨"]];
const extraLbl = k => (EXTRA.find(e => e[0] === k) || [k, "Actividad"])[1];
function openExtra() {
  sheet(`<h2>Actividad extra</h2><p class="small muted" style="margin:0">Si has hecho algo por tu cuenta, apúntalo aquí para que Adrián lo tenga en cuenta.</p>
  <form id="f-extra" style="display:flex;flex-direction:column;gap:12px">
  <div class="f"><label>¿Qué hiciste?</label><div class="xchips">${EXTRA.map(([k, l, i]) => `<label><input type="radio" name="act" value="${k}"><span><i>${i}</i>${esc(l)}</span></label>`).join("")}</div></div>
  <div class="grid2"><div class="f"><label for="x-min">Minutos</label><input id="x-min" name="min" inputmode="numeric" placeholder="45"></div><div class="f"><label for="x-f">Día</label><input id="x-f" type="date" name="fecha" value="${today()}" max="${today()}"></div></div>
  <div class="f"><label>¿Qué tan dura fue?</label>${rpePick("rpe", null)}</div>
  <div class="f"><label for="x-c">Comentario <span class="opt-l">opcional</span></label><textarea id="x-c" name="com" rows="2" maxlength="300" placeholder="Ej.: pádel con amigos"></textarea></div>
  <button class="btn pri block">Guardar</button></form>`);
}
async function saveExtra(f) {
  const act = (f.querySelector('[name="act"]:checked') || {}).value, min = num(f.min.value), fecha = f.fecha.value || today();
  if (!act) { toast("Elige qué hiciste"); return; } if (!min || min < 1 || min > 600) { toast("Pon los minutos"); f.min.focus(); return; } if (rpeMissing(f, "rpe")) return;
  const b = f.querySelector("button.pri"); b.disabled = true;
  try { await q(sb.from("workouts").insert({ client_id: S.me.cid, fecha: fecha > today() ? today() : fecha, dia: extraLbl(act), actividad: act, sets: [], rpe_sesion: num(f.rpe.value), duracion_min: Math.round(min), comentario: f.com.value.trim() })); sheet(""); toast(savedMsg("¡Apuntado!")); route(); }
  catch (e) { toast(errMsg(e)); b.disabled = false; }
}
function openPeso(c = {}, prev) {
  S.sub.pesoFecha = prev && prev.fecha ? prev.fecha : today();
  const mom = { ayunas: "Por la mañana, en ayunas y después de ir al baño.", libre: "Cuando puedas, pero intenta que sea siempre a la misma hora.", noche: "Por la noche, antes de dormir." }[c.momento || "ayunas"];
  sheet(`<h2>Peso de hoy</h2><div class="tips"><p>⏰ ${esc(mom)}</p>${c.misma_bascula !== false ? `<p>⚖️ Siempre con la misma báscula y en suelo duro (nada de alfombras).</p>` : ""}<p>📈 Lo que cuenta es la media de la semana, no un día suelto.</p></div>${c.detalle ? `<p class="small" style="white-space:pre-wrap;margin:0">${esc(c.detalle)}</p>` : ""}
  <form id="f-peso" style="display:flex;flex-direction:column;gap:12px"><div class="f"><label for="kg">Kilos</label><input id="kg" name="kg" inputmode="decimal" placeholder="80,5" required value="${prev && prev.kg != null ? esc(fmt(prev.kg)) : ""}"></div><button class="btn pri block">Guardar</button><button type="button" class="btn ghost" data-act="close">Cancelar</button></form>`);
  $("#kg").focus();
}
async function savePeso(f) { const kg = num(f.kg.value); if (kg == null || kg < 25 || kg > 350) { toast("Escribe un peso válido"); return; } try { await op({ t: "upsert", table: "weights", row: { client_id: S.me.cid, fecha: S.sub.pesoFecha || today(), kg }, oc: "client_id,fecha" }); S.sub.pesoFecha = null; await completarAccion("peso"); sheet(""); toast(savedMsg("Peso guardado")); route(); } catch (e) { toast(errMsg(e)); } }

/* ================= Cliente: Progreso ================= */
/* ================= Logros ================= */
async function computeLogros(cid) {
  const flt = qb => cid ? qb.eq("client_id", cid) : qb;
  const [wo, as, hl, pl] = await Promise.all([
    q(flt(sb.from("workouts").select("fecha,sets").order("fecha", { ascending: true }).limit(600))).catch(() => []),
    q(flt(sb.from("assignments").select("fecha,tipo,hecho,visible").eq("tipo", "workout").gte("fecha", addDays(today(), -365)).lte("fecha", today()))).catch(() => []),
    q(flt(sb.from("habit_logs").select("fecha,habito").gte("fecha", addDays(today(), -365)))).catch(() => []),
    cid ? Promise.resolve(S.coach.pl || {}) : getPlan()]);
  const L = [];
  // Récords: mejor 1RM estimado por ejercicio (solo cuando supera una marca anterior)
  const best = {};
  wo.forEach(w => (w.sets || []).filter(x => !x.hecho && num(x.kg) != null && num(x.reps) != null).forEach(x => {
    const e = e1rm(x.kg, x.reps, x.rir) || num(x.kg); const b = best[x.ejercicio];
    if (b && e > b.e + 0.01) L.push({ k: "pr", f: w.fecha, t: `Récord en ${x.ejercicio}`, s: `${fmt(x.kg, 2)} kg × ${x.reps} · 1RM estimado ${fmt(e)} kg (antes ${fmt(b.e)} kg)`, ex: x.ejercicio });
    if (!b || e > b.e) best[x.ejercicio] = { e, f: w.fecha };
  }));
  // Solo el último récord de cada ejercicio
  const seen = new Set(); const prs = L.filter(x => x.k === "pr").reverse().filter(x => seen.has(x.ex) ? false : seen.add(x.ex)); L.length = 0; L.push(...prs);
  // Entrenos registrados
  const n = wo.length; [10, 25, 50, 100, 200, 300].forEach(m => { if (n >= m) L.push({ k: "num", f: wo[m - 1].fecha, t: `${m} entrenos registrados`, s: "Cada sesión cuenta." }); });
  // Semanas seguidas con todos los entrenos hechos
  const byW = {}; as.filter(a => a.visible !== false && a.fecha < monday(today())).forEach(a => { const k = monday(a.fecha); (byW[k] = byW[k] || []).push(a); });
  const ws = Object.keys(byW).sort(); let run = 0, bestRun = 0, endRun = null;
  ws.forEach((k, i) => { const full = byW[k].every(a => a.hecho); const cont = i && addDays(ws[i - 1], 7) === k; run = full ? (cont ? run + 1 : 1) : 0; if (run > bestRun) { bestRun = run; endRun = addDays(k, 6); } });
  [2, 4, 8, 12, 24].forEach(m => { if (bestRun >= m) L.push({ k: "cons", f: endRun, t: `${m} semanas seguidas sin fallar un entreno`, s: "Constancia de verdad." }); });
  // Hábitos: racha con todos los hábitos del día
  const hs = (pl.habitos || []).filter(Boolean).map(habId);
  if (hs.length) { const by = {}; hl.forEach(l => (by[l.fecha] = by[l.fecha] || new Set()).add(l.habito));
    const days = Object.keys(by).filter(d => hs.every(h => by[d].has(h))).sort(); let r = 0, br = 0, bf = null;
    days.forEach((d, i) => { r = i && addDays(days[i - 1], 1) === d ? r + 1 : 1; if (r > br) { br = r; bf = d; } });
    [7, 14, 30, 60, 100].forEach(m => { if (br >= m) L.push({ k: "hab", f: bf, t: `${m} días seguidos con todos tus hábitos`, s: "Los hábitos hacen el cambio." }); }); }
  // de cada tipo de hito, solo el más alto alcanzado
  const top = {}; L.filter(x => x.k !== "pr").forEach(x => { top[x.k] = x; });
  return [...L.filter(x => x.k === "pr"), ...Object.values(top)].sort((a, b) => String(b.f).localeCompare(String(a.f)));
}
const LOGO_ICO = { pr: "🏆", num: "📈", cons: "🔥", hab: "✅" };
function logrosHTML(L, max) {
  if (!L.length) return `<div class="card empty">Tus logros aparecerán aquí: récords, constancia y hábitos. ¡A por el primero!</div>`;
  return `<div class="card logros"><div class="lglist">${L.slice(0, max || 99).map(x => `<div class="lg k-${x.k}"><span class="lgi">${LOGO_ICO[x.k]}</span><span class="grow"><b>${esc(x.t)}</b><span>${esc(x.s)}</span></span><em>${esc(fdate(x.f, { day: "numeric", month: "short" }))}</em></div>`).join("")}</div></div>`;
}
async function viewProgreso(keep) {
  const sg0 = document.querySelector("#main .seg"); const segX = keep && sg0 ? sg0.scrollLeft : 0, winY = keep ? window.scrollY : 0;
  if (!keep) loading("Progreso"); else if (sg0) sg0.style.opacity = ".6"; const plan = await getPlan();
  const vis = Array.isArray(plan.progreso_visible) ? plan.progreso_visible : ["peso", "fuerza", "medidas", "fotos", "bienestar", "tests"];
  const segs = [["logros", "Logros"], ...[["fuerza", "Cargas"], ["peso", "Peso"], ["bienestar", "Bienestar"], ["medidas", "Medidas"], ["tests", "Tests"], ["fotos", "Fotos"]].filter(([k]) => vis.includes(k))];
  if (!segs.length) { shell("Tu progreso", `<div class="empty">Adrián te enseñará aquí tu progreso.</div>`); return; }
  const tab = segs.some(([k]) => k === S.sub.prog) ? S.sub.prog : (segs.find(([k]) => k === "fuerza") || segs[0])[0];
  let body = "";
  if (tab === "logros") body = logrosHTML(await computeLogros());
  else if (tab === "bienestar") {
    const wl = await q(sb.from("wellness").select("*").order("fecha", { ascending: true }).limit(400));
    const byW = {}; wl.forEach(w => { const d = parseD(w.fecha); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); const k = iso(d); (byW[k] = byW[k] || []).push(w); });
    const wk = Object.entries(byW);
    const last = wl[wl.length - 1]; const wi = last ? wellIdx(last) : null;
    const daily = wl.filter(w => w.fecha >= addDays(today(), -60));
    const tono = v => v >= 4 ? "ok" : v <= 2 ? "low" : "mid";
    body = last ? `<div class="card wb"><div class="wbh"><div><h2>Tu último registro</h2><p class="tiny muted">${esc(cap(fdate(last.fecha, { weekday: "long", day: "numeric", month: "long" })))}</p></div>${wi != null ? `<div class="wbi ${tono(wi)}"><b>${fmt(wi, 1)}</b><span>de 5</span></div>` : ""}</div>
      <div class="wbl">${WK.filter(([k]) => num(last[k]) != null).map(([k, l]) => `<div class="wbr ${tono(num(last[k]))}"><span>${esc(l)}</span><i><em style="width:${num(last[k]) * 20}%"></em></i><b>${num(last[k])}</b></div>`).join("")}</div>
      ${[last.sueno_h != null ? `Dormiste <b>${esc(fmt(last.sueno_h))} h</b>` : "", last.fc != null ? `Pulso en reposo <b>${esc(last.fc)} lpm</b>` : "", last.hrv != null ? `HRV <b>${esc(last.hrv)} ms</b>` : ""].filter(Boolean).map(x => `<p class="wbx">${x}</p>`).join("")}
      <p class="tiny muted" style="margin:4px 0 0">5 es siempre lo mejor.</p></div>
    <div class="card"><h2>Bienestar día a día <small>1–5</small></h2>${lineChart(daily.map(w => ({ x: w.fecha, y: wellIdx(w) })), { label: "Bienestar", yMin: 1, yMax: 5, dec: 1, empty: "Con dos días o más verás aquí tu evolución" })}</div>
    ${wk.length >= 2 ? `<div class="card"><h2>Media semanal <small>1–5</small></h2>${lineChart(wk.map(([x, v]) => ({ x, y: avg(v.map(wellIdx).filter(z => z != null)) })), { label: "Bienestar medio semanal", yMin: 1, yMax: 5, dec: 2 })}<p class="tiny muted">Una semana mala suelta es normal; lo importante es la tendencia.</p></div>` : ""}
    ${daily.filter(w => num(w.sueno_h) != null).length >= 2 ? `<div class="card"><h2>Horas de sueño</h2>${lineChart(daily.map(w => ({ x: w.fecha, y: num(w.sueno_h) })), { label: "Horas de sueño", unit: "h", dec: 1 })}</div>` : ""}`
      : `<div class="card"><div class="empty">Cuando rellenes tu cuestionario de bienestar verás aquí cómo estás y tu evolución.</div></div>`;
  } else if (tab === "tests") {
    const ts = await q(sb.from("tests").select("*").order("fecha", { ascending: false, nullsFirst: false }).limit(100));
    body = testsHTML(ts, false);
  } else if (tab === "peso") {
    const ws = await q(sb.from("weights").select("fecha,kg").order("fecha", { ascending: true }).limit(400));
    const byW = {}; ws.forEach(w => { const d = parseD(w.fecha); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); const k = iso(d); (byW[k] = byW[k] || []).push(+w.kg); });
    const pts = Object.entries(byW).map(([x, v]) => ({ x, y: avg(v) }));
    body = `<div class="card"><h2>Peso medio semanal</h2>${lineChart(pts, { label: "Peso medio semanal", empty: "Apunta tu peso varios días para ver la evolución" })}<p class="tiny muted">Usamos la media de cada semana porque el peso de un día suelto sube y baja por el agua, la sal o la digestión.</p></div>
    <div class="card"><h2>Últimos registros</h2>${ws.length ? `<table><tbody>${ws.slice(-10).reverse().map(w => `<tr><td>${esc(fdate(w.fecha, { weekday: "short", day: "numeric", month: "short" }))}</td><td class="n">${fmt(w.kg)} kg</td></tr>`).join("")}</tbody></table>` : `<div class="empty">Sin registros.</div>`}<button class="btn block" style="margin-top:10px" data-act="peso">Apuntar peso</button></div>`;
  } else if (tab === "fuerza") {
    const wo = await q(sb.from("workouts").select("fecha,sets").order("fecha", { ascending: true }).limit(300));
    const exs = [...new Set(wo.flatMap(w => (w.sets || []).filter(s => s.kg != null).map(s => s.ejercicio)))];
    const sel = exs.includes(S.sub.ex) ? S.sub.ex : exs[0];
    const pts = wo.map(w => { const v = (w.sets || []).filter(s => s.ejercicio === sel).map(s => e1rm(s.kg, s.reps, s.rir)).filter(Boolean); return { x: w.fecha, y: v.length ? Math.max(...v) : null }; });
    body = exs.length ? `<div class="card"><h2>1RM estimado</h2><select id="ex-sel" aria-label="Ejercicio">${exs.map(x => `<option ${x === sel ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>${lineChart(pts, { label: "1RM estimado", unit: "kg" })}<p class="tiny muted">Es el peso que podrías levantar una sola vez, calculado a partir de tu mejor serie de cada día (kilos, repeticiones y las que te quedaban). Sirve para comparar días aunque cambien los kilos o las repeticiones.</p></div>` : `<div class="empty">Registra entrenos con kilos para ver cómo suben tus cargas.</div>`;
  } else if (tab === "medidas") {
    const ms = await q(sb.from("measurements").select("*").order("fecha", { ascending: false }).limit(30));
    body = `<div class="card"><h2>Medidas <small>cm</small></h2>${ms.length ? `<div class="tbl">${medTable(ms)}</div>` : `<div class="empty">Sin medidas todavía.</div>`}<button class="btn pri block" style="margin-top:10px" data-act="medidas">Añadir medidas</button></div>`;
  } else {
    const ph = await q(sb.from("photos").select("*").order("fecha", { ascending: false }).limit(30));
    let urls = {}; if (ph.length) { const { data } = await sb.storage.from("fotos").createSignedUrls(ph.map(p => p.path), 600); (data || []).forEach(d => { if (d.signedUrl) urls[d.path] = d.signedUrl; }); }
    body = `<div class="card"><h2>Fotos de progreso</h2><p class="tiny muted" style="margin-top:0">Solo las ves tú y Adrián. Misma luz, misma ropa y misma hora para poder comparar.</p>${ph.length ? `<div class="photos">${ph.map(p => urls[p.path] ? `<figure style="margin:0"><img src="${esc(urls[p.path])}" alt="Foto de ${esc(p.vista)} del ${esc(fdate(p.fecha))}" loading="lazy"><figcaption class="tiny muted">${esc(fdate(p.fecha))} · ${esc(p.vista)}</figcaption></figure>` : "").join("")}</div>` : `<div class="empty">Aún no has subido fotos.</div>`}<button class="btn pri block" style="margin-top:10px" data-act="fotos">Subir fotos</button></div>`;
  }
  shell("Tu progreso", `<div class="seg" role="group" aria-label="Apartado">${segs.map(([k, l]) => `<button data-act="prog" data-t="${k}" aria-pressed="${tab === k}">${l}</button>`).join("")}</div>${body}`, { keepScroll: !!keep });
  const sg = document.querySelector("#main .seg"); if (sg) { if (keep) sg.scrollLeft = segX; const on = sg.querySelector('[aria-pressed="true"]'); if (on) { const a = sg.getBoundingClientRect(), b = on.getBoundingClientRect(); if (b.left < a.left) sg.scrollLeft += b.left - a.left - 12; else if (b.right > a.right) sg.scrollLeft += b.right - a.right + 12; } }
  if (keep) { const top = sg ? sg.getBoundingClientRect().top + window.scrollY - 70 : 0; window.scrollTo(0, Math.min(winY, Math.max(0, top))); }
}
// Tabla con solo las medidas que tienen algún dato
function medTable(ms) {
  const ks = MEDIDAS.map(m => m[0]).filter(k => ms.some(m => m[k] != null));
  return `<table><thead><tr><th>Fecha</th>${ks.map(k => `<th class="n">${esc(medLabel(k))}</th>`).join("")}</tr></thead><tbody>${ms.map(m => `<tr><td class="nw">${esc(fdate(m.fecha, { day: "numeric", month: "short" }))}</td>${ks.map(k => `<td class="n">${m[k] != null ? fmt(m[k]) : "—"}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
// El cliente ve solo las medidas que le ha pedido Adrián (si no hay nada pedido, las básicas)
async function openMedidas(sel, c = {}) {
  if (!sel) { const p = await q(sb.from("assignments").select("contenido").eq("tipo", "medidas").eq("hecho", false).lte("fecha", today()).order("fecha", { ascending: false }).limit(1)).catch(() => []); sel = p[0] && (p[0].contenido || {}).medidas; }
  const ks = (sel && sel.length ? sel : MED_DEF).filter(k => MEDIDAS.some(m => m[0] === k));
  sheet(`<h2>Medidas</h2><p class="small muted" style="margin:0">Por la mañana, en ayunas, con cinta métrica pegada a la piel y sin apretar. Brazo, muslo y gemelo del lado <b>${esc(c.lado || "derecho")}</b>.</p>${c.detalle ? `<p class="small" style="margin:0">${esc(c.detalle)}</p>` : ""}
  <form id="f-med" data-ks="${esc(ks.join(","))}" style="display:flex;flex-direction:column;gap:10px"><div class="grid2">${ks.map(k => { const m = MEDIDAS.find(x => x[0] === k); return `<div class="f"><label for="m-${k}">${esc(m[1])}<br><span class="tiny muted" style="font-weight:400">${esc(m[2])}</span></label><input id="m-${k}" name="${k}" inputmode="decimal" placeholder="cm"></div>`; }).join("")}</div><button class="btn pri block">Guardar</button><button type="button" class="btn ghost" data-act="close">Cancelar</button></form>`);
}
async function saveMedidas(f) { const row = { client_id: S.me.cid, fecha: today() }; let any = false; f.dataset.ks.split(",").filter(Boolean).forEach(k => { const v = num(f[k].value); row[k] = v; if (v != null) any = true; }); if (!any) { toast("Escribe al menos una medida"); return; } try { await op({ t: "insert", table: "measurements", row }); await completarAccion("medidas"); sheet(""); toast(savedMsg("Medidas guardadas")); route(); } catch (e) { toast(errMsg(e)); } }
function openFotos(c) {
  const vs = c && (c.vistas || []).length ? c.vistas : null;
  const conds = c ? (c.condiciones || []) : [];
  sheet(`<h2>Subir fotos</h2>${conds.length ? `<div class="tips">${conds.map(t => `<p>✓ ${esc(t)}</p>`).join("")}</div>` : ""}${c && c.detalle ? `<p class="small" style="white-space:pre-wrap;margin:0">${esc(c.detalle)}</p>` : ""}
  <form id="f-fotos" style="display:flex;flex-direction:column;gap:10px">
  ${vs ? vs.map(v => `<div class="f fotoin"><label for="ph-${v}">${esc((FOTO_V.find(x => x[0] === v) || [v, v])[1])}</label><input id="ph-${v}" type="file" accept="image/*" data-vista="${esc(v)}" required></div>`).join("")
    : `<div class="f"><label for="ph-v">Vista</label><select id="ph-v" name="vista">${FOTO_V.map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}<option value="otra">Otra</option></select></div><div class="f"><label for="ph-f">Foto</label><input id="ph-f" type="file" accept="image/*" data-vista="" required></div>`}
  <p class="tiny muted" style="margin:0">Solo las ves tú y Adrián. Se reducen y se les quita la ubicación y los datos de la cámara antes de subirlas.</p>
  <button class="btn pri block">Subir</button><button type="button" class="btn ghost" data-act="close">Cancelar</button></form>`);
}
// Reduce la foto antes de subirla: lado largo máx. 1600 px, JPEG ~80 % (≈200–400 KB en vez de 3–5 MB)
// Recorte cuadrado centrado para la foto de perfil
async function squareImg(file, size = 512) {
  let img; try { img = await createImageBitmap(file, { imageOrientation: "from-image" }); }
  catch { img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = URL.createObjectURL(file); }); }
  const m = Math.min(img.width, img.height), sx = (img.width - m) / 2, sy = (img.height - m) / 2, o = Math.min(size, m);
  const c = document.createElement("canvas"); c.width = c.height = o; const ctx = c.getContext("2d"); ctx.imageSmoothingQuality = "high"; ctx.drawImage(img, sx, sy, m, m, 0, 0, o, o); if (img.close) img.close();
  return await new Promise(ok => c.toBlob(ok, "image/jpeg", 0.85));
}
async function avSubir(file) {
  if (!file) return; if (!/^image\//.test(file.type)) { toast("Elige una imagen"); return; }
  toast("Subiendo foto…");
  try { const blob = await squareImg(file); const path = `${S.me.cid}/foto-${Date.now().toString(36)}.jpg`;
    const { error } = await sb.storage.from("avatares").upload(path, blob, { contentType: "image/jpeg", upsert: false }); if (error) throw error;
    const old = await q(sb.rpc("mi_avatar", { p_path: path })); if (old && old !== path) sb.storage.from("avatares").remove([old]).catch(() => { });
    S.me.avatar = path; if (S.av) delete S.av[S.me.cid]; await avLoad([{ id: S.me.cid, avatar_path: path }]); toast("¡Foto actualizada!"); route();
  } catch (e) { toast(errMsg(e)); }
}
async function avQuitar() {
  try { const old = await q(sb.rpc("mi_avatar", { p_path: null })); if (old) sb.storage.from("avatares").remove([old]).catch(() => { }); S.me.avatar = null; if (S.av) delete S.av[S.me.cid]; toast("Foto quitada"); route(); } catch (e) { toast(errMsg(e)); }
}
async function shrink(file, max = 1600, calidad = 0.8) {
  try {
    let img; try { img = await createImageBitmap(file, { imageOrientation: "from-image" }); }
    catch { img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = URL.createObjectURL(file); }); }
    const w0 = img.width, h0 = img.height; const k = Math.min(1, max / Math.max(w0, h0));
    const c = document.createElement("canvas"); c.width = Math.round(w0 * k); c.height = Math.round(h0 * k);
    const ctx = c.getContext("2d"); ctx.imageSmoothingQuality = "high"; ctx.drawImage(img, 0, 0, c.width, c.height); if (img.close) img.close();
    const blob = await new Promise(ok => c.toBlob(ok, "image/jpeg", calidad));
    return blob && blob.size < file.size ? blob : (/jpe?g$/i.test(file.type) ? file : blob || file);
  } catch { return file; }
}
async function saveFotos(f) {
  if (!navigator.onLine) { toast("Las fotos necesitan conexión. Súbelas cuando tengas cobertura."); return; }
  const ins = [...f.querySelectorAll("input[type=file]")].filter(i => i.files[0]); if (!ins.length) return;
  const b = f.querySelector("button.pri"); b.disabled = true;
  try {
    for (const [k, i] of ins.entries()) { b.textContent = `Subiendo ${k + 1} de ${ins.length}…`; const vista = i.dataset.vista || f.vista.value; const blob = await shrink(i.files[0]); const path = `${S.me.cid}/${today()}-${vista}-${uid()}.jpg`;
      const { error } = await sb.storage.from("fotos").upload(path, blob, { contentType: "image/jpeg", upsert: false }); if (error) throw error;
      await q(sb.from("photos").insert({ client_id: S.me.cid, fecha: today(), vista, path })); }
    await completarAccion("fotos"); sheet(""); toast(ins.length > 1 ? `${ins.length} fotos subidas` : "Foto subida"); route();
  } catch (e) { toast(errMsg(e)); b.disabled = false; b.textContent = "Subir"; }
}

/* ================= Cliente: Informes ================= */
async function viewInformes() {
  loading("Revisiones"); const rp = await q(sb.from("reports").select("id,fecha,semana,titular,leido_en,adjuntos,video_url,respuesta").order("fecha", { ascending: false }).limit(52));
  shell("Tus revisiones", `<p class="small muted" style="margin:0">Cada domingo Adrián revisa tu semana y te deja aquí su análisis, tu foco para la semana siguiente y, a veces, un vídeo o un archivo.</p>${rp.length ? `<div class="card"><div class="list">${rp.map(r => `<button class="it" data-act="go" data-h="informe-${esc(encodeURIComponent(r.id))}"><span class="grow"><b>${esc(r.titular || "Revisión semanal")}</b><br><span class="tiny muted">${esc(fdate(r.fecha, { day: "numeric", month: "long" }))}${r.semana ? " · " + esc(r.semana) : ""}${(r.adjuntos || []).length || r.video_url ? " · 📎 " + ((r.adjuntos || []).length + (r.video_url ? 1 : 0)) : ""}${r.respuesta ? " · Respondida" : ""}</span></span>${r.leido_en ? `<span aria-hidden="true" class="chev">›</span>` : `<span class="pnew">Nueva</span>`}</button>`).join("")}</div></div>` : `<div class="card empty">Aquí aparecerán las revisiones que te haga Adrián cada domingo.</div>`}`, { back: "hoy" });
}
/* ================= Revisión semanal: bloque visual (constancia, récords, fuerza, objetivos) ================= */
// Se calcula al guardar o publicar (solo el entrenador puede leer la ficha privada) y se guarda en reports.visual
const RV_BLOQ = [["constancia", "Constancia y racha"], ["records", "Récords de la semana"], ["fuerza", "Gráfica de fuerza"], ["objetivos", "Objetivos del mesociclo (solo en la última semana)"]];
async function repVisual(cid, fecha, ocultar = []) {
  const ini = addDays(fecha, -6), desde = addDays(ini, -7 * 11);
  const [as, wo, cr, pr, ts] = await Promise.all([
    q(sb.from("assignments").select("fecha,tipo,hecho,visible").eq("client_id", cid).gte("fecha", desde).lte("fecha", fecha)).catch(() => []),
    q(sb.from("workouts").select("fecha,sets").eq("client_id", cid).lte("fecha", fecha).order("fecha", { ascending: false }).limit(600)).catch(() => []),
    q(sb.from("clients").select("ficha").eq("id", cid).limit(1)).catch(() => []), q(sb.from("plans").select("bloques").eq("client_id", cid).limit(1)).catch(() => []),
    q(sb.from("tests").select("nombre,fecha,valor").eq("client_id", cid).lte("fecha", fecha).order("fecha")).catch(() => [])]);
  const V = { ocultar, fecha };
  // Constancia: solo entrenos (workout) hechos de los programados; racha de semanas seguidas al 75 % o más (las semanas sin nada programado no la rompen)
  const ent = as.filter(x => x.visible && x.tipo === "workout");
  const wk = k => { const a = addDays(ini, -7 * k), b = addDays(fecha, -7 * k); const r = ent.filter(x => x.fecha >= a && x.fecha <= b); return { t: r.length, h: r.filter(x => x.hecho).length }; };
  const w0 = wk(0); let racha = 0; for (let k = 0; k < 12; k++) { const w = wk(k); if (!w.t) { if (k === 0) break; continue; } if (w.h / w.t < .75) break; racha++; }
  if (w0.t) V.constancia = { hechos: w0.h, total: w0.t, racha };
  // Récords: mejor e1RM de la semana frente al mejor anterior (solo series efectivas)
  const sets = wo.flatMap(w => (w.sets || []).filter(x => !x.hecho && !esAprox(x)).map(x => ({ ...x, fecha: w.fecha, e: e1rm(x.kg, x.reps, x.rir) }))).filter(x => x.e);
  const by = {}; sets.forEach(x => (by[x.ejercicio] = by[x.ejercicio] || []).push(x));
  const recs = []; let mejor = null;
  Object.entries(by).forEach(([ej, xs]) => { const sem = xs.filter(x => x.fecha >= ini); if (!sem.length) return; const top = sem.sort((a, b) => b.e - a.e)[0]; const ant = xs.filter(x => x.fecha < ini); const prev = ant.length ? Math.max(...ant.map(x => x.e)) : null;
    if (!mejor || top.e > mejor.e) mejor = top; if (prev && top.e > prev * 1.005) recs.push({ ej, kg: num(top.kg), reps: num(top.reps), rir: top.rir ?? null, d: Math.round((top.e - prev) * 2) / 2, pct: Math.round((top.e / prev - 1) * 1000) / 10 }); });
  recs.sort((a, b) => b.pct - a.pct); V.records = recs.slice(0, 3);
  if (!recs.length && mejor) V.mejor = { ej: mejor.ejercicio, kg: num(mejor.kg), reps: num(mejor.reps), rir: mejor.rir ?? null };
  // Mesociclo de esa semana (fusionando la ficha privada)
  const MZ = ((cr[0] || {}).ficha || {}).mesos || []; const bl = ((pr[0] || {}).bloques || []).map((b, i) => ({ ...b, ...(MZ[i] || {}) }));
  const b = bl.find(b => { const ws = b.semanas || []; const a = ws.length ? ws[0].inicio : b.inicio, z = ws.length ? ws[ws.length - 1].fin : b.fin; return a && z && a <= fecha && ini <= z; });
  const mIni = b ? ((b.semanas || [])[0] || {}).inicio || b.inicio : addDays(ini, -35);
  // Las barras de objetivos solo salen en la revisión de la última semana del mesociclo (resumen del bloque)
  if (b) { const ws = b.semanas || []; const z = ws.length ? ws[ws.length - 1].fin : b.fin; V.fin = !!z && fecha >= addDays(z, -6); }
  // Fuerza: e1RM máximo por semana de los ejercicios clave desde el inicio del mesociclo
  const cnt = {}; sets.filter(x => x.fecha >= mIni).forEach(x => cnt[x.ejercicio] = (cnt[x.ejercicio] || 0) + 1);
  const claves = (b && b.clave && b.clave.length ? b.clave : [...new Set([...((b && b.objetivos) || []).filter(o => o.fuente === "e1rm" && o.ref).map(o => o.ref), ...Object.entries(cnt).sort((x, y) => y[1] - x[1]).map(x => x[0])])]).slice(0, 3);
  V.fuerza = claves.map(ej => { const pts = []; for (let d = monday(mIni); d <= fecha; d = addDays(d, 7)) { const v = sets.filter(x => x.ejercicio === ej && x.fecha >= d && x.fecha <= addDays(d, 6)).map(x => x.e); if (v.length) pts.push([addDays(d, 6) > fecha ? fecha : addDays(d, 6), Math.round(Math.max(...v) * 10) / 10]); } return { ej, pts, desde: mIni }; }).filter(f => f.pts.length >= 2);
  // Objetivos del mesociclo con inicio y meta numéricos
  if (b && (b.objetivos || []).length) { const D = { wo, ts, ini: mIni };
    V.objetivos = b.objetivos.filter(o => o.tipo !== "secundario" || o.fuente !== "manual").map(o => { const i0 = num(o.inicial), m = num(o.meta), a = mzObjVal(o, D); if (i0 == null || m == null || a == null || m === i0) return null; return { texto: o.texto || o.ref || "Objetivo", ini: i0, act: Math.round(a * 10) / 10, meta: m, u: o.unidad || "", pct: Math.max(0, Math.min(100, Math.round((a - i0) / (m - i0) * 100))) }; }).filter(Boolean).slice(0, 4); }
  return V;
}
const rvNum = (v, u) => `${fmt(v, 1)}${u ? " " + u : ""}`;
function repVisualHTML(r) {
  const V = r.visual; if (!V) return { hero: "", body: "" }; const off = new Set(V.ocultar || []);
  const c = V.constancia; let hero = "";
  if (c && !off.has("constancia")) { const p = c.total ? c.hechos / c.total : 0, L = 169.6;
    hero = `<div class="rv-ring"><svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="none" stroke="#ffffff22" stroke-width="7"/><circle cx="32" cy="32" r="27" fill="none" stroke="#ff7a3d" stroke-width="7" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${(L * (1 - p)).toFixed(1)}" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" fill="#fff" font-size="15" font-weight="800">${c.hechos}/${c.total}</text></svg>
    <div><b>${c.hechos === c.total ? "Todos los entrenos hechos" : c.hechos + " de " + c.total + " entrenos hechos"}</b><small>${Math.round(p * 100)} % de lo planificado</small></div>${c.racha >= 2 ? `<div class="rv-streak"><b>🔥 ${c.racha}</b><span>semanas<br>seguidas</span></div>` : ""}</div>`; }
  let body = "";
  if (!off.has("records") && ((V.records || []).length || V.mejor)) body += `<section class="card rv-c"><h3>${(V.records || []).length ? "🏆 Récords de la semana" : "💪 Tu mejor serie de la semana"}</h3>${(V.records || []).length ? V.records.map(x => `<div class="rv-pr"><span class="rv-md" aria-hidden="true">🥇</span><div><b>${esc(x.ej)}</b><span>${esc(rvNum(x.kg, "kg"))} × ${esc(x.reps)}${x.rir != null && x.rir !== "" ? " · RIR " + esc(x.rir) : ""}</span></div><em>+${esc(fmt(x.pct, 1))} %</em></div>`).join("") + `<p class="tiny muted rv-nt">Mejora sobre tu mejor 1RM estimado anterior</p>` : `<div class="rv-pr"><span class="rv-md" aria-hidden="true">💪</span><div><b>${esc(V.mejor.ej)}</b><span>${esc(rvNum(V.mejor.kg, "kg"))} × ${esc(V.mejor.reps)}${V.mejor.rir != null && V.mejor.rir !== "" ? " · RIR " + esc(V.mejor.rir) : ""}</span></div></div>`}</section>`;
  const fz = off.has("fuerza") ? [] : V.fuerza || [], ob = off.has("objetivos") || !V.fin ? [] : V.objetivos || [];
  if (fz.length || ob.length) {
    body += `<section class="card rv-c"><h3>📈 Tu progreso</h3>${fz.length ? `${fz.length > 1 ? `<div class="rv-tabs" role="tablist">${fz.map((f, i) => `<button type="button" role="tab" data-act="rv-tab" data-i="${i}" aria-selected="${i === 0}">${esc(f.ej)}</button>`).join("")}</div>` : `<p class="small" style="margin:0 0 4px;font-weight:700">${esc(fz[0].ej)}</p>`}
      ${fz.map((f, i) => { const a = f.pts[0][1], z = f.pts[f.pts.length - 1][1], d = a ? Math.round((z / a - 1) * 1000) / 10 : 0; return `<div class="rv-fz" data-i="${i}" ${i ? "hidden" : ""}><div class="rv-big"><b>${d >= 0 ? "+" : ""}${esc(fmt(d, 1))} %</b><span>1RM estimado desde el ${esc(fdate(f.desde, { day: "numeric", month: "short" }))}</span></div>${lineChart(f.pts.map(([x, y]) => ({ x, y })), { label: "1RM estimado", unit: "kg" })}</div>`; }).join("")}` : ""}
      ${ob.length ? `<div class="rv-obs">${fz.length ? `<h4>🎯 Tus objetivos del mesociclo</h4>` : ""}${ob.map(o => `<div class="rv-ob"><div class="rv-l"><span>${esc(o.texto)}</span><b>${esc(fmt(o.act, 1))} / ${esc(rvNum(o.meta, o.u))}</b></div><div class="rv-bar"><i style="width:${o.pct}%"></i></div><div class="rv-s"><span>Empezaste en ${esc(rvNum(o.ini, o.u))}</span><span>${o.pct >= 100 ? "¡Conseguido! 🎉" : o.pct + " % hecho"}</span></div></div>`).join("")}</div>` : ""}</section>`; }
  return { hero, body };
}
// Imagen para la historia del cliente: su semana con la marca
async function repShareImage(r) {
  const V = r.visual || {}; const W = 1080, H = 1920; const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  await document.fonts.ready.catch(() => { }); const F = (w, sz) => `${w} ${sz}px Geist, system-ui, sans-serif`;
  const g = x.createRadialGradient(W, 0, 0, W, 0, 1700); g.addColorStop(0, "#6a2a12"); g.addColorStop(.55, "#1d1a1a"); g.addColorStop(1, "#141518"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const M = 110; let y = 560; x.textBaseline = "alphabetic"; x.textAlign = "left";
  x.font = F(600, 34); x.fillStyle = "#ff7a3d"; x.fillText("Mi semana", M, y); y += 110;
  const fit = (t, w, sz) => { x.font = F(800, sz); while (x.measureText(t).width > W - M * 2 && sz > 40) { sz -= 4; x.font = F(800, sz); } return sz; };
  const tit = String(r.titular || "Semana completada"); x.fillStyle = "#fff"; x.font = F(800, fit(tit, 800, 84)); x.fillText(tit.length > 34 ? tit.slice(0, 33) + "…" : tit, M, y); y += 120;
  const rec = (V.records || [])[0] || V.mejor;
  if (rec) { x.font = F(600, 32); x.fillStyle = "rgba(255,255,255,.7)"; x.fillText((V.records || []).length ? "Nuevo récord" : "Mejor serie", M, y); y += 80;
    x.font = F(800, fit(rec.ej, 0, 64)); x.fillStyle = "#fff"; x.fillText(rec.ej, M, y); y += 160;
    x.font = F(800, 120); x.fillStyle = "#ff7a3d"; x.fillText(`${fmt(rec.kg, 1)} kg × ${rec.reps}`, M, y); y += 110; }
  const cs = V.constancia; if (cs) { y += 30; x.fillStyle = "rgba(255,255,255,.3)"; x.fillRect(M, y, W - M * 2, 2); y += 100;
    x.font = F(800, 72); x.fillStyle = "#fff"; x.fillText(`${cs.hechos}/${cs.total}`, M, y); x.font = F(500, 30); x.fillStyle = "rgba(255,255,255,.7)"; x.fillText("entrenos hechos", M, y + 50);
    if (cs.racha >= 2) { x.font = F(800, 72); x.fillStyle = "#fff"; x.fillText(`🔥 ${cs.racha}`, W / 2 + 20, y); x.font = F(500, 30); x.fillStyle = "rgba(255,255,255,.7)"; x.fillText("semanas seguidas", W / 2 + 20, y + 50); } }
  x.fillStyle = "rgba(255,255,255,.3)"; x.fillRect(M, H - 330, W - M * 2, 2);
  x.font = F(600, 32); x.fillStyle = "#fff"; x.textAlign = "right"; x.fillText(IG, W - M, H - 270); x.textAlign = "left"; x.fillStyle = "rgba(255,255,255,.7)"; x.fillText(fdate(r.fecha, { day: "numeric", month: "long" }), M, H - 270);
  return await new Promise(ok => c.toBlob(b => ok(b), "image/jpeg", .92));
}
async function repShare(id) {
  const r = (await q(sb.from("reports").select("id,fecha,titular,visual").eq("id", id).limit(1)))[0]; if (!r) return;
  sheet(`<h2>Tu semana</h2><div class="empty">Preparando la imagen…</div>`);
  try { const blob = await repShareImage(r); const f = new File([blob], "mi-semana-liftadri.jpg", { type: "image/jpeg" }); if (S.shareUrl) URL.revokeObjectURL(S.shareUrl); const url = S.shareUrl = URL.createObjectURL(blob); S.shareFile = f;
    try { await navigator.clipboard.writeText(IG); } catch { } const can = !!(navigator.canShare && navigator.canShare({ files: [f] }));
    sheet(`<h2>Tu semana, lista</h2><img class="shprev" src="${url}" alt="Vista previa de tu semana para compartir">
    <div class="shcta"><b>Último paso</b><span>${can ? `Toca el botón, elige <b>Instagram</b> y luego <b>Historia</b>. Etiqueta a <b>${IG}</b>, que ya lo tienes copiado.` : `Guárdala, ábrela desde Instagram y etiqueta a <b>${IG}</b>. Ya lo he copiado.`}</span></div>
    ${can ? `<button type="button" class="btn pri block" data-act="sh-compartir">Subir a mi historia</button>` : ""}<a class="btn ${can ? "" : "pri "}block" href="${url}" download="mi-semana-liftadri.jpg">Guardar en mi galería</a><button type="button" class="btn ghost block" data-act="close">Cerrar</button>`);
  } catch (e) { toast(errMsg(e)); sheet(""); }
}
// Etiquetas legibles para los datos destacados (por si llegan con claves técnicas tipo «e1rmBanca»)
const KPI_LBL = { hrv7d: ["VFC media 7 días", " ms"], hrv: ["VFC", " ms"], sesiones: ["Sesiones", ""], entrenos: ["Entrenos", ""], pesomedio: ["Peso medio", " kg"], peso: ["Peso", " kg"], suenomedio: ["Sueño medio", " h"], sueno: ["Sueño", " h"], pasos: ["Pasos al día", ""], bienestar: ["Bienestar", ""], e1rmbanca: ["1RM est. banca", " kg"], e1rmsentadilla: ["1RM est. sentadilla", " kg"], e1rmpesomuerto: ["1RM est. peso muerto", " kg"] };
function kpiHum(key, v) {
  const id = String(key).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/gi, "").toLowerCase(); const m = KPI_LBL[id];
  let lbl = m ? m[0] : /[a-z][A-Z]/.test(key) ? cap(String(key).replace(/^e1rm/i, "1RM est. ").replace(/([a-z])([A-Z0-9])/g, "$1 $2").toLowerCase().trim()) : key;
  if (v && typeof v === "object" && "valor" in v) return [lbl, v];
  const n = typeof v === "number" ? v : null; return [lbl, n != null ? fmt(n, 1) + (m ? m[1] : "") : v];
}
function reportHTML(r, o = {}) {
  const sec = (cls, title, items) => { const it = (items || []).map(splitItem).filter(i => i.t); return it.length ? `<section class="card rp-sec ${cls}"><h3><i></i>${title}</h3><ul>${it.map(i => `<li><b>${esc(i.t)}</b>${i.p ? `<span>${esc(i.p)}</span>` : ""}</li>`).join("")}</ul></section>` : ""; };
  const conRing = r.visual && r.visual.constancia && !((r.visual.ocultar || []).includes("constancia"));
  const k = Object.entries(r.kpis || {}).filter(([key]) => (r.mostrar_peso || !/peso/i.test(key)) && !(conRing && /entreno|sesion/i.test(key))).map(([key, v]) => kpiHum(key, v)); const foco = (r.foco || []).map(splitItem).filter(i => i.t);
  const per = [r.semana, r.fecha ? "Semana del " + fdate(addDays(r.fecha, -6), { day: "numeric", month: "short" }) + " al " + fdate(r.fecha, { day: "numeric", month: "short" }) : ""].filter(Boolean).join(" · ");
  const VV = repVisualHTML(r);
  return `<div class="rp-hero">${per ? `<p class="rp-per">${esc(per)}</p>` : ""}<h2>${esc(r.titular || "Tu semana")}</h2>${VV.hero}
  ${k.length ? `<div class="rp-kpis">${k.map(([key, val]) => `<div><b>${esc(val && val.valor != null ? val.valor : val)}</b><span>${esc(key)}</span>${val && val.nota ? `<em>${esc(val.nota)}</em>` : ""}</div>`).join("")}</div>` : ""}</div>
  ${VV.body}${sec("ok", "Lo que has hecho bien", r.logros)}${sec("acc", "A mejorar", r.mejorar)}${sec("ink", "A tener en cuenta", r.tener_en_cuenta)}
  ${foco.length ? `<section class="card rp-foco"><h3>Tu foco para la semana que viene</h3><ol>${foco.map(i => `<li><div><b>${esc(i.t)}</b>${i.p ? `<span>${esc(i.p)}</span>` : ""}</div></li>`).join("")}</ol></section>` : ""}
  ${r.mensaje ? `<section class="card rp-msg"><div class="rp-from"><img src="./icon-192.png" alt=""><div><b>Adrián</b><span>Tu entrenador</span></div></div><p>${esc(r.mensaje)}</p></section>` : ""}
  ${o.share && r.visual && ((r.visual.records || []).length || r.visual.mejor || r.visual.constancia) ? `<button type="button" class="btn pri block rv-share" data-act="rep-share" data-id="${esc(r.id)}">📸 Compartir mi semana</button><p class="tiny muted" style="text-align:center;margin:-4px 0 0">Súbela a tu historia y etiqueta a ${IG}</p>` : ""}`;
}
async function viewInforme(id) {
  loading("Informe"); const rows = await q(sb.from("reports").select("id,fecha,semana,titular,kpis,logros,mejorar,tener_en_cuenta,foco,mensaje,mostrar_peso,adjuntos,video_url,leido_en,respuesta,respondido_en,visual").eq("id", id).limit(1)); const r = rows[0];
  if (!r) { shell("Informe", `<div class="empty">Este informe no está disponible.</div>`, { back: "informes" }); return; }
  const adj = r.adjuntos || []; let urls = {};
  if (adj.length) { try { const { data } = await sb.storage.from("revisiones").createSignedUrls(adj.map(a => a.path), 3600); (data || []).forEach(d => { if (d.signedUrl) urls[d.path] = d.signedUrl; }); } catch { } }
  const vid = safeUrl(r.video_url);
  const media = (vid || adj.length) ? `<section class="card rp-media"><h3>Material de la revisión</h3><div class="adjv">${vid ? `<a class="plink" href="${esc(vid)}" target="_blank" rel="noopener noreferrer"><span>🎬 Vídeo de Adrián</span><b>Ver vídeo ↗</b></a>` : ""}${adj.map(a => { const u = urls[a.path]; if (!u) return ""; if (/^image/.test(a.tipo)) return `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer" class="adjimg"><img src="${esc(u)}" alt="${esc(a.nombre)}" loading="lazy"></a>`; if (/^video/.test(a.tipo)) return `<video controls playsinline preload="metadata" src="${esc(u)}"></video>`; if (/^audio/.test(a.tipo)) return `<div class="adja"><span>🎙️ ${esc(a.nombre)}</span><audio controls preload="none" src="${esc(u)}"></audio></div>`; return `<a class="plink" href="${esc(u)}" target="_blank" rel="noopener noreferrer"><span>${adjIco(a.tipo)} ${esc(a.nombre)}</span><b>Abrir ↗</b></a>`; }).join("")}</div></section>` : "";
  const resp = `<section class="card rp-resp"><h3>¿Algo que comentar?</h3><p class="tiny muted" style="margin:0 0 10px">Tu respuesta le llega a Adrián junto a esta revisión.</p>${r.respuesta ? `<div class="rresp mine"><b>Tu respuesta</b> <span class="tiny muted">${esc(relTime(r.respondido_en))}</span><p>${esc(r.respuesta)}</p></div>` : ""}<textarea id="rev-r" maxlength="3000" placeholder="Dudas, cómo te has sentido, algo que quieras cambiar…">${esc(r.respuesta || "")}</textarea><button class="btn pri block" style="margin-top:10px" data-act="rev-resp" data-id="${esc(r.id)}">${r.respuesta ? "Actualizar respuesta" : "Enviar a Adrián"}</button></section>`;
  shell("Tu revisión", `<div class="rp">${reportHTML(r, { share: true }) + media + resp}</div>`, { back: "informes" });
  if (!r.leido_en) { try { await q(sb.rpc("revision_leida", { p_id: r.id })); } catch { } }
}

/* ================= Perfil ================= */
async function viewMas() {
  const wa = (CFG.whatsappEntrenador || "").replace(/\D/g, "");
  const coach = S.me.role === "coach"; const mf = coach ? await mfaFactors() : []; const plan = coach ? null : await getPlan(); const bkc = coach ? await sysCard() + await pushCardPerfil() + await pushCoachCard() + await backupCard() + await legalCard() : await pushCardPerfil();
  shell("Perfil", `<div class="card pcard">${coach ? avatar(S.me.nombre || "?") : `<label class="avedit" title="Cambiar foto de perfil">${avatar(S.me.nombre || "?", "", S.me.cid)}<input type="file" accept="image/*" data-act-change="av-file" hidden><span class="avcam" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></span></label>`}<div><h2>${esc(S.me.nombre || "")}</h2><p class="small muted" style="margin:0">${esc(S.email)}${coach ? " · Entrenador" : ""}</p>${coach ? "" : `<div class="avopts"><button type="button" class="lnkb" data-act="av-pick">${S.me.avatar ? "Cambiar foto" : "Poner foto de perfil"}</button>${S.me.avatar ? `<button type="button" class="lnkb muted" data-act="av-del">Quitar</button>` : ""}</div>`}</div></div>
  <div class="card menu-l">${coach ? "" : `<button class="it" data-act="go" data-h="informes"><span><b>Mis revisiones</b></span><span class="chev">›</span></button>`}${!coach && wa ? `<a class="it" href="https://wa.me/${wa}" target="_blank" rel="noopener"><span><b>Escribir a Adrián</b></span><span class="chev">›</span></a>` : ""}<button class="it" data-act="cambiar-pw"><span><b>Cambiar contraseña</b></span><span class="chev">›</span></button>${coach ? `<button class="it" data-act="mfa"><span class="grow"><b>Verificación en dos pasos</b><br><span class="tiny ${mf.length ? "ok-t" : "muted"}">${mf.length ? "Activada" : "Recomendada: protege tu panel aunque alguien sepa tu contraseña"}</span></span><span class="chev">›</span></button>` : ""}<button class="it danger" data-act="logout"><span><b>Cerrar sesión</b></span></button></div>
  ${bkc}
  <p class="tiny muted foot"><a href="#legal">Aviso legal</a> · <a href="#privacidad">Política de privacidad</a></p>
  <p class="tiny muted foot">Tus datos solo los ves tú y Adrián.<br>Para instalar la app: iPhone → Compartir → «Añadir a pantalla de inicio» · Android → menú ⋮ → «Instalar aplicación».</p>`, coach ? {} : { back: "hoy" });
}
/* ================= Copias de seguridad ================= */
const BK_ORDEN = ["clients", "plans", "exercises", "foods", "recipes", "workout_templates", "programs", "assignments", "workouts", "wellness", "weights", "measurements", "photos", "meal_logs", "tests", "events", "reports", "reviews", "payments", "leads", "onboarding", "posts", "post_reads", "post_reactions", "encuestas", "encuesta_respuestas", "tec_videos", "consentimientos", "habit_logs", "ajustes", "readaptaciones", "purga_log"];
const BK_PK = { plans: "client_id", onboarding: "client_id", post_reads: "post_id,client_id", post_reactions: "post_id,client_id,emoji", exercises: "nombre" };
const kb = n => n > 1048576 ? fmt(n / 1048576, 1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
async function backupCard() {
  const log = await q(sb.from("backup_log").select("*").order("creado", { ascending: false }).limit(8)).catch(() => []);
  const ok = log.find(x => x.ok); const dias = ok ? Math.floor((Date.now() - new Date(ok.creado)) / 864e5) : null;
  return `<div class="card bk"><h2 class="hh">${ICON.key || ""}Copias de seguridad</h2>
  <div class="bkst ${ok && dias <= 2 ? "ok" : "warn"}"><b>${ok ? `Última copia: ${esc(relTime(ok.creado))}` : "Aún no hay ninguna copia"}</b><span>${ok ? `${esc(ok.origen === "auto" ? "Automática" : "Desde la app")} · ${ok.filas} registros · ${ok.archivos} fotos · ${esc(kb(ok.bytes))}` : "Haz la primera ahora."}</span></div>
  <p class="small muted" style="margin:0">La copia incluye todos los datos (clientes, planificación, entrenos, bienestar, peso, medidas, fotos, nutrición, comunidad…) y la estructura de la base de datos. Va <b>cifrada</b> con tu contraseña de copias: sin ella nadie puede abrirla.</p>
  <div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn pri" data-act="bk-now">Hacer copia y descargar</button><button class="btn" data-act="bk-restore">Restaurar desde una copia</button></div>
  ${log.length ? `<details class="bklog"><summary class="tiny muted">Historial</summary>${log.map(x => `<div class="tiny"><span class="${x.ok ? "" : "bad"}">${x.ok ? "✓" : "✕"}</span> ${esc(new Date(x.creado).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))} · ${esc(x.origen)}${x.ok ? " · " + esc(kb(x.bytes)) : " · " + esc((x.nota || "").slice(0, 120))}</div>`).join("")}</details>` : ""}</div>`;
}
async function backupNow(b) {
  b.disabled = true; const t0 = b.textContent; b.textContent = "Creando copia…";
  try {
    const { data, error } = await sb.functions.invoke("backup", { method: "POST", body: {} });
    if (error) { let m = error.message; try { const j = await error.context.json(); m = j.error || m; } catch { } throw new Error(m); }
    const blob = new Blob([typeof data === "string" ? data : JSON.stringify(data)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `arc-backup-${today()}.json`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    toast("Copia creada y descargada"); route();
  } catch (e) { toast("No se pudo crear la copia: " + (e.message || e)); b.disabled = false; b.textContent = t0; }
}
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function descifrar(env, pass) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: unb64(env.salt), iterations: env.iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  const gz = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(env.iv) }, key, unb64(env.datos));
  const txt = await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
  return JSON.parse(txt);
}
function openRestore() {
  sheet(`<h2>Restaurar desde una copia</h2>
  <p class="small muted" style="margin:0">Elige el archivo <b>arc-backup-….json</b> y escribe tu contraseña de copias. Antes de tocar nada verás lo que contiene.</p>
  <form id="f-restore" style="display:flex;flex-direction:column;gap:12px"><div class="f"><label for="bk-f">Archivo de copia</label><input id="bk-f" name="archivo" type="file" accept=".json,application/json" required></div>
  ${pwField("pass", "Contraseña de copias", "off")}
  <div id="bk-prev"></div><button class="btn pri block">Abrir copia</button><button type="button" class="btn ghost" data-act="close">Cancelar</button></form>`);
}
async function restoreOpen(f) {
  const b = f.querySelector("button.pri"); const box = $("#bk-prev");
  if (S.bk && f.dataset.ready) return restoreRun(b);
  const file = f.archivo.files[0]; if (!file) return;
  b.disabled = true; b.textContent = "Descifrando…";
  try { const env = JSON.parse(await file.text()); if (env.formato !== "arc-backup-v1") throw new Error("No es una copia de esta app");
    S.bk = await descifrar(env, f.pass.value);
    const otro = S.bk.proyecto && CFG.supabaseUrl && S.bk.proyecto !== CFG.supabaseUrl;
    const tot = Object.values(S.bk.tablas).reduce((a, r) => a + r.length, 0);
    box.innerHTML = `<div class="bkst ok"><b>Copia del ${esc(new Date(S.bk.creado).toLocaleString("es-ES", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }))}</b><span>${tot} registros · ${Object.keys(S.bk.archivos || {}).length} fotos${otro ? " · de otro proyecto: las cuentas de los clientes se volverán a vincular con su código de alta" : ""}</span></div>
    <div class="bktab">${BK_ORDEN.filter(t => (S.bk.tablas[t] || []).length).map(t => `<span>${esc(t)} <b>${S.bk.tablas[t].length}</b></span>`).join("")}</div>
    <p class="small" style="margin:0">Al restaurar se <b>recuperan y sobrescriben</b> los registros de la copia. No se borra nada que se haya creado después.</p>`;
    f.dataset.ready = "1"; f.pass.closest(".f").hidden = true; f.archivo.closest(".f").hidden = true; b.textContent = "Restaurar ahora"; b.disabled = false;
  } catch (e) { b.disabled = false; b.textContent = "Abrir copia"; box.innerHTML = `<div class="banner">${esc(/decrypt|operation/i.test(String(e)) ? "Contraseña incorrecta o archivo dañado." : (e.message || String(e)))}</div>`; }
}
async function restoreRun(b) {
  const bk = S.bk; const otro = bk.proyecto && CFG.supabaseUrl && bk.proyecto !== CFG.supabaseUrl; b.disabled = true; const box = $("#bk-prev"); let hechos = 0, fallos = [];
  for (const t of BK_ORDEN) {
    let rows = (bk.tablas[t] || []).map(r => ({ ...r })); if (!rows.length) continue;
    if (t === "clients" && otro) rows = rows.map(r => ({ ...r, user_id: null }));
    for (let i = 0; i < rows.length; i += 400) {
      b.textContent = `Restaurando ${t}… (${Math.min(i + 400, rows.length)}/${rows.length})`;
      try { await q(sb.from(t).upsert(rows.slice(i, i + 400), { onConflict: BK_PK[t] || "id" })); hechos += Math.min(400, rows.length - i); } catch (e) { fallos.push(`${t}: ${errMsg(e)}`); break; }
    }
  }
  const fs = Object.entries(bk.archivos || {}); let nf = 0;
  for (const [p, d] of fs) { const i = p.indexOf("/"); b.textContent = `Restaurando fotos… (${++nf}/${fs.length})`;
    try { const { error } = await sb.storage.from(p.slice(0, i)).upload(p.slice(i + 1), new Blob([unb64(d)]), { upsert: true, contentType: /\.png$/i.test(p) ? "image/png" : "image/jpeg" }); if (error) throw error; } catch (e) { fallos.push(`${p}: ${e.message || e}`); } }
  S.bk = null;
  box.innerHTML = fallos.length ? `<div class="banner">Restaurado con avisos (${hechos} registros). Revisa:<br>${fallos.slice(0, 8).map(esc).join("<br>")}</div>` : `<div class="bkst ok"><b>¡Restauración completa!</b><span>${hechos} registros y ${fs.length} fotos recuperados.</span></div>`;
  b.textContent = "Hecho"; b.dataset.act = "close"; b.type = "button"; b.disabled = false; toast("Restauración terminada");
}

function openCambiarPw() {
  sheet(`<h2>Cambiar contraseña</h2><form id="f-nueva" style="display:flex;flex-direction:column;gap:10px">${pwField("pw", "Nueva contraseña (mínimo 10, con letras y números)", "new-password")}${pwField("pw2", "Repítela", "new-password")}<button class="btn pri block">Guardar</button><button type="button" class="btn ghost" data-act="close">Cancelar</button></form>`);
}

/* ================= Entrenador: utilidades ================= */
// La librería pasa de 1000 ejercicios: se pide por páginas (el servidor devuelve como mucho 1000 filas por consulta)
async function exLib(force) { if (!S.lib.ex || force) { const all = []; for (let i = 0; i < 20; i++) { const r = await q(sb.from("exercises").select("*").order("nombre").order("id").range(i * 1000, i * 1000 + 999)); all.push(...r); if (r.length < 1000) break; } S.lib.ex = all; } return S.lib.ex; }
async function tplLib() { return await q(sb.from("workout_templates").select("id,nombre,tipo,descripcion,contenido,updated_at").order("nombre")); }
function exDatalist() { return `<datalist id="dl-ex">${(S.lib.ex || []).map(e => `<option value="${esc(e.nombre)}">`).join("")}</datalist>`; }
const relTime = ts => { const d = new Date(ts); const mins = Math.round((Date.now() - d) / 6e4); if (mins < 60) return `hace ${Math.max(1, mins)} min`; const h = Math.round(mins / 60); if (h < 24) return `hace ${h} h`; return fdate(iso(d), { day: "numeric", month: "short" }) + " " + d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }); };
const clientName = id => ((S.coach.list.find(c => c.id === id) || {}).nombre || id);
async function loadClients() { const all = await q(sb.from("clients").select("id,nombre,email,estado,user_id,ficha,archivado_en,borrar_en,created_at,avatar_path,avatar_en").order("nombre")); await avLoad(all); S.coach.arch = all.filter(c => c.archivado_en); S.coach.list = all.filter(c => !c.archivado_en); return S.coach.list; }
/* ---- Archivar y borrar clientes ---- */
const diasHasta = f => Math.max(0, daysBetween(today(), iso(new Date(f))));
const borraTxt = f => { const d = diasHasta(f); return d <= 0 ? "se elimina hoy" : d === 1 ? "se elimina mañana" : `se elimina en ${d} días`; };
function archivadosHTML() {
  const ar = S.coach.arch || []; if (!ar.length) return "";
  return `<details class="card archs"><summary><span class="hh">${ICON.doc}Archivados <span class="cnt">${ar.length}</span></span><span class="tiny muted">Sin acceso a la app. Se borran del todo al cumplirse el plazo.</span></summary><div class="list">${ar.map(c => `<div class="it" data-act="go" data-h="c-${esc(encodeURIComponent(c.id))}"><span class="feedn">${avatar(c.nombre, "", c.id)}<span><b>${esc(c.nombre)}</b><br><span class="tiny muted">Archivado ${esc(relTime(c.archivado_en))} · ${esc(borraTxt(c.borrar_en))} (${esc(fdate(iso(new Date(c.borrar_en)), { day: "numeric", month: "short" }))})</span></span></span><button class="btn sm" data-act="arch-undo" data-cid="${esc(c.id)}">Recuperar</button></div>`).join("")}</div></details>`;
}
function archivarCard(c) {
  if (c.archivado_en) return "";
  return `<div class="card"><h2>Archivar cliente</h2><p class="small" style="margin:0 0 10px">Deja de tener acceso a la app al momento y desaparece de tus listas, avisos y cobros. Puedes recuperarlo antes de que termine el plazo; después <b>se borra todo para siempre</b>: entrenos, registros, fotos, revisiones y su cuenta.</p>
  <div class="row" style="gap:8px;flex-wrap:wrap"><label class="small" for="arch-d">Borrar a los</label><select id="arch-d" style="width:auto">${[[7, "7 días"], [15, "15 días"], [30, "30 días"], [60, "60 días"], [90, "90 días"]].map(([v, l]) => `<option value="${v}" ${v === 30 ? "selected" : ""}>${l}</option>`).join("")}</select><button class="btn" data-act="arch-open" data-cid="${esc(c.id)}">Archivar…</button></div></div>`;
}
function archBanner(c) {
  if (!c.archivado_en) return "";
  return `<div class="sysal warn archb" role="status"><span class="ricon">🗄️</span><span class="grow"><b>Cliente archivado · ${esc(borraTxt(c.borrar_en))}</b><span>El ${esc(fdate(iso(new Date(c.borrar_en)), { weekday: "long", day: "numeric", month: "long" }))} se borrarán para siempre sus datos, fotos y su cuenta. No tiene acceso a la app.</span></span><span class="row" style="gap:6px"><button class="btn sm" data-act="arch-undo" data-cid="${esc(c.id)}">Recuperar</button><button class="btn sm ghost danger" data-act="arch-now" data-cid="${esc(c.id)}">Borrar ya</button></span></div>`;
}
function archOpen(cid) {
  const c = S.coach.c; const d = +(($("#arch-d") || {}).value || 30); const f = addDays(today(), d);
  sheet(`<h2>¿Archivar a ${esc(c.nombre)}?</h2><div style="display:flex;flex-direction:column;gap:10px">
  <p class="small" style="margin:0">Desde ahora no podrá entrar en la app ni recibirá avisos. Lo verás en <b>Clientes › Archivados</b>.</p>
  <div class="alr warn">⚠ El <b>${esc(fdate(f, { weekday: "long", day: "numeric", month: "long" }))}</b> (en ${d} días) se borrarán para siempre sus entrenos, registros, fotos, revisiones, cobros y su cuenta. Hasta entonces puedes recuperarlo.</div>
  <p class="tiny muted" style="margin:0">Las copias de seguridad cifradas lo conservan hasta que caducan (máx. un año) por si hubiera un error.</p>
  <div class="row"><span class="grow"></span><button class="btn ghost" data-act="close">Cancelar</button><button class="btn pri" data-act="arch-do" data-cid="${esc(cid)}" data-d="${d}">Archivar</button></div></div>`);
}
async function archDo(cid, d) {
  const borrar = parseD(addDays(today(), d)); borrar.setHours(4, 0, 0, 0);
  try { await q(sb.from("clients").update({ archivado_en: new Date().toISOString(), borrar_en: borrar.toISOString() }).eq("id", cid)); sheet(""); toast("Cliente archivado"); await loadClients(); location.hash = "c"; } catch (e) { toast(errMsg(e)); }
}
async function archUndo(cid) {
  try { await q(sb.from("clients").update({ archivado_en: null, borrar_en: null }).eq("id", cid)); toast("Cliente recuperado. Vuelve a tener acceso."); await loadClients(); route(); } catch (e) { toast(errMsg(e)); }
}
function archNowOpen(cid) {
  const c = S.coach.c || (S.coach.arch || []).find(x => x.id === cid) || { nombre: cid };
  sheet(`<h2>Borrar a ${esc(c.nombre)} ahora</h2><form id="f-archnow" data-cid="${esc(cid)}" style="display:flex;flex-direction:column;gap:10px">
  <div class="alr bad">🚨 Se borran ya y para siempre sus datos, fotos, revisiones y su cuenta. No se puede deshacer.</div>
  <div class="f"><label for="an-c">Escribe <b>BORRAR</b> para confirmar</label><input id="an-c" name="conf" autocomplete="off" autocapitalize="characters"></div>
  <div class="row"><span class="grow"></span><button type="button" class="btn ghost" data-act="close">Cancelar</button><button class="btn pri danger">Borrar para siempre</button></div></form>`);
}
async function archNow(f) {
  if (f.conf.value.trim().toUpperCase() !== "BORRAR") { toast("Escribe BORRAR para confirmar"); return; }
  const b = f.querySelector("button.pri"); b.disabled = true;
  try { const { data, error } = await sb.functions.invoke("push", { method: "POST", body: { purgar: f.dataset.cid } }); if (error) throw error; if (!data || !data.ok) throw new Error((data && data.motivo) || "No se pudo borrar");
    sheet(""); toast("Cliente borrado del todo"); S.coach.cid = null; await loadClients(); location.hash = "c";
  } catch (e) { toast("No se pudo borrar: " + (e.message || e)); b.disabled = false; }
}

/* ---- Editor de workout (librería, asignaciones y programas) ---- */
const PROG = [["", "Carga: sin indicar"], ["=", "Mantener carga"], ["+1.25", "Subir 1,25 kg"], ["+2.5", "Subir 2,5 kg"], ["+5", "Subir 5 kg"], ["+10", "Subir 10 kg"], ["-2.5", "Bajar 2,5 kg"], ["-5", "Bajar 5 kg"], ["-10%", "Bajar 10 %"], ["libre", "Elige tú (por RIR)"]];
function progTxt(prog, prevKg) {
  if (!prog) return null;
  if (prog === "libre") return { t: "Elige la carga para llegar al RIR indicado", kg: null };
  if (prevKg == null || !isFinite(prevKg) || isNaN(parseFloat(prog)) && prog !== "=") return null; // sin registro previo no hay nada con lo que comparar
  if (prog === "=") return { t: prevKg != null ? `Mantén ${fmt(prevKg)} kg` : "Mantén la carga de la última vez", kg: prevKg };
  if (prog.endsWith("%")) { const pc = parseFloat(prog); const kg = prevKg != null ? Math.round(prevKg * (1 + pc / 100) / 1.25) * 1.25 : null; return { t: kg != null ? `Baja un ${Math.abs(pc)} %: ${fmt(kg)} kg` : `Baja un ${Math.abs(pc)} % respecto a la última vez`, kg }; }
  const d = parseFloat(prog); const kg = prevKg != null ? prevKg + d : null;
  return { t: kg != null ? `${d > 0 ? "Sube" : "Baja"} ${fmt(Math.abs(d))} kg: ${fmt(kg)} kg` : `${d > 0 ? "Sube" : "Baja"} ${fmt(Math.abs(d))} kg respecto a la última vez`, kg };
}
/* ================= Programación avanzada por series ================= */
const P_COLS = [["kg", "Carga (kg)"], ["rir", "RIR"], ["rpe", "RPE carga"], ["rpe_e", "RPE esfuerzo"], ["pct", "%1RM"], ["vel", "Velocidad (m/s)"], ["vl", "%VL"], ["tempo", "Tempo"]];
const P_TIPOS = [["normal", "Serie"], ["aprox", "Aproximación"], ["top", "Top set"], ["backoff", "Back-off"], ["amrap", "Reps máximas"], ["drop", "Drop set"], ["cluster", "Cluster"], ["rp", "Rest-pause"], ["myo", "Myo-reps"], ["iso", "Isométrico (s)"]];
const P_HINT = { rpe: "6–10 (10 = sin repeticiones en reserva)", rpe_e: "Esfuerzo percibido 0–10", vel: "Velocidad media propulsiva objetivo", vl: "Corta la serie al perder este % de velocidad", pct: "Se calcula con su 1RM estimado", tempo: "Excéntrica-pausa-concéntrica-pausa, p. ej. 3-1-1-0" };
const pTipo = k => (P_TIPOS.find(t => t[0] === k) || P_TIPOS[0])[1];
const tipoHum = k => ({ top: "Serie pesada", backoff: "Más ligera", iso: "Isométrico" })[k] || pTipo(k);
// Resumen corto de la programación (lo que se ve en calendario, listados…)
// Resumen legible para el cliente: en castellano, sin siglas, en dos líneas (series / esfuerzo y descanso)
function presHuman(p) {
  const ss = (p && p.series) || []; if (!ss.length) return "";
  const g = []; ss.forEach(x => { const r = x.tipo === "cluster" || x.tipo === "aprox" ? "" : String(x.reps || "").trim() + (x.ud && x.reps ? udS(x.ud) : ""); const l = g[g.length - 1]; if (l && l.t === x.tipo && l.r === r) l.n++; else g.push({ t: x.tipo, r, n: 1 }); });
  const pl = (n, a, b) => n === 1 ? a : b, rp = (r, t) => (r = String(r || "").replace(/(\d)-(\d)/g, "$1–$2")) ? (t === "iso" ? ` de ${r} s` : / (m|s|min|km|kcal)$/.test(r) ? ` de ${r}` : ` de ${r} reps`) : "";
  const parts = g.map(({ t, r, n }) => t === "aprox" ? `${n} de aproximación` : t === "top" ? `${n} ${pl(n, "serie pesada", "series pesadas")}${rp(r)}` : t === "backoff" ? `${n}${rp(r)} ${pl(n, "más ligera", "más ligeras")}` : t === "drop" ? `${n} drop set` : t === "cluster" ? `${n} ${pl(n, "serie", "series")} en cluster` : `${n} ${pl(n, "serie", "series")}${rp(r, t)}`);
  return parts.length > 1 ? parts.slice(0, -1).join(", ") + " y " + parts[parts.length - 1] : parts[0];
}
const sxrPart = t => { t = t.trim().replace(/(\d)-(\d)/g, "$1–$2"); let m;
  const pl = (n, a, b) => +n === 1 ? a : b;
  if ((m = t.match(/^(\d+)?\s*aprox(?:imaci[oó]n)?\.?\s*([\d–]+)?$/i))) return `${m[1] || 1} de aproximación`;
  if ((m = t.match(/^(?:(\d+)\s*[×x]\s*)?top(?: set)?\s*([\d–]+)$/i))) return `${m[1] || 1} ${pl(m[1] || 1, "serie pesada", "series pesadas")} de ${m[2]} reps`;
  if ((m = t.match(/^(?:(\d+)\s*[×x]\s*)?back-?off\s*(?:[×x]\s*)?([\d–]+)$/i))) return `${m[1] || 1} de ${m[2]} reps ${pl(m[1] || 1, "más ligera", "más ligeras")}`;
  if ((m = t.match(/^(?:(\d+)\s*[×x]\s*)?(\d+)\s*back-?off\s*[×x]\s*([\d–]+)$/i))) return `${m[2]} de ${m[3]} reps ${pl(m[2], "más ligera", "más ligeras")}`;
  if ((m = t.match(/^(?:(\d+)\s*[×x]\s*)?myo-?reps.*$/i))) return `${m[1] || 1} en myo-reps`;
  if ((m = t.match(/^(?:(\d+)\s*[×x]\s*)?drop set.*$/i))) return `${m[1] || 1} drop set`;
  if ((m = t.match(/^(?:(\d+)\s*[×x]\s*)?cluster\s*(\d+\s*[×x]\s*\d+)?$/i))) return `${m[1] || 1} ${pl(m[1] || 1, "serie", "series")} en cluster${m[2] ? ` (${m[2].replace(/\s/g, "")})` : ""}`;
  if ((m = t.match(/^(\d+)\s*[×x]\s*isom[eé]trico\s*\(s\)\s*([\d–]+)$/i))) return `${m[1]} ${pl(m[1], "serie", "series")} de ${m[2]} s`;
  if ((m = t.match(/^emom\s*([\d–]+)\s*'?$/i))) return `EMOM de ${m[1]} min`;
  if (!(m = t.match(/^(\d+)\s*[×x]\s*([\d–]+)\s*(.*)$/))) return t;
  let [, n, r, rest] = m; rest = rest.trim(); const s = pl(n, "serie", "series");
  if (/^(''|″|"|s\b)/.test(rest)) return `${n} ${s} de ${r} s${rest.replace(/^(''|″|"|s\b)/, "").replace(/^\s*\/\s*/, " por ").replace(/^\s+/, " ")}`.trimEnd();
  if (/^m\b/.test(rest)) return `${n} ${s} de ${r} m${rest.slice(1).replace(/^\s*\/\s*/, " por ")}`;
  return `${n} ${s} de ${r} reps${rest ? " " + rest.replace(/^\/\s*/, "por ") : ""}`; };
const sxrHuman = t => { const ps = []; String(t || "").split(/\s+\+\s+/).map(sxrPart).filter(Boolean).forEach(x => { const m = x.match(/^(\d+) de aproximación$/), l = ps.length && ps[ps.length - 1].match(/^(\d+) de aproximación$/); if (m && l) ps[ps.length - 1] = `${+l[1] + +m[1]} de aproximación`; else ps.push(x); }); return ps.length > 1 ? ps.slice(0, -1).join(", ") + " y " + ps[ps.length - 1] : ps[0] || ""; };
const efTxt = v => { v = String(v || "").trim().replace(/(\d)-(\d)/g, "$1–$2"); if (!v || v === "—" || v === "-") return ""; return /^[\d.,–\s]+$/.test(v) ? "RIR " + v : v.replace(/^intenci[oó]n m[aá]x\.?$/i, "Máxima intención"); };
function exMeta(e) {
  const ss = e.series && e.series.length ? e.series : null; let l1, ef = "";
  if (ss) { l1 = presHuman(e); const w = ss.filter(x => x.tipo !== "aprox" && !sinEsfuerzo(x, e) && serieDep(x, e.cols || []) !== "ef"); const pick = k => { const v = [...new Set(w.map(x => String(x[k] ?? "").trim()))]; return v.length === 1 && v[0] ? v[0] : ""; }; const rir = pick("rir"), rpe = pick("rpe"), es = pick("rpe_e"); ef = rir ? "RIR " + rir : rpe ? "RPE " + rpe : es ? `Esfuerzo ${es}/10` : ""; }
  else { l1 = sxrHuman(e.sxr); ef = esTestEj(e) ? "" : efTxt(e.rir); }
  const rs = restSecs(e.descanso); const l2 = [ef, rs ? "Descanso " + restLong(rs) : ""].filter(Boolean).join(" · ");
  return [l1, l2].filter(Boolean).join("\n");
}
// Unidad de medida de una serie (13/12/2026): reps por defecto; también segundos, minutos, metros, km o kcal. Se guarda en x.ud.
const UDS = [["", "Reps"], ["s", "Segundos"], ["min", "Minutos"], ["m", "Metros"], ["km", "Km"], ["kcal", "Kcal"]];
const udS = ud => ud === "s" ? " s" : ud === "min" ? " min" : ud === "m" ? " m" : ud === "km" ? " km" : ud === "kcal" ? " kcal" : "";
const udL = ud => ud === "s" ? "Seg." : ud === "min" ? "Min" : ud === "m" ? "Metros" : ud === "km" ? "Km" : ud === "kcal" ? "Kcal" : "Reps";
function presSummary(p) {
  const s0 = (p && p.series) || []; if (!s0.length) return "";
  const na = s0.filter(x => x.tipo === "aprox").length, ss = s0.filter(x => x.tipo !== "aprox"); if (!ss.length) return `${na} aprox.`;
  const pre = na ? `${na} aprox. + ` : "";
  const allSame = ss.every(x => x.tipo === ss[0].tipo && x.reps === ss[0].reps);
  if (allSame && ss[0].tipo === "normal") return pre + `${ss.length}×${ss[0].reps || "?"}${udS(ss[0].ud)}`;
  const g = []; ss.forEach(x => { const l = g[g.length - 1]; const rr = x.tipo === "cluster" ? (x.cl_n && x.cl_r ? `${x.cl_n}×${x.cl_r}` : "") : x.reps + udS(x.ud); if (l && l.t === x.tipo && l.r === rr) l.n++; else g.push({ t: x.tipo, r: x.tipo === "cluster" ? (x.cl_n && x.cl_r ? `${x.cl_n}×${x.cl_r}` : "") : x.reps + udS(x.ud), n: 1 }); });
  return pre + g.map(z => `${z.n > 1 ? z.n + "×" : ""}${z.t === "normal" ? "" : pTipo(z.t) + " "}${z.r || ""}`.trim()).join(" + ");
}
// Texto del objetivo de una serie para el cliente
// Drop set: siempre con bajada de carga. Si la programación no trae drop_kg, se calcula un 30 % menos.
const dropKg = x => { const d = num(x.drop_kg); if (d != null) return d; const k = num(x.kg); if (k == null) return null; const st = k >= 40 ? 2.5 : 1; return Math.max(st, Math.round(k * 0.7 / st) * st); };
// Variable dependiente de una serie: si vienen carga, reps y esfuerzo a la vez, una sobra y no se enseña (12/12/2026)
// Por defecto se fijan reps e intensidad y la carga depende del día (regla de Adrián). Solo si el método va por carga
// (% del 1RM o % de la serie pesada) la dependiente es el esfuerzo. Se puede forzar con x.dep = "kg" | "reps" | "ef".
// Carga recomendada (12/12/2026): se enseña en pequeño, nunca en gris. Sale de la carga que escribió el entrenador, de su progresión
// o, si no hay, de su 1RM estimado (perfil carga-velocidad o mejores series de las últimas 6 semanas) con las reps y el RIR/RPE pedidos.
function base1rm(e, wo) {
  const lv = S.lvP && S.lvP[e.nombre]; if (lv && lv.rm && lv.fecha >= addDays(today(), -60)) return { rm: lv.rm, src: "perfil" };
  const lim = addDays(today(), -42); const v = (wo || []).filter(w => w.fecha >= lim).flatMap(w => (w.sets || []).filter(x => x.ejercicio === e.nombre && !esAprox(x))).map(x => e1rm(x.kg, x.reps, x.rir)).filter(Boolean);
  return v.length ? { rm: Math.max(...v), src: "series" } : null;
}
function cargaRec(reps, rir, rpe, b) {
  if (!b) return null; const rs = String(reps ?? "").match(/\d+(?:[.,]\d+)?/g); if (!rs) return null; const r = rs.map(Number).reduce((a, c) => a + c, 0) / rs.length;
  const rr = String(rir ?? "").match(/\d+(?:[.,]\d+)?/g); let q = rr ? rr.map(x => +x.replace(",", ".")).reduce((a, c) => a + c, 0) / rr.length : null;
  if (q == null) { const pp = String(rpe ?? "").match(/\d+(?:[.,]\d+)?/g); if (pp) q = 10 - pp.map(x => +x.replace(",", ".")).reduce((a, c) => a + c, 0) / pp.length; }
  if (q == null || r < 1 || r + q > 20) return null; return Math.round(b.rm / (1 + (r + q) / 30) / 1.25) * 1.25;
}
// Doble progresión (12/12/2026): si en su última sesión llegó al techo del rango en TODAS las series con el RIR pedido (o más fácil),
// toca la carga anterior + el salto del ejercicio; si no, la misma carga. Solo con rango de reps (8–10, 6–8…).
const saltoKg = (n, kg) => { const t = tKey(n); if (kg < 20) return /mancuerna/.test(t) ? 2 : 1.25; if (/mancuerna/.test(t)) return 2; return kg >= 140 && /sentadilla|muerto|hip thrust|prensa|rumano/.test(t) ? 5 : 2.5; };
function dobleProg(e, x, prev) {
  const rr = String(x.reps ?? "").match(/(\d+)\s*[-–]\s*(\d+)/); if (!rr || !prev || !prev.s) return null; const top = +rr[2];
  const obj = num(String(x.rir ?? "").replace(/[^\d.,]/g, "")); const ws = prev.s.filter(y => !esAprox(y) && num(y.kg) != null && num(y.reps) != null); if (!ws.length) return null;
  const kg = Math.max(...ws.map(y => num(y.kg))); const at = ws.filter(y => num(y.kg) === kg);
  const techo = at.every(y => num(y.reps) >= top && (obj == null || num(y.rir) == null || num(y.rir) >= obj));
  return techo ? { kg: kg + saltoKg(e.nombre, kg), techo: true, prev: kg } : { kg, techo: false, prev: kg };
}
const recHtml = (kg, src) => kg != null && kg > 0 ? `<div class="prec">Carga recomendada <b>${esc(fmt(kg, 2))} kg</b>${src === "perfil" ? `<span> según tu perfil</span>` : src === "techo" ? `<span> · la última vez llegaste al máximo de reps</span>` : ""}</div>` : "";
function serieDep(x, cols) {
  if (!x || esAprox(x) || x.tipo === "amrap" || x.tipo === "iso" || x.tipo === "cluster" || x.tipo === "drop") return "";
  const carga = (cols.includes("kg") || x.kg) && x.kg != null && String(x.kg).trim() !== "" || (cols.includes("pct") && x.pct) || (x.tipo === "backoff" && x.rel);
  const ef = [x.rir, x.rpe, x.rpe_e].some(v => v != null && String(v).trim() !== ""); const r = String(x.reps ?? "").trim();
  if (x && x.dep && ["kg", "reps", "ef"].includes(x.dep)) return x.dep;
  if (!carga || !ef || !r) return "";
  return (cols.includes("pct") && x.pct) || (x.tipo === "backoff" && x.rel && !x.kg) ? "ef" : "kg";
}
function presTarget(x, cols, ctx = {}) {
  const dep = serieDep(x, cols);
  const p = [];
  if (x.tipo === "cluster") p.push(`${x.cl_n || "?"} bloques × ${x.cl_r || "?"} reps${x.cl_p ? ` · ${x.cl_p}″ entre bloques` : ""}`);
  else if (x.tipo === "iso") p.push(`${x.reps || "?"} s`);
  else if (x.tipo === "amrap") p.push(`máximas reps${x.reps ? " (≥ " + x.reps + ")" : ""}`);
  else if (x.reps && dep !== "reps") p.push(x.ud ? `${x.reps}${udS(x.ud)}` : `${x.reps} ${String(x.reps).trim() === "1" ? "rep" : "reps"}`);
  if (cols.includes("kg") && x.kg && dep !== "kg") p.push(`${num(x.kg) != null ? fmt(num(x.kg), 2) : x.kg} kg`);
  if (x.tipo === "drop") { const d = dropKg(x); p.push(d != null && x.kg ? `sin descanso baja a ${fmt(d)} kg${x.drop_reps ? " y haz " + x.drop_reps + " reps" : " hasta casi el fallo"}` : "sin descanso baja un 30 % la carga y sigue hasta casi el fallo"); }
  if (cols.includes("pct") && x.pct) p.push(`${x.pct} % 1RM${ctx.rm ? ` ≈ ${fmt(Math.round(ctx.rm * x.pct / 100 / 1.25) * 1.25)} kg` : ""}`);
  if (x.tipo === "backoff" && x.rel) p.push(`${x.rel} % de la serie pesada`);
  const noEf = x.tipo === "amrap" || (ctx.test && !esAprox(x)) || dep === "ef";
  if (!noEf && cols.includes("rir") && x.rir !== "" && x.rir != null) p.push(`RIR ${x.rir}`);
  if (!noEf && cols.includes("rpe") && x.rpe) p.push(`RPE ${x.rpe}`);
  if (!noEf && cols.includes("rpe_e") && x.rpe_e) p.push(`esfuerzo ${x.rpe_e}/10`);
  if (cols.includes("vel") && x.vel) p.push(`${x.vel} m/s`);
  if (cols.includes("vl") && x.vl) p.push(`para al perder ${x.vl} % de velocidad`);
  if (cols.includes("tempo") && x.tempo) p.push(`tempo ${x.tempo}`);
  if (x.desc) p.push(`descanso ${restSecs(x.desc) ? restLong(restSecs(x.desc)) : x.desc}`);
  return p.join(" · ");
}
function presRow(x = {}, cols, i) {
  const c = k => cols.includes(k);
  const LB = { reps: "Reps", kg: "Kg", pct: "%1RM", rel: "% del top", rir: "RIR", rpe: "RPE", rpe_e: "Esfuerzo", vel: "m/s", vl: "%VL", tempo: "Tempo", desc: "Descanso", nota: "Nota", cl_n: "Bloques", cl_r: "Reps/bloque", cl_p: "Pausa (s)" };
  const inp = (k, ph, w = "") => `<label class="pf ${w}"><span>${k === "reps" && x.tipo === "iso" ? "Segundos" : k === "reps" && x.tipo === "amrap" ? "Mín. reps" : LB[k] || ph}</span><input data-p="${k}" value="${esc(x[k] ?? "")}" placeholder="${esc(ph)}" aria-label="${esc(LB[k] || ph)}"></label>`;
  return `<div class="prow" data-prow><span class="pn">${i + 1}</span>
    <label class="pf"><span>Tipo</span><select data-p="tipo" aria-label="Tipo de serie">${P_TIPOS.map(([k, l]) => `<option value="${k}" ${(x.tipo || "normal") === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
    ${(x.tipo || "normal") === "cluster" ? `${inp("cl_n", "4", "s")}${inp("cl_r", "2", "s")}${inp("cl_p", "20", "s")}` : inp("reps", x.tipo === "iso" ? "30" : "8", "s")}
    ${c("kg") ? inp("kg", "kg", "s") : ""}${c("pct") ? inp("pct", "%1RM", "s") : ""}${(x.tipo || "") === "backoff" ? inp("rel", "% top", "s") : ""}${x.tipo === "amrap" ? "" : `${c("rir") ? inp("rir", "RIR", "s") : ""}${c("rpe") ? inp("rpe", "RPE", "s") : ""}${c("rpe_e") ? inp("rpe_e", "esfuerzo", "s") : ""}`}${c("vel") ? inp("vel", "m/s", "s") : ""}${c("vl") ? inp("vl", "%VL", "s") : ""}${c("tempo") ? inp("tempo", "3-1-1-0", "m") : ""}
    ${inp("desc", "2'", "s")}${inp("nota", "opcional", "m")}
    <button type="button" class="btn ghost sm" data-act="p-dup" aria-label="Duplicar serie">⧉</button><button type="button" class="btn ghost sm" data-act="p-del" aria-label="Quitar serie">✕</button></div>`;
}
function presPanel(p = {}) {
  const cols = p.cols && p.cols.length ? p.cols : ["kg", "rir"]; const ss = p.series || [];
  return `<div class="presp" data-pres><div class="pcols"><span class="tiny muted">Qué le indicas:</span>${P_COLS.map(([k, l]) => `<label class="pchk" title="${esc(P_HINT[k] || "")}"><input type="checkbox" data-pc="${k}" ${cols.includes(k) ? "checked" : ""}>${l}</label>`).join("")}<label class="pchk pud">Se mide en <select data-pud aria-label="Unidad">${UDS.map(([v, l]) => `<option value="${v}"${((ss.find(x => x.ud) || {}).ud || "") === v ? " selected" : ""}>${l}</option>`).join("")}</select></label></div>
    <div class="prows">${ss.map((x, i) => presRow(x, cols, i)).join("")}</div>
    <div class="ptools"><button type="button" class="btn sm" data-act="p-add">+ Serie</button><span class="tiny muted">Plantillas:</span><button type="button" class="btn ghost sm" data-act="p-tpl" data-t="recto">Series iguales</button><button type="button" class="btn ghost sm" data-act="p-tpl" data-t="topbo">Top set + back-offs</button><button type="button" class="btn ghost sm" data-act="p-tpl" data-t="aprox">Aproximaciones + efectivas</button><button type="button" class="btn ghost sm" data-act="p-tpl" data-t="piram">Pirámide</button><button type="button" class="btn ghost sm" data-act="p-tpl" data-t="cluster">Clusters</button>${ss.length ? `<span class="grow"></span><button type="button" class="btn ghost sm" data-act="p-clear" style="color:var(--bad)">Quitar programación por series</button>` : ""}</div></div>`;
}
function readPres(row) {
  const pn = row.querySelector("[data-pres]"); if (!pn) return null;
  const cols = [...pn.querySelectorAll("[data-pc]:checked")].map(i => i.dataset.pc);
  const series = [...pn.querySelectorAll("[data-prow]")].map(r => { const o = {}; r.querySelectorAll("[data-p]").forEach(i => { const v = i.value.trim(); if (v !== "") o[i.dataset.p] = v; }); o.tipo = o.tipo || "normal"; if (o.tipo === "amrap") { delete o.rir; delete o.rpe; delete o.rpe_e; } return o; });
  const ud = (pn.querySelector("[data-pud]") || {}).value || ""; series.forEach(o => { if (ud) o.ud = ud; else delete o.ud; });
  return series.length ? { cols, series } : null;
}
function presRerender(pn, mutate) {
  const row = pn.closest("[data-row]"); const cur = readPres(row) || { cols: [...pn.querySelectorAll("[data-pc]:checked")].map(i => i.dataset.pc), series: [] };
  const nx = mutate ? mutate(cur) : cur; pn.outerHTML = presPanel(nx); presSync(row);
}
function presSync(row) { // la casilla de series×reps muestra el resumen
  const p = readPres(row); const sx = row.querySelector('[name="r_sxr"]'); const btn = row.querySelector('[data-act="p-toggle"]');
  if (sx) { sx.readOnly = !!p; if (p) sx.value = presSummary(p); }
  if (btn) btn.classList.toggle("on", !!p);
}
const P_TPL = {
  recto: c => ({ ...c, series: Array.from({ length: 4 }, () => ({ tipo: "normal", reps: "8", rir: "2" })) }),
  topbo: c => ({ cols: [...new Set([...c.cols.filter(k => k !== "rir"), "rpe"])], series: [{ tipo: "top", reps: "3", rpe: "8" }, ...Array.from({ length: 3 }, () => ({ tipo: "backoff", reps: "5", rel: "88", rpe: "7" }))] }),
  aprox: c => ({ cols: [...new Set([...c.cols, "pct"])], series: [{ tipo: "aprox", reps: "5", pct: "50" }, { tipo: "aprox", reps: "3", pct: "65" }, { tipo: "aprox", reps: "1", pct: "75" }, ...Array.from({ length: 3 }, () => ({ tipo: "normal", reps: "5", pct: "82", rir: "2" }))] }),
  piram: c => ({ ...c, series: [{ tipo: "normal", reps: "10", rir: "3" }, { tipo: "normal", reps: "8", rir: "2" }, { tipo: "normal", reps: "6", rir: "1" }, { tipo: "normal", reps: "8", rir: "1" }] }),
  cluster: c => ({ cols: [...new Set([...c.cols, "pct"])], series: Array.from({ length: 3 }, () => ({ tipo: "cluster", cl_n: "4", cl_r: "2", cl_p: "20", pct: "85", desc: "3'" })) })
};

function wRow(e = {}) {
  return `<div class="wrow" data-row><input name="r_b" value="${esc(e.bloque || "")}" placeholder="A1" aria-label="Bloque" class="rb"><input name="r_n" list="dl-ex" value="${esc(e.nombre || "")}" placeholder="Ejercicio" aria-label="Ejercicio" class="rn"><input name="r_sxr" value="${esc(e.series && e.series.length ? presSummary(e) : (e.sxr || ""))}" ${e.series && e.series.length ? "readonly" : ""} placeholder="3×8–10" aria-label="Series × reps"><input name="r_rir" value="${esc(e.rir || "")}" placeholder="RIR" aria-label="RIR o RPE"><input name="r_des" value="${esc(e.descanso || "")}" placeholder="Descanso" aria-label="Descanso"><select name="r_prog" class="rprog" aria-label="Progresión de carga">${PROG.map(([v, l]) => `<option value="${v}" ${(e.prog || "") === v ? "selected" : ""}>${l}</option>`).join("")}</select><input name="r_not" value="${esc(e.notas || "")}" placeholder="Notas técnicas" aria-label="Notas técnicas" class="rnot"><input type="hidden" name="r_x" value="${esc(JSON.stringify(e.test ? { test: true } : {}))}"><span class="ra"><button type="button" class="btn ghost sm" data-act="w-up" aria-label="Subir">↑</button><button type="button" class="btn ghost sm" data-act="w-down" aria-label="Bajar">↓</button><button type="button" class="btn ghost sm" data-act="w-del" aria-label="Quitar">✕</button></span><label class="rcam"><input type="checkbox" name="r_cam"${e.grabar ? " checked" : ""}><span>🎥 Pedir un vídeo de una serie</span><small>para revisar su técnica</small></label><button type="button" class="pbtn ${e.series && e.series.length ? "on" : ""}" data-act="p-toggle">⚙︎ Programar por series<small>Top set, back-off, clusters, %1RM, RPE, velocidad…</small></button>${e.series && e.series.length ? presPanel(e) : ""}</div>`;
}
function wEditor(c = {}, tipo = "workout") {
  if (tipo === "cardio") return cardioEditor(c);
  return `<div class="wed"><div class="f"><label>Calentamiento</label><textarea name="w_cal" style="min-height:60px">${esc(c.calentamiento || "")}</textarea></div>
  <div class="whead tiny muted"><span>Bloque</span><span>Ejercicio</span><span>Series×reps</span><span>RIR/RPE</span><span>Descanso</span></div>
  <div class="wrows">${((c.ejercicios && c.ejercicios.length) ? c.ejercicios : [{}]).map(wRow).join("")}</div>
  <button type="button" class="btn sm" data-act="w-add">+ Ejercicio</button>
  <div class="f"><label>Notas del workout</label><textarea name="w_not" style="min-height:60px">${esc(c.notas || "")}</textarea></div></div>`;
}
function readWEditor(root, tipo) {
  if (tipo === "cardio") return readCardio(root);
  const vid = n => { const e = (S.lib.ex || []).find(x => x.nombre.toLowerCase() === n.toLowerCase()); return e && e.video_url ? e.video_url : ""; };
  const ejercicios = [...root.querySelectorAll("[data-row]")].map(r => { const g = n => r.querySelector(`[name="${n}"]`).value.trim(); const nombre = g("r_n"); let xx = {}; try { xx = JSON.parse((r.querySelector('[name="r_x"]') || {}).value || "{}"); } catch { }
    const o = { ...xx, bloque: g("r_b"), nombre, sxr: g("r_sxr"), rir: g("r_rir"), descanso: g("r_des"), notas: g("r_not"), prog: (r.querySelector('[name="r_prog"]') || {}).value || "", video: vid(nombre) }; if ((r.querySelector('[name="r_cam"]') || {}).checked) o.grabar = true; const pr = readPres(r); return pr ? { ...o, cols: pr.cols, series: pr.series, sxr: presSummary(pr) } : o; }).filter(e => e.nombre);
  return { calentamiento: root.querySelector('[name="w_cal"]').value.trim(), notas: root.querySelector('[name="w_not"]').value.trim(), ejercicios };
}
async function newExercisesFrom(c) { // añade a la librería los ejercicios escritos a mano
  const known = new Set((S.lib.ex || []).map(e => e.nombre.toLowerCase()));
  const nuevos = [...new Set((c.ejercicios || []).map(e => e.nombre).filter(n => n && !known.has(n.toLowerCase()) && !/^finisher/i.test(n)))];
  if (nuevos.length) { try { await q(sb.from("exercises").upsert(nuevos.map(nombre => ({ nombre })), { onConflict: "nombre", ignoreDuplicates: true })); await exLib(true); } catch { } }
}

/* ================= Entrenador: Inicio ================= */
async function viewInicio() {
  if (S.rvN == null) rvCount();
  loading("Inicio"); const t = today(); const sinceTs = new Date(Date.now() - 7 * 864e5).toISOString();
  const WKC = WK.map(([k]) => k).join(",");
  const t35 = addDays(t, -35);
  const sysP = sysBanner().catch(() => ""), extraP = Promise.all([q(sb.from("workouts").select("client_id,fecha,rpe_sesion,duracion_min").gte("fecha", t35)).catch(() => []), q(sb.from("assignments").select("client_id,fecha,resultado").eq("tipo", "cardio").eq("hecho", true).gte("fecha", t35)).catch(() => []), q(sb.from("readaptaciones").select("client_id,protocolo").eq("estado", "activa")).catch(() => [])]);
  const ocultas = await q(sb.from("ajustes").select("valor").eq("clave", "atencion_oculta").limit(1)).then(r => (r[0] || {}).valor || {}).catch(() => ({})); S.atOc = ocultas;
  const vidN = await q(sb.from("tec_videos").select("id,client_id,fecha,ejercicio,created_at").eq("estado", "nuevo").order("created_at")).catch(() => []);
  const [cl, wo, wl, ws, as, asAll, ev, leads, onb, drafts, resp, opin, skp] = await Promise.all([loadClients(),
    q(sb.from("workouts").select("client_id,dia,created_at").gte("created_at", sinceTs)),
    q(sb.from("wellness").select(`client_id,fecha,created_at,molestia_zona,molestia_0a10,${WKC}`).gte("created_at", sinceTs)),
    q(sb.from("weights").select("client_id,kg,created_at").gte("created_at", sinceTs)),
    q(sb.from("assignments").select("client_id,titulo,tipo,fecha,hecho_en").eq("hecho", true).neq("tipo", "workout").gte("hecho_en", sinceTs)),
    q(sb.from("assignments").select("client_id,fecha,hecho,visible").gte("fecha", addDays(monday(t), -28)).lte("fecha", addDays(t, 120))),
    q(sb.from("events").select("*").gte("fecha", t).lte("fecha", addDays(t, 45)).order("fecha")),
    q(sb.from("leads").select("id,nombre,objetivo,estado,created_at,estado_en").order("created_at", { ascending: false }).limit(30)).catch(() => []),
    q(sb.from("onboarding").select("client_id,enviado_en,revisado").eq("revisado", false)).catch(() => []),
    q(sb.from("reports").select("id,client_id,fecha").eq("publicado", false)).catch(() => []), q(sb.from("reports").select("id,client_id,respondido_en").gte("respondido_en", sinceTs).not("respuesta", "is", null)).catch(() => []), q(sb.from("encuesta_respuestas").select("id,client_id,permiso,created_at").eq("publicada", false).gte("created_at", new Date(Date.now() - 4 * 864e5).toISOString())).catch(() => []), q(sb.from("assignments").select("id,client_id,titulo,fecha,resultado").eq("hecho", false).gte("fecha", addDays(t, -6)).lt("fecha", t)).catch(() => [])]);
  const objP = Promise.all([q(sb.from("plans").select("client_id,bloques")), q(sb.from("tests").select("client_id,nombre,fecha,valor").gte("fecha", addDays(t, -150))), q(sb.from("assignments").select("client_id,fecha,tipo").not("tipo", "in", "(formulario,peso,nota)").gte("fecha", addDays(t, -60)).lte("fecha", addDays(t, 150)))]).catch(() => [[], [], []]);
  const sysHtml = await sysP;
  const [wl35, ca35, raT] = await extraP;
  const loadBy = {}; const addL = (cid, f, v) => { if (!v) return; const o = loadBy[cid] = loadBy[cid] || {}; o[f] = (o[f] || 0) + v; };
  wl35.forEach(w => addL(w.client_id, w.fecha, w.rpe_sesion != null && w.duracion_min ? w.rpe_sesion * w.duracion_min : 0)); ca35.forEach(x => { const r = x.resultado || {}; addL(x.client_id, x.fecha, r.rpe != null && r.min ? r.rpe * r.min : 0); });
  const activos = cl.filter(c => c.estado === "activo"); const mon = monday(t);
  const pct = (cid, from) => { const r = asAll.filter(x => x.client_id === cid && x.visible && x.tipo !== "nota" && x.fecha >= from && x.fecha <= t); return r.length ? Math.round(100 * r.filter(x => x.hecho).length / r.length) : null; };
  const hasta = cid => asAll.filter(x => x.client_id === cid).map(x => x.fecha).sort().pop();
  const act = [...wo.map(x => ({ c: x.client_id, ts: x.created_at, t: x.dia || "Entreno", k: "Workout" })), ...wl.filter(x => !as.some(y => y.tipo === "formulario" && y.client_id === x.client_id && y.fecha === x.fecha)).map(x => ({ c: x.client_id, ts: x.created_at, t: "Cuestionario diario", k: "Formulario" })), ...ws.map(x => ({ c: x.client_id, ts: x.created_at, t: `Peso: ${fmt(x.kg)} kg`, k: "Evolución" })), ...as.map(x => ({ c: x.client_id, ts: x.hecho_en, t: x.titulo, k: TIPOS[x.tipo] || "Tarea" })), ...resp.map(x => ({ c: x.client_id, ts: x.respondido_en, t: "Ha respondido a su revisión", k: "Revisión" }))].filter(a => a.ts).sort((a, b) => b.ts.localeCompare(a.ts));
  const ultimo = cid => (act.find(a => a.c === cid) || {}).ts;
  const well7 = cid => { const v = wl.filter(w => w.client_id === cid).map(wellIdx).filter(x => x != null); return v.length ? avg(v) : null; };
  // ---- Lo que requiere atención, por prioridad
  const at = [];
  const go = (cid, tab) => `data-act="go-tab" data-cid="${esc(cid)}" data-t="${tab}"`;
  // Destino exacto dentro de la ficha: contexto, sub-apartado, sección de Evolución abierta, indicador de Recuperación y semana/día
  const gx = (cid, o) => `data-act="go-ctx" data-cid="${esc(cid)}" data-t="${o.t}"${o.s ? ` data-s="${o.s}"` : ""}${o.ev ? ` data-ev="${o.ev}"` : ""}${o.sw ? ` data-sw="${o.sw}"` : ""}${o.d ? ` data-d="${o.d}"` : ""}`;
  wl.filter(w => w.molestia_zona && num(w.molestia_0a10) >= 4 && w.fecha >= addDays(t, -3)).forEach(w => at.push({ p: 0, k: "bad", c: w.client_id, t: `Molestia: ${w.molestia_zona} (${w.molestia_0a10}/10)`, s: `${clientName(w.client_id)} · ${fdate(w.fecha, { weekday: "short", day: "numeric" })}`, a: gx(w.client_id, { t: "progreso", s: "evo", ev: "recup", sw: "mol" }), b: "Ver", key: "mol|" + w.client_id + "|" + w.fecha }));
  activos.forEach(c => { const v = wl.filter(w => w.client_id === c.id && w.fecha >= addDays(t, -3)).map(wellIdx).filter(x => x != null); if (v.length && avg(v) < 2.5) at.push({ p: 1, k: "bad", c: c.id, t: "Bienestar bajo los últimos días", s: `${c.nombre} · ${fmt(avg(v), 1)} de 5`, key: "bien|" + c.id, a: gx(c.id, { t: "progreso", s: "evo", ev: "recup", sw: "bien" }), xx: go(c.id, "evo"), b: "Ver" }); });
  leads.filter(l => l.estado === "nuevo").forEach(l => at.push({ p: 2, k: "acc", c: null, n: l.nombre, t: "Nueva solicitud de contacto", s: `${l.nombre} · ${l.objetivo || "sin objetivo"} · ${relTime(l.created_at)}`, a: `data-act="lead" data-id="${esc(l.id)}"`, b: "Responder" }));
  leads.filter(l => l.estado === "contactado" && l.estado_en && daysBetween(iso(new Date(l.estado_en)), t) >= 5).forEach(l => at.push({ p: 3, k: "warn", c: null, n: l.nombre, t: "Contactado y sin cerrar", s: `${l.nombre} · hace ${daysBetween(iso(new Date(l.estado_en)), t)} días`, a: `data-act="lead" data-id="${esc(l.id)}"`, b: "Ver" }));
  cl.filter(c => c.avatar_en && daysBetween(iso(new Date(c.avatar_en)), t) <= 3).forEach(c => at.push({ p: 6, k: "info", c: c.id, t: "Ha cambiado su foto de perfil", s: `${c.nombre} · ${relTime(c.avatar_en)}`, a: gx(c.id, { t: "ficha", s: "info" }), b: "Ver" }));
  activos.filter(c => !c.user_id && c.created_at && daysBetween(iso(new Date(c.created_at)), t) >= 3 && daysBetween(iso(new Date(c.created_at)), t) <= 30).forEach(c => at.push({ p: 3, k: "warn", c: c.id, t: "Aún no ha entrado en la app", s: `${c.nombre} · dado de alta hace ${daysBetween(iso(new Date(c.created_at)), t)} días`, a: gx(c.id, { t: "ficha", s: "cuenta" }), b: "Reenviar acceso" }));
  onb.forEach(o => at.push({ p: 3, k: "acc", c: o.client_id, t: "Cuestionario inicial sin revisar", s: `${clientName(o.client_id)} · ${relTime(o.enviado_en)}`, a: `data-act="go-inicial" data-cid="${esc(o.client_id)}"`, b: "Revisar" }));
  resp.forEach(r => at.push({ p: 2, k: "info", c: r.client_id, t: "Ha respondido a su revisión", s: `${clientName(r.client_id)} · ${relTime(r.respondido_en)}`, a: gx(r.client_id, { t: "progreso", s: "informes" }), b: "Leer" }));
  cl.forEach(c => { const pg = ((c.ficha || {}).pago || {}); if (c.estado !== "baja" && pg.proximoCobro && pg.proximoCobro <= t && num(pg.cuota)) at.push({ p: 2, k: "warn", c: c.id, t: pg.proximoCobro < t ? "Cobro vencido" : "Cobro hoy", s: `${c.nombre} · ${eur(pg.cuota)} · ${fdate(pg.proximoCobro, { day: "numeric", month: "short" })}`, a: `data-act="go" data-h="cobros"`, b: "Cobros" }); });
  activos.forEach(c => { const f = hasta(c.id); const d = f ? daysBetween(t, f) : null; if (d == null || d <= 3) at.push({ p: 4, k: "warn", c: c.id, t: d == null ? "No tiene nada programado" : d < 0 ? `Sin tareas desde hace ${-d} día${d === -1 ? "" : "s"}` : d === 0 ? "Se queda sin tareas hoy" : `Se queda sin tareas en ${d} día${d === 1 ? "" : "s"}`, s: c.nombre, a: gx(c.id, { t: "prog", s: "semana", d: f && f >= t ? addDays(f, 1) : t }), b: "Planificar" }); });
  activos.filter(c => c.user_id && !ultimo(c.id)).forEach(c => at.push({ p: 5, k: "warn", c: c.id, t: "Sin registrar nada en 7 días", s: c.nombre, a: gx(c.id, { t: "hoy" }), b: "Ver" }));
  Object.entries(loadBy).forEach(([cid, L]) => { if (!activos.some(c => c.id === cid)) return; cargaAlertas(L, t, raT.some(r => r.client_id === cid && r.protocolo === "tendon")).forEach(txt => at.push({ p: 1, k: "warn", c: cid, t: "Pico de carga", s: `${clientName(cid)} · ${txt}`, a: gx(cid, { t: "progreso", s: "evo", ev: "recup", sw: "carga" }), b: "Ver" })); });
  skp.filter(x => esSaltada(x) && !x.resultado.visto).forEach(x => at.push({ d: x.id, p: x.resultado.motivo === "molestia" ? 1 : 4, k: x.resultado.motivo === "molestia" ? "bad" : "warn", c: x.client_id, t: `No hizo ${x.titulo}`, s: `${clientName(x.client_id)} · ${skipTxt(x.resultado)}`, a: gx(x.client_id, { t: "prog", s: "semana", d: x.fecha }), b: "Ver" }));
  vidN.forEach(v => at.push({ p: 2, k: "acc", c: v.client_id, t: "Vídeo de técnica para revisar", s: `${clientName(v.client_id)} · ${v.ejercicio} · ${relTime(v.created_at)}`, a: `data-act="go-vid" data-cid="${esc(v.client_id)}" data-d="${esc(v.fecha)}"`, b: "Ver" }));
  opin.forEach(r => at.push({ p: 4, k: "acc", c: r.client_id, t: "Cierre de bloque respondido" + (r.permiso !== "no" ? " 📸" : ""), s: `${clientName(r.client_id)} · ${relTime(r.created_at)}`, a: `data-act="go-cierre" data-cid="${esc(r.client_id)}"`, b: "Leer" }));
  { const [pls, tsA, asT] = await objP; activos.forEach(c => { const pl = pls.find(x => x.client_id === c.id); const b = blqActual(pl, c, t, 7); if (!pl || !(pl.bloques || []).length) return;
    if (!b) { at.push({ p: 3, k: "warn", c: c.id, t: "Sin mesociclo en curso", s: `${c.nombre} · crea el bloque con sus objetivos y tests`, a: gx(c.id, { t: "prog", s: "mes" }), b: "Ver" }); return; }
    const fx = objFaltas(b, { as: asT.filter(x => x.client_id === c.id), ts: tsA.filter(x => x.client_id === c.id), t }); if (!fx.length) return;
    const bad = fx.filter(x => x.k === "bad"); const f0 = (bad[0] || fx[0]);
    at.push({ p: bad.length ? 2 : 4, k: bad.length ? "bad" : "warn", c: c.id, t: fx.length > 1 ? `Objetivos y tests: ${fx.length} cosas por hacer` : f0.t, s: `${c.nombre} · ${fx.length > 1 ? f0.t.toLowerCase() + (fx.length > 1 ? " y más" : "") : f0.s}`, a: `data-act="go-mz" data-cid="${esc(c.id)}" data-i="${b._i}"`, b: "Arreglar" }); }); }
  drafts.forEach(r => at.push({ p: 6, k: "info", c: r.client_id, t: "Informe en borrador", s: `${clientName(r.client_id)} · ${fdate(r.fecha, { day: "numeric", month: "short" })}`, a: gx(r.client_id, { t: "progreso", s: "informes" }), b: "Publicar" }));
  at.forEach(x => { x.key = x.key || (x.d ? "skip|" + x.d : [x.t, x.c || x.n || ""].join("|")); });
  { const now = new Date().toISOString(); for (let i = at.length - 1; i >= 0; i--) { const u = ocultas[at[i].key]; if (u && u > now) at.splice(i, 1); } }
  at.sort((a, b) => a.p - b.p);
  // ---- KPIs
  const sem = activos.map(c => pct(c.id, mon)).filter(x => x != null); const semAvg = sem.length ? Math.round(avg(sem)) : null;
  const usanApp = activos.filter(c => c.user_id).length;
  const kc = v => v == null ? "" : v >= 80 ? "ok" : v >= 50 ? "warn" : "bad";
  const h = new Date().getHours(); const saludo = h < 13 ? "Buenos días" : h < 20 ? "Buenas tardes" : "Buenas noches";
  // ---- Actividad agrupada por día
  const grupo = ts => { const d = daysBetween(iso(new Date(ts)), t); return d <= 0 ? "Hoy" : d === 1 ? "Ayer" : "Esta semana"; };
  const feed = act.slice(0, 14); let lastG = "";
  const feedHTML = feed.map(a => { const g = grupo(a.ts); const hd = g !== lastG ? `<div class="fg">${g}</div>` : ""; lastG = g; return `${hd}<button class="fi" data-act="go" data-h="c-${esc(encodeURIComponent(a.c))}">${avatar(clientName(a.c), "sm")}<span class="grow"><b>${esc(clientName(a.c))}</b> · ${esc(a.t)}<br><span class="tag tag-${esc(slug(a.k))}">${esc(a.k)}</span> <span class="tiny muted">${esc(new Date(a.ts).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }))}</span></span></button>`; }).join("");
  const link = location.origin + location.pathname.replace(/[^/]*$/, "") + "empezar";
  const leadsAbiertos = leads.filter(l => l.estado === "nuevo" || l.estado === "contactado");
  shell("Inicio", `<div class="home">
  <section class="hhead"><div><h1>${saludo}, Adrián</h1><p>${esc(cap(new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })))}</p></div>
    <div class="hq"><button class="btn sm dark" data-act="new-client"><span class="plus" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M6 2v8M2 6h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>Cliente</button><button class="btn sm" data-act="go" data-h="lib-w-new">+ Workout</button><button class="btn sm" data-act="go" data-h="lib-p-new">+ Programa</button><button class="btn sm" data-act="go" data-h="lib">${ICON.lib}Librería</button></div></section>
  ${sysHtml}
  <div class="kgrid">
    <button class="ktile" data-act="go" data-h="c"><span>Clientes activos</span><b>${activos.length}</b><em>${usanApp} usan la app</em></button>
    <div class="ktile"><span>Cumplimiento semanal</span><b class="${kc(semAvg)}">${semAvg == null ? "—" : semAvg + " %"}</b><div class="kbar"><i class="${kc(semAvg)}" style="width:${semAvg || 0}%"></i></div></div>
    <div class="ktile"><span>Entrenos registrados</span><b>${wo.length}</b><em>últimos 7 días · ${wl.length} cuestionarios</em></div>
    <div class="ktile ${at.length ? "hot" : ""}"><span>Pendiente de ti</span><b>${at.length}</b><em>${at.length ? "mira la lista de abajo" : "todo al día"}</em></div>
  </div>
  <div class="hgrid"><div class="hmain">
    <section class="card"><h2 class="hh">${ICON.progreso}Requiere tu atención <span class="cnt">${at.length}</span></h2>
      ${at.length ? `<div class="att">${at.map(x => `<div class="aiw" data-k="${esc(x.key)}"${x.d ? ` data-skip="${esc(x.d)}"` : ""}><div class="aibg"><button type="button" data-act="at-later">Mañana</button><button type="button" class="q" data-act="at-hide">Quitar</button></div><button class="ai ${x.k}" ${x.a}><i class="ab"></i>${avatar(x.c ? clientName(x.c) : x.n || "?", "sm", x.c)}<span class="grow"><b>${esc(x.t)}</b><br><span class="tiny muted">${esc(x.s)}</span></span><span class="chip ${x.k === "bad" ? "bad" : x.k === "acc" ? "acc" : x.k === "warn" ? "warn" : ""}">${esc(x.b)}</span></button><button type="button" class="aix" data-act="at-more" aria-label="Opciones">⋯</button></div>`).join("")}</div><p class="tiny muted athint">Desliza un aviso a la izquierda para quitarlo o dejarlo para mañana.</p>` : `<div class="allok">✓ Todo al día. Nada pendiente.</div>`}</section>
    <section class="card"><h2 class="hh">${ICON.clientes}Mis clientes <span class="cnt">${activos.length}</span></h2>
      ${activos.length ? `<div class="tbl"><table class="ctab"><thead><tr><th>Cliente</th><th>Esta semana</th><th class="n c-b">Bienestar</th><th class="c-u">Último registro</th><th>Plan hasta</th></tr></thead><tbody>${activos.map(c => { const s = pct(c.id, mon), w = well7(c.id), u = ultimo(c.id), f = hasta(c.id), d = f ? daysBetween(t, f) : null;
        return `<tr data-act="go" data-h="c-${esc(encodeURIComponent(c.id))}"><td><span class="feedn">${avatar(c.nombre, "sm", c.id)}<span><span class="lnk">${esc(c.nombre)}</span><div class="tiny muted">${c.user_id ? "Usa la app" : "Sin cuenta todavía"}</div></span></span></td>
        <td><div class="mbar2"><div class="kbar"><i class="${kc(s)}" style="width:${s || 0}%"></i></div><span class="tiny">${s == null ? "—" : s + " %"}</span></div></td>
        <td class="n c-b">${w == null ? `<span class="tiny muted">—</span>` : `<span class="chip ${w >= 3.5 ? "ok" : w >= 2.5 ? "warn" : "bad"}">${fmt(w, 1)}</span>`}</td>
        <td class="tiny c-u ${u ? "" : "muted"}">${u ? esc(relTime(u)) : "Nada en 7 días"}</td>
        <td>${d == null ? `<span class="chip bad">Sin plan</span>` : `<span class="chip ${d <= 3 ? "warn" : "ok"}">${esc(fdate(f, { day: "numeric", month: "short" }))}</span>`}</td></tr>`; }).join("")}</tbody></table></div>` : `<div class="empty">Aún no tienes clientes activos.</div>`}</section>
  </div><div class="hside">
    <section class="card embudo"><h2 class="hh">${ICON.clientes}Embudo <span class="cnt">${leadsAbiertos.length + onb.length}</span></h2>
      <div class="emb"><div><b>${leads.filter(l => l.estado === "nuevo").length}</b><span>nuevas</span></div><div><b>${leads.filter(l => l.estado === "contactado").length}</b><span>contactados</span></div><div><b>${leads.filter(l => l.estado === "alta").length}</b><span>altas</span></div></div>
      ${leadsAbiertos.length ? `<div class="list">${leadsAbiertos.slice(0, 4).map(l => `<button class="fi" data-act="lead" data-id="${esc(l.id)}">${avatar(l.nombre, "sm")}<span class="grow"><b>${esc(l.nombre)}</b><br><span class="tiny muted">${esc(l.objetivo || "Solicitud")} · ${esc(LEAD_EST[l.estado])}</span></span></button>`).join("")}</div>` : ""}
      <div class="elink"><span class="tiny muted">Tu enlace para Instagram</span><div class="row"><code class="sel grow">${esc(link.replace(/^https:\/\//, ""))}</code><button class="btn ghost sm" data-act="copy-txt" data-t="${esc(link)}">Copiar</button></div></div></section>
    <section class="card"><h2 class="hh">${ICON.cal}Próximos eventos <span class="cnt">${ev.length}</span></h2>${ev.length ? `<div class="evl">${ev.slice(0, 6).map(e => `<button class="evi" data-act="go" data-h="c-${esc(encodeURIComponent(e.client_id))}"><span class="evd"><b>${esc(fdate(e.fecha, { day: "numeric" }))}</b><span>${esc(fdate(e.fecha, { month: "short" }))}</span></span><span class="grow"><b>${esc(e.titulo)}</b><br><span class="tiny muted">${esc(clientName(e.client_id))} · ${esc(EV_TIPOS[e.tipo] || "")}${daysBetween(t, e.fecha) >= 0 ? " · en " + daysBetween(t, e.fecha) + " días" : ""}</span></span></button>`).join("")}</div>` : `<p class="small muted" style="margin:0">Nada en las próximas semanas.</p>`}</section>
    <section class="card"><h2 class="hh">${ICON.evo}Actividad reciente <span class="cnt">${act.length}</span></h2>${feed.length ? `<div class="feedl">${feedHTML}</div>` : `<div class="empty">Sin actividad esta semana.</div>`}</section>
  </div></div></div>`);
}

/* ================= Embudo: Contacto (público) y Cuestionario inicial ================= */
const OBJ_CONTACTO = ["Ganar masa muscular", "Perder grasa", "Ganar fuerza", "Mejorar mi salud/hábitos", "Mejorar mi resistencia/cardio"];
const COMIENZO = [
  { b: "Datos personales y generales", i: "Vamos a empezar por lo básico. Quiero ponerle cara y contexto a la persona con la que voy a trabajar, y entender cómo es tu día a día.", q: [
    { k: "nombre", t: "Nombre y apellidos", y: "t", r: 1 }, { k: "edad", t: "Edad", y: "n", r: 1 },
    { k: "sexo", t: "Sexo", y: "r", o: ["Hombre", "Mujer", "Prefiero no especificarlo"], r: 1 },
    { k: "altura", t: "Altura (cm)", y: "n", r: 1 }, { k: "peso", t: "Peso actual (kg)", y: "n", r: 1 },
    { k: "peso_obj", t: "¿Tienes en mente un peso objetivo o de referencia? Coméntame cuál y por qué", y: "l", r: 1 },
    { k: "profesion", t: "¿A qué te dedicas? (profesión/ocupación)", y: "t", r: 1 },
    { k: "jornada", t: "¿Cómo es tu jornada laboral en cuanto a actividad física?", y: "r", r: 1, o: ["Predominantemente sentado/a (oficina, teletrabajo, conducción...)", "Predominantemente de pie, pero sin gran esfuerzo físico", "Actividad física moderada (caminar mucho, cargar peso ocasionalmente)", "Actividad física intensa (trabajo físico exigente, esfuerzo constante)"] },
    { k: "dia_normal", t: "Describe brevemente un día normal de tu semana (horario laboral, comidas, momentos libres...)", y: "l", r: 1 },
    { k: "como_conociste", t: "¿Cómo me conociste y qué te ha hecho decidirte a empezar esta asesoría?", y: "l", r: 1 }] },
  { b: "Salud, lesiones y condiciones médicas", i: "Esta parte es clave para tu seguridad. Quiero conocer tu historial para elegir los ejercicios adecuados y evitar cualquier movimiento que pueda perjudicarte. Ante la duda, cuéntamelo todo, siempre podemos adaptar.", q: [
    { k: "lesion", t: "¿Tienes actualmente alguna lesión o molestia (aunque sea leve)?", y: "r", o: ["Sí", "No"], r: 1 },
    { k: "lesion_det", t: "Descríbela (zona, tipo de dolor, cuándo aparece y desde cuándo la sufres)", y: "l", r: 1, if: ["lesion", "Sí"] },
    { k: "lesiones_pasadas", t: "¿Has sufrido lesiones importantes en el pasado (aunque ya estén recuperadas)? Indica zona y tipo.", y: "l", r: 1 },
    { k: "cirugias", t: "¿Te has sometido a alguna cirugía u operación? ¿Cuál y cuándo?", y: "l", r: 1 },
    { k: "enfermedad", t: "¿Padeces alguna enfermedad, patología o condición médica diagnosticada?", y: "r", o: ["Sí", "No"], r: 1 },
    { k: "enfermedad_det", t: "Especifica cuál/es y si tienes alguna limitación indicada por tu médico", y: "l", r: 1, if: ["enfermedad", "Sí"] },
    { k: "medicacion", t: "¿Tomas algún medicamento de forma habitual?", y: "r", o: ["Sí", "No"], r: 1 },
    { k: "medicacion_det", t: "Indica cuál y para qué", y: "l", r: 1, if: ["medicacion", "Sí"] },
    { k: "molestias_ej", t: "¿Hay algún ejercicio o movimiento que sepas, por experiencia, que te genera molestias?", y: "l", r: 1 }] },
  { b: "Experiencia y hábitos de entrenamiento", i: "Ahora vamos a hablar de tu relación con el entrenamiento de fuerza. Esto me permite poner el punto de partida exacto, sin quedarme corto ni pasarme.", q: [
    { k: "entrena", t: "¿Entrenas actualmente o has entrenado en los últimos 3 meses?", y: "r", r: 1, o: ["Sí, de forma regular", "Sí, pero de forma irregular", "No, llevo un tiempo parado/a"] },
    { k: "exp_fuerza", t: "¿Cuánto tiempo llevas entrenando fuerza de forma continua?", y: "r", r: 1, o: ["Nunca he entrenado fuerza", "Menos de 3 meses", "Entre 3 y 6 meses", "Entre 6 meses y 1 año", "Entre 1 y 3 años", "Más de 3 años"] },
    { k: "entrenador_previo", t: "¿Has trabajado antes con un entrenador personal (presencial u online)?", y: "r", o: ["Sí", "No"], r: 1 },
    { k: "entrenador_exp", t: "¿Qué fue lo que más te gustó y lo que menos de esa experiencia?", y: "l", if: ["entrenador_previo", "Sí"] },
    { k: "basicos", t: "¿Qué ejercicios básicos dominas técnicamente? (marca los que haces con confianza)", y: "c", r: 1, o: ["Sentadilla libre", "Peso muerto", "Press de banca", "Press militar", "Dominadas", "Remo", "Ninguno de los anteriores / no estoy seguro"] },
    { k: "otros_deportes", t: "¿Has entrenado otras disciplinas deportivas (pasadas o presentes)?", y: "l", r: 1 },
    { k: "forma", t: "¿Cómo puntuarías tu nivel de forma física general en este momento?", y: "s", min: 0, max: 10, a: ["Empiezo de cero", "Mi mejor forma"], r: 1 }] },
  { b: "Objetivos y disponibilidad", i: "Vamos a hablar del «para qué» y el «cómo»: tu objetivo principal y el contexto real en el que vas a entrenar.", q: [
    { k: "objetivos", t: "¿Cuáles son tus objetivos?", y: "c", r: 1, otro: 1, o: ["Ganar masa muscular (hipertrofia)", "Perder grasa corporal", "Ganar fuerza", "Mejorar mi salud y mis hábitos", "Preparación para una competición o evento específico"] },
    { k: "objetivos_sec", t: "Si tienes objetivos secundarios, cuéntame cuáles", y: "l" },
    { k: "lugar", t: "¿Dónde vas a entrenar principalmente?", y: "r", r: 1, o: ["Gimnasio completo", "Gimnasio pequeño con equipamiento limitado", "En casa con material básico", "En casa sin apenas material", "Parque de calistenia / Peso corporal", "Combinación de varios de los anteriores"] },
    { k: "horario", t: "¿Tu horario laboral es fijo o rotativo/irregular?", y: "r", r: 1, o: ["Fijo y estable", "Rotativo/turnos", "Irregular (viajes, cambios frecuentes...)"] },
    { k: "dias", t: "¿Cuántos días a la semana puedes comprometerte a entrenar de forma realista?", y: "r", r: 1, o: ["2 días", "3 días", "4 días", "5 días", "6 días"] },
    { k: "tiempo", t: "¿Cuánto tiempo tienes disponible por sesión?", y: "r", r: 1, o: ["Menos de 30 minutos", "30-45 minutos", "45-60 minutos", "60-75 minutos", "Más de 75 minutos"] },
    { k: "franjas", t: "¿Hay franjas horarias del día que prefieras o que te condicionen (mañana, mediodía, noche)?", y: "t", r: 1 }] },
  { b: "Estilo de vida, descanso y estrés", i: "El entrenamiento es solo una pieza del puzle. Lo que haces el resto del día influye directamente en tus resultados y en cómo debo dosificar tu carga.", q: [
    { k: "neat", t: "¿Cómo describirías tu nivel de actividad diaria fuera del entrenamiento?", y: "r", r: 1, o: ["Muy bajo (paso la mayor parte del día sentado/a)", "Bajo (algo de movimiento, pero mayormente sedentario)", "Moderado (camino con regularidad, me muevo bastante)", "Alto (trabajo físico o vida muy activa)"] },
    { k: "pasos", t: "Si usas reloj o móvil para contar pasos, ¿cuántos das de media al día?", y: "n" },
    { k: "alimentacion", t: "¿Consideras que llevas una alimentación equilibrada actualmente?", y: "r", r: 1, o: ["Sí, cuido bastante mi alimentación", "Más o menos, tengo margen de mejora", "No, mi alimentación es bastante desordenada"] },
    { k: "habitos_alim", t: "Cuéntame un poco más sobre tus hábitos alimentarios (número de comidas, restricciones, alergias, intolerancias, si sigues alguna dieta particular...)", y: "l", r: 1 },
    { k: "sueno_h", t: "¿Cuántas horas duermes de media por noche?", y: "r", r: 1, o: ["Menos de 5 horas", "Entre 5 y 6 horas", "Entre 6 y 7 horas", "Entre 7 y 8 horas", "Más de 8 horas"] },
    { k: "sueno_cal", t: "¿Cómo calificarías la calidad de tu sueño?", y: "r", r: 1, o: ["Duermo mal, me cuesta conciliar el sueño o me despierto varias veces", "Duermo de forma irregular", "Duermo bien la mayoría de las noches", "Duermo muy bien y me levanto descansado/a"] },
    { k: "estres", t: "¿Cómo describirías tu nivel de estrés habitual?", y: "r", r: 1, o: ["Bajo, llevo una vida bastante tranquila", "Moderado, tengo días buenos y días más intensos", "Alto, vivo con estrés de forma frecuente", "Muy alto, siento que el estrés me desborda"] },
    { k: "relacion", t: "¿Cuál es tu relación actual con el ejercicio físico?", y: "r", r: 1, o: ["Me encanta, disfruto entrenando", "Me gusta, aunque no siempre tengo ganas", "Me resulta indiferente, pero cumplo porque sé que es bueno para mí", "Me cuesta motivarme, lo veo más como una obligación", "Tengo una relación complicada con el ejercicio"] },
    { k: "dificultades", t: "¿Hay algo de tu estilo de vida actual que creas que puede dificultar seguir el plan? Cuéntamelo con confianza", y: "l", r: 1 }] },
  { b: "Adherencia, motivación y mentalidad", i: "Y para cerrar, lo más importante: tú. Cómo te sientes, qué esperas de este proceso y qué necesitas para mantenerte constante.", q: [
    { k: "animo", t: "¿Cómo describirías tu estado de ánimo habitual en el último mes?", y: "r", r: 1, o: ["Alegre y con energía", "Tranquilo/a y relajado/a", "Cambiante, con altibajos frecuentes", "Estresado/a", "Desanimado/a con poca energía"] },
    { k: "valoras", t: "¿Qué es lo que más valoras en un proceso de entrenamiento?", y: "r", r: 1, o: ["Ver resultados visibles", "Sentirme acompañado/a y guiado/a", "Aprender y entender el porqué de lo que hago", "Disfrutar del proceso, no solo del resultado", "Tener una estructura clara", "Flexibilidad para adaptar el plan a mi día a día"] },
    { k: "motivacion", t: "Del 1 al 10, ¿cómo valorarías tu motivación actual para empezar este proceso?", y: "s", min: 1, max: 10, a: ["Muy poca", "Al máximo"], r: 1 },
    { k: "abandono", t: "¿Qué es lo que más veces te ha hecho abandonar un plan de entrenamiento en el pasado (si te ha pasado)?", y: "l", r: 1 },
    { k: "espera", t: "¿Qué esperas conseguir exactamente con esta programación (resultados físicos, sensaciones, hábitos, plazos...)?", y: "l", r: 1 },
    { k: "comunicacion", t: "¿Cómo prefieres que sea la comunicación conmigo durante el proceso?", y: "r", r: 1, o: ["Contacto frecuente y cercano (dudas, seguimiento constante)", "Contacto puntual, prefiero autonomía y consultar solo si es necesario", "Un punto intermedio"] },
    { k: "algo_mas", t: "¿Hay algo más que quieras contarme y que creas importante para entenderte mejor antes de empezar?", y: "l" }] }];
const COM_Q = COMIENZO.flatMap(b => b.q);
// Avisos para Adrián a partir del cuestionario inicial
// «No», «Noo», «nop», «ninguna», «no que yo recuerde»… cuentan como no (igual que private.es_no en la base de datos)
const esNo = t => !t || /^\s*(n+o+|nop|nope|nunca|nada|para nada|ningun[oa]?|ningún|-+)([\s,.!]+(que\s+)?(yo\s+)?(lo\s+)?(recuerd[oe]|sepa|tengo|he tenido|nunca|ningun[oa]?|nada))*[\s.!]*$/i.test(String(t));
function comienzoAlertas(r = {}) {
  const a = [];
  if (r.lesion === "Sí") a.push(["bad", "Lesión o molestia actual: " + (r.lesion_det || "sin detallar") + " → valorar fisioterapeuta antes de cargar la zona"]);
  if (r.enfermedad === "Sí") a.push(["bad", "Condición médica: " + (r.enfermedad_det || "sin detallar") + " → confirmar con su médico si hay limitaciones"]);
  if (r.medicacion === "Sí") a.push(["warn", "Medicación habitual: " + (r.medicacion_det || "sin detallar")]);
  if (r.cirugias && !esNo(r.cirugias)) a.push(["warn", "Cirugías: " + r.cirugias]);
  if (r.sueno_h === "Menos de 5 horas") a.push(["warn", "Duerme menos de 5 h"]);
  if (/^Muy alto/.test(r.estres || "")) a.push(["warn", "Estrés muy alto"]);
  if (/^Desanimado/.test(r.animo || "")) a.push(["warn", "Ánimo bajo el último mes: tenerlo en cuenta y preguntar con tacto"]);
  if (/complicada/.test(r.relacion || "")) a.push(["warn", "Relación complicada con el ejercicio"]);
  if (/desordenada/.test(r.alimentacion || "")) a.push(["warn", "Alimentación desordenada: si hay algo más que hábitos, derivar a dietista-nutricionista"]);
  return a;
}
const comAns = (q, v) => Array.isArray(v) ? v.join(", ") : v == null || v === "" ? "—" : String(v);

/* ---- Página pública «Quiero empezar» ---- */
const OBJ_TXT = { "Mejorar mi salud/hábitos": "Salud y hábitos", "Mejorar mi resistencia/cardio": "Resistencia y cardio" };
const OBJ_ICO = { "Ganar masa muscular": "💪", "Perder grasa": "🔥", "Ganar fuerza": "🏋️", "Mejorar mi salud/hábitos": "🌿", "Mejorar mi resistencia/cardio": "🫀" };
function renderEmpezar(ok) {
  document.body.classList.add("pub");
  const wa = (CFG.whatsappEntrenador || "").replace(/\D/g, "");
  if (ok) { $("#app").innerHTML = `<div class="ctw"><header class="cth"><img src="./logo-blanco.png" alt="" class="ctlogo"><span class="ctbrand">Adrián Rodríguez Coaching</span></header>
    <section class="ctcard ctok"><div class="okmark" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></div>
    <h1>¡Solicitud enviada!</h1><p class="ctlead">Gracias por dar el paso. Lo más difícil ya está hecho.</p>
    <ol class="ctsteps"><li><b>Reviso tu información</b><span>Leo con calma lo que me has contado.</span></li><li><b>Te escribo por WhatsApp</b><span>Para conocerte y resolver tus dudas.</span></li><li><b>Hablamos y empezamos</b><span>Vemos si encajamos y preparo tu plan.</span></li></ol>
    ${wa ? `<a class="btn pri block" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener noreferrer">Escribirme ya por WhatsApp</a>` : ""}</section>
    <p class="ctfoot">Adrián Rodríguez · Graduado en Ciencias de la Actividad Física y del Deporte<br><a href="#legal">Aviso legal</a> · <a href="#privacidad">Privacidad</a></p></div>`; return; }
  const ch = (name, v, label, ico = "", req = false) => `<label class="ctch"><input type="radio" name="${name}" value="${esc(v)}" ${req ? "required" : ""}><span>${ico ? `<i>${ico}</i>` : ""}${esc(label)}</span></label>`;
  $("#app").innerHTML = `<div class="ctw"><header class="cth"><img src="./logo-blanco.png" alt="" class="ctlogo"><span class="ctbrand">Adrián Rodríguez Coaching</span></header>
  <section class="cthero"><span class="ctkick">Asesoría online 1:1</span><h1>Empieza tu cambio</h1>
  <p>Entrenamiento hecho para ti, tu cuerpo y tu vida, con seguimiento real cada semana. Cuéntame un poco sobre ti: en <b>2 minutos</b> lo tienes y te escribo personalmente para conocerte. Sin compromiso.</p>
  <div class="ctpills"><span>✓ Plan 100 % personalizado</span><span>✓ Revisión cada semana</span><span>✓ App propia</span></div></section>
  <form class="ctcard" id="f-contacto" novalidate>
  <div class="ctsec"><h2><i>1</i>Sobre ti</h2>
    <div class="f"><label for="ct-n">Nombre y apellidos</label><input id="ct-n" name="nombre" autocomplete="name" required maxlength="120" placeholder="Tu nombre"></div>
    <div class="ctrow"><div class="f"><label for="ct-e">Edad</label><input id="ct-e" name="edad" inputmode="numeric" required maxlength="3" placeholder="25"></div>
    <div class="f grow"><label>Sexo</label><div class="ctseg">${["Hombre", "Mujer", "Otro"].map((o, i) => `<label><input type="radio" name="sexo" value="${o}" ${i ? "" : "required"}><span>${o}</span></label>`).join("")}</div></div></div></div>
  <div class="ctsec"><h2><i>2</i>Cómo te contacto</h2>
    <div class="f"><label for="ct-t">WhatsApp</label><input id="ct-t" name="telefono" type="tel" autocomplete="tel" required maxlength="30" placeholder="600 000 000"></div>
    <div class="f"><label for="ct-m">Email</label><input id="ct-m" name="email" type="email" autocomplete="email" required maxlength="200" placeholder="tu@email.com"></div></div>
  <div class="ctsec"><h2><i>3</i>Tu objetivo principal</h2>
    <div class="ctgrid">${OBJ_CONTACTO.map((o, i) => ch("objetivo", o, OBJ_TXT[o] || o, OBJ_ICO[o] || "", !i)).join("")}${ch("objetivo", "__otro", "Otro", "✨")}</div>
    <input name="objetivo_otro" placeholder="¿Cuál es tu objetivo?" maxlength="150" hidden></div>
  <div class="ctsec"><h2><i>4</i>¿Has tenido entrenador personal antes?</h2>
    <div class="ctseg big"><label><input type="radio" name="previo" value="si" required><span>Sí</span></label><label><input type="radio" name="previo" value="no"><span>No, sería la primera vez</span></label></div></div>
  <div class="ctsec"><h2><i>5</i>Cuéntame qué buscas</h2>
    <div class="f"><textarea id="ct-x" name="mensaje" rows="5" required maxlength="2000" aria-label="Qué buscas" placeholder="Qué te gustaría conseguir, qué has probado antes y cuánto tiempo tienes para entrenar."></textarea></div></div>
  <input name="web" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
  <label class="ctok2"><input type="checkbox" name="ok" required><span>He leído la <a href="#privacidad">Política de privacidad</a> y acepto que Adrián Rodríguez use estos datos solo para contactarme sobre las asesorías. Puedo pedir que se borren cuando quiera.</span></label>
  <button class="btn pri block ctsend">Quiero empezar <span aria-hidden="true">→</span></button></form>
  <p class="ctfoot">Adrián Rodríguez · Graduado en Ciencias de la Actividad Física y del Deporte<br><a href="#legal">Aviso legal</a> · <a href="#privacidad">Privacidad</a></p></div>`;
  requestAnimationFrame(() => document.querySelectorAll("#app textarea").forEach(grow));
}
async function enviarContacto(f) {
  const v = n => (f[n] && f[n].value || "").trim(); const obj = (f.querySelector('[name="objetivo"]:checked') || {}).value || ""; const prev = (f.querySelector('[name="previo"]:checked') || {}).value || "";
  const edad = num(v("edad"));
  const falta = !v("nombre") ? "tu nombre" : !(edad >= 12 && edad <= 100) ? "tu edad" : !v("sexo") ? "el sexo" : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("email")) ? "un email válido" : v("telefono").replace(/\D/g, "").length < 9 ? "un teléfono válido" : !obj || (obj === "__otro" && !v("objetivo_otro")) ? "tu objetivo" : !prev ? "si has tenido entrenador" : !v("mensaje") ? "qué buscas" : !f.ok.checked ? "aceptar el uso de tus datos" : "";
  if (falta) { toast("Falta " + falta); return; }
  const b = f.querySelector("button.pri"); b.disabled = true; b.textContent = "Enviando…";
  try { await q(sb.rpc("enviar_contacto", { p: { nombre: v("nombre"), edad: String(edad), sexo: v("sexo"), email: v("email"), telefono: v("telefono"), objetivo: obj === "__otro" ? v("objetivo_otro") : obj, entrenador_previo: prev, mensaje: v("mensaje"), web: v("web"), consentimiento: true } })); renderEmpezar(true); window.scrollTo(0, 0); }
  catch (e) { toast(errMsg(e)); b.disabled = false; b.innerHTML = "Quiero empezar <span aria-hidden=\"true\">→</span>"; }
}

/* ---- Entrenador: solicitudes ---- */
const LEAD_EST = { nuevo: "Nueva", contactado: "Contactado", alta: "Dado de alta", descartado: "Descartado" };
const telWa = t => { let d = String(t || "").replace(/\D/g, ""); if (d.length === 9) d = "34" + d; return d; };
async function openLead(id) {
  const l = (await q(sb.from("leads").select("*").eq("id", id).limit(1)))[0]; if (!l) return;
  const msg = `¡Hola ${l.nombre.split(" ")[0]}! Soy Adrián. He recibido tu mensaje sobre las asesorías 💪 ¿Te viene bien que hablemos un momento para contarte cómo funciona?`;
  sheet(`<h2>${esc(l.nombre)}</h2><p class="tiny muted" style="margin:0">${esc(relTime(l.created_at))} · ${esc(LEAD_EST[l.estado])}</p>
  <div class="tbl"><table><tbody>
  <tr><td>Edad / sexo</td><td>${esc(l.edad ?? "—")} · ${esc(l.sexo || "—")}</td></tr>
  <tr><td>Email</td><td>${esc(l.email)}</td></tr><tr><td>Teléfono</td><td>${esc(l.telefono || "—")}</td></tr>
  <tr><td>Objetivo</td><td>${esc(l.objetivo || "—")}</td></tr><tr><td>Entrenador antes</td><td>${l.entrenador_previo == null ? "—" : l.entrenador_previo ? "Sí" : "No"}</td></tr>
  </tbody></table></div>${l.mensaje ? `<div class="tips"><p style="white-space:pre-wrap">${esc(l.mensaje)}</p></div>` : ""}
  <div class="row" style="flex-wrap:wrap">${l.telefono ? `<a class="btn sm" href="https://wa.me/${telWa(l.telefono)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">WhatsApp</a>` : ""}<a class="btn sm" href="mailto:${esc(l.email)}?subject=${encodeURIComponent("Asesorías · Adrián Rodríguez Coaching")}&body=${encodeURIComponent(msg)}">Email</a></div>
  <form id="f-lead" data-id="${esc(l.id)}" style="display:flex;flex-direction:column;gap:10px"><div class="f"><label for="ld-e">Estado</label><select id="ld-e" name="estado">${Object.entries(LEAD_EST).filter(([k]) => k !== "alta" || l.estado === "alta").map(([k, v]) => `<option value="${k}" ${l.estado === k ? "selected" : ""}>${v}</option>`).join("")}</select></div><div class="f"><label for="ld-n">Notas (solo tú)</label><textarea id="ld-n" name="notas">${esc(l.notas || "")}</textarea></div>
  <button class="btn block">Guardar</button>
  ${l.estado !== "alta" ? `<button type="button" class="btn pri block" data-act="lead-alta" data-id="${esc(l.id)}">Dar de alta como cliente</button>` : l.client_id ? `<button type="button" class="btn block" data-act="go" data-h="c-${esc(encodeURIComponent(l.client_id))}">Ver cliente</button>` : ""}
  ${l.estado !== "alta" ? `<button type="button" class="btn ghost" data-act="lead-del" data-id="${esc(l.id)}" style="color:var(--bad)">Borrar solicitud y sus datos</button>` : ""}<button type="button" class="btn ghost" data-act="close">Cerrar</button></form>`);
}
async function saveLead(f) { try { await q(sb.from("leads").update({ estado: f.estado.value, notas: f.notas.value.trim() }).eq("id", f.dataset.id)); sheet(""); toast("Guardado"); route(); } catch (e) { toast(errMsg(e)); } }
async function leadAlta(id) {
  const l = (await q(sb.from("leads").select("*").eq("id", id).limit(1)))[0]; if (!l) return;
  if (!S.coach.list.length) await loadClients();
  const p = l.nombre.trim().split(/\s+/); let cid = slug(p[0] + "-" + (p[1] || "x").slice(0, 1)); if (S.coach.list.some(c => c.id === cid)) cid += "-" + Math.random().toString(36).slice(2, 5);
  const obj = /masa/i.test(l.objetivo) ? "hipertrofia" : /fuerza/i.test(l.objetivo) ? "fuerza" : /grasa|salud/i.test(l.objetivo) ? "salud" : "";
  try {
    const r = await q(sb.from("clients").insert({ id: cid, nombre: l.nombre, email: l.email, estado: "activo", ficha: { telefono: l.telefono, edad: l.edad != null ? String(l.edad) : "", sexo: l.sexo, fechaInicio: today(), ...(obj ? { perfil: obj } : {}), origen: "Contacto web", objetivo: l.objetivo || "" } }).select("id,codigo_alta"));
    await q(sb.from("plans").insert({ client_id: cid }));
    await bienvenidaAuto(cid, l.nombre);
    await q(sb.from("leads").update({ estado: "alta", client_id: cid }).eq("id", id));
    let cod = r && r[0] && r[0].codigo_alta; if (!cod) cod = ((await q(sb.from("clients").select("codigo_alta").eq("id", cid).limit(1)))[0] || {}).codigo_alta;
    S.coach.list = []; bienvenida({ id: cid, codigo_alta: cod || "(míralo en su pestaña Cuenta)", nombre: l.nombre, email: l.email, telefono: l.telefono });
  } catch (e) { toast(errMsg(e)); }
}
function bienvenida(c) {
  const url = location.origin + location.pathname.replace(/[^/]*$/, "");
  const txt = `¡Bienvenid@ ${c.nombre.split(" ")[0]}! 🎉 Ya tienes tu acceso a la app de las asesorías:\n\n1️⃣ Entra en ${url}\n2️⃣ Pulsa «Nuevo atleta»\n3️⃣ Pon este email: ${c.email}\n4️⃣ Crea tu contraseña y escribe el código: ${c.codigo_alta}\n\nLo primero que verás es el cuestionario inicial: tómate 10 minutos y sé lo más sincer@ posible. Con eso preparo tu plan. ¡Vamos a por ello! 💪`;
  sheet(`<h2>Cliente creado</h2><p class="small" style="margin:0">Mándale este mensaje. Al registrarse, lo primero que hará es el cuestionario inicial y te aparecerá en Inicio.</p>
  <textarea id="bv-t" style="min-height:220px" readonly>${esc(txt)}</textarea>
  <div class="row" style="flex-wrap:wrap"><button class="btn pri sm" data-act="copy" data-src="bv-t">Copiar</button>${c.telefono ? `<a class="btn sm" href="https://wa.me/${telWa(c.telefono)}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">Enviar por WhatsApp</a>` : ""}<a class="btn sm" href="mailto:${esc(c.email)}?subject=${encodeURIComponent("Tu acceso a la app · Adrián Rodríguez Coaching")}&body=${encodeURIComponent(txt)}">Enviar por email</a></div>
  <button class="btn block" data-act="go" data-h="c-${esc(encodeURIComponent(c.id))}">Ir a su ficha</button><button type="button" class="btn ghost" data-act="close">Cerrar</button>`);
}
// Bloque de Inicio del entrenador

/* ---- Cliente: cuestionario inicial ---- */
const COM_KEY = () => "arc-comienzo-" + (S.me && S.me.cid);
function comDraft() { try { return JSON.parse(localStorage.getItem(COM_KEY()) || "{}"); } catch { return {}; } }
async function viewComienzo(step) {
  const ex = (await q(sb.from("onboarding").select("client_id,revisado,enviado_en").limit(1)))[0];
  if (ex && step == null) { shell("Cuestionario inicial", `<div class="card"><h2>¡Hecho! ✅</h2><p class="small" style="margin:0">Enviaste tu cuestionario inicial ${esc(relTime(ex.enviado_en))}. Adrián lo está usando para preparar tu plan.</p>${ex.revisado ? "" : `<button class="btn block" style="margin-top:10px" data-act="com-step" data-s="0">Revisar o cambiar respuestas</button>`}</div>`); return; }
  const d = comDraft(); if (!d.nombre && S.me.nombre) d.nombre = S.me.nombre;
  if (ex && !d.__cargado) { const r = (await q(sb.from("onboarding").select("respuestas").limit(1)))[0]; Object.assign(d, r ? r.respuestas : {}, { __cargado: 1 }); }
  S.sub.com = d; const s = Math.max(0, Math.min(COMIENZO.length, step ?? d.__paso ?? 0));
  if (s === COMIENZO.length) {
    shell("Cuestionario inicial", `<div class="comp"><div class="combar"><i style="width:100%"></i></div></div><div class="card"><h2>¡Eso es todo!</h2><p class="small">Gracias por dedicarle tiempo y sinceridad. Con esta información voy a diseñar un plan pensado específicamente para ti, tu cuerpo, tu vida y tus objetivos.</p>
    <form id="f-com-fin" style="display:flex;flex-direction:column;gap:12px"><label class="small consent"><input type="checkbox" name="ok" required> Acepto que Adrián Rodríguez trate estos datos, incluidos los de salud, solo para prepararme y ajustarme el entrenamiento. Solo él puede verlos y puedo pedir que se borren cuando quiera.</label>
    <button class="btn pri block">Enviar a Adrián</button><button type="button" class="btn ghost" data-act="com-step" data-s="${COMIENZO.length - 1}">Atrás</button></form></div>`); return;
  }
  const bl = COMIENZO[s];
  shell("Cuestionario inicial", `<div class="comp"><div class="tiny muted">Parte ${s + 1} de ${COMIENZO.length}</div><div class="combar"><i style="width:${Math.round(100 * s / COMIENZO.length)}%"></i></div></div>
  ${s === 0 ? `<div class="card com-hi"><h2>¡Hola! Estás a un paso de empezar 💪</h2><p class="small" style="margin:0">Para crear un plan que se adapte a ti necesito saber algunas cosas sobre tu rutina y tus preferencias. No hay respuestas correctas ni incorrectas: sé totalmente sincero/a. Se guarda solo mientras avanzas.</p></div>` : ""}
  <form id="f-com" data-s="${s}" class="card" style="display:flex;flex-direction:column;gap:16px"><div><h2 style="margin-bottom:4px">${esc(bl.b)}</h2><p class="small muted" style="margin:0">${esc(bl.i)}</p></div>
  ${bl.q.map(qq => comField(qq, d)).join("")}
  <div class="row"><button type="button" class="btn" data-act="com-step" data-s="${s - 1}" ${s === 0 ? "hidden" : ""}>Atrás</button><span class="grow"></span><button class="btn pri">${s === COMIENZO.length - 1 ? "Terminar" : "Siguiente"}</button></div></form>`);
}
function comField(qq, d) {
  const v = d[qq.k]; const hide = qq.if && d[qq.if[0]] !== qq.if[1];
  const lab = `<div class="cq-t">${esc(qq.t)}${qq.r ? ' <span class="req">*</span>' : ""}</div>`;
  let inp;
  if (qq.y === "t" || qq.y === "n") inp = `<input name="${qq.k}" value="${esc(v ?? "")}" ${qq.y === "n" ? 'inputmode="decimal"' : ""} maxlength="300" aria-label="${esc(qq.t)}">`;
  else if (qq.y === "l") inp = `<textarea name="${qq.k}" maxlength="2000" aria-label="${esc(qq.t)}">${esc(v ?? "")}</textarea>`;
  else if (qq.y === "r") inp = `<div class="opts">${qq.o.map(o => `<label class="choice"><input type="radio" name="${qq.k}" value="${esc(o)}" ${v === o ? "checked" : ""} data-com-if="${qq.k}"><span>${esc(o)}</span></label>`).join("")}</div>`;
  else if (qq.y === "c") { const arr = Array.isArray(v) ? v : []; const extra = arr.filter(x => !qq.o.includes(x)).join(", ");
    inp = `<div class="opts">${qq.o.map(o => `<label class="choice"><input type="checkbox" name="${qq.k}" value="${esc(o)}" ${arr.includes(o) ? "checked" : ""}><span>${esc(o)}</span></label>`).join("")}${qq.otro ? `<input name="${qq.k}__otro" value="${esc(extra)}" placeholder="Otro (opcional)" maxlength="150">` : ""}</div>`; }
  else inp = `<input type="hidden" name="${qq.k}" value="${esc(v ?? "")}"><div class="scale${qq.max - qq.min > 5 ? " s10" : ""}${qq.min === 0 ? " s11" : ""}" role="group">${Array.from({ length: qq.max - qq.min + 1 }, (_, i) => qq.min + i).map(n => `<button type="button" data-act="cq-scale" data-k="${qq.k}" data-v="${n}" aria-pressed="${String(v) === String(n)}">${n}</button>`).join("")}</div><div class="anchors"><span>${esc(qq.a[0])}</span><span>${esc(qq.a[1])}</span></div>`;
  return `<div class="cq" data-k="${qq.k}" ${hide ? "hidden" : ""}>${lab}${inp}</div>`;
}
function comRead(f) {
  const d = S.sub.com || {}; const s = +f.dataset.s;
  for (const qq of COMIENZO[s].q) {
    if (qq.y === "r") d[qq.k] = (f.querySelector(`[name="${qq.k}"]:checked`) || {}).value || "";
    else if (qq.y === "c") { const a = [...f.querySelectorAll(`[name="${qq.k}"]:checked`)].map(i => i.value); const o = f[`${qq.k}__otro`] ? f[`${qq.k}__otro`].value.trim() : ""; d[qq.k] = o ? [...a, o] : a; }
    else d[qq.k] = (f[qq.k] && f[qq.k].value || "").trim();
  }
  return d;
}
function comSaveDraft(d) { try { localStorage.setItem(COM_KEY(), JSON.stringify(d)); } catch { } }
async function comNext(f) {
  const d = comRead(f); const s = +f.dataset.s;
  const falta = COMIENZO[s].q.find(qq => qq.r && !(qq.if && d[qq.if[0]] !== qq.if[1]) && (Array.isArray(d[qq.k]) ? !d[qq.k].length : !String(d[qq.k] ?? "").trim()));
  if (falta) { toast("Te falta: " + falta.t.slice(0, 60) + (falta.t.length > 60 ? "…" : "")); const el = f.querySelector(`.cq[data-k="${falta.k}"]`); if (el) { el.classList.add("err"); el.scrollIntoView({ behavior: "smooth", block: "center" }); } return; }
  for (const k of ["edad", "altura", "peso", "pasos"]) if (d[k] && num(d[k]) == null) { toast("Revisa: " + (COM_Q.find(x => x.k === k) || {}).t); return; }
  d.__paso = s + 1; comSaveDraft(d); window.scrollTo(0, 0); viewComienzo(s + 1);
}
async function comEnviar(f) {
  if (!f.ok.checked) { toast("Marca la casilla para poder enviarlo"); return; }
  const d = { ...(S.sub.com || comDraft()) }; delete d.__paso; delete d.__cargado;
  const b = f.querySelector("button.pri"); b.disabled = true; b.textContent = "Enviando…";
  try {
    await q(sb.from("onboarding").upsert({ client_id: S.me.cid, respuestas: d, consentimiento: true, revisado: false, enviado_en: new Date().toISOString() }, { onConflict: "client_id" }));
    const kg = num(d.peso); if (kg && kg >= 25 && kg <= 350) await q(sb.from("weights").upsert({ client_id: S.me.cid, fecha: today(), kg }, { onConflict: "client_id,fecha" })).catch(() => { });
    try { localStorage.removeItem(COM_KEY()); } catch { }
    S.needCom = false; toast("¡Enviado! Gracias 🙌"); location.hash = "hoy";
  } catch (e) { toast(errMsg(e)); b.disabled = false; b.textContent = "Enviar a Adrián"; }
}

/* ---- Entrenador: pestaña Cuestionario inicial ---- */
async function tabInicial(c) {
  const o = (await q(sb.from("onboarding").select("*").eq("client_id", c.id).limit(1)))[0];
  if (!o) return `<div class="card"><p class="small" style="margin:0">${c.user_id ? "Aún no ha rellenado el cuestionario inicial. Le aparece nada más entrar en la app." : "Cuando se registre en la app, lo primero que verá es el cuestionario inicial."}</p></div>`;
  const r = o.respuestas || {}; const al = comienzoAlertas(r);
  return `<div class="row" style="margin-bottom:10px;flex-wrap:wrap"><span class="small muted">Enviado ${esc(relTime(o.enviado_en))} · ${o.consentimiento ? "con consentimiento" : "sin consentimiento"}</span><span class="grow"></span><button class="btn sm" data-act="com-ficha" data-cid="${esc(c.id)}" title="Se hace sola al enviarlo; úsalo si has borrado algo">Volver a pasar a la ficha</button>${o.revisado ? `<span class="chip ok">Revisado</span>` : `<button class="btn sm pri" data-act="com-rev" data-cid="${esc(c.id)}">Marcar como revisado</button>`}</div>
  ${al.length ? `<div class="card"><h2>A tener en cuenta</h2>${al.map(([k, t]) => `<div class="alr ${k}">${k === "bad" ? "⚠️" : "•"} ${esc(t)}</div>`).join("")}</div>` : `<div class="card"><div class="alr ok">✓ Sin avisos de salud en el cuestionario.</div></div>`}
  ${COMIENZO.map(bl => `<div class="card"><h2>${esc(bl.b)}</h2><div class="qa-list">${bl.q.filter(qq => !(qq.if && r[qq.if[0]] !== qq.if[1])).map(qq => `<div class="qa-i"><div class="tiny muted">${esc(qq.t)}</div><div class="small">${esc(comAns(qq, r[qq.k]))}</div></div>`).join("")}</div></div>`).join("")}`;
}
async function comFicha(cid) {
  try { await q(sb.rpc("onboarding_a_ficha", { p_cid: cid })); toast("Ficha completada con el cuestionario"); S.coach.keep = true; viewCoachClient(cid); } catch (e) { toast(errMsg(e)); }
}

/* ---- Tests: agrupados por nombre y comparados en el tiempo ---- */
const tKey = n => String(n || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
const tMain = x => x.valor != null ? +x.valor : x.afectado && x[x.afectado] != null ? +x[x.afectado] : (x.izq != null && x.der != null ? (+x.izq + +x.der) / 2 : x.izq != null ? +x.izq : x.der != null ? +x.der : null);
const tLsi = x => tLsiX(x);
function tDelta(a, b, menos, u) {
  if (a == null || b == null) return "";
  const d = a - b, pc = b ? 100 * d / Math.abs(b) : null; const good = d === 0 ? null : (d > 0) !== !!menos;
  return `<span class="tdelta ${good == null ? "" : good ? "up" : "down"}">${d > 0 ? "▲" : d < 0 ? "▼" : "="} ${d > 0 ? "+" : ""}${fmt(d, 2)}${u ? " " + esc(u) : ""}${pc != null && d !== 0 ? ` <em>(${d > 0 ? "+" : ""}${fmt(pc, 1)} %)</em>` : ""}</span>`;
}
function testsHTML(ts, coach) {
  const g = {}; ts.filter(x => !x.referencia).forEach(x => { const k = tKey(x.nombre); (g[k] = g[k] || []).push(x); }); ts.filter(x => x.referencia && !ts.some(y => !y.referencia && y.clave === x.clave)).forEach(x => { const k = tKey(x.nombre) + "#ref"; (g[k] = g[k] || []).push(x); });
  const grupos = Object.values(g).map(xs => xs.slice().sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")) || String(a.created_at || "").localeCompare(String(b.created_at || ""))))
    .sort((a, b) => String(b[b.length - 1].fecha || "").localeCompare(String(a[a.length - 1].fecha || "")));
  if (!grupos.length) return `<div class="card"><div class="empty">${coach ? "Sin tests todavía. Añade el primero abajo; si repites un test con el mismo nombre, se compara solo." : "Aquí verás tus tests y cómo mejoran cada vez que los repitas."}</div></div>`;
  return `<div class="tgrid">${grupos.map(xs => {
    const last = xs[xs.length - 1], prev = xs[xs.length - 2], first = xs[0], u = last.unidad || "", menos = !!last.mejor_es_menos;
    const lv = tMain(last), bil = xs.some(x => x.izq != null || x.der != null);
    const best = xs.map(tMain).filter(v => v != null).reduce((m, v) => m == null ? v : menos ? Math.min(m, v) : Math.max(m, v), null);
    const pts = xs.filter(x => x.fecha && tMain(x) != null).map(x => ({ x: x.fecha, y: tMain(x) }));
    return `<div class="card tcard"><div class="thead"><div><h2>${esc(last.nombre)}</h2><span class="tiny muted">${esc(cap(last.categoria || ""))}${xs.length > 1 ? ` · ${xs.length} mediciones` : ""}${menos ? " · mejor cuanto menos" : ""}</span></div>${best != null && lv === best && xs.length > 1 ? `<span class="chip ok">Mejor marca</span>` : ""}</div>
      <div class="tkpis"><div><span>Último${last.afectado && last.valor == null ? " · pierna afectada" : ""}${last.fecha ? " · " + esc(fdate(last.fecha, { day: "numeric", month: "short" })) : ""}</span><b>${lv != null ? fmt(lv, 2) : "—"}<small>${esc(u)}</small></b>${bil ? `<em>Izq. ${fmt(last.izq, 2)} · Der. ${fmt(last.der, 2)}${tLsi(last) != null ? ` · LSI ${tLsi(last)} %` : ""}</em>` : ""}</div>
      ${prev ? `<div><span>Vs. anterior${prev.fecha ? " · " + esc(fdate(prev.fecha, { day: "numeric", month: "short" })) : ""}</span>${tDelta(lv, tMain(prev), menos, u)}<em>antes ${fmt(tMain(prev), 2)} ${esc(u)}${bil && tLsi(prev) != null ? ` · LSI ${tLsi(prev)} %` : ""}</em></div>` : `<div class="tsolo"><span>Progreso</span><em>Repite este test para compararlo</em></div>`}
      ${xs.length > 2 ? `<div><span>Desde el inicio${first.fecha ? " · " + esc(fdate(first.fecha, { day: "numeric", month: "short", year: "2-digit" })) : ""}</span>${tDelta(lv, tMain(first), menos, u)}<em>al empezar ${fmt(tMain(first), 2)} ${esc(u)}</em></div>` : ""}</div>
      ${last.clave ? `<div class="textra">${tExtraHTML(last, coach ? ts : null, coach)}</div>` : ""}${pts.length >= 2 ? lineChart(pts, { label: last.nombre, unit: u, dec: Math.max(...pts.map(p => p.y)) - Math.min(...pts.map(p => p.y)) < 2 ? 2 : 1 }) : ""}
      <details class="thist"><summary>Historial (${xs.length})</summary><table><tbody>${xs.slice().reverse().map((x, i, arr) => { const p = arr[i + 1]; return `<tr><td>${x.fecha ? esc(fdate(x.fecha)) : "—"}</td><td class="n"><b>${tMain(x) != null ? fmt(tMain(x), 2) : "—"}</b> ${esc(x.unidad || "")}${x.izq != null || x.der != null ? `<div class="tiny muted">Izq. ${fmt(x.izq, 2)} · Der. ${fmt(x.der, 2)}${tLsi(x) != null ? ` · LSI ${tLsi(x)} %` : ""}</div>` : ""}</td><td class="n">${p ? tDelta(tMain(x), tMain(p), x.mejor_es_menos, "") : ""}</td><td class="tiny muted">${esc(x.notas || "")}</td>${coach ? `<td class="n"><button class="btn ghost sm" data-act="test-del" data-id="${esc(x.id)}">Borrar</button></td>` : ""}</tr>`; }).join("")}</tbody></table></details></div>`;
  }).join("")}</div>`;
}

/* ================= PREVENCIÓN DE LESIONES Y READAPTACIÓN =================
   Basado en los temas de Prevención de lesiones y readaptación (Dr. E. Carballeira, ULL). */

/* ---- Fichas de ejercicio ---- */
const FASES_EX = { p: "Prevención", m1: "Muscular · Protección", m2: "Muscular · Carga funcional", m3: "Muscular · Fuerza", m4: "Muscular · Velocidad", t1: "Tendón · Isométrico", t2: "Tendón · HSR", t3: "Tendón · Excéntrico", t4: "Tendón · Elástico", t5: "Tendón · Específico", l0: "LCA · Preoperatorio", l1: "LCA · Fase 1", l2: "LCA · Fase 2", l3: "LCA · Fase 3", l4: "LCA · Fase 4" };
const ACTIV = { isometrica: "Isométrica", excentrica: "Excéntrica", concentrica: "Concéntrica", cea: "Ciclo estiramiento-acortamiento", mixta: "Concéntrica + excéntrica" };
const exHasFicha = n => { const e = (S.lib.ex || []).find(x => tKey(x.nombre) === tKey(n)); return !!(e && (e.claves || e.params || e.video_url)); };
function exFicha(e, full) {
  if (!e) return "";
  const row = (l, v, cls = "") => v && v !== "—" ? `<div class="exf-r ${cls}"><b>${l}</b><span>${esc(v)}</span></div>` : "";
  return `<div class="exf">${(e.fases || []).length || e.activacion ? `<div class="row" style="gap:6px;flex-wrap:wrap">${(e.fases || []).map(f => `<span class="chip">${esc(FASES_EX[f] || f)}</span>`).join("")}${e.activacion ? `<span class="chip acc">${esc(ACTIV[e.activacion] || e.activacion)}</span>` : ""}</div>` : ""}
  ${row("Dosis", e.params)}${row("Claves técnicas", e.claves)}${full ? row("Progresión", e.progresion) + row("Regresión", e.regresion) : ""}${row("Precauciones", e.contraindicaciones, "warn")}${full ? row("Fuente", e.fuente, "muted") : ""}</div>`;
}
function exInfoOpen(nombre) {
  const e = (S.lib.ex || []).find(x => tKey(x.nombre) === tKey(nombre));
  if (!e) { toast("Este ejercicio no tiene ficha"); return; }
  sheet(`<h2>${esc(e.nombre)}</h2><div style="display:flex;flex-direction:column;gap:10px">${e.grupo || e.material ? `<p class="small muted" style="margin:0">${esc([e.grupo, e.material].filter(Boolean).join(" · "))}</p>` : ""}${exFicha(e, S.me.role === "coach")}${exNota(e) ? `<p class="small" style="margin:0">${esc(exNota(e))}</p>` : ""}${e.video_url && ytId(e.video_url) ? `<button type="button" class="wxv" data-act="ex-video" data-u="${esc(e.video_url)}" data-n="${esc(e.nombre)}">${IC_PLAY}<span>Ver cómo se hace</span></button>` : ""}<button class="btn ghost" data-act="close">Cerrar</button></div>`);
}

/* ---- Catálogo de tests ---- */
const TCAT_G = [["saltos", "Saltos"], ["hops", "Hop tests"], ["equilibrio", "Equilibrio"], ["iso", "Fuerza isométrica (dinamómetro)"], ["dinamica", "Fuerza dinámica"], ["mov", "Calidad de movimiento"], ["articular", "Articular (rodilla)"], ["cuest", "Cuestionarios"]];
const LSI_STD = [90, 85], LSI_HOP = [95, 90];
const OHS_ITEMS = [["talones", "Talones se elevan", "Déficit de dorsiflexión de tobillo"], ["valgo", "Valgo dinámico de rodilla", "Déficit de control del glúteo medio"], ["tronco", "Flexión excesiva de tronco", "Déficit de movilidad de cadera o dorsal"], ["brazos", "Brazos caen hacia delante", "Movilidad escapular / torácica limitada"]];
const SLS_ITEMS = [["valgo", "Valgo de rodilla"], ["pelvis", "La pelvis cae o rota"], ["tronco", "Inclinación del tronco"], ["equilibrio", "Pierde el equilibrio"]];
const DROP_ITEMS = [["valgo", "Valgo dinámico de rodilla (↑ riesgo LCA)"], ["cadera", "Hundimiento de cadera (mal frenado excéntrico)"], ["estab", "Tarda en estabilizarse tras el impacto"], ["rigidez", "Rigidez excesiva (contacto muy corto)"], ["alineacion", "Desalineación tronco–rodilla–pie"], ["ruido", "Aterrizaje ruidoso"]];
const DINA = (k, n, proto) => ({ k, n, g: "iso", u: "N", tipo: "bil", lsi: LSI_STD, proto: proto + " 3 intentos de 3–5 s con 30–60 s de descanso; se anota el mejor. Misma posición, mismo dinamómetro y mismo brazo de palanca en cada medición." });
const TCAT = [
  { k: "cmj", n: "CMJ (salto con contramovimiento)", g: "saltos", u: "cm", tipo: "simple", proto: "Manos en la cadera, contramovimiento libre hasta la profundidad que elija y saltar al máximo. 3 intentos con 30–60 s; se anota el mejor. Plataforma de contacto o app (p. ej. My Jump). Observa también el aterrizaje." },
  { k: "cmj_ul", n: "CMJ a una pierna", g: "saltos", u: "cm", tipo: "bil", lsi: LSI_STD, proto: "Igual que el CMJ, apoyado en una sola pierna. 3 intentos por pierna. Criterio de fase de alta velocidad (lesión muscular): LSI > 90 %." },
  { k: "drop", n: "Drop jump · recepción", g: "saltos", u: "errores", tipo: "obs", items: DROP_ITEMS, menos: true, extra: [["altura", "Altura del cajón (cm)"]], proto: "Cajón de 20–30 cm. Primero bipodal y luego monopodal. Graba en vídeo de frente y de lado. «Aterriza en silencio»: el sonido del aterrizaje se relaciona con la fuerza de impacto (Wernli 2016)." },
  { k: "hop_single", n: "Single hop (distancia)", g: "hops", u: "cm", tipo: "bil", lsi: LSI_HOP, proto: "Salto horizontal a una pierna, aterrizando con la misma y manteniendo 2 s. 3 intentos válidos por pierna. Retorno al deporte: LSI > 95 % (con fuerza conservada)." },
  { k: "hop_triple", n: "Triple hop (distancia)", g: "hops", u: "cm", tipo: "bil", lsi: LSI_HOP, proto: "Tres saltos seguidos a una pierna, aterrizaje estable al final. 3 intentos válidos por pierna. Retorno al deporte: LSI > 95 %." },
  { k: "hop_side", n: "Side hop (lateral)", g: "hops", u: "saltos", tipo: "bil", lsi: LSI_HOP, proto: "Saltos laterales a una pierna sobre dos líneas separadas 30 cm durante 30 s. Se cuentan los saltos válidos. Retorno al deporte: LSI > 95 %." },
  { k: "ybal", n: "Y-Balance / SEBT", g: "equilibrio", u: "%", tipo: "ybal", lsi: LSI_STD, proto: "Apoyo monopodal y alcance máximo con el pie libre en dirección anterior, posteromedial y posterolateral. 3 intentos por dirección; se anota el mejor. Longitud de pierna: espina ilíaca anterosuperior – maléolo interno. Diferencia entre piernas > 4 cm = déficit (Gribble 2012)." },
  DINA("dina_ext90", "Extensión de rodilla isométrica 90° (sentado)", "Sentado, rodilla a 90°, dinamómetro en la tibia distal."),
  DINA("dina_ext40", "Extensión de rodilla isométrica 40°", "Rodilla a 40° de flexión. En LCA, LSI > 85 % habilita la pliometría baja y > 90 % la Fase 4."),
  DINA("dina_flex90", "Flexión de rodilla isométrica 90° (prono)", "Prono, rodilla a 90°, dinamómetro en el talón."),
  DINA("dina_abd", "Abducción de cadera isométrica", "Supino o decúbito lateral, dinamómetro por encima de la rodilla."),
  DINA("dina_add", "Aducción de cadera isométrica", "Supino, dinamómetro en la cara interna de la rodilla."),
  DINA("dina_ri", "Rotación interna de cadera isométrica", "Sentado con cadera y rodilla a 90°."),
  DINA("dina_extc", "Extensión de cadera isométrica (rodilla extendida)", "Prono, rodilla extendida, dinamómetro en el muslo distal."),
  { k: "hq", n: "Ratio isquios:cuádriceps", g: "iso", u: "ratio", tipo: "hq", proto: "Fuerza de flexores y extensores de rodilla en la misma posición, ángulo y dinamómetro. Ratio isquios:cuádriceps < 0,60 → ↑ riesgo de rotura de isquios (Croisier 2008, valores isocinéticos en Nm; con dinamómetro manual úsalo como orientación y compara siempre con su propio histórico)." },
  { k: "prensa_ul", n: "Prensa unilateral 45° (× peso corporal)", g: "dinamica", u: "× PC", tipo: "prensa", lsi: LSI_STD, proto: "Prensa a 45°, una pierna. Carga = peso del carro + discos. Se busca la carga máxima con técnica correcta (o 1RM estimado). Criterio Melbourne para pasar a Fase 3 tras LCA: ≥ 1,5 × peso corporal." },
  { k: "ohs", n: "Overhead squat", g: "mov", u: "errores", tipo: "obs", items: OHS_ITEMS, menos: true, proto: "Barra de PVC por encima de la cabeza, pies al ancho de hombros, 3–5 repeticiones. Vista frontal y lateral. Cada error orienta a una causa probable: úsalo para diseñar el programa, no para predecir lesiones (Bahr 2016)." },
  { k: "sls", n: "Sentadilla a una pierna (calidad)", g: "mov", u: "errores", tipo: "obs_bil", items: SLS_ITEMS, menos: true, proto: "5 repeticiones por pierna a la profundidad que controle. Criterio para pasar a Fase 3 tras LCA: sin valgo y con la pelvis estable." },
  { k: "edema", n: "Edema stroke test", g: "articular", u: "grado", tipo: "cat", opts: [[0, "0 · negativo"], [0.5, "Traza"], [1, "1+"], [2, "2+"], [3, "3+"]], menos: true, proto: "Barrer de abajo arriba la cara medial de la rodilla y luego la lateral hacia abajo; observar la onda medial. 0 = sin onda; traza = onda pequeña medial; 1+ = onda pequeña clara; 2+ = la onda aparece sin maniobra previa; 3+ = gran abombamiento. Objetivo en LCA: 0–1+ sin rebote a las 24 h." },
  { k: "rom_ext", n: "Déficit de extensión de rodilla", g: "articular", u: "°", tipo: "simple", menos: true, proto: "Goniómetro en supino. Anota los grados que faltan hasta 0° (0 = extensión completa). Objetivo precoz tras LCA: 0°." },
  { k: "rom_flex", n: "Flexión de rodilla (ROM)", g: "articular", u: "°", tipo: "bil", lsi: [95, 90], proto: "Goniómetro en supino, flexión activa máxima. Objetivos tras LCA: 0–90° en Fase 1 y ROM completo bilateral en Fase 2." },
  { k: "lag", n: "Lag de extensión (SLR)", g: "articular", u: "°", tipo: "simple", menos: true, proto: "Elevación de pierna recta: grados que se dobla la rodilla al subir. < 5° = sin lag (criterio de Fase 1 → 2 tras LCA)." },
  { k: "visa_p", n: "VISA-P (tendón rotuliano)", g: "cuest", u: "/100", tipo: "score", max: 100, bands: [[80, "ok", "Próximo a asintomático"], [60, "warn", "Leve-moderado: entrena con dolor"], [30, "warn", "Moderado: entrenamiento limitado"], [0, "bad", "Severo: no puede practicar"]], proto: "Cuestionario validado de 8 preguntas (0–100). Rellénalo con el cliente con la versión oficial en español y anota la puntuación total. > 80 = criterio para el retorno." },
  { k: "visa_a", n: "VISA-A (tendón de Aquiles)", g: "cuest", u: "/100", tipo: "score", max: 100, bands: [[80, "ok", "Próximo a asintomático"], [60, "warn", "Leve-moderado"], [30, "warn", "Moderado"], [0, "bad", "Severo"]], proto: "Equivalente al VISA-P para el tendón de Aquiles (0–100). Versión oficial en español; anota la puntuación total." },
  { k: "acl_rsi", n: "ACL-RSI (preparación psicológica)", g: "cuest", u: "%", tipo: "score", max: 100, bands: [[90, "ok", "Confianza para volver"], [65, "warn", "Confianza intermedia"], [0, "bad", "Baja confianza / miedo a recaer"]], proto: "12 preguntas sobre emociones, confianza y valoración del riesgo tras LCA (0–100 %). Usa la versión oficial en español. Criterio de alta del tema: > 90 %." },
  { k: "tsk", n: "Tampa (TSK-11, kinesiofobia)", g: "cuest", u: "pts", tipo: "score", max: 44, menos: true, bands: [[0, "ok", "Kinesiofobia baja"], [19, "warn", "Kinesiofobia moderada"], [28, "bad", "Kinesiofobia alta"]], proto: "11 preguntas (11–44 puntos). Más puntos = más miedo al movimiento. Criterio de alta del tema: ≤ 18." },
];
/* ---- Tests de carga, velocidad y resistencia (Evaluación y control del entrenamiento, Dr. E. Carballeira, ULL) ---- */
const r2d = (v, d = 1) => v == null || !isFinite(v) ? null : Math.round(v * 10 ** d) / 10 ** d;
function linreg(xs, ys) {
  const n = xs.length; if (n < 2) return null; const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
  if (!sxx) return null; const b = sxy / sxx, a = my - b * mx; return { a, b, r2: syy ? (sxy * sxy) / (sxx * syy) : 1, n };
}
const T_TABLA = (cab, filas) => `<div class="tbl"><table class="ttab"><thead><tr>${cab.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>${filas.map(f => `<tr>${f.map((c, i) => `<td${i ? ' class="n"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const kgR = v => v == null ? "—" : fmt(Math.round(v / 1.25) * 1.25, 2) + " kg"; // redondeo a 1,25 kg (discos)
// Fórmulas de estimación del 1RM (tabla del tema: rango válido de repeticiones)
const RM_F = [
  ["Mayhew", (kg, r) => 100 * kg / (52.2 + 41.9 * Math.exp(-0.055 * r)), 10],
  ["Brzycki", (kg, r) => kg * 100 / (102.78 - 2.78 * r), 10],
  ["Epley", (kg, r) => (1 + 0.033 * r) * kg, 15],
  ["Lander", (kg, r) => 100 * kg / (101.3 - 2.67123 * r), 15],
  ["Lombardi", (kg, r) => kg * r ** 0.1, 20],
  ["O'Conner", (kg, r) => kg * (1 + 0.025 * r), 10],
];
// Velocidad media propulsiva en el 1RM (VMT) publicada por ejercicio. Mejor la individual si se conoce.
const VMT = [["Press de banca", 0.17, "González-Badillo y Sánchez-Medina 2010"], ["Sentadilla completa", 0.32, "Sánchez-Medina et al. 2017"], ["Media sentadilla / sentadilla paralela", 0.30, "orientativo"], ["Peso muerto", 0.15, "orientativo (Morán-Navarro et al. 2021)"], ["Remo tumbado con barra", 0.52, "Sánchez-Medina et al. 2014"], ["Dominada", 0.23, "Sánchez-Moreno et al. 2017"], ["Press militar", 0.19, "orientativo"], ["Hip thrust", 0.25, "orientativo"], ["Prensa de piernas", 0.25, "orientativo"]];
const ZONAS_RM = [["Potencia", 12, "6 (de 12 posibles)", "4–6", "3–5 min"], ["Fuerza", 4, "2–3 (de 4–6)", "4–5", "2–4 min"], ["Hipertrofia", 9, "7–8 (de 8–10)", "3–5", "60–120 s"], ["Resistencia muscular", 18, "> 15 (RIR 1–3)", "2–4", "< 60 s"]];
const pctBanca = v => 8.4326 * v * v - 73.501 * v + 112.33; // González-Badillo y Sánchez-Medina 2010 (VMP)
const pctSentadilla = v => -5.961 * v * v - 50.71 * v + 117; // Sánchez-Medina et al. 2017 (sentadilla completa, VMP)
const kmh = ms => ms * 3.6;
const ritmo = kmhv => { if (!kmhv) return "—"; const s = 3600 / kmhv; return `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")} min/km`; };

const TCALC = [
  /* ---------- Fuerza máxima y cargas ---------- */
  { k: "rm1", n: "1RM directo", g: "cargas", u: "kg", tipo: "calc", ej: "lib",
    campos: [["kg", "Carga máxima levantada (kg)", "100"], ["pc", "Peso corporal (kg) · opcional", "75"]],
    que: "La carga más alta que puede levantar una sola vez con buena técnica. Es la referencia clásica para pautar por %1RM.",
    proto: ["Estima su 1RM con las cargas de sus entrenos (si no tiene experiencia, haz un test exploratorio o usa la curva 4-8-12 RM).", "Calentamiento general y movilidad. Después 8–10 reps al 40–50 %, 1 min de pausa, y 3–5 reps al 70–80 %.", "3 min de pausa y 1 rep al 90 %.", "Sube de 1 a 2,5 kg por intento, 1 repetición cada vez, con 3–4 min de pausa.", "El 1RM es la última carga levantada con buena técnica. Planifícalo para llegar en 3–5 intentos (sin contar el calentamiento)."],
    calc: d => { if (d.kg == null) return { err: "la carga" }; const out = []; let rel = null;
      if (d.pc) { rel = d.kg / d.pc; out.push({ n: "", txt: `Fuerza relativa: ${fmt(rel, 2)} × su peso corporal` }); }
      out.push({ n: "", txt: "El 1RM cambia de un día a otro (hasta ±18 %) y el mismo % da distinto número de repeticiones según el ejercicio y la persona: úsalo como referencia, no como dogma." });
      return { valor: d.kg, out, tabla: T_TABLA(["% 1RM", "Carga"], [95, 90, 85, 80, 75, 70, 65, 60, 50].map(p => [p + " %", kgR(d.kg * p / 100)])) }; } },
  { k: "xrm", n: "Estimación del 1RM por repeticiones (X RM)", g: "cargas", u: "kg", tipo: "calc", ej: "lib",
    campos: [["kg", "Carga (kg)", "80"], ["reps", "Repeticiones hasta el fallo técnico", "6"]],
    que: "Estima el 1RM sin levantar la carga máxima: hace todas las repeticiones posibles con una carga y se aplica una fórmula. Más fiable cuantas menos repeticiones (idealmente menos de 10).",
    proto: ["Calentamiento progresivo (8–10 reps al 40–50 % y 3–5 reps al 70 % de lo que estimes).", "Elige una carga con la que crea que puede hacer entre 3 y 10 repeticiones.", "Repeticiones continuas, técnica estricta, hasta que no pueda hacer otra bien (fallo técnico).", "Anota carga y repeticiones. Repite el test en el mismo ejercicio, material y condiciones para comparar."],
    calc: d => { if (d.kg == null || !d.reps) return { err: "la carga y las repeticiones" }; const r = d.reps;
      if (r === 1) return { valor: d.kg, out: [{ n: "ok", txt: "Con 1 repetición la carga es su 1RM." }] };
      const ests = RM_F.filter(f => r <= f[2]).map(([n, fn]) => [n, fn(d.kg, r)]); const main = (ests.find(e => e[0] === "Mayhew") || ests[0] || [0, null])[1];
      const lo = Math.min(...ests.map(e => e[1])), hi = Math.max(...ests.map(e => e[1])); const out = [];
      out.push({ n: r <= 6 ? "ok" : r <= 10 ? "" : "warn", txt: r <= 6 ? "Pocas repeticiones: estimación precisa." : r <= 10 ? "Estimación aceptable (error típico de 4–12 kg según fórmula)." : "Más de 10 repeticiones: la estimación pierde mucha precisión. Repite con una carga más alta." });
      out.push({ n: "", txt: `Rango entre fórmulas: ${fmt(lo, 1)}–${fmt(hi, 1)} kg. Se toma Mayhew (la de menor error en press de banca y sentadilla según el tema).` });
      if (/muerto/i.test(d.ej || "")) out.push({ n: "warn", txt: "En peso muerto todas las fórmulas fallan en torno a un 10 %: tómalo como orientación." });
      return { valor: r2d(main, 1), out, tabla: T_TABLA(["Fórmula", "1RM estimado"], ests.map(([n, v]) => [n, fmt(v, 1) + " kg"])) }; } },
  { k: "zrm", n: "Curva carga–repeticiones (4-8-12 RM)", g: "cargas", u: "kg", tipo: "calc", ej: "lib",
    filas: { n: "pts", cols: [["reps", "RM (reps)"], ["kg", "Carga (kg)"]], ini: [[4, null], [8, null], [12, null]], min: 2, add: "+ Añadir otra RM" },
    que: "Con 3 cargas máximas para distinto número de repeticiones (p. ej. 4, 8 y 12 RM) se traza su recta carga–repeticiones. De ahí sale su 1RM estimado y la carga exacta para cualquier zona de entrenamiento.",
    proto: ["Mismo día o días cercanos, con calentamiento completo.", "Busca la carga con la que hace exactamente 4 repeticiones (4RM). Pausa de 3–5 min.", "Busca su 8RM y después su 12RM, con 3–5 min de pausa.", "Si una carga no sale exacta, anota las repeticiones reales: la recta se ajusta igual.", "La app calcula la recta (mínimos cuadrados: carga = a + b × reps), su 1RM y la carga para cada zona."],
    calc: d => { const p = (d.pts || []).filter(x => x.reps && x.kg != null); if (p.length < 2) return { err: "al menos 2 cargas con sus repeticiones" };
      const L = linreg(p.map(x => x.reps), p.map(x => x.kg)); if (!L || L.b >= 0) return { err: "cargas coherentes (más repeticiones con menos carga)" };
      const kgAt = x => L.a + L.b * x; const rm = kgAt(1); const out = [];
      out.push({ n: "", txt: `Recta: carga = ${fmt(L.a, 2)} ${L.b < 0 ? "−" : "+"} ${fmt(Math.abs(L.b), 2)} × repeticiones (cada repetición de más = ${fmt(Math.abs(L.b), 2)} kg menos)` });
      out.push({ n: L.r2 >= 0.95 ? "ok" : "warn", txt: `Ajuste R² = ${fmt(L.r2, 3)}${L.r2 < 0.95 ? " · los puntos no siguen bien una recta: revisa alguna carga" : ""}` });
      if (p.length < 3) out.push({ n: "warn", txt: "Con solo 2 cargas no hay forma de comprobar el ajuste: añade una tercera." });
      return { valor: r2d(rm, 1), out, tabla: T_TABLA(["Repeticiones", "Carga"], [1, 2, 3, 4, 5, 6, 8, 10, 12, 15].map(x => [x + " RM", kgR(kgAt(x))])) + `<h4 class="tsub">Cargas por objetivo</h4>` + T_TABLA(["Objetivo", "Carga", "Reps/serie", "Series", "Pausa"], ZONAS_RM.map(([o, z, rp, s, pa]) => [o, `${kgR(kgAt(z))} <span class="tiny muted">(${z}RM)</span>`, rp, s, pa])) }; } },
  { k: "lv", n: "Perfil carga–velocidad", g: "cargas", u: "kg", tipo: "calc", ej: "vmt",
    filas: { n: "pts", cols: [["kg", "Carga (kg)"], ["v", "VMP (m/s)"]], ini: [[], [], [], [], []], min: 3, add: "+ Añadir carga" },
    campos: [["vmt", "Velocidad en el 1RM (m/s)", "0,17"]],
    que: "Mide a qué velocidad mueve varias cargas (con encoder o app). La relación es casi una recta: con ella se estima su 1RM sin llegar al máximo, la carga de máxima potencia y la velocidad de cada % de carga. Cada persona tiene su perfil en cada ejercicio.",
    proto: ["Mide siempre la velocidad media propulsiva (VMP) con el mismo dispositivo, a máxima intención de velocidad y con técnica estricta.", "Empieza con la carga mínima (barra, 10–20 kg) y sube un 10–15 % de su 1RM estimado en cada escalón.", "Mínimo 5 cargas (mejor 6–8), con 2 en cada tercio del perfil (bajas, medias y altas).", "Repeticiones: 3 con cargas bajas, 2 con medias y 1 con altas. Pausas: 1 min, 2–3 min y 3–5 min.", "Si dos repeticiones de la misma carga difieren más de 0,03 m/s, repítela. Anota la mejor.", "Termina cuando la velocidad esté a menos de 0,03 m/s de su velocidad en el 1RM o cuando la técnica se rompa.", "Para comparar entre días, repite las mismas cargas."],
    calc: d => { const p = (d.pts || []).filter(x => x.kg != null && x.v); if (p.length < 3) return { err: "al menos 3 cargas con su velocidad" };
      const L = linreg(p.map(x => x.kg), p.map(x => x.v)); if (!L || L.b >= 0) return { err: "velocidades coherentes (más carga, menos velocidad)" };
      const vmt = d.vmt || 0.17, rm = (vmt - L.a) / L.b, L0 = -L.a / L.b, V0 = L.a, aline = L0 * V0 / 2;
      const Lopt = -L.a / (2 * L.b), Pmax = 9.81 * Lopt * (L.a + L.b * Lopt); const vmin = Math.min(...p.map(x => x.v)); const out = [];
      out.push({ n: L.r2 >= 0.95 ? "ok" : L.r2 >= 0.9 ? "warn" : "bad", txt: `Ajuste R² = ${fmt(L.r2, 3)}${L.r2 < 0.95 ? " · alguna carga se sale de la recta: repítela" : " · perfil fiable"}` });
      if (p.length < 5) out.push({ n: "warn", txt: `Solo ${p.length} cargas: el protocolo pide al menos 5.` });
      if (vmin - vmt > 0.3) out.push({ n: "warn", txt: `La carga más pesada se movió a ${fmt(vmin, 2)} m/s, lejos de ${fmt(vmt, 2)} m/s: el 1RM se extrapola mucho. Añade alguna carga más alta.` });
      out.push({ n: "", txt: `Cada 10 kg más, la velocidad baja ${fmt(Math.abs(L.b) * 10, 3)} m/s. L0 (carga a velocidad 0) = ${fmt(L0, 1)} kg · V0 = ${fmt(V0, 2)} m/s · área bajo la recta (Aline) = ${fmt(aline, 1)}.` });
      out.push({ n: "", txt: `Máxima potencia ≈ ${fmt(Pmax, 0)} W con ${kgR(Lopt)} (a ${fmt(L.a / 2, 2)} m/s).` });
      const pts = [100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50, 40].map(pc => { const kg = rm * pc / 100; return [pc + " %", kgR(kg), fmt(L.a + L.b * kg, 2) + " m/s"]; });
      return { valor: r2d(rm, 1), out, tabla: T_TABLA(["% 1RM", "Carga", "Velocidad esperada"], pts) + `<p class="tiny muted" style="margin:6px 0 0">Velocidad en el 1RM usada: ${fmt(vmt, 2)} m/s. Si conoces la suya real, ponla: el 1RM estimado será más preciso.</p>` }; } },
  { k: "vref", n: "Velocidad con carga de referencia", g: "cargas", u: "m/s", tipo: "calc", ej: "vmt",
    campos: [["kg", "Carga (kg)", "60"], ["v", "Mejor VMP (m/s)", "0,85"]],
    que: "Una sola carga fija, siempre la misma, movida a máxima velocidad. Si un día la mueve más rápido, ha ganado fuerza (o está más fresco); si la mueve más lento, ha perdido fuerza o está fatigado. Es el control más rápido y no exige esfuerzos máximos.",
    proto: ["Elige una carga media (en torno al 60–70 % de su 1RM) y úsala siempre en este test.", "Mismo calentamiento, mismo ejercicio, misma técnica y mismo dispositivo cada vez.", "2–3 repeticiones a máxima intención de velocidad, con 2–3 min de pausa. Anota la mejor.", "El error de medida es de un 2,5–5 %: cambios menores pueden ser ruido."],
    calc: d => { if (d.kg == null || !d.v) return { err: "la carga y la velocidad" }; const out = []; const ej = (d.ej || "").toLowerCase(); let pc = null;
      if (/banca/.test(ej)) pc = pctBanca(d.v); else if (/sentadilla completa/.test(ej)) pc = pctSentadilla(d.v);
      if (pc != null && pc > 20 && pc <= 100) out.push({ n: "", txt: `Equivale a un ${fmt(pc, 0)} % de su 1RM → 1RM estimado ≈ ${kgR(d.kg / (pc / 100))} (ecuación general del ejercicio; su perfil individual es más preciso).` });
      out.push({ n: "", txt: "Compara siempre con la misma carga: el historial de abajo te dice si la velocidad sube (más fuerza) o baja (fatiga o pérdida de fuerza)." });
      return { valor: d.v, unidad: "m/s", out }; },
    cmp: (x, prev) => { const a = x.datos || {}, b = prev.datos || {}; if (a.kg !== b.kg || !b.v) return null; const pc = 100 * (a.v - b.v) / b.v; return { n: pc >= 5 ? "ok" : pc <= -5 ? "bad" : "", txt: `Con ${fmt(a.kg, 1)} kg: ${pc >= 0 ? "+" : ""}${fmt(pc, 1)} % de velocidad respecto al ${fdate(prev.fecha)}${Math.abs(pc) < 5 ? " (dentro del error de medida)" : pc > 0 ? " · mejora real" : " · pérdida real: revisa fatiga y descanso"}` }; } },
  { k: "exc", n: "Carga excéntrica máxima (frenada en 4 s)", g: "cargas", u: "kg", tipo: "calc", ej: "lib",
    campos: [["kg", "Carga máxima frenada (kg)", "140"], ["rmc", "Su 1RM concéntrico (kg) · opcional", "110"]],
    que: "La carga más alta que es capaz de frenar de forma controlada durante 4–5 s en un recorrido fijo. La fuerza excéntrica es mayor que la concéntrica y es clave en prevención de lesiones y cambios de dirección.",
    proto: ["Recorrido definido (p. ej. de 10° a 90° de rodilla en prensa) y ritmo de frenado constante (metrónomo o marcas).", "1.ª carga al 50 % de su 1RM concéntrico (1 min de pausa); 2.ª al 100 % (3 min).", "Sube un 5 % por intento con 3–4 min de pausa hasta que no mantenga el ritmo de frenado (p. ej. 80° en 4 s).", "Si falla, 5 min de pausa y un nuevo intento. Máximo 6 intentos. La carga excéntrica máxima es la última frenada con éxito."],
    calc: d => { if (d.kg == null) return { err: "la carga frenada" }; const out = [];
      if (d.rmc) { const r = d.kg / d.rmc; out.push({ n: r >= 1.2 ? "ok" : "warn", txt: `Ratio excéntrico/concéntrico: ${fmt(r, 2)}${r < 1.2 ? " · déficit excéntrico relativo: buen objetivo de entrenamiento" : ""}` }); }
      return { valor: d.kg, out }; } },
  { k: "frm", n: "Fuerza-resistencia (repeticiones al fallo)", g: "cargas", u: "reps", tipo: "calc", ej: "lib",
    campos: [["kg", "Carga (kg)", "60"], ["pct", "% de su 1RM · opcional", "70"], ["reps", "Repeticiones hasta el fallo técnico", "15"]],
    que: "Cuántas repeticiones aguanta con una carga fija. Si la carga es la misma, más repeticiones = más fuerza-resistencia (y, en general, más fuerza).",
    proto: ["Elige una carga fija (un % de su 1RM o una absoluta, p. ej. su peso corporal) y úsala siempre igual.", "Ritmo constante, recorrido completo, sin pausas largas entre repeticiones.", "Hasta el fallo técnico. Anota las repeticiones.", "El número de repeticiones a un mismo % varía mucho entre ejercicios y personas: compáralo solo consigo mismo."],
    calc: d => { if (d.kg == null || !d.reps) return { err: "la carga y las repeticiones" }; return { valor: d.reps, unidad: "reps", out: [{ n: "", txt: `${fmt(d.reps, 0)} repeticiones con ${fmt(d.kg, 1)} kg${d.pct ? ` (${fmt(d.pct, 0)} % 1RM)` : ""}` }] }; },
    cmp: (x, prev) => { const a = x.datos || {}, b = prev.datos || {}; if (a.kg !== b.kg || !b.reps) return null; const df = a.reps - b.reps; return { n: df > 0 ? "ok" : df < 0 ? "warn" : "", txt: `Con la misma carga: ${df >= 0 ? "+" : ""}${df} repeticiones respecto al ${fdate(prev.fecha)}` }; } },

  /* ---------- Saltos ---------- */
  { k: "cmj", n: "CMJ (salto con contramovimiento)", g: "saltos", u: "cm", tipo: "calc",
    campos: [["h", "Altura (cm)", "38"], ["pc", "Peso corporal (kg) · opcional", "75"]],
    que: "Salto vertical con contramovimiento: la medida más usada de potencia de piernas y de fatiga neuromuscular (si baja varios días seguidos, está cansado).",
    proto: ["Manos en la cadera durante todo el salto.", "Baja libremente hasta la profundidad que elija y salta al máximo sin pausa.", "Cae con las piernas extendidas y amortigua después (si encoge las piernas en el aire, el intento no vale).", "3 intentos con 30–60 s de pausa; se anota el mejor. Plataforma de contactos o app (p. ej. My Jump). Observa también el aterrizaje."],
    calc: d => { if (d.h == null) return { err: "la altura" }; const out = [];
      if (d.pc) { const p = 60.7 * d.h + 45.3 * d.pc - 2055; out.push({ n: "", txt: `Potencia pico estimada ≈ ${fmt(p, 0)} W (${fmt(p / d.pc, 1)} W/kg, ecuación de Sayers)` }); }
      out.push({ n: "", txt: "Para controlar la fatiga, una bajada de más del 5–10 % sobre su media habitual es una señal de alerta." });
      return { valor: d.h, out }; } },
  { k: "sj", n: "SJ (salto sin contramovimiento)", g: "saltos", u: "cm", tipo: "calc",
    campos: [["h", "Altura (cm)", "32"], ["cmj", "CMJ del mismo día (cm) · opcional", "36"]],
    que: "Salto desde parado con las rodillas a 90°, sin bajar antes. Mide la fuerza explosiva concéntrica pura. Comparado con el CMJ indica cuánto aprovecha el ciclo estiramiento-acortamiento.",
    proto: ["Manos en la cadera. Baja hasta 90° de rodilla y mantén 2–3 s inmóvil.", "Salta al máximo sin hacer ningún rebote previo (si baja antes de subir, el intento no vale).", "3 intentos con 30–60 s de pausa; se anota el mejor."],
    calc: d => { if (d.h == null) return { err: "la altura" }; const out = [];
      if (d.cmj) { const ie = 100 * (d.cmj - d.h) / d.h; out.push({ n: ie >= 10 ? "ok" : "", txt: `Índice de elasticidad (CMJ − SJ)/SJ = ${fmt(ie, 1)} %${ie < 5 ? " · aprovecha poco el rebote: trabaja pliometría" : ""}` }); }
      return { valor: d.h, out }; } },
  { k: "rsi", n: "Drop jump · índice de fuerza reactiva (RSI)", g: "saltos", u: "m/s", tipo: "calc",
    campos: [["caj", "Altura del cajón (cm)", "30"], ["h", "Altura del salto (cm)", "30"], ["tc", "Tiempo de contacto (ms)", "200"]],
    que: "Cae de un cajón y rebota lo más alto y rápido posible. El RSI (altura ÷ tiempo de contacto) mide la fuerza reflejo-elástico-explosiva: cuánto salta en el menor tiempo.",
    proto: ["Manos en la cadera. Déjate caer del cajón (no saltes desde él).", "Al tocar el suelo, rebota lo más alto y rápido posible, con contacto corto (< 250 ms).", "Plataforma de contactos o app de vídeo. 3 intentos con 1 min de pausa; se anota el mejor RSI.", "Repite siempre con la misma altura de cajón."],
    calc: d => { if (d.h == null || !d.tc) return { err: "la altura y el tiempo de contacto" }; const rsi = (d.h / 100) / (d.tc / 1000); const out = [];
      out.push({ n: rsi >= 2 ? "ok" : rsi >= 1.5 ? "ok" : rsi >= 1 ? "warn" : "bad", txt: `RSI ${fmt(rsi, 2)} · ${rsi >= 2 ? "muy bueno" : rsi >= 1.5 ? "bueno" : rsi >= 1 ? "moderado" : "bajo"} (orientativo; compáralo sobre todo con él mismo)` });
      if (d.tc > 250) out.push({ n: "warn", txt: `Contacto de ${fmt(d.tc, 0)} ms (> 250 ms): no es un rebote rápido. Pide menos tiempo en el suelo.` });
      return { valor: r2d(rsi, 2), out }; } },

  /* ---------- Velocidad ---------- */
  { k: "sprint", n: "Sprint lineal 10-20-30 m", g: "velocidad", u: "s", tipo: "calc", menos: true,
    campos: [["t10", "0–10 m (s)", "1,85"], ["t20", "0–20 m (s)", "3,10"], ["t30", "0–30 m (s)", "4,25"]],
    que: "Tiempo en 10, 20 y 30 m lanzados desde parado. Los 10 m reflejan la aceleración; el tramo 20–30 m, la velocidad máxima.",
    proto: ["Calentamiento con carrera suave, movilidad y 3–4 aceleraciones progresivas.", "Salida de pie, 50 cm por detrás de la primera célula (o fotocélulas/GPS de ≥ 10 Hz).", "2–3 intentos con 2–3 min de pausa completa; se anota el mejor (el de menor tiempo a 30 m).", "Misma superficie y calzado en cada test."],
    calc: d => { if (!d.t10 && !d.t30) return { err: "algún tiempo" }; const out = [];
      if (d.t10) out.push({ n: "", txt: `Aceleración 0–10 m: ${fmt(kmh(10 / d.t10), 1)} km/h de media` });
      if (d.t20 && d.t30 && d.t30 > d.t20) { const vm = 10 / (d.t30 - d.t20); out.push({ n: "", txt: `Velocidad máxima (tramo 20–30 m): ${fmt(vm, 2)} m/s = ${fmt(kmh(vm), 1)} km/h` }); }
      return { valor: d.t30 || d.t20 || d.t10, out }; } },
  { k: "rsa", n: "RSA · sprints repetidos (6 × 30 m)", g: "velocidad", u: "%", tipo: "calc", menos: true,
    filas: { n: "pts", cols: [["t", "Tiempo (s)"]], ini: [[], [], [], [], [], []], min: 3, add: "+ Añadir sprint" },
    campos: [["pausa", "Pausa entre sprints (s)", "20"]],
    que: "Capacidad de repetir sprints casi sin recuperar. El índice de fatiga dice cuánto se pierde: por debajo del 5 % repite muy bien; por encima del 8 % le cuesta mantener la potencia.",
    proto: ["6 sprints de 30 m con 20 s de pausa pasiva (o el formato de su deporte: 12 × 20 m, 10 × 15 m…).", "Fotocélulas o GPS de ≥ 10 Hz. Cada sprint a tope desde el primero.", "Anota todos los tiempos. Se interpreta en el tiempo: en pretemporada señala un déficit; tras una semana dura, fatiga acumulada."],
    calc: d => { const t = (d.pts || []).map(x => x.t).filter(Boolean); if (t.length < 3) return { err: "al menos 3 tiempos" };
      const best = Math.min(...t), tot = t.reduce((a, b) => a + b, 0), dec = 100 * (tot / (best * t.length) - 1); const out = [];
      out.push({ n: dec < 5 ? "ok" : dec <= 8 ? "warn" : "bad", txt: `Índice de fatiga ${fmt(dec, 1)} % · ${dec < 5 ? "excelente capacidad de repetir" : dec <= 8 ? "zona normal" : "le cuesta mantener la potencia (posible déficit oxidativo)"}` });
      out.push({ n: "", txt: `Mejor ${fmt(best, 2)} s · media ${fmt(tot / t.length, 2)} s · total ${fmt(tot, 2)} s` });
      return { valor: r2d(dec, 1), out }; } },
  { k: "cod505", n: "Cambio de dirección (505) y déficit COD", g: "velocidad", u: "s", tipo: "calc", menos: true,
    campos: [["izq", "505 girando con la izquierda (s)", "2,45"], ["der", "505 girando con la derecha (s)", "2,40"], ["t10", "Sprint 0–10 m (s) · opcional", "1,85"]],
    que: "Carrera de 15 m, giro de 180° y 5 m de vuelta (se cronometran los 5 m de ida y vuelta). El déficit COD resta el sprint lineal de 10 m: aísla la habilidad de frenar y girar de lo rápido que corre.",
    proto: ["10 m de carrera lanzada hasta la célula, 5 m más hasta la línea, giro de 180° y vuelta a la célula.", "3 intentos por lado con 2–3 min de pausa; se anota el mejor de cada lado.", "Mide el sprint de 10 m el mismo día para calcular el déficit."],
    calc: d => { if (!d.izq && !d.der) return { err: "algún tiempo" }; const out = [];
      if (d.izq && d.der) { const a = Math.round(100 * Math.min(d.izq, d.der) / Math.max(d.izq, d.der)); out.push({ n: semaf(a, LSI_HOP), txt: `Simetría entre lados ${a} %${a < 95 ? ` · gira peor hacia la ${d.izq > d.der ? "izquierda" : "derecha"}` : ""}` }); }
      if (d.t10) ["izq", "der"].forEach(l => { if (d[l]) out.push({ n: "", txt: `Déficit COD ${l === "izq" ? "izquierda" : "derecha"}: ${fmt(d[l] - d.t10, 2)} s (cuanto menor, mejor gira respecto a lo rápido que corre)` }); });
      return { valor: Math.min(...[d.izq, d.der].filter(Boolean)), izq: d.izq, der: d.der, out }; } },

  /* ---------- Resistencia ---------- */
  { k: "ift3015", n: "30-15 IFT (VIFT)", g: "resistencia", u: "km/h", tipo: "calc",
    campos: [["vift", "Velocidad del último estadio completado (km/h)", "19,5"], ["fc", "FC máxima (lpm) · opcional", "195"], ["hrr", "FC a los 60 s de acabar (lpm) · opcional", "160"]],
    que: "Test intermitente de 30 s corriendo y 15 s andando, con cambios de dirección cada 20 m. Su velocidad final (VIFT) integra la capacidad aeróbica, la recuperación entre esfuerzos y los cambios de dirección. Es la mejor referencia para pautar el HIIT en deportes intermitentes y de combate.",
    proto: ["Pasillo de 40 m con líneas a 0, 20 y 40 m y una zona de 3 m detrás de cada extremo.", "Estadios de 30 s ida-vuelta siguiendo el audio oficial, con 15 s andando. Empieza a 8 km/h y sube 0,5 km/h por estadio.", "Termina cuando no llega a la zona de 3 m a tiempo en 3 ocasiones seguidas o se para.", "Anota la velocidad del último estadio completado (VIFT). Error típico < 2,5 %."],
    calc: d => { if (!d.vift) return { err: "la VIFT" }; const out = [];
      if (d.fc && d.hrr) out.push({ n: d.fc - d.hrr >= 30 ? "ok" : "warn", txt: `Recupera ${fmt(d.fc - d.hrr, 0)} lpm en 60 s${d.fc - d.hrr < 30 ? " · recuperación lenta" : ""}` });
      out.push({ n: "", txt: "Una mejora de 0,5–1 km/h tras 6–8 semanas de HIIT es un cambio real. Referencia en deportes colectivos jóvenes: 18–22 km/h (hombres), 16–20 km/h (mujeres)." });
      const it = [["30″-30″ (hasta 4 min)", 85, 90], ["15″-15″ (hasta 8 min)", 90, 95], ["10″-20″", 95, 100], ["Sprints repetidos", 105, 115]];
      return { valor: d.vift, out, tabla: `<h4 class="tsub">HIIT por %VIFT</h4>` + T_TABLA(["Formato", "% VIFT", "Velocidad", "Distancia en 15 s"], it.map(([f, a, b]) => [f, `${a}–${b} %`, `${fmt(d.vift * a / 100, 1)}–${fmt(d.vift * b / 100, 1)} km/h`, `${fmt(d.vift * a / 100 / 3.6 * 15, 0)}–${fmt(d.vift * b / 100 / 3.6 * 15, 0)} m`])) }; } },
  { k: "yoyo1", n: "Yo-Yo Intermitente de Recuperación nivel 1", g: "resistencia", u: "m", tipo: "calc",
    campos: [["m", "Distancia total (m)", "1600"]],
    que: "Carreras de 2 × 20 m a velocidad creciente con 10 s de recuperación activa. Mide la capacidad de repetir esfuerzos intensos, típica de deportes de equipo.",
    proto: ["Pasillo de 20 m + zona de recuperación de 5 m. Audio oficial del nivel 1.", "Ida y vuelta al ritmo del pitido; 10 s trotando en la zona de recuperación.", "Primer fallo: aviso. Segundo fallo: fin. Anota la distancia total recorrida."],
    calc: d => { if (!d.m) return { err: "la distancia" }; const vo = d.m * 0.0084 + 36.4; return { valor: d.m, out: [{ n: "", txt: `VO₂máx estimado ≈ ${fmt(vo, 1)} ml/kg/min (Bangsbo et al. 2008)` }] }; } },
  { k: "cooper", n: "Test de Cooper (12 min)", g: "resistencia", u: "m", tipo: "calc",
    campos: [["m", "Distancia en 12 min (m)", "2800"]],
    que: "Correr la máxima distancia posible en 12 minutos. Estima el VO₂máx y la velocidad aeróbica de forma sencilla. Depende mucho de saber dosificar el ritmo.",
    proto: ["Pista o recorrido llano medido. Calentamiento de 10 min.", "12 min a la máxima distancia posible, con ritmo lo más constante que pueda.", "Anota la distancia al pitido final (redondea a 10 m)."],
    calc: d => { if (!d.m) return { err: "la distancia" }; const vo = (d.m - 504.9) / 44.73, v = d.m / 200; return { valor: d.m, out: [{ n: "", txt: `VO₂máx estimado ≈ ${fmt(vo, 1)} ml/kg/min` }, { n: "", txt: `Velocidad media ${fmt(v, 1)} km/h (${ritmo(v)}), una buena aproximación a su velocidad aeróbica máxima` }] }; } },
  { k: "navette", n: "Course Navette (20 m)", g: "resistencia", u: "palier", tipo: "calc",
    campos: [["p", "Último palier completado", "9,5"]],
    que: "Ida y vuelta de 20 m al ritmo de un pitido que se acelera cada minuto. Estima el VO₂máx y la velocidad aeróbica máxima.",
    proto: ["Pasillo de 20 m y audio oficial (empieza a 8,5 km/h y sube 0,5 km/h por minuto).", "Pisa la línea con cada pitido. El test acaba cuando no llega a la línea dos veces seguidas.", "Anota el último palier (medio palier si completó la mitad)."],
    calc: d => { if (!d.p) return { err: "el palier" }; const v = 8 + 0.5 * d.p, vo = 6 * v - 24.4; return { valor: d.p, out: [{ n: "", txt: `Velocidad final ${fmt(v, 1)} km/h · VO₂máx estimado ≈ ${fmt(vo, 1)} ml/kg/min (Léger et al. 1988, adultos)` }] }; } },
  { k: "vcrit", n: "Velocidad crítica (2 pruebas contrarreloj)", g: "resistencia", u: "km/h", tipo: "calc",
    campos: [["d1", "Prueba corta: distancia (m)", "1200"], ["t1", "Prueba corta: tiempo (s)", "270"], ["d2", "Prueba larga: distancia (m)", "3600"], ["t2", "Prueba larga: tiempo (s)", "960"]],
    que: "La velocidad más alta que puede sostener sin entrar en fatiga progresiva (frontera entre el dominio pesado y el severo). D′ es la distancia «extra» que puede correr por encima de ella antes de agotarse.",
    proto: ["Dos contrarrelojes máximas de entre 2 y 15 min (p. ej. 1200 m y 3600 m), en días distintos o con 30–60 min de descanso.", "Ritmo lo más regular posible, a tope.", "Anota distancia y tiempo de cada una. Modelo lineal: distancia = VC × tiempo + D′."],
    calc: d => { if (!d.d1 || !d.t1 || !d.d2 || !d.t2 || d.t2 === d.t1) return { err: "las dos pruebas" }; const cs = (d.d2 - d.d1) / (d.t2 - d.t1), dp = d.d1 - cs * d.t1; const out = [];
      if (cs <= 0 || dp < 0) return { err: "tiempos coherentes (la prueba larga debe ir más lenta)" };
      out.push({ n: "", txt: `VC ${fmt(kmh(cs), 2)} km/h (${ritmo(kmh(cs))}) · D′ ${fmt(dp, 0)} m` });
      out.push({ n: "", txt: `Intervalos largos (≥ 4 min) por debajo o cerca de la VC; tiempo hasta el agotamiento a una velocidad v > VC ≈ D′ ÷ (v − VC).` });
      return { valor: r2d(kmh(cs), 2), out, tabla: T_TABLA(["Ritmo", "Aguanta aprox."], [105, 110, 115, 120].map(p => { const v = cs * p / 100; return [`${p} % VC · ${fmt(kmh(v), 1)} km/h`, `${fmt(dp / (v - cs) / 60, 1)} min`]; })) }; } },
  { k: "asr", n: "Reserva de velocidad anaeróbica (ASR)", g: "resistencia", u: "km/h", tipo: "calc",
    campos: [["mss", "Velocidad máxima de sprint (km/h)", "32"], ["vam", "Velocidad aeróbica máxima (km/h)", "17"]],
    que: "Diferencia entre su velocidad máxima de sprint y su velocidad aeróbica máxima. Con la misma VAM, quien tiene más reserva aguanta mejor los sprints repetidos. Sirve para pautar sprints en % de la reserva.",
    proto: ["Velocidad máxima: tramo 20–30 m del test de sprint (o GPS).", "Velocidad aeróbica máxima: test de pista (Cooper, Course Navette, Montreal) o de laboratorio.", "Ambas medidas en la misma época."],
    calc: d => { if (!d.mss || !d.vam) return { err: "las dos velocidades" }; const asr = d.mss - d.vam; return { valor: r2d(asr, 1), out: [{ n: "", txt: `ASR ${fmt(asr, 1)} km/h · ${asr >= 12 ? "perfil de velocidad (típico de deportes colectivos: 12–18 km/h)" : asr < 8 ? "perfil aeróbico (típico de fondistas, < 8 km/h)" : "perfil intermedio"}` }],
      tabla: T_TABLA(["% de la reserva", "Velocidad"], [20, 30, 40, 50].map(p => [`VAM + ${p} %`, `${fmt(d.vam + asr * p / 100, 1)} km/h`])) }; } },
];
// Qué mide cada test del catálogo anterior (en palabras sencillas)
const QUE = {
  cmj_ul: "El mismo salto a una pierna: muestra diferencias entre piernas que en el salto a dos se esconden.",
  drop: "Cómo aterriza tras caer de un cajón. No mide cuánto salta, sino si recibe bien el impacto (rodillas hacia dentro, ruido, estabilidad).",
  hop_single: "Salto horizontal a una pierna. Compara piernas tras una lesión de rodilla o tobillo.",
  hop_triple: "Tres saltos seguidos a una pierna: añade capacidad de encadenar impactos.",
  hop_side: "Saltos laterales durante 30 s: resistencia y control lateral de cada pierna.",
  ybal: "Equilibrio dinámico a una pierna en tres direcciones. Las diferencias entre piernas se asocian a riesgo de lesión.",
  hq: "Relación de fuerza entre isquios y cuádriceps. Unos isquios relativamente débiles se asocian a más roturas.",
  prensa_ul: "Fuerza de cada pierna en prensa en relación a su peso: criterio para avanzar tras una cirugía de rodilla.",
  ohs: "Sentadilla con los brazos arriba para ver compensaciones de movilidad y control.",
  sls: "Calidad de la sentadilla a una pierna: control de rodilla, pelvis y tronco.",
  edema: "Cantidad de líquido en la rodilla: indica si la articulación tolera la carga.",
  rom_ext: "Grados que le faltan para estirar la rodilla del todo.",
  rom_flex: "Cuánto dobla la rodilla.",
  lag: "Si al levantar la pierna recta se le dobla la rodilla: indica si el cuádriceps se activa bien.",
  visa_p: "Cuestionario de dolor y función del tendón rotuliano (100 = sin síntomas).",
  visa_a: "Cuestionario de dolor y función del tendón de Aquiles (100 = sin síntomas).",
  acl_rsi: "Confianza psicológica para volver a su deporte tras el LCA.",
  tsk: "Miedo al movimiento o a volver a lesionarse.",
};
Object.entries(QUE).forEach(([k, q]) => { const t = TCAT.find(x => x.k === k); if (t) t.que = q; });
TCAT.filter(t => t.g === "iso").forEach(t => { if (!t.que) t.que = "Fuerza isométrica máxima con dinamómetro de mano: rápida, segura y útil para comparar piernas y seguir la evolución."; });
TCALC.forEach(t => { const i = TCAT.findIndex(x => x.k === t.k); if (i >= 0) TCAT[i] = t; else TCAT.push(t); });
TCAT_G.splice(0, TCAT_G.length, ["cargas", "Fuerza máxima y cargas"], ["saltos", "Saltos"], ["velocidad", "Velocidad y cambio de dirección"], ["resistencia", "Resistencia"], ["hops", "Hop tests"], ["equilibrio", "Equilibrio"], ["iso", "Fuerza isométrica (dinamómetro)"], ["dinamica", "Fuerza dinámica unilateral"], ["mov", "Calidad de movimiento"], ["articular", "Articular (rodilla)"], ["cuest", "Cuestionarios"]);

/* lectura de un test calculado desde el formulario */
function tReadCalc(f, t) {
  const v = n => f[n] ? f[n].value.trim() : ""; const d = {};
  (t.campos || []).forEach(([n]) => d[n] = num(v("c_" + n)));
  if (t.filas) d[t.filas.n] = [...f.querySelectorAll(`[data-trow="${t.filas.n}"]`)].map(r => { const o = {}; t.filas.cols.forEach(([c]) => { const el = r.querySelector(`[name="r_${c}"]`); o[c] = el ? num(el.value.trim()) : null; }); return o; }).filter(o => Object.values(o).some(x => x != null));
  if (t.ej) d.ej = v("c_ej");
  return d;
}
function tRowHTML(t, vals = []) { return `<div class="trow" data-trow="${t.filas.n}" style="--tc:${t.filas.cols.length}">${t.filas.cols.map(([c, l], i) => `<input name="r_${c}" inputmode="decimal" aria-label="${esc(l)}" value="${vals[i] != null ? esc(vals[i]) : ""}" placeholder="${esc(l)}">`).join("")}<button type="button" class="btn ghost sm" data-act="t-row-del" aria-label="Quitar fila">✕</button></div>`; }
function tCalcRes(r, t) {
  if (!r) return "";
  if (r.err) return `<div class="tres empty"><span>Falta ${esc(r.err)} para calcular.</span></div>`;
  return `<div class="tres"><div class="tres-main"><span>${esc(({ rm1: "1RM", rsa: "Índice de fatiga", vref: "Velocidad", frm: "Repeticiones", exc: "Carga excéntrica máxima", cmj: "Altura", sj: "Altura", rsi: "RSI", sprint: "Mejor tiempo", cod505: "Mejor tiempo", ift3015: "VIFT", yoyo1: "Distancia", cooper: "Distancia", navette: "Palier", vcrit: "Velocidad crítica", asr: "Reserva (ASR)" })[t.k] || (t.u === "kg" ? "1RM estimado" : "Resultado"))}</span><b>${fmt(r.valor, 2)}<small> ${esc(r.unidad || t.u)}</small></b></div>${(r.out || []).map(i => `<div class="tint ${i.n || ""}">${esc(i.txt)}</div>`).join("")}${r.tabla || ""}</div>`;
}
function tPreview() {
  const f = $("#f-test"), box = $("#t-prev"); if (!f || !box) return; const t = TC[f.clave.value]; if (!t || !t.calc) { box.innerHTML = ""; return; }
  box.innerHTML = tCalcRes(t.calc(tReadCalc(f, t)), t);
}

const TC = Object.fromEntries(TCAT.map(t => [t.k, t]));
const LADOS = [["", "—"], ["izq", "Izquierda"], ["der", "Derecha"]];
function tLsiX(x) {
  if (x.izq == null || x.der == null || !+x.izq || !+x.der) return null;
  const t = TC[x.clave]; const menos = t ? t.menos : x.mejor_es_menos;
  if (x.afectado) { const a = +x[x.afectado], s = +x[x.afectado === "izq" ? "der" : "izq"]; return Math.round(100 * (menos ? s / a : a / s)); }
  return Math.round(100 * Math.min(+x.izq, +x.der) / Math.max(+x.izq, +x.der));
}
const semaf = (v, [ok, warn]) => v == null ? "" : v >= ok ? "ok" : v >= warn ? "warn" : "bad";
function tInterp(x) {
  const t = TC[x.clave]; if (!t) return null; const d = x.datos || {}; const out = [];
  const lsi = tLsiX(x);
  if (t.lsi && lsi != null) out.push({ n: semaf(lsi, t.lsi), txt: `LSI ${lsi} %${x.afectado ? ` (afectada: ${x.afectado === "izq" ? "izquierda" : "derecha"})` : ""} · objetivo ≥ ${t.lsi[0]} %` });
  if (t.tipo === "ybal") { ["ant", "pm", "pl"].forEach(dn => { const a = num(d[dn + "_izq"]), b = num(d[dn + "_der"]); if (a != null && b != null && Math.abs(a - b) > 4) out.push({ n: "bad", txt: `${{ ant: "Anterior", pm: "Posteromedial", pl: "Posterolateral" }[dn]}: ${fmt(Math.abs(a - b), 1)} cm de diferencia (> 4 cm)` }); }); }
  if (t.tipo === "hq") ["izq", "der"].forEach(l => { const r = x[l]; if (r != null) out.push({ n: r >= 0.6 ? "ok" : "bad", txt: `${l === "izq" ? "Izquierda" : "Derecha"}: ${fmt(r, 2)}${r < 0.6 ? " (< 0,60 → ↑ riesgo de lesión de isquios)" : ""}` }); });
  if (t.tipo === "prensa") ["izq", "der"].forEach(l => { const r = x[l]; if (r != null) out.push({ n: r >= 1.5 ? "ok" : "warn", txt: `${l === "izq" ? "Izquierda" : "Derecha"}: ${fmt(r, 2)} × peso corporal (objetivo ≥ 1,5)` }); });
  if (t.tipo === "score" && x.valor != null) { const v = +x.valor; const b = t.menos ? t.bands.slice().reverse().find(([u]) => v >= u) : t.bands.find(([u]) => v >= u); if (b) out.push({ n: b[1], txt: `${fmt(v, 0)} ${t.u}: ${b[2]}` }); }
  if (t.tipo === "cat" && x.valor != null) out.push({ n: +x.valor <= 1 ? "ok" : +x.valor <= 2 ? "warn" : "bad", txt: (t.opts.find(o => o[0] === +x.valor) || [0, ""])[1] });
  if (t.tipo === "obs" || t.tipo === "obs_bil") { const err = t.items.filter(([k]) => d[k] || d[k + "_izq"] || d[k + "_der"]); out.push(err.length ? { n: "warn", txt: err.map(([k, l, c]) => `${l}${t.tipo === "obs_bil" ? ` (${[d[k + "_izq"] ? "izq" : "", d[k + "_der"] ? "der" : ""].filter(Boolean).join(" y ")})` : ""}${c ? ` → ${c}` : ""}`).join(" · ") } : { n: "ok", txt: "Sin errores observados" }); }
  if (t.k === "rom_ext" && x.valor != null) out.push({ n: +x.valor <= 0 ? "ok" : +x.valor <= 5 ? "warn" : "bad", txt: +x.valor <= 0 ? "Extensión completa (0°)" : `Le faltan ${fmt(x.valor, 0)}° para la extensión completa` });
  if (t.k === "lag" && x.valor != null) out.push({ n: +x.valor < 5 ? "ok" : "bad", txt: +x.valor < 5 ? "Sin lag (< 5°)" : `Lag de ${fmt(x.valor, 0)}° (≥ 5°)` });
  return out;
}
function tCatSelect(sel) {
  return `<select name="clave" id="t-clave" data-act-change="t-clave"><option value="">Otro test (libre)</option>${TCAT_G.map(([g, l]) => `<optgroup label="${esc(l)}">${TCAT.filter(t => t.g === g).map(t => `<option value="${t.k}" ${sel === t.k ? "selected" : ""}>${esc(t.n)}</option>`).join("")}</optgroup>`).join("")}</select>`;
}
function tCampos(k) {
  const t = TC[k]; const inp = (n, l, ph = "") => `<div class="f"><label>${l}</label><input name="${n}" inputmode="decimal" placeholder="${esc(ph)}"></div>`;
  const lado = `<div class="f"><label>Pierna afectada</label><select name="afectado">${LADOS.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select></div>`;
  const ref = `<label class="small" style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="referencia"> Valor de referencia previo a la lesión</label>`;
  if (!t) return `<div class="grid2"><div class="f"><label>Nombre del test</label><input name="nombre" required placeholder="Ej.: 1RM sentadilla" list="tests-dl"></div><div class="f"><label>Categoría</label><input name="categoria" placeholder="fuerza, resistencia…"></div></div>
    <div class="grid3"><div class="f"><label>Valor</label><input name="valor" inputmode="decimal"></div><div class="f"><label>Unidad</label><input name="unidad" placeholder="kg, cm, s"></div><label class="small" style="align-self:end"><input type="checkbox" name="menos"> Mejor cuanto menos</label></div>
    <div class="grid2">${inp("izq", "Izquierda")}${inp("der", "Derecha")}</div>`;
  const proto = `${t.que ? `<p class="tque">${esc(t.que)}</p>` : ""}<details class="tproto"><summary>Cómo se hace</summary>${Array.isArray(t.proto) ? `<ol>${t.proto.map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : `<p>${esc(t.proto)}</p>`}</details>`;
  let f = "";
  if (t.tipo === "calc") {
    const ej = t.ej === "vmt" ? `<div class="f"><label>Ejercicio</label><input name="c_ej" list="dl-vmt" data-act-change="t-ej" placeholder="Elige o escribe el ejercicio" required><datalist id="dl-vmt">${VMT.map(([n, v]) => `<option value="${esc(n)}">${esc(fmt(v, 2))} m/s en el 1RM</option>`).join("")}</datalist></div>` : t.ej ? `<div class="f"><label>Ejercicio</label><input name="c_ej" list="dl-ex" placeholder="Ej.: Sentadilla trasera" required></div>` : "";
    const cps = (t.campos || []).map(([n, l, ph]) => `<div class="f"><label>${esc(l)}</label><input name="c_${n}" inputmode="decimal" placeholder="${esc(ph || "")}"></div>`).join("");
    const fil = t.filas ? `<div class="tfilas"><div class="trow th" style="--tc:${t.filas.cols.length}">${t.filas.cols.map(([, l]) => `<span>${esc(l)}</span>`).join("")}<span></span></div><div id="t-rows">${(t.filas.ini || []).map(v => tRowHTML(t, v)).join("")}</div><button type="button" class="btn ghost sm" data-act="t-row-add" style="align-self:flex-start">${esc(t.filas.add)}</button></div>` : "";
    return proto + `<div class="tform">${ej ? `<div class="grid2">${ej}</div>` : ""}${cps ? `<div class="grid3">${cps}</div>` : ""}${fil}</div><div id="t-prev" aria-live="polite"></div>`;
  }
  if (t.tipo === "simple") f = `<div class="grid2">${inp("valor", `Resultado (${t.u})`)}</div>`;
  if (t.tipo === "bil") f = `<div class="grid3">${inp("izq", `Izquierda (${t.u})`)}${inp("der", `Derecha (${t.u})`)}${lado}</div>${ref}`;
  if (t.tipo === "ybal") f = `<div class="grid3">${inp("long_izq", "Long. pierna izq. (cm)")}${inp("long_der", "Long. pierna der. (cm)")}${lado}</div>${["ant", "pm", "pl"].map(d => `<div class="grid2">${inp(d + "_izq", { ant: "Anterior", pm: "Posteromedial", pl: "Posterolateral" }[d] + " izq. (cm)")}${inp(d + "_der", { ant: "Anterior", pm: "Posteromedial", pl: "Posterolateral" }[d] + " der. (cm)")}</div>`).join("")}${ref}`;
  if (t.tipo === "hq") f = `<div class="grid2">${inp("q_izq", "Cuádriceps izq.")}${inp("q_der", "Cuádriceps der.")}</div><div class="grid2">${inp("h_izq", "Isquios izq.")}${inp("h_der", "Isquios der.")}</div><div class="grid2"><div class="f"><label>Unidad</label><input name="u_hq" placeholder="N, kg, Nm" value="N"></div>${inp("angulo", "Ángulo de rodilla (°)", "90")}</div>`;
  if (t.tipo === "prensa") f = `<div class="grid3">${inp("kg_izq", "Carga izq. (kg)")}${inp("kg_der", "Carga der. (kg)")}${inp("pc", "Peso corporal (kg)")}</div><div class="grid2">${lado}</div>${ref}`;
  if (t.tipo === "obs") f = `${(t.extra || []).map(([n, l]) => `<div class="grid2">${inp(n, l)}</div>`).join("")}<fieldset class="medpick"><legend>Errores observados</legend>${t.items.map(([k, l, c]) => `<label class="mchk"><input type="checkbox" name="o_${k}"><span><b>${esc(l)}</b>${c ? `<br><span class="tiny muted">Causa probable: ${esc(c)}</span>` : ""}</span></label>`).join("")}</fieldset>`;
  if (t.tipo === "obs_bil") f = `<fieldset class="medpick"><legend>Errores observados</legend>${t.items.map(([k, l]) => `<div class="obsrow"><span>${esc(l)}</span><label><input type="checkbox" name="o_${k}_izq"> Izq.</label><label><input type="checkbox" name="o_${k}_der"> Der.</label></div>`).join("")}</fieldset><div class="grid2">${lado}</div>`;
  if (t.tipo === "score") f = `<div class="grid2">${inp("valor", `Puntuación total (${t.u})`)}</div>`;
  if (t.tipo === "cat") f = `<div class="f"><label>Resultado</label><select name="valor">${t.opts.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("")}</select></div>`;
  return proto + f;
}
function readTest(f) {
  const v = n => f[n] ? f[n].value.trim() : ""; const k = v("clave"); const t = TC[k];
  const base = { client_id: S.coach.cid, fecha: v("fecha") || null, notas: v("notas") };
  if (!t) return { ...base, nombre: v("nombre"), categoria: v("categoria"), valor: num(v("valor")), unidad: v("unidad"), izq: num(v("izq")), der: num(v("der")), mejor_es_menos: f.menos ? f.menos.checked : false };
  const row = { ...base, clave: k, nombre: t.n, categoria: (TCAT_G.find(g => g[0] === t.g) || [0, ""])[1], unidad: t.u, mejor_es_menos: !!t.menos, afectado: v("afectado") || null, referencia: f.referencia ? f.referencia.checked : false, datos: {} };
  if (t.tipo === "calc") { const d = tReadCalc(f, t); const r = t.calc(d); if (r.err) { row.err = r.err; return row; } row.datos = d; row.valor = r.valor; row.unidad = r.unidad || t.u; if (r.izq != null) row.izq = r.izq; if (r.der != null) row.der = r.der; if (d.ej) row.nombre = `${t.n} · ${d.ej}`; return row; }
  if (t.tipo === "simple" || t.tipo === "score" || t.tipo === "cat") row.valor = num(v("valor"));
  if (t.tipo === "bil") { row.izq = num(v("izq")); row.der = num(v("der")); }
  if (t.tipo === "ybal") { const d = {}; ["long_izq", "long_der", "ant_izq", "ant_der", "pm_izq", "pm_der", "pl_izq", "pl_der"].forEach(n => d[n] = num(v(n))); row.datos = d;
    ["izq", "der"].forEach(l => { const L = d["long_" + l], s = ["ant", "pm", "pl"].map(x => d[x + "_" + l]); if (L && s.every(x => x != null)) row[l] = Math.round(1000 * s.reduce((a, b) => a + b, 0) / (3 * L)) / 10; }); }
  if (t.tipo === "hq") { const d = {}; ["q_izq", "q_der", "h_izq", "h_der", "angulo"].forEach(n => d[n] = num(v(n))); d.u = v("u_hq"); row.datos = d; ["izq", "der"].forEach(l => { if (d["q_" + l] && d["h_" + l] != null) row[l] = Math.round(100 * d["h_" + l] / d["q_" + l]) / 100; }); }
  if (t.tipo === "prensa") { const d = { kg_izq: num(v("kg_izq")), kg_der: num(v("kg_der")), pc: num(v("pc")) }; row.datos = d; ["izq", "der"].forEach(l => { if (d.pc && d["kg_" + l] != null) row[l] = Math.round(100 * d["kg_" + l] / d.pc) / 100; }); }
  if (t.tipo === "obs") { const d = {}; t.items.forEach(([key]) => d[key] = !!(f["o_" + key] && f["o_" + key].checked)); (t.extra || []).forEach(([n]) => d[n] = num(v(n))); row.datos = d; row.valor = t.items.filter(([key]) => d[key]).length; }
  if (t.tipo === "obs_bil") { const d = {}; t.items.forEach(([key]) => { d[key + "_izq"] = !!f["o_" + key + "_izq"].checked; d[key + "_der"] = !!f["o_" + key + "_der"].checked; }); row.datos = d; row.izq = t.items.filter(([key]) => d[key + "_izq"]).length; row.der = t.items.filter(([key]) => d[key + "_der"]).length; }
  return row;
}
function tExtraHTML(x, refs, coach = true) {
  const t = TC[x.clave]; if (!t) return "";
  const it = tInterp(x) || [];
  const ref = refs && x.afectado && !x.referencia ? refs.find(r => r.clave === x.clave && r.referencia) : null;
  let vsRef = "";
  if (ref && ref[x.afectado] != null && x[x.afectado] != null && +ref[x.afectado]) { const p = Math.round(100 * (t.menos ? ref[x.afectado] / x[x.afectado] : x[x.afectado] / ref[x.afectado])); vsRef = `<div class="tint ${semaf(p, t.lsi || LSI_STD)}">Pierna afectada al ${p} % de su valor previo a la lesión (${fmt(ref[x.afectado], 2)} ${esc(t.u)} el ${esc(fdate(ref.fecha))})</div>`; }
  if (t.tipo === "calc") {
    const r = x.datos && Object.keys(x.datos).length ? t.calc(x.datos) : null; let cmp = "";
    if (t.cmp && refs) { const prev = refs.filter(y => y.clave === x.clave && y !== x && tKey(y.nombre) === tKey(x.nombre) && String(y.fecha || "") <= String(x.fecha || "") && y.id !== x.id).sort((a, b) => String(b.fecha || "").localeCompare(String(a.fecha || "")))[0]; const c = prev ? t.cmp(x, prev) : null; if (c) cmp = `<div class="tint ${c.n || ""}">${esc(c.txt)}</div>`; }
    const body = r && !r.err ? `${(r.out || []).map(i => `<div class="tint ${i.n || ""}">${esc(i.txt)}</div>`).join("")}${cmp}${r.tabla ? `<details class="tcalc"><summary>Tabla de cargas y cálculos</summary>${r.tabla}</details>` : ""}` : cmp;
    return `${body}${coach ? `<details class="tproto"><summary>Qué mide y cómo se hace</summary>${t.que ? `<p class="tque sm">${esc(t.que)}</p>` : ""}<ol>${(t.proto || []).map(p => `<li>${esc(p)}</li>`).join("")}</ol></details>` : ""}`;
  }
  const lsiNote = t.lsi && tLsiX(x) != null ? `<p class="tiny muted" style="margin:2px 0 0">El LSI solo no basta: la pierna sana también pierde rendimiento. Compáralo con su valor previo a la lesión (Simon 2020; Simonsson 2025).</p>` : "";
  return `${x.referencia ? `<span class="chip">Referencia previa a la lesión</span>` : ""}${it.map(i => `<div class="tint ${i.n}">${esc(i.txt)}</div>`).join("")}${vsRef}${coach ? `<details class="tproto"><summary>Qué mide y cómo se hace</summary>${t.que ? `<p class="tque sm">${esc(t.que)}</p>` : ""}${lsiNote}${Array.isArray(t.proto) ? `<ol>${t.proto.map(p => `<li>${esc(p)}</li>`).join("")}</ol>` : `<p>${esc(t.proto)}</p>`}</details>` : ""}`;
}
/* criterio automático: último test de una clave */
function lastTest(ts, k) { return ts.filter(x => x.clave === k && !x.referencia).sort((a, b) => String(b.fecha || "").localeCompare(String(a.fecha || "")) || String(b.created_at || "").localeCompare(String(a.created_at || "")))[0]; }

/* ---- Historial lesional (ficha.lesiones, privado) ---- */
const REGIONES = ["Isquiosurales", "Cuádriceps", "Recto femoral", "Aductores", "Pubalgia / ingle", "Gemelo / sóleo", "Tendón rotuliano", "Tendón de Aquiles", "Tendón glúteo", "Fascia plantar", "LCA", "Menisco interno", "Menisco externo", "Ligamento colateral", "Rodilla (dolor patelofemoral)", "Cartílago de rodilla", "Tobillo (esguince)", "Tobillo (otra)", "Fractura de estrés", "Hombro (manguito rotador)", "Hombro (inestabilidad / luxación)", "Codo (epicondilalgia)", "Muñeca / mano", "Lumbar", "Dorsal", "Cervical", "Cadera", "Otra"];
const LTIPOS = { muscular: "Muscular", tendinosa: "Tendinosa", ligamentosa: "Ligamentosa", meniscal: "Meniscal", osea: "Ósea", articular: "Articular / cartílago", otra: "Otra" };
const LESTADO = { activa: "Activa", readapt: "En readaptación", recuperada: "Recuperada" };
const MUNICH = ["", "1a · Fatiga", "1b · DOMS", "2a · Neural", "2b · Fascia", "3a · Rotura parcial < 1/3", "3b · Rotura parcial > 1/3", "4 · Rotura completa"];
function lesTxt(l) { return [l.region, l.lado ? ({ izq: "izq.", der: "der.", ambos: "bilateral" })[l.lado] : "", l.fecha ? String(l.fecha).slice(0, 4) : ""].filter(Boolean).join(" · "); }
function lesionesCard(c) {
  const ls = ((c.ficha || {}).lesiones || []).slice().sort((a, b) => String(b.fecha || "").localeCompare(String(a.fecha || "")));
  return `<div class="card" style="display:flex;flex-direction:column;gap:8px"><h2>Historial lesional</h2><p class="tiny muted" style="margin:-4px 0 0">La lesión previa es el mayor predictor de una nueva lesión (Meeuwisse 2007). Apunta el diagnóstico tal como lo da el médico o el fisio.</p>
  ${ls.length ? `<div class="les-l">${ls.map(l => { const pz = prevZona(l); const dias = l.fecha ? daysBetween(l.fecha, today()) : null;
    return `<div class="les-i"><button type="button" class="it" data-act="les-edit" data-id="${esc(l.id)}"><span><b>${esc(lesTxt(l))}</b><br><span class="tiny muted">${esc([LTIPOS[l.tipo], l.detalle, l.episodios > 1 ? l.episodios + " episodios" : "", l.cirugia ? "operada " + fdate(l.cirugia) : "", dias != null && l.estado !== "recuperada" ? (dias < 60 ? `hace ${dias} días` : `hace ${Math.round(dias / 30.4)} meses`) : "", l.nrs != null && l.estado !== "recuperada" ? `dolor ${l.nrs}/10` : ""].filter(Boolean).join(" · "))}</span></span><span class="chip ${l.estado === "recuperada" ? "" : l.estado === "readapt" ? "warn" : "bad"}">${esc(LESTADO[l.estado] || "")}</span></button>
    ${pz ? `<div class="les-prev"><span class="tiny"><b>Prevención:</b> ${esc(pz.txt)}</span><div class="row" style="gap:6px;flex-wrap:wrap">${pz.exs.map(n => `<button type="button" class="chip lnkchip" data-act="ex-info" data-n="${esc(n)}">ⓘ ${esc(n)}</button>`).join("")}</div></div>` : ""}</div>`; }).join("")}</div>` : `<p class="small muted" style="margin:0">Sin lesiones registradas.</p>`}
  <button type="button" class="btn sm" data-act="les-edit" data-id="">+ Añadir lesión</button></div>`;
}
function lesForm(id) {
  const c = S.coach.c; const ls = (c.ficha || {}).lesiones || []; const l = ls.find(x => x.id === id) || { tipo: "muscular", estado: "activa", episodios: 1 };
  const sel = (n, opts, v) => `<select name="${n}">${opts.map(([k, t]) => `<option value="${esc(k)}" ${String(v ?? "") === String(k) ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
  sheet(`<h2>${id ? "Editar lesión" : "Nueva lesión"}</h2><form id="f-les" data-id="${esc(id || "")}" style="display:flex;flex-direction:column;gap:10px">
  <div class="grid2"><div class="f"><label>Región</label>${sel("region", REGIONES.map(r => [r, r]), l.region || "Isquiosurales")}</div><div class="f"><label>Lado</label>${sel("lado", [["", "—"], ["izq", "Izquierdo"], ["der", "Derecho"], ["ambos", "Ambos"]], l.lado)}</div></div>
  <div class="grid3"><div class="f"><label>Tipo</label><select name="tipo" data-act-change="les-tipo">${Object.entries(LTIPOS).map(([k, t]) => `<option value="${k}" ${l.tipo === k ? "selected" : ""}>${t}</option>`).join("")}</select></div><div class="f"><label>Fecha</label><input type="date" name="fecha" value="${esc(l.fecha || "")}"></div><div class="f"><label>Episodios en esta zona</label><input name="episodios" inputmode="numeric" value="${esc(l.episodios ?? 1)}"></div></div>
  <div id="les-sub">${lesSub(l.tipo, l)}</div>
  <div class="grid2"><div class="f"><label>Diagnosticada por</label><input name="diag" value="${esc(l.diag || "")}" placeholder="Traumatólogo, fisio, RM…"></div><div class="f"><label>Estado</label>${sel("estado", Object.entries(LESTADO), l.estado)}</div></div>
  <div class="grid2"><div class="f"><label>Dolor actual (0–10)</label><input name="nrs" inputmode="numeric" value="${esc(l.nrs ?? "")}"></div><div class="f"><label>Mecanismo</label><input name="mecanismo" value="${esc(l.mecanismo || "")}" placeholder="Sprint, pivote, contacto…"></div></div>
  <div class="f"><label>Tratamiento y adherencia</label><textarea name="tratamiento" style="min-height:60px">${esc(l.tratamiento || "")}</textarea></div>
  <div class="f"><label>Notas</label><textarea name="notas" style="min-height:60px">${esc(l.notas || "")}</textarea></div>
  <div class="row"><button type="button" class="btn ghost" data-act="close">Cancelar</button>${id ? `<button type="button" class="btn ghost danger" data-act="les-del" data-id="${esc(id)}" data-confirm="¿Borrar esta lesión del historial?">Borrar</button>` : ""}<span class="grow"></span><button class="btn pri">Guardar</button></div></form>`);
}
function lesSub(tipo, l = {}) {
  const sel = (n, opts, v) => `<select name="${n}">${opts.map(([k, t]) => `<option value="${esc(k)}" ${String(v ?? "") === String(k) ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
  if (tipo === "muscular") return `<div class="grid3"><div class="f"><label>Grado clínico</label>${sel("grado", [["", "—"], ["I", "I · Distensión"], ["II", "II · Rotura parcial"], ["III", "III · Rotura completa"]], l.grado)}</div><div class="f"><label>Munich (2012)</label>${sel("munich", MUNICH.map((m, i) => [i ? m.split(" ")[0] : "", m || "—"]), l.munich)}</div><div class="f"><label>Localización</label>${sel("loc", [["", "—"], ["vientre", "Vientre muscular"], ["umt", "Unión miotendinosa"], ["intratendinosa", "Intratendinosa"]], l.loc)}</div></div>`;
  if (tipo === "tendinosa") return `<div class="grid3"><div class="f"><label>Fase (Cook y Purdam)</label>${sel("fase_t", [["", "—"], ["reactiva", "Reactiva"], ["desestructurada", "Desestructurada"], ["degenerativa", "Degenerativa"]], l.fase_t)}</div><div class="f"><label>Localización</label>${sel("loc", [["", "—"], ["media", "Porción media"], ["insercional", "Insercional"]], l.loc)}</div><div class="f"><label>Irritabilidad</label>${sel("irrit", [["", "—"], ["baja", "Baja"], ["media", "Media"], ["alta", "Alta"]], l.irrit)}</div></div>`;
  if (tipo === "ligamentosa" || tipo === "meniscal") return `<div class="grid3"><div class="f"><label>Fecha de cirugía</label><input type="date" name="cirugia" value="${esc(l.cirugia || "")}"></div><div class="f"><label>Injerto / técnica</label><input name="injerto" value="${esc(l.injerto || "")}" placeholder="HTH, isquios, heterólogo…"></div><div class="f"><label>Lesiones asociadas</label><input name="asociadas" value="${esc(l.asociadas || "")}" placeholder="Menisco, cartílago…"></div></div>
    <div class="row" style="gap:16px;flex-wrap:wrap"><label class="small"><input type="checkbox" name="sutura" ${l.sutura ? "checked" : ""}> Sutura meniscal</label><label class="small"><input type="checkbox" name="plastia" ${l.plastia ? "checked" : ""}> Plastia extraarticular</label></div>`;
  return `<div class="f"><label>Detalle</label><input name="detalle" value="${esc(l.detalle || "")}"></div>`;
}
async function saveLes(f) {
  const c = S.coach.c; const ficha = { ...(c.ficha || {}) }; const ls = (ficha.lesiones || []).slice(); const v = n => f[n] ? (f[n].type === "checkbox" ? f[n].checked : f[n].value.trim()) : undefined;
  const l = { id: f.dataset.id || "l" + Date.now().toString(36), region: v("region"), lado: v("lado"), tipo: v("tipo"), fecha: v("fecha"), episodios: num(v("episodios")) || 1, diag: v("diag"), estado: v("estado"), nrs: num(v("nrs")), mecanismo: v("mecanismo"), tratamiento: v("tratamiento"), notas: v("notas") };
  ["grado", "munich", "loc", "fase_t", "irrit", "cirugia", "injerto", "asociadas", "sutura", "plastia", "detalle"].forEach(k => { const x = v(k); if (x !== undefined && x !== "") l[k] = x; });
  l.detalle = l.detalle || [l.grado ? "grado " + l.grado : "", l.munich ? "Munich " + l.munich : "", l.fase_t, l.loc === "insercional" ? "insercional" : l.loc === "umt" ? "UMT" : ""].filter(Boolean).join(" · ");
  const i = ls.findIndex(x => x.id === l.id); if (i >= 0) ls[i] = l; else ls.push(l); ficha.lesiones = ls;
  try { await q(sb.from("clients").update({ ficha }).eq("id", c.id)); c.ficha = ficha; sheet(""); toast("Lesión guardada"); S.coach.keep = true; viewCoachClient(c.id); } catch (e) { toast(errMsg(e)); }
}
async function delLes(id) { const c = S.coach.c; const ficha = { ...(c.ficha || {}), lesiones: ((c.ficha || {}).lesiones || []).filter(x => x.id !== id) }; try { await q(sb.from("clients").update({ ficha }).eq("id", c.id)); sheet(""); toast("Lesión borrada"); S.coach.keep = true; viewCoachClient(c.id); } catch (e) { toast(errMsg(e)); } }

/* ---- Protocolos de readaptación (criterio > calendario) ---- */
const autoLsi = (ks, thr) => ts => { const xs = ks.map(k => lastTest(ts, k)).filter(Boolean); if (!xs.length) return null; const vals = xs.map(x => ({ x, v: tLsiX(x) })).filter(o => o.v != null); if (!vals.length) return null; const worst = vals.reduce((a, b) => b.v < a.v ? b : a); return { ok: worst.v > thr, txt: `${worst.x.nombre}: LSI ${worst.v} % (${fdate(worst.x.fecha)})` }; };
const autoVal = (k, test, fmtv) => ts => { const x = lastTest(ts, k); if (!x || x.valor == null) return null; return { ok: test(+x.valor), txt: `${x.nombre}: ${fmtv ? fmtv(+x.valor) : fmt(x.valor, 0) + " " + (x.unidad || "")} (${fdate(x.fecha)})` }; };
const autoSide = (k, test, lbl) => ts => { const x = lastTest(ts, k); if (!x) return null; const side = x.afectado || (x.izq != null && x.der != null ? (+x.izq <= +x.der ? "izq" : "der") : x.izq != null ? "izq" : "der"); const v = x[side]; if (v == null) return null; return { ok: test(+v), txt: `${x.nombre}: ${lbl(+v)} en la pierna ${side === "izq" ? "izquierda" : "derecha"} (${fdate(x.fecha)})` }; };
const PROTOS = {
  muscular: { n: "Lesión muscular", fuente: "Tema 2 · Lesiones musculares", fases: [
    { n: "Protección", dur: "Gr. I 3–7 días · Gr. II 5–14 días", obj: ["Controlar dolor e inflamación (PEACE & LOVE, sin AINEs masivos)", "Evitar que la lesión se extienda", "Activación muscular suave desde el día 1–3", "Mantener la movilidad articular"], ej: ["Isométricos submáximos", "Movilidad activa sin dolor", "Cardio de bajo impacto (bici)", "Trabajo de zonas no afectadas"], exs: ["Puente de isquios isométrico", "Sentadilla isométrica en pared (wall sit)"],
      crit: [{ id: "nrs_rep", t: "Dolor en reposo ≤ 3/10", tc: "Dolor en reposo 3 o menos" }, { id: "edema", t: "Sin edema activo", tc: "Sin hinchazón" }, { id: "iso", t: "Tolera el isométrico sin dolor", tc: "Aguantas los isométricos sin dolor" }] },
    { n: "Carga funcional", dur: "Gr. I 1–3 sem · Gr. II-a 2–5 sem", obj: ["Aumentar la capacidad de carga del tejido", "Recuperar el rango completo", "Recuperar fuerza funcional", "Reintroducir patrones de movimiento"], ej: ["Excéntrico submáximo", "Concéntrico bilateral", "Cadena cinética cerrada", "Propiocepción y equilibrio"], exs: ["Sliding leg curl", "Peso muerto rumano unilateral"],
      crit: [{ id: "nrs_ej", t: "Dolor en ejercicio ≤ 3/10", tc: "Dolor al entrenar 3 o menos" }, { id: "f60", t: "Fuerza > 60 % del lado sano", tc: "Fuerza por encima del 60 % del otro lado", auto: autoLsi(["dina_flex90", "dina_ext90", "dina_add", "dina_abd", "dina_extc"], 60) }, { id: "rom", t: "Rango completo sin dolor", tc: "Rango completo sin dolor" }] },
    { n: "Fuerza", dur: "Gr. I 2–4 sem · Gr. II 3–6 sem", obj: ["Recuperar la fuerza máxima bilateral", "Desarrollar resistencia muscular", "Restaurar la longitud fascicular (excéntrico)", "Integrar en el movimiento global"], ej: ["Excéntrico progresivo (Nordic)", "HSR: carga alta, velocidad lenta", "Alta intensidad unilateral del lado sano", "Pliometría de baja intensidad"], exs: ["Nordic hamstring curl", "Sentadilla HSR (3-1-3)", "Copenhagen plank"],
      crit: [{ id: "lsi85", t: "LSI de fuerza > 85 %", tc: "Fuerza por encima del 85 % del otro lado", auto: autoLsi(["dina_flex90", "dina_ext90", "dina_add", "dina_abd", "dina_extc"], 85) }, { id: "nrs0", t: "Dolor 0/10 en los ejercicios", tc: "Sin dolor al entrenar" }, { id: "asim", t: "Sin asimetría funcional", tc: "Te mueves igual con las dos piernas" }] },
    { n: "Alta velocidad y especificidad", dur: "Gr. I 1–2 sem · Gr. II 2–4 sem", obj: ["Demandas reales del deporte", "Tolerar sprint y cambios de dirección", "Confianza para volver", "Verificar criterios de retorno"], ej: ["A-skips, B-skips, bounding", "Sprint progresivo 50 → 100 %", "Gestos técnicos del deporte", "Situaciones simuladas de competición"], exs: ["A-skip", "B-skip", "Bounding", "Sprint progresivo (50 → 100 %)"],
      crit: [{ id: "cmj90", t: "LSI del CMJ a una pierna > 90 %", tc: "Saltas casi igual con las dos piernas", auto: autoLsi(["cmj_ul"], 90) }, { id: "sprint", t: "Sprint al 100 % sin dolor", tc: "Sprint al máximo sin dolor" }, { id: "func", t: "Tests funcionales avanzados superados", tc: "Tests finales superados" }] }] },
  tendon: { n: "Tendinopatía", fuente: "Tema 3 · Lesiones tendinosas", fases: [
    { n: "Isométrico · analgesia", dur: "Según irritabilidad", obj: ["Calmar el dolor (efecto analgésico inmediato)", "Activar sin estrés longitudinal", "Reducir la carga sin eliminarla"], ej: ["Isométricos 5 × 30–45 s al 60–70 % (RPE 5–7), descanso 2 min", "Bilateral → unilateral"], exs: ["Sentadilla isométrica en pared (wall sit)", "Isométrico de gemelo (rodilla extendida)", "Isométrico de sóleo (rodilla flexionada)", "Spanish squat"],
      crit: [{ id: "nrs5", t: "Dolor en reposo < 5/10", tc: "Dolor en reposo por debajo de 5" }, { id: "r24", t: "Regla de 24 h: el dolor vuelve a su nivel habitual", tc: "Al día siguiente el dolor vuelve a lo normal" }] },
    { n: "Carga alta, velocidad lenta (HSR)", dur: "Semanas, 3 sesiones/semana", obj: ["Remodelar el colágeno", "Ganar fuerza con buena adherencia"], ej: ["Tempo 3-1-3 al 70–85 % 1RM", "Progresión 12RM → 10RM → 8RM → 6RM"], exs: ["Sentadilla HSR (3-1-3)", "Prensa HSR (3-1-3)", "Elevación de gemelos HSR (3-1-3)"],
      crit: [{ id: "nrs4", t: "Dolor en ejercicio < 4/10", tc: "Dolor al entrenar por debajo de 4" }, { id: "hsr", t: "Tolera el HSR sin síntomas posteriores", tc: "El trabajo lento y pesado no te deja molestias" }] },
    { n: "Excéntrico", dur: "Ej.: Alfredson 12 semanas", obj: ["Mejorar las propiedades mecánicas del tendón"], ej: ["Alfredson (aquíleo medio) o decline squat (rotuliano)", "3 × 10–15, dolor hasta 5/10 tolerado"], exs: ["Protocolo Alfredson", "Decline squat (25°)"],
      crit: [{ id: "nrs3", t: "Dolor < 3/10 a las 24 h", tc: "Al día siguiente dolor por debajo de 3" }] },
    { n: "Carga elástica (CEA)", dur: "Progresión por etapas", obj: ["Preparar el tendón como muelle (contactos < 250 ms)"], ej: ["Etapa 1: saltos bilaterales en superficie blanda", "Etapa 2: pogo jumps", "Etapa 3: drop jumps", "Etapa 4: específico (una pierna, direccional)"], exs: ["Pogo jumps", "Drop jump"],
      crit: [{ id: "visa80", t: "VISA > 80", tc: "Cuestionario del tendón por encima de 80", auto: ts => autoVal("visa_p", v => v > 80)(ts) || autoVal("visa_a", v => v > 80)(ts) }, { id: "cea24", t: "Saltos sin síntomas a las 24 h", tc: "Los saltos no te dejan molestias al día siguiente" }] },
    { n: "Específico · retorno", dur: "", obj: ["Retorno funcional: sprint, salto, cambios de dirección"], ej: ["Gestos del deporte con volumen progresivo", "Carga semanal sin subir más de un 5–10 %"], exs: ["Sprint progresivo (50 → 100 %)"],
      crit: [{ id: "visa80b", t: "VISA > 80 mantenido", tc: "Cuestionario del tendón por encima de 80", auto: ts => autoVal("visa_p", v => v > 80)(ts) || autoVal("visa_a", v => v > 80)(ts) }, { id: "dep", t: "Deporte completo sin reactivación", tc: "Entrenas tu deporte sin que vuelva el dolor" }] }] },
  lca: { n: "LCA / menisco", fuente: "Tema 4 · Lesiones ligamentosas y meniscales (Melbourne ACL Guide 2.0 / Aspetar 2023)", fases: [
    { n: "Preoperatorio", dur: "Semanas previas a la cirugía", obj: ["Mantener o aumentar masa muscular", "Fuerza con la pierna sana (cross-education)", "Optimizar el rango y reducir el edema", "BFR / NMES solo si lo pauta el fisio"], ej: ["Trabajo unilateral de la pierna sana", "Isométricos", "ROM y control del edema"], exs: ["Quad sets (isométrico de cuádriceps)"],
      crit: [{ id: "cir", t: "Cirugía realizada", tc: "Operación hecha" }] },
    { n: "Fase 1 · Aguda", dur: "0 – 4/6 semanas", obj: ["Controlar dolor y edema", "Extensión 0° precoz", "Reducir la inhibición del cuádriceps (NMES con fisio)", "Marcha sin muletas con buen patrón"], ej: ["Heel prop 5 × 1–2 min", "Quad sets 3–4 × 10 × 5–15 s", "SLR 3–4 × 8–12 (si no hay lag)", "Prensa unilateral 0–60° 3 × 6–8 a RPE 7–8", "Abducción de cadera 3–4 × 12"], exs: ["Heel prop (extensión pasiva de rodilla)", "Quad sets (isométrico de cuádriceps)", "Elevación de pierna recta (SLR)", "Prensa unilateral 0–60°", "Clamshell con banda"],
      crit: [{ id: "ext0", t: "Extensión pasiva 0° sin dolor > 3/10", tc: "Estiras la rodilla del todo", auto: autoVal("rom_ext", v => v <= 0, v => v <= 0 ? "extensión completa" : `faltan ${fmt(v, 0)}°`) }, { id: "edema1", t: "Edema stroke test 0–1+ (sin rebote a las 24 h)", tc: "Rodilla sin hinchazón", auto: autoVal("edema", v => v <= 1, v => (TC.edema.opts.find(o => o[0] === v) || [0, ""])[1]) }, { id: "lag", t: "Quad sets sin lag (< 5°)", tc: "Subes la pierna recta sin que se doble", auto: autoVal("lag", v => v < 5, v => `${fmt(v, 0)}° de lag`) }, { id: "rom90", t: "ROM 0–90° sin rebote", tc: "Doblas la rodilla hasta 90°", auto: autoSide("rom_flex", v => v >= 90, v => `${fmt(v, 0)}°`) }, { id: "prensa60", t: "Tolera prensa unilateral 0–60° con dolor ≤ 3/10", tc: "Prensa a una pierna sin dolor" }, { id: "marcha", t: "Marcha sin muletas con patrón correcto", tc: "Caminas sin muletas" }] },
    { n: "Fase 2 · Fuerza base", dur: "6 – 16 semanas", obj: ["Progresar la carga bilateral y unilateral", "Cadena abierta y cerrada con rango controlado", "Acondicionamiento aeróbico (bici, zona 2, sillín alto)"], ej: ["Spanish squat 4 × 8–10 @RIR2", "Prensa unilateral 0–70° 5 × 5 @RIR1–2", "Extensión 0–70/80° 4 × 8+8", "Split squat 4–5 × 8+8 @RIR2–3", "RFESS · RDL → kickstand · gemelo unilateral en prensa"], exs: ["Spanish squat", "Prensa unilateral 0–60°", "Extensión de cuádriceps 0–70° (VMO)", "Rear foot elevated split squat (RFESS)", "RDL kickstand", "Elevación de gemelo unilateral en prensa"],
      crit: [{ id: "romc", t: "ROM completo bilateral", tc: "Rango completo en las dos rodillas", auto: autoLsi(["rom_flex"], 95) }, { id: "sls", t: "Sentadilla a una pierna con calidad (sin valgo, pelvis estable)", tc: "Sentadilla a una pierna bien hecha", auto: autoSide("sls", v => v === 0, v => v ? `${v} error(es)` : "sin errores") }, { id: "pc15", t: "Prensa unilateral ≥ 1,5 × peso corporal", tc: "Prensa a una pierna con 1,5 veces tu peso", auto: autoSide("prensa_ul", v => v >= 1.5, v => `${fmt(v, 2)} × PC`) }, { id: "ext40", t: "LSI extensión de rodilla a 40° > 85 %", tc: "Fuerza de la rodilla por encima del 85 % del otro lado", auto: autoLsi(["dina_ext40"], 85) }, { id: "sinder", t: "Sin derrame en reposo ni tras la carga", tc: "Sin hinchazón después de entrenar", auto: autoVal("edema", v => v === 0, v => (TC.edema.opts.find(o => o[0] === v) || [0, ""])[1]) }] },
    { n: "Fase 3 · Funcional", dur: "4 – 6 meses", obj: ["Pliometría baja y aterrizajes", "Trabajo sensoriomotor formal", "Pivotes asistidos", "Inicio de gestos específicos con tareas de decisión (dual-task)"], ej: ["Step-off & stick 4 × 6 @RPE4–5", "Pogo jumps con apoyo de manos", "Lateral shuffle + frenada 45° 4 × 3", "Pivote 90° con TRX @RPE4–5", "Braking step 4 × 3/lado · lateral step-off 3 × 5/lado", "Airbike Z3–Z4 4 × 3 min"], exs: ["Step-off & stick (cajón bajo)", "Lateral step-off & stick", "Pogo jumps", "Lateral shuffle + frenada 45°", "Pivote 90° asistido con TRX", "Braking step (3 pasos + stop)", "Pallof press caminando", "Mini Y-balance", "Bird dog"],
      crit: [{ id: "ext90", t: "LSI de extensión de rodilla > 90 % en todos los ángulos", tc: "Fuerza de la rodilla por encima del 90 %", auto: autoLsi(["dina_ext90", "dina_ext40"], 90) }, { id: "pogo", t: "Pogo y step-off sin dolor y con aterrizaje controlado", tc: "Saltos y aterrizajes sin dolor" }, { id: "piv90", t: "Pivote 90° asistido sin valgo ni dolor > 3/10", tc: "Giros de 90° sin dolor" }, { id: "z34", t: "Aeróbico Z3–Z4 sin rebote articular a las 48 h", tc: "Cardio intenso sin que se hinche la rodilla" }, { id: "dual", t: "Buena mecánica en tareas con decisión (dual-task)", tc: "Te mueves bien aunque tengas que decidir rápido" }] },
    { n: "Fase 4 · Retorno deportivo", dur: "6 – 9+ meses", obj: ["Cambios de dirección libres", "Pivote 180° libre", "Contacto progresivo", "Preplanificado → reactivo · lento → rápido · sin → con contacto"], ej: ["COD preplaneado 45° → reactivo", "Pivote 180° libre", "Drop jump · sprint · gestos del deporte", "Programa neuromuscular de mantenimiento ≥ 2 ×/semana"], exs: ["Drop jump", "Sprint progresivo (50 → 100 %)", "Calentamiento neuromuscular preventivo", "Isoinercial · caos controlado"],
      crit: [{ id: "f90", t: "LSI de fuerza > 90 % (élite 100 %)", tc: "Fuerza igualada entre piernas", auto: autoLsi(["dina_ext90", "dina_ext40", "dina_flex90"], 90) }, { id: "hops", t: "Hop tests (single, triple, side) LSI > 95 %", tc: "Saltos a una pierna igualados", auto: autoLsi(["hop_single", "hop_triple", "hop_side"], 95) }, { id: "cod", t: "Pivote 90–180° y cambios de dirección sin valgo ni dolor", tc: "Giros y cambios de dirección sin dolor" }, { id: "rsi", t: "ACL-RSI > 90 %", tc: "Confianza para volver", auto: autoVal("acl_rsi", v => v > 90) }, { id: "tsk", t: "TSK ≤ 18", tc: "Sin miedo a moverte", auto: autoVal("tsk", v => v <= 18) }, { id: "t9", t: "≥ 9 meses desde la cirugía", tc: "Han pasado 9 meses desde la operación", autoR: r => r.cirugia ? { ok: daysBetween(r.cirugia, today()) >= 274, txt: `${Math.floor(daysBetween(r.cirugia, today()) / 30.4)} meses desde la cirugía (${fdate(r.cirugia)})` } : null }] }] },
};
const TCALC_R = [
  { k: "wblt", n: "Lunge test (rodilla a la pared)", g: "articular", u: "cm", tipo: "calc",
    campos: [["izq", "Izquierdo (cm)", "11"], ["der", "Derecho (cm)", "9"]],
    que: "Mide la dorsiflexión del tobillo en carga: la distancia máxima del dedo gordo a la pared tocando la pared con la rodilla sin levantar el talón. Una dorsiflexión limitada se asocia a esguinces, tendinopatías y peor sentadilla.",
    proto: ["Descalzo, de cara a la pared, en posición de zancada.", "Lleva la rodilla a tocar la pared sin levantar el talón; aleja el pie poco a poco.", "Mide la distancia máxima del dedo gordo a la pared en la que aún toca con la rodilla.", "3 intentos por lado; se anota el mejor."],
    calc: d => { if (d.izq == null && d.der == null) return { err: "algún lado" }; const out = [];
      if (d.izq != null && d.der != null) { const df = Math.abs(d.izq - d.der); out.push({ n: df < 2 ? "ok" : "warn", txt: `Diferencia entre tobillos ${fmt(df, 1)} cm${df >= 2 ? " (≥ 2 cm: asimetría a trabajar)" : ""}` }); }
      ["izq", "der"].forEach(l => { if (d[l] != null && d[l] < 9) out.push({ n: "warn", txt: `${l === "izq" ? "Izquierdo" : "Derecho"}: ${fmt(d[l], 1)} cm (por debajo de unos 9–10 cm suele considerarse limitado)` }); });
      return { valor: Math.min(...[d.izq, d.der].filter(x => x != null)), izq: d.izq, der: d.der, out }; } },
  { k: "heelraise", n: "Elevaciones de talón a una pierna (capacidad del gemelo)", g: "articular", u: "reps", tipo: "calc",
    campos: [["izq", "Izquierda (reps)", "25"], ["der", "Derecha (reps)", "28"]],
    que: "Cuántas elevaciones de talón seguidas hace a una pierna hasta la fatiga. Mide la capacidad del gemelo y el sóleo; clave en tobillo, Aquiles y carrera.",
    proto: ["De pie a una pierna en el borde de un escalón, dedos de la mano apoyados en la pared solo para el equilibrio.", "Sube lo más alto posible y baja controlado al ritmo de un metrónomo (1 rep cada 2 s).", "Termina cuando no puede mantener el ritmo o la altura.", "Hazlo en las dos piernas; empieza por la sana."],
    calc: d => { if (d.izq == null && d.der == null) return { err: "algún lado" }; const out = [];
      ["izq", "der"].forEach(l => { if (d[l] != null) out.push({ n: d[l] >= 25 ? "ok" : "warn", txt: `${l === "izq" ? "Izquierda" : "Derecha"}: ${fmt(d[l], 0)} reps${d[l] < 25 ? " (por debajo de ~25: capacidad reducida)" : ""}` }); });
      return { valor: Math.min(...[d.izq, d.der].filter(x => x != null)), izq: d.izq, der: d.der, out }; } },
  { k: "hombro_rot", n: "Rotación externa e interna de hombro (dinamómetro)", g: "iso", u: "N", tipo: "calc", lsi: LSI_STD,
    campos: [["er_izq", "RE izquierda (N)", "120"], ["er_der", "RE derecha (N)", "130"], ["ir_izq", "RI izquierda (N)", "170"], ["ir_der", "RI derecha (N)", "180"]],
    que: "Fuerza isométrica de los rotadores del hombro. Mira dos cosas: que los dos hombros estén igualados y que la rotación externa no sea mucho más débil que la interna (ratio RE/RI ≥ 0,66).",
    proto: ["Sentado o de pie, codo a 90° pegado al cuerpo (o a 90° de abducción si su deporte es por encima de la cabeza; anota la posición en Notas).", "Dinamómetro en la muñeca. 3 intentos de 3–5 s con 30–60 s de pausa; se anota el mejor.", "Misma posición en cada medición."],
    calc: d => { if (d.er_izq == null && d.er_der == null) return { err: "la rotación externa" }; const out = [];
      ["izq", "der"].forEach(l => { const er = d["er_" + l], ir = d["ir_" + l]; if (er && ir) { const r = er / ir; out.push({ n: r >= 0.66 ? "ok" : "warn", txt: `Ratio RE/RI ${l === "izq" ? "izquierdo" : "derecho"}: ${fmt(r, 2)}${r < 0.66 ? " (< 0,66: rotadores externos débiles)" : ""}` }); } });
      if (d.er_izq && d.er_der) { const a = Math.round(100 * Math.min(d.er_izq, d.er_der) / Math.max(d.er_izq, d.er_der)); out.push({ n: semaf(a, LSI_STD), txt: `Simetría de rotación externa ${a} %` }); }
      return { valor: Math.max(d.er_izq || 0, d.er_der || 0), izq: d.er_izq, der: d.er_der, out }; } },
  { k: "mcgill", n: "Resistencia del tronco (tests de McGill)", g: "mov", u: "s", tipo: "calc",
    campos: [["flex", "Flexores (s)", "120"], ["ext", "Extensores · Biering-Sørensen (s)", "150"], ["lat_izq", "Plancha lateral izquierda (s)", "90"], ["lat_der", "Plancha lateral derecha (s)", "95"]],
    que: "Cuánto aguanta cada cara del tronco. Más que los segundos, importan los equilibrios entre ellas: un desequilibrio se asocia a dolor lumbar.",
    proto: ["Flexores: sentado con el tronco a 60° apoyado en una cuña, se retira el apoyo y se mantiene.", "Extensores (Biering-Sørensen): tumbado boca abajo con la cadera en el borde de la camilla, tronco en el aire y horizontal.", "Planchas laterales: sobre el codo y los pies, cadera alta.", "Se para el crono cuando pierde la posición. Pausa de 5 min entre tests."],
    calc: d => { if (!d.flex || !d.ext) return { err: "flexores y extensores" }; const out = []; let ok = true; const fe = d.flex / d.ext; if (fe >= 1) ok = false;
      out.push({ n: fe < 1 ? "ok" : "warn", txt: `Flexores / extensores ${fmt(fe, 2)} (objetivo < 1,0)` });
      if (d.lat_izq && d.lat_der) { const lr = d.lat_der / d.lat_izq; if (Math.abs(1 - lr) > 0.05) ok = false; out.push({ n: Math.abs(1 - lr) <= 0.05 ? "ok" : "warn", txt: `Lateral derecha / izquierda ${fmt(lr, 2)} (objetivo 0,95–1,05)` }); const le = Math.max(d.lat_izq, d.lat_der) / d.ext; if (le >= 0.75) ok = false; out.push({ n: le < 0.75 ? "ok" : "warn", txt: `Lateral / extensores ${fmt(le, 2)} (objetivo < 0,75)` }); }
      return { valor: d.ext, out, ok, okTxt: ok ? "ratios en rango" : "algún ratio fuera de rango" }; } },
];
/* ---- Tests de tobillo, hombro y tronco (para los protocolos de readaptación) ---- */
TCALC_R.forEach(t => { const i = TCAT.findIndex(x => x.k === t.k); if (i >= 0) TCAT[i] = t; else TCAT.push(t); TC[t.k] = t; });
Object.assign(FASES_EX, { a1: "Tobillo · Protección", a2: "Tobillo · Movilidad y fuerza", a3: "Tobillo · Control y pliometría", a4: "Tobillo · Retorno", h1: "Hombro · Isométrico", h2: "Hombro · Manguito y escápula", h3: "Hombro · Fuerza por encima de la cabeza", h4: "Hombro · Potencia y gesto", b1: "Lumbar · Calmar y mover", b2: "Lumbar · Control del tronco", b3: "Lumbar · Fuerza global", b4: "Lumbar · Retorno", g4: "General · Retorno" });

/* criterios automáticos nuevos */
const autoWblt = maxDif => ts => { const x = lastTest(ts, "wblt"); if (!x || x.izq == null || x.der == null) return null; const d = Math.abs(x.izq - x.der); return { ok: d < maxDif, txt: `Lunge test: ${fmt(x.izq, 1)} / ${fmt(x.der, 1)} cm · diferencia ${fmt(d, 1)} cm (${fdate(x.fecha)})` }; };
const autoMcgill = ts => { const x = lastTest(ts, "mcgill"); if (!x || !x.datos) return null; const r = TC.mcgill.calc(x.datos); if (r.err) return null; return { ok: !!r.ok, txt: `McGill: ${r.okTxt} (${fdate(x.fecha)})` }; };
const autoRatioHombro = thr => ts => { const x = lastTest(ts, "hombro_rot"); if (!x || !x.datos) return null; const d = x.datos; const af = x.afectado || (d.er_izq <= d.er_der ? "izq" : "der"); const er = d["er_" + af], ir = d["ir_" + af]; if (!er || !ir) return null; const r = er / ir; return { ok: r >= thr, txt: `RE/RI ${fmt(r, 2)} en el hombro ${af === "izq" ? "izquierdo" : "derecho"} (${fdate(x.fecha)})` }; };

Object.assign(PROTOS, {
  tobillo: { n: "Esguince lateral de tobillo", fuente: "Consenso ROAST (Delahunt 2018), guía clínica de Vuurberg (2018) y modelo carga-capacidad (Tema 1)", fases: [
    { n: "Protección y carga precoz", dur: "0 – 7 días", obj: ["Controlar dolor y edema (PEACE & LOVE)", "Cargar peso cuanto antes, según tolerancia", "Mantener la movilidad del tobillo", "Activar los peroneos sin dolor"], ej: ["Marcha con apoyo progresivo (ortesis o vendaje si hay inestabilidad)", "Movilidad activa en todos los planos sin dolor", "Isométricos de eversión", "Bici estática y trabajo del resto del cuerpo"], exs: ["Eversión con banda elástica"],
      crit: [{ id: "carga", t: "Camina sin cojear con carga completa", tc: "Caminas sin cojear" }, { id: "nrs3", t: "Dolor ≤ 3/10 en las actividades diarias", tc: "Dolor de 3 o menos en el día a día" }, { id: "edema", t: "Edema en descenso", tc: "La hinchazón está bajando" }] },
    { n: "Movilidad y fuerza", dur: "1 – 3 semanas", obj: ["Recuperar la dorsiflexión completa", "Fuerza de peroneos y tríceps sural", "Equilibrio a una pierna"], ej: ["Dorsiflexión rodilla a la pared 2–3 × 15", "Elevación de talones bilateral → unilateral", "Eversión con banda 3 × 15", "Equilibrio monopodal 3–5 × 30 s"], exs: ["Dorsiflexión rodilla a la pared", "Elevación de talones unilateral", "Eversión con banda elástica", "Equilibrio monopodal (progresión)", "Elevación de gemelos HSR (3-1-3)"],
      crit: [{ id: "wblt", t: "Lunge test: diferencia entre tobillos < 2 cm", tc: "Doblas los dos tobillos casi igual", auto: autoWblt(2) }, { id: "heel80", t: "Elevaciones de talón a una pierna: LSI ≥ 80 %", tc: "Subes de puntillas a una pierna casi igual con las dos", auto: autoLsi(["heelraise"], 80) }, { id: "eq30", t: "Equilibrio a una pierna 30 s sin apoyo, ojos abiertos", tc: "Aguantas 30 s a una pierna" }] },
    { n: "Control neuromuscular y pliometría", dur: "3 – 6 semanas", obj: ["Equilibrio dinámico", "Tolerar saltos y aterrizajes", "Cambios de dirección controlados"], ej: ["Y-balance y equilibrio con perturbaciones", "Saltos bilaterales → a una pierna", "Aterrizajes estables (step-off & stick)", "Desplazamientos laterales con frenada"], exs: ["Mini Y-balance", "Pogo jumps", "Step-off & stick (cajón bajo)", "Lateral step-off & stick", "Lateral shuffle + frenada 45°"],
      crit: [{ id: "ybal", t: "Y-balance: diferencia anterior ≤ 4 cm", tc: "Equilibrio dinámico igual en las dos piernas", auto: ts => { const x = lastTest(ts, "ybal"); if (!x || !x.datos) return null; const a = num(x.datos.ant_izq), b = num(x.datos.ant_der); if (a == null || b == null) return null; return { ok: Math.abs(a - b) <= 4, txt: `Y-balance anterior: ${fmt(Math.abs(a - b), 1)} cm de diferencia (${fdate(x.fecha)})` }; } }, { id: "heel90", t: "Elevaciones de talón: LSI ≥ 90 %", tc: "Puntillas a una pierna igual con las dos", auto: autoLsi(["heelraise"], 90) }, { id: "hop90", t: "Single hop LSI ≥ 90 %", tc: "Saltas casi igual con las dos piernas", auto: autoLsi(["hop_single"], 90) }] },
    { n: "Retorno al deporte", dur: "6 semanas +", obj: ["Sprint, cambios de dirección y gestos del deporte", "Volver primero a entrenar, luego a competir y después a rendir (Ardern 2016)", "Mantener el trabajo de equilibrio como prevención"], ej: ["Sprint progresivo y cambios de dirección reactivos", "Gestos específicos con volumen progresivo", "Programa neuromuscular ≥ 2–3 veces por semana durante al menos un año"], exs: ["Drop jump", "Sprint progresivo (50 → 100 %)", "Calentamiento neuromuscular preventivo", "Isoinercial · caos controlado"],
      crit: [{ id: "hops95", t: "Hop tests (single, triple y side) LSI > 95 %", tc: "Saltos a una pierna igualados", auto: autoLsi(["hop_single", "hop_triple", "hop_side"], 95) }, { id: "inest", t: "Sin dolor ni sensación de que el tobillo «se va»", tc: "El tobillo no te falla" }, { id: "dep", t: "Entrenamientos completos del deporte sin síntomas", tc: "Entrenas tu deporte con normalidad" }] }] },
  hombro: { n: "Hombro doloroso (manguito rotador)", fuente: "Modelo de carga progresiva del manguito (Littlewood 2015; Cools 2015) y modelo carga-capacidad (Tema 1)", fases: [
    { n: "Calmar e isométricos", dur: "Según irritabilidad (1 – 3 semanas)", obj: ["Reducir la irritabilidad sin dejar de cargar", "Isométricos analgésicos", "Movilidad sin dolor", "Explicar que el dolor no significa daño"], ej: ["Isométricos de rotación externa y abducción 5 × 30–45 s", "Control escapular", "Movilidad activa-asistida sin dolor", "Evitar temporalmente lo que dispara el dolor (no todo)"], exs: ["Isométrico de rotación externa de hombro"],
      crit: [{ id: "nrs3", t: "Dolor en reposo ≤ 3/10 y sin dolor nocturno", tc: "Poco dolor en reposo y duermes bien" }, { id: "r24", t: "Los isométricos no aumentan los síntomas a las 24 h", tc: "Los ejercicios no te dejan peor al día siguiente" }] },
    { n: "Manguito y escápula", dur: "2 – 6 semanas", obj: ["Fuerza del manguito rotador", "Control y fuerza escapular", "Rango activo completo"], ej: ["Rotación externa con banda y en decúbito lateral 3 × 12–15", "Y-T-W en prono", "Remos con retracción escapular", "Dolor durante el ejercicio ≤ 3–4/10 aceptable si se calma en 24 h"], exs: ["Rotación externa con banda", "Rotación externa en decúbito lateral", "Y-T-W en prono"],
      crit: [{ id: "er80", t: "Fuerza de rotación externa LSI ≥ 80 %", tc: "Rotación externa casi igual en los dos hombros", auto: autoLsi(["hombro_rot"], 80) }, { id: "rom", t: "Elevación activa completa sin arco doloroso", tc: "Subes el brazo del todo sin dolor" }] },
    { n: "Fuerza por encima de la cabeza", dur: "4 – 8 semanas", obj: ["Empujes y tirones verticales", "Fuerza en la posición del gesto (90° de abducción)", "Volumen e intensidad progresivos"], ej: ["Press landmine → press militar", "Dominadas asistidas → dominadas", "Rotación externa a 90° de abducción", "Progresión de carga semanal ≤ 10 %"], exs: ["Press landmine unilateral", "Rotación externa a 90° de abducción", "Rotación externa con banda"],
      crit: [{ id: "er90", t: "Rotación externa LSI ≥ 90 %", tc: "Rotación externa igualada", auto: autoLsi(["hombro_rot"], 90) }, { id: "ratio", t: "Ratio rotación externa / interna ≥ 0,66", tc: "Equilibrio de fuerza en el hombro", auto: autoRatioHombro(0.66) }, { id: "oh", t: "Tolera trabajo por encima de la cabeza sin dolor a las 24 h", tc: "Puedes empujar por encima de la cabeza sin molestias" }] },
    { n: "Potencia y gesto", dur: "Hasta el alta", obj: ["Potencia y ciclo estiramiento-acortamiento", "Gesto del deporte (golpeo, lanzamiento, agarre)", "Mantenimiento preventivo"], ej: ["Lanzamientos de balón medicinal", "Pliometría de tren superior", "Gesto del deporte con volumen progresivo"], exs: ["Lanzamiento de balón medicinal contra la pared", "Rotación externa a 90° de abducción"],
      crit: [{ id: "gesto", t: "Gesto del deporte sin dolor ni pérdida de rendimiento", tc: "Haces tu gesto deportivo sin dolor" }, { id: "dep", t: "Deporte completo sin reactivación a las 24–48 h", tc: "Vuelves a tu deporte sin que vuelva el dolor" }] }] },
  lumbar: { n: "Dolor lumbar inespecífico", fuente: "Guías clínicas (ejercicio y educación, sin reposo prolongado), McGill «Big 3» y modelo carga-capacidad (Tema 1)", fases: [
    { n: "Calmar y moverse", dur: "1 – 2 semanas", obj: ["Mantenerse activo: el reposo prolongado empeora el pronóstico", "Educar: dolor no es igual a daño", "Encontrar posiciones y movimientos tolerables", "Caminar a diario"], ej: ["Paseos de 10–30 min", "Movilidad suave en rangos cómodos", "Respiración diafragmática", "«Big 3» de McGill en versión suave"], exs: ["McGill curl-up", "Plancha lateral (side plank)", "Bird dog"],
      crit: [{ id: "nrs3", t: "Dolor ≤ 3/10 en las actividades diarias", tc: "Dolor de 3 o menos en el día a día" }, { id: "anda", t: "Camina 20–30 min sin empeorar", tc: "Caminas media hora sin que empeore" }] },
    { n: "Control y resistencia del tronco", dur: "2 – 4 semanas", obj: ["Resistencia de la musculatura del tronco", "Control de la columna con movimientos de brazos y piernas", "Equilibrio entre flexores, extensores y laterales"], ej: ["«Big 3» en series descendentes", "Dead bug, Pallof press", "Bisagra de cadera sin carga"], exs: ["McGill curl-up", "Plancha lateral (side plank)", "Bird dog", "Dead bug", "Pallof press caminando"],
      crit: [{ id: "mcgill", t: "Tests de McGill con ratios equilibrados", tc: "Tu tronco aguanta igual por delante, detrás y a los lados", auto: autoMcgill }, { id: "nrs2", t: "Ejercicios del tronco sin aumento de síntomas", tc: "Los ejercicios no te dan dolor" }] },
    { n: "Fuerza global", dur: "4 – 8 semanas", obj: ["Volver a cargar: bisagra, sentadilla, transporte", "Confianza con carga", "Progresión semanal controlada"], ej: ["Peso muerto rumano progresivo", "Sentadilla goblet", "Paseo del granjero y suitcase carry", "Carga semanal con subidas ≤ 10 %"], exs: ["Peso muerto rumano con mancuernas", "Sentadilla goblet", "Paseo del granjero (farmer carry)"],
      crit: [{ id: "bisagra", t: "Bisagra de cadera con carga moderada y buena técnica, sin dolor", tc: "Haces peso muerto rumano sin dolor" }, { id: "r24", t: "Sin aumento de síntomas a las 24 h tras las sesiones de fuerza", tc: "Al día siguiente no estás peor" }] },
    { n: "Retorno y mantenimiento", dur: "Hasta el alta", obj: ["Actividad y deporte completos", "Potencia y gestos rápidos", "Mantener el ejercicio como prevención de recaídas"], ej: ["Ejercicios de potencia y gesto del deporte", "Rutina de mantenimiento del tronco 2–3 veces por semana"], exs: ["Pallof press caminando", "Paseo del granjero (farmer carry)", "Sprint progresivo (50 → 100 %)"],
      crit: [{ id: "act", t: "Actividad y deporte completos sin dolor", tc: "Haces todo con normalidad" }, { id: "tsk", t: "Sin miedo al movimiento (TSK ≤ 18)", tc: "No tienes miedo a moverte", auto: autoVal("tsk", v => v <= 18) }] }] },
  generico: { n: "Otra lesión (progresión por criterios)", fuente: "Modelo carga-capacidad (Tema 1) y continuo de retorno de Ardern (2016)", fases: [
    { n: "Protección", dur: "Según tejido", obj: ["Proteger el tejido sin inmovilizar más de lo necesario", "Controlar dolor e inflamación", "Mantener la condición del resto del cuerpo"], ej: ["Isométricos sin dolor", "Movilidad tolerable", "Trabajo cardiovascular y de las zonas sanas"], exs: [],
      crit: [{ id: "nrs3", t: "Dolor en reposo ≤ 3/10", tc: "Poco dolor en reposo" }, { id: "alta", t: "Visto bueno del médico o fisio para cargar", tc: "Tu médico o fisio te da el visto bueno" }] },
    { n: "Recuperar la capacidad", dur: "Semanas", obj: ["Rango de movimiento completo", "Fuerza > 80 % del lado sano", "Tolerancia a la carga diaria"], ej: ["Fuerza progresiva (isométrico → isotónico)", "Rango completo", "Regla de 24 h: los síntomas vuelven a su nivel al día siguiente"], exs: [],
      crit: [{ id: "rom", t: "Rango de movimiento completo", tc: "Te mueves con todo el rango" }, { id: "f80", t: "Fuerza > 80 % del lado sano", tc: "Fuerza por encima del 80 % del otro lado" }] },
    { n: "Capacidad específica", dur: "Semanas", obj: ["Velocidad, potencia y resistencia que pide el deporte", "Fuerza > 90 % del lado sano"], ej: ["Pliometría y velocidad progresivas", "Gestos del deporte con volumen controlado"], exs: ["Pogo jumps", "Sprint progresivo (50 → 100 %)"],
      crit: [{ id: "f90", t: "Fuerza > 90 % del lado sano", tc: "Fuerza igualada" }, { id: "gesto", t: "Gestos rápidos sin dolor", tc: "Movimientos rápidos sin dolor" }] },
    { n: "Retorno al deporte", dur: "Hasta el alta", obj: ["Vuelta a la participación → al deporte → al rendimiento", "Carga semanal sin picos (ACWR 0,8–1,3)"], ej: ["Entrenamiento normal progresivo", "Programa preventivo de mantenimiento"], exs: ["Calentamiento neuromuscular preventivo"],
      crit: [{ id: "dep", t: "Entrena el deporte completo sin síntomas", tc: "Entrenas con normalidad" }, { id: "conf", t: "Confianza para competir", tc: "Te sientes preparado para competir" }] }] },
});
// Qué protocolo encaja con cada lesión del historial
function protoDeLesion(l) {
  if (!l) return ""; const r = (l.region || "").toLowerCase();
  if (l.tipo === "tendinosa" || /tendón|tendon/.test(r)) return "tendon";
  if (/lca|menisco/.test(r) || l.tipo === "meniscal") return "lca";
  if (/tobillo/.test(r)) return "tobillo";
  if (/hombro|manguito/.test(r)) return "hombro";
  if (/lumbar/.test(r)) return "lumbar";
  if (l.tipo === "muscular") return "muscular";
  return "generico";
}
// Prevención recomendada según la zona lesionada (ejercicios de la librería con ficha)
const PREV_ZONA = [
  [/isquio/i, ["Nordic hamstring curl", "Sliding leg curl", "Sprint progresivo (50 → 100 %)"], "El Nordic reduce las lesiones de isquios en torno a la mitad cuando se mantiene en el tiempo."],
  [/aductor|pubalgia|ingle/i, ["Copenhagen plank"], "El programa Copenhagen reduce las lesiones de ingle en deportes de pivote."],
  [/gemelo|sóleo|aquiles/i, ["Elevación de talones unilateral", "Elevación de gemelos HSR (3-1-3)", "Isométrico de sóleo (rodilla flexionada)"], "Mantén la capacidad del tríceps sural y progresa la carga de carrera sin picos."],
  [/cuádriceps|rotuliano|patelofemoral/i, ["Spanish squat", "Sentadilla HSR (3-1-3)", "Decline squat (25°)"], "Fuerza de cuádriceps mantenida y control de los saltos."],
  [/lca|menisco|colateral|rodilla/i, ["Calentamiento neuromuscular preventivo", "Step-off & stick (cajón bajo)", "Nordic hamstring curl"], "Los programas neuromusculares (tipo FIFA 11+) reducen las lesiones de LCA; tras una reconstrucción, el riesgo de nueva rotura es alto los primeros 2 años."],
  [/tobillo/i, ["Equilibrio monopodal (progresión)", "Eversión con banda elástica", "Mini Y-balance"], "El trabajo de equilibrio 3 veces por semana reduce las recaídas del esguince."],
  [/hombro/i, ["Rotación externa con banda", "Y-T-W en prono", "Rotación externa a 90° de abducción"], "Mantener la fuerza de rotación externa y el control escapular, sobre todo en deportes por encima de la cabeza."],
  [/lumbar/i, ["McGill curl-up", "Plancha lateral (side plank)", "Bird dog"], "Mantén el trabajo de tronco y de fuerza global 2–3 veces por semana."],
  [/cadera/i, ["Copenhagen plank", "Clamshell con banda", "Lateral walk con banda"], "Fuerza de abductores y aductores de cadera."],
];
function prevZona(l) { const p = PREV_ZONA.find(([re]) => re.test(l.region || "")); return p ? { exs: p[1], txt: p[2] } : null; }

function contraindicaciones(r) {
  const o = r.opciones || {}; const xs = [];
  if (r.protocolo === "tendon") {
    if (o.loc === "insercional") xs.push("Insercional: NO Alfredson con dorsiflexión ni bajar el talón por debajo del escalón; NO estiramientos agresivos de gemelo (comprimen la inserción).");
    if (o.irrit === "alta") xs.push("Irritabilidad alta: NO excéntrico en fase aguda ni estiramientos agresivos. Reducir la carga, no eliminarla.");
    if (o.fase_t === "degenerativa") xs.push("Degenerativa: riesgo de rotura. Isométrico al 60–70 % y excéntrico suave (30–50 % 1RM, RIR > 5); no progresar rápido a la carga elástica.");
    xs.push("Progresar la carga semanal no más de un 10 % (mejor 5 %) y evitar picos (ACWR > 1,5).");
  }
  if (r.protocolo === "lca") {
    if (o.sutura) xs.push("Sutura meniscal: restringir el rango a 0–60/75° las primeras 2–3 semanas y evitar flexión profunda con carga hasta que lo autorice el cirujano.");
    if (o.plastia) xs.push("Plastia extraarticular: progresión conservadora en pivotes y cambios de dirección.");
    xs.push("BFR contraindicado en trombosis activa o insuficiencia arterial periférica. NMES y BFR, con el fisio.");
  }
  if (r.protocolo === "tobillo") xs.push("Si no puede apoyar 4 pasos tras la lesión o hay dolor a la palpación del maléolo o la base del 5.º metatarsiano (reglas de Ottawa), derivar para descartar fractura.", "Más de 2–3 esguinces o sensación de que el tobillo «se va»: posible inestabilidad crónica, valorar con el fisio.");
  if (r.protocolo === "hombro") xs.push("Pérdida brusca de fuerza tras un traumatismo, dolor nocturno intenso o hormigueo en el brazo: derivar a médico o fisio.", "Dolor durante el ejercicio ≤ 3–4/10 aceptable si a las 24 h vuelve a su nivel habitual.");
  if (r.protocolo === "lumbar") xs.push("Señales de alarma, derivar al médico (urgente si hay pérdida de control de esfínteres o anestesia en la zona del sillín): dolor nocturno que no cambia con la postura, fiebre, pérdida de peso sin explicación, antecedente de cáncer, traumatismo importante, pérdida de fuerza o sensibilidad en las piernas.", "Dolor irradiado por debajo de la rodilla: valoración del fisio o médico antes de cargar.");
  if (r.protocolo === "generico") xs.push("Seguir las restricciones del médico o fisio. Progresar por criterios y con la regla de 24 h.");
  if (r.protocolo === "muscular") xs.push("No progresar por calendario: la biología marca el ritmo. Evitar estiramientos agresivos y sprint antes de la Fase 4.");
  return xs;
}
function critEstado(r, fi, c, ts) {
  const k = `${fi}.${c.id}`; const man = (r.criterios || {})[k] || {};
  const au = c.auto ? c.auto(ts) : c.autoR ? c.autoR(r) : null;
  const ok = man.auto ? !!(au ? au.ok : man.ok) : man.ok === true || (man.ok !== false && au && au.ok);
  return { k, ok, man, au };
}
async function tabReadapt(c) {
  const [rs, ts, wl] = await Promise.all([q(sb.from("readaptaciones").select("*").eq("client_id", c.id).order("inicio", { ascending: false })), q(sb.from("tests").select("*").eq("client_id", c.id)), q(sb.from("wellness").select("fecha,molestia_zona,molestia_0a10").eq("client_id", c.id).gte("fecha", addDays(today(), -42)).order("fecha")).catch(() => [])]);
  S.coach.raWell = wl;
  S.coach.readapt = rs; S.coach.tests = ts;
  // los criterios que ya se cumplen según los tests se guardan, para que el cliente también los vea
  for (const r of rs.filter(x => x.estado !== "alta")) { const P = PROTOS[r.protocolo]; if (!P) continue; const fi = Math.min(r.fase || 0, P.fases.length - 1); const cr = { ...(r.criterios || {}) }; let ch = false;
    P.fases[fi].crit.forEach(c => { const k = `${fi}.${c.id}`; const au = c.auto ? c.auto(ts) : c.autoR ? c.autoR(r) : null; const m = cr[k]; if (au && (!m || m.auto) && (!m || m.ok !== au.ok)) { cr[k] = { ok: au.ok, auto: true, fecha: today() }; ch = true; } });
    if (ch) { r.criterios = cr; q(sb.from("readaptaciones").update({ criterios: cr }).eq("id", r.id)).catch(() => { }); } }
  const act = rs.filter(r => r.estado !== "alta"), alta = rs.filter(r => r.estado === "alta");
  const les = ((c.ficha || {}).lesiones || []).filter(l => l.estado !== "recuperada");
  const nuevo = `<form id="f-readnew" class="card" style="display:flex;flex-direction:column;gap:10px"><h2>${act.length ? "Abrir otro proceso" : "Abrir un proceso de readaptación"}</h2>
    <div class="grid3"><div class="f"><label>Protocolo</label><select name="protocolo" id="ra-proto">${Object.entries(PROTOS).map(([k, p]) => `<option value="${k}">${esc(p.n)}</option>`).join("")}</select></div>
    <div class="f"><label>Lesión del historial</label><select name="lesion" data-act-change="ra-les"><option value="">—</option>${les.map(l => `<option value="${esc(l.id)}">${esc(lesTxt(l))}</option>`).join("")}</select></div>
    <div class="f"><label>Inicio</label><input type="date" name="inicio" value="${today()}"></div></div>
    <p class="tiny muted" style="margin:0">La progresión se basa en criterios funcionales, no en días del calendario. ${les.length ? "" : "Puedes registrar primero la lesión en Información › Historial lesional."}</p>
    <div class="row"><span class="grow"></span><button class="btn pri">Abrir proceso</button></div></form>`;
  return `${act.map(r => readaptCard(r, ts, c)).join("")}${nuevo}${alta.length ? `<details class="card"><summary><b>Procesos cerrados (${alta.length})</b></summary><div class="list" style="margin-top:8px">${alta.map(r => `<div class="it" style="cursor:default"><span><b>${esc(r.titulo)}</b><br><span class="tiny muted">${esc(PROTOS[r.protocolo].n)} · ${esc(fdate(r.inicio))} → alta ${esc(fdate((r.historial || []).slice(-1)[0]?.hasta || r.updated_at?.slice(0, 10) || ""))}</span></span><button class="btn sm ghost" data-act="ra-reabrir" data-id="${esc(r.id)}">Reabrir</button></div>`).join("")}</div></details>` : ""}`;
}
function readaptCard(r, ts, c) {
  const P = PROTOS[r.protocolo]; const F = P.fases; const fi = Math.min(r.fase, F.length - 1); const f = F[fi]; const o = r.opciones || {};
  const est = f.crit.map(cr => ({ cr, ...critEstado(r, fi, cr, ts) })); const pend = est.filter(e => !e.ok).length;
  const sem = Math.floor(daysBetween(r.inicio, today()) / 7), semF = Math.floor(daysBetween(r.fase_desde || r.inicio, today()) / 7);
  const ci = contraindicaciones(r);
  const opts = r.protocolo === "tendon" ? `<div class="grid3"><div class="f"><label>Zona</label><select data-act-change="ra-opt" data-id="${esc(r.id)}" data-k="zona">${[["", "—"], ["rotuliano", "Rotuliano"], ["aquiles", "Aquíleo"], ["otro", "Otro"]].map(([v, l]) => `<option value="${v}" ${o.zona === v ? "selected" : ""}>${l}</option>`).join("")}</select></div><div class="f"><label>Localización</label><select data-act-change="ra-opt" data-id="${esc(r.id)}" data-k="loc">${[["", "—"], ["media", "Porción media"], ["insercional", "Insercional"]].map(([v, l]) => `<option value="${v}" ${o.loc === v ? "selected" : ""}>${l}</option>`).join("")}</select></div><div class="f"><label>Irritabilidad</label><select data-act-change="ra-opt" data-id="${esc(r.id)}" data-k="irrit">${[["", "—"], ["baja", "Baja · dolor > 24 h, bien tolerado"], ["media", "Media · dolor ~4/10 al entrenar"], ["alta", "Alta · dolor > 6/10 que persiste"]].map(([v, l]) => `<option value="${v}" ${o.irrit === v ? "selected" : ""}>${l}</option>`).join("")}</select></div></div>`
    : r.protocolo === "lca" ? `<div class="grid3"><div class="f"><label>Fecha de cirugía</label><input type="date" value="${esc(r.cirugia || "")}" data-act-change="ra-cir" data-id="${esc(r.id)}"></div><label class="small" style="align-self:end"><input type="checkbox" data-act-change="ra-opt" data-id="${esc(r.id)}" data-k="sutura" ${o.sutura ? "checked" : ""}> Sutura meniscal</label><label class="small" style="align-self:end"><input type="checkbox" data-act-change="ra-opt" data-id="${esc(r.id)}" data-k="plastia" ${o.plastia ? "checked" : ""}> Plastia extraarticular</label></div>` : "";
  return `<div class="card ra"><div class="ra-h"><div><h2>${esc(r.titulo)}</h2><span class="tiny muted">${esc(P.n)} · desde ${esc(fdate(r.inicio))} (${sem} sem)${r.cirugia ? ` · cirugía ${esc(fdate(r.cirugia))} (${Math.floor(daysBetween(r.cirugia, today()) / 30.4)} meses)` : ""}</span></div><button class="btn sm ghost" data-act="ra-alta" data-id="${esc(r.id)}" data-confirm="¿Dar de alta este proceso? Quedará en «Procesos cerrados».">Dar de alta</button></div>
  <ol class="ra-steps">${F.map((x, i) => { const h = (r.historial || []).filter(e => e.fase === i).slice(-1)[0]; const d = i === fi ? `desde ${fdate(r.fase_desde || r.inicio, { day: "numeric", month: "short" })}` : h ? `${fdate(h.desde || r.inicio, { day: "numeric", month: "short" })} – ${fdate(h.hasta, { day: "numeric", month: "short" })}` : ""; return `<li class="${i < fi ? "done" : i === fi ? "now" : ""}"><span>${i < fi ? "✓" : i + 1}</span><em>${esc(x.n)}</em>${d ? `<small>${esc(d)}</small>` : ""}</li>`; }).join("")}</ol>
  ${opts}
  <div class="ra-now"><div class="ra-col"><h3>Fase actual · ${esc(f.n)}</h3><p class="tiny muted" style="margin:0 0 6px">Orientativo: ${esc(f.dur || "—")} · lleva ${semF} sem en esta fase</p><b class="small">Objetivos</b><ul class="ra-ul">${f.obj.map(x => `<li>${esc(x)}</li>`).join("")}</ul><b class="small">Contenidos</b><ul class="ra-ul">${f.ej.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
  ${f.exs.length ? `<b class="small">Ejercicios con ficha</b><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${f.exs.map(n => `<button class="chip lnkchip" data-act="ex-info" data-n="${esc(n)}">ⓘ ${esc(n)}</button>`).join("")}</div><button class="btn sm" data-act="ra-prog" data-id="${esc(r.id)}" style="margin-top:10px">Programar una sesión con estos ejercicios</button>` : ""}</div>
  <div class="ra-col"><h3>Criterios para avanzar <span class="cnt ${pend ? "" : "ok"}">${est.length - pend}/${est.length}</span></h3><div class="ra-crit">${est.map(e => `<label class="ra-c ${e.ok ? "ok" : ""}"><input type="checkbox" data-act-change="ra-crit" data-id="${esc(r.id)}" data-k="${esc(e.k)}" ${e.ok ? "checked" : ""}><span><b>${esc(e.cr.t)}</b>${e.au ? `<small class="${e.au.ok ? "okt" : "badt"}">${e.au.ok ? "✓" : "✗"} Según test · ${esc(e.au.txt)}${e.man.ok === false ? " · desmarcado por ti" : ""}</small>` : e.cr.auto || e.cr.autoR ? `<small class="muted">Se rellena solo al registrar el test en Evolución › Tests</small>` : ""}${e.man.fecha ? `<small class="muted">Marcado el ${esc(fdate(e.man.fecha))}</small>` : ""}</span></label>`).join("")}</div>
  ${fi < F.length - 1 ? `<button class="btn ${pend ? "" : "pri"}" data-act="ra-next" data-id="${esc(r.id)}" ${pend ? `data-confirm="Faltan ${pend} criterio(s). La progresión se basa en criterios, no en el calendario. ¿Pasar igualmente a «${esc(F[fi + 1].n)}»?"` : ""}>Pasar a ${esc(F[fi + 1].n)}</button>` : `<button class="btn ${pend ? "" : "pri"}" data-act="ra-alta" data-id="${esc(r.id)}" data-confirm="${pend ? `Faltan ${pend} criterio(s) de alta. ` : ""}¿Dar el alta funcional?">Dar el alta funcional</button>`}${fi > 0 ? ` <button class="btn ghost sm" data-act="ra-prev" data-id="${esc(r.id)}">Volver a la fase anterior</button>` : ""}</div></div>
  ${raDolor(r, c)}
  ${ci.length ? `<div class="ra-ci"><b>⚠ Precauciones</b>${ci.map(x => `<p>${esc(x)}</p>`).join("")}</div>` : ""}
  <div class="grid2"><div class="f"><label>Mensaje para el cliente <span class="tiny muted">(lo ve en su app)</span></label><textarea data-act-change="ra-msg" data-id="${esc(r.id)}" style="min-height:70px" placeholder="Qué toca esta fase y cómo debe sentirse…">${esc(r.mensaje || "")}</textarea></div><div class="f"><label>Notas privadas</label><textarea data-act-change="ra-notas" data-id="${esc(r.id)}" style="min-height:70px">${esc(r.notas || "")}</textarea></div></div>
  <p class="tiny muted" style="margin:0">${esc(P.fuente)}. Las decisiones médicas (diagnóstico, NMES, PRP, cirugía) corresponden al médico o al fisio.</p></div>`;
}
// Seguimiento del dolor: lo que el cliente apunta en el cuestionario diario + modelo de monitorización del dolor
function raDolor(r, c) {
  const w = (S.coach.raWell || []).filter(x => x.molestia_0a10 != null); const l = (((c.ficha || {}).lesiones) || []).find(x => x.id === r.lesion_id);
  const pts = w.map(x => ({ x: x.fecha, y: +x.molestia_0a10 })); const ult = w[w.length - 1]; const max7 = Math.max(-1, ...w.filter(x => x.fecha >= addDays(today(), -7)).map(x => +x.molestia_0a10));
  const est = max7 < 0 ? "" : max7 <= 2 ? "ok" : max7 <= 5 ? "warn" : "bad";
  return `<div class="ra-pain"><div class="row" style="justify-content:space-between;align-items:baseline;gap:8px"><h3 style="margin:0">Dolor</h3>${ult ? `<span class="chip ${est}">Máx. 7 días: ${max7}/10</span>` : ""}</div>
  <div class="semf"><span class="ok"><b>0–2</b> Seguir progresando</span><span class="warn"><b>3–5</b> Aceptable si a las 24 h vuelve a su nivel</span><span class="bad"><b>&gt; 5</b> Reducir la carga</span></div>
  ${pts.length >= 2 ? lineChart(pts, { label: "Molestia (0–10)", yMin: 0, yMax: 10, dec: 0 }) : `<p class="tiny muted" style="margin:0">${pts.length ? `Última molestia apuntada: ${ult.molestia_0a10}/10${ult.molestia_zona ? " en " + esc(ult.molestia_zona) : ""} (${esc(fdate(ult.fecha))}).` : "Aún no ha apuntado molestias."} Para seguirlo a diario, activa «Molestias (zona y dolor)» en su cuestionario diario.</p>`}
  ${l && l.nrs != null ? `<p class="tiny muted" style="margin:4px 0 0">Dolor anotado en la lesión: ${l.nrs}/10.</p>` : ""}</div>`;
}
async function raProg(id) {
  const r = (S.coach.readapt || []).find(x => x.id === id); if (!r) return; const P = PROTOS[r.protocolo]; const f = P.fases[Math.min(r.fase, P.fases.length - 1)]; const lib = await exLib();
  const ejercicios = f.exs.map((n, i) => { const e = lib.find(x => x.nombre === n) || {}; const m = String(e.params || "").match(/(\d+(?:[–-]\d+)?)\s*[×x]\s*([\d–\-+]+(?:\s*(?:s|reps?))?)/); return { bloque: String.fromCharCode(65 + i) + "1", nombre: n, sxr: m ? `${m[1]}x${m[2].trim()}` : "", rir: "", descanso: "", notas: [e.params, e.claves].filter(Boolean).join(" · ").slice(0, 300), prog: "" }; });
  openAsig(null, today(), { titulo: `Readaptación · ${f.n}`, contenido: { objetivo: f.obj[0] || "", ejercicios } });
}
async function raUpd(id, patch, msg) {
  try { await q(sb.from("readaptaciones").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", id)); if (msg) toast(msg); } catch (e) { toast(errMsg(e)); }
}
async function raAction(act, el) {
  const id = el.dataset.id; const r = (S.coach.readapt || []).find(x => x.id === id); if (!r && act !== "ra-new") return;
  const reload = () => { S.coach.keep = true; viewCoachClient(S.coach.cid); };
  if (act === "ra-crit") { const cr = { ...(r.criterios || {}) }; cr[el.dataset.k] = { ok: el.checked, fecha: today() }; r.criterios = cr; await raUpd(id, { criterios: cr }); reload(); }
  if (act === "ra-opt") { const o = { ...(r.opciones || {}) }; o[el.dataset.k] = el.type === "checkbox" ? el.checked : el.value; r.opciones = o; await raUpd(id, { opciones: o }, "Guardado"); reload(); }
  if (act === "ra-cir") { await raUpd(id, { cirugia: el.value || null }, "Guardado"); reload(); }
  if (act === "ra-msg") { await raUpd(id, { mensaje: el.value.trim() }, "Mensaje guardado"); r.mensaje = el.value.trim(); }
  if (act === "ra-notas") { await raUpd(id, { notas: el.value.trim() }, "Notas guardadas"); r.notas = el.value.trim(); }
  if (act === "ra-next" || act === "ra-prev") { const n = r.fase + (act === "ra-next" ? 1 : -1); const h = [...(r.historial || []), { fase: r.fase, desde: r.fase_desde, hasta: today() }]; await raUpd(id, { fase: n, fase_desde: today(), historial: h }, act === "ra-next" ? `Fase: ${PROTOS[r.protocolo].fases[n].n}` : "Fase anterior"); reload(); }
  if (act === "ra-alta") { const h = [...(r.historial || []), { fase: r.fase, desde: r.fase_desde, hasta: today(), alta: true }]; await raUpd(id, { estado: "alta", historial: h }, "Proceso cerrado"); reload(); }
  if (act === "ra-reabrir") { await raUpd(id, { estado: "activa" }, "Proceso reabierto"); reload(); }
}
async function raNew(f) {
  const p = f.protocolo.value; const c = S.coach.c; const l = ((c.ficha || {}).lesiones || []).find(x => x.id === f.lesion.value);
  const opciones = {}; if (l) { if (l.loc) opciones.loc = l.loc; if (l.irrit) opciones.irrit = l.irrit; if (l.fase_t) opciones.fase_t = l.fase_t; if (l.sutura) opciones.sutura = true; if (l.plastia) opciones.plastia = true; if (/rotuliano/i.test(l.region)) opciones.zona = "rotuliano"; if (/aquiles/i.test(l.region)) opciones.zona = "aquiles"; }
  const titulo = l ? lesTxt(l) : PROTOS[p].n;
  try { await q(sb.from("readaptaciones").insert({ client_id: c.id, protocolo: p, lesion_id: l ? l.id : null, titulo, inicio: f.inicio.value || today(), fase_desde: f.inicio.value || today(), cirugia: l && l.cirugia ? l.cirugia : null, opciones, estado: "activa", criterios: {}, historial: [], fase: p === "lca" && l && l.cirugia ? 1 : 0 }));
    if (l && l.estado === "activa") { const ficha = { ...c.ficha, lesiones: c.ficha.lesiones.map(x => x.id === l.id ? { ...x, estado: "readapt" } : x) }; await q(sb.from("clients").update({ ficha }).eq("id", c.id)); }
    toast("Proceso abierto"); S.coach.keep = true; viewCoachClient(c.id); } catch (e) { toast(errMsg(e)); }
}
/* Vista del cliente */
async function readaptHoy() {
  if (S.me.role === "coach") return ""; let rs = []; exLib().catch(() => { });
  try { const { data } = await sb.rpc("mi_readaptacion"); rs = data || []; } catch { return ""; }
  return rs.map(r => { const P = PROTOS[r.protocolo]; if (!P) return ""; const fi = Math.min(r.fase, P.fases.length - 1); const f = P.fases[fi];
    const crit = f.crit.map(cr => ({ cr, ok: ((r.criterios || {})[`${fi}.${cr.id}`] || {}).ok })); const hechos = crit.filter(x => x.ok).length;
    return `<div class="card rac"><div class="row" style="justify-content:space-between;gap:8px"><h2 class="hh">${ICON.readapt}Tu readaptación</h2><span class="chip">${r.protocolo === "lca" ? (fi === 0 ? "Antes de la operación" : `Fase ${fi} de ${P.fases.length - 1}`) : `Fase ${fi + 1} de ${P.fases.length}`}</span></div>
    <p class="small" style="margin:2px 0 8px"><b>${esc(f.n)}</b> · ${esc(r.titulo)}</p>
    <div class="rabar"><i style="width:${Math.round(100 * (fi + hechos / Math.max(1, crit.length)) / P.fases.length)}%"></i></div>
    ${r.mensaje ? `<p class="small" style="margin:10px 0 0;white-space:pre-line">${esc(r.mensaje)}</p>` : ""}
    <details style="margin-top:8px"><summary class="small"><b>Qué buscamos en esta fase</b></summary><ul class="ra-ul">${f.obj.map(x => `<li>${esc(x)}</li>`).join("")}</ul></details>
    <details style="margin-top:4px"><summary class="small"><b>Para pasar a la siguiente (${hechos}/${crit.length})</b></summary><ul class="ra-ul chk">${crit.map(x => `<li class="${x.ok ? "ok" : ""}">${x.ok ? "✓" : "○"} ${esc(x.cr.tc || x.cr.t)}</li>`).join("")}</ul></details>
    ${f.exs.length ? `<details style="margin-top:4px"><summary class="small"><b>Ejercicios de esta fase</b></summary><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${f.exs.map(n => `<button class="chip lnkchip" data-act="ex-info" data-n="${esc(n)}">ⓘ ${esc(n)}</button>`).join("")}</div></details>` : ""}
    <div class="semf sm"><span class="ok"><b>0–2</b> Bien, sigue</span><span class="warn"><b>3–5</b> Vale si mañana estás como siempre</span><span class="bad"><b>&gt; 5</b> Para y avisa a Adrián</span></div>
    <p class="tiny muted" style="margin:6px 0 0">Apunta tus molestias en el cuestionario diario: así Adrián ve cómo responde tu cuerpo a la carga.</p></div>`; }).join("");
}

/* ---- Carga: ACWR (media móvil y EWMA) ---- */
function ewmaSeries(all, load) {
  const la = 2 / (7 + 1), lc = 2 / (28 + 1); let a = 0, c = 0; const out = {};
  all.forEach((d, i) => { const L = load[d] || 0; a = la * L + (1 - la) * a; c = lc * L + (1 - lc) * c; if (i >= 21 && c > 0) out[d] = a / c; });
  return out;
}
function cargaAlertas(load, t, tendon) {
  const sum = (end, n) => { let s = 0; for (let k = 0; k < n; k++) s += load[addDays(end, -k)] || 0; return s; };
  const has = [0, 1, 2, 3].filter(k => sum(addDays(t, -7 * k), 7) > 0).length >= 3; if (!has) return [];
  const a7 = sum(t, 7), p7 = sum(addDays(t, -7), 7), ch = sum(t, 28) / 4; const out = [];
  if (ch > 0 && a7 / ch > 1.5) out.push(`ACWR ${fmt(a7 / ch, 2)}: subida brusca de carga (> 1,5)`);
  const lim = tendon ? 5 : 10; if (p7 > 0 && a7 > p7 * (1 + lim / 100) && a7 - p7 > 150) out.push(`Carga semanal +${Math.round(100 * (a7 / p7 - 1))} % respecto a la anterior (límite ${lim} %${tendon ? " por tendinopatía" : ""})`);
  return out;
}

/* ================= Entrenador: Clientes ================= */
async function viewCoachList() {
  loading("Clientes"); const since = addDays(today(), -6);
  const [cl, wl, wo, as] = await Promise.all([loadClients(), q(sb.from("wellness").select("client_id,fecha,sueno,fatiga,dolor,estres,animo,motivacion,articular").gte("fecha", since)), q(sb.from("workouts").select("client_id,fecha").gte("fecha", since)), q(sb.from("assignments").select("client_id,fecha,hecho,visible,tipo").gte("fecha", since))]);
  const t = today();
  const riesgo = (c, o, wi) => { if (c.estado !== "activo") return null; const a = as.filter(x => x.client_id === c.id && x.visible && x.tipo !== "nota" && x.fecha <= t); const pc = a.length ? a.filter(x => x.hecho).length / a.length : null; const r = [];
    if (!o.length) r.push("sin entrenar en 7 días"); if (wi != null && wi < 2.5) r.push("bienestar bajo"); if (pc != null && pc < 0.5) r.push(`cumplimiento ${Math.round(pc * 100)} %`);
    if (r.length) return ["bad", r.join(" · ")]; const r2 = []; if (pc != null && pc < 0.8) r2.push(`cumplimiento ${Math.round(pc * 100)} %`); if (wi != null && wi < 3) r2.push("bienestar algo bajo");
    return r2.length ? ["warn", r2.join(" · ")] : ["ok", "Todo en orden esta semana"]; };
  const row = c => { const w = wl.filter(x => x.client_id === c.id), o = wo.filter(x => x.client_id === c.id); const wi = avg(w.map(wellIdx).filter(x => x != null)); const hasta = as.filter(x => x.client_id === c.id).map(x => x.fecha).sort().pop();
    return `<tr data-act="go" data-h="c-${esc(encodeURIComponent(c.id))}" style="cursor:pointer"><td><span class="feedn">${avatar(c.nombre, "", c.id)}<span><span class="lnk">${esc(c.nombre)}</span>${(() => { const r = riesgo(c, o, wi); return r ? `<i class="rdot ${r[0]}" title="${esc(cap(r[1]))}" aria-label="${esc(cap(r[1]))}"></i>` : ""; })()}<div class="tiny muted">${c.user_id ? "Usa la app" : "Sin cuenta todavía"}</div></span></span></td><td class="n">${o.length}</td><td class="n">${new Set(w.map(x => x.fecha)).size}/7</td><td class="n">${wi != null ? fmt(wi, 2) : "—"}</td><td>${hasta ? esc(fdate(hasta)) : `<span class="chip bad">Nada</span>`}</td><td>${c.estado !== "activo" ? `<span class="chip">${esc(c.estado)}</span>` : ""}</td></tr>`; };
  shell("Clientes", `<div class="pghead"><h1 class="ptitle">Mis clientes <span class="cnt">${cl.length}</span></h1><span class="grow"></span><button class="btn dark" data-act="new-client"><span class="plus" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M6 2v8M2 6h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>Añadir cliente</button></div><p class="small muted" style="margin:0">Datos de los últimos 7 días</p>
  <div class="card"><div class="tbl"><table class="ctab"><thead><tr><th>Cliente</th><th class="n">Entrenos <small>7 días</small></th><th class="n">Cuestionarios <small>7 días</small></th><th class="n">Bienestar <small>1-5</small></th><th>Planificado hasta</th><th></th></tr></thead><tbody>${cl.map(row).join("") || `<tr><td colspan="6" class="muted">Sin clientes todavía.</td></tr>`}</tbody></table></div></div>${archivadosHTML()}`);
}
function openNewClient() {
  sheet(`<h2>Nuevo cliente</h2><form id="f-newc" style="display:flex;flex-direction:column;gap:10px"><div class="f"><label for="nc-n">Nombre (como lo verá él)</label><input id="nc-n" name="nombre" required></div><div class="f"><label for="nc-e">Email con el que entrará</label><input id="nc-e" name="email" type="email" required></div><div class="f"><label for="nc-o">Objetivo</label><textarea id="nc-o" name="objetivo"></textarea></div><p class="tiny muted" style="margin:0">Al crearla tendrás su código de alta en la pestaña «Cuenta»: se lo das junto con el enlace de la app para que se registre en «Nuevo atleta».</p><button class="btn pri block">Crear</button><button type="button" class="btn ghost" data-act="close">Cancelar</button></form>`);
}
async function saveNewClient(f) {
  const nombre = f.nombre.value.trim(), email = f.email.value.trim().toLowerCase(); let id = slug(nombre.split(" ")[0] + "-" + (nombre.split(" ")[1] || "x").slice(0, 1));
  if (!S.coach.list.length) await loadClients();
  if (S.coach.list.some(c => c.id === id)) id += "-" + Math.random().toString(36).slice(2, 5);
  try { await q(sb.from("clients").insert({ id, nombre, email, ficha: { objetivo: f.objetivo.value.trim() } })); await q(sb.from("plans").insert({ client_id: id })); await bienvenidaAuto(id, nombre); sheet(""); toast("Cliente creado"); S.coach.tabFix = true; S.coach.tab = "cuenta"; location.hash = "c-" + id; }
  catch (e) { toast(errMsg(e)); }
}

/* ================= Entrenador: ficha del cliente ================= */
/* ================= Ficha del cliente en 5 contextos (rediseño 1/12/2026) =================
   Hoy · Programación (Semana · Mes · Readaptación) · Progreso · Nutrición · Ficha. Ver claude/REDISENO_FICHA_CLIENTE.md */
const CTX = [["hoy", "Hoy"], ["prog", "Programación"], ["progreso", "Progreso"], ["nutri", "Nutrición"], ["ficha", "Ficha"]];
const CTX_SUB = { prog: [["semana", "Semana"], ["mes", "Mes"], ["readapt", "Readaptación"]], progreso: [["evo", "Evolución"], ["informes", "Revisiones"], ["cierres", "Cierres"]], ficha: [["info", "Información"], ["inicial", "Cuestionario"], ["cuenta", "Cuenta"]] };
// Nombres de apartado antiguos → contexto y sub-apartado nuevos (enlaces de avisos, Inicio, etc.)
const CTX_OLD = { seg: ["hoy"], plan: ["prog", "mes"], evo: ["progreso", "evo"], informes: ["progreso", "informes"], cierres: ["progreso", "cierres"], readapt: ["prog", "readapt"], info: ["ficha", "info"], inicial: ["ficha", "inicial"], cuenta: ["ficha", "cuenta"], nutri: ["nutri"], semana: ["prog", "semana"], mes: ["prog", "mes"] };
function ctxNorm() { const t = S.coach.tab || "hoy"; const m = CTX_OLD[t]; S.coach.csub = S.coach.csub || {}; if (m) { S.coach.tab = m[0]; if (m[1]) S.coach.csub[m[0]] = m[1]; } if (!CTX.some(c => c[0] === S.coach.tab)) S.coach.tab = "hoy"; return S.coach.tab; }
const ctxSub = k => { const subs = CTX_SUB[k]; if (!subs) return null; const v = (S.coach.csub || {})[k]; return subs.some(s => s[0] === v) ? v : subs[0][0]; };
const subSeg = k => { const subs = CTX_SUB[k]; if (!subs) return ""; const v = ctxSub(k); return `<div class="cxseg" role="tablist">${subs.map(([s, l]) => `<button role="tab" data-act="csub" data-c="${k}" data-t="${s}" aria-selected="${v === s}">${l}</button>`).join("")}</div>`; };

// Cabecera oscura: nombre, perfil y barra del mesociclo con la semana actual
function cxHead(c, pl) {
  const t = today(), b = mesoActual(pl, t), ws = (b && b.semanas) || [], cur = ws.findIndex(w => w.inicio <= t && t <= w.fin);
  const perfil = (c.ficha || {}).perfil && PERFILES[c.ficha.perfil] ? PERFILES[c.ficha.perfil] : "";
  const sal = ((c.ficha || {}).salud || []).filter(s => String(s).startsWith("!")).length;
  const meso = b ? `<div class="cxm"><div class="cxmr"><span>${esc(b.nombre || "Mesociclo")}</span><b>${cur >= 0 ? `Semana ${cur + 1} de ${ws.length}` : ws.length && ws[0].inicio > t ? "Empieza el " + esc(fdate(ws[0].inicio, { day: "numeric", month: "short" })) : "Terminado"}</b></div><div class="cxmw">${ws.map((w, i) => `<button data-act="wk-go" data-w="${monday(w.inicio)}" class="${i < cur ? "d" : i === cur ? "n" : ""}" aria-label="Ver la semana ${i + 1}"></button>`).join("")}</div></div>` : "";
  return `<div class="cxh">${avatar(c.nombre, "lg", c.id)}<div class="grow"><h1>${esc(c.nombre)}</h1><p>${[perfil, c.estado !== "activo" ? cap(c.estado) : "", c.user_id ? "" : "Sin cuenta todavía"].filter(Boolean).map(esc).join(" · ") || "Activo"}${sal ? ` · <span class="cxsal">✚ ${sal} alerta${sal > 1 ? "s" : ""} de salud</span>` : ""}</p></div></div>${meso}`;
}

/* ---- Hoy ---- */
async function cxHoy(c, pl) {
  const t = today(), mon = monday(t), d7 = addDays(t, -6);
  const [as, atr, wo, wl, ws, rp, resp] = await Promise.all([
    q(sb.from("assignments").select("*").eq("client_id", c.id).gte("fecha", mon).lte("fecha", addDays(mon, 6)).order("orden")),
    q(sb.from("assignments").select("id,fecha,titulo,tipo,resultado").eq("client_id", c.id).eq("hecho", false).eq("visible", true).neq("tipo", "nota").gte("fecha", addDays(t, -14)).lt("fecha", t)),
    q(sb.from("workouts").select("*").eq("client_id", c.id).gte("fecha", addDays(t, -35)).order("fecha", { ascending: false })),
    q(sb.from("wellness").select("*").eq("client_id", c.id).gte("fecha", addDays(t, -13)).order("fecha", { ascending: false })),
    q(sb.from("weights").select("fecha,kg").eq("client_id", c.id).gte("fecha", addDays(t, -20)).order("fecha")),
    q(sb.from("reports").select("id,fecha,titular,respuesta,respondido_en").eq("client_id", c.id).order("fecha", { ascending: false }).limit(1)).catch(() => []),
    q(sb.from("assignments").select("id,fecha,titulo,respuesta,hecho_en").eq("client_id", c.id).neq("respuesta", "").not("respuesta", "is", null).gte("fecha", addDays(t, -14)).order("fecha", { ascending: false }).limit(6)).catch(() => [])]);
  S.coach.asig = as;
  // Avisos (los mismos criterios de siempre)
  const ult = wo[0]; const w7 = wl.filter(w => w.fecha >= d7); const wi = avg(w7.map(wellIdx).filter(x => x != null));
  const al = [];
  ((c.ficha || {}).salud || []).filter(x => String(x).startsWith("!")).forEach(x => al.push(["bad", "Salud", String(x).slice(1)]));
  const mol = wl.find(w => w.fecha >= d7 && num(w.molestia_0a10) >= 3); if (mol) al.push([num(mol.molestia_0a10) >= 5 ? "bad" : "warn", `${mol.molestia_zona || "Molestia"} ${mol.molestia_0a10}/10`, relDay(mol.fecha)]);
  const sue = avg(w7.map(w => num(w.sueno_h)).filter(x => x != null)); if (sue != null && sue < 7) al.push(["warn", `Sueño ${fmt(sue, 1)} h`, "de media en 7 días, por debajo de 7 h"]);
  if (wi != null && wi < 2.5) al.push(["warn", "Bienestar bajo", `media de ${fmt(wi, 1)} en 7 días`]);
  const load = {}; wo.forEach(w => { if (w.rpe_sesion != null && w.duracion_min) load[w.fecha] = (load[w.fecha] || 0) + w.rpe_sesion * w.duracion_min; });
  cargaAlertas(load, t, false).forEach(x => al.push(["warn", "Carga", x]));
  if (c.estado === "activo" && (!ult || ult.fecha < addDays(t, -7))) al.push(["warn", "Sin entrenar", ult ? `último entreno ${relDay(ult.fecha)}` : "no hay entrenos registrados"]);
  atr.filter(esSaltada).slice(0, 4).forEach(x => al.push([x.resultado.motivo === "molestia" ? "bad" : "warn", "No lo hizo", `${x.titulo} (${relDay(x.fecha)}) · ${skipTxt(x.resultado)}`]));
  // Mensaje para «Ajustar la próxima sesión»: se copia y se pega en el chat de Claude del cliente
  const next = (await q(sb.from("assignments").select("fecha,titulo").eq("client_id", c.id).eq("tipo", "workout").eq("hecho", false).gte("fecha", t).order("fecha").limit(1)).catch(() => []))[0];
  const msg = next && al.length ? `Ajusta la próxima sesión de ${c.nombre}: «${next.titulo}» del ${fdate(next.fecha, { weekday: "long", day: "numeric", month: "long" })}. Motivo: ${al.map(([, l, x]) => `${l} (${x})`).join("; ")}. Revisa antes sus datos en la app y enséñame la propuesta antes de guardar nada.` : "";
  const vnew = await q(sb.from("tec_videos").select("id,fecha,ejercicio,created_at").eq("client_id", c.id).eq("estado", "nuevo").order("created_at")).catch(() => []);
  const vlist = vnew.length ? `<div class="cxvl">${vnew.map(v => `<button type="button" class="cxvi" data-act="go-sem" data-d="${esc(v.fecha)}"><b>🎥 Vídeo</b> <span>${esc(v.ejercicio)} · ${esc(relTime(v.created_at))}</span><i>Ver ›</i></button>`).join("")}</div>` : "";
  const avisos = `<section class="card cxc"><div class="cxch"><span class="cxi warn">${ICON.warn || "⚠"}</span><h3>Requiere tu atención</h3><span class="cxs">${al.length + vnew.length || "Todo en orden"}</span></div>${vlist}
    ${al.length ? `<div class="cxal">${al.map(([k, l, x]) => `<div class="cxa ${k}"><b>${esc(l)}</b> ${esc(x)}</div>`).join("")}</div>${msg ? `<div class="cxacts"><button class="btn sm" data-act="ajustar" data-msg="${esc(msg)}">Ajustar la próxima sesión</button></div>` : ""}` : (vnew.length ? "" : `<p class="small muted" style="margin:0 16px 14px">No hay nada que requiera tu atención.</p>`)}</section>`;
  // Esta semana: días tocables con su detalle
  const DN = ["L", "M", "X", "J", "V", "S", "D"];
  const vis = as.filter(x => x.visible && x.tipo !== "nota"); const hasta = vis.filter(x => x.fecha <= t), hechas = hasta.filter(x => x.hecho).length;
  const sel = S.coach.hday && S.coach.hday >= mon && S.coach.hday <= addDays(mon, 6) ? S.coach.hday : t;
  const short = x => { const w = String(x || "").split(/[·\-–(]/)[0].trim(); return w.length > 9 ? w.split(" ")[0] : w; };
  const tira = DN.map((n, k) => { const day = addDays(mon, k); const xs = vis.filter(x => x.fecha === day); const w = xs.find(x => x.tipo === "workout") || xs[0]; const libre = wo.find(x => x.fecha === day && !x.assignment_id);
    const done = (xs.length && xs.every(x => x.hecho)) || (!xs.length && libre); const miss = xs.length && !done && day < t;
    return `<button class="cxw${done ? " f" : ""}${miss ? " mis" : ""}${!xs.length && !libre ? " rest" : ""}${day === sel ? " sel" : ""}${day === t ? " hoy" : ""}" data-act="hday" data-d="${day}"><span class="d">${n}${done ? `<i class="okd">✓</i>` : ""}</span><span class="n">${+day.slice(8)}</span><span class="t">${miss ? "No lo hizo" : w ? esc(short(w.titulo)) : libre ? "Libre" : "—"}</span></button>`; }).join("");
  const detalle = day => { const xs = vis.filter(x => x.fecha === day); const w = wo.filter(x => x.fecha === day);
    if (!xs.length && !w.length) return `<div class="cxdd"><p class="small muted" style="margin:0">${esc(cap(fdate(day, { weekday: "long", day: "numeric" })))} · nada programado.</p></div>`;
    return xs.map(x => { const r = w.find(y => y.assignment_id === x.id); const st = r ? sesStats(r) : null;
      const best = r ? Object.values((r.sets || []).filter(s => !esAprox(s) && num(s.kg) != null).reduce((m, s) => { const e = e1rm(s.kg, s.reps, s.rir) || 0; if (!m[s.ejercicio] || e > m[s.ejercicio].e) m[s.ejercicio] = { ...s, e }; return m; }, {})).sort((a, b) => b.e - a.e).slice(0, 3) : [];
      return `<div class="cxdd"><div class="cxddh"><b>${esc(cap(fdate(day, { weekday: "long", day: "numeric" })))} · ${esc(x.titulo)}</b><span class="chip ${x.hecho ? "ok" : day < t ? "bad" : ""}">${x.hecho ? "Hecho" : day < t ? (esSaltada(x) ? "No lo hizo" : "Sin hacer") : "Pendiente"}</span></div>
      ${r ? `<div class="cxdk"><span><b>${r.duracion_min ? r.duracion_min + " min" : "—"}</b>duración</span><span><b>${r.rpe_sesion != null ? r.rpe_sesion + "/10" : "—"}</b>dureza</span><span><b>${st.series}</b>series</span><span><b>${st.vol ? fmt(Math.round(st.vol)) : "—"}</b>kg totales</span></div>
      ${best.map(s => `<div class="cxdx"><span>${esc(s.ejercicio)}</span><b>${fmt(s.kg, 2)} × ${esc(s.reps ?? "?")}</b></div>`).join("")}${r.comentario ? `<p class="cxdc">«${esc(r.comentario)}»</p>` : ""}`
      : x.tipo === "workout" ? `<div class="cxdl">${((x.contenido || {}).ejercicios || []).slice(0, 6).map(e => `<span>${esc(e.nombre)}</span>`).join("")}</div>` : x.respuesta ? `<p class="cxdc">«${esc(x.respuesta)}»</p>` : ""}
      <button class="btn ghost sm" data-act="${x.tipo === "workout" ? "go-sem" : "asig-edit"}" data-id="${esc(x.id)}" data-d="${day}">${x.tipo === "workout" ? "Ver en Programación ›" : "Abrir"}</button></div>`; }).join("") + w.filter(y => !y.assignment_id).map(y => `<div class="cxdd"><div class="cxddh"><b>${esc(y.dia || "Entreno libre")}</b><span class="chip ok">Hecho</span></div><p class="small muted" style="margin:0">Registrado por el cliente sin programar${y.duracion_min ? " · " + y.duracion_min + " min" : ""}</p></div>`).join(""); };
  const kgA = ws.filter(x => x.fecha >= d7).map(x => +x.kg), kgB = ws.filter(x => x.fecha < d7 && x.fecha >= addDays(t, -13)).map(x => +x.kg); const pA = kgA.length ? avg(kgA) : null, pB = kgB.length ? avg(kgB) : null;
  const l7 = Object.entries(load).filter(([d]) => d >= d7).reduce((s, [, v]) => s + v, 0);
  const k = (l, v, sub, cls = "") => `<div class="cxk"><span>${l}</span><b>${v}</b><em class="${cls}">${sub}</em></div>`;
  const semana = `<section class="card cxc"><div class="cxch"><span class="cxi acc">${ICON.cal}</span><h3>Esta semana</h3><span class="cxs">${hasta.length ? `${hechas} de ${hasta.length} hechas` : "nada aún"}</span></div>
    <div class="cxws cxhw">${tira}</div><div id="cx-dd">${detalle(sel)}</div>
    <div class="cxks">${k("Bienestar 7 días", wi != null ? fmt(wi, 1) + "<small>/5</small>" : "—", w7.length ? `${w7.length} de 7 cuestionarios` : "sin cuestionarios", wi == null ? "" : wi >= 3.5 ? "ok-t" : wi < 2.5 ? "bad-t" : "")}${k("Peso medio", pA != null ? fmt(pA, 1) + " kg" : "—", pA != null && pB != null ? `${pA - pB >= 0 ? "+" : ""}${fmt(pA - pB, 1)} kg en 7 días` : "última semana")}${k("Carga 7 días", l7 ? fmt(l7, 0) : "—", "dureza × minutos")}${k("Último entreno", ult ? esc(cap(relDay(ult.fecha))) : "—", ult ? esc(ult.dia || "Entreno") : "sin registros")}</div></section>`;
  S.coach.hdet = Object.fromEntries(DN.map((_, i) => { const day = addDays(mon, i); return [day, detalle(day)]; }));
  // Plegados
  const r = rp[0]; const msgs = [...(r && r.respuesta ? [{ f: (r.respondido_en || r.fecha).slice(0, 10), t: "Su revisión semanal", x: r.respuesta }] : []), ...resp.map(x => ({ f: x.fecha, t: x.titulo, x: x.respuesta }))].sort((a, b) => b.f.localeCompare(a.f)).slice(0, 6);
  const pleg = (id, ico, cls, tit, sum, body) => `<details class="card cxc cxp" data-pl="${id}"${(S.coach.plo || {})[id] ? " open" : ""}><summary class="cxch"><span class="cxi ${cls}">${ico}</span><h3>${tit}</h3><span class="cxs">${sum}</span><span class="wxchev" aria-hidden="true"></span></summary>${body}</details>`;
  return avisos + semana
    + pleg("msg", ICON.t_msg, "blue", "Sus mensajes", msgs.length ? `${msgs.length} reciente${msgs.length > 1 ? "s" : ""}` : "ninguno", msgs.length ? `<div class="cxmsgs">${msgs.map(m => `<div><span class="tiny muted">${esc(cap(relDay(m.f)))} · ${esc(m.t)}</span><p>${esc(m.x)}</p></div>`).join("")}</div>` : `<p class="small muted" style="margin:0 16px 14px">No ha escrito nada en las últimas 2 semanas.</p>`)
    + `<button class="card cxc cxrow" data-act="ctab" data-t="progreso" data-s="evo"><span class="cxi ok">${ICON.evo}</span><h3>Recuperación y carga</h3><span class="chev">›</span></button>`;
}

/* ---- Programación › Semana ---- */
const exEf = e => (e.series || []).filter(s => !esAprox(s));
const effTxt = s => s.rpe != null && s.rpe !== "" ? "RPE " + s.rpe : s.rpe_e != null && s.rpe_e !== "" ? "RPE " + s.rpe_e : s.rir != null && s.rir !== "" ? "RIR " + s.rir : "";
// Notación del entrenador (13/12/2026, apuntes de Carballeira, Tema 4 AFM): «3 × 8 @cargaX #RIR 3 · tempo 2-0-1-0 · descanso 2 min».
// @ = intensidad de carga (kg, %1RM, velocidad o cargaX si la carga es la variable dependiente); # = criterio de esfuerzo (RIR, RPE, VL).
// Xreps cuando las reps son la variable dependiente. Solo se usa en las vistas de Adrián, nunca en las del cliente.
const notaDesc = d => { d = String(d || "").trim(); let m; if (!d) return ""; if ((m = d.match(/^(\d+)'\s*(\d+)(''|"|s)?$/))) return `${m[1]} min ${m[2]} s`; if ((m = d.match(/^(\d+(?:[.,]\d+)?)\s*'$/))) return `${m[1]} min`; if ((m = d.match(/^(\d+)\s*(''|"|s|seg)$/))) return +m[1] >= 60 && +m[1] % 30 === 0 ? `${fmt(+m[1] / 60, 1)} min` : `${m[1]} s`; return d; };
function notaSerie(x, cols, kgRec) {
  const dep = x.dep || serieDep(x, cols || []) || ""; const kg = num(x.kg);
  const reps = dep === "reps" || x.tipo === "amrap" ? "Xreps" : x.tipo === "cluster" && x.cl_n ? `${x.cl_n}×${x.cl_r || "?"}` : `${x.reps || "?"}${udS(x.ud)}`;
  let at = ""; const k2 = kgRec != null ? kgRec : kg; const apx = /aprox|calent|warm/i.test(String(x.tipo || ""));
  if ((cols || []).includes("pct") && x.pct) at = `@${x.pct} %1RM`;
  else if (x.tipo === "backoff" && x.rel && kg == null) at = `@${x.rel} % top set`;
  else if ((cols || []).includes("vel") && x.vel) at = `@VM inicial ${x.vel} m/s`;
  else if (!apx && (dep === "kg" || (kg == null && ((cols || []).includes("kg") || kgRec != null)))) at = `@cargaX${k2 != null ? ` ≈${fmt(k2, 2)} kg` : ""}`;
  else if (k2 != null) at = `@${fmt(k2, 2)} kg`;
  const ef = dep === "ef" ? "" : x.rir != null && x.rir !== "" ? `#RIR ${x.rir}` : x.rpe != null && x.rpe !== "" ? `#RPE ${String(x.rpe).replace(".", ",")}` : x.rpe_e ? `#RPE ${x.rpe_e}` : "";
  const vl = (cols || []).includes("vl") && x.vl ? `#VL${x.vl}` : "";
  return [reps, at, ef || vl].filter(Boolean).join(" ");
}
const NT_TIPO = { top: "top set", backoff: "back-off", drop: "drop set", cluster: "cluster", rp: "rest-pause", myo: "myo-reps", amrap: "reps máx.", iso: "isométrico" };
function notaEj(e, series, kgs) {
  const sr = series || e.series || []; const cols = e.cols || []; if (!sr.length) return [e.sxr, e.rir ? (/^[\d–\-, ]+$/.test(String(e.rir)) ? "#RIR " + e.rir : e.rir) : "", e.descanso ? "descanso " + notaDesc(e.descanso) : ""].filter(Boolean).join(" · ");
  const g = []; let ap = 0; sr.forEach((x, j) => { if (/aprox|calent|warm/i.test(String(x.tipo || ""))) { ap++; return; } const t = notaSerie(x, cols, kgs ? kgs[j] : undefined); const tp = x.tipo && x.tipo !== "normal" ? x.tipo : ""; const l = g[g.length - 1]; if (l && l.t === t && l.tp === tp) l.n++; else g.push({ t, tp, n: 1 }); });
  const cuerpo = g.map(z => `${z.n} × ${z.t}${z.tp && NT_TIPO[z.tp] ? ` (${NT_TIPO[z.tp]})` : ""}`).join(" + ");
  const ws = sr.filter(x => !/aprox|calent|warm/i.test(String(x.tipo || ""))); const ds = [...new Set(ws.map(x => x.desc || "").filter(Boolean))];
  const tempo = e.tempo ? `tempo ${e.tempo}` : ""; const desc = ds.length === 1 ? `descanso ${notaDesc(ds[0])}` : !ds.length && e.descanso ? `descanso ${notaDesc(e.descanso)}` : ds.length > 1 ? `descanso ${ds.map(notaDesc).join("/")}` : "";
  return [(ap ? `${ap} aprox. + ` : "") + cuerpo, tempo, desc].filter(Boolean).join(" · ");
}
function exSum(e) {
  if ((e.series || []).length) return notaEj(e);
  const ef = exEf(e);
  if (ef.length) { const reps = [...new Set(ef.map(s => s.reps).filter(v => v != null && v !== ""))]; const kgs = ef.map(s => num(s.kg)).filter(v => v != null); const eff = [...new Set(ef.map(effTxt).filter(Boolean))];
    return [`${ef.length} × ${reps.join("/") || "?"}`, kgs.length ? `${fmt(Math.max(...kgs), 2)} kg` : "", eff.join(" / ")].filter(Boolean).join(" · "); }
  const rir = String(e.rir || "").trim(); return [e.sxr, rir ? (/^[\d–\-, ]+$/.test(rir) ? "RIR " + rir : rir) : ""].filter(Boolean).join(" · ");
}
const exKg = e => { const v = exEf(e).map(s => num(s.kg)).filter(x => x != null); return v.length ? Math.max(...v) : null; };
const exN = e => exEf(e).length || (num(String(e.sxr || "").split(/[×x]/)[0]) || 0);
function exAvisos(e, i, exs) {
  const out = []; const sr = e.series || [];
  if (sr.some(s => num(s.rir) > 3) || (!sr.length && num(e.rir) > 3)) out.push("Hay un RIR por encima de 3: pautarlo con RPE");
  if (sr.some(s => serieDep(s, e.cols || []))) out.push("Lleva carga, reps y esfuerzo a la vez: sobra la variable dependiente (al cliente no se le enseña la carga)");
  if (sr.some(s => sinEsfuerzo(s, e) && [s.rir, s.rpe, s.rpe_e].some(v => v != null && v !== "")) || (!sr.length && esTestEj(e) && e.rir)) out.push("Lleva RIR o RPE en un test o en una serie al máximo de reps: ahí solo van kilos y reps");
  if (sr.some(s => num(s.kg) != null) && e.prog && e.prog !== "") out.push("Lleva kilos en las series y progresión automática a la vez");
  const esTest = x => /test|3rm|1rm|5rm/i.test(`${x.nombre} ${x.bloque || ""}`);
  if (esTest(e) && exs.slice(0, i).some(x => !esTest(x))) out.push("Es un test y no va el primero de la sesión");
  return out;
}
function exTabla(e, hechos) {
  const sr = e.series || [];
  if (hechos && hechos.length) { const ef = exEf(e);
    return `<table class="cxt"><thead><tr><th>Serie</th><th>Hecho</th><th>Programado</th><th>Esfuerzo</th></tr></thead><tbody>${hechos.map((h, i) => { const p = ef[i]; return `<tr${num(h.kg) != null && p && num(p.kg) != null && num(h.kg) > num(p.kg) ? ` class="hv"` : ""}><td>${i + 1}</td><td><b>${h.kg != null ? fmt(h.kg, 2) : "—"} × ${esc(h.reps ?? "—")}</b></td><td>${p ? `${p.kg != null ? fmt(p.kg, 2) : "—"} × ${esc(p.reps ?? "—")}` : "—"}</td><td>${esc(effTxt(h) || "—")}</td></tr>`; }).join("")}</tbody></table>`; }
  if (!sr.length) return `<p class="small muted" style="margin:8px 2px 2px">${esc(sxrHuman(e.sxr) || e.sxr || "")}${e.rir ? " · " + esc(/^[\d–\-, ]+$/.test(String(e.rir)) ? "RIR " + e.rir : e.rir) : ""}${e.descanso ? " · descanso " + esc(e.descanso) : ""}</p>`;
  const lastr = /dominada|fondos|lastrad/i.test(e.nombre); let n = 0;
  const lbl = s => { const t = s.tipo || "normal"; if (esAprox(s)) return "Aproximación"; n++; return t === "top" ? "Pesada" : t === "backoff" ? "Ligera" : t === "drop" ? "Drop set" : t === "cluster" ? "Cluster" : t === "amrap" ? "Máx. reps" : t === "iso" ? "Isométrico" : String(n); };
  const hl = sr.findIndex(s => s.tipo === "top") >= 0 ? sr.findIndex(s => s.tipo === "top") : /test/i.test(`${e.nombre} ${e.bloque || ""}`) ? sr.length - 1 : -1;
  return `<table class="cxt"><thead><tr><th>Serie</th><th>${lastr ? "Lastre" : "Kg"}</th><th>Reps</th><th>Esfuerzo</th></tr></thead><tbody>${sr.map((s, i) => `<tr class="${esAprox(s) ? "ap" : i === hl ? "hv" : ""}"><td>${lbl(s)}</td><td>${s.kg != null && s.kg !== "" ? (lastr && num(s.kg) > 0 ? "+" : "") + fmt(num(s.kg) ?? s.kg, 2) : s.pct ? s.pct + " %" : s.rel ? s.rel + " % de la pesada" : "—"}</td><td>${s.tipo === "cluster" && s.cl_n ? `${esc(s.cl_n)}×${esc(s.cl_r)}` : esc(s.reps ?? "—")}${s.tipo === "iso" ? " s" : ""}</td><td>${esc(esAprox(s) ? "—" : effTxt(s) || "—")}</td></tr>`).join("")}</tbody></table>`;
}
async function cxSemana(c, pl) {
  const t = today(); const dow = (parseD(t).getDay() + 6) % 7;
  const wk = S.coach.wk || (dow >= 5 ? addDays(monday(t), 7) : monday(t)); S.coach.wk = wk; const wEnd = addDays(wk, 6);
  const [as, wo, prevA, hist, lib] = await Promise.all([
    q(sb.from("assignments").select("*").eq("client_id", c.id).gte("fecha", wk).lte("fecha", wEnd).order("orden")),
    q(sb.from("workouts").select("*").eq("client_id", c.id).gte("fecha", wk).lte("fecha", wEnd)),
    q(sb.from("assignments").select("fecha,tipo,contenido").eq("client_id", c.id).eq("tipo", "workout").gte("fecha", addDays(wk, -7)).lt("fecha", wk)),
    q(sb.from("workouts").select("fecha,sets").eq("client_id", c.id).lt("fecha", wk).order("fecha", { ascending: false }).limit(60)),
    exLib().catch(() => [])]);
  S.coach.asig = as; S.coach.wsem = { as, wo }; S.lvP = await lvPerfiles(c.id).catch(() => ({}));
  const vids = as.length ? await q(sb.from("tec_videos").select("*").eq("client_id", c.id).in("assignment_id", as.map(x => x.id)).order("created_at", { ascending: false })).catch(() => []) : [];
  const vurl = {}; for (const v of vids.filter(v => v.path)) { try { const { data } = await sb.storage.from("tecnica").createSignedUrl(v.path, 3600); const { data: dl } = await sb.storage.from("tecnica").createSignedUrl(v.path, 3600, { download: `${c.nombre.split(" ")[0]}-${v.ejercicio}-${v.fecha}.${(v.path.split(".").pop() || "mp4")}`.replace(/[^\w.\-áéíóúñÁÉÍÓÚÑ]+/g, "_") }); vurl[v.id] = [data && data.signedUrl, dl && dl.signedUrl]; } catch { } }
  const vidBox = v => { const u = vurl[v.id] || []; const borra = v.visto_en ? fdate(iso(new Date(new Date(v.visto_en).getTime() + 30 * 864e5)), { day: "numeric", month: "short" }) : "";
    return `<div class="cxvid">${v.path ? `<video src="${esc(u[0] || "")}" controls playsinline preload="metadata"></video>` : `<p class="small muted" style="margin:0">El vídeo se borró ${v.borrado_en ? "el " + esc(fdate(v.borrado_en.slice(0, 10), { day: "numeric", month: "short" })) : ""} (30 días después de verlo).</p>`}
    <div class="cxvidb"><span class="tiny muted">Enviado ${esc(relTime(v.created_at))}${v.dur_s ? " · " + v.dur_s + " s" : ""}${v.estado === "visto" && v.path ? ` · se borra el ${esc(borra)}` : ""}</span>${v.path && u[1] ? `<a class="btn sm" href="${esc(u[1])}" download>Guardar en mi móvil</a>` : ""}</div>
    <textarea id="vc-${esc(v.id)}" rows="2" placeholder="Corrección para el cliente (opcional, le llega un aviso)">${esc(v.comentario || "")}</textarea>
    <button type="button" class="btn sm ${v.estado === "nuevo" ? "pri" : ""}" data-act="vid-ok" data-id="${esc(v.id)}">${v.estado === "nuevo" ? "Marcar como visto" : "Guardar comentario"}</button></div>`; };
  const grupoDe = n => { const e = lib.find(x => tKey(x.nombre) === tKey(n)); return e && e.grupo ? String(e.grupo).split(/[,·/]/)[0].trim() : "Otros"; };
  const vis = as.filter(x => x.tipo !== "nota");
  const sel = S.coach.wd && S.coach.wd >= wk && S.coach.wd <= wEnd ? S.coach.wd : ((vis.find(x => x.fecha >= t) || vis[0] || {}).fecha || (t >= wk && t <= wEnd ? t : wk)); S.coach.wd = sel;
  const DN = ["L", "M", "X", "J", "V", "S", "D"];
  const nSer = day => vis.filter(x => x.fecha === day && x.tipo === "workout").reduce((s, x) => s + ((x.contenido || {}).ejercicios || []).reduce((a, e) => a + exN(e), 0), 0);
  const mx = Math.max(1, ...DN.map((_, k) => nSer(addDays(wk, k))));
  const short = s => { const w = String(s || "").split(/[·\-–(]/)[0].trim(); return w.length > 9 ? w.split(" ")[0] : w; };
  const tira = DN.map((n, k) => { const day = addDays(wk, k); const xs = vis.filter(x => x.fecha === day); const w = xs.find(x => x.tipo === "workout") || xs[0]; const done = xs.length && xs.every(x => x.hecho);
    return `<button class="cxw${done ? " f" : ""}${day === sel ? " sel" : ""}${day === t ? " hoy" : ""}${!xs.length ? " rest" : ""}${w && w.tipo !== "workout" ? " oth" : ""}" data-act="wday" data-d="${day}"><span class="d">${n}${done ? `<i class="okd">✓</i>` : ""}</span><span class="n">${+day.slice(8)}</span><span class="t">${w ? esc(short(w.titulo)) : "—"}</span><span class="bar"><i style="width:${Math.round(100 * nSer(day) / mx)}%"></i></span></button>`; }).join("");
  // Resumen de la semana (plegado)
  const wos = vis.filter(x => x.tipo === "workout"); const exAll = wos.flatMap(x => ((x.contenido || {}).ejercicios || []).map((e, i, arr) => ({ e, i, arr, x })));
  const tot = exAll.reduce((s, o) => s + exN(o.e), 0); const prevTot = prevA.reduce((s, x) => s + ((x.contenido || {}).ejercicios || []).reduce((a, e) => a + exN(e), 0), 0);
  const effs = [...new Set(exAll.flatMap(o => exEf(o.e).map(effTxt)).filter(Boolean))].sort();
  const dur = wos.map(x => num((x.contenido || {}).dur_est)).filter(v => v != null);
  const avisos = exAll.reduce((s, o) => s + exAvisos(o.e, o.i, o.arr).length, 0);
  const gr = {}, grP = {}; exAll.forEach(o => { const g = grupoDe(o.e.nombre); gr[g] = (gr[g] || 0) + exN(o.e); }); prevA.forEach(x => ((x.contenido || {}).ejercicios || []).forEach(e => { const g = grupoDe(e.nombre); grP[g] = (grP[g] || 0) + exN(e); }));
  const grs = Object.entries(gr).filter(([g]) => g !== "Otros").sort((a, b) => b[1] - a[1]).slice(0, 8); const gmx = Math.max(20, ...grs.map(g => g[1]), ...Object.values(grP));
  const vPct = prevTot && tot ? Math.round(100 * (tot - prevTot) / prevTot) : null;
  const fitt = [["F", `${wos.length} ${wos.length === 1 ? "sesión" : "sesiones"}`, "de fuerza"], ["I", effs.length ? effs.slice(0, 2).join(" · ") + (effs.length > 2 ? "…" : "") : "—", "esfuerzo"], ["T", dur.length ? `≈ ${Math.round(avg(dur))} min` : "—", "por sesión"], ["T", `${new Set(exAll.map(o => tKey(o.e.nombre))).size} ejercicios`, "distintos"], ["V", `${tot} series`, vPct == null ? "esta semana" : `${vPct >= 0 ? "+" : ""}${vPct} % vs. anterior`], ["O", exAll.some(o => /test/i.test(`${o.e.nombre} ${o.e.bloque || ""}`)) ? (exAll.some(o => exAvisos(o.e, o.i, o.arr).some(a => /test/.test(a))) ? "Revisar tests" : "Tests primero") : "Sin tests", "orden"]];
  const resumen = `<details class="card cxc cxp" data-pl="wres"${(S.coach.plo || {}).wres ? " open" : ""}><summary class="cxch"><span class="cxi dark">${ICON.evo}</span><div class="grow"><h3>Resumen de la semana</h3><span class="cxs" style="margin:0">${wos.length} ${wos.length === 1 ? "sesión" : "sesiones"} · ${tot} series${vPct != null ? ` · ${vPct >= 0 ? "+" : ""}${vPct} %` : ""}</span></div>${avisos ? `<span class="chip warn">${avisos} aviso${avisos > 1 ? "s" : ""}</span>` : ""}<span class="wxchev" aria-hidden="true"></span></summary>
    <div class="cxfitt">${fitt.map(([l, v, s]) => `<div><span>${l}</span><b>${esc(v)}</b><em>${esc(s)}</em></div>`).join("")}</div>
    ${grs.length ? `<p class="cxst">Series por grupo · franja verde de 10 a 20 · marca gris, semana anterior</p><div class="cxvol">${grs.map(([g, v]) => `<div class="cxvr"><span>${esc(g)}</span><div class="bx"><div class="zone" style="left:${100 * 10 / gmx}%;width:${100 * 10 / gmx}%"></div><div class="fill" style="width:${Math.min(100, 100 * v / gmx)}%"></div>${grP[g] ? `<div class="prev" style="left:${Math.min(100, 100 * grP[g] / gmx)}%"></div>` : ""}</div><b>${v}</b></div>`).join("")}</div>` : ""}</details>`;
  // Sesiones del día elegido
  const prevKg = n => { const v = prevA.flatMap(x => ((x.contenido || {}).ejercicios || []).filter(e => tKey(e.nombre) === tKey(n)).map(exKg)).filter(x => x != null); return v.length ? Math.max(...v) : null; };
  const prevN = n => { const v = prevA.flatMap(x => ((x.contenido || {}).ejercicios || []).filter(e => tKey(e.nombre) === tKey(n)).map(exN)); return v.length ? Math.max(...v) : null; };
  const ultima = n => { for (const w of hist) { const s = (w.sets || []).filter(x => x.ejercicio === n && !esAprox(x) && num(x.kg) != null); if (s.length) { const b = s.sort((a, b2) => (e1rm(b2.kg, b2.reps, b2.rir) || 0) - (e1rm(a.kg, a.reps, a.rir) || 0))[0]; return `${fmt(b.kg, 2)} kg × ${b.reps ?? "?"}`; } } return ""; };
  const flecha = e => { const k = exKg(e), p = prevKg(e.nombre); let d = null; if (k != null && p != null) d = k - p; else if (k == null && p == null && prevN(e.nombre) != null) d = exN(e) - prevN(e.nombre); if (d == null) return ""; return d > 0 ? `<span class="tr up" title="Sube respecto a la semana anterior">↑</span>` : d < 0 ? `<span class="tr dn" title="Baja respecto a la semana anterior">↓</span>` : `<span class="tr eq" title="Igual que la semana anterior">=</span>`; };
  const grupoBloque = b => { const m = String(b || "").match(/^([A-Za-z])\d*$/); return m ? m[1].toUpperCase() : String(b || "").trim() || "—"; };
  const sesion = x => {
    const cc = x.contenido || {}; const r = wo.find(w => w.assignment_id === x.id); const exs = cc.ejercicios || [];
    if (x.tipo !== "workout") return `<article class="cxses oth"><div class="cxsb oth"><span class="d">${esc(cap(fdate(x.fecha, { weekday: "long", day: "numeric" })))} · ${esc(TIPOS[x.tipo] || x.tipo)}</span><h2>${esc(x.titulo)}</h2>${x.hecho ? `<div class="chips"><span>Hecho</span></div>` : ""}</div><div class="cxsin">${cc.detalle ? `<p class="small" style="white-space:pre-wrap;margin:0">${esc(cc.detalle)}</p>` : ""}${x.respuesta ? `<p class="cxdc">«${esc(x.respuesta)}»</p>` : ""}<div class="cxsact"><button class="btn sm" data-act="asig-edit" data-id="${esc(x.id)}">Editar</button><button class="btn sm" data-act="ses-mover" data-id="${esc(x.id)}">Mover de día</button></div></div></article>`;
    const st = r ? sesStats(r) : null; const nTot = exs.reduce((s, e) => s + exN(e), 0); const effs2 = [...new Set(exs.flatMap(e => exEf(e).map(effTxt)).filter(Boolean))];
    const grupos = []; exs.forEach((e, i) => { const k = grupoBloque(e.bloque); let g = grupos.find(z => z.k === k); if (!g) grupos.push(g = { k, items: [] }); g.items.push([e, i]); });
    const BLK = { A: "Primero", B: "Segundo", C: "Tercero", D: "Cuarto", E: "Quinto" };
    return `<article class="cxses${r || x.hecho ? " cxdone" : ""}"><div class="cxsb${r || x.hecho ? " cxdone" : ""}"><span class="d">${esc(cap(fdate(x.fecha, { weekday: "long", day: "numeric", month: "short" })))}${r ? ` · hecho${r.created_at ? " a las " + esc(new Date(r.created_at).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })) : ""}` : x.programa ? " · " + esc(x.programa) : ""}</span><h2>${esc(x.titulo)}</h2>
      <div class="chips">${r ? `${r.duracion_min ? `<span>${r.duracion_min} min</span>` : ""}${r.rpe_sesion != null ? `<span>Dureza ${r.rpe_sesion}/10</span>` : ""}<span>${st.series} series</span>${st.vol ? `<span>${fmt(Math.round(st.vol))} kg</span>` : ""}` : `${cc.dur_est ? `<span>${esc(cc.dur_est)} min</span>` : ""}<span>${exs.length} ejercicios</span><span>${nTot} series</span>${effs2.length ? `<span>${esc(effs2.slice(0, 2).join(" · "))}</span>` : ""}`}</div></div>
      ${cc.objetivo ? `<p class="cxobj"><b>Objetivo</b> · ${esc(cc.objetivo)}</p>` : ""}${r && r.comentario ? `<p class="cxobj"><b>Comentario</b> · «${esc(r.comentario)}»</p>` : ""}
      <div class="cxsact"><button class="btn sm" data-act="asig-edit" data-id="${esc(x.id)}">Editar</button><button class="btn sm" data-act="ses-mover" data-id="${esc(x.id)}">Mover</button><button class="btn sm" data-act="ses-dup" data-id="${esc(x.id)}">Duplicar</button></div>
      <div class="cxsin">${cc.calentamiento ? `<details class="cxex"><summary><div class="grow"><b>Calentamiento</b><span>${esc(String(cc.calentamiento).split("\n")[0].slice(0, 60))}</span></div><span class="wxchev" aria-hidden="true"></span></summary><div class="cxexb"><p class="small" style="white-space:pre-wrap;margin:0">${esc(cc.calentamiento)}</p></div></details>` : ""}
      ${grupos.map(g => `<div class="cxbl"><div class="cxblh"><span class="l">${esc(g.k.length === 1 ? g.k : g.k.slice(0, 1).toUpperCase())}</span><h4>${esc(g.k.length === 1 ? BLK[g.k] ? `Bloque ${g.k}` : g.k : g.k)}${g.items.length >= 2 && g.items.every(([e]) => /^[A-Z]\d+$/i.test(String(e.bloque || "").trim())) ? ` · 🔗 ${supNombre(g.items.length)}` : ""}</h4></div>
        ${g.items.map(([e, i]) => { const av = exAvisos(e, i, exs); const hechos = r ? (r.sets || []).filter(s => s.ejercicio === e.nombre && !esAprox(s)) : null; const u = ultima(e.nombre);
          const vv = vids.filter(v => v.assignment_id === x.id && v.ejercicio === e.nombre);
          return `<details class="cxex"${vv.some(v => v.estado === "nuevo") ? " open" : ""}><summary><div class="grow"><b>${esc(e.nombre)}${/test|3rm|1rm/i.test(`${e.nombre} ${e.bloque || ""}`) ? ` <span class="tag t">Test</span>` : ""}${e.grabar ? ` <span class="tag cam">🎥 Pedido</span>` : ""}</b><span>${r ? (hechos.length ? `Hecho ${hechos.length} de ${exN(e)} series` : "No registrado") : esc(exSum(e))}</span></div>${r && hechos.length < exN(e) && exN(e) ? `<span class="chip warn">${exN(e) - hechos.length} menos</span>` : ""}${vv.some(v => v.estado === "nuevo") ? `<span class="chip acc">🎥 Nuevo</span>` : vv.length ? `<span class="chip">🎥 Visto</span>` : ""}${av.length ? `<span class="cxwarn" title="${esc(av.join(". "))}">!</span>` : ""}${r ? "" : flecha(e)}<span class="wxchev" aria-hidden="true"></span></summary>
          <div class="cxexb">${S.lvP && S.lvP[e.nombre] ? `<button type="button" class="wxv lvb sm" data-act="lv-ver" data-n="${esc(e.nombre)}" data-kg="${exKg(e) ?? ""}"><span aria-hidden="true">📈</span><span>Perfil de velocidad</span></button>` : ""}<p class="cxsub">${[e.descanso ? "Descanso " + esc(e.descanso) : "", u ? "última vez " + esc(u) : ""].filter(Boolean).join(" · ")}</p>${exTabla(e, r ? hechos : null)}${e.notas ? `<p class="cxnot">${esc(e.notas)}</p>` : ""}${av.map(a => `<div class="cxav">⚠ ${esc(a)}</div>`).join("")}${vv.map(vidBox).join("")}</div></details>`; }).join("")}</div>`).join("")}</div></article>`;
  };
  const delDia = vis.filter(x => x.fecha === sel);
  const nav = `<div class="cxwn"><button class="cnav" data-act="wk" data-w="${addDays(wk, -7)}" aria-label="Semana anterior">‹</button><b>${esc(fdate(wk, { day: "numeric", month: "short" }))} – ${esc(fdate(wEnd, { day: "numeric", month: "short" }))}${(() => { for (const b of pl.bloques || []) { const w = (b.semanas || []).find(s => s.inicio <= wk && wk <= s.fin); if (w) return " · " + esc(semTxt(w.nombre)); } return ""; })()}</b><button class="cnav" data-act="wk" data-w="${addDays(wk, 7)}" aria-label="Semana siguiente">›</button></div>`;
  const bq = (pl.bloques || []).find(b => (b.semanas || []).some(w => w.inicio <= wk && wk <= w.fin)) || mesoActual(pl, t);
  const mz = bq && (bq.semanas || []).length ? `<div class="cxmz"><span>${esc(bq.nombre || "Mesociclo")}</span>${bq.semanas.map((w, i) => `<button data-act="wk" data-w="${monday(w.inicio)}" aria-pressed="${w.inicio <= wk && wk <= w.fin}"${w.inicio <= t && t <= w.fin ? ` class="now"` : ""}>S${i + 1}</button>`).join("")}</div>` : "";
  return `${nav}${mz}<div class="cxws">${tira}</div>${resumen}${delDia.length ? delDia.map(sesion).join("") : `<div class="card empty">${esc(cap(fdate(sel, { weekday: "long", day: "numeric" })))} · nada programado. <button class="btn sm" data-act="asig-new" data-d="${sel}">+ Añadir</button></div>`}<button class="cxfab" data-act="asig-new" data-d="${sel}" aria-label="Añadir al ${esc(fdate(sel))}">+</button>`;
}
document.addEventListener("toggle", e => { const d = e.target; if (d && d.dataset && d.dataset.pl) { S.coach.plo = S.coach.plo || {}; S.coach.plo[d.dataset.pl] = d.open; } }, true);
document.addEventListener("click", e => { const sm = e.target.closest && e.target.closest("details.evc > summary"); if (!sm) return; const d = sm.parentElement; if (!d.open) { S.coach.evoOpen = d.dataset.ev; S.coach.evoFocus = null; document.querySelectorAll("details.evc[open]").forEach(x => { if (x !== d) x.open = false; }); } });
async function atOcultar(w, manana) {
  if (!w) return; const k = w.dataset.k; const hasta = new Date(Date.now() + (manana ? 1 : 7) * 864e5).toISOString();
  w.classList.add("gone"); setTimeout(() => { w.remove(); const n = document.querySelectorAll(".att .aiw").length; document.querySelectorAll(".hh .cnt").forEach((c, i) => { if (i === 0) c.textContent = n; }); const kt = document.querySelector(".ktile.hot b"); if (kt) kt.textContent = n; }, 220);
  try {
    if (!manana && w.dataset.skip) { const r = (await q(sb.from("assignments").select("resultado").eq("id", w.dataset.skip).limit(1)))[0]; if (r) await q(sb.from("assignments").update({ resultado: { ...(r.resultado || {}), visto: true } }).eq("id", w.dataset.skip)); }
    const now = new Date().toISOString(); const cur = Object.fromEntries(Object.entries(S.atOc || {}).filter(([, u]) => u > now)); cur[k] = hasta; S.atOc = cur;
    await q(sb.from("ajustes").upsert({ clave: "atencion_oculta", valor: cur }, { onConflict: "clave" }));
    toast(manana ? "Te lo vuelvo a enseñar mañana" : "Quitado de la lista");
  } catch (e) { toast(errMsg(e)); }
}
// Deslizar a la izquierda un aviso de «Requiere tu atención» para ver «Mañana» y «Quitar»
{ let sw = null;
  document.addEventListener("pointerdown", e => { const ai = e.target.closest && e.target.closest(".aiw > .ai"); document.querySelectorAll(".aiw.open").forEach(x => { if (!x.contains(e.target)) { x.classList.remove("open"); x.querySelector(".ai").style.transform = ""; } }); if (!ai) return; sw = { ai, x0: e.clientX, y0: e.clientY, dx: 0, on: false, base: ai.parentElement.classList.contains("open") ? -168 : 0 }; }, { passive: true });
  document.addEventListener("pointermove", e => { if (!sw) return; const dx = e.clientX - sw.x0, dy = e.clientY - sw.y0; if (!sw.on) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; } if (Math.abs(dx) < 8) return; sw.on = true; sw.ai.style.transition = "none"; }
    sw.dx = dx; sw.ai.style.transform = `translateX(${Math.max(-190, Math.min(0, sw.base + dx))}px)`; }, { passive: true });
  const fin = () => { if (!sw) return; const s0 = sw; sw = null; if (!s0.on) return; s0.ai.style.transition = ""; const pos = s0.base + s0.dx; const w = s0.ai.parentElement;
    if (pos < -70) { w.classList.add("open"); s0.ai.style.transform = "translateX(-168px)"; } else { w.classList.remove("open"); s0.ai.style.transform = ""; }
    s0.ai.dataset.noclick = "1"; setTimeout(() => { delete s0.ai.dataset.noclick; }, 350); };
  document.addEventListener("pointerup", fin); document.addEventListener("pointercancel", fin);
  document.addEventListener("click", e => { const ai = e.target.closest && e.target.closest(".aiw > .ai"); if (ai && ai.dataset.noclick) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
}
async function sesMover(id, dup) {
  const x = (S.coach.asig || []).find(a => a.id === id) || (await q(sb.from("assignments").select("*").eq("id", id).limit(1)))[0]; if (!x) return;
  sheet(`<h2>${dup ? "Duplicar" : "Mover"} «${esc(x.titulo)}»</h2><form id="f-mover" data-id="${esc(id)}" data-dup="${dup ? 1 : 0}" style="display:flex;flex-direction:column;gap:12px"><div class="f"><label for="mv-f">${dup ? "Copiar al día" : "Nuevo día"}</label><input id="mv-f" type="date" name="fecha" value="${esc(dup ? addDays(x.fecha, 7) : x.fecha)}" required></div><button class="btn pri block">${dup ? "Duplicar" : "Mover"}</button><button type="button" class="btn ghost block" data-act="close">Cancelar</button></form>`);
}
async function saveMover(f) {
  const id = f.dataset.id, dup = f.dataset.dup === "1", fecha = f.fecha.value; if (!fecha) return;
  try { if (dup) { const x = (await q(sb.from("assignments").select("*").eq("id", id).limit(1)))[0]; const { id: _i, created_at, hecho, hecho_en, respuesta, resultado, ...row } = x; await q(sb.from("assignments").insert({ ...row, fecha, hecho: false, respuesta: "", resultado: null })); }
    else await q(sb.from("assignments").update({ fecha }).eq("id", id));
    sheet(""); toast(dup ? "Sesión duplicada" : "Sesión movida"); S.coach.wd = fecha; S.coach.wk = monday(fecha); refreshClient(); } catch (e) { toast(errMsg(e)); }
}

const CTABS = [["seg", "Seguimiento", "seg"], ["plan", "Planificación", "plan"], ["evo", "Evolución", "evo"], ["informes", "Revisiones", "doc"], ["cierres", "Cierres de bloque", "doc"], ["readapt", "Readaptación", "readapt"], ["nutri", "Nutrición", "nutri"], ["info", "Información", "info"], ["inicial", "Cuestionario inicial", "doc"], ["cuenta", "Cuenta", "key"]];
async function viewCoachClient(cid) {
  if (S.coach.cid !== cid) { S.coach.cid = cid; S.coach.calM = null; S.coach.volW = null; S.coach.wk = S.coach.goWk || null; S.coach.wd = S.coach.goWd || null; S.coach.goWk = S.coach.goWd = null; S.coach.hday = null; if (!S.coach.tabFix) S.coach.tab = "hoy"; }
  S.coach.tabFix = false;
  const tab = ctxNorm(), sub = ctxSub(tab), key = tab + "/" + sub;
  const reuse = S.coach.inPlace && S.coach.c && S.coach.c.id === cid && S.coach.pl;
  const [cr, pr] = reuse ? [[S.coach.c], [S.coach.pl]] : await Promise.all([q(sb.from("clients").select("*").eq("id", cid).limit(1)), q(sb.from("plans").select("*").eq("client_id", cid).limit(1))]);
  const c = cr[0];
  if (!c) { shell("Cliente", `<div class="empty">No existe.</div>`, { back: "c" }); return; }
  const pl = reuse ? S.coach.pl : pr[0] || { client_id: cid, bloques: [], habitos: [], objetivo: "", progreso_visible: ["peso", "fuerza", "medidas", "fotos", "bienestar", "tests"] };
  if (!reuse) { const MZ = (c.ficha || {}).mesos || []; pl.bloques = (pl.bloques || []).map((b, i) => ({ ...b, ...(MZ[i] || {}) })); }
  S.coach.c = c; S.coach.pl = pl;
  const body = tab === "hoy" ? await cxHoy(c, pl)
    : tab === "prog" ? (sub === "semana" ? await cxSemana(c, pl) : sub === "mes" ? await tabPlan(c, pl) : await tabReadapt(c))
    : tab === "progreso" ? (sub === "evo" ? await tabEvo(c, pl) : sub === "informes" ? await tabInformes(c) : await tabCierres(c, pl))
    : tab === "nutri" ? await tabNutri(c, pl)
    : sub === "info" ? await tabInfo(c, pl) : sub === "inicial" ? await tabInicial(c) : tabCuenta(c, pl) + await consentInfo(c.id) + archivarCard(c);
  if (key !== S.coach.tab + "/" + ctxSub(S.coach.tab)) return; // otra pestaña pedida mientras cargaba
  const mainHTML = `${archBanner(c)}${subSeg(tab)}<div class="cxbody cx-${tab}">${body}</div>`;
  const pills = `<nav class="cxtabs" aria-label="Apartados del cliente">${CTX.map(([k, l]) => `<button data-act="ctab" data-t="${k}" aria-current="${tab === k}">${l}</button>`).join("")}</nav>`;
  const top = document.querySelector("#app .cxtop");
  if (S.coach.inPlace && top && S.coach.shownCid === cid && $("#app .cmain")) { top.querySelectorAll(".cxtabs button").forEach(b => b.setAttribute("aria-current", String(b.dataset.t === tab))); $("#app .cmain").innerHTML = mainHTML; requestAnimationFrame(() => { document.querySelectorAll("#app textarea").forEach(grow); vchartEnd(); }); S.coach.keep = false; return; }
  shell(c.nombre, `<div class="cxwrap"><div class="cxtop">${cxHead(c, pl)}${pills}</div><div class="cmain">${mainHTML}</div></div>`, { crumb: [["c", "Clientes"], ["c", "Mis clientes"], [null, c.nombre, true]], keepScroll: S.coach.keep, sub: c.estado !== "activo" ? cap(c.estado) : "" });
  S.coach.shownCid = cid; requestAnimationFrame(vchartEnd);
  if (S.coach.scrollSel) { const sel = S.coach.scrollSel; S.coach.scrollSel = null; setTimeout(() => { const el = document.querySelector("#app " + sel); if (el) el.scrollIntoView({ block: "start", behavior: "smooth" }); }, 120); }
  S.coach.keep = false;
}
async function cxGo(tab, sub) {
  if (tab) S.coach.tab = tab; ctxNorm(); if (sub) { S.coach.csub[S.coach.tab] = sub; }
  const cm = $("#app .cmain"); if (cm) cm.classList.add("cload");
  const tk = S.coach.tabTk = (S.coach.tabTk || 0) + 1; S.coach.inPlace = true;
  try { await viewCoachClient(S.coach.cid); } finally { S.coach.inPlace = false; if (tk === S.coach.tabTk) { const m2 = $("#app .cmain"); if (m2) m2.classList.remove("cload"); } }
}

/* ---- Seguimiento: lo importante de un vistazo ---- */
async function tabSeg(c, pl) {
  const t = today(), mon = monday(t), d7 = addDays(t, -6);
  const [as, atr, wo, wl, ws, rp, ev] = await Promise.all([
    q(sb.from("assignments").select("*").eq("client_id", c.id).gte("fecha", mon).lte("fecha", addDays(mon, 6)).order("orden")),
    q(sb.from("assignments").select("id,fecha,titulo,tipo,resultado").eq("client_id", c.id).eq("hecho", false).eq("visible", true).neq("tipo", "nota").gte("fecha", addDays(t, -14)).lt("fecha", t)),
    q(sb.from("workouts").select("id,fecha,dia,rpe_sesion,duracion_min,created_at").eq("client_id", c.id).gte("fecha", addDays(t, -35)).order("fecha", { ascending: false })),
    q(sb.from("wellness").select("*").eq("client_id", c.id).gte("fecha", addDays(t, -13)).order("fecha", { ascending: false })),
    q(sb.from("weights").select("fecha,kg").eq("client_id", c.id).gte("fecha", addDays(t, -20)).order("fecha")),
    q(sb.from("reports").select("id,fecha,titular,publicado,leido_en,respuesta").eq("client_id", c.id).order("fecha", { ascending: false }).limit(1)).catch(() => []),
    q(sb.from("events").select("fecha,titulo,tipo").eq("client_id", c.id).gte("fecha", t).order("fecha").limit(1)).catch(() => [])]);
  // Cumplimiento de la semana (hasta hoy)
  const vis = as.filter(x => x.visible && x.tipo !== "nota"), hasta = vis.filter(x => x.fecha <= t), hechas = hasta.filter(x => x.hecho).length;
  const pct = hasta.length ? Math.round(100 * hechas / hasta.length) : null;
  const ult = wo[0]; const w7 = wl.filter(w => w.fecha >= d7); const wi = avg(w7.map(wellIdx).filter(x => x != null));
  const kgA = ws.filter(x => x.fecha >= d7).map(x => +x.kg), kgB = ws.filter(x => x.fecha < d7 && x.fecha >= addDays(t, -13)).map(x => +x.kg);
  const pA = kgA.length ? avg(kgA) : null, pB = kgB.length ? avg(kgB) : null;
  const wk = (() => { for (const b of pl.bloques || []) { const w = (b.semanas || []).find(s => s.inicio <= t && t <= s.fin); if (w) return { b: b.nombre, s: w.nombre, tipo: w.tipo || "carga" }; } return null; })();
  const kpi = (l, v, sub, cls = "") => `<div class="kpi ${cls}"><span>${l}</span><b>${v}</b><em>${sub}</em></div>`;
  const kpis = [
    kpi("Cumplimiento", pct != null ? pct + " %" : "—", hasta.length ? `${hechas} de ${hasta.length} tareas hasta hoy` : "Nada programado aún", pct == null ? "" : pct >= 80 ? "ok" : pct < 50 ? "low" : "mid"),
    kpi("Último entreno", ult ? esc(cap(relDay(ult.fecha))) : "—", ult ? esc(ult.dia || "Entreno") : "Sin registros en 5 semanas"),
    kpi("Bienestar 7 días", wi != null ? fmt(wi, 1) + "<small>/5</small>" : "—", w7.length ? `${w7.length} de 7 cuestionarios` : "Sin cuestionarios", wi == null ? "" : wi >= 3.5 ? "ok" : wi < 2.5 ? "low" : "mid"),
    kpi("Peso medio", pA != null ? fmt(pA, 1) + " kg" : "—", pA != null && pB != null ? `${pA - pB >= 0 ? "+" : ""}${fmt(pA - pB, 1)} kg vs semana anterior` : "Última semana"),
    kpi("Semana", wk ? esc(semTxt(wk.s)) : "—", wk ? esc([wk.b, wk.tipo !== "carga" ? cap(wk.tipo) : ""].filter(Boolean).join(" · ")) : "Sin mesociclo")];
  // Alertas, solo aquí
  const al = [];
  ((c.ficha || {}).salud || []).filter(x => String(x).startsWith("!")).forEach(x => al.push(["bad", "Salud", String(x).slice(1)]));
  const mol = wl.find(w => w.fecha >= d7 && num(w.molestia_0a10) >= 3); if (mol) al.push([num(mol.molestia_0a10) >= 5 ? "bad" : "warn", "Molestia", `${mol.molestia_zona || "Sin zona"} · ${mol.molestia_0a10}/10 (${relDay(mol.fecha)})`]);
  if (wi != null && wi < 2.5) al.push(["warn", "Bienestar bajo", `Media de ${fmt(wi, 1)} en los últimos 7 días`]);
  const load = {}; wo.forEach(w => { if (w.rpe_sesion != null && w.duracion_min) load[w.fecha] = (load[w.fecha] || 0) + w.rpe_sesion * w.duracion_min; });
  cargaAlertas(load, t, false).forEach(x => al.push(["warn", "Carga", x]));
  if (c.estado === "activo" && (!ult || ult.fecha < addDays(t, -7))) al.push(["warn", "Sin entrenar", ult ? `Último entreno ${relDay(ult.fecha)}` : "No hay entrenos registrados"]);
  atr.filter(esSaltada).slice(0, 4).forEach(x => al.push([x.resultado.motivo === "molestia" ? "bad" : "warn", "No lo hizo", `${x.titulo} (${relDay(x.fecha)}) · ${skipTxt(x.resultado)}`]));
  const atrN = atr.filter(x => !esSaltada(x)).length; if (atrN) al.push(["warn", "Pendiente", `${atrN} tarea${atrN > 1 ? "s" : ""} sin hacer de días anteriores`]);
  // Semana en tira
  const DN = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const tira = DN.map((n, k) => { const day = addDays(mon, k); const items = as.filter(x => x.fecha === day);
    return `<div class="pday${day === t ? " hoy" : ""}${day < t ? " past" : ""}" data-act="day-open" data-d="${day}" role="button" tabindex="0"><div class="pdh"><span class="dwn">${n}</span><span class="dn">${+day.slice(8)}</span></div>${items.map(x => `<button class="pch tp-${esc(x.tipo)}${x.hecho ? " ok" : day < t ? " late" : ""}${x.visible ? "" : " hid"}" data-act="asig-edit" data-id="${esc(x.id)}">${x.hecho ? `<i class="pi ok">✓</i>` : ""}${esc(x.titulo)}</button>`).join("")}</div>`; }).join("");
  S.coach.asig = as;
  const r = rp[0]; const e = ev[0];
  return `<div class="segk kpis">${kpis.join("")}</div>
  <div class="card segal"><h2>Alertas ${al.length ? `<span class="cnt">${al.length}</span>` : ""}</h2>${al.length ? `<ul class="alist">${al.map(([k, l, txt]) => `<li class="${k}"><i></i><p><b>${esc(l)}</b> <span>${esc(txt)}</span></p></li>`).join("")}</ul>` : `<p class="small muted" style="margin:0">Todo en orden. No hay nada que requiera tu atención.</p>`}</div>
  <div class="card cal segwk"><div class="segh"><h2>Esta semana</h2><button class="btn ghost sm" data-act="ctab" data-t="plan">Ver calendario</button></div><div class="pgrid">${tira}</div></div>
  <div class="segrow">
    <button class="card rowcard" data-act="ctab" data-t="informes"><span class="ricon">${ICON.doc}</span><span class="grow"><span class="tiny muted">Última revisión${r ? " · " + esc(fdate(r.fecha)) : ""}</span><br><b>${r ? esc(r.titular || "Revisión semanal") : "Aún no hay revisiones"}</b>${r ? `<br><span class="tiny ${r.publicado ? (r.leido_en ? "ok-t" : "muted") : "muted"}">${!r.publicado ? "Borrador sin publicar" : r.respuesta ? "Ha respondido" : r.leido_en ? "Leída" : "Publicada, sin leer"}</span>` : ""}</span><span class="chev">›</span></button>
    ${e ? `<div class="card rowcard"><span class="ricon">${ICON.cal}</span><span class="grow"><span class="tiny muted">Próximo evento · ${esc(fdate(e.fecha, { day: "numeric", month: "long" }))}</span><br><b>${esc(e.titulo)}</b><br><span class="tiny muted">${daysBetween(t, e.fecha) === 0 ? "Hoy" : "En " + daysBetween(t, e.fecha) + " días"}</span></span></div>` : ""}
  </div>`;
}
const relDay = d => { const n = daysBetween(d, today()); return n === 0 ? "hoy" : n === 1 ? "ayer" : n < 7 ? `hace ${n} días` : fdate(d, { day: "numeric", month: "short" }); };

/* ---- Barra del mesociclo ---- */
function mesoActual(pl, t) { const bs = (pl.bloques || []).filter(b => (b.semanas || []).length); return bs.find(b => b.semanas[0].inicio <= t && t <= b.semanas[b.semanas.length - 1].fin) || bs.find(b => b.semanas[0].inicio > t) || bs[bs.length - 1] || null; }
function mesoBar(pl, t) {
  const b = mesoActual(pl, t);
  const acts = `<div class="mzact">${b ? `<button class="btn sm pri" data-act="meso-ver" data-i="${(pl.bloques || []).indexOf(b)}">Ver mesociclo</button>` : ""}<button class="btn sm" data-act="meso-next">+ Siguiente mesociclo</button><button class="btn sm" data-act="meso-retrasar">Retrasar 1 semana</button><button class="btn ghost sm" data-act="meso-edit">Editar</button></div>`;
  if (!b) return `<div class="card mzbar"><div class="mzh"><div><h2>Sin mesociclo</h2><p class="tiny muted">Crea uno para ver sus semanas aquí y las series por músculo.</p></div><button class="btn sm pri" data-act="meso-next">+ Crear mesociclo</button></div></div>`;
  const ws = b.semanas; const cur = ws.findIndex(w => w.inicio <= t && t <= w.fin); const cnt = {};
  const lab = w => { const k = w.tipo || "carga"; cnt[k] = (cnt[k] || 0) + 1; const n = ws.filter(x => (x.tipo || "carga") === k).length; return cap(k === "competicion" ? "competición" : k === "transicion" ? "transición" : k) + (n > 1 ? " " + cnt[k] : ""); };
  const sel = S.coach.volW || monday(t);
  const estado = cur >= 0 ? `El cliente está en la ${esc(semTxt(ws[cur].nombre))} · ${esc(cap(ws[cur].tipo || "carga"))} (${cur + 1}/${ws.length})` : ws[0].inicio > t ? `Empieza el ${esc(fdate(ws[0].inicio, { day: "numeric", month: "long" }))}` : "Terminado";
  return `<div class="card mzbar"><div class="mzh"><div><h2>${esc(b.nombre || "Mesociclo")} <span class="chip">${ws.length} semanas</span></h2><p class="tiny muted">${estado}</p></div>${acts}</div>
  <div class="mzseg">${ws.map((w, i) => `<button class="mzs t-${esc(w.tipo || "carga")}${i === cur ? " now" : ""}${monday(w.inicio) === sel ? " sel" : ""}" data-act="vol-w" data-w="${esc(monday(w.inicio))}" title="${esc(semTxt(w.nombre))} · ${esc(fdate(w.inicio, { day: "numeric", month: "short" }))}–${esc(fdate(w.fin, { day: "numeric", month: "short" }))}${w.foco ? " · " + esc(w.foco) : ""}"><b>${esc(lab(w))}</b><span>${esc(semTxt(w.nombre))}</span></button>`).join("")}</div></div>`;
}
async function mesoRetrasar() {
  const t = today(), mon = monday(t);
  if (!confirm("Retrasar 1 semana: las semanas del mesociclo desde esta en adelante y todas las tareas sin hacer desde el lunes se mueven 7 días. Lo ya hecho, las semanas de competición y los eventos no se mueven. ¿Seguir?")) return;
  try {
    const bl = (S.coach.pl.bloques || []).map(b => { const sem = (b.semanas || []).map(w => w.fin >= mon && w.tipo !== "competicion" ? { ...w, inicio: w.inicio >= mon ? addDays(w.inicio, 7) : w.inicio, fin: addDays(w.fin, 7) } : w); return { ...b, semanas: sem, inicio: sem.length ? sem[0].inicio : b.inicio, fin: sem.length ? sem[sem.length - 1].fin : b.fin }; });
    const pub = bl.map(mzPub);
    const xs = await q(sb.from("assignments").select("id,fecha").eq("client_id", S.coach.cid).eq("hecho", false).gte("fecha", mon));
    await q(sb.from("plans").upsert({ client_id: S.coach.cid, bloques: pub }, { onConflict: "client_id" }));
    for (let i = 0; i < xs.length; i += 10) await Promise.all(xs.slice(i, i + 10).map(x => q(sb.from("assignments").update({ fecha: addDays(x.fecha, 7) }).eq("id", x.id))));
    toast(`Retrasado 1 semana · ${xs.length} tarea${xs.length === 1 ? "" : "s"} movida${xs.length === 1 ? "" : "s"}`); S.coach.keep = true; S.coach.c = null; viewCoachClient(S.coach.cid);
  } catch (e) { toast(errMsg(e)); }
}
function mesoNext() {
  const bl = (S.coach.pl.bloques || []).slice(); const last = bl.filter(b => (b.semanas || []).length).pop();
  let ini = last ? addDays(last.semanas[last.semanas.length - 1].fin, 1) : monday(addDays(today(), 7)); ini = monday(ini) < ini ? addDays(monday(ini), 7) : monday(ini);
  const sem = Array.from({ length: 4 }, (_, k) => ({ nombre: "S" + (k + 1), inicio: addDays(ini, 7 * k), fin: addDays(ini, 7 * k + 6), tipo: "carga", foco: "" }));
  bl.push({ nombre: `Mesociclo ${bl.length + 1}`, objetivo: "", notas: "", semanas: sem });
  openMeso(bl);
}

/* ---- Ficha detallada del mesociclo (privada): objetivos SMART, tests clave, microciclos, progresión ---- */
const MZ_PRIV = ["objetivo", "notas", "modelo", "objetivos", "tests", "micro", "clave", "plan_test"];
const mzPub = b => { const o = { ...b }; MZ_PRIV.forEach(k => delete o[k]); return o; };
const mzPriv = b => { const o = {}; MZ_PRIV.forEach(k => { if (b[k] !== undefined) o[k] = b[k]; }); return o; };
const MZ_MOD = { bloques: "Por bloques", ondulante: "Ondulante", lineal: "Lineal", atr: "ATR" };
const MZ_TIPOS = [["carga", "Carga"], ["descarga", "Descarga"], ["afinamiento", "Afinamiento"], ["test", "Test"], ["competicion", "Competición"], ["transicion", "Transición"]];
const mzWeek = (ws, d) => ws.findIndex(w => w.inicio <= d && d <= w.fin);
const mzFmt = v => v == null || v === "" || !isFinite(+v) ? "—" : fmt(+v, 1);
async function mzLoad(cid) {
  if (S.coach.c && S.coach.c.id === cid && S.coach.pl) return;
  const [cr, pr] = await Promise.all([q(sb.from("clients").select("*").eq("id", cid).limit(1)), q(sb.from("plans").select("*").eq("client_id", cid).limit(1))]);
  const c = cr[0]; if (!c) return; const pl = pr[0] || { client_id: cid, bloques: [] }; const MZ = (c.ficha || {}).mesos || [];
  pl.bloques = (pl.bloques || []).map((b, i) => ({ ...b, ...(MZ[i] || {}) })); S.coach.c = c; S.coach.pl = pl; S.coach.cid = cid;
}
async function mzSave(i, priv, pub) {
  const bl = (S.coach.pl.bloques || []).map((b, k) => k === i ? { ...b, ...(priv || {}), ...(pub || {}) } : b);
  if (pub) await q(sb.from("plans").upsert({ client_id: S.coach.cid, bloques: bl.map(mzPub) }, { onConflict: "client_id" }));
  const ficha = { ...(S.coach.c.ficha || {}), mesos: bl.map(mzPriv) };
  await q(sb.from("clients").update({ ficha }).eq("id", S.coach.cid));
  S.coach.c.ficha = ficha; S.coach.pl.bloques = bl;
}
// e1RM máximo por ejercicio y semana (solo series efectivas)
function mzE1(wo, ws) {
  const M = {}; wo.forEach(w => { const k = mzWeek(ws, w.fecha); (w.sets || []).filter(x => !x.hecho && !esAprox(x)).forEach(x => { const e = e1rm(x.kg, x.reps, x.rir); if (!e) return; const key = x.ejercicio + "|" + k; if (!M[key] || e > M[key]) M[key] = e; }); }); return M;
}
function mzPres(e) {
  if (e.series && e.series.length) { const w = e.series.filter(x => x.tipo !== "aprox"); const reps = [...new Set(w.map(x => String(x.reps || (x.tipo === "cluster" ? "cl" : "?"))))]; const rir = [...new Set(w.map(x => x.rir).filter(x => x != null && x !== ""))]; return `${w.length}×${reps.join("/")}${rir.length === 1 ? " RIR " + rir[0] : ""}`; }
  const r = String(e.rir || "").trim(); return `${String(e.sxr || "").replace(/\s*\+.*$/, "")}${/^[\d.,–-]+$/.test(r) ? " RIR " + r : ""}`;
}
function mzObjVal(o, D) {
  if (o.fuente === "e1rm" && o.ref) { const v = D.wo.filter(w => w.fecha >= D.ini).flatMap(w => (w.sets || []).filter(x => x.ejercicio === o.ref && !x.hecho && !esAprox(x)).map(x => e1rm(x.kg, x.reps, x.rir) || 0)); return v.length ? Math.max(...v) : null; }
  if (o.fuente === "test" && o.ref) { const t = D.ts.filter(x => x.nombre === o.ref && x.fecha >= addDays(D.ini, -14)).pop(); return t ? num(t.valor) : null; }
  return num(o.actual);
}
async function viewMeso(h) {
  const j = h.lastIndexOf("-"), cid = decodeURIComponent(h.slice(3, j)), i = +h.slice(j + 1);
  loading("Mesociclo"); await mzLoad(cid);
  const c = S.coach.c, b = c && (S.coach.pl.bloques || [])[i];
  if (!b) { shell("Mesociclo", `<div class="empty">No existe este mesociclo.</div>`, { back: "c-" + encodeURIComponent(cid) }); return; }
  const ws = b.semanas || [], t = today(); const ini = ws.length ? ws[0].inicio : b.inicio || t, fin = ws.length ? ws[ws.length - 1].fin : b.fin || t;
  const [as, wo, ts, lib] = await Promise.all([q(sb.from("assignments").select("*").eq("client_id", cid).gte("fecha", ini).lte("fecha", fin).order("fecha")), q(sb.from("workouts").select("fecha,sets,dia").eq("client_id", cid).gte("fecha", addDays(ini, -21)).lte("fecha", fin).order("fecha")), q(sb.from("tests").select("*").eq("client_id", cid).order("fecha")).catch(() => []), exLib().catch(() => [])]);
  const D = { ini, fin, ws, as, wo, ts }; S.mz = { cid, i, D };
  const cur = mzWeek(ws, t); const E = mzE1(wo, ws);
  const asMz = await q(sb.from("assignments").select("fecha,tipo").eq("client_id", cid).not("tipo", "in", "(formulario,peso,nota)").gte("fecha", addDays(ini, -14)).lte("fecha", addDays(fin, 14))).catch(() => []);
  const faltas = objFaltas(b, { as: asMz, ts, t });
  const faltasHtml = faltas.length ? `<section class="card mzfx"><h2>Falta para medir si se cumple</h2><p class="small muted" style="margin:0 0 8px">Cada objetivo necesita su test de inicio y su re-test al final del bloque.</p>${faltas.map(f => `<div class="mzfxi ${f.k}"><b>${esc(f.t)}</b><span>${esc(f.s)}</span></div>`).join("")}</section>` : `<section class="card mzfx ok"><b>✓ Objetivos y tests completos</b><span class="small muted">Cada objetivo tiene su test de inicio y su re-test programados.</span></section>`;
  const ent = as.filter(x => x.visible && (x.tipo === "workout" || x.tipo === "cardio"));
  const pill = k => `<span class="mzp t-${esc(k || "carga")}">${esc((MZ_TIPOS.find(x => x[0] === (k || "carga")) || [0, cap(k || "carga")])[1])}</span>`;
  const ed = (k, txt = "Editar") => `<button type="button" class="lnk mzed" data-act="mz-ed" data-k="${k}">${txt}</button>`;
  // Cabecera
  const hero = `<div class="mzhero"><span class="mztag">${esc(MZ_MOD[b.modelo] || "Mesociclo")} · ${ws.length} semanas</span><h1>${esc(b.nombre || "Mesociclo")}</h1>${b.objetivo ? `<p>${esc(b.objetivo)}</p>` : ""}<p class="mzdt">${esc(fdate(ini, { day: "numeric", month: "short" }))} – ${esc(fdate(fin, { day: "numeric", month: "short", year: "numeric" }))}</p>
    <div class="mzwk">${ws.map((w, k) => `<div class="${k === cur ? "now" : ""}"><i class="t-${esc(w.tipo || "carga")}"></i><span>${esc(w.nombre || "S" + (k + 1))}${k === cur ? " · hoy" : ""}</span></div>`).join("")}</div>${ed("res")}</div>`;
  // Objetivos
  const obs = b.objetivos || [];
  const obCard = o => { const a = mzObjVal(o, D), i0 = num(o.inicial), m = num(o.meta); const p = a != null && i0 != null && m != null && m !== i0 ? Math.max(0, Math.min(100, Math.round(100 * (a - i0) / (m - i0)))) : null; const u = o.unidad ? " " + esc(o.unidad) : "";
    return `<div class="mzob${o.tipo === "secundario" ? "" : " p"}"><div class="mzobh"><span class="mzl">${o.tipo === "secundario" ? "Secundario" : "Principal"}</span>${smartChips(smartObj(o, b))}</div><b>${esc(o.texto || "Sin texto")}</b>${o.deficit ? `<p class="mzdef">Para qué · ${esc(o.deficit)}</p>` : ""}
    ${i0 != null || m != null || a != null ? `<div class="mzm"><span>Inicio <b>${mzFmt(i0)}${u}</b></span><span>Ahora <b>${mzFmt(a)}${a != null ? u : ""}</b></span><span>Meta <b>${mzFmt(m)}${u}</b></span></div>` : ""}${p != null ? `<div class="mzpb"><i style="width:${p}%"></i></div>` : ""}
    <div class="mzch">${o.fuente === "e1rm" ? `<span>e1RM · ${esc(o.ref)}</span>` : o.fuente === "test" ? `<span>Test · ${esc(o.ref)}</span>` : ""}${o.fecha ? `<span>Hasta el ${esc(fdate(o.fecha, { day: "numeric", month: "short" }))}</span>` : ""}${p != null ? `<span>${p} % del camino</span>` : ""}</div></div>`; };
  const obHtml = `<section class="card mzc"><div class="mzhd"><h2>Objetivos SMART</h2>${ed("obj")}</div><p class="tiny muted mzpriv">Solo lo ves tú</p>${obs.length ? [...obs.filter(o => o.tipo !== "secundario"), ...obs.filter(o => o.tipo === "secundario")].map(obCard).join("") : `<p class="small muted">Sin objetivos todavía. Añade uno o varios principales y los secundarios.</p>`}</section>`;
  // Tests clave
  const tk = b.tests || [];
  const tRow = x => { const rs = ts.filter(r => r.nombre === x.nombre); const i0 = rs.filter(r => r.fecha >= addDays(ini, -14))[0] || null; const ul = rs.length ? rs[rs.length - 1] : null; const v0 = i0 ? num(i0.valor) : null, v1 = ul && ul !== i0 ? num(ul.valor) : null; const menos = ul && ul.mejor_es_menos; const swc = num(x.swc); const d = v0 != null && v1 != null ? (menos ? v0 - v1 : v1 - v0) : null; const cl = d == null ? "" : swc != null ? (d >= swc ? "ok" : d <= -swc ? "low" : "mid") : d > 0 ? "ok" : d < 0 ? "low" : "mid"; const u = (ul || i0 || {}).unidad || x.unidad || "";
    return `<tr><td><b>${esc(x.nombre)}</b><div class="tiny muted">${x.rol === "secundario" ? "Secundario" : "Principal"}${x.f_ini || x.f_fin ? ` · ${x.f_ini ? esc(fdate(x.f_ini, { day: "numeric", month: "short" })) : "?"} → ${x.f_fin ? esc(fdate(x.f_fin, { day: "numeric", month: "short" })) : "?"}` : ""}${swc != null ? ` · cambio mínimo ${esc(fmt(swc, 2))}` : ""}</div></td><td class="n">${v0 != null ? esc(fmt(v0, 2)) + " " + esc(u) : "—"}</td><td class="n ${cl}">${v1 != null ? esc(fmt(v1, 2)) + " " + esc(u) : "—"}</td><td class="n">${x.meta ? esc(x.meta) : "—"}</td></tr>`; };
  const tHtml = `<section class="card mzc"><div class="mzhd"><h2>Tests clave</h2>${ed("tests")}</div>${tk.length ? `<div class="tbl"><table class="mzt"><thead><tr><th>Test</th><th class="n">Inicio</th><th class="n">Último</th><th class="n">Meta</th></tr></thead><tbody>${tk.map(tRow).join("")}</tbody></table></div>` : `<p class="small muted">Elige el test principal y los secundarios del bloque. Tienen que medir lo que se entrena.</p>`}${b.plan_test ? `<p class="small mzpt">${esc(b.plan_test)}</p>` : ""}</section>`;
  // Microciclos
  const mi = b.micro || {};
  const mRow = (w, k) => { const x = mi[k] || {}; const e = ent.filter(a => mzWeek(ws, a.fecha) === k); const hp = e.filter(a => a.fecha <= t); const hh = hp.filter(a => a.hecho).length;
    return `<tr${k === cur ? ' class="now"' : ""}><td><b>${esc(w.nombre || "S" + (k + 1))}</b></td><td>${pill(w.tipo)}<div class="tiny muted">${esc(w.foco || "")}${x.notas ? `${w.foco ? " · " : ""}${esc(x.notas)}` : ""}</div></td><td class="n">${esc(x.rir || "—")}</td><td class="n">${esc(x.series || "—")}</td><td class="n ${hp.length ? (hh === hp.length ? "ok" : hh / hp.length >= .5 ? "mid" : "low") : ""}">${e.length ? `${hh}/${e.length}` : "—"}</td></tr>`; };
  const mHtml = `<section class="card mzc"><div class="mzhd"><h2>Microciclos</h2>${ed("micro")}</div><div class="tbl"><table class="mzt"><thead><tr><th>Sem.</th><th>Tipo y foco</th><th class="n">RIR</th><th class="n">Series</th><th class="n">Hecho</th></tr></thead><tbody>${ws.map(mRow).join("")}</tbody></table></div></section>`;
  // Progresión de ejercicios clave
  const cnt = {}; ent.filter(a => a.tipo === "workout").forEach(a => ((a.contenido || {}).ejercicios || []).forEach(e => { if (volSeries(e)) cnt[e.nombre] = (cnt[e.nombre] || 0) + 1; }));
  const clave = (b.clave && b.clave.length ? b.clave : Object.entries(cnt).sort((x, y) => y[1] - x[1]).slice(0, 3).map(x => x[0]));
  const presOf = (n, k) => { for (const a of ent) { if (mzWeek(ws, a.fecha) !== k || a.tipo !== "workout") continue; const e = ((a.contenido || {}).ejercicios || []).find(x => x.nombre === n); if (e) return mzPres(e); } return ""; };
  const pHtml = `<section class="card mzc"><div class="mzhd"><h2>Progresión de los ejercicios clave</h2>${ed("clave", "Elegir")}</div>${clave.length ? `<div class="mzgw"><div class="mzg" style="grid-template-columns:82px repeat(${ws.length},minmax(62px,1fr))"><div class="h"></div>${ws.map((w, k) => `<div class="h${k === cur ? " now" : ""}">${esc(w.nombre || "S" + (k + 1))}</div>`).join("")}
    ${clave.map(n => `<div class="e">${esc(n)}</div>${ws.map((w, k) => { const p = presOf(n, k), r = E[n + "|" + k]; return `<div class="cell${w.fin < t || r ? "" : " f"}"><b>${esc(p || "—")}</b><span>${r ? "e1RM " + esc(fmt(r)) : w.inicio > t ? "pendiente" : "—"}</span></div>`; }).join("")}`).join("")}</div></div><p class="tiny muted" style="margin:8px 0 0">Arriba lo programado, abajo el mejor e1RM que hizo esa semana.</p>` : `<p class="small muted">Programa los entrenos del mesociclo y aquí verás la progresión de sus ejercicios principales.</p>`}</section>`;
  // Sesiones de la semana elegida
  const sw = S.mzW != null && S.mzW < ws.length ? S.mzW : Math.max(0, cur);
  const ses = ent.filter(a => mzWeek(ws, a.fecha) === sw);
  const sHtml = `<section class="card mzc"><div class="mzhd"><h2>Sesiones</h2><div class="seg mzseg2">${ws.map((w, k) => `<button data-act="mz-w" data-w="${k}" aria-pressed="${k === sw}">${esc(w.nombre || "S" + (k + 1))}</button>`).join("")}</div></div>
    ${ses.length ? `<div class="mzses">${ses.map(a => `<button class="mzsr" data-act="asig-edit" data-id="${esc(a.id)}"><span class="dot2${a.hecho ? " ok" : a.fecha < t ? " late" : ""}"></span><span class="grow"><b>${esc(a.titulo)}</b><small>${esc(cap(fdate(a.fecha, { weekday: "short", day: "numeric" })))} · ${esc(((a.contenido || {}).ejercicios || []).slice(0, 3).map(e => e.nombre).join(" · ") || TIPOS[a.tipo] || "")}</small></span><span class="mzab">Abrir</span></button>`).join("")}</div>` : `<p class="small muted">No hay entrenos programados esa semana.</p>`}</section>`;
  // Volumen por músculo de esa semana
  const v = {}; ses.filter(a => a.tipo === "workout").forEach(a => ((a.contenido || {}).ejercicios || []).forEach(e => { const n = volSeries(e); if (!n) return; const r = volEj(e, lib); if (r.m) Object.entries(r.m).forEach(([m, f]) => v[m] = (v[m] || 0) + n * f); }));
  const ms = VOL_ORD.filter(m => v[m]); const mx = Math.max(20, ...ms.map(m => v[m]));
  const vHtml = `<section class="card mzc"><div class="mzhd"><h2>Volumen por músculo · ${esc((ws[sw] || {}).nombre || "")}</h2><span class="tiny muted">series efectivas</span></div>${ms.length ? `<div class="mzvol">${ms.map(m => `<div class="mzvr"><span>${esc(m)}</span><i><em style="width:${Math.round(100 * v[m] / mx)}%"></em><u style="left:${Math.round(1000 / mx)}%"></u></i><b>${esc(fmt(v[m], 1))}</b></div>`).join("")}</div><p class="tiny muted" style="margin:8px 0 0">La raya naranja marca 10 series por semana.</p>` : `<p class="small muted">Sin series programadas esa semana.</p>`}</section>`;
  const nHtml = `<section class="card mzc"><div class="mzhd"><h2>Notas privadas</h2>${ed("notas")}</div>${b.notas ? `<p class="mznote">${esc(b.notas)}</p>` : `<p class="small muted">Sin notas.</p>`}</section>`;
  shell(b.nombre || "Mesociclo", `<div class="mzw">${hero}${faltasHtml}${obHtml}${tHtml}${mHtml}${pHtml}${sHtml}${vHtml}${nHtml}</div>`, { back: "c-" + encodeURIComponent(cid), sub: c.nombre });
}
// Editores
function mzObjRow(o = {}) {
  return `<div class="mzrow" data-mzr><div class="row"><select name="tipo" aria-label="Tipo"><option value="principal"${o.tipo !== "secundario" ? " selected" : ""}>Principal</option><option value="secundario"${o.tipo === "secundario" ? " selected" : ""}>Secundario</option></select><button type="button" class="btn ghost sm" data-act="mz-row-del" aria-label="Quitar">✕</button></div>
  <textarea name="texto" rows="2" placeholder="Ej. Subir el e1RM de sentadilla de 120 a 127,5 kg antes del 6 de diciembre">${esc(o.texto || "")}</textarea>
  <div class="row"><select name="fuente" aria-label="Cómo se mide"><option value="manual"${!o.fuente || o.fuente === "manual" ? " selected" : ""}>Lo apunto yo</option><option value="e1rm"${o.fuente === "e1rm" ? " selected" : ""}>e1RM de un ejercicio</option><option value="test"${o.fuente === "test" ? " selected" : ""}>Resultado de un test</option></select><input name="ref" list="mz-refs" value="${esc(o.ref || "")}" placeholder="Ejercicio o test" class="grow"></div>
  <div class="mzgrid4"><label>Inicio<input name="inicial" inputmode="decimal" value="${esc(o.inicial ?? "")}"></label><label>Ahora<input name="actual" inputmode="decimal" value="${esc(o.actual ?? "")}" placeholder="auto"></label><label>Meta<input name="meta" inputmode="decimal" value="${esc(o.meta ?? "")}"></label><label>Unidad<input name="unidad" value="${esc(o.unidad || "")}" placeholder="kg, cm…"></label></div>
  <label class="mzlab">Fecha límite<input type="date" name="fecha" value="${esc(o.fecha || "")}"></label>
  <label class="mzlab">Relevante · de qué déficit sale o para qué le sirve<input name="deficit" value="${esc(o.deficit || "")}" placeholder="Ej. Le falta fuerza en la salida de la guardia"></label>
  <label class="mzchk"><input type="checkbox" name="alcanzable" value="1"${o.alcanzable === true || o.alcanzable === "1" ? " checked" : ""}> Alcanzable para su nivel en este plazo</label>
  <div class="mzsm" data-smart>${smartChips(smartObj(o, (S.mz && (S.coach.pl.bloques || [])[S.mz.i]) || {}))}<span class="tiny muted" data-smf></span></div></div>`;
}
function mzTestRow(x = {}) {
  return `<div class="mzrow" data-mzr><div class="row"><input name="nombre" list="mz-tests" value="${esc(x.nombre || "")}" placeholder="Nombre del test, igual que en Tests" class="grow"><button type="button" class="btn ghost sm" data-act="mz-row-del" aria-label="Quitar">✕</button></div>
  <div class="mzgrid4"><label>Rol<select name="rol"><option value="principal"${x.rol !== "secundario" ? " selected" : ""}>Principal</option><option value="secundario"${x.rol === "secundario" ? " selected" : ""}>Secundario</option></select></label><label>Inicial<input type="date" name="f_ini" value="${esc(x.f_ini || "")}"></label><label>Final<input type="date" name="f_fin" value="${esc(x.f_fin || "")}"></label><label>Meta<input name="meta" value="${esc(x.meta || "")}" placeholder="117,5 kg"></label></div>
  <label class="mzlab">Cambio mínimo que cuenta como mejora<input name="swc" inputmode="decimal" value="${esc(x.swc ?? "")}" placeholder="Ej. 2,5"></label></div>`;
}
function mzEdit(k) {
  const { i, D } = S.mz || {}; const b = (S.coach.pl.bloques || [])[i]; if (!b) return;
  const exs = [...new Set(D.as.filter(a => a.tipo === "workout").flatMap(a => ((a.contenido || {}).ejercicios || []).map(e => e.nombre)))];
  const tns = [...new Set(D.ts.map(t => t.nombre))];
  const dl = `<datalist id="mz-refs">${[...exs, ...tns].map(n => `<option value="${esc(n)}">`).join("")}</datalist><datalist id="mz-tests">${tns.map(n => `<option value="${esc(n)}">`).join("")}</datalist>`;
  const wrap = (h, body, help = "") => sheet(`<h2>${h}</h2>${help ? `<p class="tiny muted" style="margin:0">${help}</p>` : ""}<form id="f-mz" data-k="${k}" class="mzf">${body}${dl}<button class="btn pri block">Guardar</button><button type="button" class="btn ghost block" data-act="close">Cancelar</button></form>`);
  if (k === "res") return wrap("Mesociclo", `<div class="f"><label>Nombre</label><input name="nombre" value="${esc(b.nombre || "")}" required></div><div class="f"><label>Modelo</label><select name="modelo"><option value="">Sin indicar</option>${Object.entries(MZ_MOD).map(([v, l]) => `<option value="${v}"${b.modelo === v ? " selected" : ""}>${l}</option>`).join("")}</select></div><div class="f"><label>Objetivo del bloque <span class="opt-l">privado</span></label><textarea name="objetivo" rows="2">${esc(b.objetivo || "")}</textarea></div><div class="f"><label>Familiarización y afinamiento para los tests <span class="opt-l">privado</span></label><textarea name="plan_test" rows="3" placeholder="Ej. Singles al 85-90 % en S3. Afinamiento en S4 con el volumen a la mitad.">${esc(b.plan_test || "")}</textarea></div>`, "El cliente solo ve el nombre, las semanas y el foco.");
  if (k === "obj") return wrap("Objetivos SMART", `<div id="mz-rows" class="mzrows">${(b.objetivos || []).map(mzObjRow).join("") || mzObjRow()}</div><button type="button" class="btn block" data-act="mz-row-add" data-t="obj">+ Añadir objetivo</button>`, "Cada objetivo tiene que ser SMART. S específico (qué ejercicio, test o medida), M medible (meta con número), A alcanzable (realista para su nivel y el plazo), R relevante (sale de un déficit o de lo que quiere) y T temporal (fecha dentro del bloque). Las letras se ponen en verde cuando se cumplen.");
  if (k === "tests") return wrap("Tests clave", `<div id="mz-rows" class="mzrows">${(b.tests || []).map(mzTestRow).join("") || mzTestRow()}</div><button type="button" class="btn block" data-act="mz-row-add" data-t="tests">+ Añadir test</button>`, "Usa el mismo nombre con el que guardas el test en Evolución › Tests para que se rellenen los resultados.");
  if (k === "micro") return wrap("Microciclos", (b.semanas || []).map((w, j) => { const x = (b.micro || {})[j] || {}; return `<div class="mzrow" data-w="${j}"><b>${esc(w.nombre || "S" + (j + 1))} <span class="tiny muted">${esc(fdate(w.inicio, { day: "numeric", month: "short" }))} – ${esc(fdate(w.fin, { day: "numeric", month: "short" }))}</span></b>
    <div class="mzgrid4"><label>Tipo<select name="tipo">${MZ_TIPOS.map(([v, l]) => `<option value="${v}"${(w.tipo || "carga") === v ? " selected" : ""}>${l}</option>`).join("")}</select></label><label>RIR<input name="rir" value="${esc(x.rir || "")}" placeholder="2–3"></label><label>Series<input name="series" value="${esc(x.series || "")}" placeholder="14"></label></div>
    <label class="mzlab">Foco <span class="opt-l">lo ve el cliente</span><input name="foco" value="${esc(w.foco || "")}"></label><label class="mzlab">Notas <span class="opt-l">privado</span><input name="notas" value="${esc(x.notas || "")}"></label></div>`; }).join(""), "El tipo y el foco los ve el cliente. RIR, series y notas son privados.");
  if (k === "clave") return wrap("Ejercicios clave", `<div class="f"><label>Uno por línea</label><textarea name="clave" rows="5" placeholder="${esc(exs.slice(0, 3).join("\n"))}">${esc((b.clave || []).join("\n"))}</textarea></div><p class="tiny muted">En este mesociclo: ${esc(exs.join(", ") || "sin entrenos todavía")}</p>`, "Si lo dejas vacío, se eligen los 3 que más se repiten.");
  if (k === "notas") return wrap("Notas privadas", `<div class="f"><textarea name="notas" rows="8">${esc(b.notas || "")}</textarea></div>`);
}
async function saveMz(f) {
  const { i } = S.mz; const k = f.dataset.k; const b = (S.coach.pl.bloques || [])[i]; const g = (el, n) => { const x = el.querySelector(`[name="${n}"]`); return x ? x.value.trim() : ""; };
  try {
    if (k === "res") await mzSave(i, { modelo: g(f, "modelo"), objetivo: g(f, "objetivo"), plan_test: g(f, "plan_test") }, { nombre: g(f, "nombre") });
    if (k === "obj") await mzSave(i, { objetivos: [...f.querySelectorAll("[data-mzr]")].map(r => ({ tipo: g(r, "tipo"), texto: g(r, "texto"), fuente: g(r, "fuente"), ref: g(r, "ref"), inicial: g(r, "inicial").replace(",", "."), actual: g(r, "actual").replace(",", "."), meta: g(r, "meta").replace(",", "."), unidad: g(r, "unidad"), fecha: g(r, "fecha"), deficit: g(r, "deficit"), alcanzable: !!(r.querySelector('[name="alcanzable"]') || {}).checked })).filter(o => o.texto) });
    if (k === "tests") await mzSave(i, { tests: [...f.querySelectorAll("[data-mzr]")].map(r => ({ nombre: g(r, "nombre"), rol: g(r, "rol"), f_ini: g(r, "f_ini"), f_fin: g(r, "f_fin"), meta: g(r, "meta"), swc: g(r, "swc").replace(",", ".") })).filter(x => x.nombre) });
    if (k === "micro") { const micro = {}; const semanas = (b.semanas || []).map((w, j) => { const r = f.querySelector(`[data-w="${j}"]`); micro[j] = { rir: g(r, "rir"), series: g(r, "series"), notas: g(r, "notas") }; return { ...w, tipo: g(r, "tipo"), foco: g(r, "foco") }; }); await mzSave(i, { micro }, { semanas }); }
    if (k === "clave") await mzSave(i, { clave: f.clave.value.split("\n").map(x => x.trim()).filter(Boolean) });
    if (k === "notas") await mzSave(i, { notas: f.notas.value.trim() });
    sheet(""); toast("Guardado"); viewMeso(location.hash.slice(1));
  } catch (e) { toast(errMsg(e)); }
}

/* ---- Series por músculo (programadas) ---- */
const VOL_ORD = ["Pecho", "Espalda", "Hombro", "Hombro posterior", "Bíceps", "Tríceps", "Cuádriceps", "Isquios", "Glúteo", "Gemelos", "Core", "Cuello"];
const VOL_RX = [[/hombro posterior|deltoides posterior|pajaro|face pull|contractora invertida|reverse fly/, "Hombro posterior"], [/triceps sural|soleo|gemelo|aquiles|pantorrilla|calf/, "Gemelos"], [/curl femoral|femoral|isquio|nordic|peso muerto rumano|good morning|rdl/, "Isquios"],
  [/extension de cuadriceps|cuadriceps|sentadilla|prensa|zancada|split squat|bulgara|step.?up|sissy|hack/, "Cuadriceps"], [/gluteo|hip thrust|puente|abduc|patada/, "Gluteo"], [/pecho|pectoral|press banca|press de banca|bench|apertura|contractora|fondos|flexion/, "Pecho"],
  [/dorsal|espalda|remo|jalon|dominada|pull.?over|pulldown|row/, "Espalda"], [/triceps|press frances|extension de codo|pushdown|patada de triceps/, "Triceps"], [/biceps|curl|martillo/, "Biceps"],
  [/manguito|rotador|hombro|deltoides|press militar|elevacion|elevaciones laterales|shoulder|arnold/, "Hombro"], [/core|abdominal|abdomen|oblicuo|pallof|plancha|rueda|lenador|dead.?bug|crunch|anti.?rotac|recto abdominal/, "Core"], [/cuello/, "Cuello"]];
const VOL_SEC = [[/press (de )?banca|bench|fondos|flexion|press inclinado|press de pecho/, "Triceps"], [/remo|jalon|dominada/, "Biceps"], [/sentadilla|prensa|zancada|split squat|bulgara/, "Gluteo"], [/peso muerto/, "Gluteo"], [/press militar|landmine press/, "Triceps"]];
const VOL_FIX = { Cuadriceps: "Cuádriceps", Gluteo: "Glúteo", Triceps: "Tríceps", Biceps: "Bíceps" };
const volNorm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const volMus = s => { const n = volNorm(s); for (const [rx, m] of VOL_RX) if (rx.test(n)) return VOL_FIX[m] || m; return null; };
const NO_VOL = /potencia|salto|pliometr|velocidad|sprint|cardio|movilidad|estiramiento|tecnica de carrera|aterrizaje|lanzamiento|calentamiento|skip|carrera|bici|rodaje|cuerda/;
function volEj(e, lib) {
  const nom = e.nombre || ""; const L = lib.find(x => volNorm(x.nombre) === volNorm(nom)); const g = (e.grupo || (L && L.grupo) || "").trim();
  if (NO_VOL.test(volNorm(g + " " + nom)) && !volMus(g)) return { otro: true };
  const out = {};
  if (g) { g.split(/[,/;+]| y /).map(x => volMus(x)).filter(Boolean).forEach((m, i) => { if (out[m] == null) out[m] = i === 0 ? 1 : 0.5; }); }
  if (!Object.keys(out).length) { const m = volMus(nom); if (m) { out[m] = 1; const n = volNorm(nom); for (const [rx, sm] of VOL_SEC) { const k = VOL_FIX[sm] || sm; if (rx.test(n) && out[k] == null) { out[k] = 0.5; break; } } } }
  return Object.keys(out).length ? { m: out } : { sin: true };
}
function volSeries(e) { if (e.series && e.series.length) return e.series.filter(x => !/aprox|calent|warm/i.test(String(x.tipo || x.nota || ""))).length; const all = [...String(e.sxr || "").matchAll(/(\d+)\s*[x×]/gi)].map(m => +m[1]); return all.length ? Math.min(all.reduce((a, b) => a + b, 0), 12) : 0; }
async function volWeek(cid, w0, lib) {
  const xs = await q(sb.from("assignments").select("contenido,tipo").eq("client_id", cid).eq("tipo", "workout").gte("fecha", w0).lte("fecha", addDays(w0, 6)));
  const v = {}, sin = {}; let otros = 0;
  xs.forEach(a => ((a.contenido || {}).ejercicios || []).forEach(e => { const n = volSeries(e); if (!n) return; const r = volEj(e, lib); if (r.otro) { otros += n; return; } if (r.sin) { sin[e.nombre] = (sin[e.nombre] || 0) + n; return; } Object.entries(r.m).forEach(([m, f]) => v[m] = (v[m] || 0) + n * f); }));
  return { v, sin, otros, ses: xs.length };
}
async function volCard(c, pl) {
  const vt = S.coach.volTab || "mus";
  const seg = `<div class="seg volseg" aria-label="Vista del volumen"><button data-act="vol-tab" data-t="mus" aria-pressed="${vt === "mus"}">Series por músculo</button><button data-act="vol-tab" data-t="prog" aria-pressed="${vt === "prog"}">Progreso del volumen</button></div>`;
  if (vt === "prog") return `<div class="card vol">${seg}${await volProg(c, pl)}</div>`;
  return (await volCardMus(c, pl)).replace('<div class="card vol">', `<div class="card vol">${seg}`);
}
/* ---- Progreso del volumen: semanas y días en una sola gráfica, con los mesociclos marcados ---- */
const efect = x => !x.hecho && (num(x.kg) != null || num(x.reps) != null) && !/aprox|calent|warm/i.test(String(x.tipo || ""));
const vchartEnd = () => { document.querySelectorAll(".vchart").forEach(e => { e.scrollLeft = e.scrollWidth; }); if (S.coach.evoFocus) { const el = document.getElementById("evc-" + S.coach.evoFocus); S.coach.evoFocus = null; if (el) el.scrollIntoView({ block: "start" }); } };
async function volProg(c, pl) {
  const t = today(), N = S.coach.volN || 12, m = S.coach.volM || "series";
  const w1 = monday(t), w0 = addDays(w1, -7 * (N - 1)), end = addDays(w1, 6);
  const [wo, as] = await Promise.all([q(sb.from("workouts").select("fecha,sets").eq("client_id", c.id).gte("fecha", w0).lte("fecha", end)), q(sb.from("assignments").select("fecha,contenido").eq("client_id", c.id).eq("tipo", "workout").gte("fecha", w0).lte("fecha", end))]);
  const done = {}, plan = {};
  wo.forEach(w => (w.sets || []).filter(efect).forEach(x => { done[w.fecha] = (done[w.fecha] || 0) + (m === "kg" ? (num(x.kg) || 0) * (num(x.reps) || 0) : 1); }));
  if (m === "series") as.forEach(a => ((a.contenido || {}).ejercicios || []).forEach(e => { plan[a.fecha] = (plan[a.fecha] || 0) + volSeries(e); }));
  const days = Array.from({ length: N * 7 }, (_, i) => addDays(w0, i));
  const wkTot = k => days.slice(k * 7, k * 7 + 7).reduce((s2, d) => s2 + (done[d] || 0), 0), wkPlan = k => days.slice(k * 7, k * 7 + 7).reduce((s2, d) => s2 + (plan[d] || 0), 0);
  const mx = Math.max(1, ...days.map(d => Math.max(done[d] || 0, plan[d] || 0)));
  // Mesociclos que tocan el rango
  const bl = (pl.bloques || []).filter(b => (b.semanas || []).length).map((b, i) => ({ b, i, ini: b.semanas[0].inicio, fin: b.semanas[b.semanas.length - 1].fin })).filter(x => x.fin >= w0 && x.ini <= end);
  const wInfo = d => { const mid = addDays(d, 3); for (const b of pl.bloques || []) { const w = (b.semanas || []).find(s2 => s2.inicio <= mid && mid <= s2.fin); if (w) return w; } return null; };
  // Geometría
  const slot = 11, gap = 14, wkW = slot * 7, W = 48 + N * wkW + (N - 1) * gap + 12, top = 64, H = 300, base = H - 46, ch = base - top;
  const X = (k, j) => 48 + k * (wkW + gap) + j * slot; const Y = v => base - ch * v / mx;
  const fmtV = v => m === "kg" ? (v >= 1000 ? fmt(v / 1000, 1) + " t" : fmt(Math.round(v)) + " kg") : fmt(v, 0);
  const COL = ["#e8491a", "#2a6fdb", "#1d7f55", "#7a5af5", "#b7791f"];
  let g = "";
  bl.forEach((x, n) => { const a = Math.max(0, Math.floor(daysBetween(w0, addDays(x.ini, 3)) / 7)), z = Math.min(N - 1, Math.floor(daysBetween(w0, addDays(x.fin, -3)) / 7)); if (z < a) return;
    const x0 = X(a, 0) - gap / 2 + 2, x1 = X(z, 7) + gap / 2 - 2, col = COL[x.i % COL.length]; const obj = ((((c.ficha || {}).mesos || [])[x.i] || {}).objetivo) || x.b.objetivo || "";
    g += `<rect x="${x0}" y="6" width="${x1 - x0}" height="${base - 2}" rx="10" fill="${col}" opacity=".06"/><rect x="${x0}" y="6" width="${x1 - x0}" height="3" rx="1.5" fill="${col}"/>
      ${(() => { const cut = (str, px) => { const n = Math.max(4, Math.floor((x1 - x0 - 16) / px)); return str.length > n ? str.slice(0, n - 1) + "…" : str; }; return `<text x="${x0 + 8}" y="26" class="mzn" fill="${col}">${esc(cut(x.b.nombre || "Mesociclo", 7.4))}</text>${obj ? `<text x="${x0 + 8}" y="42" class="mzo">${esc(cut(obj, 6.2))}</text>` : ""}`; })()}`; });
  [0.5, 1].forEach(f => { g += `<line x1="44" x2="${W - 8}" y1="${Y(mx * f)}" y2="${Y(mx * f)}" stroke="var(--line)" stroke-dasharray="3 4"/><text x="40" y="${Y(mx * f) + 4}" text-anchor="end" class="vax">${fmtV(mx * f)}</text>`; });
  g += `<line x1="44" x2="${W - 8}" y1="${base}" y2="${base}" stroke="var(--line)"/>`;
  for (let k = 0; k < N; k++) {
    const wd = days[k * 7], wi = wInfo(wd), tot = wkTot(k), pt = wkPlan(k), now = wd === w1;
    for (let j = 0; j < 7; j++) { const d = days[k * 7 + j], v = done[d] || 0, pv = plan[d] || 0, x = X(k, j) + 1.5, bw = slot - 3;
      if (pv) g += `<rect x="${x}" y="${Y(pv)}" width="${bw}" height="${base - Y(pv)}" rx="2" fill="none" stroke="var(--muted)" stroke-opacity=".55" stroke-dasharray="2 2"><title>${esc(fdate(d, { weekday: "short", day: "numeric", month: "short" }))} · programado ${fmtV(pv)}</title></rect>`;
      if (v) g += `<rect x="${x}" y="${Y(v)}" width="${bw}" height="${base - Y(v)}" rx="2" fill="${wi && wi.tipo === "descarga" ? "var(--c-tarea)" : "var(--accent)"}"${d > t ? ' opacity=".4"' : ""}><title>${esc(fdate(d, { weekday: "short", day: "numeric", month: "short" }))} · hecho ${fmtV(v)}${pv ? " de " + fmtV(pv) + " programadas" : ""}</title></rect>`; }
    const cx = X(k, 3.5);
    g += `<text x="${cx}" y="${base + 16}" text-anchor="middle" class="vwk${now ? " now" : ""}">${esc(wi ? semTxt(wi.nombre).replace("Semana ", "S") : fdate(wd, { day: "numeric", month: "short" }))}</text><text x="${cx}" y="${base + 30}" text-anchor="middle" class="vwd">${esc(fdate(wd, { day: "numeric", month: "short" }))}</text>`;
    if (tot || pt) g += `<text x="${cx}" y="${Math.min(Y(Math.max(...days.slice(k * 7, k * 7 + 7).map(d => Math.max(done[d] || 0, plan[d] || 0)))) - 6, base - 6)}" text-anchor="middle" class="vtot">${fmtV(tot)}${pt && m === "series" ? `<tspan class="vpl">/${fmt(pt, 0)}</tspan>` : ""}</text>`;
    if (k && N > 1) g += `<line x1="${X(k, 0) - gap / 2}" x2="${X(k, 0) - gap / 2}" y1="${base}" y2="${base + 6}" stroke="var(--line)"/>`;
  }
  const nd = daysBetween(w1, t) + 1; const tots = Array.from({ length: N }, (_, k) => wkTot(k)), last = tots[N - 1], prev = days.slice((N - 2) * 7, (N - 2) * 7 + nd).reduce((s2, d) => s2 + (done[d] || 0), 0), hasData = tots.some(Boolean) || Object.keys(plan).length;
  const opts = `<div class="vopt"><div class="seg sm">${[["series", "Series"], ["kg", "Kg totales"]].map(([k, l]) => `<button data-act="vol-m" data-m="${k}" aria-pressed="${m === k}">${l}</button>`).join("")}</div><div class="seg sm">${[8, 12, 24].map(n => `<button data-act="vol-n" data-n="${n}" aria-pressed="${N === n}">${n} sem</button>`).join("")}</div></div>`;
  return `${opts}${hasData ? `<p class="tiny muted volsum"><b>${fmtV(last)}</b> ${m === "kg" ? "levantados" : "series hechas"} esta semana${prev ? ` · <span class="${last >= prev ? "up" : "down"}">${last >= prev ? "+" : ""}${Math.round(100 * (last / prev - 1))} %</span> vs los mismos días de la anterior` : ""}</p>
  <div class="vchart"><svg viewBox="0 0 ${W} ${H}" style="min-width:${Math.min(W, 640)}px" role="img" aria-label="Volumen por día y semana">${g}</svg></div>
  <div class="leg tiny muted"><span><i style="background:var(--accent)"></i>Hecho</span><span><i style="background:var(--c-tarea)"></i>Semana de descarga</span>${m === "series" ? `<span><i class="vleg-pl"></i>Programado</span>` : ""}<span>Número sobre cada semana: total${m === "series" ? " hecho / programado" : ""}</span></div>` : `<div class="empty">Aún no hay entrenos registrados en estas semanas</div>`}`;
}
async function volCardMus(c, pl) {
  const lib = await exLib().catch(() => []); const w0 = S.coach.volW || monday(today()); const wp = addDays(w0, -7);
  const [A, B] = await Promise.all([volWeek(c.id, w0, lib), volWeek(c.id, wp, lib)]);
  const ms = [...VOL_ORD.filter(m => A.v[m] || B.v[m]), ...Object.keys(A.v).filter(m => !VOL_ORD.includes(m))].sort((a, b) => (A.v[b] || 0) - (A.v[a] || 0));
  const tot = Object.values(A.v).reduce((a, b) => a + b, 0), totB = Object.values(B.v).reduce((a, b) => a + b, 0);
  const MAX = Math.max(24, ...ms.map(m => A.v[m] || 0)); const pc = x => (100 * x / MAX).toFixed(1) + "%";
  const nav = `<div class="volnav"><button class="cnav" data-act="vol-w" data-w="${wp}" aria-label="Semana anterior">‹</button><span>${esc(fdate(w0, { day: "numeric", month: "short" }))} – ${esc(fdate(addDays(w0, 6), { day: "numeric", month: "short" }))}</span><button class="cnav" data-act="vol-w" data-w="${addDays(w0, 7)}" aria-label="Semana siguiente">›</button></div>`;
  const sinL = Object.entries(A.sin);
  if (!ms.length) return `<div class="card vol"><div class="segh"><h2>Series por músculo</h2>${nav}</div><div class="empty">${A.ses ? "Los entrenos de esta semana no tienen ejercicios con músculo reconocido" : "No hay entrenos programados esta semana"}</div></div>`;
  return `<div class="card vol"><div class="segh"><h2>Series por músculo</h2>${nav}</div>
  <p class="tiny muted volsum"><b>${fmt(tot, 1)}</b> series efectivas en ${A.ses} entreno${A.ses === 1 ? "" : "s"}${totB ? ` · <span class="${tot >= totB ? "up" : "down"}">${tot >= totB ? "+" : ""}${Math.round(100 * (tot / totB - 1))} %</span> vs la semana anterior` : ""}</p>
  <div class="vrows">${ms.map(m => { const v = A.v[m] || 0, p = B.v[m] || 0, d = p ? Math.round(100 * (v / p - 1)) : null; const k = v < 10 ? "lo" : v > 20 ? "hi" : "ok";
    return `<div class="vr"><span class="vn">${esc(m)}</span><span class="vt"><i class="vband" style="left:${pc(10)};width:${pc(10)}"></i><i class="vb ${k}" style="width:${pc(v)}"></i></span><span class="vv"><b>${fmt(v, 1)}</b>${d != null && d !== 0 ? `<em class="${d > 0 ? "up" : "down"}">${d > 0 ? "+" : ""}${d} %</em>` : ""}</span></div>`; }).join("")}</div>
  <p class="tiny muted volfoot">Franja gris: 10–20 series a la semana, el rango habitual para hipertrofia. El 2.º músculo de un ejercicio cuenta media serie. Potencia, saltos, movilidad y cardio no cuentan${A.otros ? ` (${A.otros} series esta semana)` : ""}.</p>
  ${sinL.length ? `<details class="volsin"><summary>${sinL.length} ejercicio${sinL.length > 1 ? "s" : ""} sin músculo asignado</summary><p class="tiny muted">Ponles el grupo muscular en Librería › Ejercicios para que cuenten.</p><ul>${sinL.map(([n, k]) => `<li>${esc(n)} <span class="muted">· ${k} series</span></li>`).join("")}</ul></details>` : ""}</div>`;
}

/* ---- Planificación ---- */
async function tabPlan(c, pl) {
  const t = today(); const m = S.coach.calM || t.slice(0, 7); S.coach.calM = m;
  const first = m + "-01", last = iso(new Date(+m.slice(0, 4), +m.slice(5, 7), 0));
  const g0 = monday(first), g1 = addDays(monday(last), 6);
  const [as, ev, wo] = await Promise.all([q(sb.from("assignments").select("*").eq("client_id", c.id).gte("fecha", g0).lte("fecha", g1).order("orden")), q(sb.from("events").select("*").eq("client_id", c.id).lte("fecha", g1).order("fecha")), q(sb.from("workouts").select("id,fecha,dia,assignment_id").eq("client_id", c.id).gte("fecha", g0).lte("fecha", g1))]);
  S.coach.asig = as;
  const weekInfo = d => { for (const b of pl.bloques || []) { const w = (b.semanas || []).find(s => s.inicio <= addDays(d, 6) && d <= s.fin); if (w) return { b: b.nombre, s: w.nombre, tipo: w.tipo || "carga", foco: w.foco || "" }; } return null; };
  const DN = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  let rows = "", lastB = "";
  for (let d = g0; d <= g1; d = addDays(d, 7)) {
    const wi = weekInfo(d); const wa = as.filter(x => x.fecha >= d && x.fecha <= addDays(d, 6) && x.visible && x.tipo !== "nota"); const wp = wa.filter(x => x.fecha <= t); const wh = wp.filter(x => x.hecho).length;
    const nb = wi && wi.b !== lastB; if (wi) lastB = wi.b;
    const now = d <= t && t <= addDays(d, 6);
    rows += `<div class="pweek">${wi || now ? `<div class="pwl2">${wi ? `<span class="wtag t-${esc(wi.tipo)}">${esc(wi.s)}</span>` : ""}<span class="wname">${[wi && nb ? wi.b : "", wi && wi.tipo !== "carga" ? cap(wi.tipo) : ""].filter(Boolean).map(esc).join(" · ")}</span>${now ? `<span class="wnow">Esta semana</span>` : ""}</div>` : ""}<div class="pgrid">`;
    for (let k = 0; k < 7; k++) {
      const day = addDays(d, k); const items = as.filter(x => x.fecha === day); const evs = ev.filter(e => e.fecha <= day && day <= (e.fin || e.fecha)); const libres = wo.filter(w => w.fecha === day && !w.assignment_id);
      const cls = `${day.slice(0, 7) !== m ? " out" : ""}${day === t ? " hoy" : ""}${day < t ? " past" : ""}${k >= 5 ? " we" : ""}`;
      if (day.slice(0, 7) !== m) { rows += `<div class="pday out" data-day="${day}"></div>`; continue; }
      rows += `<div class="pday${cls}" data-day="${day}" data-act="day-open" data-d="${day}" role="button" tabindex="0" aria-label="Ver el ${esc(fdate(day, { weekday: "long", day: "numeric" }))}"><div class="pdh"><span class="dn">${+day.slice(8)}</span><button class="padd" data-act="asig-new" data-d="${day}" aria-label="Añadir el ${esc(fdate(day))}">+</button></div>
      ${evs.map(e => `<button class="pch tp-evento" data-act="ev-edit" data-id="${esc(e.id)}"><i class="pi">★</i>${esc(e.titulo)}</button>`).join("")}
      ${items.map(x => `<button class="pch tp-${esc(x.tipo)}${x.hecho ? " ok" : !x.hecho && day < t ? " late" : ""}${x.visible ? "" : " hid"}" data-act="asig-edit" data-id="${esc(x.id)}" data-drag="${esc(x.id)}" title="${esc(TIPOS[x.tipo] || "")}${x.hecho ? " · hecho" : day < t ? " · sin hacer" : ""}${x.visible ? "" : " · oculto"}">${x.hecho ? `<i class="pi ok">✓</i>` : !x.hecho && day < t && x.tipo !== "nota" ? `<i class="pi no">!</i>` : ""}${esc(x.titulo)}</button>`).join("")}
      ${libres.map(w => `<span class="pch tp-workout ok"><i class="pi ok">✓</i>${esc(w.dia || "Entreno libre")}</span>`).join("")}</div>`;
    }
    rows += `</div></div>`;
  }
  const mN = parseD(first).toLocaleDateString("es-ES", { month: "long" }), yN = first.slice(0, 4);
  const prevM = iso(new Date(+m.slice(0, 4), +m.slice(5, 7) - 2, 1)).slice(0, 7), nextM = iso(new Date(+m.slice(0, 4), +m.slice(5, 7), 1)).slice(0, 7);
  const tot = as.filter(x => x.fecha >= first && x.fecha <= last && x.fecha <= t && x.visible && x.tipo !== "nota"); const pct = tot.length ? Math.round(100 * tot.filter(x => x.hecho).length / tot.length) : null;
  const mes = as.filter(x => x.fecha >= first && x.fecha <= last && x.tipo !== "nota");
  const top = mesoBar(pl, t); const vol = await volCard(c, pl);
  return `${top}<div class="card cal"><div class="calhead"><div class="calnav"><button class="cnav" data-act="pm" data-m="${prevM}" aria-label="Mes anterior">‹</button><h2>${esc(cap(mN))} <span>${esc(yN)}</span></h2><button class="cnav" data-act="pm" data-m="${nextM}" aria-label="Mes siguiente">›</button>${m !== t.slice(0, 7) ? `<button class="btn ghost sm" data-act="pm" data-m="${t.slice(0, 7)}">Hoy</button>` : ""}</div>
    <div class="calact"><button class="btn sm pri" data-act="asig-new" data-d="${t}">+ Añadir</button>
    <details class="more"><summary class="btn sm" aria-label="Más opciones">Más ▾</summary><div class="menu"><button data-act="prog-asignar">Programar un programa</button><button data-act="prog-desde-cal">Guardar semanas como programa</button><hr><button data-act="copiar-semana">Copiar semana</button><button data-act="borrar-semana">Vaciar semana</button><hr><button data-act="meso-edit">Mesociclos</button></div></details></div></div>
  <div class="pgrid phead">${DN.map(n => `<span>${n}</span>`).join("")}</div>${rows}${calLegend(new Set([...as.map(x => x.tipo), ...(ev.length ? ["evento"] : []), ...(wo.some(w => !w.assignment_id) ? ["workout"] : [])]), ["hecho", "late", ...(as.some(x => !x.visible) ? ["hid"] : [])])}</div>${vol}`;
}
async function openAsig(id, fecha, pre, editar) {
  await exLib(); const tpls = await tplLib();
  const x = id ? (await q(sb.from("assignments").select("*").eq("id", id).limit(1)))[0] : { tipo: "workout", fecha, titulo: "", contenido: {}, visible: true, ...(pre || {}) };
  if (!x) return; S.sub.asigTipo = x.tipo; S.sub.tpls = tpls;
  const logs = id && (x.tipo === "workout" || x.tipo === "cardio") ? await q(sb.from("workouts").select("*").eq("assignment_id", id)) : [];
  const res = (x.resultado && x.resultado.respuestas) || [];
  const extraDone = id && x.hecho && !editar ? await doneData(x).catch(() => "") : "";
  if (id && x.hecho && !editar) { // Tarea hecha: primero lo que hizo el cliente
    S.coach.wo = { ...(S.coach.wo || {}), ...Object.fromEntries(logs.map(w => [w.id, w])) };
    sheet(`<h2>${esc(x.titulo || TIPOS[x.tipo] || "Tarea")}</h2><p class="tiny muted" style="margin:-4px 0 0">${tipoChip(x.tipo)} ${esc(cap(fdate(x.fecha, { weekday: "long", day: "numeric", month: "long" })))} · <span class="ok-t">Hecha${x.hecho_en ? " " + esc(relTime(x.hecho_en)) : ""}</span></p>
    ${logs.map(w => `<div class="svin solo"><div class="svk full">${sesKpis(w).map(([v, l]) => `<span><b>${esc(v)}</b><em>${l}</em></span>`).join("")}</div>${sesBody(w)}<div class="svact"><button type="button" class="btn sm" data-act="wo-edit" data-id="${esc(w.id)}">Corregir datos</button></div></div>`).join("")}
    ${extraDone}${resExtra(x)}${res.length || x.respuesta ? `<div class="card"><h2>Respuesta del cliente</h2>${res.map(r => `<p class="small" style="margin:4px 0"><b>${esc(r.p)}</b><br>${esc(r.r || "—")}</p>`).join("")}${x.respuesta && !logs.some(w => w.comentario === x.respuesta) ? `<p class="small" style="margin:4px 0;white-space:pre-wrap">${esc(x.respuesta)}</p>` : ""}</div>` : ""}
    ${!logs.length && !extraDone && !res.length && !x.respuesta && !resExtra(x) ? `<p class="small muted">La marcó como hecha sin apuntar datos.</p>` : ""}
    <button type="button" class="btn block" data-act="close">Cerrar</button><button type="button" class="lnk ddedit" data-act="asig-edit2" data-id="${esc(id)}">Editar la tarea programada</button>`, "wide");
    return;
  }
  sheet(`<h2>${id ? "Editar" : "Añadir"} · ${esc(fdate(x.fecha, { weekday: "long", day: "numeric", month: "long" }))}</h2>
  <form id="f-asig" class="sform" data-id="${esc(id || "")}">
  ${!id ? `<div class="tpick" role="group" aria-label="Tipo">${[...Object.entries(TIPOS), ["evento", "Evento"]].map(([k, l]) => `<button type="button" class="tp-${k}" data-act="asig-tipo" data-t="${k}" aria-pressed="${x.tipo === k}">${ICON[{ workout: "entreno", cardio: "t_cardio", formulario: "doc", nota: "t_msg", peso: "t_peso", fotos: "t_foto", medidas: "t_med", tarea: "t_tarea", evento: "cal" }[k]] || ""}<span>${l}</span></button>`).join("")}</div>` : `<p class="small" style="margin:0">${tipoChip(x.tipo)}${x.hecho ? ` <span class="chip ok">Hecho ${x.hecho_en ? esc(relTime(x.hecho_en)) : ""}</span>` : ""}${x.programa ? ` <span class="chip">${esc(x.programa)}</span>` : ""}</p>`}
  <div id="asig-body">${asigBody(x, tpls)}</div>
  ${logs.length ? `<div class="card"><h2>Lo que registró</h2>${logs.map(w => `<p class="tiny muted" style="margin:0 0 4px">${esc(fdate(w.fecha))}${w.rpe_sesion != null ? " · dureza " + w.rpe_sesion + "/10" : ""}${w.duracion_min ? " · " + w.duracion_min + " min" : ""}</p><table><tbody>${Object.entries((w.sets || []).reduce((a, s) => { (a[s.ejercicio] = a[s.ejercicio] || []).push(s); return a; }, {})).map(([ex, ss]) => `<tr><td>${esc(ex)}</td><td class="n">${esc(ss.map(s => s.hecho ? "hecho" : `${s.kg ?? "?"}×${s.reps ?? "?"}${s.rir != null ? " @" + s.rir : ""}`).join(" · "))}</td></tr>`).join("")}</tbody></table>${w.comentario ? `<p class="small">${esc(w.comentario)}</p>` : ""}`).join("")}</div>` : ""}
  ${resExtra(x)}${res.length || x.respuesta ? `<div class="card"><h2>Respuesta del cliente</h2>${res.map(r => `<p class="small" style="margin:4px 0"><b>${esc(r.p)}</b><br>${esc(r.r || "—")}</p>`).join("")}${x.respuesta ? `<p class="small" style="margin:4px 0"><b>Comentario:</b> ${esc(x.respuesta)}</p>` : ""}</div>` : ""}
  <button class="btn pri block">Guardar</button>
  ${id ? `<div class="row"><input type="date" name="dup_fecha" value="${esc(addDays(x.fecha, 7))}" aria-label="Fecha para duplicar" style="width:auto"><button type="button" class="btn sm" data-act="asig-dup" data-id="${esc(id)}">Duplicar en esa fecha</button><span class="grow"></span><button type="button" class="btn sm ghost" data-act="asig-del" data-id="${esc(id)}" style="color:var(--bad)">Borrar</button></div>` : ""}
  <button type="button" class="btn ghost" data-act="close">Cerrar</button></form>${exDatalist()}`, "wide");
}
/* ================= Detalles propios de cada tipo ================= */
const CARDIO_MOD = [["pasos", "Pasos / caminar"], ["correr", "Correr"], ["bici", "Bici"], ["eliptica", "Elíptica"], ["remo", "Remo"], ["airbike", "Air-bike"], ["natacion", "Natación"], ["comba", "Comba"], ["otro", "Otro"]];
const CARDIO_FMT = [["continuo", "Continuo"], ["intervalos", "Intervalos"], ["diario", "Objetivo diario"]];
const CARDIO_REG = [["min", "Minutos"], ["km", "Distancia (km)"], ["pasos", "Pasos"], ["fc", "FC media"], ["rpe", "Dureza 1–10"]];
const CARDIO_REG_DEF = { pasos: ["pasos"], correr: ["min", "km", "fc", "rpe"], bici: ["min", "km", "fc", "rpe"], natacion: ["min", "km", "rpe"] };
const ZONAS = [["", "Sin indicar"], ["Z1", "Z1 · Muy suave (RPE 2–3)"], ["Z2", "Z2 · Suave, puedes hablar (RPE 3–4)"], ["Z3", "Z3 · Moderado (RPE 5–6)"], ["Z4", "Z4 · Duro (RPE 7–8)"], ["Z5", "Z5 · Máximo (RPE 9–10)"]];
const FOTO_V = [["frente", "De frente"], ["perfil_d", "Perfil derecho"], ["perfil_i", "Perfil izquierdo"], ["espalda", "De espaldas"], ["frente_c", "Frente contraído"], ["espalda_c", "Espalda contraída"]];
const FOTO_DEF = ["frente", "perfil_d", "espalda"];
const FOTO_COND = ["Misma luz y mismo sitio que la última vez", "Ropa interior o bañador", "Por la mañana, en ayunas", "Móvil a la altura del ombligo, a 2–3 metros", "Postura relajada, brazos a los lados"];
const PESO_MOM = [["ayunas", "En ayunas, después de ir al baño"], ["libre", "Cuando pueda (siempre a la misma hora)"], ["noche", "Por la noche, antes de dormir"]];
const MSG_PLANT = ["Buenos días 💪 Hoy toca entreno. ¡A por ello!", "Recuerda rellenar el cuestionario por la mañana, en ayunas y después de ir al baño.", "Recuerda pesarte mañana en ayunas, después de ir al baño.", "¿Qué tal va la semana? Cualquier cosa me escribes.", "Esta semana es de descarga: baja el ritmo y recupera. Es parte del plan.", "Mañana toca revisión semanal: fotos, medidas y cuestionario. ¡Gracias!"];
const REV_SEMANAL = ["1-10: ¿Cómo valoras la semana en general?", "1-10: ¿Cómo has cumplido los entrenos?", "1-10: ¿Y los hábitos (pasos, sueño, comida)?", "1-5: Estrés medio de la semana", "Sí/No: ¿Has tenido alguna molestia o dolor?", "¿Qué ha ido mejor esta semana?", "¿Qué te ha costado más?", "¿Algo que deba saber para la semana que viene?"];
const WELL_OPC = [["sueno_h", "Horas de sueño"], ["fc", "Pulso en reposo"], ["hrv", "HRV / VFC"], ["apetito", "Apetito"], ["molestia", "Molestias (zona y dolor)"], ["peso", "Peso en ayunas"], ["comentario", "Comentario libre"]];
const WELL_DEF = ["sueno_h", "fc", "hrv", "apetito", "molestia", "comentario"];
const chk = (name, val, on, label, sub) => `<label class="mchk"><input type="checkbox" name="${name}" value="${esc(val)}" ${on ? "checked" : ""}><span><b>${esc(label)}</b>${sub ? `<br><span class="tiny muted">${esc(sub)}</span>` : ""}</span></label>`;
const chkSet = (root, name) => [...root.querySelectorAll(`input[name="${name}"]:checked`)].map(i => i.value);
const gv = (root, n) => { const e = root.querySelector(`[name="${n}"]`); return e ? (e.type === "checkbox" ? e.checked : e.value.trim()) : ""; };
// Preguntas: "1-10: texto", "1-5: texto", "Sí/No: texto" o texto libre
const parseQ = p => { const m = String(p).match(/^\s*(1-10|1-5|s[ií]\/no)\s*:\s*(.+)$/i); return m ? { tipo: /s/i.test(m[1]) ? "sn" : m[1], texto: m[2] } : { tipo: "txt", texto: String(p) }; };

function cardioEditor(c = {}) {
  const mod = c.modalidad || "", reg = c.registrar || CARDIO_REG_DEF[mod] || ["min", "rpe"];
  return `<div class="wed"><div class="grid3"><div class="f"><label>Modalidad</label><select name="c_mod" data-act-change="c-mod">${CARDIO_MOD.map(([k, l]) => `<option value="${k}" ${mod === k ? "selected" : ""}>${l}</option>`).join("")}</select></div><div class="f"><label>Formato</label><select name="c_fmt" data-act-change="c-fmt">${CARDIO_FMT.map(([k, l]) => `<option value="${k}" ${(c.formato || "continuo") === k ? "selected" : ""}>${l}</option>`).join("")}</select></div><div class="f"><label>Intensidad</label><select name="c_zona">${ZONAS.map(([k, l]) => `<option value="${k}" ${(c.zona || "") === k ? "selected" : ""}>${l}</option>`).join("")}</select></div></div>
  <div class="grid4"><div class="f"><label>Minutos</label><input name="c_min" inputmode="numeric" value="${esc(c.min ?? "")}" placeholder="45"></div><div class="f"><label>Distancia (km)</label><input name="c_km" inputmode="decimal" value="${esc(c.km ?? "")}"></div><div class="f"><label>Pasos</label><input name="c_pasos" inputmode="numeric" value="${esc(c.pasos ?? "")}" placeholder="10000"></div><div class="f"><label>FC objetivo (ppm)</label><input name="c_fc" value="${esc(c.fc || "")}" placeholder="120–140"></div></div>
  <div class="grid3 c-int" ${(c.formato || "continuo") === "intervalos" ? "" : "hidden"}><div class="f"><label>Series</label><input name="c_series" inputmode="numeric" value="${esc(c.series ?? "")}" placeholder="6"></div><div class="f"><label>Trabajo</label><input name="c_trabajo" value="${esc(c.trabajo || "")}" placeholder="1' fuerte"></div><div class="f"><label>Descanso</label><input name="c_desc" value="${esc(c.descanso || "")}" placeholder="2' suave"></div></div>
  <div class="f"><label>Explicación para el cliente</label><textarea name="w_det" placeholder="5' suave para calentar, luego…">${esc(c.detalle || "")}</textarea></div>
  <fieldset class="medpick"><legend>Qué tiene que apuntar al terminar</legend>${CARDIO_REG.map(([k, l]) => chk("c_reg", k, reg.includes(k), l)).join("")}</fieldset></div>`;
}
function readCardio(root) {
  const n = k => num(gv(root, k));
  return { modalidad: gv(root, "c_mod"), formato: gv(root, "c_fmt"), zona: gv(root, "c_zona"), min: n("c_min"), km: n("c_km"), pasos: n("c_pasos"), fc: gv(root, "c_fc"), series: n("c_series"), trabajo: gv(root, "c_trabajo"), descanso: gv(root, "c_desc"), detalle: gv(root, "w_det"), registrar: chkSet(root, "c_reg") };
}
// Resumen del objetivo de cardio en una línea
function cardioResumen(c = {}) {
  const mod = (CARDIO_MOD.find(m => m[0] === c.modalidad) || [])[1];
  const p = [mod, c.formato === "intervalos" && c.series ? `${c.series} × ${c.trabajo || "?"}${c.descanso ? " / " + c.descanso : ""}` : "", c.min ? c.min + " min" : "", c.km ? fmt(c.km) + " km" : "", c.pasos ? Number(c.pasos).toLocaleString("es-ES") + " pasos" : "", c.zona || "", c.fc ? c.fc + " ppm" : ""].filter(Boolean);
  return p.join(" · ");
}

// Campos extra del editor del entrenador según el tipo
function typeExtras(t, c = {}) {
  if (t === "workout") return `<div class="grid2"><div class="f"><label>Objetivo de la sesión (lo ve el cliente)</label><input name="x_obj" value="${esc(c.objetivo || "")}" placeholder="Técnica en sentadilla y subir el press"></div><div class="f"><label>Duración aproximada (min)</label><input name="x_dur" inputmode="numeric" value="${esc(c.dur_est ?? "")}" placeholder="60"></div></div>${wEditor(c, "workout")}`;
  if (t === "cardio") return cardioEditor(c);
  if (t === "formulario") { const pre = c.wellness ? "wellness" : (c.preset || ((c.preguntas || []).length ? "libre" : "wellness")); const opc = c.campos || WELL_DEF;
    return `<div class="f"><label>Tipo de formulario</label><select name="f_tipo" data-act-change="f-preset"><option value="wellness" ${pre === "wellness" ? "selected" : ""}>Wellness diario (sueño, energía, agujetas, estrés…)</option>${pre === "revision" ? `<option value="revision" selected>Revisión semanal (antigua)</option>` : ""}<option value="libre" ${pre === "libre" ? "selected" : ""}>Personalizado</option></select></div>
    <div class="f-well" ${pre === "wellness" ? "" : "hidden"}><p class="tiny muted" style="margin:0 0 6px">Siempre pregunta calidad de sueño, energía, agujetas, estrés, ánimo, ganas de entrenar y salud articular (1–5). Además:</p><fieldset class="medpick"><legend>Datos extra</legend>${WELL_OPC.map(([k, l]) => chk("f_opc", k, opc.includes(k), l)).join("")}</fieldset></div>
    <div class="f-q" ${pre === "wellness" ? "hidden" : ""}><div class="f"><label>Preguntas (una por línea)</label><textarea name="preguntas" style="min-height:150px">${esc((c.preguntas && c.preguntas.length ? c.preguntas : pre === "revision" ? REV_SEMANAL : []).join("\n"))}</textarea></div><p class="tiny muted" style="margin:4px 0 0">Empieza la línea con <b>1-10:</b>, <b>1-5:</b> o <b>Sí/No:</b> para que responda tocando; sin nada, responde escribiendo.</p></div>
    <div class="f"><label>Instrucciones (opcional)</label><textarea name="detalle" style="min-height:60px" placeholder="Rellénalo por la mañana, en ayunas">${esc(c.detalle || "")}</textarea></div>`; }
  if (t === "nota") return `<div class="grid2"><div class="f"><label>Hora a la que le aparece</label><input type="time" name="hora" value="${esc(c.hora || "08:00")}"></div><div class="f"><label>Plantilla</label><select data-act-change="msg-plant"><option value="">Escribir uno nuevo…</option>${MSG_PLANT.map(m => `<option>${esc(m)}</option>`).join("")}</select></div></div>
    <div class="f"><label>Mensaje</label><textarea name="detalle" style="min-height:110px" required>${esc(c.detalle || "")}</textarea></div>
    <label class="small"><input type="checkbox" name="x_resp" ${c.responder ? "checked" : ""}> Que pueda contestarte desde el mensaje</label>`;
  if (t === "peso") return `<div class="f"><label>Cuándo se tiene que pesar</label><select name="x_mom">${PESO_MOM.map(([k, l]) => `<option value="${k}" ${(c.momento || "ayunas") === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
    <label class="small"><input type="checkbox" name="x_misma" ${c.misma_bascula !== false ? "checked" : ""}> Recordarle usar siempre la misma báscula, en suelo duro</label>
    <div class="f"><label>Nota (opcional)</label><textarea name="detalle" style="min-height:60px">${esc(c.detalle || "")}</textarea></div>`;
  if (t === "fotos") { const v = c.vistas || FOTO_DEF, co = c.condiciones || FOTO_COND.slice(0, 4);
    return `<fieldset class="medpick"><legend>Qué fotos tiene que subir</legend>${FOTO_V.map(([k, l]) => chk("x_vis", k, v.includes(k), l)).join("")}</fieldset>
    <fieldset class="medpick one"><legend>Condiciones que le recuerdas</legend>${FOTO_COND.map(l => chk("x_cond", l, co.includes(l), l)).join("")}</fieldset>
    <div class="f"><label>Nota (opcional)</label><textarea name="detalle" style="min-height:60px">${esc(c.detalle || "")}</textarea></div>`; }
  if (t === "medidas") return `${medPicker(c.medidas)}<div class="grid2"><div class="f"><label>Lado para brazo, muslo y gemelo</label><select name="x_lado"><option value="derecho" ${(c.lado || "derecho") === "derecho" ? "selected" : ""}>Derecho</option><option value="izquierdo" ${c.lado === "izquierdo" ? "selected" : ""}>Izquierdo</option></select></div><div class="f"><label>Nota (opcional)</label><input name="detalle" value="${esc(c.detalle || "")}"></div></div>`;
  return `<div class="f"><label>Qué tiene que hacer</label><textarea name="detalle" style="min-height:90px">${esc(c.detalle || "")}</textarea></div>
    <div class="f"><label>Pasos para marcar (uno por línea, opcional)</label><textarea name="x_check" style="min-height:70px" placeholder="Comprar cinta métrica\nDescargar app de pasos">${esc((c.checklist || []).join("\n"))}</textarea></div>
    <div class="grid2"><div class="f"><label>Enlace (opcional)</label><input name="x_link" type="url" value="${esc(c.enlace || "")}" placeholder="https://"></div><label class="small" style="align-self:end"><input type="checkbox" name="x_com" ${c.pedir_comentario ? "checked" : ""}> Pedirle un comentario al terminar</label></div>`;
}
function readTypeExtras(root, t) {
  if (t === "workout") { const c = readWEditor(root, "workout"); c.objetivo = gv(root, "x_obj"); c.dur_est = num(gv(root, "x_dur")); return c; }
  if (t === "cardio") return readCardio(root);
  if (t === "formulario") { const p = gv(root, "f_tipo") || "libre"; if (p === "wellness") return { wellness: true, campos: chkSet(root, "f_opc"), detalle: gv(root, "detalle") }; return { preset: p, preguntas: lines(gv(root, "preguntas")), detalle: gv(root, "detalle") }; }
  if (t === "nota") return { hora: gv(root, "hora"), detalle: gv(root, "detalle"), responder: gv(root, "x_resp") };
  if (t === "peso") return { momento: gv(root, "x_mom"), misma_bascula: gv(root, "x_misma"), detalle: gv(root, "detalle") };
  if (t === "fotos") return { vistas: chkSet(root, "x_vis"), condiciones: chkSet(root, "x_cond"), detalle: gv(root, "detalle") };
  if (t === "medidas") return { medidas: chkSet(root, "med"), lado: gv(root, "x_lado"), detalle: gv(root, "detalle") };
  return { detalle: gv(root, "detalle"), checklist: lines(gv(root, "x_check")), enlace: /^https:\/\//.test(gv(root, "x_link")) ? gv(root, "x_link") : "", pedir_comentario: gv(root, "x_com") };
}
function validExtras(t, c) {
  if (t === "medidas" && !(c.medidas || []).length) return "Elige al menos una medida";
  if (t === "fotos" && !(c.vistas || []).length) return "Elige al menos una foto";
  if (t === "nota" && !c.detalle) return "Escribe el mensaje";
  if (t === "formulario" && !c.wellness && !(c.preguntas || []).length) return "Escribe al menos una pregunta";
  return "";
}

// Lo que registró el cliente en cardio y tareas con pasos (vista del entrenador)
// Datos que el cliente registró al completar formularios de bienestar, peso, medidas o fotos
async function doneData(x) {
  const c = x.contenido || {}; const d = (x.hecho_en || "").slice(0, 10) || x.fecha; const ds = [...new Set([d, x.fecha])];
  const tono = v => v >= 4 ? "ok" : v <= 2 ? "low" : "mid";
  if (x.tipo === "formulario" && c.wellness) {
    const w = (await q(sb.from("wellness").select("*").eq("client_id", x.client_id).in("fecha", ds).order("fecha", { ascending: false }).limit(1)))[0];
    if (!w) return "";
    const wi = wellIdx(w);
    const extra = [w.sueno_h != null ? ["Horas dormidas", `${fmt(w.sueno_h)} h`] : null, w.fc != null ? ["Pulso en reposo", `${w.fc} lpm`] : null, w.hrv != null ? ["HRV", `${w.hrv} ms`] : null, w.apetito != null ? ["Apetito", `${w.apetito}/5`] : null, w.molestia_zona || w.molestia_0a10 ? ["Molestia", [w.molestia_zona, w.molestia_0a10 != null ? `${w.molestia_0a10}/10` : ""].filter(Boolean).join(" · ")] : null].filter(Boolean);
    return `<div class="card wb"><div class="wbh"><div><h2>${S.me.role === "coach" ? "Lo que respondió" : "Tus respuestas"}</h2>${w.fecha !== x.fecha ? `<p class="tiny muted">${esc(cap(fdate(w.fecha, { weekday: "long", day: "numeric", month: "long" })))}</p>` : ""}</div>${wi != null ? `<div class="wbi ${tono(wi)}"><b>${fmt(wi, 1)}</b><span>de 5</span></div>` : ""}</div>
      <div class="wbl">${WK.filter(([k]) => num(w[k]) != null).map(([k, l]) => `<div class="wbr ${tono(num(w[k]))}"><span>${esc(l)}</span><i><em style="width:${num(w[k]) * 20}%"></em></i><b>${num(w[k])}</b></div>`).join("")}</div>
      ${extra.length ? `<div class="ddl">${extra.map(([l, v]) => `<div><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join("")}</div>` : ""}
      ${w.comentario ? `<p class="small ddc">${esc(w.comentario)}</p>` : ""}</div>`;
  }
  if (x.tipo === "peso") {
    const w = (await q(sb.from("weights").select("fecha,kg").eq("client_id", x.client_id).in("fecha", ds).order("fecha", { ascending: false }).limit(1)))[0];
    return w ? `<div class="card"><h2>${S.me.role === "coach" ? "Lo que registró" : "Lo que apuntaste"}</h2><div class="ddl"><div><span>Peso</span><b>${esc(fmt(w.kg))} kg</b></div></div></div>` : "";
  }
  if (x.tipo === "medidas") {
    const m = (await q(sb.from("measurements").select("*").eq("client_id", x.client_id).in("fecha", ds).order("fecha", { ascending: false }).limit(1)))[0];
    if (!m) return ""; const r = MEDIDAS.filter(([k]) => m[k] != null && m[k] !== "");
    return r.length ? `<div class="card"><h2>Medidas que registró</h2><div class="ddl">${r.map(([k, l]) => `<div><span>${esc(l)}</span><b>${esc(fmt(m[k]))} cm</b></div>`).join("")}</div></div>` : "";
  }
  if (x.tipo === "fotos") {
    const ph = await q(sb.from("photos").select("*").eq("client_id", x.client_id).in("fecha", ds));
    if (!ph.length) return ""; const u = await signedUrls(ph.map(p => p.path));
    return `<div class="card"><h2>Fotos que subió</h2><div class="ddf">${ph.map(p => u[p.path] ? `<figure><img src="${esc(u[p.path])}" alt="Foto ${esc(p.vista || "")}" loading="lazy"><figcaption>${esc(cap(p.vista || ""))}</figcaption></figure>` : "").join("")}</div></div>`;
  }
  return "";
}
function resExtra(x) {
  const r = x.resultado || {}, c = x.contenido || {}; const out = [];
  if (x.tipo === "cardio") { const p = [["min", " min"], ["km", " km"], ["pasos", " pasos"], ["fc", " ppm"], ["rpe", "/10 dureza"]].filter(([k]) => r[k] != null).map(([k, u]) => `${k === "pasos" ? Number(r[k]).toLocaleString("es-ES") : fmt(r[k])}${u}`); if (p.length) out.push(`<p class="small" style="margin:0"><b>Hizo:</b> ${esc(p.join(" · "))}</p>${cardioResumen(c) ? `<p class="tiny muted" style="margin:2px 0 0">Objetivo: ${esc(cardioResumen(c))}</p>` : ""}`); }
  if ((c.checklist || []).length && r.check) out.push(c.checklist.map((t, i) => `<p class="small" style="margin:2px 0">${r.check[i] ? "✅" : "⬜️"} ${esc(t)}</p>`).join(""));
  return out.length ? `<div class="card"><h2>Lo que registró</h2>${out.join("")}</div>` : "";
}
function medPicker(sel) {
  const on = new Set(sel && sel.length ? sel : MED_DEF);
  return `<fieldset class="medpick"><legend>Qué medidas tiene que tomar <span class="tiny"><button type="button" class="lnk" data-act="med-all" data-v="1">Todas</button> · <button type="button" class="lnk" data-act="med-all" data-v="0">Ninguna</button></span></legend>${MEDIDAS.map(([k, l, d]) => `<label class="mchk"><input type="checkbox" name="med" value="${k}" ${on.has(k) ? "checked" : ""}><span><b>${esc(l)}</b><br><span class="tiny muted">${esc(d)}</span></span></label>`).join("")}</fieldset>`;
}
function asigBody(x, tpls) {
  const t = x.tipo; const c = x.contenido || {};
  if (t === "evento") return `<div class="grid2"><div class="f"><label>Título</label><input name="titulo" required value="${esc(x.titulo || "")}" placeholder="Torneo nacional"></div><div class="f"><label>Tipo de evento</label><select name="ev_tipo">${Object.entries(EV_TIPOS).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></div></div>
  <div class="grid2"><div class="f"><label>Desde</label><input type="date" name="fecha" value="${esc(x.fecha)}" required></div><div class="f"><label>Hasta (opcional)</label><input type="date" name="fin"></div></div>
  <div class="f"><label>Notas</label><textarea name="notas"></textarea></div><label class="small"><input type="checkbox" name="visible" checked> Lo ve el cliente</label>`;
  const opts = tpls.filter(p => (t === "cardio" ? p.tipo === "cardio" : p.tipo === "workout"));
  return `<div class="grid2"><div class="f"><label>Título</label><input name="titulo" required value="${esc(x.titulo || "")}" placeholder="${{ workout: "Pierna A", cardio: "Rodaje Z2", formulario: "Revisión semanal", nota: "Buenos días", peso: "Pesarte en ayunas", fotos: "Fotos de progreso", medidas: "Medidas", tarea: "Comprar cinta métrica" }[t] || ""}"></div><div class="f"><label>Fecha</label><input type="date" name="fecha" value="${esc(x.fecha)}" required></div></div>
  ${(t === "workout" || t === "cardio") && opts.length ? `<div class="row tplrow"><select id="tpl-sel" aria-label="Cargar de la librería" style="flex:1"><option value="">Cargar de la librería…</option>${opts.map(p => `<option value="${esc(p.id)}">${esc(p.nombre)}</option>`).join("")}</select><button type="button" class="btn sm" data-act="tpl-load">Cargar</button></div>` : ""}
  ${typeExtras(t, c)}
  <label class="chkrow"><input type="checkbox" name="visible" ${x.visible !== false ? "checked" : ""}><span><b>Lo ve el cliente</b><small>Si lo desmarcas, queda como borrador solo para ti</small></span></label>
  ${!x.id ? `<div class="grid2"><div class="f"><label>Repetir</label><select name="rep"><option value="">No repetir</option><option value="1">Cada día</option><option value="2">Cada 2 días</option><option value="7">Cada semana</option></select></div><div class="f"><label>Hasta el</label><input type="date" name="rep_hasta"></div></div>` : ""}`;
}
async function saveAsig(f) {
  const id = f.dataset.id; const tipo = S.sub.asigTipo; const cid = S.coach.cid;
  try {
    if (tipo === "evento") {
      await q(sb.from("events").insert({ client_id: cid, titulo: f.titulo.value.trim(), tipo: f.ev_tipo.value, fecha: f.fecha.value, fin: f.fin.value || null, notas: f.notas.value.trim(), visible_cliente: f.visible.checked }));
    } else {
      const contenido = readTypeExtras(f, tipo); const bad = validExtras(tipo, contenido); if (bad) { toast(bad); return; }
      if (tipo === "workout") await newExercisesFrom(contenido);
      const row = { titulo: f.titulo.value.trim(), fecha: f.fecha.value, contenido, visible: f.visible.checked };
      if (id) await q(sb.from("assignments").update(row).eq("id", id));
      else {
        const paso = f.rep ? +f.rep.value : 0, hasta = f.rep_hasta ? f.rep_hasta.value : "";
        const fechas = [row.fecha]; if (paso && hasta > row.fecha) for (let d = addDays(row.fecha, paso); d <= hasta && fechas.length < 120; d = addDays(d, paso)) fechas.push(d);
        await q(sb.from("assignments").insert(fechas.map(fe => ({ ...row, fecha: fe, client_id: cid, tipo }))));
        if (fechas.length > 1) toast(`${fechas.length} creadas`);
      }
    }
    sheet(""); toast("Guardado"); S.coach.keep = true; S.coach.calM = f.fecha.value.slice(0, 7); viewCoachClient(cid);
  } catch (e) { toast(errMsg(e)); }
}
async function openEvent(id) {
  const e = (await q(sb.from("events").select("*").eq("id", id).limit(1)))[0]; if (!e) return;
  sheet(`<h2>Evento</h2><form id="f-ev" data-id="${esc(id)}" style="display:flex;flex-direction:column;gap:10px"><div class="grid2"><div class="f"><label>Título</label><input name="titulo" required value="${esc(e.titulo)}"></div><div class="f"><label>Tipo</label><select name="ev_tipo">${Object.entries(EV_TIPOS).map(([k, l]) => `<option value="${k}" ${e.tipo === k ? "selected" : ""}>${l}</option>`).join("")}</select></div></div>
  <div class="grid2"><div class="f"><label>Desde</label><input type="date" name="fecha" value="${esc(e.fecha)}" required></div><div class="f"><label>Hasta</label><input type="date" name="fin" value="${esc(e.fin || "")}"></div></div>
  <div class="f"><label>Notas</label><textarea name="notas">${esc(e.notas || "")}</textarea></div><label class="small"><input type="checkbox" name="visible" ${e.visible_cliente ? "checked" : ""}> Lo ve el cliente</label>
  <button class="btn pri block">Guardar</button><button type="button" class="btn ghost" data-act="ev-del" data-id="${esc(id)}" style="color:var(--bad)">Borrar evento</button><button type="button" class="btn ghost" data-act="close">Cerrar</button></form>`);
}
async function saveEvent(f) { try { await q(sb.from("events").update({ titulo: f.titulo.value.trim(), tipo: f.ev_tipo.value, fecha: f.fecha.value, fin: f.fin.value || null, notas: f.notas.value.trim(), visible_cliente: f.visible.checked }).eq("id", f.dataset.id)); sheet(""); S.coach.keep = true; viewCoachClient(S.coach.cid); } catch (e) { toast(errMsg(e)); } }
async function openAsignarPrograma(programId) {
  const [ps] = await Promise.all([q(sb.from("programs").select("id,nombre,semanas,descripcion,items").order("nombre")), S.coach.list.length ? null : loadClients()]);
  if (!ps.length) { sheet(`<h2>Programar programa</h2><p class="small">Aún no tienes programas hechos. Puedes crearlos en <b>Librería → Programas</b> o guardar semanas ya planificadas de un cliente con <b>«Guardar como programa»</b> en su calendario.</p><button class="btn pri block" data-act="go" data-h="lib">Ir a la Librería</button><button type="button" class="btn ghost" data-act="close">Cerrar</button>`); return; }
  S.sub.progs = ps; const nm = monday(addDays(today(), 7)); const p0 = ps.find(p => p.id === programId) || ps[0];
  sheet(`<h2>Programar programa</h2><form id="f-asigprog" style="display:flex;flex-direction:column;gap:10px">
  ${S.view.startsWith("lib") ? `<div class="f"><label>Cliente</label><select name="cid">${S.coach.list.filter(c => c.estado !== "baja").map(c => `<option value="${esc(c.id)}">${esc(c.nombre)}</option>`).join("")}</select></div>` : ""}
  <div class="f"><label>Programa</label><select name="pid" data-act-change="ap-prev">${ps.map(p => `<option value="${esc(p.id)}" ${p.id === p0.id ? "selected" : ""}>${esc(p.nombre)} · ${p.semanas} sem.</option>`).join("")}</select></div>
  <div class="grid2"><div class="f"><label>Empieza la semana del lunes</label><input type="date" name="inicio" value="${nm}" required data-act-change="ap-prev"></div><div class="f"><label>Desde la semana del programa</label><select name="desde" data-act-change="ap-prev">${Array.from({ length: p0.semanas }, (_, i) => `<option value="${i + 1}">Semana ${i + 1}</option>`).join("")}</select></div></div>
  <label class="small"><input type="checkbox" name="reemplazar"> Borrar antes lo <b>no hecho</b> que ya tenga en esas semanas</label>
  <label class="small"><input type="checkbox" name="ocultar"> Programarlo oculto (el cliente no lo ve hasta que lo muestres)</label>
  <div id="ap-prev" class="card flat">${apPreview(p0, nm, 1)}</div>
  <button class="btn pri block">Programar</button><button type="button" class="btn ghost" data-act="close">Cancelar</button></form>`, "wide");
}
function apPreview(p, inicio, desde) {
  const its = (p.items || []).filter(it => it.semana >= desde); if (!its.length) return `<p class="small muted" style="margin:0">Este programa no tiene nada a partir de esa semana.</p>`;
  const sems = [...new Set(its.map(it => it.semana))].sort((a, b) => a - b); const ini = monday(inicio);
  return `<p class="small" style="margin:0 0 6px"><b>${its.length}</b> elementos en <b>${sems.length}</b> semanas · del ${esc(fdate(ini))} al ${esc(fdate(addDays(ini, (Math.max(...sems) - desde) * 7 + 6)))}</p>${p.descripcion ? `<p class="tiny muted" style="margin:0 0 6px">${esc(p.descripcion)}</p>` : ""}<div class="tbl"><table><tbody>${sems.map(s => `<tr><td style="white-space:nowrap"><b>S${s}</b> · ${esc(fdate(addDays(ini, (s - desde) * 7), { day: "numeric", month: "short" }))}</td><td>${its.filter(it => it.semana === s).sort((a, b) => a.dia - b.dia).map(it => `<span class="pch tp-${esc(it.tipo)}" style="display:inline-block;margin:1px 2px">${esc(DSEM[it.dia].slice(0, 2))} · ${esc(it.titulo || TIPOS[it.tipo])}</span>`).join("")}</td></tr>`).join("")}</tbody></table></div>`;
}
function apRefresh(f) {
  const p = (S.sub.progs || []).find(x => x.id === f.pid.value); if (!p) return;
  if (f.desde.options.length !== p.semanas) { const v = Math.min(+f.desde.value || 1, p.semanas); f.desde.innerHTML = Array.from({ length: p.semanas }, (_, i) => `<option value="${i + 1}" ${i + 1 === v ? "selected" : ""}>Semana ${i + 1}</option>`).join(""); }
  $("#ap-prev").innerHTML = apPreview(p, f.inicio.value || today(), +f.desde.value || 1);
}
async function asignarPrograma(f) {
  const cid = f.cid ? f.cid.value : S.coach.cid; const inicio = monday(f.inicio.value); const desde = +f.desde.value || 1;
  try {
    const p = (await q(sb.from("programs").select("*").eq("id", f.pid.value).limit(1)))[0]; const tpls = await tplLib();
    const its = (p.items || []).filter(it => it.semana >= desde);
    const rows = its.map((it, i) => { const tp = it.template_id && tpls.find(x => x.id === it.template_id); return { client_id: cid, fecha: addDays(inicio, (it.semana - desde) * 7 + (it.dia - 1)), orden: i, tipo: it.tipo, titulo: it.titulo || (tp && tp.nombre.replace(/^[^·]+ · /, "")) || TIPOS[it.tipo], contenido: tp ? tp.contenido : (it.contenido || {}), programa: p.nombre, visible: !f.ocultar.checked }; });
    if (!rows.length) { toast("No hay nada que programar"); return; }
    if (f.reemplazar.checked) { const fin = rows.reduce((m, r) => r.fecha > m ? r.fecha : m, inicio); await q(sb.from("assignments").delete().eq("client_id", cid).eq("hecho", false).gte("fecha", inicio).lte("fecha", addDays(monday(fin), 6))); }
    await q(sb.from("assignments").insert(rows)); sheet(""); toast(`Programado: ${rows.length} elementos`);
    if (S.view.startsWith("lib")) { S.coach.tabFix = true; S.coach.tab = "plan"; S.coach.cid = null; location.hash = "c-" + cid; S.coach.calM = inicio.slice(0, 7); } else { S.coach.calM = inicio.slice(0, 7); S.coach.keep = true; viewCoachClient(cid); }
  } catch (e) { toast(errMsg(e)); }
}
/* Guardar semanas ya planificadas de un cliente como programa reutilizable */
function openProgDesdeCal() {
  const mon = monday(today());
  sheet(`<h2>Guardar como programa</h2><form id="f-progcal" style="display:flex;flex-direction:column;gap:10px">
  <div class="f"><label>Nombre del programa</label><input name="nombre" required placeholder="Hipertrofia torso-pierna · 4 semanas"></div>
  <div class="grid2"><div class="f"><label>Desde la semana del lunes</label><input type="date" name="de" value="${mon}" required></div><div class="f"><label>Número de semanas</label><input name="n" type="number" min="1" max="16" value="4"></div></div>
  <fieldset class="medpick"><legend>Qué incluir</legend>${Object.entries(TIPOS).map(([k, l]) => `<label class="mchk"><input type="checkbox" name="tip" value="${k}" ${k === "nota" ? "" : "checked"}><span><b>${esc(l)}</b></span></label>`).join("")}</fieldset>
  <div class="f"><label>Descripción (opcional)</label><input name="descripcion"></div>
  <p class="tiny muted" style="margin:0">Se guarda una copia en Librería → Programas (sin lo que haya hecho el cliente). Luego puedes editarlo y programárselo a quien quieras.</p>
  <button class="btn pri block">Guardar programa</button><button type="button" class="btn ghost" data-act="close">Cancelar</button></form>`);
}
async function progDesdeCal(f) {
  const de = monday(f.de.value), n = Math.min(16, Math.max(1, +f.n.value || 1)), tips = [...f.querySelectorAll("input[name=tip]:checked")].map(i => i.value);
  try {
    const src = await q(sb.from("assignments").select("fecha,orden,tipo,titulo,contenido").eq("client_id", S.coach.cid).gte("fecha", de).lte("fecha", addDays(de, n * 7 - 1)).order("fecha").order("orden"));
    const items = src.filter(x => tips.includes(x.tipo)).map(x => { const d = daysBetween(de, x.fecha); const c = { ...(x.contenido || {}) }; delete c.harbiz_id; return { semana: Math.floor(d / 7) + 1, dia: (d % 7) + 1, tipo: x.tipo, titulo: x.titulo, contenido: c }; });
    if (!items.length) { toast("No hay nada planificado en esas semanas"); return; }
    const r = await q(sb.from("programs").insert({ nombre: f.nombre.value.trim(), descripcion: f.descripcion.value.trim(), semanas: n, items }).select("id"));
    sheet(""); toast(`Programa guardado (${items.length} elementos)`); location.hash = "lib-p-" + r[0].id;
  } catch (e) { toast(errMsg(e)); }
}
async function openCopiarSemana(de0) {
  const mon = de0 || monday(today()); const cl = (S.coach.list && S.coach.list.length ? S.coach.list : await loadClients()).filter(c => c.estado !== "baja");
  sheet(`<h2>Copiar semana</h2><form id="f-copsem" class="sform">
  <div class="grid2"><div class="f"><label>Semana que copias (lunes)</label><input type="date" name="de" value="${mon}" required data-act-change="copsem-prev"></div><div class="f"><label>Pegar en la semana del (lunes)</label><input type="date" name="a" value="${addDays(mon, 7)}" required></div></div>
  <div id="copsem-prev" class="copprev"></div>
  <div class="grid2"><div class="f"><label>Veces seguidas</label><select name="n">${[1, 2, 3, 4, 5, 6, 8, 12].map(n => `<option value="${n}">${n === 1 ? "Solo una semana" : n + " semanas seguidas"}</option>`).join("")}</select></div><div class="f"><label>Dónde se pega</label><select name="modo" data-act-change="copsem-modo"><option value="mismo">En este mismo cliente</option><option value="otros">En otros clientes</option></select></div></div>
  <fieldset class="opts copcl" hidden><legend>Clientes en los que se pega</legend>${cl.filter(c => c.id !== S.coach.cid).map(c => `<label class="mchk"><input type="checkbox" name="dest" value="${esc(c.id)}"><span>${esc(c.nombre)}</span></label>`).join("") || `<p class="tiny muted">No hay más clientes.</p>`}</fieldset>
  <p class="tiny muted" style="margin:0">Se copian todas las tareas de esa semana con su contenido, sin el estado de hechas ni las respuestas.</p>
  <button class="btn pri block">Copiar</button><button type="button" class="btn ghost" data-act="close">Cancelar</button></form>`);
  copsemPrev();
}
async function copsemPrev() {
  const f = $("#f-copsem"); if (!f) return; const de = monday(f.de.value); const box = $("#copsem-prev");
  const src = await q(sb.from("assignments").select("fecha,tipo,titulo").eq("client_id", S.coach.cid).gte("fecha", de).lte("fecha", addDays(de, 6)).order("fecha")).catch(() => []);
  box.innerHTML = src.length ? `<b>${src.length} tarea${src.length > 1 ? "s" : ""} en la semana del ${esc(fdate(de, { day: "numeric", month: "long" }))}</b><div class="copl">${src.map(x => `<span>${tipoChip(x.tipo)} <small>${esc(fdate(x.fecha, { weekday: "short" }))}</small> ${esc(x.titulo)}</span>`).join("")}</div>` : `<span class="muted">Esa semana está vacía.</span>`;
}
async function copiarSemana(f) {
  const de = monday(f.de.value), a = monday(f.a.value), n = Math.min(12, Math.max(1, num(f.n.value) || 1)); const cid = S.coach.cid;
  const dests = f.modo.value === "otros" ? [...f.querySelectorAll('[name="dest"]:checked')].map(x => x.value) : [cid];
  if (!dests.length) { toast("Elige al menos un cliente"); return; }
  try { const src = await q(sb.from("assignments").select("*").eq("client_id", cid).gte("fecha", de).lte("fecha", addDays(de, 6)));
    if (!src.length) { toast("Esa semana está vacía"); return; }
    const rows = []; dests.forEach(d => { for (let k = 0; k < n; k++) src.forEach(x => rows.push({ client_id: d, fecha: addDays(a, k * 7 + daysBetween(de, x.fecha)), orden: x.orden, tipo: x.tipo, titulo: x.titulo, contenido: x.contenido, visible: x.visible, programa: x.programa })); });
    await q(sb.from("assignments").insert(rows)); sheet("");
    toast(dests.length > 1 || dests[0] !== cid ? `${rows.length} tareas copiadas en ${dests.length} cliente${dests.length > 1 ? "s" : ""}` : `${rows.length} tareas copiadas`);
    S.coach.calM = a.slice(0, 7); S.coach.keep = true; viewCoachClient(cid);
  } catch (e) { toast(errMsg(e)); }
}
function openBorrarSemana() {
  sheet(`<h2>Vaciar semana</h2><form id="f-borsem" style="display:flex;flex-direction:column;gap:10px"><div class="f"><label>Semana (lunes)</label><input type="date" name="de" value="${monday(addDays(today(), 7))}" required></div><p class="tiny muted" style="margin:0">Borra las tareas <b>no hechas</b> de esa semana. Las ya completadas se quedan.</p><button class="btn pri block" style="background:var(--bad);border-color:var(--bad)">Vaciar</button><button type="button" class="btn ghost" data-act="close">Cancelar</button></form>`);
}
async function borrarSemana(f) { const de = monday(f.de.value); try { await q(sb.from("assignments").delete().eq("client_id", S.coach.cid).eq("hecho", false).gte("fecha", de).lte("fecha", addDays(de, 6))); sheet(""); toast("Semana vaciada"); S.coach.keep = true; viewCoachClient(S.coach.cid); } catch (e) { toast(errMsg(e)); } }

/* ---- Mesociclos ---- */
const SEM_TIPOS = ["carga", "descarga", "afinamiento", "competicion", "test", "transicion"];
function mesoWeek(w = {}) { return `<div class="mw" data-w><input name="s_n" value="${esc(w.nombre || "")}" placeholder="S1" aria-label="Semana"><input type="date" name="s_i" value="${esc(w.inicio || "")}" aria-label="Inicio"><input type="date" name="s_f" value="${esc(w.fin || "")}" aria-label="Fin"><select name="s_t" aria-label="Tipo">${SEM_TIPOS.map(t => `<option ${w.tipo === t ? "selected" : ""}>${t}</option>`).join("")}</select><input name="s_fo" value="${esc(w.foco || "")}" placeholder="Foco (lo ve el cliente)" aria-label="Foco" class="mwf"><button type="button" class="btn ghost sm" data-act="mw-del" aria-label="Quitar semana">✕</button></div>`; }
function mesoBlock(b = {}) { return `<div class="mb card" data-b><div class="grid2"><div class="f"><label>Nombre</label><input name="b_n" value="${esc(b.nombre || "")}" placeholder="Mesociclo 2 · Hipertrofia"></div><div class="f"><label>Objetivo (privado)</label><input name="b_o" value="${esc(b.objetivo || "")}"></div></div><div class="f"><label>Notas (privadas)</label><input name="b_no" value="${esc(b.notas || "")}"></div><div class="mws">${(b.semanas || []).map(mesoWeek).join("")}</div><div class="row"><button type="button" class="btn sm" data-act="mw-add">+ Semana</button><span class="grow"></span><button type="button" class="btn ghost sm" data-act="mb-del" style="color:var(--bad)">Quitar mesociclo</button></div></div>`; }
function openMeso(bl = S.coach.pl.bloques || []) {
  sheet(`<h2>Mesociclos</h2><p class="tiny muted" style="margin:0">El cliente solo ve el nombre del mesociclo, las semanas y el foco de cada semana. El objetivo y las notas son privados.</p><form id="f-meso" style="display:flex;flex-direction:column;gap:12px"><div id="mbs" style="display:flex;flex-direction:column;gap:12px">${bl.map(mesoBlock).join("")}</div><button type="button" class="btn" data-act="mb-add">+ Mesociclo</button><button class="btn pri block">Guardar</button><button type="button" class="btn ghost" data-act="close">Cerrar</button></form>`, "wide");
}
async function saveMeso(f) {
  const bloques = [...f.querySelectorAll("[data-b]")].map((b, i) => { const g = n => b.querySelector(`[name="${n}"]`).value.trim(); const semanas = [...b.querySelectorAll("[data-w]")].map(w => { const h = n => w.querySelector(`[name="${n}"]`).value.trim(); return { nombre: h("s_n"), inicio: h("s_i"), fin: h("s_f"), tipo: h("s_t"), foco: h("s_fo") }; }).filter(w => w.nombre || w.inicio);
    const old = (S.coach.pl.bloques || [])[i] || {}; return { ...old, nombre: g("b_n"), objetivo: g("b_o"), notas: g("b_no"), inicio: semanas.length ? semanas[0].inicio : old.inicio || "", fin: semanas.length ? semanas[semanas.length - 1].fin : old.fin || "", semanas }; }).filter(b => b.nombre || b.semanas.length);
  const mesos = bloques.map(mzPriv); const pub = bloques.map(mzPub);
  try { await q(sb.from("plans").upsert({ client_id: S.coach.cid, bloques: pub }, { onConflict: "client_id" })); await q(sb.from("clients").update({ ficha: { ...(S.coach.c.ficha || {}), mesos } }).eq("id", S.coach.cid)); sheet(""); toast("Mesociclos guardados"); S.coach.keep = true; viewCoachClient(S.coach.cid); } catch (e) { toast(errMsg(e)); }
}

/* ---- Información ---- */
const PERFILES = { hipertrofia: "Hipertrofia / estética", fuerza: "Fuerza / rendimiento", combate: "Deportes de combate", salud: "Salud / principiante / pérdida de grasa" };
function pendRow(p = {}) { return `<div class="row pend" data-p><input type="checkbox" name="p_d" ${p.done ? "checked" : ""} aria-label="Hecho" style="width:22px;height:22px"><input name="p_t" value="${esc(p.t || "")}" class="grow" aria-label="Pendiente"><button type="button" class="btn ghost sm" data-act="row-del" aria-label="Quitar">✕</button></div>`; }
function marcaRow(m = {}) { return `<div class="mrow" data-m><input name="m_e" list="dl-ex" value="${esc(m.ejercicio || "")}" placeholder="Ejercicio" aria-label="Ejercicio"><input type="date" name="m_f" value="${esc(m.fecha || "")}" aria-label="Fecha"><input name="m_c" inputmode="decimal" value="${esc(m.carga ?? "")}" placeholder="kg" aria-label="Carga"><input name="m_r" inputmode="numeric" value="${esc(m.reps ?? "")}" placeholder="reps" aria-label="Repeticiones"><input name="m_i" inputmode="numeric" value="${esc(m.rir ?? "")}" placeholder="RIR" aria-label="RIR"><input name="m_n" value="${esc(m.nota || "")}" placeholder="Nota" aria-label="Nota" class="mrn"><button type="button" class="btn ghost sm" data-act="row-del" aria-label="Quitar">✕</button></div>`; }
// Marcas de referencia = último resultado de cada test hecho (Evolución › Tests)
function marcasTests(ts) {
  const g = {}; ts.filter(x => !x.referencia).forEach(x => { const k = tKey(x.nombre); (g[k] = g[k] || []).push(x); });
  const gr = Object.values(g).map(xs => xs.slice().sort((a, b) => String(a.fecha || "").localeCompare(String(b.fecha || "")) || String(a.created_at || "").localeCompare(String(b.created_at || ""))))
    .sort((a, b) => String(b[b.length - 1].fecha || "").localeCompare(String(a[a.length - 1].fecha || "")));
  if (!gr.length) return `<p class="small muted" style="margin:0">Aún no hay tests. Las marcas de referencia salen de los tests que registres en Evolución › Tests.</p>`;
  return `<div class="mref">${gr.map(xs => { const l = xs[xs.length - 1], pv = xs[xs.length - 2], v = tMain(l), u = l.unidad || "", bil = l.izq != null || l.der != null, ls = bil ? tLsi(l) : null;
    return `<div class="mref-i"><div class="grow"><b>${esc(l.nombre)}</b><span class="tiny muted">${l.fecha ? esc(fdate(l.fecha, { day: "numeric", month: "short", year: "numeric" })) : "Sin fecha"}${xs.length > 1 ? ` · ${xs.length} veces` : ""}${bil ? ` · I ${fmt(l.izq, 2)} · D ${fmt(l.der, 2)}${ls != null ? ` · LSI ${ls} %` : ""}` : ""}</span></div><div class="mref-v"><b>${v != null ? fmt(v, 2) : "—"}<small> ${esc(u)}</small></b>${pv ? tDelta(v, tMain(pv), !!l.mejor_es_menos, u) : ""}</div></div>`; }).join("")}</div>`;
}
async function pendToggle(el) {
  const c = S.coach.c; if (!c) return; const row = el.closest("[data-p]"), t = row.querySelector('[name="p_t"]').value.trim(); if (!t) return;
  const f = c.ficha || {}; const ps = (f.pendientes || []).map(p => ({ ...p })); const i = ps.findIndex(p => p.t === t);
  if (i >= 0) { ps[i].done = el.checked; if (el.checked) ps[i].fecha = today(); else delete ps[i].fecha; } else ps.push({ t, done: el.checked });
  try { await q(sb.from("clients").update({ ficha: { ...f, pendientes: ps } }).eq("id", c.id)); c.ficha = { ...f, pendientes: ps };
    const dest = el.checked ? $("#pends-ok") : $("#pends"); row.classList.add("pgone"); setTimeout(() => { if (dest) dest.appendChild(row); row.classList.remove("pgone"); const n = $("#pends-n"); if (n) n.textContent = ps.filter(p => p.done).length; const d = $("#pends-d"); if (d) d.hidden = !ps.some(p => p.done); const e = $("#pends-e"); if (e) e.hidden = ps.some(p => !p.done); }, 220);
    toast(el.checked ? "Pendiente hecho" : "Vuelve a pendientes");
  } catch (e) { el.checked = !el.checked; toast(errMsg(e)); }
}
async function tabInfo(c, pl) {
  const tsP = q(sb.from("tests").select("*").eq("client_id", c.id).order("fecha")).catch(() => []);
  const f = c.ficha || {}; const pg = f.pago || {};
  const fld = (n, l, v, o = "") => `<div class="f"><label for="i-${n}">${l}</label><input id="i-${n}" name="${n}" value="${esc(v ?? "")}" ${o}></div>`;
  const ta = (n, l, v, h = 80) => `<div class="f"><label for="i-${n}">${l}</label><textarea id="i-${n}" name="${n}" style="min-height:${h}px">${esc(v ?? "")}</textarea></div>`;
  return `<div class="privnote">🔒 Todo lo de esta pestaña es privado: el cliente no puede verlo ni desde la app ni accediendo a los datos.</div><form id="f-info" class="cols" style="align-items:start">
  <div style="display:flex;flex-direction:column;gap:12px">
  <div class="card" style="display:flex;flex-direction:column;gap:10px"><h2>Datos</h2>${fld("nombre", "Nombre", c.nombre, "required")}
   <div class="f"><label for="i-perfil">Perfil</label><select id="i-perfil" name="perfil">${Object.entries(PERFILES).map(([k, l]) => `<option value="${k}" ${f.perfil === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
   <div class="grid2">${fld("fechaInicio", "Cliente desde", f.fechaInicio, 'type="date"')}${fld("telefono", "Teléfono", f.telefono, 'inputmode="tel"')}</div>
   <div class="grid3">${fld("edad", "Edad", f.edad)}${fld("altura", "Altura", f.altura)}${fld("pesoInicial", "Peso inicial (kg)", f.pesoInicial, 'inputmode="decimal"')}</div></div>
  <div class="card" style="display:flex;flex-direction:column;gap:10px"><h2>Objetivo</h2>${ta("objetivo", "Objetivo", f.objetivo, 110)}${ta("ejerciciosClave", "Ejercicios clave (uno por línea)", (f.ejerciciosClave || []).join("\n"), 60)}</div>
  <div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">Salud y limitaciones</h2><button type="button" class="btn sm" data-act="salud-edit">Editar</button></div>${saludLista(f.salud)}</div>
  ${lesionesCard(c)}
  <a class="card rowcard" href="#cobros"><span class="ricon">${ICON.euro}</span><span class="grow"><b>Cuota y cobros</b><br><span class="tiny muted">${pg.cuota ? esc(eur(pg.cuota) + " · " + (pg.periodicidad || "mensual")) + (pg.proximoCobro ? " · próximo " + esc(fdate(pg.proximoCobro, { day: "numeric", month: "short" })) : "") : "Sin cuota"} · se gestionan en Cobros</span></span><span class="chev">›</span></a>
  </div>
  <div style="display:flex;flex-direction:column;gap:12px">
  <div class="card" style="display:flex;flex-direction:column;gap:10px"><h2>Contexto</h2>${ta("disponibilidad", "Disponibilidad", f.disponibilidad, 60)}${ta("material", "Material", f.material, 60)}${ta("preferencias", "Preferencias", f.preferencias, 60)}${ta("habitos", "Hábitos actuales", f.habitos, 60)}${ta("notas", "Notas privadas (perfil, histórico, comunicación…)", f.notas, 160)}</div>
  <div class="card" style="display:flex;flex-direction:column;gap:8px"><h2>Pendientes</h2><div id="pends" style="display:flex;flex-direction:column;gap:6px">${(f.pendientes || []).filter(p => !p.done).map(pendRow).join("")}</div><p id="pends-e" class="tiny muted" style="margin:0" ${(f.pendientes || []).some(p => !p.done) ? "hidden" : ""}>Nada pendiente.</p><button type="button" class="btn sm" data-act="pend-add" style="align-self:flex-start">+ Pendiente</button>
   <details id="pends-d" class="pdone" ${(f.pendientes || []).some(p => p.done) ? "" : "hidden"}><summary>Hechos (<span id="pends-n">${(f.pendientes || []).filter(p => p.done).length}</span>)</summary><div id="pends-ok" style="display:flex;flex-direction:column;gap:6px">${(f.pendientes || []).filter(p => p.done).map(pendRow).join("")}</div></details></div>
  <div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">Marcas de referencia</h2><button type="button" class="btn ghost sm" data-act="evo-tests">Tests ›</button></div>${marcasTests(await tsP)}</div>
  </div>
  <div class="savebar"><button class="btn pri">Guardar información</button></div></form>${exDatalist()}`;
}
// Salud y alertas: lista editable (⚠ = alerta destacada en la cabecera del cliente)
function saludLista(sal) { const xs = (sal || []).map(String).filter(x => x.replace(/^!/, "").trim()); return xs.length ? `<ul class="slist">${xs.map(x => `<li class="${x.startsWith("!") ? "al" : ""}">${x.startsWith("!") ? "<b>⚠</b>" : "<i>•</i>"}<span>${esc(x.replace(/^!/, ""))}</span></li>`).join("")}</ul>` : `<p class="small muted" style="margin:0">Sin datos de salud.</p>`; }
const saludRow = (x = "") => { const al = String(x).startsWith("!"); return `<div class="srow" data-s><button type="button" class="salt" data-act="salud-al" aria-pressed="${al}" title="Marcar como alerta">⚠</button><input name="s_t" value="${esc(String(x).replace(/^!/, ""))}" placeholder="Lesión, patología, limitación…" aria-label="Línea de salud"><button type="button" class="btn ghost sm" data-act="row-del" aria-label="Quitar">✕</button></div>`; };
function openSalud() {
  const c = S.coach.c; if (!c) return; const sal = (c.ficha || {}).salud || [];
  sheet(`<h2>Salud y alertas</h2><p class="small muted" style="margin:0">Toca ⚠ para que una línea salga como alerta en la cabecera del cliente. Las demás se quedan como información. El cliente no ve nada de esto.</p>
  <form id="f-salud" style="display:flex;flex-direction:column;gap:8px"><div id="srows" style="display:flex;flex-direction:column;gap:6px">${(sal.length ? sal : [""]).map(saludRow).join("")}</div>
  <button type="button" class="btn sm" data-act="salud-add" style="align-self:flex-start">+ Añadir línea</button>
  <div class="row"><button type="button" class="btn ghost" data-act="close">Cancelar</button><span class="grow"></span><button class="btn pri">Guardar</button></div></form>`);
}
async function saveSalud(f) {
  const c = S.coach.c; const salud = [...f.querySelectorAll("[data-s]")].map(r => { const t = r.querySelector('[name="s_t"]').value.trim(); return t ? (r.querySelector(".salt").getAttribute("aria-pressed") === "true" ? "!" : "") + t : ""; }).filter(Boolean);
  const ficha = { ...(c.ficha || {}), salud };
  try { await q(sb.from("clients").update({ ficha }).eq("id", c.id)); c.ficha = ficha; sheet(""); toast("Salud guardada"); S.coach.keep = true; viewCoachClient(c.id); } catch (e) { toast(errMsg(e)); }
}
async function saveInfo(f) {
  const c = S.coach.c; const old = c.ficha || {}; const v = n => f[n].value.trim();
  const ficha = { ...old, perfil: v("perfil"), fechaInicio: v("fechaInicio"), telefono: v("telefono"), edad: v("edad"), altura: v("altura"), pesoInicial: num(v("pesoInicial")), objetivo: v("objetivo"), ejerciciosClave: lines(v("ejerciciosClave")),
    disponibilidad: v("disponibilidad"), material: v("material"), preferencias: v("preferencias"), habitos: v("habitos"), notas: v("notas"),
    pendientes: [...f.querySelectorAll("[data-p]")].map(r => { const t = r.querySelector('[name="p_t"]').value.trim(), d = r.querySelector('[name="p_d"]').checked, o = (old.pendientes || []).find(p => p.t === t) || {}; return { ...o, t, done: d }; }).filter(p => p.t),
    actualizado: new Date().toISOString() };
  try { await q(sb.from("clients").update({ nombre: v("nombre"), ficha }).eq("id", c.id)); toast("Información guardada"); S.coach.keep = true; viewCoachClient(c.id); } catch (e) { toast(errMsg(e)); }
}

/* ---- Evolución ---- */
const EVO = [["recuperacion", "Recuperación"], ["fuerza", "Progreso de cargas"], ["entrenos", "Sesiones"], ["actividad", "Cumplimiento"], ["wellness", "Bienestar diario"], ["cuerpo", "Peso y medidas"], ["fotos", "Fotos"], ["tests", "Tests"]];
// Evolución: 4 tarjetas, cada una con su deslizante de vistas
const EVC = [
  ["rend", "Rendimiento", [["fuerza", "Cargas"], ["entrenos", "Sesiones"], ["tests", "Tests"]]],
  ["recup", "Recuperación", [["bien", "Bienestar"], ["sueno", "Sueño"], ["vfc", "VFC"], ["pulso", "Pulso en reposo"], ["carga", "Carga"], ["mol", "Molestias"]]],
  ["cuerpo", "Cuerpo", [["cuerpo", "Peso y medidas"], ["fotos", "Fotos"]]],
  ["cumpl", "Cumplimiento", [["actividad", "Tareas"], ["habitos", "Hábitos"]]]];
async function tabEvo(c) {
  const SW = S.coach.sw = S.coach.sw || {};
  if (S.coach.evo) { const to = { recuperacion: ["recup", "bien"], wellness: ["recup", "bien"], fuerza: ["rend", "fuerza"], entrenos: ["rend", "entrenos"], tests: ["rend", "tests"], cuerpo: ["cuerpo", "cuerpo"], fotos: ["cuerpo", "fotos"], actividad: ["cumpl", "actividad"] }[S.coach.evo]; if (to) SW[to[0]] = to[1]; S.coach.evo = null; S.coach.evoFocus = to && to[0]; }
  const R0 = await tabRecup(c);
  const parts = await Promise.all(EVC.map(async ([id, , vs]) => { const v = SW[id] && vs.some(x => x[0] === SW[id]) ? SW[id] : vs[0][0];
    const html = id === "recup" ? R0[v] + (v === "bien" ? `<details class="evmore"><summary>Ver registros día a día</summary>${await evoSub(c, "wellness")}</details>` : "") : v === "habitos" ? await habitosCoach(c.id, S.coach.pl || {}) : await evoSub(c, v); return [v, html]; }));
  return `<div class="evcs">${EVC.map(([id, l, vs], n) => { const [v, html] = parts[n];
    const op = (S.coach.evoFocus || S.coach.evoOpen || "rend") === id; if (op && S.coach.evoFocus) S.coach.evoOpen = S.coach.evoFocus;
    return `<details class="card evc" id="evc-${id}" data-ev="${id}"${op ? " open" : ""}><summary class="evh"><h2>${l}</h2><span class="wxchev" aria-hidden="true"></span></summary>${id === "recup" ? R0.win + R0.al : ""}
    ${id === "recup" ? R0.tiles(v) : `<div class="seg evseg" aria-label="${l}">${vs.map(([k, t]) => `<button data-act="evo-sw" data-c="${id}" data-t="${k}" aria-pressed="${v === k}">${t}</button>`).join("")}</div>`}<div class="evb">${html}</div></details>`; }).join("")}</div>`;
}
async function evoSub(c, sub) {
  const cid = c.id; let body = "";
  if (sub === "actividad") {
    const as = await q(sb.from("assignments").select("*").eq("client_id", cid).lte("fecha", today()).gte("fecha", addDays(monday(today()), -21)).order("fecha", { ascending: false }));
    const byW = {}; as.filter(x => x.visible && x.tipo !== "nota").forEach(x => { const k = monday(x.fecha); (byW[k] = byW[k] || []).push(x); });
    body = `<div class="card"><h2>Cumplimiento por semana</h2>${Object.keys(byW).length ? `<table><thead><tr><th>Semana</th><th class="n">Hechas</th><th class="n">%</th></tr></thead><tbody>${Object.entries(byW).map(([k, v]) => { const p = Math.round(100 * v.filter(x => x.hecho).length / v.length); return `<tr><td>Del ${esc(fdate(k, { day: "numeric", month: "short" }))}${k === monday(today()) ? ` <span class="tiny muted">(en curso)</span>` : ""}</td><td class="n">${v.filter(x => x.hecho).length}/${v.length}</td><td class="n"><span class="chip ${p >= 80 ? "ok" : p >= 50 ? "warn" : "bad"}">${p} %</span></td></tr>`; }).join("")}</tbody></table>` : `<div class="empty">Sin tareas programadas en las últimas 4 semanas.</div>`}</div>
    <div class="card"><h2>Últimas tareas</h2>${as.length ? `<table><tbody>${as.slice(0, 40).map((x, i) => `<tr data-act="asig-edit" data-id="${esc(x.id)}" style="cursor:pointer"${i >= 8 ? ` class="pxr"` : ""}><td style="white-space:nowrap" class="tiny muted">${esc(fdate(x.fecha, { day: "numeric", month: "short" }))}</td><td>${tipoChip(x.tipo)} ${esc(x.titulo)}${x.respuesta ? `<div class="tiny muted">«${esc(x.respuesta)}»</div>` : ""}</td><td class="n">${x.hecho ? `<span class="chip ok">Hecho</span>` : esSaltada(x) ? `<span class="chip warn">No lo hizo</span>` : x.fecha === today() ? `<span class="chip">Pendiente</span>` : `<span class="chip bad">Sin hacer</span>`}</td></tr>`).join("")}</tbody></table>${Math.min(as.length, 40) > 8 ? `<button type="button" class="btn ghost sm block pxmore" data-act="px-more" data-l="Ver ${Math.min(as.length, 40) - 8} tareas más">Ver ${Math.min(as.length, 40) - 8} tareas más</button>` : ""}` : `<div class="empty">Sin tareas en estas semanas.</div>`}</div>`;
  } else if (sub === "entrenos") {
    const wo = await q(sb.from("workouts").select("*").eq("client_id", cid).order("fecha", { ascending: false }).limit(40));
    S.coach.wo = Object.fromEntries(wo.map(w => [w.id, w]));
    body = wo.length ? `<div class="svlist">${wo.map((w, i) => i >= 6 ? sesCard(w, false).replace(/^<([a-z]+) class="/, '<$1 class="pxr ') : sesCard(w, i === 0)).join("")}</div>${wo.length > 6 ? `<button type="button" class="btn ghost sm block pxmore" data-act="px-more" data-l="Ver ${wo.length - 6} sesiones más">Ver ${wo.length - 6} sesiones más</button>` : ""}` : `<div class="empty">Aún no ha registrado ningún entreno.</div>`;
  } else if (sub === "fuerza") {
    const wo = await q(sb.from("workouts").select("fecha,sets").eq("client_id", cid).order("fecha", { ascending: true }).limit(400));
    const exs = [...new Set(wo.flatMap(w => (w.sets || []).filter(s => s.kg != null).map(s => s.ejercicio)))]; const sel = exs.includes(S.sub.cex) ? S.sub.cex : exs[0];
    const pts = wo.map(w => { const v = (w.sets || []).filter(s => s.ejercicio === sel).map(s => e1rm(s.kg, s.reps, s.rir)).filter(Boolean); return { x: w.fecha, y: v.length ? Math.max(...v) : null }; });
    const rows = exs.map(x => { const ses = wo.map(w => ({ f: w.fecha, s: (w.sets || []).filter(y => y.ejercicio === x && y.kg != null) })).filter(z => z.s.length); const l = ses[ses.length - 1], p0 = ses[ses.length - 2];
      const e1 = z => Math.max(...z.s.map(y => e1rm(y.kg, y.reps, y.rir) || 0)); const bestSet = z => z.s.slice().sort((a, b) => (e1rm(b.kg, b.reps, b.rir) || 0) - (e1rm(a.kg, a.reps, a.rir) || 0))[0];
      const best = Math.max(...ses.map(e1)); const mx = Math.max(...ses.flatMap(z => z.s.map(y => +y.kg))); const ch = p0 ? e1(l) - e1(p0) : null; const chT = ses.length > 1 ? e1(l) - e1(ses[0]) : null;
      return { x, l, ses, best, mx, ch, chT, bs: bestSet(l) }; }).sort((a, b) => b.l.f.localeCompare(a.l.f));
    const top = rows.slice().sort((a, b) => b.ses.length - a.ses.length).slice(0, 5).map(r => r.x); if (sel) { const i = top.indexOf(sel); if (i >= 0) top.splice(i, 1); top.unshift(sel); }
    const r = rows.find(z => z.x === sel);
    const ch = r && r.chT != null ? `<span class="rch ${r.chT > 0 ? "up" : r.chT < 0 ? "dn" : "eq"}">${r.chT > 0 ? "↑ +" : r.chT < 0 ? "↓ " : "= "}${fmt(r.chT)} kg desde el inicio</span>` : "";
    body = exs.length ? `<div class="rexs">${top.map(x => `<button data-act="cex" data-n="${esc(x)}" aria-pressed="${x === sel}">${esc(x)}</button>`).join("")}</div>${exs.length > top.length ? `<select id="cex-sel" class="rexsel" aria-label="Otro ejercicio"><option value="">Otro ejercicio…</option>${exs.filter(x => !top.includes(x)).map(x => `<option>${esc(x)}</option>`).join("")}</select>` : ""}
    ${r ? `<div class="card rex"><div class="rexh"><div><b>${r.best ? fmt(r.ses.length ? Math.max(...r.l.s.map(y => e1rm(y.kg, y.reps, y.rir) || 0)) : r.best) : "—"}<small> kg</small></b><span>1RM estimado · última sesión</span></div>${ch}</div>${lineChart(pts, { label: "1RM estimado", unit: "kg" })}
    <div class="rexk"><div><span>Mejor serie</span><b>${fmt(r.bs.kg)} kg × ${esc(r.bs.reps ?? "?")}</b><em>${esc(fdate(r.l.f, { day: "numeric", month: "short" }))}</em></div><div><span>Carga máxima</span><b>${fmt(r.mx)} kg</b><em>en ${r.ses.length} sesiones</em></div><div><span>Mejor 1RM est.</span><b>${fmt(r.best)} kg</b><em>${r.ch == null ? "—" : `${r.ch > 0 ? "+" : ""}${fmt(r.ch)} kg`}</em></div></div>
    <button class="btn ghost sm block" data-act="ex-hist" data-n="${esc(r.x)}">Ver todas sus series</button></div>` : ""}` : `<div class="empty">Aún no hay series con carga registradas.</div>`;
  } else if (sub === "wellness") {
    const wl = await q(sb.from("wellness").select("*").eq("client_id", cid).order("fecha", { ascending: false }).limit(60));
    body = `<div class="card"><p class="tiny muted" style="margin:0 0 8px">Escala de 1 a 5, donde 5 es el mejor estado en todas las columnas.</p><div class="tbl"><table class="wtab"><thead><tr><th>Fecha</th>${WK.map(([k]) => `<th class="n">${({ sueno: "Sueño", fatiga: "Energía", dolor: "Agujetas", estres: "Estrés", animo: "Ánimo", motivacion: "Ganas", articular: "Articul." })[k]}</th>`).join("")}<th class="n">Horas de sueño</th><th class="n">Pulso</th><th class="n">VFC</th><th>Molestia</th><th>Comentario</th></tr></thead><tbody>${wl.map(w => `<tr><td class="nw">${esc(fdate(w.fecha, { day: "numeric", month: "short" }))}</td>${WK.map(([k]) => `<td class="n">${w[k] ?? "—"}</td>`).join("")}<td class="n">${w.sueno_h ?? "—"}</td><td class="n">${w.fc ?? "—"}</td><td class="n">${w.hrv ?? "—"}</td><td>${esc(w.molestia_zona || "")}${w.molestia_0a10 != null ? " " + w.molestia_0a10 + "/10" : ""}</td><td class="tiny">${esc(w.comentario || "")}</td></tr>`).join("") || `<tr><td colspan="14" class="muted">Sin cuestionarios.</td></tr>`}</tbody></table></div></div>`;
  } else if (sub === "cuerpo") {
    const [ws, ms] = await Promise.all([q(sb.from("weights").select("fecha,kg").eq("client_id", cid).order("fecha", { ascending: true }).limit(400)), q(sb.from("measurements").select("*").eq("client_id", cid).order("fecha", { ascending: false }).limit(30))]);
    const byW = {}; ws.forEach(w => { const k = monday(w.fecha); (byW[k] = byW[k] || []).push(+w.kg); });
    body = `<div class="card"><h2>Peso medio semanal</h2>${lineChart(Object.entries(byW).map(([x, v]) => ({ x, y: avg(v) })), { label: "Peso medio semanal", unit: "kg", minSpan: 3 })}</div><div class="card"><h2>Medidas <small>cm</small></h2>${ms.length ? `<div class="tbl">${medTable(ms)}</div>` : `<div class="empty">Sin medidas.</div>`}</div>`;
  } else if (sub === "fotos") {
    const ph = await q(sb.from("photos").select("*").eq("client_id", cid).order("fecha", { ascending: false }).limit(40)); let urls = {};
    if (ph.length) { const { data } = await sb.storage.from("fotos").createSignedUrls(ph.map(p => p.path), 600); (data || []).forEach(d => { if (d.signedUrl) urls[d.path] = d.signedUrl; }); }
    body = `<div class="card">${ph.length ? `<div class="photos">${ph.map(p => urls[p.path] ? `<figure style="margin:0"><img src="${esc(urls[p.path])}" alt="${esc(p.vista)} ${esc(fdate(p.fecha))}" loading="lazy"><figcaption class="tiny muted">${esc(fdate(p.fecha))} · ${esc(p.vista)}</figcaption></figure>` : "").join("")}</div>` : `<div class="empty">Sin fotos.</div>`}</div>`;
  } else {
    const [ts] = await Promise.all([q(sb.from("tests").select("*").eq("client_id", cid).order("fecha", { ascending: false, nullsFirst: false })), exLib().catch(() => [])]); S.coach.tests = ts.slice().reverse();
    body = testsHTML(ts, true) + `<details class="card addt"${ts.length || S.coach.tclave ? "" : " open"}><summary><span class="addt-i" aria-hidden="true">+</span>Añadir test</summary><form id="f-test" style="display:flex;flex-direction:column;gap:10px;margin-top:12px">
    <div class="grid2"><div class="f"><label>Test</label>${tCatSelect(S.coach.tclave || "")}</div><div class="f"><label>Fecha</label><input type="date" name="fecha" value="${today()}"></div></div>
    <div id="t-campos" style="display:flex;flex-direction:column;gap:10px">${tCampos(S.coach.tclave || "")}</div>
    <div class="f"><label>Notas</label><input name="notas" placeholder="Condiciones, dispositivo, sensaciones…"></div><button class="btn pri">Guardar test</button></form></details>${exDatalist()}<datalist id="tests-dl">${[...new Set(ts.filter(x => !x.clave).map(x => x.nombre))].map(n => `<option value="${esc(n)}">`).join("")}</datalist>`;
  }
  return body;
}
async function saveTest(f) { const row = readTest(f); if (row.err) { toast("Falta " + row.err); return; } if (TC[row.clave] && TC[row.clave].ej && !(row.datos || {}).ej) { toast("Indica el ejercicio"); return; } if (!row.nombre) { toast("Pon el nombre del test"); return; } if (row.valor == null && row.izq == null && row.der == null && !Object.keys(row.datos || {}).length) { toast("Rellena algún resultado"); return; } try { S.coach.tclave = row.clave || ""; await q(sb.from("tests").insert(row)); toast("Test añadido"); S.coach.keep = true; viewCoachClient(S.coach.cid); } catch (e) { toast(errMsg(e)); } }

/* ---- Nutrición ---- */
function secRow(s = {}) { return `<div class="card" data-s style="display:flex;flex-direction:column;gap:8px;background:var(--bg)"><div class="row"><input name="s_t" value="${esc(s.titulo || "")}" placeholder="Desayuno, Pautas generales…" class="grow" aria-label="Título de la sección"><button type="button" class="btn ghost sm" data-act="sec-del">Quitar</button></div><textarea name="s_i" placeholder="Una línea por punto" aria-label="Puntos">${esc((s.items || []).join("\n"))}</textarea></div>`; }
/* ---- Informes y Cuenta ---- */
async function tabInformes(c) {
  const rp = await q(sb.from("reports").select("*").eq("client_id", c.id).order("fecha", { ascending: false }).limit(30));
  return `<div class="row" style="flex-wrap:wrap"><button class="btn pri" data-act="rep-new" data-auto="1" title="Se rellena con los datos de la semana. Nada se publica hasta que pulses «Publicar».">+ Nueva revisión</button><button class="btn" data-act="rep-new" data-auto="0">En blanco</button></div>
  ${rp.length ? `<div class="rpcs">${rp.map(r => `<article class="card rpc">
    <div class="rpc-top"><span class="rpc-d">${esc(fdate(r.fecha, { day: "numeric", month: "short" }))}${r.semana ? " · " + esc(r.semana) : ""}</span><span class="rpc-st ${r.publicado ? "ok" : "warn"}"><i></i>${r.publicado ? "Publicada" : "Borrador"}</span></div>
    <h3 class="rpc-t">${esc(r.titular || "Revisión")}</h3>
    <p class="rpc-m">${[r.autor === "adrian" ? "Hecha por ti" : "Borrador de Claude", r.publicado ? (r.leido_en ? "Leída " + esc(relTime(r.leido_en)) : "Sin leer") : "El cliente no la ve", (r.adjuntos || []).length ? `${(r.adjuntos || []).length} archivo${(r.adjuntos || []).length > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · ")}</p>
    ${r.respuesta ? `<div class="rresp"><b>Respuesta de ${esc(c.nombre)}</b> <span class="tiny muted">${esc(relTime(r.respondido_en))}</span><p>${esc(r.respuesta)}</p></div>` : ""}
    <div class="rpc-a"><button class="btn sm" data-act="ver-informe" data-id="${esc(r.id)}">Vista previa</button><button class="btn sm" data-act="rep-edit" data-id="${esc(r.id)}">Editar</button><button class="btn sm ${r.publicado ? "" : "pri"}" data-act="publicar" data-id="${esc(r.id)}" data-v="${r.publicado ? "0" : "1"}">${r.publicado ? "Ocultar" : "Publicar"}</button></div>
  </article>`).join("")}</div>` : `<div class="empty">Aún no hay revisiones.</div>`}`;
}
const repLines = a => (a || []).map(x => typeof x === "string" ? x : `${x.t || ""}${x.p ? " | " + x.p : ""}`).join("\n");
async function autoReport(cid, fin) {
  const ini = addDays(fin, -6), ini0 = addDays(ini, -7);
  const [as, wo, woAll, wl, ws, pl] = await Promise.all([
    q(sb.from("assignments").select("tipo,titulo,fecha,hecho,visible").eq("client_id", cid).gte("fecha", ini).lte("fecha", fin)),
    q(sb.from("workouts").select("fecha,dia,sets,rpe_sesion").eq("client_id", cid).gte("fecha", ini).lte("fecha", fin)),
    q(sb.from("workouts").select("fecha,sets").eq("client_id", cid).lt("fecha", ini).order("fecha", { ascending: false }).limit(200)),
    q(sb.from("wellness").select("*").eq("client_id", cid).gte("fecha", ini).lte("fecha", fin)),
    q(sb.from("weights").select("fecha,kg").eq("client_id", cid).gte("fecha", ini0).lte("fecha", fin)),
    q(sb.from("plans").select("bloques").eq("client_id", cid).limit(1))]);
  const ent = as.filter(a => (a.tipo === "workout" || a.tipo === "cardio") && a.visible), hechos = ent.filter(a => a.hecho).length;
  const tareas = as.filter(a => ["tarea", "formulario", "peso", "fotos", "medidas"].includes(a.tipo) && a.visible);
  const sue = avg(wl.map(w => num(w.sueno_h)).filter(x => x != null)), bien = avg(wl.map(wellIdx).filter(x => x != null));
  const pw = avg(ws.filter(w => w.fecha >= ini).map(w => +w.kg)), pw0 = avg(ws.filter(w => w.fecha < ini).map(w => +w.kg));
  // mejores marcas de la semana frente a lo anterior
  const prevBest = {}; woAll.forEach(w => (w.sets || []).forEach(x => { const e = e1rm(x.kg, x.reps, x.rir); if (e && (!prevBest[x.ejercicio] || e > prevBest[x.ejercicio])) prevBest[x.ejercicio] = e; }));
  const prs = {}; wo.forEach(w => (w.sets || []).forEach(x => { const e = e1rm(x.kg, x.reps, x.rir); if (e && prevBest[x.ejercicio] && e > prevBest[x.ejercicio] * 1.005 && (!prs[x.ejercicio] || e > prs[x.ejercicio].e)) prs[x.ejercicio] = { e, s: x }; }));
  const kpis = {}; if (ent.length) kpis["Entrenos"] = { valor: `${hechos}/${ent.length}`, nota: Math.round(100 * hechos / ent.length) + " %" };
  if (pw != null) kpis["Peso medio"] = { valor: fmt(pw) + " kg", nota: pw0 != null ? `${pw - pw0 >= 0 ? "+" : ""}${fmt(pw - pw0)} kg vs semana anterior` : "" };
  if (sue != null) kpis["Sueño"] = { valor: fmt(sue) + " h", nota: "media de la semana" };
  if (bien != null) kpis["Bienestar"] = { valor: fmt(bien, 1), nota: "de 5" };
  const logros = [], mejorar = [], tener = [], foco = [];
  if (ent.length && hechos === ent.length) logros.push(`${hechos} de ${ent.length} entrenos | Has hecho todo lo planificado: la constancia es lo que más te hace progresar`);
  else if (ent.length && hechos / ent.length < 0.75) mejorar.push(`Has hecho ${hechos} de ${ent.length} entrenos | Si algún día no puedes, avísame y lo adaptamos a tu semana`);
  Object.entries(prs).slice(0, 3).forEach(([ex, v]) => logros.push(`Mejor marca en ${ex}: ${v.s.kg} kg × ${v.s.reps} | Tu fuerza estimada sube a ${fmt(v.e)} kg`));
  if (sue != null && sue < 7) mejorar.push(`Duerme algo más (media ${fmt(sue)} h) | El músculo se recupera sobre todo mientras duermes; apunta a 7–9 h`);
  if (wl.length < 5) mejorar.push(`Rellena el cuestionario diario (${wl.length}/7 días) | Con él ajusto la carga a cómo te encuentras`);
  if (tareas.some(t => !t.hecho)) tener.push(`Tienes tareas pendientes | Revísalas en «Hoy» o en tu perfil`);
  wl.filter(w => w.molestia_zona).slice(0, 2).forEach(w => tener.push(`Molestia en ${w.molestia_zona} (${w.molestia_0a10 ?? "?"}/10) | Si no mejora o va a más, dímelo antes del próximo entreno`));
  const bl = ((pl[0] || {}).bloques) || []; let next = null; for (const b of bl) for (const w of b.semanas || []) if (w.inicio <= addDays(fin, 1) && addDays(fin, 1) <= w.fin) next = { ...w, b: b.nombre };
  if (next && next.foco) foco.push(`${next.nombre}: ${next.foco} | Lo verás en tus entrenos de la semana`);
  let semana = ""; for (const b of bl) for (const w of b.semanas || []) if (w.inicio <= fin && fin <= w.fin) semana = `${b.nombre} · ${w.nombre}`;
  const titular = ent.length && hechos === ent.length ? (Object.keys(prs).length ? "Semana completa y con mejores marcas" : "Semana completa: ¡buen trabajo!") : ent.length ? `Semana con ${hechos} de ${ent.length} entrenos` : "Tu semana";
  return { fecha: fin, semana, titular, kpis, logros, mejorar, tener_en_cuenta: tener, foco, mensaje: "", mostrar_peso: true };
}
async function openReportEditor(id, auto) {
  const cid = S.coach.cid; let r;
  if (id) r = (await q(sb.from("reports").select("*").eq("id", id).limit(1)))[0];
  else { const t = today(); const fin = dow(t) === 7 ? t : addDays(monday(t), -1); r = auto ? await autoReport(cid, fin) : { fecha: fin, semana: "", titular: "", kpis: {}, logros: [], mejorar: [], tener_en_cuenta: [], foco: [], mensaje: "", mostrar_peso: true }; }
  if (!r) return; S.repAdjOld = (r.adjuntos || []).map(a => a.path);
  const kp = Object.entries(r.kpis || {}); while (kp.length < 4) kp.push(["", { valor: "", nota: "" }]);
  sheet(`<h2>${id ? "Editar revisión" : "Nueva revisión"}</h2>${auto && !id ? `<p class="tiny muted" style="margin:0">Relleno automático con los datos de la semana (${esc(fdate(addDays(r.fecha, -6)))}–${esc(fdate(r.fecha))}). Revisa y escribe lo que quieras; nada se publica hasta que pulses Publicar.</p>` : ""}
  <form id="f-rep" data-id="${esc(id || "")}" style="display:flex;flex-direction:column;gap:12px">
  <div class="grid3"><div class="f"><label>Fecha (fin de semana)</label><input name="fecha" type="date" value="${esc(r.fecha)}" required></div><div class="f"><label>Semana</label><input name="semana" value="${esc(r.semana || "")}" placeholder="Mesociclo 1 · S3"></div><div class="f"><label>Titular</label><input name="titular" value="${esc(r.titular || "")}" required></div></div>
  <div><div class="small" style="font-weight:700;margin-bottom:6px">Datos destacados</div>${kp.map(([k, v]) => `<div class="kprow" data-kp><input name="k_l" value="${esc(k)}" placeholder="Etiqueta (Entrenos)"><input name="k_v" value="${esc(v && v.valor != null ? v.valor : v || "")}" placeholder="Valor (4/4)"><input name="k_n" value="${esc((v && v.nota) || "")}" placeholder="Nota (100 %)"></div>`).join("")}</div>
  <p class="tiny muted" style="margin:0">Una línea por punto. Formato: <b>frase corta | explicación sencilla</b> (la explicación es opcional).</p>
  <div class="grid2"><div class="f"><label>Lo que ha hecho bien</label><textarea name="logros">${esc(repLines(r.logros))}</textarea></div><div class="f"><label>A mejorar</label><textarea name="mejorar">${esc(repLines(r.mejorar))}</textarea></div><div class="f"><label>A tener en cuenta</label><textarea name="tener">${esc(repLines(r.tener_en_cuenta))}</textarea></div><div class="f"><label>Foco para la semana que viene</label><textarea name="foco">${esc(repLines(r.foco))}</textarea></div></div>
  <div class="f"><label>Mensaje de Adrián <span class="opt-l">el cliente lo lee al final de la revisión</span></label><textarea name="mensaje" style="min-height:120px">${esc(r.mensaje || "")}</textarea></div>
  <div class="f"><label>Vídeo de la revisión <span class="opt-l">enlace opcional (YouTube, Loom, Drive…)</span></label><input name="video_url" type="url" inputmode="url" value="${esc(r.video_url || "")}" placeholder="https://…"></div>
  <div class="f"><label>Archivos <span class="opt-l">PDF, fotos, vídeo o audio · máx. 50 MB cada uno</span></label><div class="adjl" id="rep-adj">${(r.adjuntos || []).map(a => `<div class="adji" data-path="${esc(a.path)}" data-nombre="${esc(a.nombre)}" data-tipo="${esc(a.tipo)}" data-size="${esc(a.size || 0)}"><span>${adjIco(a.tipo)}</span><b>${esc(a.nombre)}</b><button type="button" class="btn ghost sm" data-act="adj-del" aria-label="Quitar">✕</button></div>`).join("")}</div><input type="file" name="archivos" multiple accept="application/pdf,image/*,video/*,audio/*"></div>
  <fieldset class="opts"><legend>Bloques visuales <span class="opt-l">se calculan solos con sus datos al guardar</span></legend><div class="rv-chk">${RV_BLOQ.map(([k, l]) => `<label class="mchk"><input type="checkbox" name="rv_${k}" ${((r.visual || {}).ocultar || []).includes(k) ? "" : "checked"}><span>${l}</span></label>`).join("")}</div></fieldset>
  <label class="small" style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="mostrar_peso" ${r.mostrar_peso !== false ? "checked" : ""}> Mostrar el peso al cliente</label>
  <div class="row" style="flex-wrap:wrap"><button class="btn pri" name="pub" value="0">Guardar borrador</button><button class="btn dark" name="pub" value="1">Guardar y publicar</button><span class="grow"></span>${id ? `<button type="button" class="btn ghost sm bad" data-act="rep-del" data-id="${esc(id)}">Borrar</button>` : ""}</div></form>`, true);
}
async function saveReport(f, pub) {
  const cid = S.coach.cid; const L = n => lines(f[n].value);
  const kpis = {}; f.querySelectorAll("[data-kp]").forEach(r => { const g = n => r.querySelector(`[name="${n}"]`).value.trim(); if (g("k_l")) kpis[g("k_l")] = { valor: g("k_v"), nota: g("k_n") }; });
  const vurl = f.video_url.value.trim(); if (vurl && !safeUrl(vurl)) { toast("El enlace del vídeo debe empezar por https://"); return; }
  const row = { client_id: cid, fecha: f.fecha.value, semana: f.semana.value.trim(), titular: f.titular.value.trim(), kpis, logros: L("logros"), mejorar: L("mejorar"), tener_en_cuenta: L("tener"), foco: L("foco"), mensaje: f.mensaje.value.trim(), mostrar_peso: f.mostrar_peso.checked, video_url: vurl || null };
  if (pub) { row.publicado = true; row.publicado_en = new Date().toISOString(); }
  try { row.visual = await repVisual(cid, row.fecha, RV_BLOQ.map(([k]) => k).filter(k => f["rv_" + k] && !f["rv_" + k].checked)); } catch (e) { console.warn("visual", e); }
  const btns = [...f.querySelectorAll("button[name=pub]")]; btns.forEach(b => b.disabled = true);
  try {
    let id = f.dataset.id;
    if (!id) { id = `${cid}-${row.fecha}`; const ex = await q(sb.from("reports").select("id").eq("id", id)); if (ex.length) id += "-" + Math.random().toString(36).slice(2, 5); }
    const adj = [...f.querySelectorAll(".adji")].map(e => ({ path: e.dataset.path, nombre: e.dataset.nombre, tipo: e.dataset.tipo, size: +e.dataset.size || 0 }));
    const files = [...(f.archivos.files || [])];
    for (const [k, file] of files.entries()) {
      if (file.size > 52428800) { toast(`«${file.name}» pesa más de 50 MB`); continue; }
      btns[0].textContent = `Subiendo ${k + 1} de ${files.length}…`;
      const img = /^image\//.test(file.type) && !/heic/i.test(file.type); const blob = img ? await shrink(file, 2000, .85) : file;
      const limpio = file.name.normalize("NFD").replace(/[^\w.\-]+/g, "_").slice(-80); const path = `${cid}/${id}/${uid()}-${img ? limpio.replace(/\.\w+$/, "") + ".jpg" : limpio}`;
      const { error } = await sb.storage.from("revisiones").upload(path, blob, { contentType: img ? "image/jpeg" : file.type || "application/octet-stream", upsert: false }); if (error) throw error;
      adj.push({ path, nombre: file.name, tipo: img ? "image/jpeg" : file.type, size: blob.size });
    }
    row.adjuntos = adj;
    if (f.dataset.id) await q(sb.from("reports").update(row).eq("id", id)); else await q(sb.from("reports").insert({ id, autor: "adrian", publicado: !!pub, ...row }));
    const quitados = (S.repAdjOld || []).filter(p => !adj.some(a => a.path === p)); if (quitados.length) await sb.storage.from("revisiones").remove(quitados);
    sheet(""); toast(pub ? "Revisión publicada: ya la ve el cliente" : "Borrador guardado"); refreshClient();
  } catch (e) { toast(errMsg(e)); btns.forEach(b => b.disabled = false); btns[0].textContent = "Guardar borrador"; }
}
const adjIco = t => /pdf/.test(t) ? "📄" : /^image/.test(t) ? "🖼️" : /^video/.test(t) ? "🎬" : /^audio/.test(t) ? "🎙️" : "📎";
async function consentInfo(cid) {
  const r = await q(sb.from("consentimientos").select("tipo,version,aceptado_en").eq("client_id", cid).order("aceptado_en", { ascending: false })).catch(() => []);
  const last = t => r.find(x => x.tipo === t);
  const row = (t, l) => { const x = last(t); return `<div class="it" style="cursor:default"><span><b>${l}</b><br><span class="tiny muted">${x ? `Aceptado ${esc(new Date(x.aceptado_en).toLocaleString("es-ES", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }))} · versión ${esc(x.version)}` : "Aún no lo ha aceptado (se le pedirá al entrar en la app)"}</span></span>${x ? `<span class="done">✓</span>` : `<span class="chip warn">Pendiente</span>`}</div>`; };
  const ps = await q(sb.from("push_subs").select("id,created_at,last_ok").eq("client_id", cid)).catch(() => []);
  const pushHtml = `<div class="card"><h2>Avisos en su móvil</h2><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:12px"><span class="small">${ps.length ? `Activados en ${ps.length} dispositivo${ps.length > 1 ? "s" : ""}` : "No los ha activado todavía"}</span>${ps.length ? `<button class="btn sm" data-act="push-test" data-cid="${esc(cid)}">Enviar aviso de prueba</button>` : ""}</div></div>`;
  return pushHtml + `<div class="card"><h2>Consentimientos</h2><div class="list">${row("privacidad", "Aviso legal y privacidad")}${row("salud", "Datos de salud")}</div></div>`;
}
function tabCuenta(c, pl) {
  return `<form id="f-cuenta" class="card" style="display:flex;flex-direction:column;gap:10px"><h2>Cuenta</h2><div class="f"><label for="cu-e">Email de acceso</label><input id="cu-e" name="email" type="email" value="${esc(c.email)}"></div><div class="f"><label for="cu-s">Estado</label><select id="cu-s" name="estado">${[["activo", "Activo"], ["pausa", "En pausa"], ["baja", "Baja"]].map(([v, l]) => `<option value="${v}" ${c.estado === v ? "selected" : ""}>${l}</option>`).join("")}</select></div><p class="tiny muted" style="margin:0">«Baja» le quita el acceso a la app al momento.</p>
  <h2 style="margin-top:6px">Qué progreso ve</h2><div class="row">${[["fuerza", "Cargas"], ["peso", "Peso"], ["bienestar", "Bienestar"], ["medidas", "Medidas"], ["tests", "Tests"], ["fotos", "Fotos"]].map(([k, l]) => `<label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" name="pv" value="${k}" ${(pl.progreso_visible || []).includes(k) ? "checked" : ""}> ${l}</label>`).join("")}</div><div class="row"><span class="grow"></span><button class="btn pri">Guardar cambios</button></div></form>
  <div class="card"><h2>Acceso a la app</h2>${c.user_id ? `<p class="small" style="margin:0 0 10px">Cuenta creada y vinculada.</p><button class="btn sm" data-act="desvincular" data-cid="${esc(c.id)}">Desvincular cuenta</button><p class="tiny muted">Úsalo si cambia de email o pierde el acceso: tendrá un código nuevo para registrarse otra vez.</p>` : `<p class="small" style="margin:0">Mándale el enlace de la app, su <b>email</b> (${esc(c.email)}) y este <b>código de alta</b> para que se registre en «Nuevo atleta»:</p><p style="font-size:26px;font-weight:800;letter-spacing:3px;margin:10px 0">${esc(c.codigo_alta || "—")}</p><div class="row"><button class="btn sm" data-act="copiar-alta">Copiar mensaje</button><button class="btn sm" data-act="nuevo-codigo" data-cid="${esc(c.id)}">Generar otro código</button></div>`}</div>`;
}
async function saveCuenta(f) { try { await q(sb.from("clients").update({ email: f.email.value.trim().toLowerCase(), estado: f.estado.value }).eq("id", S.coach.cid)); await q(sb.from("plans").upsert({ client_id: S.coach.cid, progreso_visible: [...f.querySelectorAll('[name="pv"]:checked')].map(x => x.value) }, { onConflict: "client_id" })); toast("Guardado"); S.coach.keep = true; viewCoachClient(S.coach.cid); } catch (e) { toast(errMsg(e)); } }

/* ================= Librería ================= */
async function viewLib() {
  loading("Librería"); const tab = S.lib.tab || "workouts"; let body = ""; const qy = (S.lib.q || "").toLowerCase();
  const LT = [["workouts", "Workouts"], ["programas", "Programas"], ["ejercicios", "Ejercicios"], ["alimentos", "Alimentos"], ["recetas", "Recetas"]];
  const head = (titulo, n, act, h, label) => `<div class="pghead"><h1 class="ptitle">${titulo} <span class="cnt">${n}</span></h1></div><div class="row"><label class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="ex-q" type="search" placeholder="Buscar por nombre o descripción…" value="${esc(S.lib.q || "")}" aria-label="Buscar"></label><span class="grow"></span><button class="btn dark" data-act="${act}" ${h ? `data-h="${h}"` : ""}><span class="plus" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M6 2v8M2 6h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>${label}</button></div>`;
  const desc = c => { const ej = (c && c.ejercicios) || []; return ej.length ? ej.map(e => e.nombre).join(", ") : ((c && c.detalle) || ""); };
  if (tab === "alimentos") body = await libFoodsHTML();
  else if (tab === "recetas") body = await libRecipesHTML();
  else if (tab === "ejercicios") {
    const ex = await exLib(true); const fp = S.lib.prev || ""; const pat = S.lib.pat || ""; const nq = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); const qws = nq(qy).split(/\s+/).filter(Boolean).map(w => w.length > 4 ? w.replace(/(es|s)$/, "") : w);
    const list = ex.filter(e => { const hay = nq(e.nombre + " " + e.grupo + " " + e.material + " " + (e.patron || "") + " " + (e.claves || "")); return qws.every(w => hay.includes(w)) && (!pat || e.patron === pat) && (!fp || (fp === "all" ? e.prevencion : (e.fases || []).some(x => x.startsWith(fp)))); });
    const pats = Object.entries(ex.reduce((o, e) => { if (e.patron) o[e.patron] = (o[e.patron] || 0) + 1; return o; }, {})).sort((a, b) => a[0].localeCompare(b[0], "es")); const LIM = 150;
    body = head("Ejercicios", ex.length, "ex-new", "", "Añadir ejercicio") + `<div class="subtabs exf-f">${[["", "Todos"], ["all", "Prevención y readaptación"], ["p", "Prevención"], ["m", "Muscular"], ["t", "Tendón"], ["l", "LCA / menisco"]].map(([k, l]) => `<button data-act="ex-fp" data-k="${k}" aria-current="${fp === k}">${l}</button>`).join("")}</div><div class="row exf-pat"><select id="ex-pat" aria-label="Patrón de movimiento"><option value="">Todos los patrones</option>${pats.map(([k, n]) => `<option value="${esc(k)}" ${pat === k ? "selected" : ""}>${esc(k)} (${n})</option>`).join("")}</select><span class="tiny muted grow">${list.length > LIM ? `Mostrando ${LIM} de ${list.length}. Busca por nombre, material o grupo para afinar (por ejemplo «sentadilla mancuernas»).` : `${list.length} ejercicios`}</span></div><div class="card flat"><div class="tbl"><table class="htable libtab"><thead><tr><th>Nombre</th><th>Grupo / patrón</th><th>Material</th><th>Vídeo</th></tr></thead><tbody>${list.slice(0, LIM).map(e => `<tr data-act="ex-edit" data-id="${esc(e.id)}"><td><span class="lnk">${esc(e.nombre)}</span>${e.prevencion ? ` <span class="chip acc sm">${esc(ACTIV[e.activacion] || "Prevención")}</span>` : ""}${exNota(e) ? `<div class="tiny muted clamp">${esc(exNota(e))}</div>` : ""}${(e.fases || []).length ? `<div class="exfases">${e.fases.map(f => `<span>${esc(FASES_EX[f] || f)}</span>`).join("")}</div>` : ""}</td><td>${esc(e.grupo)}</td><td>${esc(e.material)}</td><td class="libv">${e.video_url && ytId(e.video_url) ? `<button type="button" class="vplay" data-act="ex-video" data-u="${esc(e.video_url)}" data-n="${esc(e.nombre)}" aria-label="Ver vídeo de ${esc(e.nombre)}">${IC_PLAY}</button>` : ""}</td></tr>`).join("") || `<tr><td colspan="4" class="muted">Sin resultados.</td></tr>`}</tbody></table></div></div>`;
  } else if (tab === "workouts") {
    const ts = await tplLib(); const list = ts.filter(t => !qy || (t.nombre + " " + t.descripcion + " " + desc(t.contenido)).toLowerCase().includes(qy));
    body = head("Workouts", ts.length, "go", "lib-w-new", "Añadir workout") + `<div class="card flat"><div class="tbl"><table class="htable libtab"><thead><tr><th>Nombre</th><th>Tipo</th><th>Descripción</th><th>Actualizado</th></tr></thead><tbody>${list.map(t => `<tr data-act="go" data-h="lib-w-${esc(t.id)}"><td><span class="lnk">${esc(t.nombre)}</span></td><td><span class="tag tag-${esc(t.tipo)}">${esc(TIPOS[t.tipo])}</span></td><td><div class="tiny muted clamp">${esc(t.descripcion ? t.descripcion + ". " : "")}${esc(desc(t.contenido))}</div></td><td class="tiny muted">${esc(fdate((t.updated_at || "").slice(0, 10)))}</td></tr>`).join("") || `<tr><td colspan="4" class="muted">Sin workouts.</td></tr>`}</tbody></table></div></div>`;
  } else {
    const ps = await q(sb.from("programs").select("id,nombre,descripcion,semanas,items").order("nombre")); const list = ps.filter(p => !qy || (p.nombre + " " + p.descripcion).toLowerCase().includes(qy));
    body = head("Programas", ps.length, "go", "lib-p-new", "Añadir programa") + `<div class="card flat"><div class="tbl"><table class="htable libtab"><thead><tr><th>Nombre</th><th>Duración</th><th>Descripción</th><th>Elementos</th></tr></thead><tbody>${list.map(p => `<tr data-act="go" data-h="lib-p-${esc(p.id)}"><td><span class="lnk">${esc(p.nombre)}</span></td><td>${p.semanas} semanas</td><td><div class="tiny muted clamp">${esc(p.descripcion || "")}</div></td><td class="n">${(p.items || []).length}</td></tr>`).join("") || `<tr><td colspan="4" class="tempty">Aún no hay programas. Crea uno o guarda semanas de un cliente desde su calendario («Más ▾»).</td></tr>`}</tbody></table></div></div>`;
  }
  shell("Librería", body, { crumb: [["lib", "Librería"]], right: `<div class="subtabs">${LT.map(([k, l]) => `<button data-act="lib-tab" data-t="${k}" aria-current="${tab === k}">${l}</button>`).join("")}</div>` });
  const i = $("#ex-q"); if (i && S.lib.focusQ) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); S.lib.focusQ = false; }
}
function openEx(id) {
  const e = id ? (S.lib.ex || []).find(x => x.id === id) : {}; if (!e) return;
  sheet(`<h2>${id ? "Editar" : "Nuevo"} ejercicio</h2><form id="f-ex" data-id="${esc(id || "")}" style="display:flex;flex-direction:column;gap:10px"><div class="f"><label>Nombre</label><input name="nombre" required value="${esc(e.nombre || "")}"></div><div class="grid2"><div class="f"><label>Grupo muscular / patrón</label><input name="grupo" value="${esc(e.grupo || "")}" placeholder="Cuádriceps, empuje horizontal…"></div><div class="f"><label>Material</label><input name="material" value="${esc(e.material || "")}" placeholder="Barra, polea, máquina…"></div></div><div class="f"><label>Vídeo (enlace de YouTube, Drive…)</label><input name="video_url" type="url" value="${esc(e.video_url || "")}"></div><div class="f"><label>Notas técnicas por defecto</label><textarea name="notas">${esc(e.notas || "")}</textarea></div><details class="card flat exfed" ${e.prevencion ? "open" : ""}><summary><b>Ficha de prevención / readaptación</b></summary><div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">
  <label class="small"><input type="checkbox" name="prevencion" ${e.prevencion ? "checked" : ""}> Ejercicio de prevención o readaptación</label>
  <fieldset class="medpick"><legend>Fases en las que se usa</legend>${Object.entries(FASES_EX).map(([kk, l]) => `<label class="mchk"><input type="checkbox" name="fase" value="${kk}" ${(e.fases || []).includes(kk) ? "checked" : ""}><span>${esc(l)}</span></label>`).join("")}</fieldset>
  <div class="f"><label>Tipo de activación</label><select name="activacion"><option value="">—</option>${Object.entries(ACTIV).map(([kk, l]) => `<option value="${kk}" ${e.activacion === kk ? "selected" : ""}>${l}</option>`).join("")}</select></div>
  ${[["params", "Dosis por defecto"], ["claves", "Claves técnicas (las ve el cliente)"], ["progresion", "Progresión"], ["regresion", "Regresión"], ["contraindicaciones", "Precauciones / contraindicaciones"], ["fuente", "Fuente"]].map(([n, l]) => `<div class="f"><label>${l}</label><textarea name="${n}" style="min-height:56px">${esc(e[n] || "")}</textarea></div>`).join("")}</div></details><button class="btn pri block">Guardar</button>${id ? `<button type="button" class="btn ghost" data-act="ex-del" data-id="${esc(id)}" style="color:var(--bad)">Borrar</button>` : ""}<button type="button" class="btn ghost" data-act="close">Cerrar</button></form>`);
}
async function saveEx(f) { const row = { nombre: f.nombre.value.trim(), grupo: f.grupo.value.trim(), material: f.material.value.trim(), video_url: f.video_url.value.trim(), notas: f.notas.value.trim(), prevencion: f.prevencion.checked, fases: [...f.querySelectorAll('[name="fase"]:checked')].map(x => x.value), activacion: f.activacion.value || null, params: f.params.value.trim(), claves: f.claves.value.trim(), progresion: f.progresion.value.trim(), regresion: f.regresion.value.trim(), contraindicaciones: f.contraindicaciones.value.trim(), fuente: f.fuente.value.trim() }; try { if (f.dataset.id) await q(sb.from("exercises").update(row).eq("id", f.dataset.id)); else await q(sb.from("exercises").insert(row)); sheet(""); toast("Ejercicio guardado"); viewLib(); } catch (e) { toast(/duplicate|unique/i.test(e.message || "") ? "Ya existe un ejercicio con ese nombre" : errMsg(e)); } }
async function viewLibWorkout(id) {
  loading("Workout"); await exLib();
  const t = id === "new" ? { nombre: "", tipo: S.lib.newTipo || "workout", descripcion: "", contenido: {} } : (await q(sb.from("workout_templates").select("*").eq("id", id).limit(1)))[0];
  if (!t) { location.hash = "lib"; return; } S.sub.wtTipo = t.tipo;
  shell(t.nombre || "Nuevo workout", `<form id="f-wt" data-id="${esc(id)}" style="display:flex;flex-direction:column;gap:12px"><div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="grid2"><div class="f"><label>Nombre</label><input name="nombre" required value="${esc(t.nombre)}" placeholder="Torso A · Hipertrofia"></div><div class="f"><label>Tipo</label><select name="tipo" id="wt-tipo"><option value="workout" ${t.tipo === "workout" ? "selected" : ""}>Workout</option><option value="cardio" ${t.tipo === "cardio" ? "selected" : ""}>Cardio</option></select></div></div><div class="f"><label>Descripción (solo para ti)</label><input name="descripcion" value="${esc(t.descripcion || "")}"></div></div>
  <div class="card" id="wt-ed">${wEditor(t.contenido || {}, t.tipo)}</div>
  <div class="savebar row"><button class="btn pri">Guardar</button>${id !== "new" ? `<button type="button" class="btn" data-act="wt-asignar" data-id="${esc(id)}">Asignar a un cliente</button><button type="button" class="btn" data-act="wt-dup" data-id="${esc(id)}">Duplicar</button><span class="grow"></span><button type="button" class="btn ghost" data-act="wt-del" data-id="${esc(id)}" style="color:var(--bad)">Borrar</button>` : ""}</div></form>${exDatalist()}`, { crumb: [["lib", "Librería"], ["lib", "Workouts"], [null, t.nombre || "Nuevo workout"]] });
}
async function saveWt(f) {
  const tipo = f.tipo.value; const contenido = readWEditor($("#wt-ed"), tipo); if (tipo === "workout") await newExercisesFrom(contenido);
  const row = { nombre: f.nombre.value.trim(), tipo, descripcion: f.descripcion.value.trim(), contenido };
  try { if (f.dataset.id !== "new") { await q(sb.from("workout_templates").update(row).eq("id", f.dataset.id)); toast("Workout guardado"); } else { const r = await q(sb.from("workout_templates").insert(row).select("id")); toast("Workout creado"); location.hash = "lib-w-" + r[0].id; } } catch (e) { toast(errMsg(e)); }
}
async function openWtAsignar(id) {
  if (!S.coach.list.length) await loadClients();
  sheet(`<h2>Asignar workout</h2><form id="f-wtas" data-id="${esc(id)}" style="display:flex;flex-direction:column;gap:10px"><div class="f"><label>Cliente</label><select name="cid">${S.coach.list.filter(c => c.estado !== "baja").map(c => `<option value="${esc(c.id)}">${esc(c.nombre)}</option>`).join("")}</select></div><div class="f"><label>Fecha</label><input type="date" name="fecha" value="${today()}" required></div><button class="btn pri block">Asignar</button><button type="button" class="btn ghost" data-act="close">Cancelar</button></form>`);
}
async function wtAsignar(f) { try { const t = (await q(sb.from("workout_templates").select("*").eq("id", f.dataset.id).limit(1)))[0]; await q(sb.from("assignments").insert({ client_id: f.cid.value, fecha: f.fecha.value, tipo: t.tipo, titulo: t.nombre.replace(/^[^·]+ · /, ""), contenido: t.contenido })); sheet(""); toast("Asignado"); } catch (e) { toast(errMsg(e)); } }

/* ---- Programas ---- */
async function viewLibProgram(id) {
  loading("Programa"); const tpls = await tplLib(); S.sub.tpls = tpls;
  const p = id === "new" ? { nombre: "", descripcion: "", semanas: 4, items: [] } : (await q(sb.from("programs").select("*").eq("id", id).limit(1)))[0];
  if (!p) { location.hash = "lib"; return; } S.sub.prog = JSON.parse(JSON.stringify(p));
  renderProgram(id);
}
function renderProgram(id) {
  const p = S.sub.prog; let grid = `<div class="pgrid phead">${["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map(n => `<span>${n}</span>`).join("")}</div>`;
  for (let s = 1; s <= p.semanas; s++) {
    grid += `<div class="pweek"><div class="pwl2"><span class="wtag">S${s}</span><span class="wname">Semana ${s}</span></div><div class="pgrid">`;
    for (let d = 1; d <= 7; d++) { const its = p.items.map((it, i) => ({ ...it, i })).filter(it => it.semana === s && it.dia === d);
      grid += `<div class="pday"><div class="pdh"><span></span><button type="button" class="padd" data-act="pi-new" data-s="${s}" data-d="${d}" aria-label="Añadir en semana ${s}, ${DSEM[d]}">+</button></div>${its.map(it => `<button type="button" class="pch tp-${esc(it.tipo)}" data-act="pi-edit" data-i="${it.i}">${esc(it.titulo || TIPOS[it.tipo])}</button>`).join("")}</div>`; }
    grid += `</div></div>`;
  }
  shell(p.nombre || "Nuevo programa", `<form id="f-prog" data-id="${esc(id)}" style="display:flex;flex-direction:column;gap:12px"><div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="grid2"><div class="f"><label>Nombre</label><input name="nombre" required value="${esc(p.nombre)}" placeholder="Hipertrofia 4 días" data-prog="nombre"></div><div class="f"><label>Semanas</label><input name="semanas" type="number" min="1" max="16" value="${p.semanas}" data-prog="semanas"></div></div><div class="f"><label>Descripción</label><input name="descripcion" value="${esc(p.descripcion || "")}" data-prog="descripcion"></div></div>
  <div class="card cal">${grid}<p class="tiny muted" style="margin:10px 0 0">Pulsa «+» en un día para añadir algo.</p></div>
  <div class="savebar row"><button class="btn pri">Guardar programa</button>${id !== "new" ? `<button type="button" class="btn" data-act="prog-asignar" data-id="${esc(id)}">Programar a un cliente</button><button type="button" class="btn" data-act="prog-dup" data-id="${esc(id)}">Duplicar</button><span class="grow"></span><button type="button" class="btn ghost" data-act="prog-del" data-id="${esc(id)}" style="color:var(--bad)">Borrar</button>` : ""}</div></form>`, { crumb: [["lib", "Librería"], ["lib", "Programas"], [null, p.nombre || "Nuevo programa"]], keepScroll: true });
}
function openProgItem(i, s, d) {
  const it = i != null ? S.sub.prog.items[i] : { semana: s, dia: d, tipo: "workout", titulo: "", contenido: {} }; S.sub.piTipo = it.tipo;
  const tpls = S.sub.tpls || [];
  sheet(`<h2>Semana ${it.semana} · ${DSEM[it.dia]}</h2><form id="f-pi" data-i="${i ?? ""}" data-s="${it.semana}" data-d="${it.dia}" style="display:flex;flex-direction:column;gap:10px">
  <div class="seg wrap" role="group" aria-label="Tipo">${Object.entries(TIPOS).map(([k, l]) => `<button type="button" data-act="pi-tipo" data-t="${k}" aria-pressed="${it.tipo === k}">${l}</button>`).join("")}</div>
  <div id="pi-body">${piBody(it, tpls)}</div>
  <button class="btn pri block">Aceptar</button>${i != null ? `<button type="button" class="btn ghost" data-act="pi-del" data-i="${i}" style="color:var(--bad)">Quitar del programa</button>` : ""}<button type="button" class="btn ghost" data-act="close">Cerrar</button></form>`);
}
function piBody(it, tpls) {
  const t = it.tipo; const c = it.contenido || {};
  if (t === "workout" || t === "cardio") {
    const opts = tpls.filter(p => p.tipo === t); const propio = !it.template_id && ((c.ejercicios || []).length || !opts.length);
    return `<div class="f"><label>${t === "workout" ? "Workout" : "Cardio"}</label><select name="tpl" data-act-change="pi-src"><option value="" ${propio ? "selected" : ""}>Propio de este programa (lo editas aquí)</option>${opts.map((p, k) => `<option value="${esc(p.id)}" ${!propio && (it.template_id ? it.template_id === p.id : k === 0) ? "selected" : ""}>Librería · ${esc(p.nombre)}</option>`).join("")}</select></div>
    <div class="f"><label>Título para el cliente</label><input name="titulo" value="${esc(it.titulo || "")}" placeholder="${t === "workout" ? "Pierna A" : "Rodaje Z2"}"></div>
    <div id="pi-ed" ${propio ? "" : "hidden"}>${typeExtras(t, c)}</div>
    <p class="tiny muted" style="margin:0">Si eliges uno de la librería, se usa la versión que haya en la librería al programarlo.</p>`;
  }
  return `<div class="f"><label>Título</label><input name="titulo" required value="${esc(it.titulo || "")}" placeholder="${esc(TIPOS[t] || "")}"></div>${typeExtras(t, c)}`;
}
function saveProgItem(f) {
  const t = S.sub.piTipo; const it = { semana: +f.dataset.s, dia: +f.dataset.d, tipo: t, titulo: f.titulo ? f.titulo.value.trim() : "" };
  if (t === "workout" || t === "cardio") {
    if (f.tpl.value) { it.template_id = f.tpl.value; if (!it.titulo) it.titulo = ((S.sub.tpls.find(x => x.id === it.template_id) || {}).nombre || "").replace(/^[^·]+ · /, ""); it.contenido = {}; }
    else { it.contenido = readTypeExtras($("#pi-ed"), t); if (!it.titulo) { toast("Ponle un título"); return; } }
  } else {
    it.contenido = readTypeExtras(f, t); const bad = validExtras(t, it.contenido); if (bad) { toast(bad); return; }
    if (!it.titulo) it.titulo = TIPOS[t];
  }
  if (f.dataset.i !== "") S.sub.prog.items[+f.dataset.i] = it; else S.sub.prog.items.push(it);
  sheet(""); renderProgram($("#f-prog").dataset.id);
}
async function saveProg(f) {
  const p = S.sub.prog; p.nombre = f.nombre.value.trim(); p.descripcion = f.descripcion.value.trim(); p.semanas = Math.min(16, Math.max(1, +f.semanas.value || 1)); p.items = p.items.filter(it => it.semana <= p.semanas);
  const row = { nombre: p.nombre, descripcion: p.descripcion, semanas: p.semanas, items: p.items };
  try { if (f.dataset.id !== "new") { await q(sb.from("programs").update(row).eq("id", f.dataset.id)); toast("Programa guardado"); } else { const r = await q(sb.from("programs").insert(row).select("id")); toast("Programa creado"); location.hash = "lib-p-" + r[0].id; } } catch (e) { toast(errMsg(e)); }
}


/* ================= Recuperación (entrenador) ================= */
// Gráfica de varias series con banda opcional; tooltip con todos los valores del día
function multiChart(days, series, o = {}) {
  const W = chW(620), H = o.h || (W < 400 ? 190 : 220), P = { l: 34, r: 12, t: 12, b: 24 };
  const vals = series.flatMap(s => days.map(d => s.v[d]).filter(v => v != null)).concat((o.band ? days.flatMap(d => o.band[d] ? [o.band[d][0], o.band[d][1]] : []) : []), o.ref != null ? [o.ref] : []);
  const nData = series.reduce((t, sr) => t + days.filter(d => sr.v[d] != null).length, 0);
  if (nData < (o.bars ? 1 : 2)) return `<div class="empty">${esc(o.empty || "Aún no hay suficientes datos")}</div>`;
  let y0 = o.yMin ?? Math.min(...vals), y1 = o.yMax ?? Math.max(...vals); if (o.yMax != null && Math.max(...vals) > o.yMax) y1 = Math.ceil(Math.max(...vals) * 1.1 * 2) / 2; // nunca dibujar fuera de la gráfica if (o.yMin == null) { const pd = (y1 - y0) * .12 || 1; y0 -= pd; y1 += pd; }
  const tk = niceTicks(y0, y1, 4); if (o.yMin == null) y0 = tk[0]; if (tk[tk.length - 1] >= y1) y1 = tk[tk.length - 1];
  const n = days.length, X = i => P.l + (n === 1 ? 0 : i / (n - 1)) * (W - P.l - P.r), Y = v => P.t + (1 - (v - y0) / (y1 - y0 || 1)) * (H - P.t - P.b);
  let g = tk.filter(v => v >= y0 && v <= y1).map(v => `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${P.l - 6}" y="${Y(v) + 4}" text-anchor="end">${fmt(v, o.dec ?? 0)}</text>`).join("");
  if (o.band) { const up = [], lo = []; days.forEach((d, i) => { if (o.band[d]) { up.push([X(i), Y(o.band[d][1])]); lo.unshift([X(i), Y(o.band[d][0])]); } }); if (up.length > 1) g += `<path d="M${[...up, ...lo].map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L")} Z" fill="var(--ok)" opacity=".13"/>`; }
  if (o.ref != null) g += `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(o.ref)}" y2="${Y(o.ref)}" stroke="var(--muted)" stroke-dasharray="4 4"/>`;
  if (o.bars) { const bw = Math.max(2, (W - P.l - P.r) / n * .62); const s0 = series[0]; g += days.map((d, i) => s0.v[d] != null ? `<rect x="${X(i) - bw / 2}" y="${Y(Math.max(s0.v[d], y0))}" width="${bw}" height="${Math.max(0, Y(y0) - Y(Math.max(s0.v[d], y0)))}" rx="2" fill="${o.barColor ? o.barColor(s0.v[d], d) : s0.color}"/>` : "").join(""); }
  series.forEach((sr, si) => { if (o.bars && si === 0) return; let dd = "", on = false; days.forEach((d, i) => { const v = sr.v[d]; if (v == null) { on = false; return; } dd += (on ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1) + " "; on = true; });
    if (sr.line !== false) g += `<path d="${dd}" fill="none" stroke="${sr.color}" stroke-width="${sr.w || 2}" ${sr.dash ? `stroke-dasharray="${sr.dash}"` : ""} stroke-linejoin="round"/>`;
    if (sr.dots) g += days.map((d, i) => sr.v[d] != null ? `<circle cx="${X(i)}" cy="${Y(sr.v[d])}" r="${sr.line === false ? 3 : 2.4}" fill="${sr.color}"/>` : "").join(""); });
  const step = Math.max(1, Math.ceil(n / Math.max(2, Math.floor((W - P.l - P.r) / 75)))); g += days.map((d, i) => i % step === 0 || i === n - 1 ? `<text x="${X(i)}" y="${H - 5}" text-anchor="middle">${esc(fdate(d))}</text>` : "").join("");
  g += `<line class="guide" x1="0" x2="0" y1="${P.t}" y2="${H - P.b}" stroke="var(--muted)" stroke-dasharray="3 3" style="display:none"/><circle class="hl" r="5" fill="${series[0].color}" stroke="#fff" stroke-width="2" style="display:none"/>`;
  const data = days.map((d, i) => { const main = series.find(sr => sr.v[d] != null); return [+X(i).toFixed(1), main ? +Y(main.v[d]).toFixed(1) : Y(y0), fdate(d, { weekday: "short", day: "numeric", month: "short" }) + " · " + series.map(sr => sr.v[d] != null ? `${sr.name} ${fmt(sr.v[d], sr.dec ?? o.dec ?? 0)}${o.unit ? " " + o.unit : ""}` : "").filter(Boolean).join(" · ") + (o.band && o.band[d] ? ` · normal ${fmt(o.band[d][0])}–${fmt(o.band[d][1])}` : "")]; }).filter(p => series.some(sr => true));
  return `<div class="chart" data-pts="${esc(JSON.stringify(data))}" data-w="${W}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || "Gráfica")}">${g}</svg><div class="ctip" role="status" hidden></div></div>
  <div class="leg tiny muted">${series.map(sr => `<span><i style="background:${sr.color}"></i>${esc(sr.name)}</span>`).join("")}${o.band ? `<span><i style="background:var(--ok);opacity:.4"></i>${esc(o.bandName || "Rango normal")}</span>` : ""}${o.ref != null ? `<span><i style="background:var(--muted)"></i>${esc(o.refName || "Referencia")}</span>` : ""}</div>`;
}
const meanOf = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const sdOf = a => { if (a.length < 2) return null; const m = meanOf(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };
function rolling(days, v, n, minN = 3) { const out = {}; days.forEach((d, i) => { const w = days.slice(Math.max(0, i - n + 1), i + 1).map(x => v[x]).filter(x => x != null); if (w.length >= minN) out[d] = meanOf(w); }); return out; }
async function tabRecup(c, part) {
  const t = today(), d0 = addDays(t, -119), win = +(S.coach.recW || 42);
  const [wl, wo, ca] = await Promise.all([q(sb.from("wellness").select("*").eq("client_id", c.id).gte("fecha", d0).order("fecha")), q(sb.from("workouts").select("fecha,rpe_sesion,duracion_min,dia").eq("client_id", c.id).gte("fecha", d0).order("fecha")), q(sb.from("assignments").select("fecha,resultado").eq("client_id", c.id).eq("tipo", "cardio").eq("hecho", true).gte("fecha", d0))]);
  const all = []; for (let d = d0; d <= t; d = addDays(d, 1)) all.push(d);
  const days = all.slice(-win);
  const by = k => { const o = {}; wl.forEach(w => { if (num(w[k]) != null) o[w.fecha] = num(w[k]); }); return o; };
  const hrv = by("hrv"), fc = by("fc"), sh = by("sueno_h"), wi = {}; wl.forEach(w => { const v = wellIdx(w); if (v != null) wi[w.fecha] = v; });
  // HRV: línea base de 60 días con ln(HRV) ± 0,5 DE (necesita 14 días con dato)
  const hrv7 = rolling(all, hrv, 7), band = {};
  all.forEach((d, i) => { const prev = all.slice(Math.max(0, i - 60), i).map(x => hrv[x]).filter(x => x != null && x > 0).map(Math.log); if (prev.length >= 14) { const m = meanOf(prev), sd = sdOf(prev); band[d] = [Math.exp(m - 0.5 * sd), Math.exp(m + 0.5 * sd)]; } });
  const fc7 = rolling(all, fc, 7), fcBase = {}; all.forEach((d, i) => { const prev = all.slice(Math.max(0, i - 30), i).map(x => fc[x]).filter(x => x != null); if (prev.length >= 10) { const m = meanOf(prev), sd = sdOf(prev) || 1; fcBase[d] = [m - sd, m + sd]; } });
  const wi7 = rolling(all, wi, 7);
  // Carga interna (RPE de sesión × minutos, Foster)
  const load = {}; wo.forEach(w => { if (w.rpe_sesion != null && w.duracion_min) load[w.fecha] = (load[w.fecha] || 0) + w.rpe_sesion * w.duracion_min; });
  ca.forEach(x => { const r = x.resultado || {}; if (r.rpe != null && r.min) load[x.fecha] = (load[x.fecha] || 0) + r.rpe * r.min; }); // el cardio también suma carga
  const sumR = (end, n) => { let s = 0; for (let k = 0; k < n; k++) s += load[addDays(end, -k)] || 0; return s; };
  // El ratio solo tiene sentido con registros continuos: al menos 3 de las 4 semanas crónicas con carga y la semana actual registrada
  const ld0 = Object.keys(load).filter(k => load[k] > 0).sort()[0]; // primer día con carga registrada: hacen falta 4 semanas de historial para la media crónica
  const cubre = d => !!ld0 && ld0 <= addDays(d, -21) && [0, 1, 2, 3].filter(k => sumR(addDays(d, -7 * k), 7) > 0).length >= 3 && sumR(d, 7) > 0;
  const acwr = {}; all.forEach(d => { const ch = sumR(d, 28) / 4; if (ch > 0 && cubre(d)) acwr[d] = sumR(d, 7) / ch; });
  const acwrE = {}; if (Object.keys(load).length) { const e = ewmaSeries(all, load); Object.keys(e).forEach(d => { if (cubre(d)) acwrE[d] = e[d]; }); }
  const tendon = (await q(sb.from("readaptaciones").select("protocolo").eq("client_id", c.id).eq("estado", "activa")).catch(() => [])).some(r => r.protocolo === "tendon");
  const lastW = Array.from({ length: 7 }, (_, k) => load[addDays(t, -k)] || 0), mono = sdOf(lastW) ? meanOf(lastW) / sdOf(lastW) : null, strain = mono ? lastW.reduce((a, b) => a + b, 0) * mono : null;
  // Alertas
  const al = [], ok = [];
  const lastIn = o => { for (let k = 0; k < 4; k++) { const d = addDays(t, -k); if (o[d] != null) return { d, v: o[d] }; } return null; };
  const h7 = lastIn(hrv7); if (h7 && band[h7.d]) { if (h7.v < band[h7.d][0]) al.push(`HRV media 7 días ${fmt(h7.v)} ms por debajo de su rango normal (${fmt(band[h7.d][0])}–${fmt(band[h7.d][1])}): posible fatiga acumulada, estrés o enfermedad.`); else ok.push(`HRV dentro de su rango normal (${fmt(h7.v)} ms).`); } else if (Object.keys(hrv).length) ok.push("HRV: hacen falta 14 días con dato para calcular su rango normal.");
  const f7 = lastIn(fc7); if (f7 && fcBase[f7.d]) { if (f7.v > fcBase[f7.d][1]) al.push(`FC en reposo media ${fmt(f7.v)} lpm, más alta de lo habitual (${fmt(fcBase[f7.d][0])}–${fmt(fcBase[f7.d][1])}).`); else ok.push(`FC en reposo normal (${fmt(f7.v)} lpm).`); }
  const w7 = lastIn(wi7); const w28 = meanOf(all.slice(-28).map(d => wi[d]).filter(x => x != null)); if (w7 && w28) { if (w7.v < w28 - 0.4) al.push(`Bienestar de la última semana (${fmt(w7.v, 2)}) por debajo de su media de 4 semanas (${fmt(w28, 2)}).`); else ok.push(`Bienestar estable (${fmt(w7.v, 2)} de 5).`); }
  const s7 = meanOf(all.slice(-7).map(d => sh[d]).filter(x => x != null)); if (s7 != null) (s7 < 7 ? al : ok).push(`Sueño medio de la última semana: ${fmt(s7)} h${s7 < 7 ? " (por debajo de 7 h)" : ""}.`);
  const acE = lastIn(acwrE); if (acE && acE.v > 1.5) al.push(`ACWR ponderado (EWMA) ${fmt(acE.v, 2)}: subida brusca de carga (> 1,5).`);
  { const a7 = sumR(t, 7), p7 = sumR(addDays(t, -7), 7), lim = tendon ? 5 : 10; if (Object.keys(load).some(x => x <= addDays(t, -21)) && p7 > 0 && a7 > p7 * (1 + lim / 100) && a7 - p7 > 150) al.push(`La carga de esta semana sube un ${Math.round(100 * (a7 / p7 - 1))} % respecto a la anterior (recomendado ≤ ${lim} %${tendon ? ", tiene una tendinopatía en readaptación" : ""}).`); }
  const ac = lastIn(acwr); if (ac) { if (ac.v > 1.5) al.push(`Ratio de carga aguda:crónica ${fmt(ac.v, 2)}: subida brusca de carga (riesgo por encima de 1,5).`); else if (ac.v < 0.8) al.push(`Ratio de carga aguda:crónica ${fmt(ac.v, 2)}: está entrenando bastante menos de lo habitual.`); else ok.push(`Carga bien progresada (ratio agudo:crónico ${fmt(ac.v, 2)}).`); }
  if (mono != null && mono > 2) al.push(`Monotonía alta (${fmt(mono, 1)}): cargas muy parecidas todos los días; alterna días duros y suaves.`);
  const mol = wl.filter(w => w.molestia_zona && w.fecha >= addDays(t, -14)); if (mol.length) al.push(`Molestias en los últimos 14 días: ${mol.map(m => `${m.molestia_zona} ${m.molestia_0a10 ?? "?"}/10 (${fdate(m.fecha)})`).join(" · ")}.`);
  // Mapa de calor del cuestionario
  const IT = [...WK.map(([k, l]) => [k, l]), ["apetito", "Apetito (3 = óptimo)"]];
  const hd = days.slice((window.innerWidth || 1000) < 760 ? -14 : -28);
  const col = (k, v) => { if (v == null) return "transparent"; const sc = k === "apetito" ? 5 - Math.abs(v - 3) * 2 : v; return ["#e5484d", "#f08c4b", "#f2c94c", "#8fcf6b", "#2f9e6e"][Math.max(0, Math.min(4, Math.round(sc) - 1))]; };
  const heat = `<div class="heat" style="--n:${hd.length}"><span></span>${hd.map(d => `<span class="hdd">${dow(d) === 1 ? esc(fdate(d)) : ""}</span>`).join("")}${IT.map(([k, l]) => `<span class="hl2">${esc(l)}</span>${hd.map(d => { const w = wl.find(x => x.fecha === d); const v = w ? num(w[k]) : null; return `<span class="hc" style="background:${col(k, v)}" title="${esc(fdate(d, { weekday: "short", day: "numeric", month: "short" }) + " · " + l + ": " + (v ?? "—"))}">${v ?? ""}</span>`; }).join("")}`).join("")}</div>`;
  const W = [[28, "1 mes"], [42, "6 sem."], [84, "3 meses"], [120, "4 meses"]];
  const P = {
    win: `<div class="subtabs rwin">${W.map(([n, l]) => `<button data-act="rec-w" data-n="${n}" aria-current="${win === n}">${l}</button>`).join("")}</div>`,
    al: al.length || ok.length ? `<div class="ralr">${al.map(a => `<div class="alr bad">⚠ ${esc(a)}</div>`).join("")}</div>` : "",
    vfc: `<div class="card"><h2>VFC <small>ms</small></h2>${multiChart(days, [{ name: "Cada día", color: "#9cc3f5", v: hrv, line: false, dots: true }, { name: "Media 7 días", color: "#173f8a", v: hrv7, w: 2.6 }], { band, bandName: "Su rango normal", empty: "Sin datos de VFC" })}</div>`,
    pulso: `<div class="card"><h2>Pulso en reposo <small>lpm</small></h2>${multiChart(days, [{ name: "Cada día", color: "#f2a3a5", v: fc, line: false, dots: true }, { name: "Media 7 días", color: "#8c1d22", v: fc7, w: 2.6 }], { band: fcBase, bandName: "Su rango habitual", empty: "Sin datos de pulso en reposo" })}</div>`,
    sueno: `<div class="card"><h2>Horas de sueño</h2>${multiChart(days, [{ name: "Horas", color: "#7c5cff", v: sh, dec: 1 }], { bars: true, ref: 7, refName: "7 h recomendadas", yMin: 0, yMax: Math.max(10, ...Object.values(sh)), dec: 1, empty: "Sin datos de sueño" })}</div>`,
    mol: (() => { const ms = wl.filter(w => w.molestia_zona && days.includes(w.fecha)).reverse(); return `<div class="card"><h2>Molestias <small>${ms.length ? ms.length + " registro" + (ms.length > 1 ? "s" : "") : ""}</small></h2>${ms.length ? `<div class="rmol">${ms.map(m => `<div><span>${esc(cap(fdate(m.fecha, { weekday: "short", day: "numeric", month: "short" })))}</span><b>${esc(m.molestia_zona)}</b><em class="${num(m.molestia_0a10) >= 5 ? "bad-t" : num(m.molestia_0a10) >= 3 ? "warn-t" : ""}">${m.molestia_0a10 ?? "?"}/10</em></div>`).join("")}</div>` : `<div class="empty">No ha marcado molestias en este periodo.</div>`}</div>`; })(),
    bien: `<div class="rstack"><div class="card"><h2>Bienestar general <small>1–5</small></h2>${multiChart(days, [{ name: "Cada día", color: "#9ed6bb", v: wi, line: false, dots: true, dec: 2 }, { name: "Media 7 días", color: "#16603f", v: wi7, w: 2.6, dec: 2 }], { yMin: 1, yMax: 5, dec: 1, empty: "Sin cuestionarios" })}</div>
  <div class="card"><h2>Cuestionario diario <small>${hd.length} días · 5 = mejor</small></h2>${heat}</div></div>`,
    carga: `<div class="rstack"><div class="card"><h2>Carga interna <small>RPE × minutos</small></h2>${multiChart(days, [{ name: "Carga", color: "#f39c12", v: load }], { bars: true, yMin: 0, empty: "Hace falta que registre dureza y minutos al terminar los entrenos" })}<div class="kpis"><div class="kpi"><span>Carga 7 días</span><b>${fmt(sumR(t, 7), 0)}</b><em>UA</em></div><div class="kpi"><span>Media semanal</span><b>${fmt(sumR(t, 28) / 4, 0)}</b><em>UA</em></div></div></div>
  <div class="card"><h2>Ratio agudo:crónico</h2>${days.filter(d => acwrE[d] != null).length >= 7 ? multiChart(days, [{ name: "Ratio (EWMA)", color: "#e8491a", v: acwrE, dec: 2, w: 2.4 }], { yMin: 0, yMax: 2.2, dec: 1, band: Object.fromEntries(days.map(d => [d, [0.8, 1.3]])), bandName: "Zona buena 0,8–1,3", ref: 1.5, refName: "Por encima, subida brusca", empty: "Aparece cuando lleve 3–4 semanas seguidas registrando dureza y minutos en sus entrenos" }) : `<div class="empty">Aparece cuando lleve unas 4 semanas seguidas registrando la dureza y los minutos de sus entrenos. Ahora hay pocos días con esos datos y la gráfica saldría a trozos.</div>`}</div></div>` };
  { const T = (k, l, v, sub, st) => [k, l, v, sub, st];
    const mol14 = wl.filter(w => w.molestia_zona && w.fecha >= addDays(t, -14)).slice(-1)[0];
    const tl = [
      T("bien", "Bienestar", w7 ? `${fmt(w7.v, 1)}<small>/5</small>` : "—", !w7 ? "sin cuestionarios" : w28 && w7.v < w28 - 0.4 ? "por debajo de lo suyo" : "en su línea", !w7 ? "" : w28 && w7.v < w28 - 0.4 ? "warn" : "ok"),
      T("sueno", "Sueño", s7 != null ? `${fmt(s7, 1)} h` : "—", s7 == null ? "sin datos" : s7 < 7 ? `↓ ${fmt(7 - s7, 1)} h bajo 7 h` : "7 h o más", s7 == null ? "" : s7 < 7 ? "warn" : "ok"),
      T("vfc", "VFC", h7 ? `${fmt(h7.v)} ms` : "—", !h7 ? "sin datos" : !band[h7.d] ? "faltan días para su rango" : h7.v < band[h7.d][0] ? "por debajo de su rango" : "en su rango", !h7 || !band[h7.d] ? "" : h7.v < band[h7.d][0] ? "warn" : "ok"),
      T("pulso", "Pulso en reposo", f7 ? `${fmt(f7.v)} lpm` : "—", !f7 ? "sin datos" : !fcBase[f7.d] ? "faltan días para su rango" : f7.v > fcBase[f7.d][1] ? "más alto de lo normal" : "en su rango", !f7 || !fcBase[f7.d] ? "" : f7.v > fcBase[f7.d][1] ? "warn" : "ok"),
      T("carga", "Carga", ac ? fmt(ac.v, 1) : sumR(t, 7) ? fmt(sumR(t, 7), 0) : "—", ac ? (ac.v > 1.5 ? "ratio con subida brusca" : ac.v < 0.8 ? "ratio por debajo de lo habitual" : "ratio en zona buena") : sumR(t, 7) ? "UA en 7 días" : "sin dureza registrada", ac ? (ac.v > 1.5 || ac.v < 0.8 ? "warn" : "ok") : ""),
      T("mol", "Molestias", mol14 ? `${esc(mol14.molestia_zona)} ${mol14.molestia_0a10 ?? "?"}/10` : "Ninguna", mol14 ? esc(cap(relDay(mol14.fecha))) : "en 14 días", mol14 ? (num(mol14.molestia_0a10) >= 5 ? "bad" : "warn") : "ok")];
    P.tiles = v => `<div class="rtiles">${tl.map(([k, l, val, sub, st]) => `<button class="rtile ${st}" data-act="evo-sw" data-c="recup" data-t="${k}" aria-pressed="${v === k}"><span class="rl">${l}<i>${st === "ok" ? "✓" : st ? "!" : ""}</i></span><b>${val}</b><em>${sub}</em></button>`).join("")}</div>`; }
  return P;
}

/* ================= Nutrición ================= */
const go = h => { if (location.hash === "#" + h) route(); else location.hash = h; };
async function signedUrls(paths) { const out = {}; const ps = paths.filter(Boolean); if (ps.length) { const { data } = await sb.storage.from("fotos").createSignedUrls(ps, 600); (data || []).forEach(d => { if (d.signedUrl) out[d.path] = d.signedUrl; }); } return out; }
// Todo por 100 g en la base; las cantidades del plan van en gramos.
const r1 = v => Math.round(v * 10) / 10, r0 = v => Math.round(v);
const macroOf = (f, g) => ({ kcal: (+f.kcal || 0) * g / 100, prot: (+f.prot || 0) * g / 100, hc: (+f.hc || 0) * g / 100, grasa: (+f.grasa || 0) * g / 100 });
const sumM = arr => arr.reduce((a, m) => ({ kcal: a.kcal + (m.kcal || 0), prot: a.prot + (m.prot || 0), hc: a.hc + (m.hc || 0), grasa: a.grasa + (m.grasa || 0) }), { kcal: 0, prot: 0, hc: 0, grasa: 0 });
const mTxt = m => `${r0(m.kcal)} kcal · P ${r0(m.prot)} g · HC ${r0(m.hc)} g · G ${r0(m.grasa)} g`;
const mBar = (m, obj) => obj && obj.kcal ? `<div class="mbar">${[["kcal", "kcal", ""], ["prot", "Proteína", "g"], ["hc", "Hidratos", "g"], ["grasa", "Grasa", "g"]].map(([k, l, u]) => { const pc = obj[k] ? Math.min(140, 100 * m[k] / obj[k]) : 0; return `<div><span>${l}</span><b>${r0(m[k])}${u ? " " + u : ""} <small>/ ${r0(obj[k] || 0)}</small></b><i style="--p:${Math.min(100, pc)}%" class="${pc > 110 ? "over" : pc < 90 ? "under" : "okk"}"></i></div>`; }).join("")}</div>` : "";
const COMIDAS = ["Desayuno", "Media mañana", "Comida", "Merienda", "Cena", "Pre-entreno", "Post-entreno", "Antes de dormir"];
const N = { foods: {}, recipes: {} };
async function foodsById(ids) {
  const need = [...new Set(ids.filter(id => id && !N.foods[id]))];
  for (let i = 0; i < need.length; i += 100) { const rows = await q(sb.from("foods").select("*").in("id", need.slice(i, i + 100))); rows.forEach(f => N.foods[f.id] = f); }
}
async function recipesById(ids) {
  const need = [...new Set(ids.filter(id => id && !N.recipes[id]))];
  if (need.length) (await q(sb.from("recipes").select("*").in("id", need))).forEach(r => N.recipes[r.id] = r);
  await foodsById(Object.values(N.recipes).flatMap(r => (r.ingredientes || []).map(i => i.food_id)));
}
function recipeMacros(r) { return sumM((r.ingredientes || []).map(i => N.foods[i.food_id] ? macroOf(N.foods[i.food_id], +i.g || 0) : { kcal: 0, prot: 0, hc: 0, grasa: 0 })); }
function itemMacros(it) {
  if (it.receta_id && N.recipes[it.receta_id]) { const r = N.recipes[it.receta_id]; const tot = recipeMacros(r); const k = (+it.raciones || 1) / (+r.raciones || 1); return { kcal: tot.kcal * k, prot: tot.prot * k, hc: tot.hc * k, grasa: tot.grasa * k }; }
  if (it.food_id && N.foods[it.food_id]) return macroOf(N.foods[it.food_id], +it.g || 0);
  return { kcal: +it.kcal || 0, prot: +it.prot || 0, hc: +it.hc || 0, grasa: +it.grasa || 0 };
}
const optMacros = o => sumM((o.items || []).map(itemMacros));
async function preloadPlan(n) {
  const its = (n.comidas || []).flatMap(c => (c.opciones || []).flatMap(o => o.items || []));
  await foodsById(its.map(i => i.food_id)); await recipesById(its.map(i => i.receta_id));
}
async function signedRecetas(paths) { const out = {}; const ps = paths.filter(Boolean); if (ps.length) { const { data } = await sb.storage.from("recetas").createSignedUrls(ps, 3600); (data || []).forEach(d => { if (d.signedUrl) out[d.path] = d.signedUrl; }); } return out; }
const itemName = it => it.receta_id && N.recipes[it.receta_id] ? N.recipes[it.receta_id].nombre : it.food_id && N.foods[it.food_id] ? N.foods[it.food_id].nombre + (N.foods[it.food_id].marca ? ` (${N.foods[it.food_id].marca})` : "") : it.nombre || "";
const itemQty = it => it.receta_id ? `${fmt(+it.raciones || 1)} ración${(+it.raciones || 1) === 1 ? "" : "es"}` : `${fmt(+it.g || 0, 0)} g en crudo${it.food_id && N.foods[it.food_id] && N.foods[it.food_id].racion_g && it.g ? ` (≈ ${fmt((+it.g) / N.foods[it.food_id].racion_g, 1)} × ${esc(N.foods[it.food_id].racion_nombre || "ración")})` : ""}`;

/* ---------- Calculadora (método factorial) ---------- */
function calcKcal(c) {
  const w = +c.peso || 0, h = +c.altura || 0, a = +c.edad || 0, bf = num(c.grasa);
  const mifflin = w && h && a ? 10 * w + 6.25 * h - 5 * a + (c.sexo === "m" ? -161 : 5) : null;
  const katch = bf != null && w ? 370 + 21.6 * w * (1 - bf / 100) : null;
  const bmr = c.metodo === "katch" && katch ? katch : c.metodo === "media" && katch && mifflin ? (katch + mifflin) / 2 : mifflin || katch;
  if (!bmr) return null;
  const base = bmr * (c.trabajo === "fisico" ? 1.35 : c.trabajo === "pie" ? 1.27 : 1.2); // incluye termogénesis de los alimentos y actividad mínima (~3.000 pasos)
  const pasos = Math.max(0, (+c.pasos || 0) - 3000) * 0.00057 * w;            // NEAT por pasos por encima de la base
  const met = c.intensidad === "alta" ? 6 : c.intensidad === "baja" ? 3.5 : 5;  // fuerza: MET (Compendium)
  const ent = (met - 1) * w * ((+c.min || 0) / 60) * (+c.dias || 0) / 7;        // gasto neto medio por día
  const card = (((+c.cardio_met || 0) - 1) * w * ((+c.cardio_min || 0) / 60)) / 7; // cardio semanal
  const tdee = base + pasos + ent + Math.max(0, card);
  const ajuste = c.modo === "kg" ? (+c.kg_sem || 0) * 7700 / 7 : tdee * (+c.pct || 0) / 100;
  const kcal = tdee + ajuste;
  const lbm = bf != null ? w * (1 - bf / 100) : null;
  let prot, grasa, hc;
  if (c.reparto === "pct") { prot = kcal * (+c.p_pct || 0) / 100 / 4; hc = kcal * (+c.hc_pct || 0) / 100 / 4; grasa = kcal * (+c.g_pct || 0) / 100 / 9; }
  else { prot = (+c.p_gkg || 0) * (c.p_base === "lbm" && lbm ? lbm : w); grasa = (+c.g_gkg || 0) * w; hc = Math.max(0, (kcal - prot * 4 - grasa * 9) / 4); }
  return { mifflin, katch, bmr, base, pasos, ent, card: Math.max(0, card), tdee, ajuste, kcal, prot, hc, grasa, lbm };
}
const CALC_DEF = { sexo: "h", edad: "", altura: "", peso: "", grasa: "", metodo: "mifflin", trabajo: "sentado", pasos: 8000, dias: 4, min: 60, intensidad: "media", cardio_min: 0, cardio_met: 7, modo: "pct", pct: 0, kg_sem: -0.4, reparto: "gkg", p_gkg: 2, p_base: "peso", g_gkg: 0.9, p_pct: 30, hc_pct: 45, g_pct: 25 };
function calcForm(c) {
  const sel = (n, opts, l) => `<div class="f"><label>${l}</label><select name="${n}" data-calc>${opts.map(([v, t]) => `<option value="${v}" ${String(c[n]) === String(v) ? "selected" : ""}>${t}</option>`).join("")}</select></div>`;
  const inp = (n, l, ph = "") => `<div class="f"><label>${l}</label><input name="${n}" data-calc inputmode="decimal" value="${esc(c[n] ?? "")}" placeholder="${ph}"></div>`;
  return `<form id="f-calc" class="calc"><div class="card"><h2 class="hh">${ICON.info}Datos</h2><div class="grid4">${sel("sexo", [["h", "Hombre"], ["m", "Mujer"]], "Sexo")}${inp("edad", "Edad")}${inp("altura", "Altura (cm)")}${inp("peso", "Peso (kg)", "media semanal")}${inp("grasa", "% de grasa (opcional)")}${sel("metodo", [["mifflin", "Mifflin-St Jeor"], ["katch", "Katch-McArdle (con % grasa)"], ["media", "Media de ambas"]], "Fórmula del metabolismo basal")}${sel("trabajo", [["sentado", "Sentado la mayor parte"], ["pie", "De pie / se mueve"], ["fisico", "Trabajo físico"]], "Trabajo")}${inp("pasos", "Pasos al día (media)")}</div></div>
  <div class="card"><h2 class="hh">${ICON.entreno}Entrenamiento</h2><div class="grid4">${inp("dias", "Días de fuerza / semana")}${inp("min", "Minutos por sesión")}${sel("intensidad", [["baja", "Baja (técnica, descansos largos)"], ["media", "Media"], ["alta", "Alta (superseries, poco descanso)"]], "Intensidad")}${inp("cardio_min", "Cardio: min / semana")}${sel("cardio_met", [[4, "Suave (caminar rápido)"], [7, "Moderado (zona 2, bici)"], [10, "Intenso (carrera, HIIT)"]], "Cardio: intensidad")}</div></div>
  <div class="card"><h2 class="hh">${ICON.progreso}Objetivo y reparto</h2><div class="grid4">${sel("modo", [["pct", "% sobre mantenimiento"], ["kg", "Kg por semana"]], "Ajuste")}${c.modo === "kg" ? inp("kg_sem", "Kg / semana (− pierde, + gana)") : inp("pct", "% (−20 definición · +10 volumen)")}${sel("reparto", [["gkg", "Gramos por kg"], ["pct", "Porcentajes"]], "Reparto de macros")}
  ${c.reparto === "pct" ? `${inp("p_pct", "% proteína")}${inp("hc_pct", "% hidratos")}${inp("g_pct", "% grasa")}` : `${inp("p_gkg", "Proteína (g/kg)")}${sel("p_base", [["peso", "sobre peso total"], ["lbm", "sobre masa magra"]], "Proteína calculada")}${inp("g_gkg", "Grasa (g/kg)")}<div class="f"><label>Hidratos</label><input disabled value="El resto de las kcal"></div>`}</div></div></form>`;
}
function calcResult(c, plan) {
  const r = calcKcal(c); if (!r) return `<div class="card"><p class="small muted" style="margin:0">Rellena edad, altura y peso para calcular.</p></div>`;
  const pcts = r.kcal ? [r.prot * 4, r.hc * 4, r.grasa * 9].map(x => r0(100 * x / r.kcal)) : [0, 0, 0];
  const warn = [];
  if (r.prot / (+c.peso) < 1.4) warn.push("Proteína por debajo de 1,4 g/kg: poco para ganar o mantener músculo.");
  if (r.grasa / (+c.peso) < 0.5 || pcts[2] < 20) warn.push("Grasa muy baja (menos de 0,5 g/kg o del 20 %): puede afectar a las hormonas.");
  if (c.reparto === "pct" && Math.abs((+c.p_pct) + (+c.hc_pct) + (+c.g_pct) - 100) > 0.5) warn.push("Los porcentajes no suman 100 %.");
  if (r.kcal < r.bmr) warn.push("El objetivo está por debajo del metabolismo basal: déficit demasiado agresivo.");
  return `<div class="card res"><h2 class="hh">${ICON.evo}Resultado</h2>
  <div class="kpis"><div class="kpi"><span>Metabolismo basal</span><b>${r0(r.bmr)} kcal</b><em>Mifflin ${r.mifflin ? r0(r.mifflin) : "—"} · Katch ${r.katch ? r0(r.katch) : "—"}</em></div><div class="kpi"><span>Mantenimiento</span><b>${r0(r.tdee)} kcal</b><em>gasto total estimado</em></div><div class="kpi acc"><span>Objetivo</span><b>${r0(r.kcal)} kcal</b><em>${r.ajuste >= 0 ? "+" : ""}${r0(r.ajuste)} kcal/día</em></div><div class="kpi"><span>Cambio esperado</span><b>${fmt(r.ajuste * 7 / 7700, 2)} kg/sem</b><em>aproximado</em></div></div>
  <table class="htable"><tbody><tr><td>Basal + digestión + vida diaria (${c.trabajo === "fisico" ? "×1,35" : c.trabajo === "pie" ? "×1,27" : "×1,2"})</td><td class="n">${r0(r.base)} kcal</td></tr><tr><td>Pasos por encima de 3.000</td><td class="n">${r0(r.pasos)} kcal</td></tr><tr><td>Entrenamiento de fuerza (media diaria)</td><td class="n">${r0(r.ent)} kcal</td></tr><tr><td>Cardio (media diaria)</td><td class="n">${r0(r.card)} kcal</td></tr></tbody></table>
  <div class="macros"><div><span>Proteína</span><b>${r0(r.prot)} g</b><em>${fmt(r.prot / (+c.peso), 1)} g/kg · ${pcts[0]} %</em></div><div><span>Hidratos</span><b>${r0(r.hc)} g</b><em>${fmt(r.hc / (+c.peso), 1)} g/kg · ${pcts[1]} %</em></div><div><span>Grasa</span><b>${r0(r.grasa)} g</b><em>${fmt(r.grasa / (+c.peso), 1)} g/kg · ${pcts[2]} %</em></div></div>
  ${warn.length ? `<div class="banner">${warn.map(esc).join("<br>")}</div>` : ""}
  <p class="tiny muted">Estimación con método factorial: basal (Mifflin-St Jeor o Katch-McArdle) + actividad diaria + pasos + entrenamiento (MET). Ningún cálculo es exacto: ajústalo con la evolución real del peso medio semanal durante 2–3 semanas.</p>
  <div class="row"><button class="btn pri" data-act="n-calc-apply">Usar como objetivo del plan</button>${plan && plan.objetivo ? `<span class="tiny muted">Objetivo actual: ${esc(mTxt(plan.objetivo))}</span>` : ""}</div></div>`;
}

/* ---------- Entrenador: pestaña Nutrición ---------- */
async function tabNutri(c, pl) {
  const n = pl.nutricion || {}; const sub = S.coach.nsub || "plan"; N.plan = JSON.parse(JSON.stringify(n)); N.plan.comidas = N.plan.comidas || []; N.cid = c.id;
  let body = "";
  if (sub === "plan") { await preloadPlan(N.plan); body = planEditorHTML(); }
  else if (sub === "calc") {
    const f = c.ficha || {}; const lastW = (await q(sb.from("weights").select("kg").eq("client_id", c.id).order("fecha", { ascending: false }).limit(7))).map(x => +x.kg);
    N.calc = { ...CALC_DEF, peso: lastW.length ? r1(avg(lastW)) : (f.pesoInicial || ""), altura: num(String(f.altura || "").replace(/[^\d,.]/g, "").replace(",", ".")) ? (num(String(f.altura).replace(/[^\d,.]/g, "").replace(",", ".")) < 3 ? r0(num(String(f.altura).replace(/[^\d,.]/g, "").replace(",", ".")) * 100) : num(String(f.altura).replace(/[^\d,.]/g, "").replace(",", "."))) : "", edad: num(String(f.edad || "").match(/\d+/)) || "", ...(f.calc || n.calc || {}) };
    body = `<div class="calcwrap">${calcForm(N.calc)}<div id="calc-res">${calcResult(N.calc, n)}</div></div>`;
  } else if (sub === "habitos") body = habitosHTML(pl);
  else {
    const logs = await q(sb.from("meal_logs").select("*").eq("client_id", c.id).order("fecha", { ascending: false }).order("created_at", { ascending: false }).limit(60));
    const urls = await signedUrls(logs.map(l => l.foto_path).filter(Boolean));
    body = logs.length ? `<div class="card flat"><div class="tbl"><table class="htable"><thead><tr><th>Fecha</th><th>Comida</th><th>Qué tomó</th><th>Comentario</th><th>Foto</th></tr></thead><tbody>${logs.map(l => `<tr><td>${esc(fdate(l.fecha))}</td><td>${esc(l.comida)}</td><td>${l.cumplido ? `<span class="chip ok">${esc(l.opcion || "Según el plan")}</span>` : `<span class="chip warn">Otra cosa</span>`}</td><td class="tiny">${esc(l.comentario)}</td><td>${l.foto_path && urls[l.foto_path] ? `<a href="${esc(urls[l.foto_path])}" target="_blank" rel="noopener"><img class="thumb" src="${esc(urls[l.foto_path])}" alt="Foto de ${esc(l.comida)}"></a>` : ""}</td></tr>`).join("")}</tbody></table></div></div>` : `<div class="empty">El cliente aún no ha registrado comidas. El registro es opcional para él.</div>`;
  }
  const subs = [["plan", "Plan de comidas"], ["calc", "Calculadora"], ["habitos", "Hábitos y pautas"], ["registro", "Registro del cliente"]];
  return `<div class="seg" role="group" aria-label="Nutrición">${subs.map(([k, l]) => `<button data-act="n-sub" data-t="${k}" aria-pressed="${sub === k}">${l}</button>`).join("")}</div>${body}`;
}
function habitosHTML(pl) {
  const n = pl.nutricion || {};
  return `<form id="f-nutri" style="display:flex;flex-direction:column;gap:12px">
  <div class="card" style="display:flex;flex-direction:column;gap:10px"><h2>Hábitos diarios <small>el cliente los marca cada día en «Hoy» y lleva su racha</small></h2><textarea name="habitos" placeholder="Uno por línea, cortos y medibles:
10.000 pasos
2 L de agua
Dormir 7 h o más">${esc((pl.habitos || []).join("\n"))}</textarea></div>
  <div class="card" style="display:flex;flex-direction:column;gap:10px"><h2>Pautas generales</h2><div class="f"><label>Título</label><input name="titulo" value="${esc(n.titulo || "")}" placeholder="Pautas de alimentación"></div><div class="f"><label>Introducción</label><textarea name="notas">${esc(n.notas || "")}</textarea></div>
  <div id="secs" style="display:flex;flex-direction:column;gap:8px">${(n.secciones || []).map(secRow).join("")}</div><button type="button" class="btn sm" data-act="sec-add">+ Sección</button></div>
  <button class="btn pri block">Guardar hábitos y pautas</button></form>`;
}
async function saveNutri(f) {
  const secciones = [...f.querySelectorAll("[data-s]")].map(s => ({ titulo: s.querySelector('[name="s_t"]').value.trim(), items: lines(s.querySelector('[name="s_i"]').value) })).filter(s => s.titulo || s.items.length);
  const pl = (await q(sb.from("plans").select("nutricion").eq("client_id", S.coach.cid).limit(1)))[0] || {};
  const nutricion = { ...(pl.nutricion || {}), titulo: f.titulo.value.trim(), notas: f.notas.value.trim(), secciones };
  try { await q(sb.from("plans").upsert({ client_id: S.coach.cid, habitos: lines(f.habitos.value), nutricion }, { onConflict: "client_id" })); toast("Guardado"); } catch (e) { toast(errMsg(e)); }
}
function planEditorHTML() {
  const n = N.plan; const obj = n.objetivo;
  const day = sumM((n.comidas || []).map(cm => cm.opciones && cm.opciones[0] ? optMacros(cm.opciones[0]) : { kcal: 0, prot: 0, hc: 0, grasa: 0 }));
  return `<div class="card"><div class="row" style="flex-wrap:wrap"><label class="small" style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-n="activo" ${n.activo ? "checked" : ""}> Plan visible para el cliente</label><label class="small" style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-n="mostrar_objetivo" ${n.mostrar_objetivo !== false ? "checked" : ""}> Mostrarle sus kcal y macros</label><label class="small" style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-n="registro" ${n.registro !== false ? "checked" : ""}> Permitir que registre lo que come (opcional para él)</label><span class="grow"></span><button class="btn pri" data-act="n-save">Guardar plan</button></div>
  ${obj ? `<div class="objline"><b>Objetivo:</b> ${esc(mTxt(obj))} <button class="btn ghost sm" data-act="n-sub" data-t="calc">Cambiar en la calculadora</button></div>${mBar(day, obj)}<p class="tiny muted" style="margin:4px 0 0">Total del día sumando la opción 1 de cada comida. Todas las cantidades van en crudo.</p>` : `<div class="objline">Sin objetivo de kcal. <button class="btn sm" data-act="n-sub" data-t="calc">Calcular</button></div>`}</div>
  ${(n.comidas || []).map((cm, ci) => comidaHTML(cm, ci, obj)).join("")}
  <div class="row" style="flex-wrap:wrap"><select id="n-new-comida" aria-label="Comida a añadir">${COMIDAS.map(x => `<option>${x}</option>`).join("")}<option value="">Otra…</option></select><button class="btn" data-act="n-comida-add">+ Añadir comida</button></div>`;
}
function comidaHTML(cm, ci, obj) {
  const opts = cm.opciones || [];
  return `<div class="card comida"><div class="row"><input class="ctit" value="${esc(cm.nombre)}" data-n-cm="${ci}" aria-label="Nombre de la comida"><input class="chora" value="${esc(cm.hora || "")}" placeholder="Hora (opcional)" data-n-hora="${ci}" aria-label="Hora"><span class="grow"></span><button class="btn ghost sm" data-act="n-cm-up" data-ci="${ci}" aria-label="Subir">↑</button><button class="btn ghost sm" data-act="n-cm-del" data-ci="${ci}">Quitar comida</button></div>
  <div class="opts">${opts.map((o, oi) => { const m = optMacros(o); return `<div class="choice"><div class="row"><input class="otit" value="${esc(o.nombre || `Opción ${oi + 1}`)}" data-n-on="${ci}.${oi}" aria-label="Nombre de la opción"><span class="grow"></span><button class="btn ghost sm" data-act="n-opt-dup" data-k="${ci}.${oi}">Duplicar</button><button class="btn ghost sm" data-act="n-opt-del" data-k="${ci}.${oi}" aria-label="Quitar opción">✕</button></div>
    <div class="items">${(o.items || []).map((it, ii) => `<div class="itm"><span class="grow">${it.receta_id ? `<span class="tag tag-nota">Receta</span> ` : ""}${esc(itemName(it))}</span>${it.receta_id ? `<input class="g" inputmode="decimal" value="${esc(it.raciones || 1)}" data-n-r="${ci}.${oi}.${ii}" aria-label="Raciones"><span class="tiny">rac.</span>` : `<input class="g" inputmode="decimal" value="${esc(it.g || "")}" data-n-g="${ci}.${oi}.${ii}" aria-label="Gramos en crudo"><span class="tiny">g crudo</span>`}<span class="tiny muted mm">${r0(itemMacros(it).kcal)} kcal</span><button class="btn ghost sm" data-act="n-it-del" data-k="${ci}.${oi}.${ii}" aria-label="Quitar">✕</button></div>`).join("") || `<p class="tiny muted" style="margin:4px 0">Sin alimentos todavía.</p>`}</div>
    <div class="fsearch"><input placeholder="Añadir alimento o receta (pollo, avena, Hacendado…)" data-n-search="${ci}.${oi}" aria-label="Buscar alimento"><div class="fres" hidden></div></div>
    <div class="f"><input value="${esc(o.notas || "")}" data-n-notas="${ci}.${oi}" placeholder="Notas de la opción (preparación, alternativas…)" aria-label="Notas"></div>
    <div class="omac"><b>${r0(m.kcal)} kcal</b> · P ${r0(m.prot)} · HC ${r0(m.hc)} · G ${r0(m.grasa)}</div></div>`; }).join("")}
  <button class="btn sm addopt" data-act="n-opt-add" data-ci="${ci}">+ Opción</button></div></div>`;
}
const nGet = k => { const [ci, oi, ii] = k.split(".").map(Number); const cm = N.plan.comidas[ci]; const o = cm && oi != null && !isNaN(oi) ? cm.opciones[oi] : null; return { cm, o, it: o && ii != null && !isNaN(ii) ? o.items[ii] : null, ci, oi, ii }; };
function rerenderPlan() { const y = window.scrollY; const main = $(".cmain"); const seg = main.querySelector(".seg[aria-label='Nutrición']"); while (seg.nextSibling) seg.nextSibling.remove(); seg.insertAdjacentHTML("afterend", planEditorHTML()); window.scrollTo(0, y); }
async function nSearch(input) {
  const qy = input.value.trim(); const box = input.parentElement.querySelector(".fres"); if (qy.length < 2) { box.hidden = true; return; }
  const words = qy.split(/\s+/).filter(Boolean).slice(0, 4);
  let fq = sb.from("foods").select("id,nombre,marca,fuente,kcal,prot,hc,grasa,racion_g,racion_nombre").limit(25);
  words.forEach(w => { fq = fq.or(`nombre.ilike.%${w.replace(/[%,()]/g, "")}%,marca.ilike.%${w.replace(/[%,()]/g, "")}%`); });
  const [fs, rs] = await Promise.all([q(fq), q(sb.from("recipes").select("id,nombre").ilike("nombre", `%${qy.replace(/[%,()]/g, "")}%`).limit(5))]);
  if (input.value.trim() !== qy) return;
  fs.forEach(f => N.foods[f.id] = { ...(N.foods[f.id] || {}), ...f });
  fs.sort((a, b) => (a.fuente === "generico" ? 0 : 1) - (b.fuente === "generico" ? 0 : 1));
  box.innerHTML = [...rs.map(r => `<button type="button" data-act="n-pick" data-rec="${esc(r.id)}" data-k="${esc(input.dataset.nSearch || "rec")}"><span class="tag tag-nota">Receta</span> ${esc(r.nombre)}</button>`), ...fs.map(f => `<button type="button" data-act="n-pick" data-food="${esc(f.id)}" data-k="${esc(input.dataset.nSearch || "rec")}"><span class="grow">${esc(f.nombre)}${f.marca ? ` <span class="muted">· ${esc(f.marca)}</span>` : ""}</span><span class="tiny muted">${r0(f.kcal)} kcal · P ${r1(f.prot)} · HC ${r1(f.hc)} · G ${r1(f.grasa)} /100 g</span></button>`)].join("") || `<p class="tiny muted" style="padding:8px">Sin resultados. Puedes añadirlo en Librería → Alimentos.</p>`;
  box.hidden = false;
}
async function nSavePlan() {
  try { await q(sb.from("plans").upsert({ client_id: N.cid, nutricion: N.plan }, { onConflict: "client_id" })); toast("Plan de nutrición guardado"); } catch (e) { toast(errMsg(e)); }
}

/* ---------- Librería: alimentos y recetas ---------- */
async function libFoodsHTML() {
  const qy = (S.lib.q || "").trim(); const fu = S.lib.fuente || "";
  let fq = sb.from("foods").select("*").order("nombre").limit(200);
  if (fu) fq = fq.eq("fuente", fu);
  qy.split(/\s+/).filter(Boolean).slice(0, 4).forEach(w => { const x = w.replace(/[%,()]/g, ""); fq = fq.or(`nombre.ilike.%${x}%,marca.ilike.%${x}%,categoria.ilike.%${x}%`); });
  const [fs, cnt] = await Promise.all([q(fq), sb.from("foods").select("id", { count: "exact", head: true })]);
  return `<div class="pghead"><h1 class="ptitle">Alimentos <span class="cnt">${cnt.count ?? fs.length}</span></h1></div><div class="row" style="flex-wrap:wrap"><label class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="ex-q" type="search" placeholder="Buscar alimento o marca…" value="${esc(qy)}" aria-label="Buscar"></label><select id="food-fuente" aria-label="Origen"><option value="">Todos</option><option value="mercadona" ${fu === "mercadona" ? "selected" : ""}>Mercadona (Open Food Facts)</option><option value="generico" ${fu === "generico" ? "selected" : ""}>Genéricos</option><option value="propio" ${fu === "propio" ? "selected" : ""}>Añadidos por ti</option></select><span class="grow"></span><button class="btn dark" data-act="food-edit" data-id=""><span class="plus" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M6 2v8M2 6h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>Añadir alimento</button></div>
  <div class="card flat"><div class="tbl"><table class="htable"><thead><tr><th>Alimento</th><th>Origen</th><th class="n">kcal</th><th class="n">Prot.</th><th class="n">HC</th><th class="n">Grasa</th><th>Ración</th></tr></thead><tbody>${fs.map(f => `<tr data-act="food-edit" data-id="${esc(f.id)}"><td><span class="feedn">${f.foto_url ? `<img class="thumb sm" src="${esc(f.foto_url)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ""}<span><span class="lnk">${esc(f.nombre)}</span>${f.marca ? `<div class="tiny muted">${esc(f.marca)}</div>` : ""}</span></span></td><td><span class="tag tag-${f.fuente === "mercadona" ? "workout" : f.fuente === "generico" ? "tarea" : "nota"}">${f.fuente === "mercadona" ? "Mercadona" : f.fuente === "generico" ? "Genérico" : "Propio"}</span></td><td class="n">${r0(f.kcal)}</td><td class="n">${r1(f.prot)}</td><td class="n">${r1(f.hc)}</td><td class="n">${r1(f.grasa)}</td><td class="tiny">${f.racion_g ? `${fmt(f.racion_g, 0)} g${f.racion_nombre ? " · " + esc(f.racion_nombre) : ""}` : ""}</td></tr>`).join("") || `<tr><td colspan="7" class="tempty">Sin resultados.</td></tr>`}</tbody></table></div></div><p class="tiny muted" style="margin-top:8px">Valores por 100 g en crudo. Los de Mercadona vienen de Open Food Facts: revisa los que uses a menudo.</p>`;
}
async function openFood(id) {
  const f = id ? (await q(sb.from("foods").select("*").eq("id", id).limit(1)))[0] : { fuente: "propio" };
  sheet(`<h2>${id ? "Editar alimento" : "Nuevo alimento"}</h2><form id="f-food" data-id="${esc(id || "")}" style="display:flex;flex-direction:column;gap:10px"><div class="grid2"><div class="f"><label>Nombre</label><input name="nombre" required value="${esc(f.nombre || "")}"></div><div class="f"><label>Marca</label><input name="marca" value="${esc(f.marca || "")}" placeholder="Hacendado"></div></div>
  <div class="small" style="font-weight:700">Por 100 g</div><div class="grid4"><div class="f"><label>kcal</label><input name="kcal" inputmode="decimal" required value="${esc(f.kcal ?? "")}"></div><div class="f"><label>Proteína (g)</label><input name="prot" inputmode="decimal" value="${esc(f.prot ?? "")}"></div><div class="f"><label>Hidratos (g)</label><input name="hc" inputmode="decimal" value="${esc(f.hc ?? "")}"></div><div class="f"><label>Grasa (g)</label><input name="grasa" inputmode="decimal" value="${esc(f.grasa ?? "")}"></div><div class="f"><label>Fibra (g)</label><input name="fibra" inputmode="decimal" value="${esc(f.fibra ?? "")}"></div><div class="f"><label>Ración (g)</label><input name="racion_g" inputmode="decimal" value="${esc(f.racion_g ?? "")}"></div><div class="f"><label>Nombre de la ración</label><input name="racion_nombre" value="${esc(f.racion_nombre || "")}" placeholder="1 yogur"></div><div class="f"><label>Categoría</label><input name="categoria" value="${esc(f.categoria || "")}"></div></div>
  <p class="tiny muted" style="margin:0" id="food-chk"></p>
  <div class="row"><button class="btn pri">Guardar</button>${id ? `<button type="button" class="btn sm" data-act="food-dup" data-id="${esc(id)}">Duplicar como propio</button><span class="grow"></span><button type="button" class="btn ghost sm bad" data-act="food-del" data-id="${esc(id)}">Borrar</button>` : ""}</div></form>`);
  foodCheck();
}
function foodCheck() { const f = $("#f-food"); if (!f) return; const k = num(f.kcal.value), calc = 4 * (num(f.prot.value) || 0) + 4 * (num(f.hc.value) || 0) + 9 * (num(f.grasa.value) || 0); const el = $("#food-chk"); el.textContent = k ? `Comprobación: las macros suman ${r0(calc)} kcal frente a ${r0(k)} declaradas${Math.abs(calc - k) > Math.max(25, k * 0.15) ? " — revisa los valores" : " ✓"}` : ""; }
async function saveFood(f) {
  const row = { nombre: f.nombre.value.trim(), marca: f.marca.value.trim(), kcal: num(f.kcal.value) || 0, prot: num(f.prot.value) || 0, hc: num(f.hc.value) || 0, grasa: num(f.grasa.value) || 0, fibra: num(f.fibra.value), racion_g: num(f.racion_g.value), racion_nombre: f.racion_nombre.value.trim(), categoria: f.categoria.value.trim() };
  try { if (f.dataset.id) await q(sb.from("foods").update(row).eq("id", f.dataset.id)); else await q(sb.from("foods").insert({ ...row, fuente: "propio" })); delete N.foods[f.dataset.id]; sheet(""); toast("Alimento guardado"); viewLib(); } catch (e) { toast(errMsg(e)); }
}
async function libRecipesHTML() {
  const rs = await q(sb.from("recipes").select("*").order("nombre")); await recipesById(rs.map(r => r.id)); rs.forEach(r => N.recipes[r.id] = r);
  const urls = await signedRecetas(rs.map(r => r.foto_path));
  return `<div class="pghead"><h1 class="ptitle">Recetas <span class="cnt">${rs.length}</span></h1><span class="grow"></span><button class="btn dark" data-act="rec-new"><span class="plus" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M6 2v8M2 6h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>Añadir receta</button></div>
  <div class="grid-cards">${rs.map(r => { const m = recipeMacros(r), k = 1 / (+r.raciones || 1); return `<button class="card tcard rcard" data-act="go" data-h="lib-r-${esc(r.id)}">${r.foto_path && urls[r.foto_path] ? `<img src="${esc(urls[r.foto_path])}" alt="" loading="lazy">` : `<span class="noimg">${ICON.nutri}</span>`}<b>${esc(r.nombre)}</b><span class="tiny muted">${r0(m.kcal * k)} kcal · P ${r0(m.prot * k)} · HC ${r0(m.hc * k)} · G ${r0(m.grasa * k)} por ración</span></button>`; }).join("") || `<div class="empty" style="grid-column:1/-1">Aún no hay recetas. Crea la primera con «Añadir receta».</div>`}</div>`;
}
async function viewLibRecipe(id) {
  loading("Receta");
  const r = (await q(sb.from("recipes").select("*").eq("id", id).limit(1)))[0]; if (!r) { go("lib"); return; }
  N.recipes[r.id] = r; N.rec = JSON.parse(JSON.stringify(r)); await foodsById((r.ingredientes || []).map(i => i.food_id));
  renderRecipe();
}
async function renderRecipe() {
  const r = N.rec; const urls = await signedRecetas([r.foto_path]); const m = sumM((r.ingredientes || []).map(i => N.foods[i.food_id] ? macroOf(N.foods[i.food_id], +i.g || 0) : { kcal: 0, prot: 0, hc: 0, grasa: 0 })); const k = 1 / (+r.raciones || 1);
  shell(r.nombre, `<form id="f-rec" style="display:flex;flex-direction:column;gap:12px"><div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="grid3"><div class="f"><label>Nombre</label><input name="nombre" value="${esc(r.nombre)}" required></div><div class="f"><label>Raciones que salen</label><input name="raciones" inputmode="decimal" value="${esc(r.raciones)}"></div><div class="f"><label>Foto</label><input name="foto" type="file" accept="image/*"></div></div>
  ${r.foto_path && urls[r.foto_path] ? `<img class="recimg" src="${esc(urls[r.foto_path])}" alt="Foto de ${esc(r.nombre)}">` : ""}
  <div class="small" style="font-weight:700">Ingredientes (receta completa, pesados en crudo)</div><div class="items">${(r.ingredientes || []).map((i, ii) => `<div class="itm"><span class="grow">${esc(N.foods[i.food_id] ? N.foods[i.food_id].nombre + (N.foods[i.food_id].marca ? " (" + N.foods[i.food_id].marca + ")" : "") : i.nombre || "?")}</span><input class="g" inputmode="decimal" value="${esc(i.g)}" data-rec-g="${ii}" aria-label="Gramos en crudo"><span class="tiny">g crudo</span><button type="button" class="btn ghost sm" data-act="rec-ing-del" data-i="${ii}" aria-label="Quitar">✕</button></div>`).join("") || `<p class="tiny muted">Añade ingredientes con el buscador.</p>`}</div>
  <div class="fsearch"><input placeholder="Añadir ingrediente…" data-rec-search="1" aria-label="Buscar ingrediente"><div class="fres" hidden></div></div>
  <div class="omac"><b>Por ración:</b> ${esc(mTxt({ kcal: m.kcal * k, prot: m.prot * k, hc: m.hc * k, grasa: m.grasa * k }))} · <span class="muted">Total: ${r0(m.kcal)} kcal</span></div>
  <div class="f"><label>Preparación (un paso por línea)</label><textarea name="pasos" style="min-height:120px">${esc(r.pasos || "")}</textarea></div><div class="f"><label>Notas</label><input name="notas" value="${esc(r.notas || "")}"></div></div>
  <div class="savebar row"><button class="btn pri">Guardar receta</button><span class="grow"></span><button type="button" class="btn ghost sm bad" data-act="rec-del" data-id="${esc(r.id)}">Borrar receta</button></div></form>`, { crumb: [["lib", "Librería"], ["lib", "Recetas"], [null, r.nombre]] });
}
function syncRec() { const f = $("#f-rec"); if (!f) return; N.rec.nombre = f.nombre.value.trim() || N.rec.nombre; N.rec.raciones = num(f.raciones.value) || 1; N.rec.pasos = f.pasos.value; N.rec.notas = f.notas.value; f.querySelectorAll("[data-rec-g]").forEach(i => { N.rec.ingredientes[+i.dataset.recG].g = num(i.value) || 0; }); }
async function saveRec(f) {
  syncRec(); const r = N.rec; const b = f.querySelector("button.pri"); b.disabled = true;
  try {
    const file = f.foto.files[0]; if (file) { const blob = await shrink(file); const path = `${r.id}/${uid()}.jpg`; const { error } = await sb.storage.from("recetas").upload(path, blob, { contentType: "image/jpeg" }); if (error) throw error; if (r.foto_path) await sb.storage.from("recetas").remove([r.foto_path]); r.foto_path = path; }
    await q(sb.from("recipes").update({ nombre: r.nombre, raciones: r.raciones, ingredientes: r.ingredientes, pasos: r.pasos, notas: r.notas, foto_path: r.foto_path }).eq("id", r.id));
    N.recipes[r.id] = JSON.parse(JSON.stringify(r)); toast("Receta guardada"); renderRecipe();
  } catch (e) { toast(errMsg(e)); b.disabled = false; }
}

/* ---------- Cliente: Nutrición ---------- */
async function viewNutri() {
  loading("Nutrición"); const plan = await getPlan(); const n = plan.nutricion || {};
  const hab = (plan.habitos || []).length ? `<div class="card"><h2>Tus hábitos</h2><ul class="small" style="margin:0;padding-left:18px">${plan.habitos.map(hb => `<li>${esc(hb)}</li>`).join("")}</ul></div>` : "";
  const pautas = `${n.titulo || n.notas ? `<div class="card">${n.titulo ? `<h2>${esc(n.titulo)}</h2>` : ""}${n.notas ? `<p class="small" style="margin:0;white-space:pre-wrap">${esc(n.notas)}</p>` : ""}</div>` : ""}${(n.secciones || []).map(sec => `<div class="card"><h2>${esc(sec.titulo || "")}</h2><ul class="small" style="margin:0;padding-left:18px">${(sec.items || []).map(i => `<li>${esc(i)}</li>`).join("")}</ul></div>`).join("")}`;
  if (!n.activo || !(n.comidas || []).length) { shell("Nutrición", `${!n.activo ? `<div class="card empty-st"><span class="ricon">${ICON.nutri}</span><div><h2>Tu plan llegará pronto</h2><p class="small muted" style="margin:0">Aparecerá aquí cuando Adrián lo active.</p></div></div>` : ""}${n.activo ? pautas : ""}${hab}`); return; }
  await preloadPlan(n); N.cplan = n;
  const t = today(); const logs = n.registro !== false ? await q(sb.from("meal_logs").select("comida,opcion,cumplido").eq("fecha", t)) : [];
  const recs = [...new Set(n.comidas.flatMap(c => (c.opciones || []).flatMap(o => (o.items || []).map(i => i.receta_id).filter(Boolean))))];
  const urls = await signedRecetas(recs.map(id => N.recipes[id] && N.recipes[id].foto_path));
  shell("Nutrición", `${n.objetivo && n.mostrar_objetivo !== false ? `<div class="card"><h2>Tu objetivo diario</h2><div class="macros"><div><span>Energía</span><b>${r0(n.objetivo.kcal)} kcal</b></div><div><span>Proteína</span><b>${r0(n.objetivo.prot)} g</b></div><div><span>Hidratos</span><b>${r0(n.objetivo.hc)} g</b></div><div><span>Grasa</span><b>${r0(n.objetivo.grasa)} g</b></div></div><p class="tiny muted" style="margin:6px 0 0">Elige en cada comida la opción que más te apetezca: todas están pensadas para encajar en tu día.</p></div>` : ""}
  <div class="banner crudo"><b>Pesa siempre en crudo:</b> todas las cantidades son del alimento antes de cocinarlo (arroz, pasta, carne, legumbre seca…).</div>
  ${n.comidas.map((cm, ci) => { const reg = logs.find(l => l.comida === cm.nombre); const sel = S.sub["nopt" + ci] || 0; const o = cm.opciones[sel] || cm.opciones[0]; if (!o) return ""; const m = optMacros(o);
    return `<div class="card"><h2>${esc(cm.nombre)}${cm.hora ? ` <small>${esc(cm.hora)}</small>` : ""}${reg ? ` <span class="done">Registrado ✓</span>` : ""}</h2>
    ${cm.opciones.length > 1 ? `<div class="seg optseg" role="group" aria-label="Opciones de ${esc(cm.nombre)}">${cm.opciones.map((op, oi) => `<button data-act="n-copt" data-ci="${ci}" data-oi="${oi}" aria-pressed="${oi === sel}">${esc(op.nombre || "Opción " + (oi + 1))}</button>`).join("")}</div>` : ""}
    <ul class="flist">${(o.items || []).map(it => `<li>${it.receta_id && N.recipes[it.receta_id] ? `<button class="linkbtn" data-act="n-rec" data-id="${esc(it.receta_id)}">${N.recipes[it.receta_id].foto_path && urls[N.recipes[it.receta_id].foto_path] ? `<img class="thumb" src="${esc(urls[N.recipes[it.receta_id].foto_path])}" alt="">` : ""}${esc(itemName(it))}</button>` : `<span>${esc(itemName(it))}</span>`}<b>${itemQty(it)}</b></li>`).join("")}</ul>
    ${o.notas ? `<p class="tiny muted" style="margin:6px 0 0">${esc(o.notas)}</p>` : ""}
    <div class="row" style="margin-top:8px"><span class="tiny muted grow">${r0(m.kcal)} kcal · P ${r0(m.prot)} g · HC ${r0(m.hc)} g · G ${r0(m.grasa)} g</span>${n.registro !== false && !reg ? `<button class="btn ghost sm" data-act="n-log" data-ci="${ci}">Apuntar (opcional)</button>` : ""}</div></div>`; }).join("")}
  ${pautas}${hab}`);
}
function openRecipeView(id) {
  const r = N.recipes[id]; if (!r) return; const m = recipeMacros(r), k = 1 / (+r.raciones || 1);
  signedRecetas([r.foto_path]).then(urls => sheet(`${r.foto_path && urls[r.foto_path] ? `<img class="recimg" src="${esc(urls[r.foto_path])}" alt="Foto de ${esc(r.nombre)}">` : ""}<h2>${esc(r.nombre)}</h2><p class="tiny muted" style="margin:0">Salen ${fmt(r.raciones)} ración${(+r.raciones) === 1 ? "" : "es"} · por ración: ${esc(mTxt({ kcal: m.kcal * k, prot: m.prot * k, hc: m.hc * k, grasa: m.grasa * k }))}</p>
  <h3 style="font-size:15px">Ingredientes <small class="muted">(pesados en crudo)</small></h3><ul class="flist">${(r.ingredientes || []).map(i => `<li><span>${esc(N.foods[i.food_id] ? N.foods[i.food_id].nombre : i.nombre || "")}</span><b>${fmt(i.g, 0)} g</b></li>`).join("")}</ul>
  ${r.pasos ? `<h3 style="font-size:15px">Preparación</h3><ol class="small">${lines(r.pasos).map(p => `<li>${esc(p)}</li>`).join("")}</ol>` : ""}${r.notas ? `<p class="small muted">${esc(r.notas)}</p>` : ""}<button class="btn" data-act="close">Cerrar</button>`));
}
function openMealLog(ci) {
  const cm = N.cplan.comidas[ci];
  sheet(`<h2>${esc(cm.nombre)}</h2><p class="small muted" style="margin:0">Es opcional: apúntalo solo si te ayuda.</p><form id="f-mlog" data-ci="${ci}" style="display:flex;flex-direction:column;gap:10px"><div class="f"><label>¿Qué has tomado?</label><select name="opcion">${cm.opciones.map(o => `<option>${esc(o.nombre)}</option>`).join("")}<option value="__otra">Otra cosa</option></select></div><div class="f"><label>Comentario (opcional)</label><input name="comentario" maxlength="1000"></div><div class="f"><label>Foto (opcional)</label><input name="foto" type="file" accept="image/*"></div><button class="btn pri block">Guardar</button><button type="button" class="btn ghost" data-act="close">Cancelar</button></form>`);
}
async function saveMealLog(f) {
  const cm = N.cplan.comidas[+f.dataset.ci]; const b = f.querySelector("button.pri"); b.disabled = true;
  try {
    let foto_path = ""; const file = f.foto.files[0];
    if (file) { const blob = await shrink(file); foto_path = `${S.me.cid}/comida-${today()}-${uid()}.jpg`; const { error } = await sb.storage.from("fotos").upload(foto_path, blob, { contentType: "image/jpeg" }); if (error) throw error; }
    const otra = f.opcion.value === "__otra";
    await q(sb.from("meal_logs").insert({ client_id: S.me.cid, fecha: today(), comida: cm.nombre, opcion: otra ? "" : f.opcion.value, cumplido: !otra, comentario: f.comentario.value.trim(), foto_path }));
    sheet(""); toast("Apuntado"); viewNutri();
  } catch (e) { toast(errMsg(e)); b.disabled = false; }
}

/* ---------- Eventos de nutrición ---------- */
let nT;
document.addEventListener("input", ev => {
  const t = ev.target;
  if (t.dataset.calc !== undefined && t.closest("#f-calc")) { N.calc[t.name] = t.value; const box = $("#calc-res"); if (box) box.innerHTML = calcResult(N.calc, N.plan || {}); }
  if (t.dataset.nSearch || t.dataset.recSearch) { clearTimeout(nT); nT = setTimeout(() => nSearch(t), 250); }
  if (t.dataset.nG) { const { it } = nGet(t.dataset.nG); it.g = num(t.value) || 0; const mm = t.parentElement.querySelector(".mm"); if (mm) mm.textContent = r0(itemMacros(it).kcal) + " kcal"; }
  if (t.dataset.nR) { const { it } = nGet(t.dataset.nR); it.raciones = num(t.value) || 1; }
  if (t.dataset.nCm) N.plan.comidas[+t.dataset.nCm].nombre = t.value;
  if (t.dataset.nHora) N.plan.comidas[+t.dataset.nHora].hora = t.value;
  if (t.dataset.nOn) { const { o } = nGet(t.dataset.nOn); o.nombre = t.value; }
  if (t.dataset.nNotas) { const { o } = nGet(t.dataset.nNotas); o.notas = t.value; }
  if (t.closest && t.closest("#f-food")) foodCheck();
});
document.addEventListener("change", ev => {
  if (ev.target && ev.target.name === "p_d" && ev.target.closest("#f-info")) { pendToggle(ev.target); return; }
  const t = ev.target;
  if (t.dataset.calc !== undefined && t.tagName === "SELECT") { N.calc[t.name] = t.value; if (["modo", "reparto"].includes(t.name)) { const w = $(".calcwrap"); if (w) w.innerHTML = `${calcForm(N.calc)}<div id="calc-res">${calcResult(N.calc, N.plan || {})}</div>`; } }
  if (t.dataset.n) N.plan[t.dataset.n] = t.checked;
  if (t.dataset.nG || t.dataset.nR) rerenderPlan();
  if (t.id === "food-fuente") { S.lib.fuente = t.value; viewLib(); }
});
document.addEventListener("click", async ev => {
  const a = ev.target.closest("[data-act]"); if (!a || !a.dataset.act.startsWith("n-") && !/^(food-|rec-)/.test(a.dataset.act)) return;
  const act = a.dataset.act;
  try {
    switch (act) {
      case "n-sub": S.coach.nsub = a.dataset.t; refreshClient(); break;
      case "n-save": await nSavePlan(); break;
      case "n-calc-apply": { const r = calcKcal(N.calc); if (!r) break; const pl = (await q(sb.from("plans").select("nutricion").eq("client_id", S.coach.cid).limit(1)))[0] || {}; const { calc: _c, ...nut0 } = pl.nutricion || {}; const nut = { ...nut0, objetivo: { kcal: r0(r.kcal), prot: r0(r.prot), hc: r0(r.hc), grasa: r0(r.grasa) } }; await q(sb.from("plans").upsert({ client_id: S.coach.cid, nutricion: nut }, { onConflict: "client_id" })); const cc = (await q(sb.from("clients").select("ficha").eq("id", S.coach.cid).limit(1)))[0] || {}; await q(sb.from("clients").update({ ficha: { ...(cc.ficha || {}), calc: N.calc } }).eq("id", S.coach.cid)); toast("Objetivo guardado en el plan"); S.coach.nsub = "plan"; refreshClient(); break; }
      case "n-comida-add": { const sel = $("#n-new-comida"); const nombre = sel.value || "Comida"; N.plan.comidas.push({ nombre, hora: "", opciones: [{ nombre: "Opción 1", items: [], notas: "" }] }); rerenderPlan(); break; }
      case "n-cm-del": if (confirmar(a)) { N.plan.comidas.splice(+a.dataset.ci, 1); rerenderPlan(); } break;
      case "n-cm-up": { const i = +a.dataset.ci; if (i > 0) { const c = N.plan.comidas; [c[i - 1], c[i]] = [c[i], c[i - 1]]; rerenderPlan(); } break; }
      case "n-opt-add": { const cm = N.plan.comidas[+a.dataset.ci]; cm.opciones.push({ nombre: `Opción ${cm.opciones.length + 1}`, items: [], notas: "" }); rerenderPlan(); break; }
      case "n-opt-dup": { const { cm, o } = nGet(a.dataset.k); const c = JSON.parse(JSON.stringify(o)); c.nombre = `Opción ${cm.opciones.length + 1}`; cm.opciones.push(c); rerenderPlan(); break; }
      case "n-opt-del": { const { cm, oi } = nGet(a.dataset.k); cm.opciones.splice(oi, 1); rerenderPlan(); break; }
      case "n-it-del": { const { o, ii } = nGet(a.dataset.k); o.items.splice(ii, 1); rerenderPlan(); break; }
      case "n-pick": {
        const k = a.dataset.k;
        if (k === "rec") { // receta en edición
          if (!a.dataset.food) { toast("Dentro de una receta solo puedes añadir alimentos"); break; }
          syncRec(); if (a.dataset.food) { const f = N.foods[a.dataset.food]; N.rec.ingredientes.push({ food_id: f.id, nombre: f.nombre, g: f.racion_g || 100 }); } renderRecipe(); break; }
        const { o } = nGet(k);
        if (a.dataset.rec) { await recipesById([a.dataset.rec]); o.items.push({ receta_id: a.dataset.rec, raciones: 1 }); }
        else { const f = N.foods[a.dataset.food]; o.items.push({ food_id: f.id, nombre: f.nombre, g: f.racion_g || 100 }); }
        rerenderPlan(); break; }
      case "n-copt": S.sub["nopt" + a.dataset.ci] = +a.dataset.oi; viewNutri(); break;
      case "n-rec": openRecipeView(a.dataset.id); break;
      case "n-log": openMealLog(+a.dataset.ci); break;
      case "food-edit": openFood(a.dataset.id); break;
      case "food-del": if (confirmar(a)) { await q(sb.from("foods").delete().eq("id", a.dataset.id)); sheet(""); toast("Alimento borrado"); viewLib(); } break;
      case "food-dup": { const f = (await q(sb.from("foods").select("*").eq("id", a.dataset.id)))[0]; const { id, off_code, created_at, ...rest } = f; await q(sb.from("foods").insert({ ...rest, fuente: "propio", nombre: f.nombre + " (copia)" })); sheet(""); toast("Duplicado"); viewLib(); break; }
      case "rec-new": { const r = await q(sb.from("recipes").insert({ nombre: "Nueva receta" }).select("id")); go("lib-r-" + r[0].id); break; }
      case "rec-ing-del": syncRec(); N.rec.ingredientes.splice(+a.dataset.i, 1); renderRecipe(); break;
      case "rec-del": if (confirmar(a)) { if (N.rec.foto_path) await sb.storage.from("recetas").remove([N.rec.foto_path]); await q(sb.from("recipes").delete().eq("id", a.dataset.id)); toast("Receta borrada"); S.lib.tab = "recetas"; go("lib"); } break;
    }
  } catch (e) { toast(errMsg(e)); }
});
document.addEventListener("submit", ev => {
  const f = ev.target; const m = { "f-food": saveFood, "f-rec": saveRec, "f-mlog": saveMealLog, "f-calc": () => { } };
  if (m[f.id]) { ev.preventDefault(); ev.stopImmediatePropagation(); m[f.id](f); }
}, true);
document.addEventListener("click", ev => { if (!ev.target.closest(".fsearch")) document.querySelectorAll(".fres").forEach(b => b.hidden = true); });


/* ================= Eventos ================= */
function codigoNuevo() { const b = new Uint8Array(4); crypto.getRandomValues(b); return [...b].map(x => x.toString(16).padStart(2, "0")).join("").toUpperCase(); }
// Confirmación en dos toques (sin diálogos del navegador)
function confirmar(a) { if (a.dataset.ok) return true; a.dataset.ok = "1"; const t = a.textContent; a.textContent = "¿Seguro? Toca otra vez"; setTimeout(() => { delete a.dataset.ok; a.textContent = t; }, 3000); return false; }
const refreshClient = () => { S.coach.keep = true; return viewCoachClient(S.coach.cid); };
function move(row, dir) { const sib = dir < 0 ? row.previousElementSibling : row.nextElementSibling; if (!sib) return; if (dir < 0) row.parentElement.insertBefore(row, sib); else row.parentElement.insertBefore(sib, row); }

document.addEventListener("click", async ev => {
  if (DR.justDragged && Date.now() - DR.justDragged < 450) { ev.preventDefault(); ev.stopPropagation(); return; }
  let a = ev.target.closest("[data-act]"); if (!a) return;
  // en el móvil, tocar una tarea dentro del calendario abre el día en grande (las tareas ahí son muy pequeñas)
  if (a.matches(".cal .pday .pch") && window.matchMedia("(max-width:700px)").matches) a = a.closest(".pday");
  const act = a.dataset.act; const id = a.dataset.id; const dd = a.closest("details.more"); if (dd) dd.removeAttribute("open");
  if (act === "close-bg") { if (ev.target === a) closeSheet(); return; }
  try {
    switch (act) {
      case "go": if (a.closest("#modal-root")) sheet(""); if (location.hash === "#" + a.dataset.h) route(); else location.hash = a.dataset.h; break;
      case "reload": location.reload(); break;
      case "lead": openLead(id); break;
      case "lead-alta": await leadAlta(id); break;
      case "lead-del": if (confirm("¿Borrar esta solicitud y sus datos?")) { await q(sb.from("leads").delete().eq("id", id)); sheet(""); toast("Borrada"); route(); } break;
      case "day-open": if (a.closest(".cxbody")) { const d = a.dataset.d; S.coach.wk = monday(d); S.coach.wd = d; await cxGo("prog", "semana"); window.scrollTo(0, 0); break; } await openDay(a.dataset.d); break;
      case "go-tab": S.coach.tabFix = true; S.coach.tab = a.dataset.t; S.coach.cid = null; if (location.hash === "#c-" + a.dataset.cid) route(); else location.hash = "c-" + a.dataset.cid; break;
      case "lv-ver": { const n = a.dataset.n; const box = a.closest(".ex.wx"); let kg = null; if (box) { const ks = [...box.querySelectorAll('[data-f="kg"]')].map(i => num(i.value || i.placeholder)).filter(v => v != null && v > 0); if (ks.length) kg = Math.max(...ks); } if (!kg && a.dataset.kg) kg = num(a.dataset.kg); lvVer(n, kg); break; }
      case "w-clock": wClock(a.dataset.id); break;
      case "w-cero": wCancelar(a.dataset.id, true); break;
      case "w-cancel": { const b = a; if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Toca otra vez para cancelar"; setTimeout(() => { if (b.isConnected) { b.dataset.sure = ""; b.textContent = "Cancelar entreno"; } }, 4000); break; } wCancelar(a.dataset.id, false); break; }
      case "go-mz": { location.hash = `mz-${encodeURIComponent(a.dataset.cid)}-${a.dataset.i}`; break; }
      case "go-ctx": { const d = a.dataset; S.coach.tabFix = true; S.coach.tab = d.t; S.coach.csub = { ...(S.coach.csub || {}) }; if (d.s) S.coach.csub[d.t] = d.s; if (d.ev) { S.coach.evoFocus = d.ev; S.coach.evoOpen = d.ev; } if (d.sw) S.coach.sw = { ...(S.coach.sw || {}), recup: d.sw }; if (d.d) { S.coach.goWk = monday(d.d); S.coach.goWd = d.d; S.coach.scrollSel = ".cxws"; } S.coach.cid = null; if (location.hash === "#c-" + d.cid) route(); else location.hash = "c-" + d.cid; break; }
      case "at-more": { const w = a.closest(".aiw"); const op = !w.classList.contains("open"); document.querySelectorAll(".aiw.open").forEach(x => { x.classList.remove("open"); x.querySelector(".ai").style.transform = ""; }); if (op) { w.classList.add("open"); w.querySelector(".ai").style.transform = "translateX(-168px)"; } break; }
      case "at-hide": case "at-later": atOcultar(a.closest(".aiw"), act === "at-later"); break;
      case "go-vid": S.coach.tabFix = true; S.coach.tab = "prog"; S.coach.csub = { ...(S.coach.csub || {}), prog: "semana" }; S.coach.goWk = monday(a.dataset.d); S.coach.goWd = a.dataset.d; S.coach.scrollSel = ".cxex[open]"; S.coach.cid = null; location.hash = "c-" + a.dataset.cid; break;
      case "vid-ok": { const id = a.dataset.id, ta = $("#vc-" + id); a.disabled = true; try { const r0 = (await q(sb.from("tec_videos").select("visto_en").eq("id", id).limit(1)))[0] || {}; await q(sb.from("tec_videos").update({ estado: "visto", visto_en: r0.visto_en || new Date().toISOString(), comentario: ta ? ta.value.trim() : "" }).eq("id", id)); toast(ta && ta.value.trim() ? "Guardado. Le llega tu corrección" : "Marcado como visto"); S.coach.keep = true; await cxGo(); } catch (e) { toast(errMsg(e)); a.disabled = false; } break; }
      case "go-cierre": S.coach.tabFix = true; S.coach.tab = "cierres"; S.coach.cid = null; location.hash = "c-" + a.dataset.cid; break;
      case "go-inicial": S.coach.tabFix = true; S.coach.tab = "inicial"; S.coach.cid = null; location.hash = "c-" + a.dataset.cid; break;
      case "copy": { const t = $("#" + a.dataset.src); try { await navigator.clipboard.writeText(t.value); toast("Copiado"); } catch { t.select(); document.execCommand("copy"); toast("Copiado"); } break; }
      case "copy-txt": try { await navigator.clipboard.writeText(a.dataset.t); toast("Copiado"); } catch { toast(a.dataset.t); } break;
      case "com-step": { const f = $("#f-com"); if (f) { const d = comRead(f); comSaveDraft(d); } window.scrollTo(0, 0); viewComienzo(+a.dataset.s); break; }
      case "cq-scale": { const w = a.closest(".cq"); w.querySelector("input[type=hidden]").value = a.dataset.v; w.querySelectorAll("[data-act=cq-scale]").forEach(b => b.setAttribute("aria-pressed", String(b === a))); w.classList.remove("err"); break; }
      case "com-rev": await q(sb.from("onboarding").update({ revisado: true }).eq("client_id", a.dataset.cid)); toast("Marcado como revisado"); S.coach.keep = true; viewCoachClient(a.dataset.cid); break;
      case "com-ficha": await comFicha(a.dataset.cid); break;
      case "logout": await sb.auth.signOut(); clearLocal(); S.me = null; S.plan = null; S.sub = {}; history.replaceState(null, "", location.pathname); renderLogin(); break;
      case "login-tab": renderLogin(a.dataset.t); break;
      case "ver-pw": { const i = a.parentElement.querySelector("input"); i.type = i.type === "password" ? "text" : "password"; const v = i.type === "text"; a.innerHTML = v ? EYE_OFF : EYE; a.setAttribute("aria-label", v ? "Ocultar contraseña" : "Mostrar contraseña"); a.title = a.getAttribute("aria-label"); a.classList.toggle("on", v); i.focus(); break; }
      case "cambiar-pw": openCambiarPw(); break;
      case "mfa": openMfa(); break;
      case "mfa-off": if (!confirm("¿Seguro que quieres desactivar la verificación en dos pasos?")) break; try { const { error } = await sb.auth.mfa.unenroll({ factorId: a.dataset.id }); if (error) throw error; sheet(""); toast("Desactivada"); viewMas(); } catch (e) { toast(errMsg(e)); } break;
      case "close": closeSheet(); break;
      case "go-back": goBack(); break;
      case "pay-new": payForm(a.dataset.cid || ""); break;
      case "pay-cfg": payCfg(a.dataset.cid); break;
      case "pay-del": if (confirmar(a)) { await q(sb.from("payments").delete().eq("id", id)); toast("Pago borrado"); viewCobros(); } break;
      case "hab": habToggle(a); break;
      case "push-on": if (await pushActivar()) route(); break;
      case "push-off": await pushDesactivar(); route(); break;
      case "push-no": try { localStorage.setItem("arc-push-no", "1"); } catch { } a.closest(".pushc").remove(); break;
      case "push-test": pushTest(a.dataset.cid, a); break;
      case "rest-add": RT.end += (+a.dataset.s) * 1000; RT.dur = Math.max(RT.dur, Math.round((RT.end - Date.now()) / 1000)); RT.done = false; restTick(); break;
      case "rest-stop": restStop(); break;
      case "w-start": wStart(a.dataset.id); break;
      case "ex-video": openVideo(a.dataset.u, a.dataset.n); break;
      case "sh-sinfoto": shareFlow(null); break;
      case "cam-open": camOpen(); break;
      case "cam-close": camClose(); break;
      case "cam-flip": CAM.facing = CAM.facing === "user" ? "environment" : "user"; camStart(); break;
      case "cam-shot": camShot(); break;
      case "wo-edit": openWoEdit(a.dataset.id); break;
      case "wes-add": { const g = a.closest(".weg"); const l = g.querySelector(".wegs"); const last = l.lastElementChild; l.insertAdjacentHTML("beforeend", woSet()); const r = l.lastElementChild; if (last) ["e_kg", "e_r", "e_rir"].forEach(n => { r.querySelector(`[name="${n}"]`).value = last.querySelector(`[name="${n}"]`).value; }); woRenum(); r.querySelector("input").focus(); break; }
      case "wes-del": a.closest(".wes").remove(); woRenum(); break;
      case "weg-add": { const l = $("#weg-list"); l.insertAdjacentHTML("beforeend", woGroup("", [[{}, ""]], true)); woRenum(); const g = l.lastElementChild; g.querySelector('[name="g_n"]').focus(); g.scrollIntoView({ block: "center", behavior: "smooth" }); break; }
      case "weg-del": if (confirm("¿Quitar este ejercicio y sus series?")) { a.closest(".weg").remove(); woRenum(); } break;
      case "wo-del": if (!confirm("¿Borrar este entreno del cliente? No se puede deshacer.")) break; try { await q(sb.from("workouts").delete().eq("id", a.dataset.id)); sheet(""); toast("Entreno borrado"); S.coach.keep = true; viewCoachClient(S.coach.cid); } catch (e) { toast(errMsg(e)); } break;
      case "sh-compartir": try { navigator.clipboard && navigator.clipboard.writeText(IG).catch(() => { }); } catch { } try { await navigator.share({ files: [S.shareFile] }); } catch (e) { if (e && e.name !== "AbortError") toast("No se pudo abrir el menú de compartir. Guárdala y súbela desde Instagram."); } break;
      case "w-fin": openFin(); break;
      case "w-seguir": wSeguir(); break;
      case "set-ok": setOk(a); break;
      case "rest-go": { const ex = a.closest("[data-rest]"); restStart(+ex.dataset.rest || 90, ex.dataset.exn || "Descanso"); break; }
      case "bk-now": backupNow(a); break;
      case "bk-restore": openRestore(); break;
      case "post-new": openPostForm(); break;
      case "op-open": openOpinion(id); break;
      case "skip": openSkip(id); break;
      case "rep-share": repShare(id); break;
      case "rv-tab": { const s0 = a.closest(".rv-c"); s0.querySelectorAll("[data-act=rv-tab]").forEach(b => b.setAttribute("aria-selected", String(b === a))); s0.querySelectorAll(".rv-fz").forEach(d => d.hidden = d.dataset.i !== a.dataset.i); break; }
      case "op-send": { a.disabled = true; try { await q(sb.rpc("crear_cierre", { p_cid: S.coach.cid, p_bloque: a.dataset.b, p_fin: a.dataset.f })); toast("Enviado. Le llega un aviso en unos minutos"); S.coach.keep = true; route(); } catch (e) { toast(errMsg(e)); a.disabled = false; } break; }
      case "op-close": if (!confirm("¿Cerrarlo? Ya no podrá responder.")) break; try { await q(sb.from("encuestas").update({ cerrada: true }).eq("id", id)); toast("Cerrado"); S.coach.keep = true; route(); } catch (e) { toast(errMsg(e)); } break;
      case "op-copy": opCopy(id); break;
      case "op-story": openOpStory(id); break;
      case "st-prev": opStoryPreview(); break;
      case "post-edit": a.closest("details") && a.closest("details").removeAttribute("open"); openPostForm(id); break;
      case "post-pin": { const p = (await q(sb.from("posts").select("fijado").eq("id", id).limit(1)))[0]; await q(sb.from("posts").update({ fijado: !p.fijado }).eq("id", id)); toast(p.fijado ? "Quitado de fijados" : "Fijado arriba"); route(); break; }
      case "post-hide": { const p = (await q(sb.from("posts").select("publicado").eq("id", id).limit(1)))[0]; await q(sb.from("posts").update({ publicado: !p.publicado }).eq("id", id)); toast(p.publicado ? "Oculto para los clientes" : "Visible otra vez"); route(); break; }
      case "post-del": if (confirmar(a)) { await q(sb.from("posts").delete().eq("id", id)); toast("Publicación borrada"); route(); } break;
      case "post-react": postReact(a); break;
      // cliente
      case "wellness": { const r = await q(sb.from("wellness").select("*").eq("fecha", today()).limit(1)).catch(() => []); openWellness(r[0]); break; }
      case "qscale": { const h = $("#q" + a.dataset.q); if (h) h.value = a.dataset.v; a.parentElement.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === a))); break; }
      case "scale": { S.sub.well[a.dataset.k] = +a.dataset.v; a.parentElement.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === a))); break; }
      case "peso": openPeso(); break;
      case "item-edit": openItem(a.dataset.id, true); break;
      case "w-repetir": S.sub.repetir = true; viewWorkout(a.dataset.id); break;
      case "w-foto": try { const w = (await q(sb.from("workouts").select("*").eq("id", a.dataset.id).limit(1)))[0]; if (!w) break; const prev = await q(sb.from("workouts").select("sets,fecha").eq("client_id", w.client_id).lt("fecha", w.fecha).order("fecha", { ascending: false }).limit(300)).catch(() => []); const st = sesStats(w); S.share = { titulo: w.dia || "Entreno", dur: w.duracion_min, series: st.series, ej: st.ej, pr: prCount(w.sets, prev), vol: st.vol, fecha: w.fecha, otra: true }; openShareDone(); } catch (e) { toast(errMsg(e)); } break;
      case "extra-open": openExtra(); break;
      case "salud-edit": openSalud(); break;
      case "salud-add": { $("#srows").insertAdjacentHTML("beforeend", saludRow()); const r = $("#srows").lastElementChild; r && r.querySelector("input").focus(); break; }
      case "salud-al": a.setAttribute("aria-pressed", String(a.getAttribute("aria-pressed") !== "true")); break;
      case "av-pick": { const i = document.querySelector('[data-act-change="av-file"]'); if (i) i.click(); break; }
      case "av-del": if (confirm("¿Quitar tu foto de perfil?")) avQuitar(); break;
      case "medidas": openMedidas(); break;
      case "med-all": a.closest("fieldset").querySelectorAll("input[name=med]").forEach(i => { i.checked = a.dataset.v === "1"; }); break;
      case "fotos": openFotos(); break;
      case "prog": S.sub.prog = a.dataset.t; viewProgreso(true); break;
      case "cal-m": S.sub.calM = a.dataset.m; S.sub.calD = null; viewCal2(); break;
      case "cal-d": { const d = a.dataset.d; if (S.sub.calData && d.slice(0, 7) === (S.sub.calM || today().slice(0, 7))) { S.sub.calD = d; document.querySelectorAll('.c2d[aria-pressed="true"]').forEach(b => b.setAttribute("aria-pressed", "false")); a.setAttribute("aria-pressed", "true"); calDia(d); } else { S.sub.calD = d; S.sub.calM = d.slice(0, 7); await viewCal2(); calDia(d); } break; }
      case "item": openItem(id); break;
      case "item-undo": await q(sb.rpc("completar_asignacion", { p_id: id, p_hecho: false, p_respuesta: ($("#it-r") || {}).value || "" })); sheet(""); route(); break;
      // entrenador: navegación
      case "new-client": openNewClient(); break;
      case "go-plan": S.coach.tabFix = true; S.coach.tab = "plan"; S.coach.cid = null; location.hash = "c-" + a.dataset.cid; break;
      case "ctab": { if (a.getAttribute("aria-current") === "true" && !a.dataset.s) break; await cxGo(a.dataset.t, a.dataset.s); window.scrollTo(0, 0); break; }
      case "csub": { if (a.getAttribute("aria-selected") === "true") break; S.coach.csub = S.coach.csub || {}; S.coach.csub[a.dataset.c] = a.dataset.t; await cxGo(); break; }
      case "hday": { S.coach.hday = a.dataset.d; a.parentElement.querySelectorAll(".cxw").forEach(b => b.classList.toggle("sel", b === a)); const dd = $("#cx-dd"); if (dd && S.coach.hdet) dd.innerHTML = S.coach.hdet[a.dataset.d] || ""; break; }
      case "go-sem": { const d = a.dataset.d; S.coach.wk = monday(d); S.coach.wd = d; await cxGo("prog", "semana"); window.scrollTo(0, 0); break; }
      case "wday": { S.coach.wd = a.dataset.d; S.coach.keep = true; await cxGo(); break; }
      case "cex": S.sub.cex = a.dataset.n; S.coach.keep = true; S.coach.sw = S.coach.sw || {}; S.coach.inPlace = true; viewCoachClient(S.coach.cid); break;
      case "wk-go": { S.coach.wk = a.dataset.w; S.coach.wd = null; await cxGo("prog", "semana"); break; }
      case "wk": { S.coach.wk = a.dataset.w; S.coach.wd = null; S.coach.keep = true; await cxGo(); break; }
      case "ses-mover": sesMover(a.dataset.id, false); break;
      case "ses-dup": sesMover(a.dataset.id, true); break;
      case "ajustar": { const m = a.dataset.msg || ""; try { await navigator.clipboard.writeText(m); toast("Mensaje copiado. Pégalo en el chat de Claude de este cliente"); } catch { toast("No se pudo copiar"); } window.open("https://claude.ai", "_blank", "noopener"); break; }
      case "evo": S.coach.evo = a.dataset.t; refreshClient(); break;
      case "evo-sw": S.coach.sw = S.coach.sw || {}; S.coach.sw[a.dataset.c] = a.dataset.t; S.coach.keep = true; S.coach.inPlace = true; viewCoachClient(S.coach.cid); break;
      case "t-row-add": { const f = $("#f-test"), t = f && TC[f.clave.value]; if (t && t.filas) { $("#t-rows").insertAdjacentHTML("beforeend", tRowHTML(t)); const r = $("#t-rows").lastElementChild; r && r.querySelector("input").focus(); } break; }
      case "t-row-del": { const r = a.closest(".trow"); if (r) { r.remove(); tPreview(); } break; }
      case "evo-tests": { S.coach.evo = "tests"; await cxGo("progreso", "evo"); break; }
      case "pm": S.coach.calM = a.dataset.m; refreshClient(); break;
      // planificación
      case "asig-new": openAsig(null, a.dataset.d); break;
      case "asig-edit": openAsig(id); break;
      case "asig-edit2": openAsig(a.dataset.id, null, null, true); break;
      case "asig-tipo": { S.sub.asigTipo = a.dataset.t; a.parentElement.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === a))); const f = $("#f-asig"); $("#asig-body").innerHTML = asigBody({ tipo: a.dataset.t, fecha: f.fecha.value, titulo: f.titulo.value, contenido: {}, visible: true }, S.sub.tpls || []); break; }
      case "tpl-load": { const t = (S.sub.tpls || []).find(x => x.id === $("#tpl-sel").value); if (!t) break; const f = a.closest("form"); f.querySelector(".wed").outerHTML = wEditor(t.contenido || {}, S.sub.asigTipo); if (!f.titulo.value) f.titulo.value = t.nombre.replace(/^[^·]+ · /, ""); break; }
      case "w-add": a.closest(".wed").querySelector(".wrows").insertAdjacentHTML("beforeend", wRow()); a.closest(".wed").querySelector(".wrows").lastElementChild.querySelector('[name="r_n"]').focus(); break;
      case "w-up": move(a.closest("[data-row]"), -1); break;
      case "w-down": move(a.closest("[data-row]"), 1); break;
      case "w-del": a.closest("[data-row]").remove(); break;
      case "p-toggle": { const row = a.closest("[data-row]"); const pn = row.querySelector("[data-pres]");
        if (pn) { pn.hidden = !pn.hidden; break; }
        const sx = row.querySelector('[name="r_sxr"]').value; const n = seriesOf(sx) || 3; const reps = (sx.match(/[x×]\s*([\d–\-]+)/i) || [])[1] || ""; const rir = row.querySelector('[name="r_rir"]').value.trim(); const des = row.querySelector('[name="r_des"]').value.trim();
        row.insertAdjacentHTML("beforeend", presPanel({ cols: ["kg", "rir"], series: Array.from({ length: n }, () => ({ tipo: "normal", reps, rir, desc: des })) })); presSync(row); break; }
      case "p-add": { const pn = a.closest("[data-pres]"); presRerender(pn, c => ({ ...c, series: [...c.series, { ...(c.series[c.series.length - 1] || { tipo: "normal" }) }] })); break; }
      case "p-dup": { const pn = a.closest("[data-pres]"); const i = [...pn.querySelectorAll("[data-prow]")].indexOf(a.closest("[data-prow]")); presRerender(pn, c => { const ss = [...c.series]; ss.splice(i + 1, 0, { ...ss[i] }); return { ...c, series: ss }; }); break; }
      case "p-del": { const pn = a.closest("[data-pres]"); const i = [...pn.querySelectorAll("[data-prow]")].indexOf(a.closest("[data-prow]")); presRerender(pn, c => ({ ...c, series: c.series.filter((_, k) => k !== i) })); break; }
      case "p-tpl": { const pn = a.closest("[data-pres]"); presRerender(pn, c => P_TPL[a.dataset.t](c)); break; }
      case "p-clear": { const row = a.closest("[data-row]"); a.closest("[data-pres]").remove(); presSync(row); const sx = row.querySelector('[name="r_sxr"]'); sx.readOnly = false; break; }
      case "asig-dup": { const f = a.closest("form"); const x = (await q(sb.from("assignments").select("*").eq("id", id).limit(1)))[0]; await q(sb.from("assignments").insert({ client_id: x.client_id, fecha: f.dup_fecha.value, orden: x.orden, tipo: x.tipo, titulo: x.titulo, contenido: x.contenido, visible: x.visible, programa: x.programa })); sheet(""); toast("Duplicado"); refreshClient(); break; }
      case "asig-del": if (confirmar(a)) { await q(sb.from("assignments").delete().eq("id", id)); sheet(""); toast("Borrado"); refreshClient(); } break;
      case "ev-edit": openEvent(id); break;
      case "ev-del": if (confirmar(a)) { await q(sb.from("events").delete().eq("id", id)); sheet(""); refreshClient(); } break;
      case "prog-asignar": openAsignarPrograma(id); break;
      case "copiar-semana": openCopiarSemana(); break;
      case "prog-desde-cal": openProgDesdeCal(); break;
      case "borrar-semana": openBorrarSemana(); break;
      case "meso-edit": openMeso(); break;
      case "meso-ver": S.mzW = null; location.hash = "mz-" + encodeURIComponent(S.coach.cid) + "-" + a.dataset.i; break;
      case "mz-ed": mzEdit(a.dataset.k); break;
      case "mz-w": S.mzW = +a.dataset.w; viewMeso(location.hash.slice(1)); break;
      case "mz-row-add": { const box = document.getElementById("mz-rows"); if (box) box.insertAdjacentHTML("beforeend", a.dataset.t === "tests" ? mzTestRow() : mzObjRow()); break; }
      case "mz-row-del": { const r = a.closest("[data-mzr]"); if (r) r.remove(); break; }
      case "meso-next": mesoNext(); break;
      case "meso-retrasar": mesoRetrasar(); break;
      case "vol-tab": S.coach.volTab = a.dataset.t; S.coach.keep = true; S.coach.inPlace = true; viewCoachClient(S.coach.cid); break;
      case "vol-m": S.coach.volM = a.dataset.m; S.coach.keep = true; S.coach.inPlace = true; viewCoachClient(S.coach.cid); break;
      case "vol-n": S.coach.volN = +a.dataset.n; S.coach.keep = true; S.coach.inPlace = true; viewCoachClient(S.coach.cid); break;
      case "vol-w": S.coach.volW = a.dataset.w; S.coach.keep = true; S.coach.inPlace = true; viewCoachClient(S.coach.cid); break;
      case "mb-add": $("#mbs").insertAdjacentHTML("beforeend", mesoBlock({ semanas: [{ tipo: "carga" }] })); break;
      case "mb-del": if (confirmar(a)) a.closest("[data-b]").remove(); break;
      case "mw-add": { const ws = a.closest("[data-b]").querySelector(".mws"); const last = ws.lastElementChild; const fin = last && last.querySelector('[name="s_f"]').value; const n = ws.children.length + 1; ws.insertAdjacentHTML("beforeend", mesoWeek({ nombre: "S" + n, inicio: fin ? addDays(fin, 1) : "", fin: fin ? addDays(fin, 7) : "", tipo: "carga" })); break; }
      case "mw-del": a.closest("[data-w]").remove(); break;
      // información y nutrición
      case "pend-add": $("#pends").insertAdjacentHTML("beforeend", pendRow()); break;
      case "marca-add": $("#marcas").insertAdjacentHTML("beforeend", marcaRow({ fecha: today() })); break;
      case "row-del": a.closest("[data-p],[data-m],[data-s]").remove(); break;
      case "sec-add": $("#secs").insertAdjacentHTML("beforeend", secRow()); break;
      case "sec-del": a.closest("[data-s]").remove(); break;
      case "test-del": if (confirmar(a)) { await q(sb.from("tests").delete().eq("id", id)); refreshClient(); } break;
      case "publicar": { if (a.closest("#modal-root")) sheet(""); const up = { publicado: a.dataset.v === "1", publicado_en: a.dataset.v === "1" ? new Date().toISOString() : null };
        if (up.publicado) { try { const r0 = (await q(sb.from("reports").select("client_id,fecha,visual").eq("id", id).limit(1)))[0]; if (r0) up.visual = await repVisual(r0.client_id, r0.fecha, (r0.visual || {}).ocultar || []); } catch (e) { console.warn("visual", e); } }
        await q(sb.from("reports").update(up).eq("id", id)); } toast(a.dataset.v === "1" ? "Publicado: ya lo ve el cliente" : "Ocultado"); refreshClient(); break;
      case "ex-hist": openHist(a.dataset.n); break;
      case "rec-w": S.coach.recW = +a.dataset.n; refreshClient(); break;
      case "rep-new": openReportEditor(null, a.dataset.auto === "1"); break;
      case "adj-del": a.closest(".adji").remove(); break;
      case "rev-resp": { const ta = $("#rev-r"); try { await q(sb.rpc("revision_responder", { p_id: a.dataset.id, p_texto: ta.value })); toast(ta.value.trim() ? "Respuesta enviada a Adrián" : "Respuesta borrada"); route(); } catch (e) { toast(errMsg(e)); } break; }
      case "rep-edit": openReportEditor(id, false); break;
      case "rep-del": if (confirmar(a)) { await q(sb.from("reports").delete().eq("id", id)); sheet(""); toast("Informe borrado"); refreshClient(); } break;
      case "px-more": { const box = a.parentElement; const open = !box.classList.contains("pxopen"); box.classList.toggle("pxopen", open); a.textContent = open ? "Ver menos" : a.dataset.l; if (!open) box.scrollIntoView({ block: "start", behavior: "smooth" }); break; }
      case "skip-visto": { try { const r = (await q(sb.from("assignments").select("resultado").eq("id", id).limit(1)))[0]; if (r) { await q(sb.from("assignments").update({ resultado: { ...(r.resultado || {}), visto: true } }).eq("id", id)); const w = a.closest(".aiw"); if (w) w.remove(); toast("Quitado de la lista"); } } catch (err) { toast(errMsg(err)); } break; }
      case "ver-informe": { const r = (await q(sb.from("reports").select("*").eq("id", id).limit(1)))[0]; if (r && !r.publicado) { try { r.visual = await repVisual(r.client_id, r.fecha, (r.visual || {}).ocultar || []); } catch { } } if (r) sheet(`<h2>Vista del cliente</h2><p class="tiny muted" style="margin:-4px 0 0">Así la verá el cliente. ${r.publicado ? "Ya está publicada." : "Todavía es un borrador: no la ve."}</p><div class="rp">${reportHTML(r)}</div><div class="row repbar"><button type="button" class="btn" data-act="rep-edit" data-id="${esc(r.id)}">Editar</button>${r.publicado ? "" : `<button type="button" class="btn pri grow" data-act="publicar" data-id="${esc(r.id)}" data-v="1">Publicar</button>`}<button type="button" class="btn ghost" data-act="close">Cerrar</button></div>`, true); break; }
      case "nuevo-codigo": await q(sb.from("clients").update({ codigo_alta: codigoNuevo() }).eq("id", a.dataset.cid)); toast("Código nuevo generado"); refreshClient(); break;
      case "arch-open": archOpen(a.dataset.cid); break;
      case "ex-fp": S.lib.prev = a.dataset.k; viewLib(); break;
      case "ex-info": await exLib(); exInfoOpen(a.dataset.n); break;
      case "les-edit": lesForm(a.dataset.id); break;
      case "les-del": if (confirm(a.dataset.confirm)) delLes(a.dataset.id); break;
      case "ra-prog": raProg(a.dataset.id); break;
      case "ra-next": case "ra-prev": case "ra-alta": case "ra-reabrir": if (!a.dataset.confirm || confirm(a.dataset.confirm)) raAction(a.dataset.act, a); break;
      case "arch-do": archDo(a.dataset.cid, +a.dataset.d); break;
      case "arch-undo": archUndo(a.dataset.cid); break;
      case "arch-now": archNowOpen(a.dataset.cid); break;
      case "desvincular": if (confirmar(a)) { await q(sb.from("clients").update({ user_id: null, codigo_alta: codigoNuevo() }).eq("id", a.dataset.cid)); toast("Cuenta desvinculada. Tiene un código nuevo."); refreshClient(); } break;
      case "copiar-alta": { const c = S.coach.c; const msg = `¡Hola ${c.nombre.split(" ")[0]}! Ya tienes tu app de entrenamiento: ${location.origin + location.pathname}\n\nEntra en «Nuevo atleta» con tu email (${c.email}), crea una contraseña y pon este código de alta: ${c.codigo_alta}\n\nEn el móvil puedes instalarla: Compartir → «Añadir a pantalla de inicio» (iPhone) o menú ⋮ → «Instalar aplicación» (Android).`; try { await navigator.clipboard.writeText(msg); toast("Mensaje copiado: pégalo en WhatsApp"); } catch { sheet(`<h2>Mensaje para el cliente</h2><textarea style="min-height:200px">${esc(msg)}</textarea><button class="btn" data-act="close">Cerrar</button>`); } break; }
      // librería
      case "lib-tab": S.lib.tab = a.dataset.t; viewLib(); break;
      case "ex-new": openEx(null); break;
      case "ex-edit": openEx(id); break;
      case "ex-del": if (confirmar(a)) { await q(sb.from("exercises").delete().eq("id", id)); sheet(""); toast("Ejercicio borrado"); viewLib(); } break;
      case "wt-asignar": openWtAsignar(id); break;
      case "wt-dup": { const t = (await q(sb.from("workout_templates").select("*").eq("id", id).limit(1)))[0]; const r = await q(sb.from("workout_templates").insert({ nombre: t.nombre + " (copia)", tipo: t.tipo, descripcion: t.descripcion, contenido: t.contenido }).select("id")); toast("Duplicado"); location.hash = "lib-w-" + r[0].id; break; }
      case "wt-del": if (confirmar(a)) { await q(sb.from("workout_templates").delete().eq("id", id)); toast("Workout borrado"); location.hash = "lib"; } break;
      case "pi-new": openProgItem(null, +a.dataset.s, +a.dataset.d); break;
      case "pi-edit": openProgItem(+a.dataset.i); break;
      case "pi-tipo": { S.sub.piTipo = a.dataset.t; a.parentElement.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === a))); $("#pi-body").innerHTML = piBody({ tipo: a.dataset.t, contenido: {} }, S.sub.tpls || []); break; }
      case "pi-del": S.sub.prog.items.splice(+a.dataset.i, 1); sheet(""); renderProgram($("#f-prog").dataset.id); break;
      case "prog-dup": { const p = (await q(sb.from("programs").select("*").eq("id", id).limit(1)))[0]; const r = await q(sb.from("programs").insert({ nombre: p.nombre + " (copia)", descripcion: p.descripcion, semanas: p.semanas, items: p.items }).select("id")); toast("Duplicado"); location.hash = "lib-p-" + r[0].id; break; }
      case "prog-del": if (confirmar(a)) { await q(sb.from("programs").delete().eq("id", id)); toast("Programa borrado"); location.hash = "lib"; } break;
    }
  } catch (e) { toast(errMsg(e)); }
});
// Arrastrar tareas entre días en la planificación

/* Día ampliado del calendario del entrenador */
async function openDay(day) {
  const cid = S.coach.cid; const pl = S.coach.pl || {}; const t = today();
  const [as, ev, wo] = await Promise.all([q(sb.from("assignments").select("*").eq("client_id", cid).eq("fecha", day).order("orden")), q(sb.from("events").select("*").eq("client_id", cid).lte("fecha", day).order("fecha")), q(sb.from("workouts").select("id,dia,assignment_id,rpe_sesion,duracion_min,actividad,comentario").eq("client_id", cid).eq("fecha", day))]);
  const evs = ev.filter(e => (e.fin || e.fecha) >= day); const libres = wo.filter(w => !w.assignment_id);
  let wk = null; for (const b of pl.bloques || []) { const w = (b.semanas || []).find(s => s.inicio <= day && day <= s.fin); if (w) { wk = { b: b.nombre, ...w }; break; } }
  const sub = x => { const c = x.contenido || {}; const p = [TIPOS[x.tipo] || x.tipo];
    if (x.tipo === "workout") { const ex = c.ejercicios || []; if (ex.length) p.push(ex.length + " ejercicios"); if (c.dur_est) p.push("≈" + c.dur_est + " min"); }
    if (x.tipo === "cardio" && cardioResumen(c)) p.push(cardioResumen(c));
    if (x.tipo === "nota" && c.hora) p.push(c.hora);
    if (x.tipo === "medidas" && (c.medidas || []).length) p.push(c.medidas.map(medLabel).join(", "));
    return p.join(" · "); };
  const det = x => { const c = x.contenido || {};
    if (x.tipo === "workout" && (c.ejercicios || []).length) return `<ol class="dex">${c.ejercicios.slice(0, 8).map(e => `<li><b>${esc(e.nombre)}</b> <span>${esc((e.series || []).length ? notaEj(e) : [e.sxr, e.rir && e.rir !== "—" ? "RIR " + e.rir : ""].filter(Boolean).join(" · "))}</span></li>`).join("")}${c.ejercicios.length > 8 ? `<li class="muted">y ${c.ejercicios.length - 8} más…</li>` : ""}</ol>`;
    if (c.detalle) return `<p class="ddet">${esc(String(c.detalle).slice(0, 220))}</p>`; return ""; };
  const st = x => x.hecho ? `<span class="chip ok">Hecho ✓</span>` : esSaltada(x) ? `<span class="chip ${x.resultado.motivo === "molestia" ? "bad" : "warn"}" title="${esc(skipTxt(x.resultado))}">No lo hizo · ${esc(skipTxt(x.resultado).slice(0, 60))}</span>` : day < t && x.tipo !== "nota" ? `<span class="chip bad">Sin hacer</span>` : `<span class="chip">Pendiente</span>`;
  const prev = addDays(day, -1), next = addDays(day, 1);
  sheet(`<div class="dayhd"><button class="cnav" data-act="day-open" data-d="${prev}" aria-label="Día anterior">‹</button><div class="grow"><h2>${esc(cap(fdate(day, { weekday: "long", day: "numeric", month: "long" })))}</h2><span class="tiny muted">${day === t ? "Hoy · " : ""}${wk ? `${esc(wk.b)} · ${esc(wk.nombre)}${wk.foco ? " · " + esc(wk.foco) : ""}` : (as.length ? as.length + " programadas" : "Sin nada programado")}</span></div><button class="cnav" data-act="day-open" data-d="${next}" aria-label="Día siguiente">›</button></div>
  ${evs.map(e => `<button class="dit tp-evento" data-act="ev-edit" data-id="${esc(e.id)}"><i></i><div class="grow"><b>★ ${esc(e.titulo)}</b><span>${esc(EV_TIPOS[e.tipo] || "Evento")}${e.fin && e.fin !== e.fecha ? ` · hasta el ${esc(fdate(e.fin, { day: "numeric", month: "short" }))}` : ""}</span></div></button>`).join("")}
  ${as.length || libres.length ? `<div class="dlist">${as.map(x => `<button class="dit tp-${esc(x.tipo)}${x.visible ? "" : " hid"}" data-act="asig-edit" data-id="${esc(x.id)}"><i></i><div class="grow"><b>${esc(x.titulo)}</b><span>${esc(sub(x))}${x.visible ? "" : " · oculto al cliente"}</span>${det(x)}${x.respuesta ? `<p class="ddet">«${esc(x.respuesta.slice(0, 160))}»</p>` : ""}</div>${st(x)}</button>`).join("")}${libres.map(w => `<div class="dit tp-workout"><i></i><div class="grow"><b>${esc(w.dia || "Entreno libre")}</b><span>${w.actividad ? "Actividad extra apuntada por el cliente" : "Entreno registrado por el cliente"}${w.rpe_sesion != null ? " · dureza " + esc(w.rpe_sesion) + "/10" : ""}${w.duracion_min ? " · " + esc(w.duracion_min) + " min" : ""}</span></div><span class="chip ok">Hecho ✓</span></div>`).join("")}</div>` : `<div class="empty">Nada programado este día.</div>`}
  <div class="row dayft"><button class="btn ghost" data-act="close">Cerrar</button><span class="grow"></span><button class="btn pri" data-act="asig-new" data-d="${day}">+ Añadir este día</button></div>`, "wide");
}

/* Arrastrar tareas del calendario a otro día, con ratón o con el dedo (mantener pulsado) */
const DR = { el: null, on: false };
function dragStart(x, y) {
  DR.on = true; const r = DR.el.getBoundingClientRect(); try { window.getSelection().removeAllRanges(); } catch { }
  DR.gh = DR.el.cloneNode(true); DR.gh.classList.add("drag-ghost"); if (!DR.touch) DR.gh.style.width = r.width + "px"; document.body.appendChild(DR.gh);
  DR.dx = DR.touch ? 24 : x - r.left; DR.dy = DR.touch ? 54 : y - r.top; DR.el.classList.add("dragging"); document.body.classList.add("dragmode");
  try { if (navigator.vibrate) navigator.vibrate(12); } catch { }
  dragMove(x, y);
}
function dragMove(x, y) {
  DR.gh.style.transform = `translate(${x - DR.dx}px,${y - DR.dy}px)`;
  const t = document.elementFromPoint(x, y); const d = t && t.closest(".pday[data-day]");
  document.querySelectorAll(".pday.over").forEach(p => { if (p !== d) p.classList.remove("over"); }); if (d) d.classList.add("over"); DR.over = d;
  // desplazamiento automático cerca de los bordes de la pantalla
  const m = 60; if (y < m) window.scrollBy(0, -12); else if (y > window.innerHeight - m) window.scrollBy(0, 12);
}
function dragEnd() {
  clearTimeout(DR.t); if (DR.gh) DR.gh.remove(); if (DR.el) DR.el.classList.remove("dragging", "press");
  document.querySelectorAll(".pday.over").forEach(p => p.classList.remove("over")); document.body.classList.remove("dragmode");
  DR.el = null; DR.gh = null; DR.on = false; DR.over = null;
}
document.addEventListener("pointerdown", ev => {
  const chip = ev.target.closest && ev.target.closest(".pch[data-drag]"); if (!chip || ev.button > 0) return;
  dragEnd(); DR.el = chip; DR.id = chip.dataset.drag; DR.from = chip.closest(".pday") && chip.closest(".pday").dataset.day; DR.x = ev.clientX; DR.y = ev.clientY; DR.touch = ev.pointerType !== "mouse";
  if (DR.touch) { chip.classList.add("press"); DR.t = setTimeout(() => { if (DR.el === chip) { chip.classList.remove("press"); dragStart(DR.x, DR.y); } }, 320); }
});
document.addEventListener("pointermove", ev => {
  if (!DR.el) return;
  if (!DR.on) { const d = Math.hypot(ev.clientX - DR.x, ev.clientY - DR.y); if (DR.touch) { if (d > 10) dragEnd(); else { DR.x = ev.clientX; DR.y = ev.clientY; } return; } if (d < 6) return; dragStart(ev.clientX, ev.clientY); }
  ev.preventDefault(); dragMove(ev.clientX, ev.clientY);
}, { passive: false });
document.addEventListener("touchmove", ev => { if (!DR.on) return; ev.preventDefault(); const t = ev.touches[0]; if (t) dragMove(t.clientX, t.clientY); }, { passive: false });
document.addEventListener("touchend", () => { if (DR.on) dragDrop(); });
document.addEventListener("contextmenu", ev => { if (DR.el || (ev.target.closest && ev.target.closest(".pch[data-drag]"))) ev.preventDefault(); });
document.addEventListener("pointerup", () => dragDrop());
async function dragDrop() {
  if (!DR.el) return; const was = DR.on, over = DR.over, id = DR.id, from = DR.from, chip = DR.el; dragEnd();
  if (!was) return; DR.justDragged = Date.now();
  const to = over && over.dataset.day; if (!to || to === from) return;
  over.appendChild(chip); // se ve movido al instante
  try { await q(sb.from("assignments").update({ fecha: to }).eq("id", id)); toast(`Movido al ${fdate(to, { weekday: "long", day: "numeric" })}`); refreshClient(); } catch (e) { toast(errMsg(e)); refreshClient(); }
}
document.addEventListener("pointercancel", () => { if (!DR.on) dragEnd(); });
let qT;
document.addEventListener("input", ev => {
  const el = ev.target;
  if (el.tagName === "TEXTAREA") grow(el);
  if (el.name === "g_n" && el.closest(".weg")) { const n = el.closest(".weg").querySelector(".wegn"); if (n) n.textContent = el.value.trim() || "Ejercicio nuevo"; }
  if (el.closest && el.closest("#f-test") && el.name !== "notas") { if (el.name === "c_vmt") delete el.dataset.auto; tPreview(); }
  if (el.type === "radio" && el.closest(".rpep")) { const g = el.closest(".rpep"), t = g.parentElement.querySelector(".rpe-t"); if (t) t.textContent = RPE_TXT[el.value] || ""; g.classList.remove("need"); }
  if (el.closest && el.closest("#f-workout")) { saveDraftFrom(el); if (el.dataset.top != null) topSync(el); if (el.dataset.f === "rondas") amrBlk(el); }
  if (el.closest && el.closest("[data-pres]") && el.dataset.p) presSync(el.closest("[data-row]"));
  if (el.id === "ex-pat") { S.lib.pat = el.value; viewLib(); return; }
  if (el.id === "ex-q") { clearTimeout(qT); qT = setTimeout(() => { S.lib.q = el.value; S.lib.focusQ = true; viewLib(); }, 250); }
  if (el.dataset && el.dataset.prog && S.sub.prog) S.sub.prog[el.dataset.prog] = el.dataset.prog === "semanas" ? Math.min(16, Math.max(1, +el.value || 1)) : el.value;
});
document.addEventListener("change", ev => {
  const el = ev.target;
  if (el.closest && el.closest("#f-workout")) { saveDraftFrom(el); if (el.dataset.f === "hecho") wkProgress(el.closest(".ex.wx"), el.checked); }
  if (el.closest && el.closest("[data-pres]") && (el.dataset.pc || el.dataset.p === "tipo")) presRerender(el.closest("[data-pres]"));
  if (el.dataset && el.dataset.actChange === "ap-prev") apRefresh(el.form);
  if (el.dataset && el.dataset.actChange === "pay-cli") payForm(el.value);
  if (el.dataset && el.dataset.actChange === "t-clave") { S.coach.tclave = el.value; const b = $("#t-campos"); if (b) b.innerHTML = tCampos(el.value); }
  if (el.dataset && el.dataset.actChange === "t-ej") { const p = VMT.find(x => x[0] === el.value), m = el.form && el.form.c_vmt; if (p && m && (!m.value || m.dataset.auto)) { m.value = String(p[1]).replace(".", ","); m.dataset.auto = "1"; } tPreview(); }
  if (el.dataset && el.dataset.actChange === "av-file") { avSubir(el.files && el.files[0]); el.value = ""; }
  if (el.dataset && el.dataset.actChange === "tec-file") { const f = el.files && el.files[0]; const n = el.dataset.n; el.value = ""; if (f) tecSubir(n, f); }
  if (el.dataset && el.dataset.actChange === "sh-foto") { const f = el.files && el.files[0]; el.value = ""; if (f) { camClose(); shareFlow(f); } }
  if (el.dataset && el.dataset.actChange === "ra-les") { const l = (((S.coach.c || {}).ficha || {}).lesiones || []).find(x => x.id === el.value); const p = protoDeLesion(l), sl = $("#ra-proto"); if (p && sl) sl.value = p; }
  if (el.dataset && el.dataset.actChange === "les-tipo") { const b = $("#les-sub"); if (b) b.innerHTML = lesSub(el.value); }
  if (el.dataset && /^ra-/.test(el.dataset.actChange || "")) raAction(el.dataset.actChange, el);
  if (el.dataset && el.dataset.actChange === "copsem-prev") copsemPrev();
  if (el.dataset && el.dataset.actChange === "copsem-modo") { const b = el.form.querySelector(".copcl"); if (b) b.hidden = el.value !== "otros"; }
  if (el.dataset && el.dataset.multi || /^op_\d+_otros$/.test(el.name || "")) opSync(el.form);
  if (el.closest && el.closest("[data-uno]") && el.type === "radio") el.closest("[data-uno]").dataset.picked = el.value;
  if (el.dataset && el.dataset.actChange === "post-todos") { const b = el.form.querySelector(".post-para"); if (b) b.hidden = el.checked; }
  if (el.dataset && el.dataset.actChange === "test-name") { const t = (S.coach.tests || []).filter(x => tKey(x.nombre) === tKey(el.value)).pop(); if (t) { const f = el.form; f.categoria.value = t.categoria || f.categoria.value; f.unidad.value = t.unidad || ""; f.menos.checked = !!t.mejor_es_menos; f.nombre.value = t.nombre; } }
  if (el.form && el.form.id === "f-com") { const d = comRead(el.form); comSaveDraft(d); el.closest(".cq") && el.closest(".cq").classList.remove("err");
    el.form.querySelectorAll(".cq").forEach(w => { const qq = COM_Q.find(x => x.k === w.dataset.k); if (qq && qq.if) w.hidden = d[qq.if[0]] !== qq.if[1]; }); }
  if (el.form && el.form.id === "f-contacto" && el.name === "objetivo") { const o = el.form.objetivo_otro; o.hidden = el.value !== "__otro"; if (!o.hidden) o.focus(); }
  if (el.dataset && el.dataset.actChange === "c-mod") { const w = el.closest(".wed"); const def = CARDIO_REG_DEF[el.value] || ["min", "rpe"]; w.querySelectorAll('input[name="c_reg"]').forEach(i => { i.checked = def.includes(i.value); }); }
  if (el.dataset && el.dataset.actChange === "c-fmt") { const w = el.closest(".wed"); const b = w && w.querySelector(".c-int"); if (b) b.hidden = el.value !== "intervalos"; }
  if (el.dataset && el.dataset.actChange === "f-preset") { const fm = el.form; fm.querySelector(".f-well").hidden = el.value !== "wellness"; fm.querySelector(".f-q").hidden = el.value === "wellness"; const ta = fm.querySelector('[name="preguntas"]'); if (el.value === "revision" && ta && !ta.value.trim()) ta.value = REV_SEMANAL.join("\n"); }
  if (el.dataset && el.dataset.actChange === "msg-plant" && el.value) { const ta = el.form.querySelector('[name="detalle"]'); if (ta) ta.value = el.value; el.value = ""; }
  if (el.dataset && el.dataset.actChange === "pi-src") { const ed = $("#pi-ed"); if (ed) ed.hidden = !!el.value; }
  if (el.id === "ex-sel") { S.sub.ex = el.value; viewProgreso(true); }
  if (el.id === "cex-sel" && el.value) { S.sub.cex = el.value; S.coach.keep = true; refreshClient(); }
  if (el.id === "wt-tipo") { $("#wt-ed").innerHTML = wEditor({}, el.value); }
  if (el.dataset && el.dataset.prog === "semanas" && S.sub.prog) renderProgram($("#f-prog").dataset.id);
});
document.addEventListener("submit", ev => {
  ev.preventDefault(); const f = ev.target;
  const map = { "f-woe": saveWoEdit, "f-mfa": doMfa, "f-mfa-on": mfaOn, "f-salud": saveSalud, "f-extra": saveExtra, "f-les": saveLes, "f-readnew": raNew, "f-archnow": archNow, "f-pushcfg": savePushCfg, "f-pay": savePay, "f-paycfg": savePayCfg, "f-consent": saveConsent, "f-legal": saveLegal, "f-restore": restoreOpen, "f-post": savePost, "f-skip": saveSkip, "f-op": saveOpinion, "f-login": doLogin, "f-contacto": enviarContacto, "f-lead": saveLead, "f-com": comNext, "f-com-fin": comEnviar, "f-alta": doAlta, "f-alta-codigo": doAltaCodigo, "f-olvido": doOlvido, "f-nueva": doNueva, "f-rcod": doRecCodigo, "f-well": saveWellness, "f-peso": savePeso, "f-workout": () => openFin(), "f-fin": saveWorkout, "f-med": saveMedidas, "f-fotos": saveFotos, "f-item": saveItem,
    "f-newc": saveNewClient, "f-mover": saveMover, "f-asig": saveAsig, "f-ev": saveEvent, "f-asigprog": asignarPrograma, "f-progcal": progDesdeCal, "f-copsem": copiarSemana, "f-borsem": borrarSemana, "f-mz": saveMz, "f-meso": saveMeso, "f-info": saveInfo, "f-test": saveTest, "f-nutri": saveNutri, "f-cuenta": saveCuenta,
    "f-ex": saveEx, "f-wt": saveWt, "f-wtas": wtAsignar, "f-pi": saveProgItem, "f-prog": saveProg };
  if (f.id === "f-rep") return saveReport(f, ev.submitter && ev.submitter.value === "1");
  if (map[f.id]) map[f.id](f);
});
document.addEventListener("keydown", ev => { if (ev.key === "Escape") closeSheet(); if ((ev.key === "Enter" || ev.key === " ") && ev.target && ev.target.matches && ev.target.matches('[role="button"][data-act]')) { ev.preventDefault(); ev.target.click(); } });

// Pantalla de carga: se queda un mínimo para que no parpadee y sale con un fundido
const SPLASH_T0 = performance.now();
function hideSplash() {
  const sp = document.getElementById("splash"); if (!sp || sp.classList.contains("out")) return;
  setTimeout(() => { sp.classList.add("out"); document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#ffffff"); setTimeout(() => sp.remove(), 450); }, Math.max(0, 1100 - (performance.now() - SPLASH_T0)));
}
setTimeout(hideSplash, 9000);
init().finally(hideSplash);

/* ================= Revisiones (13/12/2026) =================
   Pestaña del entrenador para hacer o corregir la revisión semanal de cada cliente con toques.
   Semana revisada: de viernes a domingo, la semana en curso; de lunes a jueves, la anterior.
   Borrador en «reviews» (privado, datos.mesa); al publicar se escribe el informe en «reports»
   y los cambios en la programación de la semana siguiente («assignments»).
   Botón IA: deja la revisión en cola (reviews.estado = "cola"); una tarea programada de Claude la prepara como borrador. */
const RV = { m: null };
// Molestia real: zona escrita que no sea «no», «ninguna»… y que no venga con 0 de 10
const rvMol = w => { const z = String((w && w.molestia_zona) || "").trim(); if (!z || /^(no|ni|nada|ninguna?|ning[uú]n[oa]?|-+|0|sin molestias?|todo bien|bien)\.?$/i.test(z)) return false; return num(w.molestia_0a10) !== 0; };
function rvSem(t = today()) { const ini = dow(t) >= 5 ? monday(t) : addDays(monday(t), -7); return { ini, fin: addDays(ini, 6), nIni: addDays(ini, 7), nFin: addDays(ini, 13) }; }
const rvEstado = (rv, rp) => rp && rp.publicado ? "env" : rv && rv.estado === "cola" ? "cola" : (rv && ["analizada", "borrador", "publicada", "enviada", "importada"].includes(rv.estado)) || (rp && !rp.publicado) ? "borr" : "pend";
async function rvCount() {
  try { const { ini, fin } = rvSem(); if (dow(today()) < 5 && dow(today()) > 2) { S.rvN = 0; return 0; }
    const [cl, rv, rp, as] = await Promise.all([S.coach.list ? Promise.resolve(S.coach.list) : loadClients(), q(sb.from("reviews").select("client_id,estado").eq("fecha", fin)), q(sb.from("reports").select("client_id,publicado").eq("fecha", fin)), q(sb.from("assignments").select("client_id").eq("tipo", "workout").gte("fecha", ini).lte("fecha", fin))]);
    const con = new Set(as.map(a => a.client_id)); S.rvN = cl.filter(c => c.estado === "activo" && con.has(c.id) && rvEstado(rv.find(r => r.client_id === c.id), rp.find(r => r.client_id === c.id)) === "pend").length;
    document.querySelectorAll('.hmenu [data-h="rev"]').forEach(b => { b.querySelector(".nbdg")?.remove(); if (S.rvN) b.insertAdjacentHTML("beforeend", `<i class="nbdg">${S.rvN}</i>`); });
    return S.rvN; } catch (e) { console.warn("rvCount", e); return 0; }
}
async function viewRev() {
  loading("Revisiones"); const { ini, fin } = rvSem();
  const [cl, rv, rp, as, wl] = await Promise.all([loadClients(), q(sb.from("reviews").select("id,client_id,estado,datos,updated_at").eq("fecha", fin)), q(sb.from("reports").select("id,client_id,publicado,publicado_en,autor").eq("fecha", fin)),
    q(sb.from("assignments").select("client_id,tipo,hecho,visible,fecha").eq("tipo", "workout").gte("fecha", ini).lte("fecha", fin)), q(sb.from("wellness").select("client_id,molestia_zona,molestia_0a10").gte("fecha", ini).lte("fecha", fin))]);
  const act = cl.filter(c => c.estado === "activo" || as.some(a => a.client_id === c.id));
  const g = { pend: [], cola: [], borr: [], env: [] };
  act.forEach(c => { const r = rv.find(x => x.client_id === c.id), p = rp.find(x => x.client_id === c.id); const a = as.filter(x => x.client_id === c.id && x.visible !== false); if (!a.length && !r && !p) return; g[rvEstado(r, p)].push({ c, r, p, a }); });
  S.rvN = g.pend.length;
  const sub = o => { const h = o.a.filter(x => x.hecho).length, m = wl.filter(w => w.client_id === o.c.id && rvMol(w)).length; return [o.a.length ? `${h} de ${o.a.length} entrenos` : "Sin entrenos", m ? `${m} ${m > 1 ? "alertas" : "alerta"}` : ""].filter(Boolean).join(" · "); };
  const card = (o, k) => `<article class="rvc rv-${k}"><div class="rvch">${avatar(o.c.nombre, "", o.c.id)}<div class="rvcn"><b>${esc(o.c.nombre)}</b><small>${k === "cola" ? "La IA la está preparando" : k === "borr" ? (((o.r && o.r.datos && o.r.datos.mesa) || {}).autor === "adrian" ? "Tu borrador" : "Hecho por la IA") : k === "env" ? "Enviada " + esc(relTime(o.p.publicado_en)) : esc(sub(o))}</small></div>
    ${k === "borr" ? `<span class="rvst b">Borrador</span>` : k === "cola" ? `<span class="rvst q">En cola</span>` : k === "env" ? `<span class="rvst e">Enviada</span>` : ""}</div>
    ${k === "pend" ? `<div class="rvca"><button class="btn rvbig" data-rv="abrir" data-cid="${esc(o.c.id)}">Revisar</button><button class="btn rvia" data-rv="ia" data-cid="${esc(o.c.id)}">IA</button></div>` : k === "cola" ? `<div class="rvhint">Estará lista en la próxima pasada de la IA (sábado y domingo, a las 11, 15 y 21 h) <button class="lnkb" data-rv="ia-no" data-cid="${esc(o.c.id)}">Cancelar</button></div>` : k === "borr" ? `<div class="rvca"><button class="btn rvbig" data-rv="abrir" data-cid="${esc(o.c.id)}">Abrir</button></div>` : `<div class="rvca"><button class="btn sm" data-rv="abrir" data-cid="${esc(o.c.id)}">Ver o corregir</button></div>`}</article>`;
  const sec = (t, cls, xs) => xs.length ? `<h3 class="rvsec ${cls}">${t} · ${xs.length}</h3>${xs.map(([o, k]) => card(o, k)).join("")}` : "";
  const body = `<div class="rvwrap"><p class="rvsem">Semana del ${esc(fdate(ini, ini.slice(5, 7) === fin.slice(5, 7) ? { day: "numeric" } : { day: "numeric", month: "long" }))} al ${esc(fdate(fin, { day: "numeric", month: "long" }))}</p>
    ${sec("Sin hacer", "p", g.pend.map(o => [o, "pend"]))}${sec("Borradores", "b", [...g.cola.map(o => [o, "cola"]), ...g.borr.map(o => [o, "borr"])])}${sec("Enviadas", "e", g.env.map(o => [o, "env"]))}
    ${!g.pend.length && !g.cola.length && !g.borr.length && !g.env.length ? `<div class="empty">No hay clientes con entrenos esta semana.</div>` : ""}</div>`;
  shell("Revisiones", body, { crumb: [[null, "Revisiones"]] });
  rvCount();
}
// Estado de cada ejercicio con lo que hizo frente a lo pedido
// Cada serie hecha frente a SU serie pedida (top set y back-off se comparan cada una con la suya)
function rvCmp(series, done) {
  const w = (series || []).filter(x => !esAprox(x));
  return done.map((y, j) => { const x = w[j] || w[w.length - 1] || {}; const rr = String(x.reps ?? "").match(/(\d+)\s*[-–]\s*(\d+)/); const lo = rr ? +rr[1] : num(x.reps), hi = rr ? +rr[2] : num(x.reps);
    const obj = num(String(x.rir ?? "").replace(/[^\d.,]/g, "")); const r = num(y.reps);
    const st = r === 0 ? "n" : hi == null || r == null ? "o" : r >= hi && (obj == null || num(y.rir) == null || num(y.rir) >= obj) ? "t" : r < lo ? "b" : "o"; return { y, x, st }; });
}
function rvStatus(series, done) {
  if (done.some(y => y.tipo === "amrap_t")) return "hecho";
  const n0 = done.length; done = done.filter(y => num(y.reps) !== 0); if (!done.length) return "no"; const falta = done.length < n0; if (done.every(y => num(y.reps) == null && num(y.kg) == null)) return "hecho"; const c = rvCmp(series, done); if (c.every(z => z.st === "t")) return falta ? "ok" : "techo"; if (c.some(z => z.st === "b")) return "bajo"; return "ok";
}
const RV_PILL = { nuevo: ["Nuevo", "u"], hecho: ["Hecho", "t"], techo: ["Techo", "t"], bajo: ["Por debajo", "b"], no: ["No hecho", "n"], ok: ["En rango", "o"] };
const RV_HAB = [["sueno", "Sueño", ["Va bien", "Acostarse antes", "Rutina sin pantallas", "Siesta corta"]], ["pasos", "Pasos", ["Va bien", "Subir los pasos", "Paseos cortos"]], ["estres", "Estrés", ["Va bien", "Respiración 5 min", "Descanso activo"]], ["agua", "Hidratación", ["No decir nada", "Recordar beber agua"]], ["dias", "Días de entreno", ["Igual", "Cambian esta semana"]]];
const RV_HABCLI = { "Acostarse antes": "acostarte un poco antes", "Rutina sin pantallas": "dejar las pantallas un rato antes de dormir", "Siesta corta": "una siesta corta si puedes", "Subir los pasos": "sumar algunos pasos más al día", "Paseos cortos": "hacer paseos cortos", "Respiración 5 min": "cinco minutos de respiración tranquila al día", "Descanso activo": "algún rato de descanso activo", "Recordar beber agua": "beber agua a lo largo del día" };
const RV_NOTAS = ["Cuida la técnica", "Baja más lento", "Rango completo", "Graba una serie", "Si molesta, para", "Sube solo si sale fácil"];
async function viewRevCli(cid) {
  loading("Revisión"); const { ini, fin, nIni, nFin } = rvSem(); const p0 = addDays(ini, -7);
  const [cl, as, nas, wo, hist, wl, ws, rvs, rps] = await Promise.all([loadClients(),
    q(sb.from("assignments").select("*").eq("client_id", cid).gte("fecha", ini).lte("fecha", fin).order("fecha").order("orden")),
    q(sb.from("assignments").select("*").eq("client_id", cid).eq("tipo", "workout").gte("fecha", nIni).lte("fecha", nFin).order("fecha").order("orden")),
    q(sb.from("workouts").select("*").eq("client_id", cid).gte("fecha", ini).lte("fecha", fin)),
    q(sb.from("assignments").select("tipo,hecho,visible,fecha").eq("client_id", cid).in("tipo", ["workout", "cardio"]).gte("fecha", p0).lt("fecha", ini)),
    q(sb.from("wellness").select("*").eq("client_id", cid).gte("fecha", p0).lte("fecha", fin)),
    q(sb.from("weights").select("fecha,kg").eq("client_id", cid).gte("fecha", p0).lte("fecha", fin)),
    q(sb.from("reviews").select("*").eq("client_id", cid).eq("fecha", fin)),
    q(sb.from("reports").select("*").eq("client_id", cid).eq("fecha", fin))]);
  const c = cl.find(x => x.id === cid) || (S.coach.arch || []).find(x => x.id === cid); if (!c) { shell("Revisiones", `<div class="empty">Cliente no encontrado.</div>`); return; }
  const rv = rvs[0] || null, rp = rps.find(r => r.publicado) || rps[0] || null; const mesa = RV.keep && RV.keep.cid === cid ? RV.keep.mesa : JSON.parse(JSON.stringify(((rv && rv.datos) || {}).mesa || {})); const keepUi = RV.keep && RV.keep.cid === cid ? RV.keep : null; RV.keep = null;
  ["dec", "sets", "opt", "nc", "yo", "cambio", "hab", "copia", "add", "quitar", "orden"].forEach(k => mesa[k] = mesa[k] || {});
  // Entrenos de la semana siguiente que aún no existen: copia del de esta semana, se crean al publicar
  as.filter(a => a.tipo === "workout" && mesa.copia[a.id]).forEach(a => { if (!nas.some(n => n.fecha === addDays(a.fecha, 7) && tKey(n.titulo) === tKey(a.titulo))) nas.push({ id: "nuevo-" + a.id, _nuevo: true, client_id: cid, fecha: addDays(a.fecha, 7), orden: a.orden, tipo: "workout", titulo: a.titulo, programa: a.programa || null, contenido: JSON.parse(JSON.stringify(a.contenido || {})), visible: true, hecho: false }); });
  // Ejercicios de la semana revisada y su pareja en la semana siguiente
  const usados = new Set(); const items = [];
  as.filter(a => a.tipo === "workout" && a.visible !== false).forEach(a => {
    const sesion = wo.filter(w => w.assignment_id === a.id); const ses = sesion.length ? sesion : wo.filter(w => w.fecha === a.fecha && !w.assignment_id);
    const occ = {};
    ((a.contenido || {}).ejercicios || []).forEach((e, ei) => {
      const tk = tKey(e.nombre); occ[tk] = (occ[tk] || 0) + 1; const key = `${dow(a.fecha)}|${tk}|${occ[tk]}`;
      const done = ses.flatMap(w => (w.sets || []).filter(x => tKey(x.ejercicio) === tk && !esAprox(x)));
      const asist = /asistid/.test(tk);
      const cols = e.cols || []; const hasKg = cols.includes("kg") || (e.series || []).some(x => num(x.kg) != null) || done.some(x => num(x.kg) > 0);
      let nx = null; const cand = [...nas.filter(n => n.fecha === addDays(a.fecha, 7)), ...nas.filter(n => n.fecha !== addDays(a.fecha, 7))];
      const tk2 = mesa.cambio[key] ? tKey(mesa.cambio[key]) : null; for (const n of cand) { const ix = ((n.contenido || {}).ejercicios || []).findIndex((y, j) => (tKey(y.nombre) === tk || (tk2 && tKey(y.nombre) === tk2)) && !usados.has(n.id + ":" + j)); if (ix >= 0) { nx = { aid: n.id, ei: ix }; usados.add(n.id + ":" + ix); break; } }
      const kgs = done.map(x => num(x.kg)).filter(v => v != null); const pres = (e.series || []).filter(x => !esAprox(x)).map(x => num(x.kg)).filter(v => v != null);
      const nE = nx ? nas.find(n => n.id === nx.aid).contenido.ejercicios[nx.ei] : null; const nPres = nE ? (nE.series || []).filter(x => !esAprox(x)).map(x => num(x.kg)).filter(v => v != null) : [];
      const base = kgs.length ? Math.max(...kgs) : pres.length ? Math.max(...pres) : nPres.length ? Math.max(...nPres) : null;
      const st = esTestEj(e) ? "ok" : rvStatus(e.series, done); const cmp = rvCmp(e.series, done);
      const nW = nE ? (nE.series || []).filter(x => !esAprox(x)) : []; const wR = (e.series || []).filter(x => !esAprox(x));
      const baseSets = nW.map((x, j) => { const dk = done[j] ? num(done[j].kg) : null; const pk = wR[j] ? num(wR[j].kg) : null; return dk != null && dk > 0 ? dk : pk != null ? pk : num(x.kg) != null ? num(x.kg) : base; });
      items.push({ key, a, e, ei, done, cmp, baseSets, asist, cols, hasKg: hasKg && base != null && !esTestEj(e), base, inc: base != null ? saltoKg(e.nombre, base) : 2.5, st, sug: st === "techo" && hasKg && base != null && !esTestEj(e) ? "sube" : "igual", nx, nE, test: esTestEj(e) });
    });
  });
  items.forEach(it => { if (!mesa.dec[it.key]) mesa.dec[it.key] = it.sug; });
  const ses = {}; as.filter(a => a.tipo === "workout" && a.visible !== false).forEach(a => { const w = wo.filter(x => x.assignment_id === a.id); const ws2 = w.length ? w : wo.filter(x => x.fecha === a.fecha && !x.assignment_id); ses[a.id] = { a, hecho: a.hecho || ws2.length > 0, dur: ws2.map(x => num(x.duracion_min)).find(v => v != null), rpe: ws2.map(x => num(x.rpe_sesion)).find(v => v != null), com: ws2.map(x => x.comentario).filter(Boolean).join(" · "), fechaReal: (ws2[0] || {}).fecha }; });
  const ent = as.filter(a => a.tipo === "workout" && a.visible !== false), entP = hist.filter(a => a.tipo === "workout" && a.visible !== false);
  const W = wl.filter(w => w.fecha >= ini), W0 = wl.filter(w => w.fecha < ini); const sv = (arr, k) => avg(arr.map(w => num(w[k])).filter(v => v != null));
  const kp = { hechos: ent.filter(a => a.hecho).length, total: ent.length, hechosP: entP.filter(a => a.hecho).length, totalP: entP.length,
    peso: avg(ws.filter(w => w.fecha >= ini).map(w => +w.kg)), pesoP: avg(ws.filter(w => w.fecha < ini).map(w => +w.kg)),
    sueno: sv(W, "sueno_h"), suenoP: sv(W0, "sueno_h"), bien: avg(W.map(wellIdx).filter(v => v != null)), bienP: avg(W0.map(wellIdx).filter(v => v != null)), estres: sv(W, "estres"),
    techo: items.filter(i => i.st === "techo" && i.hasKg).length, conKg: items.filter(i => i.hasKg).length, cuest: W.length };
  try { const [plR] = await Promise.all([q(sb.from("plans").select("bloques").eq("client_id", cid).limit(1))]); const bq = blqActual(plR[0], c, today(), 7); const tsR = await q(sb.from("tests").select("nombre,fecha,valor").eq("client_id", cid).gte("fecha", addDays(today(), -150))); const asR = await q(sb.from("assignments").select("fecha,tipo").eq("client_id", cid).not("tipo", "in", "(formulario,peso,nota)").gte("fecha", addDays(today(), -60)).lte("fecha", addDays(today(), 150)));
    var objF = bq ? objFaltas(bq, { as: asR, ts: tsR, t: today() }) : [{ k: "bad", t: "Sin mesociclo en curso", s: "Crea el bloque con sus objetivos y tests" }]; var objI = bq ? bq._i : null; } catch (er) { var objF = [], objI = null; }
  const alertas = W.filter(rvMol).map(w => ({ f: w.fecha, t: `Molestia en ${w.molestia_zona}${w.molestia_0a10 != null ? ", " + fmt(w.molestia_0a10) + " de 10" : ""}`, c: w.comentario || "" }));
  const noH = ent.filter(a => a.tipo === "workout" && !a.hecho && a.fecha <= today()); if (noH.length) alertas.push({ f: noH[0].fecha, t: noH.length > 1 ? `${noH.length} entrenos sin hacer` : "Entreno sin hacer", c: noH.map(a => `${a.titulo} (${fdate(a.fecha, { weekday: "short", day: "numeric" })})`).join(" · "), sin: true });
  const coms = [...W.filter(w => w.comentario).map(w => ({ f: w.fecha, t: w.comentario })), ...wo.filter(w => w.comentario).map(w => ({ f: w.fecha, t: w.comentario })), ...wo.flatMap(w => Object.entries(w.notas_ej || {}).map(([k, v]) => ({ f: w.fecha, t: `${k}: ${typeof v === "string" ? v : (v && v.t) || ""}` }))).filter(x => !/:\s*$/.test(x.t))];
  if (!mesa.autor) mesa.autor = rv && rv.estado === "analizada" && !((rv.datos || {}).mesa) ? "ia" : "adrian";
  if (mesa.analisis == null && rv && rv.analisis) { mesa.analisis = rv.analisis; mesa.anaMan = true; }
  if (mesa.mensaje == null && rv && rv.mensaje) { mesa.mensaje = rv.mensaje; mesa.msgMan = true; }
  if (mesa.titular == null && rp && rp.titular) mesa.titular = rp.titular;
  RV.m = { c, cid, ini, fin, nIni, items, nas, rv, rp, mesa, kp, alertas, coms, ses, objF, objI, dia: keepUi ? keepUi.dia : RV.m && RV.m.cid === cid ? RV.m.dia : null, tab: keepUi ? keepUi.tab : RV.m && RV.m.cid === cid ? RV.m.tab : "sem", open: new Set(), dirty: false };
  rvSyncAdd(); exLib().catch(() => { });
  shell(c.nombre, `<div class="rvwrap rvm" id="rvm"></div>`, { crumb: [["rev", "Revisiones"], [null, c.nombre, true]] });
  rvRender();
}
const rvSel = (o, v, attrs, lab) => { const ops = [...new Set([String(v ?? ""), ...o])].filter(x => x !== "" || o.includes("")); return `<select ${attrs}>${ops.map(x => `<option value="${esc(x)}"${x === String(v ?? "") ? " selected" : ""}>${esc(lab ? lab(x) : x)}</option>`).join("")}</select>`; };
const rvKg = (it, dec, j) => { const bs = it.baseSets || []; const b = j != null && bs.length ? (bs[Math.min(j, bs.length - 1)] ?? it.base) : it.base; if (b == null) return null; const inc = saltoKg(it.e.nombre, b) * (it.asist ? -1 : 1); return dec === "sube" ? Math.max(0, b + inc) : dec === "baja" ? Math.max(0, b - inc) : b; };
// Series de la semana siguiente para un ejercicio: las guardadas en el borrador o las programadas con la carga que toca
function rvSets(it) {
  const M = RV.m.mesa; if (M.sets[it.key]) return M.sets[it.key];
  const nE = it.nE || {}; const ser = nE.series || []; const cols = nE.cols || it.cols || []; const efK0 = cols.includes("rpe") && !cols.includes("rir") ? "rpe" : "rir";
  return ser.map(x => { const efK = x.rpe != null && x.rpe !== "" && (x.rir == null || x.rir === "") ? "rpe" : efK0; return { tipo: x.tipo || "normal", dk: 0, kgMan: esAprox(x) && num(x.kg) != null ? num(x.kg) : null, reps: String(x.reps ?? ""), ud: x.ud || "", ef: String(x[efK] ?? ""), efK, desc: String(x.desc || nE.descanso || "") }; });
}
const rvAp = x => /aprox|calent|warm/i.test(String(x.tipo || ""));
const rvW = (ss, j) => ss.slice(0, j).filter(x => !rvAp(x)).length;
// Carga de una serie de la semana siguiente: la escrita a mano o la recomendada para su serie de trabajo
function rvSetKg(it, ss, j) { const M = RV.m.mesa, x = ss[j]; if (x.kgMan != null && x.kgMan !== "") return num(x.kgMan); if (rvAp(x) || !it.hasKg || M.cambio[it.key]) return null; const k = rvKg(it, M.dec[it.key], rvW(ss, j)); return k == null ? null : Math.max(0, k + x.dk); }
const rvR = x => String(x.reps || "") + udS(x.ud);
const rvEfTxt = x => x.ef !== "" && x.ef != null ? (x.efK === "rpe" ? "RPE " : "RIR ") + x.ef : "";
function rvNextTxt(it) {
  const M = RV.m.mesa; if (!it.nE && !M.cambio[it.key]) return `<span class="rvnx0">Aún sin programar</span>`;
  const t = esc(rvNota(it)).replace(/(\d+(?:,\d+)?) kg/g, "<b>$1 kg</b>");
  return M.cambio[it.key] ? `<b>${esc(M.cambio[it.key])}</b> · ${t}` : t;
}
const rvHecho = it => { if (!it.done.length) return "no lo registró"; const k = [...new Set(it.done.map(x => num(x.kg)))]; return k.length === 1 && k[0] != null ? `${fmt(k[0], 2)} × ${it.done.map(x => x.reps ?? "?").join(" · ")}` : it.done.map(x => `${x.kg != null && x.kg !== "" ? fmt(num(x.kg), 2) + "×" : ""}${x.reps ?? "?"}`).join(" · "); };
function rvEx(it) {
  const M = RV.m.mesa, dec = M.dec[it.key], op = RV.m.open.has(it.key), pl = RV_PILL[it.st]; const K = esc(it.key);
  const ss = it.nE ? rvSets(it) : [], o = M.opt[it.key] || {}; const nE = it.nE || {};
  const EFS = ["—", "RIR 0", "RIR 1", "RIR 2", "RIR 3", "RPE 6", "RPE 6,5", "RPE 7", "RPE 7,5", "RPE 8", "RPE 8,5", "RPE 9", "RPE 9,5", "RPE 10"], DESC = ["", "30''", "45''", "1'", "90''", "2'", "2'30''", "3'", "4'", "5'"];
  const notas0 = o.notas ?? String(nE.notas || "").split("\n").filter(l => !/^📝 /.test(l)).join("\n"), tempo0 = o.tempo ?? (nE.tempo || ""), dep0 = o.dep ?? ((nE.series || []).find(x => x.dep) || {}).dep ?? "", bloque0 = o.bloque ?? (nE.bloque || "");
  return `<div class="rvx s-${it.st}${op ? " open" : ""}" data-k="${K}">
    <div class="rvxh"><div class="rvxn"><b>${esc(it.e.nombre)}</b><small class="rvnt">${esc(notaEj(it.e))}</small></div><span class="rvpill ${pl[1]}">${pl[0]}</span></div>
    <div class="rvdone">${it.nuevo ? `<span class="z-u"><b>Nuevo</b><i>la semana que viene</i></span>` : it.done.length ? it.cmp.map(z => z.y.tipo === "amrap_t" ? `<span class="z-t"><b>${esc(amrTxt(z.y))}</b></span>` : `<span class="z-${z.st}"><b>${num(z.y.reps) === 0 ? "Sin hacer" : num(z.y.reps) == null && num(z.y.kg) == null ? "✓" : (z.y.kg != null && z.y.kg !== "" ? esc(fmt(num(z.y.kg), 2)) + "×" : "") + esc(z.y.reps ?? "?") + esc(udS(z.x && z.x.ud))}</b>${num(z.y.reps) == null && num(z.y.kg) == null ? `<i>Serie ${esc(z.y.serie || "")}</i>` : ""}${z.y.rir != null && z.y.rir !== "" ? `<i>${num(z.y.reps) === 0 ? "serie " + esc(z.y.serie || "") : "RIR " + esc(z.y.rir)}</i>` : z.y.rpe ? `<i>RPE ${esc(z.y.rpe)}</i>` : ""}</span>`).join("") : `<span class="z-n"><b>No lo registró</b></span>`}</div>
    ${it.hasKg && it.nE && !M.cambio[it.key] && !M.quitar[it.key] ? `<div class="rvdec">${["baja", "igual", "sube"].map(d => `<button data-rv="dec" data-k="${K}" data-d="${d}" class="${dec === d ? "on d-" + d : ""}">${d === "baja" ? (it.asist ? "Más ayuda" : "Bajar") : d === "igual" ? "Mantener" : (it.asist ? "Menos ayuda" : "Subir")}</button>`).join("")}</div>` : ""}
    <div class="rvnx k-${it.hasKg ? dec : "igual"}"><span>Próxima</span>${rvNextTxt(it)}</div>
    ${M.yo[it.key] ? `<div class="rvnota yo"><i>Solo tú</i>${esc(M.yo[it.key])}</div>` : ""}${M.nc[it.key] ? `<div class="rvnota cl"><i>Cliente</i>${esc(M.nc[it.key])}</div>` : ""}
    ${it.nE && ((M.opt[it.key] || {}).grabar ?? it.nE.grabar) ? `<div class="rvnota cam"><i>📹 Vídeo</i>Le pides grabar una serie</div>` : ""}
    ${M.quitar[it.key] ? `<div class="rvnota yo"><i>Quitado</i>No estará la semana que viene <button class="lnkb" data-rv="quitar" data-k="${K}">Deshacer</button></div>` : ""}
    <div class="rvbtns">${it.nx && it.nx.aid ? `<span class="rvmv"><button data-rv="mv" data-a="${esc(it.nx.aid)}" data-t="${K}" data-s="-1" aria-label="Subir en el orden">↑</button><button data-rv="mv" data-a="${esc(it.nx.aid)}" data-t="${K}" data-s="1" aria-label="Bajar en el orden">↓</button></span>` : ""}<button class="rvedit${op ? " on" : ""}" data-rv="open" data-k="${K}">Editar</button>${it.nE || it.nuevo ? `<button class="rvedit" data-rv="pick-open" data-modo="sus" data-k="${K}">Sustituir</button>${M.quitar[it.key] ? "" : `<button class="rvedit" data-rv="quitar" data-k="${K}">Quitar</button>`}` : ""}</div>
    ${op ? `<div class="rvdet">
      ${it.nE ? `<div class="rvsets">${ss.map((x, j) => { const kv = rvSetKg(it, ss, j); return `<div class="rvsr2${rvAp(x) ? " ap" : ""}">
          <div class="rvsr2h"><em>${j + 1}</em>${rvSel(P_TIPOS.map(t => t[0]), x.tipo, `data-rvc="tipo" data-k="${K}" data-j="${j}" aria-label="Tipo de serie"`, v => (P_TIPOS.find(t => t[0] === v) || [v, v])[1])}<button class="rvx0" data-rv="rm" data-k="${K}" data-j="${j}" aria-label="Quitar serie">×</button></div>
          <div class="rvsr2b"><label>Kg<div class="rvstp"><button data-rv="dk" data-k="${K}" data-j="${j}" data-s="-1" aria-label="Menos carga">−</button><input inputmode="decimal" data-rvc="kg" data-k="${K}" data-j="${j}" value="${kv != null ? esc(fmt(kv, 2)) : ""}" placeholder="—"><button data-rv="dk" data-k="${K}" data-j="${j}" data-s="1" aria-label="Más carga">+</button></div></label>
            <label>${udL(x.ud)}<input list="rvreps" data-rvc="reps" data-k="${K}" data-j="${j}" value="${esc(x.reps)}" placeholder="8–10"></label>
            <label>Esfuerzo${rvSel(EFS, rvEfTxt(x).replace(".", ",") || "—", `data-rvc="ef" data-k="${K}" data-j="${j}"`)}</label>
            <label>Descanso${rvSel(DESC, x.desc, `data-rvc="sdesc" data-k="${K}" data-j="${j}"`, v => v || "—")}</label></div></div>`; }).join("")}
          <button class="rvadd" data-rv="add" data-k="${K}">+ Serie</button></div>
      <div class="rvopts"><label>Tempo<input data-rvc="tempo" data-k="${K}" value="${esc(tempo0)}" placeholder="Libre o 3-1-1"></label><label>Superserie<input data-rvc="bloque" data-k="${K}" value="${esc(bloque0)}" placeholder="A1, A2…"></label>
        <label>Variable dependiente${rvSel(["Carga", "Reps", "Esfuerzo"], dep0 === "reps" ? "Reps" : dep0 === "ef" ? "Esfuerzo" : "Carga", `data-rvc="dep" data-k="${K}"`)}</label><label>Se mide en${rvSel(UDS.map(u => u[0]), (ss.find(x => x.ud) || {}).ud || "", `data-rvc="ud" data-k="${K}"`, v => (UDS.find(u => u[0] === v) || ["", v])[1])}</label></div>
      <button class="rvcam${(o.grabar ?? nE.grabar) ? " on" : ""}" data-rv="grabar" data-k="${K}"><span>📹</span><span><b>Pedir vídeo de una serie</b><small>${(o.grabar ?? nE.grabar) ? "Le saldrá la cámara en este ejercicio" : "Desactivado"}</small></span><i></i></button>
      <label class="rvlbl">Notas técnicas<textarea rows="2" data-rvc="notas" data-k="${K}" placeholder="Cómo hacerlo, puntos clave…">${esc(notas0)}</textarea></label>` : `<p class="rvnx0" style="margin:8px 0">La semana siguiente aún no tiene este ejercicio programado.</p>`}
      <div class="rvnr"><div class="rvseg"><button class="${(o.para || "cl") === "cl" ? "on" : ""}" data-rv="para" data-k="${K}" data-v="cl">Cliente</button><button class="${o.para === "yo" ? "on" : ""}" data-rv="para" data-k="${K}" data-v="yo">Solo tú</button></div>
        ${rvSel(["Nota rápida", ...RV_NOTAS], "Nota rápida", `data-rvc="qn" data-k="${K}"`)}</div>
      <textarea rows="1" data-rvc="nota" data-k="${K}" placeholder="Escribe una nota">${esc((o.para === "yo" ? M.yo[it.key] : M.nc[it.key]) || "")}</textarea>
    </div>` : ""}</div>`;
}
function rvKpi(l, v, d, cls, col) { return `<div class="rvk" style="--k:${col}"><small>${l}</small><b>${v}</b>${d ? `<em class="${cls || ""}">${d}</em>` : ""}</div>`; }
function rvRender() {
  const R = RV.m, M = R.mesa, el = $("#rvm"); if (!el) return; const kp = R.kp;
  const dlt = (a, b, u, dec = 1, inv) => a == null || b == null ? "" : Math.abs(a - b) < 1e-9 ? ["igual que la anterior", ""] : [`${a - b > 0 ? "+" : "−"}${fmt(Math.abs(a - b), dec)}${u}`, (a - b > 0) !== !!inv ? "up" : "dn"];
  const D = x => x ? x : ["", ""];
  const sem = `${R.alertas.length ? R.alertas.map(a => `<div class="rval"><b>${esc(a.t)}</b><span>${a.sin ? esc(a.c) : esc(fdate(a.f, { weekday: "short", day: "numeric" })) + (a.c ? " · " + esc(a.c) : "")}</span></div>`).join("") : ""}
    ${(R.objF || []).length ? `<div class="rval obj"><b>🎯 Objetivos y tests: ${R.objF.length} ${R.objF.length === 1 ? "cosa" : "cosas"} por hacer</b>${R.objF.slice(0, 4).map(f => `<span>${esc(f.t)} · ${esc(f.s)}</span>`).join("")}${R.objI != null ? `<button class="lnkb" data-act="go-mz" data-cid="${esc(R.cid)}" data-i="${R.objI}">Abrir el mesociclo</button>` : ""}</div>` : ""}
    <div class="rvks">${rvKpi("Cumplimiento", `${kp.hechos} / ${kp.total}`, ...(kp.totalP ? (kp.hechos / Math.max(1, kp.total) >= kp.hechosP / kp.totalP ? ["igual o mejor", "up"] : ["peor que la anterior", "dn"]) : ["", ""]), "#e8491a")}
      ${rvKpi("Peso medio", kp.peso != null ? fmt(kp.peso) + " kg" : "—", ...(kp.peso != null && kp.pesoP != null ? [dlt(kp.peso, kp.pesoP, " kg")[0], ""] : ["", ""]), "#0f8b8d")}
      ${rvKpi("Sueño medio", kp.sueno != null ? fmt(kp.sueno) + " h" : "—", ...D(dlt(kp.sueno, kp.suenoP, " h")), "#7a5af5")}
      ${rvKpi("Bienestar", kp.bien != null ? fmt(kp.bien, 1) + " / 5" : "—", ...D(dlt(kp.bien, kp.bienP, "")), "#1d7f55")}
      ${rvKpi("Listos para subir carga", kp.conKg ? `${kp.techo} de ${kp.conKg}` : "—", kp.conKg ? "techo de reps con el RIR pedido" : "", "", "#d97706")}
      ${rvKpi("Cuestionarios", `${kp.cuest} de 7`, "", "", "#2a6fdb")}</div>
    ${R.coms.length ? `<h3 class="rvsub">Comentarios de ${esc(R.c.nombre.split(" ")[0])}</h3>${R.coms.map(x => `<div class="rvcom"><span>${esc(fdate(x.f, { weekday: "short", day: "numeric" }))}</span>${esc(x.t)}</div>`).join("")}` : ""}`;
  const aids = [...new Set(R.items.map(i => i.a.id))]; if (!aids.includes(R.dia)) R.dia = aids[0] || null;
  const DN = ["L", "M", "X", "J", "V", "S", "D"];
  const tira = aids.length ? `<div class="rvdias">${aids.map(id => { const x = R.ses[id] || { a: R.items.find(i => i.a.id === id).a }; const its = R.items.filter(i => i.a.id === id); const sb2 = its.filter(i => R.mesa.dec[i.key] === "sube").length;
    return `<button class="rvdia${id === R.dia ? " on" : ""}${x.hecho ? " ok" : " no"}" data-rv="dia" data-a="${esc(id)}"><span class="d">${DN[dow(x.a.fecha) - 1]} ${+x.a.fecha.slice(8)}</span><span class="t">${esc(x.a.titulo || "Entreno")}</span><span class="e">${x.hecho ? "Hecho" : "Sin hacer"}${sb2 ? ` · sube${sb2 > 1 ? "n" : ""} ${sb2}` : ""}</span></button>`; }).join("")}</div>` : "";
  const x0 = R.ses[R.dia]; const its0 = rvOrdenItems(R.items.filter(i => i.a.id === R.dia));
  const cab = x0 ? `<div class="rvses"><div class="rvsesh"><b>${esc(x0.a.titulo || "Entreno")}</b><span>${esc(cap(fdate(x0.a.fecha, { weekday: "long", day: "numeric", month: "short" })))}</span></div>
    <div class="rvsesd">${[x0.hecho ? `<span class="ok">Hecho${x0.fechaReal && x0.fechaReal !== x0.a.fecha ? " el " + esc(fdate(x0.fechaReal, { weekday: "short", day: "numeric" })) : ""}</span>` : `<span class="no">Sin hacer</span>`, x0.dur != null ? `<span>${x0.dur} min</span>` : "", x0.rpe != null ? `<span>RPE sesión ${esc(fmt(x0.rpe, 1))}</span>` : "", `<span>${its0.length} ejercicios</span>`].filter(Boolean).join("")}</div>
    ${x0.com ? `<p class="rvsesc">«${esc(x0.com)}»</p>` : ""}
    ${R.mesa.copia[R.dia] ? `<div class="rvprog ok"><span>Próxima semana programada igual que esta. Se crea al guardar.</span><button class="lnkb" data-rv="prog-no" data-a="${esc(R.dia)}">Deshacer</button></div>` : its0.length && its0.every(i => !i.nE) ? `<div class="rvprog"><span>Este entreno aún no está programado la semana que viene.</span><button class="btn sm rvbig" data-rv="prog" data-a="${esc(R.dia)}">Programar igual</button></div>` : ""}</div>` : "";
  const dias = tira + cab + its0.map(rvEx).join("") + (R.dia ? `<button class="rvaddex" data-rv="pick-open" data-modo="add" data-a="${esc(R.dia)}">+ Añadir ejercicio</button>` : "");
  const ej = R.items.length ? dias : `<div class="empty">No había entrenos de fuerza esta semana.</div>`;
  const hab = RV_HAB.map(([k, l, ops]) => { const v = M.hab[k] || ops[0]; const dato = k === "sueno" ? (kp.sueno != null ? fmt(kp.sueno) + " h de media" : "sin datos") : k === "estres" ? (kp.estres != null ? fmt(kp.estres, 1) + " de 5 (5 es muy tranquilo)" : "sin datos") : k === "dias" ? [...new Set(R.nas.map(n => fdate(n.fecha, { weekday: "long" })))].join(", ") || "sin programar" : "";
    return `<div class="rvhab"><div class="rvhh"><b>${l}</b><small>${esc(dato)}</small></div><div class="rvchips">${ops.map(o => `<button class="${o === v ? "on" : ""}" data-rv="hab" data-h="${k}" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div></div>`; }).join("");
  if (!M.msgMan) M.mensaje = rvMensaje(); if (!M.anaMan) M.analisis = rvAnalisis(); if (M.titular == null) M.titular = rvTitular();
  const msg = R.tab === "msg" ? rvInformeEd() : "";
  const T = [["sem", "Semana"], ["ej", "Entrenos"], ["prox", "Próxima"], ["hab", "Hábitos"], ["msg", "Informe"]];
  const nC = rvCambios().length;
  el.classList.toggle("rvwide", R.tab === "msg"); el.innerHTML = `${M.autor === "ia" && !(R.rp && R.rp.publicado) ? `<div class="rvban">Borrador de la IA</div>` : ""}
    <div class="rvtabs" role="tablist">${T.map(([k, l]) => `<button role="tab" aria-selected="${R.tab === k}" data-rv="tab" data-t="${k}">${l}</button>`).join("")}</div>
    <datalist id="rvreps">${["1", "2", "3", "4", "5", "6", "8", "10", "12", "15", "20", "3–5", "4–6", "5–7", "6–8", "8–10", "10–12", "12–15", "15–20", "Máx", "3/lado", "30 s"].map(v => `<option value="${v}">`).join("")}</datalist>
    <div class="rvpane">${R.tab === "sem" ? sem : R.tab === "ej" ? ej : R.tab === "prox" ? rvProxima() : R.tab === "hab" ? hab : msg}</div>
    <div class="rvfoot"><span>${nC} ${nC === 1 ? "cambio" : "cambios"}</span><button class="btn rvver" data-rv="ver" aria-label="Vista previa">Ver</button><button class="btn" data-rv="guardar">Guardar</button><button class="btn rvpub" data-rv="publicar">Publicar</button></div>`;
  el.querySelectorAll("textarea").forEach(grow);
}
const rvLw = s => String(s || "").toLowerCase();
const rvLista = a => a.length > 1 ? a.slice(0, -1).join(", ") + " y " + a[a.length - 1] : a[0] || "";
function rvCambios() {
  const M = RV.m.mesa; return RV.m.items.filter(it => it.nE && (it.nuevo || M.quitar[it.key] || M.dec[it.key] !== "igual" || M.dec[it.key] !== it.sug || M.sets[it.key] || M.opt[it.key] && (M.opt[it.key].grabar != null || M.opt[it.key].notas != null || M.opt[it.key].bloque != null || M.opt[it.key].desc != null || M.opt[it.key].tempo != null || M.opt[it.key].dep != null) || M.nc[it.key] || M.cambio[it.key]));
}
function rvTitular() { const R = RV.m, kp = R.kp; const sube = R.items.filter(i => R.mesa.dec[i.key] === "sube").length;
  return kp.total && kp.hechos === kp.total ? (sube ? "Semana completa y subiendo cargas" : "Semana completa, buen trabajo") : kp.total ? `Semana con ${kp.hechos} de ${kp.total} entrenos` : "Tu semana"; }
function rvMensaje() {
  const R = RV.m, M = R.mesa, kp = R.kp; const nom = R.c.nombre.split(" ")[0];
  const sube = R.items.filter(i => M.dec[i.key] === "sube" && !M.cambio[i.key]), baja = R.items.filter(i => M.dec[i.key] === "baja" && !M.cambio[i.key]), camb = R.items.filter(i => M.cambio[i.key]);
  const hab = RV_HAB.filter(([k]) => k !== "dias").map(([k, , ops]) => M.hab[k] || ops[0]).filter(v => !/^Va bien$|^No decir nada$/.test(v));
  let m = kp.total && kp.hechos === kp.total ? `¡Buena semana, ${nom}! Has hecho los ${kp.total} entrenos.\n\n` : kp.total ? `¡Hola, ${nom}! Esta semana has hecho ${kp.hechos} de ${kp.total} entrenos.\n\n` : `¡Hola, ${nom}!\n\n`;
  if (sube.length) m += `Subimos carga en ${rvLista(sube.map(i => rvLw(i.e.nombre)))}.\n`;
  if (baja.length) m += `Bajamos un poco en ${rvLista(baja.map(i => rvLw(i.e.nombre)))} para hacerlo con buena técnica.\n`;
  camb.forEach(i => m += `Cambiamos ${rvLw(i.e.nombre)} por ${rvLw(M.cambio[i.key])}.\n`);
  { const nu = R.items.filter(i => i.nuevo); if (nu.length) m += `Añadimos ${rvLista(nu.map(i => rvLw(i.e.nombre)))}.\n`; }
  R.items.filter(i => M.nc[i.key]).forEach(i => m += `En ${rvLw(i.e.nombre)}, ${rvLw(M.nc[i.key].charAt(0)) + M.nc[i.key].slice(1)}.\n`);
  if (hab.length) m += `\nEsta semana te propongo ${rvLista(hab.map(v => RV_HABCLI[v] || rvLw(v)))}.\n`;
  if (M.hab.dias === "Cambian esta semana") m += `Mira los días de entreno, esta semana cambian.\n`;
  return m + `\n¡A por ello! 💪`;
}
function rvAnalisis() {
  const R = RV.m, M = R.mesa, kp = R.kp, I = R.items; const kgOf = i => { const ss = rvSets(i); const j = ss.findIndex(x => !rvAp(x)); const v = j >= 0 ? rvSetKg(i, ss, j) : rvKg(i, M.dec[i.key]); return v == null ? "" : fmt(v, 2) + " kg"; };
  const sube = I.filter(i => M.dec[i.key] === "sube" && !M.cambio[i.key]), baja = I.filter(i => M.dec[i.key] === "baja" && !M.cambio[i.key]), mant = I.filter(i => i.hasKg && M.dec[i.key] === "igual" && !M.cambio[i.key] && i.st !== "no");
  const techo = I.filter(i => i.st === "techo"), bajo = I.filter(i => i.st === "bajo"), noh = I.filter(i => i.st === "no");
  const bits = [kp.total ? `${kp.hechos} de ${kp.total} entrenos hechos` : "Sin entrenos programados"];
  if (kp.peso != null) bits.push(kp.pesoP != null ? `peso medio ${fmt(kp.peso)} kg (${kp.peso - kp.pesoP >= 0 ? "+" : "−"}${fmt(Math.abs(kp.peso - kp.pesoP))} kg)` : `peso medio ${fmt(kp.peso)} kg`);
  if (kp.sueno != null) bits.push(`sueño medio ${fmt(kp.sueno)} h${kp.suenoP != null ? ` (${kp.sueno - kp.suenoP >= 0 ? "+" : "−"}${fmt(Math.abs(kp.sueno - kp.suenoP))} h)` : ""}`);
  if (kp.bien != null) bits.push(`bienestar ${fmt(kp.bien, 1)} de 5`);
  let t = `Resumen\n${cap(bits.join(", "))}. ${kp.conKg ? `${kp.techo} de ${kp.conKg} ejercicios con carga llegaron al techo del rango con el esfuerzo pedido` : ""}${bajo.length ? `, y ${rvLista(bajo.map(i => rvLw(i.e.nombre)))} se ${bajo.length > 1 ? "quedaron" : "quedó"} algo por debajo` : ""}.${kp.cuest < 5 ? ` Rellenó ${kp.cuest} de 7 cuestionarios.` : ""}\n\n`;
  const fr = [];
  if (sube.length) fr.push(`subo la carga en ${rvLista(sube.map(i => kgOf(i) ? `${rvLw(i.e.nombre)} (${kgOf(i)})` : rvLw(i.e.nombre)))} porque ${sube.length > 1 ? "llegaron" : "llegó"} al techo del rango con el RIR pedido`);
  if (mant.length) fr.push(`mantengo ${rvLista(mant.map(i => rvLw(i.e.nombre)))}${mant.some(i => i.st === "techo") ? "" : " para consolidar antes de progresar"}`);
  if (baja.length) fr.push(`bajo ${rvLista(baja.map(i => `${rvLw(i.e.nombre)} a ${kgOf(i)}`))}`);
  if (fr.length || I.length) { t += `Ejercicios\n${fr.length ? cap(fr.join("; ")) + ". " : ""}`;
    I.filter(i => M.cambio[i.key]).forEach(i => t += `Cambio ${rvLw(i.e.nombre)} por ${rvLw(M.cambio[i.key])}. `);
    I.filter(i => !M.cambio[i.key] && M.sets[i.key]).forEach(i => { const ss = M.sets[i.key]; t += `En ${rvLw(i.e.nombre)} ajusto la semana serie a serie (${ss.map((x, j) => { const v = rvSetKg(i, ss, j); return (v != null ? fmt(v, 2) + "×" : "") + x.reps; }).join(", ")}). `; });
    if (noh.length) t += `${cap(rvLista(noh.map(i => rvLw(i.e.nombre))))} no se ${noh.length > 1 ? "registraron" : "registró"}. `;
    { const nu = I.filter(i => i.nuevo), qu = I.filter(i => M.quitar[i.key]); if (nu.length) t += `Añado ${rvLista(nu.map(i => rvLw(i.e.nombre)))}. `; if (qu.length) t += `Quito ${rvLista(qu.map(i => rvLw(i.e.nombre)))} la semana que viene. `; }
    if (techo.length && !sube.length) t += `Aunque ${techo.length > 1 ? "varios llegaron" : "uno llegó"} al techo, de momento no subo carga. `;
    t = t.trim() + "\n\n"; }
  const hb = RV_HAB.filter(([k]) => k !== "dias").map(([k, l, ops]) => { const v = M.hab[k] || ops[0]; const d = k === "sueno" && kp.sueno != null ? ` (${fmt(kp.sueno)} h)` : k === "estres" && kp.estres != null ? ` (${fmt(kp.estres, 1)} de 5)` : ""; return `${l}${d}: ${v === "Va bien" ? "va bien" : v === "No decir nada" ? "sin comentar" : "le propongo " + rvLw(v)}`; });
  t += `Hábitos\n${hb.join(". ")}.${M.hab.dias === "Cambian esta semana" ? " Los días de entreno cambian esta semana." : ""}\n`;
  const yo = I.filter(i => M.yo[i.key]), nc = I.filter(i => M.nc[i.key]);
  if (R.alertas.some(a => /^Molestia/.test(a.t)) || yo.length || nc.length) { t += `\nA vigilar\n`; R.alertas.filter(a => /^Molestia/.test(a.t)).forEach(a => t += `${a.t} el ${fdate(a.f, { weekday: "long" })}. `); yo.forEach(i => t += `${i.e.nombre}: ${M.yo[i.key]}. `); nc.forEach(i => t += `Nota para el cliente en ${rvLw(i.e.nombre)}: «${M.nc[i.key]}». `); }
  return t.trim();
}
function rvGetIt(k) { return RV.m.items.find(i => i.key === k); }
function rvEditSets(it) { const M = RV.m.mesa; if (!M.sets[it.key]) M.sets[it.key] = rvSets(it).map(x => ({ ...x })); return M.sets[it.key]; }
document.addEventListener("click", async e => {
  const b = e.target.closest && e.target.closest("[data-rv]"); if (!b) return; e.preventDefault(); const R = RV.m, d = b.dataset; const M = R && R.mesa; const it = d.k && R ? rvGetIt(d.k) : null;
  switch (d.rv) {
    case "abrir": location.hash = "rev-" + d.cid; return;
    case "ia": case "ia-no": { b.disabled = true; const { fin } = rvSem(); try {
      const ex = (await q(sb.from("reviews").select("id,estado,datos").eq("client_id", d.cid).eq("fecha", fin)))[0];
      if (d.rv === "ia") { if (ex) await q(sb.from("reviews").update({ estado: "cola" }).eq("id", ex.id)); else await q(sb.from("reviews").insert({ id: `${d.cid}-${fin}`, client_id: d.cid, fecha: fin, estado: "cola", datos: {} })); toast("En cola: la IA te deja el borrador"); }
      else if (ex) { const vacia = !ex.datos || !Object.keys(ex.datos).length; if (vacia) await q(sb.from("reviews").delete().eq("id", ex.id)); else await q(sb.from("reviews").update({ estado: "borrador" }).eq("id", ex.id)); toast("Quitada de la cola"); }
      viewRev(); } catch (er) { b.disabled = false; toast(errMsg(er)); } return; }
    case "tab": R.tab = d.t; rvRender(); window.scrollTo(0, 0); return;
    case "dia": R.dia = d.a; rvRender(); return;
    case "inf-sw": { M.rep = M.rep || {}; const k = d.k; if (k === "peso") { const cur = M.rep.peso != null ? M.rep.peso : R.rp ? R.rp.mostrar_peso !== false : true; M.rep.peso = !cur; }
      else if (k.startsWith("vis:")) { const v = k.slice(4); const o = new Set(M.rep.ocultar || ((R.rp && R.rp.visual) || {}).ocultar || []); o.has(v) ? o.delete(v) : o.add(v); M.rep.ocultar = [...o]; }
      else { const o = new Set(M.rep.off || []); o.has(k) ? o.delete(k) : o.add(k); M.rep.off = [...o]; } R.dirty = true; break; }
    case "inf-vista": R.infVista = d.v === "1"; break;
    case "kx-add": { M.rep = M.rep || {}; (M.rep.kpiExtra = M.rep.kpiExtra || []).push({ l: d.l, v: "", n: "" }); R.dirty = true; rvRender(); setTimeout(() => { const ins = document.querySelectorAll('input[data-rvc="kx"][data-f="' + (d.l ? "v" : "l") + '"]'); const el2 = ins[ins.length - 1]; if (el2) el2.focus(); }, 30); return; }
    case "kx-del": { (M.rep.kpiExtra || []).splice(+d.i, 1); R.dirty = true; break; }
    case "inf-add": rvListaEd(d.k).push(""); R.dirty = true; break;
    case "inf-del": rvListaEd(d.k).splice(+d.i, 1); R.dirty = true; break;
    case "inf-mv": { const l = rvListaEd(d.k); const n = +d.i, m = n + (+d.s); if (m >= 0 && m < l.length) [l[n], l[m]] = [l[m], l[n]]; R.dirty = true; break; }
    case "inf-auto": delete M.rep.listas[d.k]; break;
    case "mv": { const a2 = R.nas.find(n => n.id === d.a); if (!a2) return; const base = [...((a2.contenido || {}).ejercicios || []).map((e2, ei) => { const it3 = R.items.find(i => !i.nuevo && i.nx && i.nx.aid === a2.id && i.nx.ei === ei); return it3 ? it3.key : "ei:" + ei; }), ...R.items.filter(i => i.nuevo && i.nx && i.nx.aid === a2.id).map(i => i.key)];
      const o2 = rvOrden(a2.id, base); const i0 = o2.indexOf(d.t), i1 = i0 + (+d.s); if (i0 < 0 || i1 < 0 || i1 >= o2.length) return; [o2[i0], o2[i1]] = [o2[i1], o2[i0]]; M.orden[a2.id] = o2; R.dirty = true; break; }
    case "prox-modo": R.proxFull = d.v === "1"; R.proxOpen = new Set(); break;
    case "prox-ex": { R.proxOpen = R.proxOpen || new Set(); R.proxOpen.has(d.id) ? R.proxOpen.delete(d.id) : R.proxOpen.add(d.id); break; }
    case "prox-ir": { const it2 = rvGetIt(d.k); if (it2) { R.tab = "ej"; R.dia = it2.a.id; R.open.add(it2.key); rvRender(); setTimeout(() => { const el2 = document.querySelector(`.rvx[data-k="${CSS.escape(it2.key)}"]`); if (el2) el2.scrollIntoView({ block: "start", behavior: "smooth" }); }, 50); } return; }
    case "pick-open": rvPicker(d.modo, d.k, d.a); return;
    case "pick": { const n = d.n; sheet(""); if (R.pk.modo === "sus") { const it2 = rvGetIt(R.pk.k); if (it2 && it2.nuevo) { const ad = (M.add[it2.a.id] || []).find(x => x.id === it2.addId); if (ad) ad.nombre = n; rvSyncAdd(); } else if (tKey(n) === tKey(it2.e.nombre)) delete M.cambio[R.pk.k]; else M.cambio[R.pk.k] = n; }
      else { const aid = R.pk.a; const its = R.items.filter(i => i.a.id === aid && !i.nuevo); if (!its.some(i => i.nE) && !M.copia[aid]) { M.copia[aid] = true; (M.add[aid] = M.add[aid] || []).push({ id: uid(), nombre: n }); RV.keep = { cid: R.cid, mesa: M, tab: R.tab, dia: R.dia }; await viewRevCli(R.cid); return; } (M.add[aid] = M.add[aid] || []).push({ id: uid(), nombre: n }); rvSyncAdd(); }
      R.dirty = true; break; }
    case "quitar": { if (it && it.nuevo) { M.add[it.a.id] = (M.add[it.a.id] || []).filter(x => x.id !== it.addId); rvSyncAdd(); } else if (M.quitar[d.k]) delete M.quitar[d.k]; else M.quitar[d.k] = true; R.dirty = true; break; }
    case "prog": { M.copia[d.a] = true; RV.keep = { cid: R.cid, mesa: M, tab: R.tab, dia: R.dia }; const y = window.scrollY; await viewRevCli(R.cid); window.scrollTo(0, y); toast("Programado igual que esta semana. Se crea al guardar o publicar"); return; }
    case "prog-no": { delete M.copia[d.a]; RV.keep = { cid: R.cid, mesa: M, tab: R.tab, dia: R.dia }; await viewRevCli(R.cid); return; }
    case "dec": M.dec[d.k] = d.d; R.dirty = true; break;
    case "open": R.open.has(d.k) ? R.open.delete(d.k) : R.open.add(d.k); break;
    case "dk": { const ss = rvEditSets(it); const x = ss[+d.j]; const cur = rvSetKg(it, ss, +d.j); const st = saltoKg(it.e.nombre, cur || it.base || 20); if (x.kgMan != null || cur == null) x.kgMan = Math.max(0, (cur || 0) + (+d.s) * st); else x.dk += (+d.s) * st; R.dirty = true; break; }
    case "rm": { const ss = rvEditSets(it); if (ss.length > 1) ss.splice(+d.j, 1); R.dirty = true; break; }
    case "add": { const ss = rvEditSets(it); ss.push({ ...(ss[ss.length - 1] || { tipo: "normal", dk: 0, kgMan: null, reps: "8–10", ef: "2", efK: "rir", desc: "2'" }) }); R.dirty = true; break; }
    case "para": M.opt[d.k] = { ...(M.opt[d.k] || {}), para: d.v }; break;
    case "grabar": { const o = M.opt[d.k] || {}; M.opt[d.k] = { ...o, grabar: !(o.grabar ?? (it.nE && it.nE.grabar)) }; R.dirty = true; break; }
    case "cambio": { const n = prompt("¿Por qué ejercicio lo cambias? Déjalo vacío para quitar el cambio.", M.cambio[d.k] || ""); if (n === null) return; if (n.trim()) M.cambio[d.k] = n.trim(); else delete M.cambio[d.k]; R.dirty = true; break; }
    case "hab": M.hab[d.h] = d.v; R.dirty = true; break;
    case "rehacer": if (d.w === "msg") M.msgMan = false; else M.anaMan = false; break;
    case "guardar": await rvGuardar(false, b); return;
    case "ver": { b.disabled = true; try { if (!M.msgMan) M.mensaje = rvMensaje(); if (!M.anaMan) M.analisis = rvAnalisis(); const r = await rvReporte();
      sheet(`<h2>Vista del cliente</h2><p class="tiny muted" style="margin:-4px 0 0">Así la verá ${esc(R.c.nombre.split(" ")[0])} cuando publiques. Todavía no la ve.</p><div class="rp">${reportHTML({ ...r, id: (R.rp && R.rp.id) || "prev" })}</div><div class="row repbar"><button type="button" class="btn" data-act="close">Seguir editando</button><button type="button" class="btn rvpub grow" data-rv="publicar">Publicar</button></div>`, true); }
      catch (er) { toast(errMsg(er)); } b.disabled = false; return; }
    case "publicar": if ($("#modal-root .sheet")) sheet(""); if (!confirm(`¿Publicar la revisión? ${R.c.nombre.split(" ")[0]} la verá y se aplican los cambios a su semana que viene.`)) return; await rvGuardar(true, b); return;
    default: return;
  }
  const y = window.scrollY; rvRender(); window.scrollTo(0, y);
});
document.addEventListener("change", e => {
  const t = e.target; if (!t || !t.dataset || !t.dataset.rvc || !RV.m) return; const R = RV.m, M = R.mesa, d = t.dataset, it = d.k ? rvGetIt(d.k) : null;
  if (["reps", "ef", "kg", "tipo", "sdesc"].includes(d.rvc)) { const ss = rvEditSets(it); const x = ss[+d.j];
    if (d.rvc === "reps") x.reps = t.value.trim().replace(/-/g, "–"); else if (d.rvc === "tipo") x.tipo = t.value; else if (d.rvc === "sdesc") x.desc = t.value;
    else if (d.rvc === "kg") { const v = num(t.value); x.kgMan = t.value.trim() === "" ? null : v; if (t.value.trim() === "") x.dk = 0; }
    else { const m = t.value.match(/^(RIR|RPE)\s+(.+)$/); if (m) { x.efK = m[1].toLowerCase(); x.ef = m[2].replace(",", "."); } else x.ef = ""; } }
  else if (d.rvc === "ud") { rvEditSets(it).forEach(x => x.ud = t.value); }
  else if (["notas", "bloque"].includes(d.rvc)) M.opt[d.k] = { ...(M.opt[d.k] || {}), [d.rvc]: t.value };
  else if (d.rvc === "tempo") M.opt[d.k] = { ...(M.opt[d.k] || {}), tempo: t.value.trim() };
  else if (["desc", "tempo", "dep"].includes(d.rvc)) M.opt[d.k] = { ...(M.opt[d.k] || {}), [d.rvc]: d.rvc === "dep" ? ({ Carga: "kg", Reps: "reps", Esfuerzo: "ef" })[t.value] : t.value === "Libre" ? "" : t.value };
  else if (d.rvc === "qn") { if (t.value === "Nota rápida") return; const o = M.opt[d.k] || {}; if (o.para === "yo") M.yo[d.k] = M.yo[d.k] ? M.yo[d.k] + ". " + t.value : t.value; else M.nc[d.k] = M.nc[d.k] ? M.nc[d.k] + ". " + t.value : t.value; }
  else if (d.rvc === "nota") { const o = M.opt[d.k] || {}; const v = t.value.trim(); const box = o.para === "yo" ? M.yo : M.nc; if (v) box[d.k] = v; else delete box[d.k]; }
  else if (d.rvc === "titular") { M.titular = t.value; R.dirty = true; return; }
  else if (d.rvc === "inf-t" || d.rvc === "inf-p") { const l = rvListaEd(d.k); const cur = splitItem(l[+d.i] || ""); const tt = d.rvc === "inf-t" ? t.value.trim() : cur.t || ""; const pp = d.rvc === "inf-p" ? t.value.trim() : cur.p || ""; l[+d.i] = pp ? `${tt} | ${pp}` : tt; R.dirty = true; return; }
  else if (d.rvc === "kx") { M.rep = M.rep || {}; const x = (M.rep.kpiExtra || [])[+d.i]; if (x) x[d.f] = t.value.trim(); R.dirty = true; clearTimeout(rvLiveT); rvLive(); return; }
  else if (d.rvc === "inf-video") { M.rep = M.rep || {}; M.rep.video = t.value.trim(); R.dirty = true; return; }
  else if (d.rvc === "mensaje") { M.mensaje = t.value; M.msgMan = true; R.dirty = true; return; }
  else if (d.rvc === "analisis") { M.analisis = t.value; M.anaMan = true; R.dirty = true; return; }
  else return;
  R.dirty = true; const y = window.scrollY; rvRender(); window.scrollTo(0, y);
});
document.addEventListener("input", e => { const t = e.target; if (!t || !t.dataset || !RV.m) return; const M = RV.m.mesa; if (RV.m.tab === "msg" && t.dataset.rvc) { if (t.dataset.rvc === "kx") { const x = ((M.rep || {}).kpiExtra || [])[+t.dataset.i]; if (x) x[t.dataset.f] = t.value; } if (t.dataset.rvc === "inf-t" || t.dataset.rvc === "inf-p") { const l = rvListaEd(t.dataset.k); const cur = splitItem(l[+t.dataset.i] || ""); const tt = t.dataset.rvc === "inf-t" ? t.value : cur.t || ""; const pp = t.dataset.rvc === "inf-p" ? t.value : cur.p || ""; l[+t.dataset.i] = pp ? `${tt} | ${pp}` : tt; } clearTimeout(rvLiveT); rvLiveT = setTimeout(rvLive, 150); } if (t.dataset.rvc === "mensaje") { M.mensaje = t.value; M.msgMan = true; } else if (t.dataset.rvc === "analisis") { M.analisis = t.value; M.anaMan = true; } else if (t.dataset.rvc === "titular") M.titular = t.value; });
// Aplica a un ejercicio de la semana siguiente lo marcado en la revisión
function rvAplicaEj(it, e) {
  const M = RV.m.mesa, o = M.opt[it.key] || {}; const dec = M.dec[it.key]; const k = rvKg(it, dec);
  const tocaKg = it.hasKg && k != null && !M.cambio[it.key] && (dec !== "igual" || dec !== it.sug || M.sets[it.key]);
  if (M.sets[it.key] || tocaKg) {
    const ss = rvSets(it); const orig = e.series || []; const mold = orig.filter(x => !esAprox(x)).pop() || { tipo: "normal" };
    e.series = ss.map((x, j) => { const y = { ...(orig[j] || mold) }; y.tipo = x.tipo; y.reps = x.reps; if (x.ud) y.ud = x.ud; else delete y.ud; delete y.rir; delete y.rpe; if (x.ef !== "" && x.ef != null) y[x.efK] = x.ef; if (x.desc) y.desc = x.desc;
      const kv = rvSetKg(it, ss, j); if (kv != null && (tocaKg || x.kgMan != null)) y.kg = String(Math.round(kv * 100) / 100); else if (x.kgMan == null && M.sets[it.key] && rvAp(x)) delete y.kg; return y; });
    const efs = [...new Set(ss.filter(x => x.ef !== "").map(x => x.efK))]; e.cols = [...new Set([...(e.cols || []).filter(c => !["rir", "rpe"].includes(c) || efs.includes(c)), ...efs, ...(e.series.some(x => x.kg) ? ["kg"] : [])])];
  }
  if (o.grabar != null) e.grabar = !!o.grabar;
  if (o.notas != null) e.notas = o.notas; if (o.bloque != null) e.bloque = o.bloque.trim();
  if (o.desc != null) { e.descanso = o.desc; (e.series || []).forEach(x => { if (!esAprox(x)) x.desc = o.desc; }); }
  if (o.tempo != null) e.tempo = o.tempo;
  if (o.dep != null) (e.series || []).forEach(x => { if (!esAprox(x)) x.dep = o.dep; });
  const base = String(e.notas || "").split("\n").filter(l => !/^📝 /.test(l)); if (M.nc[it.key]) base.push("📝 " + M.nc[it.key]); e.notas = base.join("\n").trim();
  if (M.cambio[it.key]) { const lx = (S.lib.ex || []).find(x => tKey(x.nombre) === tKey(M.cambio[it.key])); e.nombre = M.cambio[it.key]; e.video = (lx && lx.video_url) || ""; }
  if (e.series && e.series.length) e.sxr = presSummary(e) || e.sxr;
}
// Listas del informe: las que calcula la app (más lo marcado en la revisión) o las que Adrián ha editado
const RV_SECS = [["logros", "Lo que has hecho bien"], ["mejorar", "A mejorar"], ["tener_en_cuenta", "A tener en cuenta"], ["foco", "Tu foco para la semana que viene"]];
function rvListas() {
  const R = RV.m, M = R.mesa, base = R.base || {}; const rp = M.rep || {};
  const foco = [...(base.foco || [])]; R.items.filter(i => M.nc[i.key]).forEach(i => foco.push(`${i.e.nombre} | ${M.nc[i.key]}`));
  const sube = R.items.filter(i => M.dec[i.key] === "sube" && !M.cambio[i.key]); const logros = [...(base.logros || [])]; if (sube.length) logros.push(`Subes carga en ${rvLista(sube.map(i => rvLw(i.e.nombre)))} | Llegaste al máximo de repeticiones con el esfuerzo pedido`);
  const auto = { logros, mejorar: [...(base.mejorar || [])], tener_en_cuenta: [...(base.tener_en_cuenta || [])], foco };
  const out = {}; RV_SECS.forEach(([k]) => out[k] = rp.listas && rp.listas[k] ? rp.listas[k] : auto[k]); return out;
}
function rvRepSync() {
  const R = RV.m, M = R.mesa, base = R.base || {}; const rp = M.rep || {}; const off = new Set(rp.off || []);
  const L = rvListas(); RV_SECS.forEach(([k]) => { if (off.has(k)) L[k] = []; });
  const kpis = {}; Object.entries(base.kpis || {}).forEach(([k, v]) => { if (!off.has("kpi:" + k)) kpis[k] = v; }); (rp.kpiExtra || []).filter(x => x.l && x.v).forEach(x => { kpis[x.l] = { valor: x.v, nota: x.n || "" }; });
  const ocu = rp.ocultar || ((R.rp && R.rp.visual) || {}).ocultar || []; const vk = ocu.slice().sort().join(",");
  R.vis = R.vis || {}; if (!R.vis[vk] && !R.visP) { R.visP = repVisual(R.cid, R.fin, ocu).then(v => { R.vis[vk] = v; R.visP = null; rvLive(); }).catch(() => { R.vis[vk] = { ocultar: ocu }; R.visP = null; }); }
  return { id: (R.rp && R.rp.id) || "prev", client_id: R.cid, fecha: R.fin, semana: base.semana || (R.rp && R.rp.semana) || "", titular: M.titular || rvTitular(), kpis, logros: L.logros, mejorar: L.mejorar, tener_en_cuenta: L.tener_en_cuenta, foco: L.foco, mensaje: off.has("mensaje") ? "" : M.mensaje, mostrar_peso: rp.peso != null ? rp.peso : R.rp ? R.rp.mostrar_peso !== false : true, visual: R.vis[vk] || null };
}
let rvLiveT = null;
function rvLive() { const el = $("#rvlive"); if (!el || !RV.m || !RV.m.base) return; try { el.innerHTML = `<div class="rp">${reportHTML(rvRepSync())}</div>`; } catch (er) { console.warn("live", er); } }
async function rvBase() { const R = RV.m; if (!R.base) { try { R.base = await autoReport(R.cid, R.fin); } catch (er) { console.warn("autoReport", er); R.base = {}; } } return R.base; }
async function rvReporte() {
  const R = RV.m, M = R.mesa; const base = await rvBase(); const rp = M.rep || {}; const off = new Set(rp.off || []);
  const L = rvListas(); RV_SECS.forEach(([k]) => { if (off.has(k)) L[k] = []; });
  const kpis = {}; Object.entries(base.kpis || {}).forEach(([k, v]) => { if (!off.has("kpi:" + k)) kpis[k] = v; }); (rp.kpiExtra || []).filter(x => x.l && x.v).forEach(x => { kpis[x.l] = { valor: x.v, nota: x.n || "" }; });
  const rep = { client_id: R.cid, fecha: R.fin, semana: base.semana || (R.rp && R.rp.semana) || "", titular: M.titular || rvTitular(), kpis, logros: L.logros, mejorar: L.mejorar, tener_en_cuenta: L.tener_en_cuenta, foco: L.foco, mensaje: off.has("mensaje") ? "" : M.mensaje, mostrar_peso: rp.peso != null ? rp.peso : R.rp ? R.rp.mostrar_peso !== false : true, video_url: rp.video != null ? rp.video : (R.rp && R.rp.video_url) || null, publicado: true, publicado_en: new Date().toISOString(), autor: M.autor === "ia" ? "claude" : "adrian" };
  const ocu = rp.ocultar || ((R.rp && R.rp.visual) || {}).ocultar || [];
  try { rep.visual = await repVisual(R.cid, R.fin, ocu); } catch (er) { console.warn("visual", er); }
  return rep;
}
// Aplica a la programación real de la semana siguiente todo lo marcado en la revisión (al guardar y al publicar)
async function rvAplicarSemana() {
  const R = RV.m, M = R.mesa;
  const porA = {}; rvCambios().forEach(it => { (porA[it.nx.aid] = porA[it.nx.aid] || []).push(it); });
  for (const a of R.nas) { const its = porA[a.id] || []; if (!its.length && !a._nuevo && !M.orden[a.id]) continue; const cont = JSON.parse(JSON.stringify(a.contenido || {})); cont.ejercicios = cont.ejercicios || [];
    const tok = new Map(); cont.ejercicios.forEach((e2, ei) => { const it3 = R.items.find(i => !i.nuevo && i.nx && i.nx.aid === a.id && i.nx.ei === ei); tok.set(it3 ? it3.key : 'ei:' + ei, e2); });
    its.filter(it => it.nuevo).forEach(it => { cont.ejercicios.push(JSON.parse(JSON.stringify(it.nE))); it.nx.ei = cont.ejercicios.length - 1; tok.set(it.key, cont.ejercicios[it.nx.ei]); });
    const fuera = its.filter(it => M.quitar[it.key]).map(it => cont.ejercicios[it.nx.ei]);
    its.filter(it => !M.quitar[it.key]).forEach(it => rvAplicaEj(it, cont.ejercicios[it.nx.ei])); cont.ejercicios = cont.ejercicios.filter(e => !fuera.includes(e));
    if (M.orden[a.id]) { const ord = M.orden[a.id].map(t => tok.get(t)).filter(e => e && cont.ejercicios.includes(e)); cont.ejercicios = [...ord, ...cont.ejercicios.filter(e => !ord.includes(e))]; }
    if (M.orden[a.id] || fuera.length || its.some(it => it.nuevo)) { const lt = rvLetras(cont.ejercicios.map(e => e.bloque)); cont.ejercicios.forEach((e, n) => { if (lt[n] != null && lt[n] !== "") e.bloque = lt[n]; }); }
    if (a._nuevo) { const { id: _i, _nuevo, ...row } = a; await q(sb.from("assignments").insert({ ...row, id: uid(), contenido: cont })); } else await q(sb.from("assignments").update({ contenido: cont }).eq("id", a.id)); a.contenido = cont; }
}
// Resumen legible de los cambios para que lo lean los chats de Claude (reviews.datos.cambios)
function rvCambiosTxt() {
  const R = RV.m, M = R.mesa; const out = [];
  rvCambios().forEach(it => { const d = R.nas.find(n => n.id === it.nx.aid); const dia = d ? `${d.titulo || "Entreno"} (${d.fecha})` : "";
    const qu = it.nuevo ? "Añadido" : M.quitar[it.key] ? "Quitado" : M.cambio[it.key] ? `Sustituido por ${M.cambio[it.key]}` : it.hasKg && M.dec[it.key] === "sube" ? (it.asist ? "Menos ayuda" : "Sube carga") : it.hasKg && M.dec[it.key] === "baja" ? (it.asist ? "Más ayuda" : "Baja carga") : "Editado";
    out.push(`${dia} · ${it.e.nombre} · ${qu}${M.quitar[it.key] ? "" : " · " + rvNota(it)}${M.nc[it.key] ? ` · nota al cliente: ${M.nc[it.key]}` : ""}`); });
  Object.keys(M.orden || {}).forEach(aid => { const d = R.nas.find(n => n.id === aid); if (d) out.push(`${d.titulo || "Entreno"} (${d.fecha}) · orden de ejercicios cambiado`); });
  Object.keys(M.copia || {}).forEach(aid => { const a = (R.items.find(i => i.a.id === aid) || {}).a; if (a) out.push(`${a.titulo} (${addDays(a.fecha, 7)}) · programado igual que esta semana`); });
  return out;
}
async function rvGuardar(pub, btn) {
  const R = RV.m, M = R.mesa; const bs = [...document.querySelectorAll(".rvfoot .btn")]; bs.forEach(x => x.disabled = true); const lbl = btn.textContent; btn.textContent = pub ? "Publicando…" : "Guardando…";
  try {
    if (!M.msgMan) M.mensaje = rvMensaje(); if (!M.anaMan) M.analisis = rvAnalisis(); if (M.titular == null) M.titular = rvTitular();
    const cambios = rvCambiosTxt(); const hubo = cambios.length > 0;
    // 1) la semana siguiente del cliente se cambia de verdad
    await rvAplicarSemana();
    // lo ya aplicado deja de ser pendiente: los ejercicios añadidos, quitados, el orden y los días copiados ya están en su programación
    const prev = (R.rv && R.rv.datos) || {}; const hist = [...(prev.cambios_hist || [])]; if (hubo) hist.push({ en: new Date().toISOString(), por: "adrian", cambios });
    M.add = {}; M.quitar = {}; M.orden = {}; M.copia = {};
    const id = (R.rv && R.rv.id) || `${R.cid}-${R.fin}`; const datos = { ...prev, mesa: M, cambios: hubo ? cambios : (prev.cambios || []), cambios_hist: hist.slice(-20), aplicado_en: new Date().toISOString() };
    const row = { id, client_id: R.cid, fecha: R.fin, datos, analisis: M.analisis, mensaje: M.mensaje, estado: pub ? "publicada" : "borrador", updated_at: new Date().toISOString() };
    if (R.rv) await q(sb.from("reviews").update(row).eq("id", id)); else await q(sb.from("reviews").insert(row)); R.rv = { ...(R.rv || {}), ...row };
    if (pub) {
      // 2) informe para el cliente
      const rep = await rvReporte();
      if (R.rp) await q(sb.from("reports").update(rep).eq("id", R.rp.id)); else await q(sb.from("reports").insert({ id: `${R.cid}-${R.fin}`, ...rep }));
      toast(`Publicada: ${R.c.nombre.split(" ")[0]} ya la tiene`); RV.m = null; location.hash = "rev"; return;
    }
    toast(hubo ? "Guardado y aplicado a su semana que viene" : "Borrador guardado");
    RV.keep = { cid: R.cid, mesa: M, tab: R.tab, dia: R.dia }; const y = window.scrollY; await viewRevCli(R.cid); window.scrollTo(0, y);
  } catch (er) { bs.forEach(x => x.disabled = false); btn.textContent = lbl; toast(errMsg(er)); }
}

// Ejercicios añadidos en la revisión: se muestran como uno más del día y se crean al publicar
function rvSyncAdd() {
  const R = RV.m, M = R.mesa; R.items = R.items.filter(i => !i.nuevo);
  Object.entries(M.add || {}).forEach(([aid, xs]) => { const its = R.items.filter(i => i.a.id === aid); if (!its.length) return; const a = its[0].a;
    const nAid = (its.find(i => i.nx) || {}).nx?.aid || (M.copia[aid] ? "nuevo-" + aid : null); if (!nAid) return;
    xs.forEach(x => { const key = "add|" + x.id; const lx = (S.lib.ex || []).find(y => tKey(y.nombre) === tKey(x.nombre));
      const nE = { nombre: x.nombre, cols: ["kg", "rir"], series: [1, 2, 3].map(() => ({ tipo: "normal", reps: "8–10", rir: "2", desc: "2'" })), descanso: "2'", notas: "", video: (lx && lx.video_url) || "", prog: "" };
      if (!M.dec[key]) M.dec[key] = "igual";
      R.items.push({ key, a, e: nE, ei: -1, done: [], cmp: [], baseSets: [], cols: nE.cols, hasKg: false, base: null, inc: 2.5, st: "nuevo", sug: "igual", nx: { aid: nAid, ei: null }, nE, test: false, nuevo: true, addId: x.id }); }); });
}
function rvPicker(modo, k, aid) {
  const R = RV.m; R.pk = { modo, k, a: aid }; const it = k ? rvGetIt(k) : null; const lib = S.lib.ex || [];
  const ref = it ? lib.find(x => tKey(x.nombre) === tKey(it.e.nombre)) : null; const g = ref && ref.grupo ? tKey(ref.grupo) : "";
  const pinta = (qv) => { const t = tKey(qv || ""); const hits = lib.filter(x => !t || tKey(x.nombre).includes(t)); const par = !t && g ? lib.filter(x => tKey(x.grupo || "") === g && (!it || tKey(x.nombre) !== tKey(it.e.nombre))).slice(0, 12) : [];
    const b = x => `<button class="rvpk" data-rv="pick" data-n="${esc(x.nombre)}"><b>${esc(x.nombre)}</b>${x.grupo || x.material ? `<small>${esc([x.grupo, x.material].filter(Boolean).join(" · "))}</small>` : ""}</button>`;
    return (t && !lib.some(x => tKey(x.nombre) === t) ? `<button class="rvpk nw" data-rv="pick" data-n="${esc(qv.trim())}"><b>Usar «${esc(qv.trim())}»</b><small>No está en tu biblioteca</small></button>` : "")
      + (par.length ? `<h4 class="rvpkh">Del mismo grupo</h4>${par.map(b).join("")}<h4 class="rvpkh">Todos</h4>` : "") + hits.slice(0, 80).map(b).join("") + (hits.length > 80 ? `<p class="tiny muted">Escribe para ver más.</p>` : ""); };
  sheet(`<h2 style="margin:0 0 10px">${modo === "sus" ? "Sustituir " + esc(it.e.nombre) : "Añadir ejercicio"}</h2><input type="search" id="rvq" placeholder="Buscar ejercicio" autocomplete="off" style="width:100%"><div class="rvpkl" id="rvpkl">${pinta("")}</div>`, "rvpks");
  const inp = $("#rvq"); inp.addEventListener("input", () => { $("#rvpkl").innerHTML = pinta(inp.value); });
  if (!lib.length) exLib().then(() => { $("#rvpkl") && ($("#rvpkl").innerHTML = pinta(inp.value)); }).catch(() => { });
}

// Vista de la semana siguiente completa, con los cambios de la revisión ya aplicados (13/12/2026)
function rvProxima() {
  const R = RV.m, M = R.mesa; const full = !!R.proxFull; R.proxOpen = R.proxOpen || new Set();
  const dias = [...R.nas].sort((a, b) => a.fecha.localeCompare(b.fecha) || (a.orden || 0) - (b.orden || 0));
  if (!dias.length) return `<div class="empty">La semana que viene aún no tiene entrenos. En «Entrenos», cada día tiene el botón «Programar igual».</div>`;
  const serieTxt = (x, kv) => [pTipo(x.tipo || "normal"), kv != null ? fmt(kv, 2) + " kg" : "", x.reps ? (x.reps + udS(x.ud)) : "", rvEfTxt ? (x.ef !== undefined ? rvEfTxt(x) : (x.rir ? "RIR " + x.rir : x.rpe ? "RPE " + x.rpe : "")) : "", x.desc ? "desc. " + x.desc : ""].filter(Boolean).join(" · ");
  const tot = { ej: 0, series: 0 };
  const body = dias.map(a => {
    const exs = ((a.contenido || {}).ejercicios || []).map((e, ei) => ({ e, ei, it: R.items.find(i => !i.nuevo && i.nx && i.nx.aid === a.id && i.nx.ei === ei) }));
    R.items.filter(i => i.nuevo && i.nx && i.nx.aid === a.id).forEach(it => exs.push({ e: it.nE, ei: -1, it }));
    const ordT = rvOrden(a.id, exs.map(z => z.it ? z.it.key : 'ei:' + z.ei)); exs.sort((p1, p2) => ordT.indexOf(p1.it ? p1.it.key : 'ei:' + p1.ei) - ordT.indexOf(p2.it ? p2.it.key : 'ei:' + p2.ei));
    { const vivos = exs.filter(z => !(z.it && M.quitar[z.it.key])); const lt = rvLetras(vivos.map(z => (z.it && (M.opt[z.it.key] || {}).bloque != null) ? M.opt[z.it.key].bloque : z.e.bloque)); vivos.forEach((z, n) => z.bl = lt[n]); }
    const filas = exs.map(({ e, ei, it }) => {
      const id = a.id + ":" + (it ? it.key : ei); const q2 = it && M.quitar[it.key]; const dec = it && M.dec[it.key];
      const tag = !it ? "" : it.nuevo ? `<i class="pt n">Nuevo</i>` : q2 ? `<i class="pt q">Quitado</i>` : M.cambio[it.key] ? `<i class="pt c">Cambiado</i>` : it.hasKg && dec === "sube" ? `<i class="pt s">${it.asist ? "Menos ayuda" : "Sube"}</i>` : it.hasKg && dec === "baja" ? `<i class="pt b">${it.asist ? "Más ayuda" : "Baja"}</i>` : (M.sets[it.key] || (M.opt[it.key] && Object.keys(M.opt[it.key]).some(k => k !== "para"))) ? `<i class="pt c">Editado</i>` : "";
      const nombre = it && M.cambio[it.key] ? M.cambio[it.key] : e.nombre; const ss = it ? rvSets(it) : (e.series || []);
      if (!q2) { tot.ej++; tot.series += ss.filter(x => !esAprox(x)).length; }
      const resumen = it ? (M.cambio[it.key] ? rvNextTxt(it).replace(/^<b>[^<]*<\/b> · /, "") : rvNextTxt(it)) : esc(notaEj(e)).replace(/(\d+(?:,\d+)?) kg/g, "<b>$1 kg</b>");
      const abierto = full || R.proxOpen.has(id);
      const det = abierto ? `<div class="pxs">${ss.map((x, j) => { const kv = it ? rvSetKg(it, ss, j) : num(x.kg); const y = it ? (() => { const z = { ...((it.nE.series || [])[j] || {}), tipo: x.tipo, reps: x.reps, ud: x.ud }; delete z.rir; delete z.rpe; if (x.ef !== "") z[x.efK] = x.ef; return z; })() : x; return `<div class="pxr${esAprox(x) || rvAp(x) ? " ap" : ""}"><em>${j + 1}</em><span>${esc([x.tipo && x.tipo !== "normal" ? pTipo(x.tipo) : "", notaSerie(y, [...((it ? it.nE : e).cols || []), ...(kv != null ? ["kg"] : [])], kv != null ? kv : undefined), x.desc ? "descanso " + notaDesc(x.desc) : ""].filter(Boolean).join(" · "))}</span></div>`; }).join("")}
        ${(it && M.nc[it.key]) ? `<div class="rvnota cl"><i>Cliente</i>${esc(M.nc[it.key])}</div>` : ""}${(it && ((M.opt[it.key] || {}).grabar ?? (it.nE || {}).grabar)) || (!it && e.grabar) ? `<div class="rvnota cam"><i>📹 Vídeo</i>Graba una serie</div>` : ""}
        ${it ? `<button class="lnkb" data-rv="prox-ir" data-k="${esc(it.key)}">Editar este ejercicio</button>` : ""}</div>` : "";
      const tk2 = it ? it.key : "ei:" + ei; return `<div class="pxe${q2 ? " out" : ""}"><span class="rvmv v"><button data-rv="mv" data-a="${esc(a.id)}" data-t="${esc(tk2)}" data-s="-1" aria-label="Subir">↑</button><button data-rv="mv" data-a="${esc(a.id)}" data-t="${esc(tk2)}" data-s="1" aria-label="Bajar">↓</button></span><button class="pxh" data-rv="prox-ex" data-id="${esc(id)}" aria-expanded="${abierto}"><span class="pxn">${(exs.find(z => z.e === e) || {}).bl ? `<em>${esc(exs.find(z => z.e === e).bl)}</em>` : ""}<b>${esc(nombre)}</b>${tag}</span><span class="pxsum">${resumen}</span></button>${det}</div>`;
    }).join("");
    return `<section class="pxd"><div class="pxdh"><b>${esc(a.titulo || "Entreno")}</b><span>${esc(cap(fdate(a.fecha, { weekday: "long", day: "numeric", month: "short" })))}${a._nuevo ? " · se crea al guardar" : ""}</span></div>${filas || `<p class="rvnx0">Sin ejercicios</p>`}</section>`;
  }).join("");
  return `<div class="pxtop"><span>${dias.length} ${dias.length === 1 ? "entreno" : "entrenos"} · ${tot.ej} ejercicios · ${tot.series} series de trabajo</span><div class="rvseg"><button class="${full ? "" : "on"}" data-rv="prox-modo" data-v="0">Resumen</button><button class="${full ? "on" : ""}" data-rv="prox-modo" data-v="1">Detalle</button></div></div>${body}`;
}

// Orden de los ejercicios de un entreno de la semana siguiente: el guardado en la revisión o el programado
function rvOrden(aid, base) { const M = RV.m.mesa; const o = (M.orden[aid] || []).filter(t => base.includes(t)); return [...o, ...base.filter(t => !o.includes(t))]; }
function rvOrdenItems(its) {
  const R = RV.m; const aid = (its.find(i => i.nx) || {}).nx?.aid; if (!aid || !R.mesa.orden[aid]) return its;
  const ord = R.mesa.orden[aid]; const pos = i => { const p2 = i.nx && i.nx.aid === aid ? ord.indexOf(i.key) : -1; return p2 < 0 ? 999 : p2; };
  return its.map((i, n) => [i, n]).sort((x, y) => pos(x[0]) - pos(y[0]) || x[1] - y[1]).map(x => x[0]);
}

// Próxima semana de un ejercicio en notación del entrenador
function rvNota(it) {
  const M = RV.m.mesa; if (!it.nE) return "";
  const ss = rvSets(it); const o = M.opt[it.key] || {}; const orig = it.nE.series || [];
  const sr = ss.map((x, j) => { const y = { ...(orig[j] || {}), tipo: x.tipo, reps: x.reps, ud: x.ud, desc: x.desc }; delete y.rir; delete y.rpe; if (x.ef !== "") y[x.efK] = x.ef; if (o.dep != null) y.dep = o.dep; return y; });
  const kgs = ss.map((x, j) => rvSetKg(it, ss, j));
  const e2 = { ...it.nE, cols: [...new Set([...(it.nE.cols || []), ...(kgs.some(v => v != null) ? ["kg"] : [])])], tempo: o.tempo ?? it.nE.tempo };
  return notaEj(e2, sr, kgs);
}

// Al reordenar, las letras de bloque (A1, A2, B…) se renumeran por posición y las superseries siguen juntas (13/12/2026)
function rvLetras(bls) {
  const re = /^([A-Za-z])(\d*)$/; const out = []; let letra = 64, prev = null, n = 0, grupo = [];
  const cierra = () => { if (grupo.length === 1 && !grupo[0].d) out[grupo[0].i] = String.fromCharCode(letra); grupo = []; };
  bls.forEach((b, i) => { const m = String(b || "").trim().match(re); if (!m) { cierra(); prev = null; out[i] = b; return; }
    const k = m[1].toUpperCase(); if (prev === k) { n++; } else { cierra(); letra++; n = 1; prev = k; }
    out[i] = String.fromCharCode(letra) + n; grupo.push({ i, d: !!m[2] }); });
  cierra(); return out;
}

// Pestaña «Informe»: qué ve el cliente, con interruptores y listas editables (13/12/2026)
function rvInformeEd() {
  const R = RV.m, M = R.mesa; M.rep = M.rep || {}; const rp = M.rep; const off = new Set(rp.off || []); const nom = esc(R.c.nombre.split(" ")[0]);
  if (!R.base) { rvBase().then(() => { if (RV.m === R && R.tab === "msg") rvRender(); }); return `<div class="empty">Preparando el informe…</div>`; }
  const sw = (k, l, on, extra = "") => `<button class="rvsw${on ? " on" : ""}" data-rv="inf-sw" data-k="${esc(k)}"${extra}><span>${esc(l)}</span><i></i></button>`;
  const peso = rp.peso != null ? rp.peso : R.rp ? R.rp.mostrar_peso !== false : true; const ocu = new Set(rp.ocultar || ((R.rp && R.rp.visual) || {}).ocultar || []);
  const kp = Object.keys(R.base.kpis || {}).filter(k => !/peso/i.test(k));
  const L = rvListas();
  const lista = (k, t) => { const its = L[k] || []; const apag = off.has(k); return `<section class="rvinf${apag ? " off" : ""}"><div class="rvinfh"><b>${esc(t)}</b>${sw(k, apag ? "Oculto" : "Se ve", !apag)}</div>
    ${apag ? "" : `${its.map((x, n) => { const p2 = splitItem(x); return `<div class="rvli"><div class="rvlit"><input data-rvc="inf-t" data-k="${k}" data-i="${n}" value="${esc(p2.t)}" placeholder="Frase corta"><input data-rvc="inf-p" data-k="${k}" data-i="${n}" value="${esc(p2.p || "")}" placeholder="Explicación (opcional)"></div><div class="rvlib"><button data-rv="inf-mv" data-k="${k}" data-i="${n}" data-s="-1" aria-label="Subir">↑</button><button data-rv="inf-del" data-k="${k}" data-i="${n}" aria-label="Quitar">×</button></div></div>`; }).join("")}
      <button class="rvadd2" data-rv="inf-add" data-k="${k}">+ Añadir</button>${rp.listas && rp.listas[k] ? `<button class="lnkb" data-rv="inf-auto" data-k="${k}">Volver a lo automático</button>` : ""}`}</section>`; };
  setTimeout(rvLive, 0);
  return `<div class="rvinfseg"><button class="${R.infVista ? "" : "on"}" data-rv="inf-vista" data-v="0">Editar</button><button class="${R.infVista ? "on" : ""}" data-rv="inf-vista" data-v="1">Vista en vivo</button></div><div class="rvinfgrid${R.infVista ? " vista" : ""}"><div class="rvinfed"><div class="f"><label>Titular</label><input data-rvc="titular" value="${esc(M.titular)}"></div>
    <section class="rvinf"><div class="rvinfh"><b>Datos de arriba</b></div><div class="rvsws">${sw("peso", "Peso medio", peso)}${kp.map(k => sw("kpi:" + k, cap(k), !off.has("kpi:" + k))).join("")}</div>
      ${(rp.kpiExtra || []).map((x, n) => `<div class="rvkx"><input data-rvc="kx" data-f="l" data-i="${n}" value="${esc(x.l || "")}" placeholder="Nombre (Pasos)"><input data-rvc="kx" data-f="v" data-i="${n}" value="${esc(x.v || "")}" placeholder="Valor (9.850)"><input data-rvc="kx" data-f="n" data-i="${n}" value="${esc(x.n || "")}" placeholder="Nota (+1.200)"><button data-rv="kx-del" data-i="${n}" aria-label="Quitar dato">×</button></div>`).join("")}
      <div class="rvkxq">${["Pasos", "Cintura", "Récord", "Sesiones de tatami", "Minutos de cardio"].map(l => `<button data-rv="kx-add" data-l="${l}">+ ${l}</button>`).join("")}<button data-rv="kx-add" data-l="">+ Otro</button></div></section>
    <section class="rvinf"><div class="rvinfh"><b>Bloques visuales</b></div><div class="rvsws">${RV_BLOQ.map(([k, l]) => sw("vis:" + k, l.replace(/ \(.*\)/, ""), !ocu.has(k))).join("")}</div></section>
    ${RV_SECS.map(([k, t]) => lista(k, t)).join("")}
    <section class="rvinf${off.has("mensaje") ? " off" : ""}"><div class="rvinfh"><b>Mensaje para ${nom}</b>${sw("mensaje", off.has("mensaje") ? "Oculto" : "Se ve", !off.has("mensaje"))}</div>
      ${off.has("mensaje") ? "" : `${M.msgMan ? `<button class="lnkb" data-rv="rehacer" data-w="msg">Rehacer con lo marcado</button>` : ""}<textarea data-rvc="mensaje" rows="7">${esc(M.mensaje)}</textarea>`}</section>
    <section class="rvinf"><div class="rvinfh"><b>Vídeo para ${nom}</b><small>opcional</small></div><input data-rvc="inf-video" type="url" inputmode="url" value="${esc(rp.video != null ? rp.video : (R.rp && R.rp.video_url) || "")}" placeholder="Enlace de YouTube, Loom, Drive…"></section>
    <section class="rvinf priv"><div class="rvinfh"><b>Análisis</b><i class="rvpriv">Solo tú</i></div>${M.anaMan ? `<button class="lnkb" data-rv="rehacer" data-w="ana">Rehacer con lo marcado</button>` : ""}<textarea data-rvc="analisis" rows="10">${esc(M.analisis)}</textarea></section>
    <button class="btn block rvverb" data-rv="ver">Ver cómo le queda a ${nom}</button>
    ${R.rp && R.rp.publicado ? `<p class="tiny muted">Ya enviada ${esc(relTime(R.rp.publicado_en))}. Si publicas de nuevo, se actualiza la que ya tiene.</p>` : ""}</div>
    <aside class="rvliveb"><p class="rvlivet">Así lo verá ${nom}</p><div id="rvlive" class="rvlive"><div class="empty">Preparando…</div></div></aside></div>`;
}
function rvListaEd(k) { const M = RV.m.mesa; M.rep = M.rep || {}; M.rep.listas = M.rep.listas || {}; if (!M.rep.listas[k]) M.rep.listas[k] = [...(rvListas()[k] || [])]; return M.rep.listas[k]; }

/* ================= Objetivos y tests de cada mesociclo (17/12/2026) =================
   Regla de Adrián: cada mesociclo tiene objetivos, y cada objetivo se mide con un test de inicio y un re-test
   al final, para saber si se ha cumplido. Esta función dice qué falta en un bloque. */
function blqActual(pl, c, t = today(), margen = 0) {
  const MZ = ((c && c.ficha) || {}).mesos || []; const bl = ((pl && pl.bloques) || []).map((b, i) => ({ ...b, ...(MZ[i] || {}), _i: i }));
  const rango = b => { const ws = b.semanas || []; return [ws.length ? ws[0].inicio : b.inicio, ws.length ? ws[ws.length - 1].fin : b.fin]; };
  return bl.find(b => { const [i, f] = rango(b); return i && f && i <= addDays(t, margen) && t <= f; }) || null;
}
const SMART_L = [["S", "Específico", "Qué variable exacta: ejercicio, test o medida"], ["M", "Medible", "Meta con número y unidad o ligada a un test"], ["A", "Alcanzable", "Lo has valorado realista para su nivel y el plazo"], ["R", "Relevante", "Sale de un déficit o de lo que el cliente quiere"], ["T", "Temporal", "Fecha límite dentro del bloque"]];
function smartObj(o, b) {
  const tk = ((b && b.tests) || []).filter(x => x.nombre); const tq = o.ref && tk.find(x => tKey(x.nombre) === tKey(o.ref));
  const ws = (b && b.semanas) || []; const fin = ws.length ? ws[ws.length - 1].fin : b && b.fin;
  const meta = num(o.meta) != null ? num(o.meta) : tq ? num(String(tq.meta || "").replace(",", ".").replace(/[^\d.\-]/g, "")) : null;
  const fecha = o.fecha || (tq && tq.f_fin) || "";
  const r = { S: !!(String(o.texto || "").trim().length >= 12 && String(o.ref || "").trim()), M: meta != null && !!(o.ref || o.unidad), A: o.alcanzable === true || o.alcanzable === "1", R: !!String(o.deficit || "").trim(), T: !!fecha && (!fin || fecha <= addDays(fin, 3)) };
  r.falta = SMART_L.filter(([k]) => !r[k]).map(([, n]) => n); r.ok = !r.falta.length;
  const i0 = num(o.inicial), sw = tq ? num(String(tq.swc || "").replace(",", ".")) : null;
  r.bajoSwc = i0 != null && meta != null && sw != null && sw > 0 && Math.abs(meta - i0) < sw;
  return r;
}
function smartChips(r) { return `<span class="smc">${SMART_L.map(([k, n, h]) => `<i class="${r[k] ? "ok" : ""}" title="${esc(n + ": " + h)}">${k}</i>`).join("")}</span>`; }
document.addEventListener("input", e => { const f = e.target.closest && e.target.closest('#f-mz[data-k="obj"]'); if (!f) return; const r = e.target.closest("[data-mzr]"); if (!r) return; const v = n => { const x = r.querySelector(`[name="${n}"]`); return x ? (x.type === "checkbox" ? x.checked : x.value.trim()) : ""; };
  const o = { texto: v("texto"), ref: v("ref"), unidad: v("unidad"), meta: v("meta").replace(",", "."), inicial: v("inicial").replace(",", "."), fecha: v("fecha"), deficit: v("deficit"), alcanzable: v("alcanzable") };
  const sm = smartObj(o, (S.mz && (S.coach.pl.bloques || [])[S.mz.i]) || {}); const box = r.querySelector("[data-smart]"); if (box) box.innerHTML = smartChips(sm) + `<span class="tiny muted">${sm.ok ? "Objetivo SMART ✓" : "Falta " + esc(sm.falta.join(", ").toLowerCase())}</span>`; });
document.addEventListener("change", e => { if (e.target.name === "alcanzable" && e.target.closest('#f-mz[data-k="obj"]')) e.target.dispatchEvent(new Event("input", { bubbles: true })); });
function objFaltas(b, ctx) {
  // ctx: { as: asignaciones del cliente (fecha, tipo), ts: filas de «tests» del cliente, t: hoy }
  const t = ctx.t || today(); const out = []; if (!b) return out;
  const ws = b.semanas || []; const fin = ws.length ? ws[ws.length - 1].fin : b.fin; const ini = ws.length ? ws[0].inicio : b.inicio;
  const ob = b.objetivos || [], tk = (b.tests || []).filter(x => x.nombre);
  const nom = b.nombre || "Mesociclo";
  if (!ob.length) out.push({ k: "bad", t: "Mesociclo sin objetivos", s: `${nom}: ponle el objetivo principal y los secundarios` });
  if (!tk.length) out.push({ k: "bad", t: "Mesociclo sin tests", s: `${nom}: falta el test de inicio y el re-test de cada objetivo` });
  const tsK = (n, a, z) => (ctx.ts || []).filter(x => tKey(x.nombre) === tKey(n) && (!a || x.fecha >= a) && (!z || x.fecha <= z));
  const hayDia = f => (ctx.as || []).some(a => a.fecha === f && !["formulario", "peso", "nota"].includes(a.tipo));
  ob.forEach(o => {
    const txt = (o.texto || o.ref || "Objetivo").slice(0, 70);
    const sm = smartObj(o, b); if (!sm.ok) out.push({ k: "warn", t: "Objetivo no SMART", s: `${txt} · falta ${sm.falta.join(", ").toLowerCase()}` });
    if (sm.bajoSwc) out.push({ k: "warn", t: "La meta no supera el cambio mínimo", s: `${txt} · con ese cambio no se distingue una mejora real` });
    if (o.fuente === "test" && o.ref && !tk.some(x => tKey(x.nombre) === tKey(o.ref))) out.push({ k: "warn", t: "Objetivo sin test que lo mida", s: txt });
  });
  tk.forEach(x => {
    const n = x.nombre.slice(0, 60); const o = ob.find(y => y.ref && tKey(y.ref) === tKey(x.nombre)) || ob.find(y => y.ref && tKey(x.nombre).includes(tKey(y.ref)));
    const e1 = /^e1rm/i.test(x.nombre) || (o && o.fuente === "e1rm") || /per[ií]metro|medida|peso medio|adherencia/i.test(x.nombre);
    if (!x.f_ini || !x.f_fin) { out.push({ k: "warn", t: !x.f_ini ? "Test sin fecha de inicio" : "Test sin fecha de re-test", s: n }); }
    if (x.f_ini && !e1 && !hayDia(x.f_ini) && x.f_ini >= addDays(t, -3)) out.push({ k: "warn", t: "Test de inicio sin programar", s: `${n} · ${fdate(x.f_ini, { day: "numeric", month: "short" })}` });
    if (x.f_fin && !e1 && !hayDia(x.f_fin) && x.f_fin >= t) out.push({ k: "warn", t: "Re-test sin programar", s: `${n} · ${fdate(x.f_fin, { day: "numeric", month: "short" })}` });
    const tieneIni = e1 || (o && o.inicial != null && o.inicial !== "") || tsK(x.nombre, addDays(x.f_ini || ini, -10), addDays(x.f_ini || ini, 10)).length;
    if (x.f_ini && x.f_ini < t && !tieneIni) out.push({ k: "warn", t: "Falta el resultado del test de inicio", s: n });
    const tieneFin = (o && (o.fuente === "e1rm" || (o.actual != null && o.actual !== "" && o.fuente === "manual" && x.f_fin && t > x.f_fin))) || tsK(x.nombre, addDays(x.f_fin || fin, -7), null).length;
    if (x.f_fin && x.f_fin < t && !tieneFin) out.push({ k: "bad", t: "Re-test sin hacer o sin apuntar", s: `${n} · era el ${fdate(x.f_fin, { day: "numeric", month: "short" })}` });
  });
  if (fin && daysBetween(t, fin) <= 7 && daysBetween(t, fin) >= 0 && tk.some(x => x.f_fin && x.f_fin > fin)) out.push({ k: "warn", t: "Re-test después del final del bloque", s: nom });
  return out;
}
