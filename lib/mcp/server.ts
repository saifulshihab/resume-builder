/**
 * The MCP server people add to Claude, ChatGPT or another assistant as a
 * connector. Their assistant does the tailoring with its own model; this
 * server only states the rules and the resume format, and turns the result
 * into a builder link (see `lib/resume-link.ts`), with a list of likely
 * mistakes. It can also convert a JSON Resume and hand back the resume as a
 * file. It stores and logs nothing.
 */
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import {
  PREVIEW_HTML,
  PREVIEW_META_KEY,
  PREVIEW_MIME_TYPE,
  PREVIEW_URI,
  type PreviewMeta,
} from "@/lib/mcp/preview-view";
import { hiddenSectionTitles, resumeToHtml } from "@/lib/mcp/resume-html";
import { resumeSchema } from "@/lib/mcp/resume-schema";
import { fromJsonResume, isJsonResume } from "@/lib/json-resume";
import { checkResume } from "@/lib/resume-checks";
import { resumeFileName, serializeResume } from "@/lib/resume-file";
import { parseResume } from "@/lib/resume-reducer";
import { encodeResumeLink, resumeLinkUrl } from "@/lib/resume-link";
import { MAX_NAME_LENGTH } from "@/lib/resume-storage";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { TAILORING_RULES, withoutIds } from "@/lib/tailoring";

export const SHOW_RESUME_TOOL = "show_resume";
export const CONVERT_TOOL = "convert_json_resume";
export const FILE_TOOL = "save_resume_file";
export const TAILOR_PROMPT = "tailor_resume";

const rules = TAILORING_RULES.map((rule) => `- ${rule}`).join("\n");

const WHERE_THE_RESUME_COMES_FROM = `Use the resume the user gives you: a file saved from ${SITE_NAME} ("Save as file"), a PDF or document of their resume, or pasted text. If they attached a ${SITE_NAME} file, keep its "template" and "style". If it is a JSON Resume (resume.json, with "basics", "work"…), convert it with ${CONVERT_TOOL} first and work from the result. If you have no resume, ask for one; never make one up.`;

export const SERVER_INSTRUCTIONS = `${SITE_NAME} tailors the user's resume to a job posting. You do the tailoring; then call ${SHOW_RESUME_TOOL} with the whole tailored resume to get a link that opens it in ${SITE_NAME}, where the user can edit it and download a PDF.

${WHERE_THE_RESUME_COMES_FROM}

Tailoring rules:
${rules}

If ${SHOW_RESUME_TOOL}'s reply lists problems, fix the ones that are mistakes and call it again; mention to the user any you left because they are intended. Then tell the user briefly what you changed and which requirements of the posting their resume doesn't show, and give them the link exactly as returned.

If the user asks for the resume as a file, call ${FILE_TOOL}.`;

const SHOW_RESUME_DESCRIPTION = `Opens a resume in ${SITE_NAME}: returns a link that adds it to the user's resumes in their browser, where they can edit it and download a PDF. Call it with the whole tailored resume (every section, including unchanged and hidden ones) after tailoring it to a job posting.

Follow these rules when tailoring:
${rules}`;

/** A header's first value: proxies append theirs ("https, http"). */
function firstHeader(request: Request, name: string): string {
  return (request.headers.get(name) ?? "").split(",")[0].trim().toLowerCase();
}

const HOST = /^[a-z0-9.-]+(:\d{1,5})?$/;

/**
 * Where links point: the deployment that served the request, so previews link
 * to their own builder. Behind a proxy or tunnel (self-hosting, cloudflared),
 * `request.url` names the local server (http://localhost:3000), so the
 * forwarded host and protocol come first.
 */
export function originOf(request: Request | undefined): string {
  if (!request) return SITE_URL;
  try {
    const url = new URL(request.url);
    const host = firstHeader(request, "x-forwarded-host") || firstHeader(request, "host");
    const proto = firstHeader(request, "x-forwarded-proto") || url.protocol.slice(0, -1);
    if (HOST.test(host) && (proto === "https" || proto === "http")) return `${proto}://${host}`;
    return url.origin;
  } catch {
    return SITE_URL;
  }
}

/** The checks' findings (`lib/resume-checks.ts`), as the end of show_resume's reply. */
function problemsText(problems: string[]): string {
  if (problems.length === 0) return "";
  return `\n\nPossible mistakes in this resume:\n${problems.map((p) => `- ${p}`).join("\n")}\nFix the ones that are mistakes and call ${SHOW_RESUME_TOOL} again; tell the user about any you leave because they are intended.`;
}

const NOT_A_RESUME = "That isn't a resume: personalInfo and sections are required.";

const READ_ONLY = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

const FILE_FORMATS = ["resume-builder", "json-resume"] as const;

