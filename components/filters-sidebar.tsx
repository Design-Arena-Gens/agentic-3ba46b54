"use client";

import classNames from "classnames";
import { MultiSelect } from "./multi-select";

export type TimeframeOption = "14" | "30" | "60" | "90" | "180" | "all";

export interface FilterState {
  domains: string[];
  phases: string[];
  settings: string[];
  staff: string[];
  behaviors: string[];
  timeframe: TimeframeOption;
  showOnlyFlagged: boolean;
  showMaintenance: boolean;
}

interface FiltersSidebarProps {
  filters: FilterState;
  updateFilters: (props: Partial<FilterState>) => void;
  availableDomains: string[];
  availablePhases: string[];
  availableSettings: string[];
  availableStaff: string[];
  availableBehaviors: string[];
}

const timeframeOptions: { id: TimeframeOption; label: string; description: string }[] = [
  { id: "14", label: "14", description: "Rapid pulse" },
  { id: "30", label: "30", description: "Monthly" },
  { id: "60", label: "60", description: "Bi-month" },
  { id: "90", label: "90", description: "Quarter" },
  { id: "180", label: "180", description: "Half-year" },
  { id: "all", label: "All", description: "Program span" }
];

export function FiltersSidebar({
  filters,
  updateFilters,
  availableDomains,
  availablePhases,
  availableSettings,
  availableStaff,
  availableBehaviors
}: FiltersSidebarProps) {
  return (
    <aside className="sticky top-6 h-fit w-[280px] space-y-4 rounded-3xl bg-white/70 p-5 backdrop-blur-xl ring-1 ring-primary-100/40 transition dark:bg-slate-950/60 dark:ring-primary-900/40">
      <div className="space-y-1">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary-500">Filters</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">Selections apply instantly. Adjust to reframe your insight view.</p>
      </div>

      <MultiSelect
        label="Program Domains"
        options={availableDomains.map((domain) => ({
          value: domain,
          label: domain,
          badge: "Domain"
        }))}
        values={filters.domains}
        onChange={(values) => updateFilters({ domains: values })}
        placeholder="All domains"
      />

      <MultiSelect
        label="Program Phases"
        options={availablePhases.map((phase) => ({
          value: phase,
          label: phase,
          badge: "Phase"
        }))}
        values={filters.phases}
        onChange={(values) => updateFilters({ phases: values })}
        placeholder="All phases"
      />

      <MultiSelect
        label="Settings"
        options={availableSettings.map((setting) => ({
          value: setting,
          label: setting,
          badge: "Setting"
        }))}
        values={filters.settings}
        onChange={(values) => updateFilters({ settings: values })}
        placeholder="All settings"
      />

      <MultiSelect
        label="Staffing"
        options={availableStaff.map((staff) => ({
          value: staff,
          label: staff,
          badge: "RBT"
        }))}
        values={filters.staff}
        onChange={(values) => updateFilters({ staff: values })}
        placeholder="All implementers"
      />

      <MultiSelect
        label="Behavior Focus"
        options={availableBehaviors.map((behavior) => ({
          value: behavior,
          label: behavior,
          badge: "Behavior"
        }))}
        values={filters.behaviors}
        onChange={(values) => updateFilters({ behaviors: values })}
        placeholder="All behaviors"
      />

      <section className="space-y-2 rounded-2xl border border-slate-200 bg-gradient-to-br from-white/80 via-white/40 to-primary-50/60 p-4 shadow-inner dark:from-slate-900/60 dark:via-slate-900/10 dark:to-primary-950/40 dark:border-slate-800">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">Time Window</p>
        <div className="grid grid-cols-3 gap-2">
          {timeframeOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => updateFilters({ timeframe: option.id })}
              className={classNames(
                "rounded-xl border px-3 py-2 text-center text-xs font-semibold uppercase tracking-wide transition",
                filters.timeframe === option.id
                  ? "border-primary-500 bg-primary-500 text-white shadow"
                  : "border-slate-200 bg-white/70 text-slate-500 hover:border-primary-200 hover:text-primary-500 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400 dark:hover:border-primary-700 dark:hover:text-primary-300"
              )}
            >
              <div>{option.label}d</div>
              <div className="text-[0.6rem] font-normal capitalize text-slate-400 dark:text-slate-500">{option.description}</div>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/40">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">Program perspective</p>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => updateFilters({ showOnlyFlagged: !filters.showOnlyFlagged })}
            className={classNames(
              "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition",
              filters.showOnlyFlagged
                ? "border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-700 dark:text-primary-200"
                : "border-slate-200 text-slate-500 hover:border-primary-200 hover:text-primary-500 dark:border-slate-700 dark:text-slate-400 dark:hover:border-primary-600 dark:hover:text-primary-300"
            )}
          >
            <div>
              <p className="font-semibold">Flagged for BCBA Review</p>
              <p className="text-xs opacity-70">Show only programs with prompts or regressions.</p>
            </div>
            <span className="text-lg">{filters.showOnlyFlagged ? "●" : "○"}</span>
          </button>
          <button
            type="button"
            onClick={() => updateFilters({ showMaintenance: !filters.showMaintenance })}
            className={classNames(
              "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition",
              filters.showMaintenance
                ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:border-emerald-700 dark:text-emerald-200"
                : "border-slate-200 text-slate-500 hover:border-emerald-200 hover:text-emerald-500 dark:border-slate-700 dark:text-slate-400 dark:hover:border-emerald-600 dark:hover:text-emerald-300"
            )}
          >
            <div>
              <p className="font-semibold">Include Maintenance</p>
              <p className="text-xs opacity-70">Overlay maintenance trendlines with active programming.</p>
            </div>
            <span className="text-lg">{filters.showMaintenance ? "●" : "○"}</span>
          </button>
        </div>
      </section>
    </aside>
  );
}
