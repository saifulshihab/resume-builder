/**
 * The in-chat preview card (an MCP Apps "view") shown under a show_resume
 * call in Claude, ChatGPT and other hosts that support MCP Apps. The host
 * renders this HTML in a sandboxed iframe and sends it the tool result; the
 * card shows the tailored resume and an "Open in Resume Builder" button that
 * asks the host to open the link, so the AI never has to retype it.
 *
 * Self-contained on purpose: inline CSS and a small script speaking the MCP
 * Apps protocol (JSON-RPC over postMessage, spec 2026-01-26:
 * https://github.com/modelcontextprotocol/ext-apps), with no bundle, fonts or
 * network requests, so the host's sandbox needs no CSP exceptions. The resume
 * HTML itself is built and escaped on the server (`resume-html.ts`).
 */
import { SITE_NAME } from "@/lib/site";

export const PREVIEW_URI = "ui://resume-builder/preview.html";
/** MCP Apps' MIME type for views. */
export const PREVIEW_MIME_TYPE = "text/html;profile=mcp-app";
/** Key in the tool result's `_meta` (seen by the view, not the model). */
export const PREVIEW_META_KEY = "resume-builder/preview";

export interface PreviewMeta {
  /** The resume as escaped HTML. */
  html: string;
  /** Titles of hidden sections, which the preview leaves out. */
  hidden: string[];
}

const STYLES = `
:root { color-scheme: light; --bg: #ffffff; --fg: #1c1917; --muted: #6b6560; --line: #e7e5e4;
  --sunken: #f5f5f4; --button: #1c1917; --button-fg: #ffffff; --error: #b91c1c; }
:root[data-theme="dark"] { color-scheme: dark; --bg: #1f1e1d; --fg: #f5f5f4; --muted: #a8a29e;
  --line: #3a3836; --sunken: #2a2826; --button: #f5f5f4; --button-fg: #1c1917; --error: #f87171; }
* { box-sizing: border-box; }
html, body { margin: 0; background: transparent; }
body { font: 14px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: var(--fg); }
.card { background: var(--bg); padding: 14px; display: flex; flex-direction: column; gap: 10px; }
.bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.label { margin: 0; font-size: 12px; color: var(--muted); }
.name { margin: 0; font-weight: 600; }
button { font: inherit; font-weight: 600; border: 0; border-radius: 8px; padding: 8px 14px; cursor: pointer;
  background: var(--button); color: var(--button-fg); }
button:disabled { opacity: .5; cursor: default; }
button:focus-visible { outline: 2px solid var(--muted); outline-offset: 2px; }
#ready:not([hidden]) { display: flex; flex-direction: column; gap: 8px; }
.note { margin: 0; font-size: 12px; color: var(--muted); }
.note:empty, .status:empty { display: none; }
.status { margin: 0; font-size: 13px; }
.status.error { color: var(--error); }
.frame { background: var(--sunken); border: 1px solid var(--line); border-radius: 10px; padding: 12px;
  max-height: 440px; overflow: auto; }
.paper { --accent: #1c1917; background: #fff; color: #222; max-width: 640px; margin: 0 auto;
  padding: 28px 32px; box-shadow: 0 1px 3px rgba(0,0,0,.12); font-size: 11.5px; line-height: 1.45; }
.paper header { text-align: center; margin-bottom: 10px; }
.paper .name { font-size: 20px; color: var(--accent); margin: 0; }
.paper h1 { margin: 0; font-size: 20px; color: var(--accent); }
.paper .title { margin: 2px 0 0; font-size: 12.5px; color: #444; }
.paper .contacts { margin: 4px 0 0; color: #555; font-size: 10.5px; }
.paper h2 { font-size: 12.5px; color: var(--accent); margin: 12px 0 6px; padding-bottom: 2px;
  border-bottom: 1px solid #d6d3d1; text-transform: uppercase; letter-spacing: .03em; }
.paper p { margin: 0; }
.paper .entry { margin-bottom: 7px; }
.paper .row { display: flex; justify-content: space-between; gap: 12px; }
.paper .entry-title { font-weight: 600; color: #111; }
.paper .entry-subtitle { color: #444; }
.paper .aside { color: #666; white-space: nowrap; }
.paper .url { color: #555; }
.paper ul { margin: 2px 0 0; padding-left: 16px; }
.paper .description p + p, .paper .description p + ul, .paper .description ul + p { margin-top: 2px; }
.paper .skills { margin-bottom: 2px; }
`;

