/**
 * The MCP server people add to Claude, ChatGPT or another assistant as a
 * connector. Their assistant does the tailoring with its own model; this
 * server only states the rules and the resume format, and turns the result
 * into a builder link (see `lib/resume-link.ts`). It stores and logs nothing.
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
import { parseResume } from "@/lib/resume-reducer";
import { encodeResumeLink, resumeLinkUrl } from "@/lib/resume-link";
import { MAX_NAME_LENGTH } from "@/lib/resume-storage";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { TAILORING_RULES } from "@/lib/tailoring";

export const SHOW_RESUME_TOOL = "show_resume";
export const TAILOR_PROMPT = "tailor_resume";

const rules = TAILORING_RULES.map((rule) => `- ${rule}`).join("\n");

const WHERE_THE_RESUME_COMES_FROM = `Use the resume the user gives you: a file saved from ${SITE_NAME} ("Save as file"), a PDF or document of their resume, or pasted text. If they attached a ${SITE_NAME} file, keep its "template" and "style". If you have no resume, ask for one; never make one up.`;

export const SERVER_INSTRUCTIONS = `${SITE_NAME} tailors the user's resume to a job posting. You do the tailoring; then call ${SHOW_RESUME_TOOL} with the whole tailored resume to get a link that opens it in ${SITE_NAME}, where the user can edit it and download a PDF.

${WHERE_THE_RESUME_COMES_FROM}

Tailoring rules:
${rules}

After calling ${SHOW_RESUME_TOOL}, tell the user briefly what you changed and which requirements of the posting their resume doesn't show, and give them the link exactly as returned.`;

const SHOW_RESUME_DESCRIPTION = `Opens a resume in ${SITE_NAME}: returns a link that adds it to the user's resumes in their browser, where they can edit it and download a PDF. Call it with the whole tailored resume (every section, including unchanged and hidden ones) after tailoring it to a job posting.

Follow these rules when tailoring:
${rules}`;

/** Where links point: the deployment that served the request, so previews link to their own builder. */
function originOf(request: Request | undefined): string {
  if (!request) return SITE_URL;
  try {
    return new URL(request.url).origin;
  } catch {
    return SITE_URL;
  }
}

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
      }),
      annotations: {
        title: `Open in ${SITE_NAME}`,
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
      // MCP Apps: hosts that support it show the preview card (`preview-view.ts`) under the
      // call. The second key is the older spelling, still read by some hosts.
      _meta: { ui: { resourceUri: PREVIEW_URI }, "ui/resourceUri": PREVIEW_URI },
    },
    async ({ name, resume }, ctx) => {
      const parsed = parseResume(resume);
      if (!parsed) {
        return {
          isError: true,
          content: [
            { type: "text", text: "That isn't a resume: personalInfo and sections are required." },
          ],
        };
      }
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
            text: `Open the tailored resume in ${SITE_NAME}:\n${url}\n\nIf the user's app shows the ${SITE_NAME} preview card, they can open it from the card's button. Also give them this link exactly as it is; a changed character makes it fail to open. Opening it asks before adding "${name}" to their resumes; nothing is overwritten.`,
          },
        ],
        structuredContent: { url, name },
        // For the preview card only; hosts don't pass `_meta` to the model.
        _meta: { [PREVIEW_META_KEY]: preview },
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
