import { runBoardSession } from "@/lib/agents/orchestrator";
import { getCase } from "@/lib/cases";
import { isLiveCaseId } from "@/lib/live/registry";

// Stream a live tumor-board session as Server-Sent Events. Runs entirely on
// the Node runtime — no external services. Each event is a SessionEvent.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const caseId = searchParams.get("case") ?? "CADX-001";
  const speed = Number(searchParams.get("speed") ?? "1.15");

  if (!getCase(caseId) && !isLiveCaseId(caseId)) {
    return new Response(JSON.stringify({ error: "unknown case" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: unknown) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };
      try {
        for await (const ev of runBoardSession(caseId, { speed })) {
          send(ev);
        }
      } catch (err) {
        send({ type: "error", message: String(err) });
      } finally {
        controller.enqueue(encoder.encode("event: end\ndata: {}\n\n"));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
      "x-accel-buffering": "no",
    },
  });
}
