/* Supabase data layer (REST + auth). No SDK needed: plain fetch works on
   both the server and the browser. Keys are the public publishable ones. */
import { CONFIG } from "./config";

const URL_BASE = CONFIG.SUPABASE_URL;
const KEY = CONFIG.SUPABASE_KEY;
const SESSION_KEY = "fz_session_v2";

export const DB_ON = Boolean(URL_BASE && KEY);

function headers(token, extra) {
  return {
    apikey: KEY,
    Authorization: "Bearer " + (token || KEY),
    ...(extra || {}),
  };
}

async function read(res) {
  const text = await res.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  if (!res.ok) {
    const err = new Error(
      (body && (body.message || body.error_description || body.msg)) || `HTTP ${res.status}`
    );
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body;
}

function api(path, { method = "GET", token, body, headers: h } = {}) {
  const init = { method, headers: headers(token, h) };
  if (body !== undefined) {
    init.headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(body);
  }
  return fetch(URL_BASE + path, init).then(read);
}

/* ------------------------------- products ------------------------------- */

export function mapProduct(r) {
  return {
    id: r.id,
    cats: [r.category],
    category: r.category,
    price: r.price,
    oldPrice: r.old_price || null,
    sizes: r.size_kind || "adult",
    sizeList: Array.isArray(r.sizes) ? r.sizes : [],
    colors: Array.isArray(r.colors) ? r.colors : [],
    stock: r.stock ?? 0,
    isNew: !!r.is_new,
    isBest: !!r.is_best,
    photos: Array.isArray(r.photos) ? r.photos : [],
    name: { ar: r.name_ar || "", fr: r.name_fr || "", en: r.name_en || "" },
    desc: { ar: r.desc_ar || "", fr: r.desc_fr || "", en: r.desc_en || "" },
    available: r.available !== false,
    position: r.position || 0,
    raw: r,
  };
}

export async function getProducts() {
  if (!DB_ON) return [];
  try {
    const res = await fetch(
      URL_BASE + "/rest/v1/fz_products?select=*&order=position.asc,created_at.asc",
      { headers: headers(), cache: "no-store" }
    );
    if (!res.ok) return [];
    const rows = await res.json();
    return rows.map(mapProduct);
  } catch {
    return [];
  }
}

export async function getAdminProducts(token) {
  return api("/rest/v1/fz_products?select=*&order=position.asc,created_at.asc", { token });
}

/* ------------------------------- settings ------------------------------- */

export const DEFAULT_SETTINGS = {
  delivery_fee: String(CONFIG.DELIVERY_FEE),
  free_from: String(CONFIG.FREE_DELIVERY_THRESHOLD),
  whatsapp_main: CONFIG.WHATSAPP_MAIN,
  whatsapp_second: CONFIG.WHATSAPP_SECOND,
  shop_open: "true",
  announcement_ar: "",
  announcement_fr: "",
  announcement_en: "",
};

export async function getSettings() {
  if (!DB_ON) return { ...DEFAULT_SETTINGS };
  try {
    const res = await fetch(URL_BASE + "/rest/v1/fz_settings?select=key,value", {
      headers: headers(),
      cache: "no-store",
    });
    if (!res.ok) return { ...DEFAULT_SETTINGS };
    const rows = await res.json();
    const map = { ...DEFAULT_SETTINGS };
    (rows || []).forEach((r) => {
      if (r.value !== null && r.value !== undefined) map[r.key] = r.value;
    });
    return map;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

/* -------------------------------- orders -------------------------------- */

export async function createOrder(order) {
  return api("/rest/v1/fz_orders", {
    method: "POST",
    body: [order],
    headers: { Prefer: "return=minimal" },
  });
}

export async function trackOrder(number, phone) {
  const body = await api("/rest/v1/rpc/fz_track", {
    method: "POST",
    body: { p_number: number, p_phone: phone },
  });
  const row = Array.isArray(body) ? body[0] : body;
  return row || null;
}

export async function getOrders(token) {
  return api("/rest/v1/fz_orders?select=*&order=created_at.desc", { token });
}

export async function patchOrder(token, id, patch) {
  return api("/rest/v1/fz_orders?id=eq." + encodeURIComponent(id), {
    method: "PATCH",
    token,
    body: patch,
    headers: { Prefer: "return=minimal" },
  });
}

/* -------------------------------- products ------------------------------ */

export async function upsertProduct(token, row) {
  return api("/rest/v1/fz_products", {
    method: "POST",
    token,
    body: [row],
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
  });
}

export async function removeProduct(token, id) {
  return api("/rest/v1/fz_products?id=eq." + encodeURIComponent(id), {
    method: "DELETE",
    token,
  });
}

export async function setProductAvailable(token, id, available) {
  return api("/rest/v1/fz_products?id=eq." + encodeURIComponent(id), {
    method: "PATCH",
    token,
    body: { available },
    headers: { Prefer: "return=minimal" },
  });
}

export async function upsertSettings(token, entries) {
  const rows = Object.entries(entries).map(([key, value]) => ({ key, value: String(value) }));
  return api("/rest/v1/fz_settings?on_conflict=key", {
    method: "POST",
    token,
    body: rows,
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
  });
}

/* -------------------------------- storage ------------------------------- */

export async function uploadPhoto(token, file) {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const path = `p/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const res = await fetch(`${URL_BASE}/storage/v1/object/fz-photos/${path}`, {
    method: "POST",
    headers: {
      apikey: KEY,
      Authorization: "Bearer " + token,
      "Content-Type": file.type || "image/jpeg",
      "x-upsert": "true",
    },
    body: file,
  });
  if (!res.ok) throw new Error("upload failed: " + (await res.text()));
  return `${URL_BASE}/storage/v1/object/public/fz-photos/${path}`;
}

/* --------------------------------- auth --------------------------------- */

export async function signIn(email, password) {
  const res = await fetch(`${URL_BASE}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.error_description || body.msg || "bad login");
    err.status = res.status;
    throw err;
  }
  const session = {
    access_token: body.access_token,
    refresh_token: body.refresh_token,
    expires_at: Date.now() + (body.expires_in || 3600) * 1000 - 30000,
    email: body.user && body.user.email,
    user_id: body.user && body.user.id,
  };
  saveSession(session);
  return session;
}

export function saveSession(session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {}
}

export function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    return s && s.access_token ? s : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {}
}

async function refreshSession(session) {
  const res = await fetch(`${URL_BASE}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: { apikey: KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: session.refresh_token }),
  });
  if (!res.ok) return null;
  const body = await res.json();
  const next = {
    ...session,
    access_token: body.access_token,
    refresh_token: body.refresh_token,
    expires_at: Date.now() + (body.expires_in || 3600) * 1000 - 30000,
  };
  saveSession(next);
  return next;
}

/** Returns a valid access token, refreshing it when needed. */
export async function ensureToken() {
  let session = loadSession();
  if (!session) return null;
  if (session.expires_at && session.expires_at < Date.now()) {
    session = await refreshSession(session);
  }
  return session ? session.access_token : null;
}

export async function signOut() {
  const session = loadSession();
  clearSession();
  if (!session) return;
  try {
    await fetch(`${URL_BASE}/auth/v1/logout`, {
      method: "POST",
      headers: { apikey: KEY, Authorization: "Bearer " + session.access_token },
    });
  } catch {}
}
