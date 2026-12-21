import { describe, expect, it } from "vitest";
import { POST } from "@/app/mcp/route";
import { PREVIEW_HTML, PREVIEW_URI } from "@/lib/mcp/preview-view";
import { BUILDING_RULES, originOf } from "@/lib/mcp/server";
import { toJsonResume } from "@/lib/json-resume";
import { readResumeFile } from "@/lib/resume-file";
import { SAMPLE_RESUME } from "@/lib/resume-reducer";
import { decodeResumeLink, importPayloadFromHash } from "@/lib/resume-link";
import { getListDef, SECTION_TYPES } from "@/lib/sections";
import { TAILORING_RULES } from "@/lib/tailoring";
import type { ListSectionType, ResumeData } from "@/types/resume";

const ORIGIN = "https://preview.example.com";

/** One JSON-RPC call to the route, as a 2025-era Streamable HTTP client sends it. */
async function call(method: string, params?: unknown, body?: string) {
  const response = await POST(
    new Request(`${ORIGIN}/mcp`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        "mcp-protocol-version": "2025-06-18",
      },
      body: body ?? JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    })
  );
  const text = await response.text();
  // Answers come as one SSE "message" event, or as plain JSON.
  const data = text.match(/^data: (.*)$/m)?.[1] ?? text;
  return { status: response.status, message: JSON.parse(data) };
}

/** The resume as an AI would send it: no ids. */
const withoutIds = (resume: ResumeData) =>
  JSON.parse(JSON.stringify(resume, (k, v) => (k === "id" || k === "version" ? undefined : v)));

