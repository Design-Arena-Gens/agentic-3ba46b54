"use client";

import { useMemo, useState } from "react";
import classNames from "classnames";

export interface ProgramDrilldownRow {
  programId: string;
  name: string;
  domain: string;
  phase: string;
  masteryRate: number;
  acquisitionPace: number;
  targetsMastered: number;
  targetsInProgress: number;
  targetsOnHold: number;
  maintenanceTargets: number;
  behaviorAlerts: number;
  flagged: boolean;
  focusBehaviors: string[];
  bcbaNote: string;
}

interface ProgramDrilldownProps {
  rows: ProgramDrilldownRow[];
  activeMetric?: "mastery" | "pace" | "behavior" | "maintenance";
  onSelectProgram?: (programId: string) => void;
}

export function ProgramDrilldown({ rows, activeMetric, onSelectProgram }: ProgramDrilldownProps) {
  const [search, setSearch] = useState("");
  const [showFlaggedOnly, setShowFlaggedOnly] = useState(false);

  const filteredRows = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (showFlaggedOnly && !row.flagged) return false;
      if (!keyword) return true;
      return [row.name, row.domain, row.phase, ...row.focusBehaviors]
        .join(" ")
        .toLowerCase()
        .includes(keyword);
    });
  }, [rows, search, showFlaggedOnly]);

  return (
    <div className="space-y-5 rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm ring-1 ring-primary-100/40 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/60 dark:ring-primary-900/40">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Program drill-down</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Click any row to open program context anchored to current filters.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-500">
            {filteredRows.length} programs visible
          </span>
          <button
            type="button"
            onClick={() => setShowFlaggedOnly((prev) => !prev)}
            className={classNames(
              "rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide transition",
              showFlaggedOnly
                ? "border-rose-500 bg-rose-500/15 text-rose-600"
                : "border-slate-200 text-slate-500 hover:border-rose-200 hover:text-rose-500 dark:border-slate-700 dark:text-slate-400 dark:hover:border-rose-700 dark:hover:text-rose-300"
            )}
          >
            {showFlaggedOnly ? "Showing flagged" : "Flagged only"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search program, domain, or goal"
            className="w-72 rounded-2xl border border-slate-200 bg-white/70 px-4 py-2 text-sm shadow-inner focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:border-primary-600 dark:focus:ring-primary-900/60"
          />
          <span className="pointer-events-none absolute right-4 top-2.5 text-xs text-slate-400">⌕</span>
        </div>
        <div className="text-xs text-slate-400 dark:text-slate-500">Search filters live as you type.</div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white/40 shadow-inner dark:border-slate-800 dark:bg-slate-950/40">
        <div className="grid grid-cols-[2.2fr,1fr,1fr,1fr,1fr,1fr,1fr] gap-px bg-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-300">
          <div className="bg-transparent px-4 py-3">Program</div>
          <div className={classNames("px-4 py-3", activeMetric === "mastery" && "bg-primary-500/20 text-primary-700 dark:text-primary-200")}>Mastery %</div>
          <div className={classNames("px-4 py-3", activeMetric === "pace" && "bg-primary-500/20 text-primary-700 dark:text-primary-200")}>Weekly Pace</div>
          <div className={classNames("px-4 py-3", activeMetric === "behavior" && "bg-primary-500/20 text-primary-700 dark:text-primary-200")}>Behavior Alerts</div>
          <div className="px-4 py-3">In Progress</div>
          <div className={classNames("px-4 py-3", activeMetric === "maintenance" && "bg-primary-500/20 text-primary-700 dark:text-primary-200")}>Maintenance</div>
          <div className="px-4 py-3">Flag</div>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredRows.map((row) => (
            <button
              key={row.programId}
              onClick={() => onSelectProgram?.(row.programId)}
              className="grid w-full grid-cols-[2.2fr,1fr,1fr,1fr,1fr,1fr,1fr] items-stretch gap-px bg-white/60 px-0 py-0 text-left transition hover:bg-primary-50/90 dark:bg-slate-950/30 dark:hover:bg-primary-900/30"
            >
              <div className="space-y-1 px-4 py-3">
                <p className="font-semibold text-slate-800 dark:text-slate-100">{row.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {row.domain} · {row.phase}
                </p>
                <p className="text-[0.65rem] italic text-slate-400 dark:text-slate-500">“{row.bcbaNote}”</p>
                <div className="flex flex-wrap gap-1">
                  {row.focusBehaviors.slice(0, 4).map((behavior) => (
                    <span key={behavior} className="rounded-full bg-slate-100 px-2 py-0.5 text-[0.6rem] uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-300">
                      {behavior}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                {Math.round(row.masteryRate * 100)}%
              </div>
              <div className="flex items-center px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                {row.acquisitionPace.toFixed(1)} /wk
              </div>
              <div className="flex items-center px-4 py-3 text-sm font-semibold text-rose-500">
                {row.behaviorAlerts}
              </div>
              <div className="flex items-center px-4 py-3 text-sm text-slate-700 dark:text-slate-200">
                {row.targetsInProgress}
              </div>
              <div className="flex items-center px-4 py-3 text-sm text-emerald-500">
                {row.maintenanceTargets}
              </div>
              <div className="flex items-center px-4 py-3 text-sm">
                {row.flagged ? (
                  <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-rose-500">Review</span>
                ) : (
                  <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-emerald-500">Stable</span>
                )}
              </div>
            </button>
          ))}
        </div>
        {filteredRows.length === 0 && (
          <div className="px-6 py-16 text-center text-sm text-slate-400 dark:text-slate-500">
            No programs match your current filters.
          </div>
        )}
      </div>
    </div>
  );
}