/**
 * The view's script. Plain JS in a string: it runs inside the host's iframe,
 * not in this app. Handles: the ui/initialize handshake, tool-result (render),
 * host-context-changed (theme), requests from the host such as
 * ui/resource-teardown (answered with an empty result), size changes, and
 * ui/open-link for the button.
 */
const SCRIPT = `
const META_KEY = ${JSON.stringify(PREVIEW_META_KEY)};
const $ = (id) => document.getElementById(id);
let nextId = 1;
const pending = new Map();
let url = "";

function send(message) { window.parent.postMessage({ jsonrpc: "2.0", ...message }, "*"); }
function request(method, params) {
  const id = nextId++;
  send({ id, method, params });
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}
function notify(method, params) { send({ method, params }); }

function setStatus(text, isError) {
  const el = $("status");
  el.textContent = text;
  el.className = isError ? "status error" : "status";
}

function applyContext(context) {
  if (context && context.theme) document.documentElement.dataset.theme = context.theme;
}

function render(result) {
  const preview = result && result._meta && result._meta[META_KEY];
  const structured = (result && result.structuredContent) || {};
  if (!result || result.isError || !preview || !structured.url) {
    const text = result && Array.isArray(result.content) && result.content[0] && result.content[0].text;
    setStatus(text || "The resume couldn't be prepared.", true);
    return;
  }
  url = structured.url;
  $("name").textContent = structured.name || "Tailored resume";
  $("paper").innerHTML = preview.html; // Built and escaped on the server.
  $("hidden").textContent = preview.hidden.length
    ? "Hidden sections (kept, not shown): " + preview.hidden.join(", ")
    : "";
  $("open").disabled = false;
  $("ready").hidden = false;
  setStatus("", false);
}

window.addEventListener("message", (event) => {
  if (event.source !== window.parent) return;
  const message = event.data;
  if (!message || message.jsonrpc !== "2.0") return;
  if (message.method === undefined && message.id !== undefined) {
    const call = pending.get(message.id);
    if (!call) return;
    pending.delete(message.id);
    if (message.error) call.reject(message.error); else call.resolve(message.result);
    return;
  }
  if (message.id !== undefined) {
    // A request from the host (teardown, ping): nothing to clean up.
    send({ id: message.id, result: {} });
    return;
  }
  if (message.method === "ui/notifications/tool-result") render(message.params);
  else if (message.method === "ui/notifications/host-context-changed") applyContext(message.params);
  else if (message.method === "ui/notifications/tool-cancelled") setStatus("Cancelled.", true);
});

$("open").addEventListener("click", () => {
  if (!url) return;
  request("ui/open-link", { url }).then(
    (result) => { if (result && result.isError) setStatus("Couldn't open it from here. Use the link in the reply instead.", true); },
    () => setStatus("Couldn't open it from here. Use the link in the reply instead.", true)
  );
});

new ResizeObserver(() => {
  notify("ui/notifications/size-changed", { height: Math.ceil(document.documentElement.scrollHeight) });
}).observe(document.documentElement);

request("ui/initialize", {
  appInfo: { name: "resume-builder-preview", version: "1.0.0" },
  appCapabilities: {},
  protocolVersion: "2026-01-26",
}).then((result) => {
  applyContext(result && result.hostContext);
  notify("ui/notifications/initialized", {});
}, () => setStatus("This chat app couldn't start the preview. Use the link in the reply.", true));
`;

export const PREVIEW_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tailored resume</title>
<style>${STYLES}</style>
</head>
<body>
<div class="card">
  <div class="bar">
    <div>
      <p class="label">Tailored resume</p>
      <p class="name" id="name">Preparing…</p>
    </div>
    <button type="button" id="open" disabled>Open in ${SITE_NAME}</button>
  </div>
  <p class="status" id="status" role="status"></p>
  <div id="ready" hidden>
    <p class="note">Opens in your browser and asks whether to add it as a new resume or replace one of yours.</p>
    <p class="note" id="hidden"></p>
    <div class="frame"><div id="paper"></div></div>
  </div>
</div>
<script>${SCRIPT}</script>
</body>
</html>`;