describe("MCP server", () => {
  it("introduces itself with the tailoring and building rules", async () => {
    const { message } = await call("initialize", {
      protocolVersion: "2025-06-18",
      capabilities: {},
      clientInfo: { name: "test", version: "1" },
    });
    expect(message.result.serverInfo.name).toBe("resume-builder");
    for (const rule of [...TAILORING_RULES, ...BUILDING_RULES]) {
      expect(message.result.instructions).toContain(rule);
    }
  });

  it("lists show_resume with every editor field in its input schema", async () => {
    const { message } = await call("tools/list");
    const tool = message.result.tools.find((t: { name: string }) => t.name === "show_resume");
    expect(tool.annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false });
    const schema = JSON.stringify(tool.inputSchema);
    for (const type of SECTION_TYPES) {
      expect(schema).toContain(`"${type}"`);
      if (type === "summary") continue;
      for (const field of getListDef(type as ListSectionType).fields) {
        expect(schema).toContain(`"${field.key}"`);
      }
    }
  });

  it("offers the preview card for show_resume (MCP Apps)", async () => {
    const { message: list } = await call("tools/list");
    const tool = list.result.tools.find((t: { name: string }) => t.name === "show_resume");
    expect(tool._meta.ui.resourceUri).toBe(PREVIEW_URI);

    const { message } = await call("resources/read", { uri: PREVIEW_URI });
    const [content] = message.result.contents;
    expect(content.mimeType).toBe("text/html;profile=mcp-app");
    expect(content.text).toBe(PREVIEW_HTML);
  });

  it("returns a builder link on the request's origin that opens the resume", async () => {
    const { message } = await call("tools/call", {
      name: "show_resume",
      arguments: { name: "Acme – Frontend", resume: withoutIds(SAMPLE_RESUME) },
    });
    const { url, name } = message.result.structuredContent;
    expect(name).toBe("Acme – Frontend");
    expect(message.result.content[0].text).toContain(url);

    const link = new URL(url);
    expect(link.origin + link.pathname).toBe(`${ORIGIN}/builder`);
    const opened = await decodeResumeLink(importPayloadFromHash(link.hash)!);
    expect(opened.ok && opened.name).toBe("Acme – Frontend");
    expect(opened.ok && withoutIds(opened.resume)).toEqual(withoutIds(SAMPLE_RESUME));
    // The preview card gets the resume as HTML; the model doesn't.
    expect(message.result._meta["resume-builder/preview"].html).toContain(
      SAMPLE_RESUME.personalInfo.name
    );
    expect(JSON.stringify(message.result.content)).not.toContain("<article");
    expect(message.result.structuredContent.problems).toEqual([]);
  });

  it("lists likely mistakes next to the link", async () => {
    const resume = withoutIds(SAMPLE_RESUME);
    resume.personalInfo.email = "";
    const { message } = await call("tools/call", {
      name: "show_resume",
      arguments: { name: "x", resume },
    });
    expect(message.result.isError).toBeFalsy();
    expect(message.result.structuredContent.problems).toEqual(["The resume has no email address."]);
    expect(message.result.content[0].text).toContain(
      "Possible mistakes in this resume:\n- The resume has no email address."
    );
  });

  it("links to the public address behind a proxy or tunnel", () => {
    const local = "http://localhost:3000/mcp";
    const behind = (headers: Record<string, string>) => originOf(new Request(local, { headers }));
    expect(behind({})).toBe("http://localhost:3000");
    expect(
      behind({ "x-forwarded-host": "abc.trycloudflare.com", "x-forwarded-proto": "https, http" })
    ).toBe("https://abc.trycloudflare.com");
    expect(behind({ host: "resume.example.org", "x-forwarded-proto": "https" })).toBe(
      "https://resume.example.org"
    );
    // A malformed host or protocol is ignored rather than put in the link.
    expect(behind({ "x-forwarded-host": "evil.com/path?x=" })).toBe("http://localhost:3000");
    expect(behind({ host: "resume.example.org", "x-forwarded-proto": "javascript" })).toBe(
      "http://localhost:3000"
    );
  });

  it("tells the AI what to fix when the resume is malformed", async () => {
    const resume = withoutIds(SAMPLE_RESUME);
    resume.sections[1].items[0].startDate = "March 2021";
    const { message } = await call("tools/call", {
      name: "show_resume",
      arguments: { name: "x", resume },
    });
    expect(message.result.isError).toBe(true);
    expect(JSON.stringify(message.result.content)).toMatch(/YYYY-MM/);
  });

  it("converts a JSON Resume into the format show_resume takes", async () => {
    const { message } = await call("tools/call", {
      name: "convert_json_resume",
      arguments: { json_resume: toJsonResume(SAMPLE_RESUME) },
    });
    const text: string = message.result.content[0].text;
    const resume = JSON.parse(text.slice(text.indexOf("{")));
    expect(resume.personalInfo).toEqual(SAMPLE_RESUME.personalInfo);
    expect(JSON.stringify(resume)).not.toContain('"id"');

    const { message: shown } = await call("tools/call", {
      name: "show_resume",
      arguments: { name: "From JSON Resume", resume },
    });
    expect(shown.result.isError).toBeFalsy();
  });

  it("refuses to convert something that isn't a JSON Resume", async () => {
    const { message } = await call("tools/call", {
      name: "convert_json_resume",
      arguments: { json_resume: { hello: "world" } },
    });
    expect(message.result.isError).toBe(true);
  });

  it.each(["resume-builder", "json-resume"] as const)(
    "attaches the resume as a %s file that the builder opens",
    async (format) => {
      const { message } = await call("tools/call", {
        name: "save_resume_file",
        arguments: { resume: withoutIds(SAMPLE_RESUME), format },
      });
      const attached = message.result.content[1];
      expect(attached.type).toBe("resource");
      expect(attached.resource.mimeType).toBe("application/json");
      expect(decodeURIComponent(attached.resource.uri)).toMatch(/Jane Doe - Resume.*\.json$/);
      const opened = readResumeFile(attached.resource.text);
      expect(opened.ok && opened.format).toBe(format);
      expect(opened.ok && opened.resume.personalInfo).toEqual(SAMPLE_RESUME.personalInfo);
    }
  );

  it("gives a tailor_resume prompt with the job posting", async () => {
    const { message } = await call("prompts/get", {
      name: "tailor_resume",
      arguments: { job_posting: "  Senior Frontend Engineer at Acme  " },
    });
    const text = message.result.messages[0].content.text;
    expect(text).toContain("show_resume");
    expect(text).toContain("## Job posting\nSenior Frontend Engineer at Acme");
  });

  it("lists both prompts", async () => {
    const { message } = await call("prompts/list");
    const names = message.result.prompts.map((p: { name: string }) => p.name);
    expect(names).toEqual(expect.arrayContaining(["tailor_resume", "build_resume"]));
  });

  it("gives a build_resume prompt, with or without a target job", async () => {
    const get = async (args: Record<string, string>) => {
      const { message } = await call("prompts/get", { name: "build_resume", arguments: args });
      return message.result.messages[0].content.text as string;
    };
    const plain = await get({});
    expect(plain).toContain("show_resume");
    for (const rule of BUILDING_RULES) expect(plain).toContain(rule);
    expect(plain).not.toContain("## The job I'm aiming for");
    expect(await get({ target_job: "  Junior data analyst  " })).toContain(
      "## The job I'm aiming for\nJunior data analyst"
    );
  });

  it("refuses oversized requests before parsing them", async () => {
    const { status } = await call("tools/call", undefined, " ".repeat(1024 * 1024 + 1));
    expect(status).toBe(413);
  });
});
