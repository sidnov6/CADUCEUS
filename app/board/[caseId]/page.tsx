import { notFound } from "next/navigation";
import { CASES, getCase } from "@/lib/cases";
import { isLiveCaseId, getLiveCase, LIVE_CASE_TEMPLATES } from "@/lib/live/registry";
import { BoardClient } from "@/components/board/BoardClient";

export function generateStaticParams() {
  // Curated cases are prerendered; live (GDC) cases render on demand.
  return CASES.map((c) => ({ caseId: c.id }));
}

export const dynamicParams = true;

export default async function BoardPage({
  params,
}: {
  params: Promise<{ caseId: string }>;
}) {
  const { caseId } = await params;

  if (isLiveCaseId(caseId)) {
    const bundle = await getLiveCase(caseId);
    if (!bundle) {
      const tpl = LIVE_CASE_TEMPLATES.find((t) => t.caseId === caseId);
      // Live source temporarily unreachable.
      return (
        <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 text-center">
          <h1 className="text-lg font-semibold text-slate-100">Live data source unavailable</h1>
          <p className="mt-2 text-sm text-slate-400">
            Could not assemble the real patient case{tpl ? ` (${tpl.label})` : ""} from the NCI GDC / CIViC right now —
            the free public APIs may be rate-limiting or briefly down. Please retry, or run one of the offline
            synthetic cases.
          </p>
          <a href="/" className="mt-5 rounded-lg bg-white/[0.06] px-4 py-2 text-sm font-medium text-slate-100 hover:bg-white/10">
            ← Back to cases
          </a>
        </div>
      );
    }
    return <BoardClient pc={bundle.pc} />;
  }

  const pc = getCase(caseId);
  if (!pc) notFound();
  return <BoardClient pc={pc} />;
}
