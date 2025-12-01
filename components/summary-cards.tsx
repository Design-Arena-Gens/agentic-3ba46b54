"use client";

import classNames from "classnames";

export interface MetricTile {
  id: string;
  title: string;
  value: string;
  sublabel: string;
  delta?: { value: string; positive: boolean; tooltip: string };
  chips?: { label: string; tone: "primary" | "neutral" | "alert" | "success" }[];
}

interface SummaryCardsProps {
  metrics: MetricTile[];
  onNavigate?: (metricId: string) => void;
  activeMetricId?: string;
}

const toneStyles: Record<NonNullable<MetricTile["chips"]>[number]["tone"], string> = {
  primary: "bg-primary-500/15 text-primary-600 ring-1 ring-primary-400/40",
  neutral: "bg-slate-200/40 text-slate-500 ring-1 ring-slate-300/40 dark:bg-slate-800/50 dark:text-slate-300 dark:ring-slate-700/50",
  alert: "bg-rose-500/15 text-rose-500 ring-1 ring-rose-400/30",
  success: "bg-emerald-500/15 text-emerald-500 ring-1 ring-emerald-400/30"
};

export function SummaryCards({ metrics, onNavigate, activeMetricId }: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <button
          type="button"
          key={metric.id}
          onClick={() => onNavigate?.(metric.id)}
          className={classNames(
            "card-shadow group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/90 via-white/60 to-primary-50/80 p-6 text-left transition hover:-translate-y-0.5 hover:shadow-2xl focus:outline-none focus:ring-2 focus:ring-primary-300/70 dark:from-slate-950/80 dark:via-slate-900/60 dark:to-primary-900/40",
            activeMetricId === metric.id && "ring-2 ring-primary-400/60"
          )}
        >
          <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary-500/10 blur-2xl transition group-hover:bg-primary-500/20" />
          <div className="relative flex h-full flex-col gap-3">
            <div className="flex items-center justify-between text-sm font-semibold uppercase tracking-[0.2em] text-primary-500">
              {metric.title}
              <span className="text-[0.6rem] text-slate-400 dark:text-slate-500">Drill-down</span>
            </div>
            <div className="text-4xl font-black text-slate-900 dark:text-white">
              {metric.value}
            </div>
            <div className="text-sm text-slate-500 dark:text-slate-300">{metric.sublabel}</div>
            {metric.delta && (
              <div
                className={classNames(
                  "inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold uppercase tracking-wide",
                  metric.delta.positive
                    ? "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-200"
                    : "bg-rose-500/10 text-rose-500 dark:bg-rose-500/15 dark:text-rose-200"
                )}
                title={metric.delta.tooltip}
              >
                <span>{metric.delta.positive ? "▲" : "▼"}</span>
                <span>{metric.delta.value}</span>
              </div>
            )}
            {metric.chips && metric.chips.length > 0 && (
              <div className="mt-auto flex flex-wrap gap-2">
                {metric.chips.map((chip) => (
                  <span key={chip.label} className={classNames("rounded-full px-3 py-1 text-xs font-semibold", toneStyles[chip.tone])}>
                    {chip.label}
                  </span>
                ))}
              </div>
            )}
          </div>
        </button>
      ))}
    </div>
  );
}
