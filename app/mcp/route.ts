import { createMcpHandler } from "mcp-handler";
import { registerResumeServer, SERVER_INSTRUCTIONS } from "@/lib/mcp/server";

/** A tailored resume is a few KB; anything far bigger is refused before it is parsed. */
const MAX_BODY_BYTES = 1024 * 1024;

/**
 * The MCP endpoint people add to their AI assistant as a connector, at
 * `<site>/mcp`. Stateless: nothing is stored or logged between requests.
 */
const handler = createMcpHandler(registerResumeServer, {
  instructions: SERVER_INSTRUCTIONS,
  serverInfo: { name: "resume-builder", version: "1.0.0" },
});

const tooLarge = () =>
  Response.json(
    { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Request too large" } },
    { status: 413 }
  );

async function handle(request: Request): Promise<Response> {
  if (request.method !== "POST") return handler(request);
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return tooLarge();
  // The header can be missing or wrong (chunked uploads), so the body is measured too.
  const body = await request.arrayBuffer();
  if (body.byteLength > MAX_BODY_BYTES) return tooLarge();
  // Built from parts: on Node 24, `new Request(request, …)` can't read Next's request object
  // (TypeError: Cannot read private member #state).
  return handler(
    new Request(request.url, { method: request.method, headers: request.headers, body })
  );
}

export { handle as GET, handle as POST, handle as DELETE };
