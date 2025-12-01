"use client";

import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import classNames from "classnames";

export interface CumulativePoint {
  date: string;
  mastered: number;
  introduced: number;
  maintenance?: number;
}

interface CumulativeChartProps {
  data: CumulativePoint[];
  title: string;
  subtitle: string;
  showMaintenance?: boolean;
  timeframeLabel: string;
}

const compactFormatter = new Intl.NumberFormat("en", {
  notation: "compact"
});

export function CumulativeChart({ data, title, subtitle, showMaintenance = false, timeframeLabel }: CumulativeChartProps) {
  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm ring-1 ring-primary-100/40 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/60 dark:ring-primary-900/40">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">{title}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-500">
          <span className="h-2 w-2 rounded-full bg-primary-500" />
          {timeframeLabel}
        </span>
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 10 }}>
            <defs>
              <linearGradient id="masteredGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#504bff" stopOpacity={0.55} />
                <stop offset="95%" stopColor="#504bff" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="introducedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="var(--color-axis, rgba(100,116,139,0.7))" tickFormatter={(value) => value.slice(5)} />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={60}
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => compactFormatter.format(value)}
              stroke="var(--color-axis, rgba(100,116,139,0.7))"
            />
            <Tooltip
              cursor={{ strokeDasharray: "4 4" }}
              contentStyle={{
                borderRadius: 16,
                border: "1px solid rgba(80,75,255,0.3)",
                boxShadow: "0 20px 40px -25px rgba(80,75,255,0.4)",
                background: "rgba(15,23,42,var(--tooltip-alpha,0.92))",
                color: "white"
              }}
              labelFormatter={(value) => new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(value))}
              formatter={(value, name) => [value as number, name === "mastered" ? "Targets Mastered" : name === "introduced" ? "Targets Introduced" : "Maintenance"]}
            />
            <Area type="monotone" dataKey="introduced" name="Introduced" stroke="#22d3ee" fill="url(#introducedGradient)" strokeWidth={2} />
            <Area type="monotone" dataKey="mastered" name="Mastered" stroke="#504bff" fill="url(#masteredGradient)" strokeWidth={3} />
            {showMaintenance && (
              <Area type="monotone" dataKey="maintenance" name="Maintenance" stroke="#34d399" fill="rgba(52,211,153,0.2)" strokeDasharray="4 4" strokeWidth={2} />
            )}
            <ReferenceLine y={0} stroke="transparent" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap gap-3 text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
        <span className="inline-flex items-center gap-2"><span className="h-2 w-6 rounded-full bg-primary-500" /> Mastered</span>
        <span className="inline-flex items-center gap-2"><span className="h-2 w-6 rounded-full bg-cyan-400" /> Introduced</span>
        {showMaintenance && (
          <span className="inline-flex items-center gap-2"><span className="h-2 w-6 rounded-full bg-emerald-400" /> Maintenance</span>
        )}
      </div>
    </div>
  );
}
