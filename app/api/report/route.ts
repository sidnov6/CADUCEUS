import { buildReport } from "@/lib/agents/orchestrator";

export const runtime = "nodejs";

// Non-streaming report build — used for the report view / refresh / export.
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const caseId = searchParams.get("case") ?? "CADX-001";
  const report = await buildReport(caseId);
  if (!report) {
    return new Response(JSON.stringify({ error: "unknown case" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  }
  return new Response(JSON.stringify(report), {
    headers: { "content-type": "application/json" },
  });
}
