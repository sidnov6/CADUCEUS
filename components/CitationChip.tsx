"use client";

import { useState } from "react";
import clsx from "clsx";
import { ExternalLink, ShieldCheck } from "lucide-react";
import type { Source } from "@/lib/types";
import { SOURCE_STYLE } from "@/lib/ui";

export function CitationChip({ source, compact }: { source?: Source; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  if (!source) return null;
  const cls = SOURCE_STYLE[source.kind] ?? "text-slate-300 border-slate-400/30 bg-slate-400/10";

  return (
    <span className="relative inline-block">
      <button
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onClick={() => setOpen((v) => !v)}
        className={clsx(
          "inline-flex max-w-full items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium leading-none transition hover:brightness-125",
          cls,
        )}
      >
        <span className="mono truncate">{source.id}</span>
      </button>
      {open && (
        <span className="absolute bottom-full left-0 z-50 mb-2 block w-72 cursor-default rounded-xl border border-white/10 bg-ink-850/95 p-3 text-left shadow-2xl backdrop-blur-xl">
          <span className="flex items-center justify-between gap-2">
            <span className={clsx("inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold", cls)}>
              {source.kind}
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400">
              <ShieldCheck className="h-3 w-3" /> validated
            </span>
          </span>
          <span className="mt-2 block text-xs font-medium leading-snug text-slate-200">
            {source.title}
          </span>
          {source.detail && (
            <span className="mt-1 block text-[11px] leading-snug text-slate-400">{source.detail}</span>
          )}
          {source.excerpt && (
            <span className="mt-2 block border-l-2 border-vital-400/40 pl-2 text-[11px] italic leading-snug text-slate-400">
              “{source.excerpt}”
            </span>
          )}
          {source.url && (
            <a
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-[11px] text-vital-300 hover:text-vital-200"
            >
              <ExternalLink className="h-3 w-3" /> open source
            </a>
          )}
        </span>
      )}
    </span>
  );
}

export function CitationRow({ ids, sources }: { ids: string[]; sources: Record<string, Source> }) {
  if (!ids?.length) return null;
  const unique = [...new Set(ids)]; // a claim may reference the same source twice
  return (
    <span className="inline-flex flex-wrap items-center gap-1 align-middle">
      {unique.map((id) => (
        <CitationChip key={id} source={sources[id]} />
      ))}
    </span>
  );
}
