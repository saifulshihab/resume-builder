import { describe, expect, it } from "vitest";
import { EMPTY_RESUME, SAMPLE_RESUME } from "./resume-reducer";
import {
  decodeResumeLink,
  encodeResumeLink,
  importPayloadFromHash,
  resumeLinkUrl,
} from "./resume-link";

/** Deflates and encodes arbitrary JSON the way `encodeResumeLink` does. */
async function packRaw(value: unknown): Promise<string> {
  const stream = new Blob([JSON.stringify(value)])
    .stream()
    .pipeThrough(new CompressionStream("deflate"));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  const base64 = Buffer.from(bytes).toString("base64url");
  return `1.${base64}`;
}

describe("encodeResumeLink / decodeResumeLink", () => {
  it("round-trips a resume and its name without loss", async () => {
    const payload = await encodeResumeLink({ name: "Acme – Frontend", resume: SAMPLE_RESUME });
    expect(await decodeResumeLink(payload)).toEqual({
      ok: true,
      name: "Acme – Frontend",
      resume: SAMPLE_RESUME,
    });
  });

  it("keeps letters outside basic Latin", async () => {
    const resume = {
      ...EMPTY_RESUME,
      personalInfo: { ...EMPTY_RESUME.personalInfo, name: "Łukasz Żółć 🚀 李雷" },
    };
    const result = await decodeResumeLink(await encodeResumeLink({ name: "ł", resume }));
    expect(result.ok && result.resume.personalInfo.name).toBe("Łukasz Żółć 🚀 李雷");
  });

  it("makes a link-safe payload, shorter than the JSON", async () => {
    const payload = await encodeResumeLink({ name: "", resume: SAMPLE_RESUME });
    expect(payload).toMatch(/^1\.[A-Za-z0-9_-]+$/);
    expect(payload.length).toBeLessThan(JSON.stringify(SAMPLE_RESUME).length * 0.6);
  });

  it("refuses a link that was cut short", async () => {
    const payload = await encodeResumeLink({ name: "", resume: SAMPLE_RESUME });
    const result = await decodeResumeLink(payload.slice(0, -10));
    expect(result.ok).toBe(false);
  });

  it("refuses a link with a changed character", async () => {
    const payload = await encodeResumeLink({ name: "", resume: SAMPLE_RESUME });
    const at = Math.floor(payload.length / 2);
    const swapped = payload[at] === "A" ? "B" : "A";
    const result = await decodeResumeLink(payload.slice(0, at) + swapped + payload.slice(at + 1));
    expect(result.ok).toBe(false);
  });

  it("refuses text that isn't a payload", async () => {
    for (const payload of ["", "1.", "1.not base64!", "hello", "1.AAAA"]) {
      expect((await decodeResumeLink(payload)).ok).toBe(false);
    }
  });

  it("says when a link comes from a newer format", async () => {
    const result = await decodeResumeLink("2.abc");
    expect(result.ok === false && result.error).toMatch(/newer version/);
  });

  it("refuses valid JSON that isn't a resume", async () => {
    expect((await decodeResumeLink(await packRaw({ name: "x", resume: { a: 1 } }))).ok).toBe(false);
    expect((await decodeResumeLink(await packRaw([1, 2]))).ok).toBe(false);
  });

  it("validates the resume like stored data", async () => {
    const payload = await packRaw({
      name: 42,
      resume: {
        personalInfo: { name: "Jane", email: 7 },
        sections: [
          { type: "skills", items: [{ category: "Tools", skills: "Git" }] },
          { type: "x" },
        ],
      },
    });
    const result = await decodeResumeLink(payload);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.name).toBe("");
    expect(result.resume.personalInfo.name).toBe("Jane");
    expect(result.resume.personalInfo.email).toBe("");
    expect(result.resume.sections).toHaveLength(1);
    expect(result.resume.sections[0]).toMatchObject({ type: "skills" });
    // Ids are optional in links; parseResume makes them.
    expect(result.resume.sections[0].id).not.toBe("");
  });

  it("refuses a payload that inflates past the size limit", async () => {
    const payload = await packRaw({ name: "x".repeat(2 * 1024 * 1024), resume: EMPTY_RESUME });
    expect((await decodeResumeLink(payload)).ok).toBe(false);
  });
});

describe("importPayloadFromHash / resumeLinkUrl", () => {
  it("finds the payload in a builder link's hash", async () => {
    const payload = await encodeResumeLink({ name: "x", resume: EMPTY_RESUME });
    const url = new URL(resumeLinkUrl("https://example.com/", payload));
    expect(url.pathname).toBe("/builder");
    expect(importPayloadFromHash(url.hash)).toBe(payload);
  });

  it("returns null when the hash has no payload", () => {
    expect(importPayloadFromHash("")).toBeNull();
    expect(importPayloadFromHash("#")).toBeNull();
    expect(importPayloadFromHash("#section-3")).toBeNull();
  });
});
