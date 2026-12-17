import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { POST } from "@/app/mcp/route";
import { PREVIEW_HTML, PREVIEW_META_KEY } from "./preview-view";
import { SAMPLE_RESUME } from "@/lib/resume-reducer";

interface FakeElement {
  textContent: string;
  innerHTML: string;
  className: string;
  hidden: boolean;
  disabled: boolean;
  listeners: Record<string, () => void>;
  addEventListener: (type: string, listener: () => void) => void;
}

type Message = { jsonrpc: string; id?: number; method?: string; params?: Record<string, unknown> };

/**
 * Runs the card's script with just enough of a browser for it: elements by
 * id, postMessage to a fake host, and a ResizeObserver that fires once.
 */
function startView() {
  const script = PREVIEW_HTML.match(/<script>([\s\S]*)<\/script>/)![1];
  const elements = new Map<string, FakeElement>();
  const element = (id: string) => {
    if (!elements.has(id)) {
      elements.set(id, {
        textContent: "",
        innerHTML: "",
        className: "",
        hidden: id === "ready",
        disabled: id === "open",
        listeners: {},
        addEventListener(type, listener) {
          this.listeners[type] = listener;
        },
      });
    }
    return elements.get(id)!;
  };
  const sent: Message[] = [];
  const parent = { postMessage: (message: Message) => sent.push(message) };
  const onMessage: ((event: { source: unknown; data: unknown }) => void)[] = [];
  const documentElement = { dataset: {} as Record<string, string>, scrollHeight: 640 };

  vm.runInNewContext(script, {
    window: {
      parent,
      addEventListener: (type: string, listener: (typeof onMessage)[number]) => {
        if (type === "message") onMessage.push(listener);
      },
    },
    document: { getElementById: element, documentElement },
    ResizeObserver: class {
      constructor(private callback: () => void) {}
      observe() {
        this.callback();
      }
    },
  });

  return {
    sent,
    element,
    documentElement,
    fromHost: (data: unknown, source: unknown = parent) =>
      onMessage.forEach((listener) => listener({ source, data })),
  };
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

/** A real show_resume result, as the route returns it. */
async function toolResult(name: string) {
  const response = await POST(
    new Request("https://example.com/mcp", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        "mcp-protocol-version": "2025-06-18",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: { name: "show_resume", arguments: { name, resume: SAMPLE_RESUME } },
      }),
    })
  );
  const text = await response.text();
  return JSON.parse(text.match(/^data: (.*)$/m)![1]).result;
}

describe("preview card (MCP Apps view)", () => {
  it("initializes with the host, then reports its size", async () => {
    const view = startView();
    const init = view.sent.find((m) => m.method === "ui/initialize")!;
    expect(init.params).toMatchObject({ protocolVersion: "2026-01-26", appCapabilities: {} });
    expect(view.sent).toContainEqual(
      expect.objectContaining({ method: "ui/notifications/size-changed", params: { height: 640 } })
    );

    view.fromHost({
      jsonrpc: "2.0",
      id: init.id,
      result: {
        protocolVersion: "2026-01-26",
        hostInfo: { name: "host", version: "1" },
        hostCapabilities: { openLinks: {} },
        hostContext: { theme: "dark" },
      },
    });
    await flush();
    expect(view.sent.at(-1)).toMatchObject({ method: "ui/notifications/initialized" });
    expect(view.documentElement.dataset.theme).toBe("dark");
  });

  it("shows the tool result and opens the link through the host", async () => {
    const view = startView();
    const result = await toolResult("Acme – Frontend");
    view.fromHost({ jsonrpc: "2.0", method: "ui/notifications/tool-result", params: result });

    expect(view.element("name").textContent).toBe("Acme – Frontend");
    expect(view.element("paper").innerHTML).toBe(result._meta[PREVIEW_META_KEY].html);
    expect(view.element("paper").innerHTML).toContain(SAMPLE_RESUME.personalInfo.name);
    expect(view.element("ready").hidden).toBe(false);
    expect(view.element("open").disabled).toBe(false);

    view.element("open").listeners.click();
    expect(view.sent.at(-1)).toMatchObject({
      method: "ui/open-link",
      params: { url: result.structuredContent.url },
    });

    // The host couldn't open it: say so.
    view.fromHost({ jsonrpc: "2.0", id: view.sent.at(-1)!.id, result: { isError: true } });
    await flush();
    expect(view.element("status").className).toContain("error");
  });

  it("shows the error when the tool call failed", () => {
    const view = startView();
    view.fromHost({
      jsonrpc: "2.0",
      method: "ui/notifications/tool-result",
      params: { isError: true, content: [{ type: "text", text: "Use YYYY-MM." }] },
    });
    expect(view.element("status").textContent).toBe("Use YYYY-MM.");
    expect(view.element("open").disabled).toBe(true);
  });

  it("answers the host's requests and ignores other windows", () => {
    const view = startView();
    view.fromHost({ jsonrpc: "2.0", id: 42, method: "ui/resource-teardown", params: {} });
    expect(view.sent.at(-1)).toEqual({ jsonrpc: "2.0", id: 42, result: {} });

    const before = view.sent.length;
    view.fromHost({ jsonrpc: "2.0", id: 43, method: "ping" }, {});
    expect(view.sent.length).toBe(before);
  });
});
