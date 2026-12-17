/**
 * A resume packed into a builder link: `/builder#import=<payload>`. Used to
 * hand a resume tailored by the user's AI assistant back to the builder.
 *
 * The payload sits after `#`, which browsers never send to the server. It is
 * `1.` followed by the JSON below, deflated and base64url-encoded. The deflate
 * format ends with a checksum, so a link that was copied wrong (an AI may
 * retype it) fails to open rather than opening damaged content.
 *
 * Everything here works in browsers and in Node (the MCP server), which both
 * have `CompressionStream`.
 */
import { parseResume } from "@/lib/resume-reducer";
import type { ResumeData } from "@/types/resume";

export const IMPORT_PARAM = "import";

const PREFIX = "1.";

/** Far above any real resume; stops a crafted link from inflating into a huge string. */
const MAX_JSON_BYTES = 1024 * 1024;
/** A real resume compresses to a few KB; longer payloads are refused before decoding. */
const MAX_PAYLOAD_LENGTH = 512 * 1024;

export interface LinkedResume {
  /** Name in the resume list, e.g. "Acme – Frontend Engineer". */
  name: string;
  resume: ResumeData;
}

export type ReadLinkResult = ({ ok: true } & LinkedResume) | { ok: false; error: string };

const DAMAGED =
  "This link is incomplete or damaged. Copy the whole link again, or ask your AI assistant for a new one.";
// Base64url never contains ".", so another "<n>." prefix is a later format.
const NEWER_VERSION =
  "This link was made by a newer version of Resume Builder. Reload the page and open the link again.";

/** The part of a link after `#import=`. */
export async function encodeResumeLink({ name, resume }: LinkedResume): Promise<string> {
  const json = JSON.stringify({ name, resume });
  const deflated = await transform(
    new TextEncoder().encode(json),
    new CompressionStream("deflate")
  );
  return PREFIX + toBase64Url(deflated);
}

/** The full builder link, e.g. for `SITE_URL`. */
export function resumeLinkUrl(origin: string, payload: string): string {
  return `${origin.replace(/\/+$/, "")}/builder#${IMPORT_PARAM}=${payload}`;
}

/** The payload in a location hash such as `#import=1.eJy…`, or null when there is none. */
export function importPayloadFromHash(hash: string): string | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  return params.get(IMPORT_PARAM);
}

/** Unpacks a payload. The resume goes through `parseResume`, like stored data and opened files. */
export async function decodeResumeLink(payload: string): Promise<ReadLinkResult> {
  const data = payload.trim();
  if (!data.startsWith(PREFIX)) {
    return { ok: false, error: /^\d+\./.test(data) ? NEWER_VERSION : DAMAGED };
  }
  if (data.length > MAX_PAYLOAD_LENGTH) return { ok: false, error: DAMAGED };

  let raw: unknown;
  try {
    const bytes = fromBase64Url(data.slice(PREFIX.length));
    const json = await transform(bytes, new DecompressionStream("deflate"), MAX_JSON_BYTES);
    raw = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(json));
  } catch {
    return { ok: false, error: DAMAGED };
  }

  if (typeof raw !== "object" || raw === null) return { ok: false, error: DAMAGED };
  const { name, resume } = raw as Record<string, unknown>;
  const parsed = parseResume(resume);
  if (!parsed) return { ok: false, error: DAMAGED };
  return { ok: true, name: typeof name === "string" ? name : "", resume: parsed };
}

/** Runs bytes through a (de)compression stream, stopping once the output passes `limit`. */
async function transform(
  input: Uint8Array<ArrayBuffer>,
  stream: CompressionStream | DecompressionStream,
  limit = Infinity
): Promise<Uint8Array<ArrayBuffer>> {
  const writer = stream.writable.getWriter();
  // Errors surface through the reader below; don't leave these unhandled.
  writer.write(input).catch(() => {});
  writer.close().catch(() => {});

  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = stream.readable.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      await reader.cancel();
      throw new Error("Output too large");
    }
    chunks.push(value);
  }

  const out = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  // In slices: spreading a large array into fromCharCode overflows the stack.
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) throw new Error("Not base64url");
  const base64 = text.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