export function registerResumeServer(server: McpServer) {
  server.registerTool(
    SHOW_RESUME_TOOL,
    {
      title: `Open in ${SITE_NAME}`,
      description: SHOW_RESUME_DESCRIPTION,
      inputSchema: z.object({
        name: z
          .string()
          .max(MAX_NAME_LENGTH)
          .describe('Name in the user\'s resume list, e.g. "Acme – Frontend Engineer".'),
        resume: resumeSchema,
      }),
      outputSchema: z.object({
        url: z.string().describe(`Opens the resume in ${SITE_NAME}.`),
        name: z.string(),
        problems: z
          .array(z.string())
          .describe("Likely mistakes in the resume: fix them and call again, or tell the user."),
      }),
      annotations: { title: `Open in ${SITE_NAME}`, ...READ_ONLY },
      // MCP Apps: hosts that support it show the preview card (`preview-view.ts`) under the
      // call. The second key is the older spelling, still read by some hosts.
      _meta: { ui: { resourceUri: PREVIEW_URI }, "ui/resourceUri": PREVIEW_URI },
    },
    async ({ name, resume }, ctx) => {
      const parsed = parseResume(resume);
      if (!parsed) {
        return {
          isError: true,
          content: [{ type: "text", text: NOT_A_RESUME }],
        };
      }
      const problems = checkResume(parsed).map((issue) => issue.message);
      const payload = await encodeResumeLink({ name, resume: parsed });
      const url = resumeLinkUrl(originOf(ctx.http?.req), payload);
      const preview: PreviewMeta = {
        html: resumeToHtml(parsed),
        hidden: hiddenSectionTitles(parsed),
      };
      return {
        content: [
          {
            type: "text",
            text: `Open the tailored resume in ${SITE_NAME}:\n${url}\n\nIf the user's app shows the ${SITE_NAME} preview card, they can open it from the card's button. Also give them this link exactly as it is; a changed character makes it fail to open. Opening it asks the user whether to add "${name}" as a new resume or replace one of theirs; nothing changes until they choose.${problemsText(problems)}`,
          },
        ],
        structuredContent: { url, name, problems },
        // For the preview card only; hosts don't pass `_meta` to the model.
        _meta: { [PREVIEW_META_KEY]: preview },
      };
    }
  );

  server.registerTool(
    CONVERT_TOOL,
    {
      title: "Convert a JSON Resume",
      description: `Converts a JSON Resume (jsonresume.org: "basics", "work", "education"…) into ${SITE_NAME}'s resume format, the one ${SHOW_RESUME_TOOL} takes. Sections ${SITE_NAME} has no type for (volunteering, awards, publications…) become custom sections, so nothing is lost. Pass the document unchanged.`,
      inputSchema: z.object({
        json_resume: z
          .record(z.string(), z.unknown())
          .describe("The JSON Resume document, unchanged."),
      }),
      annotations: { title: "Convert a JSON Resume", ...READ_ONLY },
    },
    async ({ json_resume }) => {
      const parsed = isJsonResume(json_resume) ? parseResume(fromJsonResume(json_resume)) : null;
      if (!parsed) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: 'That isn\'t a JSON Resume: expected properties such as "basics", "work" and "education".',
            },
          ],
        };
      }
      return {
        content: [
          {
            type: "text",
            text: `The resume in ${SITE_NAME}'s format, with the default template and style. Work from this, and send it to ${SHOW_RESUME_TOOL} when it's done:\n\n${JSON.stringify(withoutIds(parsed))}`,
          },
        ],
      };
    }
  );

  server.registerTool(
    FILE_TOOL,
    {
      title: "Save as file",
      description: `Gives the user the resume as a file: in ${SITE_NAME}'s format (the default), which "Open file" in ${SITE_NAME} reads back without loss, or as JSON Resume for other tools. Call it only when the user asks for a file; ${SHOW_RESUME_TOOL} is the usual way to give them a resume.`,
      inputSchema: z.object({
        resume: resumeSchema,
        format: z
          .enum(FILE_FORMATS)
          .optional()
          .describe(`"resume-builder" (default) or "json-resume".`),
      }),
      annotations: { title: "Save as file", ...READ_ONLY },
    },
    async ({ resume, format = "resume-builder" }) => {
      const parsed = parseResume(resume);
      if (!parsed) return { isError: true, content: [{ type: "text", text: NOT_A_RESUME }] };
      const fileName = resumeFileName(parsed.personalInfo.name, format);
      return {
        content: [
          {
            type: "text",
            text: `The file "${fileName}" is attached to this reply for the user.`,
          },
          {
            type: "resource",
            resource: {
              uri: `resume-builder://files/${encodeURIComponent(fileName)}`,
              mimeType: "application/json",
              text: serializeResume(parsed, format),
            },
            annotations: { audience: ["user"] },
          },
        ],
      };
    }
  );

  server.registerResource(
    "resume-preview",
    PREVIEW_URI,
    {
      title: "Tailored resume preview",
      description: `Shows a tailored resume with a button that opens it in ${SITE_NAME}.`,
      mimeType: PREVIEW_MIME_TYPE,
      _meta: { ui: { prefersBorder: true } },
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: PREVIEW_MIME_TYPE,
          text: PREVIEW_HTML,
          _meta: { ui: { prefersBorder: true } },
        },
      ],
    })
  );

  server.registerPrompt(
    TAILOR_PROMPT,
    {
      title: "Tailor my resume to a job",
      description: `Tailor your resume to a job posting and open the result in ${SITE_NAME}.`,
      argsSchema: z.object({
        job_posting: z.string().describe("The job posting: title, responsibilities, requirements."),
      }),
    },
    ({ job_posting }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Tailor my resume to the job posting below, then open it in ${SITE_NAME} with the ${SHOW_RESUME_TOOL} tool.

${WHERE_THE_RESUME_COMES_FROM}

Rules:
${rules}

Finally, tell me briefly what you changed and which requirements my resume doesn't show, and give me the link.

## Job posting
${job_posting.trim()}`,
          },
        },
      ],
    })
  );
}
