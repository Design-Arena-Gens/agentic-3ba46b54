"use client";

import { useMemo, useRef, useState } from "react";
import { behaviorFilters, clients, getClientById, getProgramsByClient, sessions, settingFilters } from "../lib/mock-data";
import { SearchSelect } from "../components/search-select";
import { ThemeSwitcher } from "../components/theme-provider";
import { FiltersSidebar, FilterState } from "../components/filters-sidebar";
import { SummaryCards, type MetricTile } from "../components/summary-cards";
import { CumulativeChart, type CumulativePoint } from "../components/cumulative-chart";
import { ProgramDrilldown, type ProgramDrilldownRow } from "../components/program-drilldown";

interface MetricContextState {
  activeMetric?: "mastery" | "pace" | "behavior" | "maintenance";
  activeTile?: string;
}

const createInitialFilters = (): FilterState => ({
  domains: [],
  phases: [],
  settings: [],
  staff: [],
  behaviors: [],
  timeframe: "30",
  showOnlyFlagged: false,
  showMaintenance: true
});

const timeframeLabels: Record<FilterState["timeframe"], string> = {
  "14": "Last 14 days",
  "30": "Last 30 days",
  "60": "Last 60 days",
  "90": "Last 90 days",
  "180": "Last 180 days",
  all: "Program history"
};

const timeframeDays: Record<FilterState["timeframe"], number | "all"> = {
  "14": 14,
  "30": 30,
  "60": 60,
  "90": 90,
  "180": 180,
  all: "all"
};

export default function Page() {
  const [selectedClientId, setSelectedClientId] = useState<string | null>(clients[0]?.id ?? null);
  const [filters, setFilters] = useState<FilterState>(() => createInitialFilters());
  const [metricContext, setMetricContext] = useState<MetricContextState>({});
  const drilldownRef = useRef<HTMLDivElement | null>(null);

  const selectedClient = useMemo(() => (selectedClientId ? getClientById(selectedClientId) ?? null : null), [selectedClientId]);

  const clientPrograms = useMemo(() => (selectedClientId ? getProgramsByClient(selectedClientId) : []), [selectedClientId]);

  const availableDomains = useMemo(() => Array.from(new Set(clientPrograms.map((program) => program.domain))), [clientPrograms]);
  const availablePhases = useMemo(() => Array.from(new Set(clientPrograms.map((program) => program.phase))), [clientPrograms]);
  const availableStaff = useMemo(() => {
    if (!selectedClientId) return [] as string[];
    return Array.from(
      new Set(
        sessions
          .filter((record) => record.clientId === selectedClientId)
          .map((record) => record.staff)
      )
    );
  }, [selectedClientId]);

  const filteredSessions = useMemo(() => {
    if (!selectedClientId) return [] as typeof sessions;
    const days = timeframeDays[filters.timeframe];
    const minDate =
      days === "all"
        ? null
        : new Date(new Date().setDate(new Date().getDate() - days));

    return sessions.filter((record) => {
      if (record.clientId !== selectedClientId) return false;
      const program = clientPrograms.find((item) => item.id === record.programId);
      if (!program) return false;
      if (filters.domains.length && !filters.domains.includes(program.domain)) return false;
      if (filters.phases.length && !filters.phases.includes(program.phase)) return false;
      if (filters.settings.length && !filters.settings.includes(record.setting)) return false;
      if (filters.staff.length && !filters.staff.includes(record.staff)) return false;
      if (filters.behaviors.length && !filters.behaviors.includes(record.behaviorType)) return false;
      if (minDate) {
        const recordDate = new Date(record.date + "T00:00:00");
        if (recordDate < minDate) return false;
      }
      if (filters.showOnlyFlagged) {
        const masteryRate = program.targets.filter((target) => target.status === "acquired").length / program.targets.length;
        const incidents = record.behaviorIncidents;
        const pace = record.targetsMastered;
        if (!(incidents >= 1 || masteryRate < 0.45 || pace === 0)) return false;
      }
      return true;
    });
  }, [selectedClientId, filters, clientPrograms]);

  const cumulativeSeries = useMemo<CumulativePoint[]>(() => {
    const sorted = [...filteredSessions].sort((a, b) => (a.date < b.date ? -1 : 1));
    let masteryTotal = 0;
    let introducedTotal = 0;
    let maintenanceBaseline = selectedClient
      ? selectedClient.programs.reduce((acc, program) => acc + program.targets.filter((target) => target.status === "maintenance").length, 0)
      : 0;

    const map = new Map<string, { mastered: number; introduced: number; maintenance: number }>();

    sorted.forEach((record) => {
      masteryTotal += record.targetsMastered;
      introducedTotal += record.targetsIntroduced;
      maintenanceBaseline = filters.showMaintenance
        ? selectedClient
          ? selectedClient.programs.reduce((acc, program) => acc + program.targets.filter((target) => target.status === "maintenance").length, 0)
          : 0
        : 0;
      map.set(record.date, {
        mastered: masteryTotal,
        introduced: introducedTotal,
        maintenance: maintenanceBaseline
      });
    });

    const points = Array.from(map.entries()).map(([date, values]) => ({
      date,
      mastered: values.mastered,
      introduced: values.introduced,
      maintenance: values.maintenance
    }));

    if (points.length === 0) {
      const today = new Date().toISOString().slice(0, 10);
      return [
        {
          date: today,
          mastered: 0,
          introduced: 0,
          maintenance: filters.showMaintenance ? maintenanceBaseline : 0
        }
      ];
    }

    return points;
  }, [filteredSessions, filters.showMaintenance, selectedClient]);

  const programRows = useMemo<ProgramDrilldownRow[]>(() => {
    return clientPrograms
      .filter((program) => (filters.domains.length ? filters.domains.includes(program.domain) : true))
      .filter((program) => (filters.phases.length ? filters.phases.includes(program.phase) : true))
      .map((program) => {
        const programSessions = filteredSessions.filter((session) => session.programId === program.id);
        const timeframe = timeframeDays[filters.timeframe];
        const spanDays = timeframe === "all" ? 90 : timeframe;
        const masteredFromTargets = program.targets.filter((target) => target.status === "acquired").length;
        const inProgressTargets = program.targets.filter((target) => target.status === "in-progress").length;
        const onHoldTargets = program.targets.filter((target) => target.status === "on-hold").length;
        const maintenanceTargets = program.targets.filter((target) => target.status === "maintenance").length;

        const totalMastered = programSessions.reduce((acc, record) => acc + record.targetsMastered, 0) + masteredFromTargets;
        const totalTrials = programSessions.reduce((acc, record) => acc + record.trialsRun, 0);
        const behaviorAlerts = programSessions.reduce((acc, record) => acc + record.behaviorIncidents, 0);

        const masteryRate = program.targets.length ? masteredFromTargets / program.targets.length : 0;
        const acquisitionPace = spanDays ? totalMastered / (spanDays / 7) : totalMastered / 4;

        const flagged = masteryRate < 0.45 || behaviorAlerts >= 3 || acquisitionPace < 0.8;

        return {
          programId: program.id,
          name: program.name,
          domain: program.domain,
          phase: program.phase,
          masteryRate,
          acquisitionPace,
          targetsMastered: totalMastered,
          targetsInProgress: inProgressTargets,
          targetsOnHold: onHoldTargets,
          maintenanceTargets,
          behaviorAlerts,
          flagged,
          focusBehaviors: program.focusBehaviors,
          bcbaNote: program.bcbaNote
        } satisfies ProgramDrilldownRow;
      })
      .filter((row) => (filters.showOnlyFlagged ? row.flagged : true));
  }, [clientPrograms, filteredSessions, filters]);

  const totalMastered = programRows.reduce((acc, row) => acc + row.targetsMastered, 0);
  const totalActivePrograms = programRows.filter((row) => row.acquisitionPace >= 0).length;
  const totalBehaviorAlerts = programRows.reduce((acc, row) => acc + row.behaviorAlerts, 0);
  const averagePace = programRows.length ? programRows.reduce((acc, row) => acc + row.acquisitionPace, 0) / programRows.length : 0;

  const metricTiles: MetricTile[] = [
    {
      id: "mastery",
      title: "Mastered Targets",
      value: totalMastered.toString(),
      sublabel: "Live + cumulative mastery",
      delta: {
        value: `${Math.round((totalMastered / (programRows.length || 1)) * 10) / 10} per program`,
        positive: true,
        tooltip: "Average mastered targets in current view"
      },
      chips: selectedClient
        ? [
            { label: selectedClient.displayId, tone: "primary" },
            { label: `${selectedClient.hoursPerWeek} hrs/wk`, tone: "neutral" }
          ]
        : undefined
    },
    {
      id: "programs",
      title: "Active Programs",
      value: totalActivePrograms.toString(),
      sublabel: "Filtered program count",
      delta: {
        value: `${clientPrograms.length} total`,
        positive: totalActivePrograms >= clientPrograms.length / 2,
        tooltip: "Programs matching current filters"
      },
      chips: filters.domains.length
        ? filters.domains.map((domain) => ({ label: domain, tone: "primary" as const }))
        : [{ label: "All domains", tone: "neutral" }]
    },
    {
      id: "behavior",
      title: "Behavior Alerts",
      value: totalBehaviorAlerts.toString(),
      sublabel: "Incidents flagged in window",
      delta: {
        value: `${Math.round((totalBehaviorAlerts / (filteredSessions.length || 1)) * 100) / 100} per session`,
        positive: totalBehaviorAlerts <= 2,
        tooltip: "Average incidents per session"
      },
      chips: filters.behaviors.length
        ? filters.behaviors.map((behavior) => ({ label: behavior, tone: "alert" as const }))
        : [{ label: "All behaviors", tone: "neutral" }]
    },
    {
      id: "pace",
      title: "Acquisition Pace",
      value: `${averagePace.toFixed(1)} / wk`,
      sublabel: "Targets mastered per week",
      delta: {
        value: timeframeLabels[filters.timeframe],
        positive: averagePace >= 1,
        tooltip: "Timeframe anchor for pace"
      },
      chips: filters.settings.length
        ? filters.settings.map((setting) => ({ label: setting, tone: "primary" as const }))
        : [{ label: "All settings", tone: "neutral" }]
    }
  ];

  const handleMetricNavigate = (metricId: string) => {
    const metricMap: Record<string, MetricContextState["activeMetric"]> = {
      mastery: "mastery",
      pace: "pace",
      behavior: "behavior",
      programs: undefined
    };
    setMetricContext({ activeMetric: metricMap[metricId], activeTile: metricId });
    drilldownRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const updateFilters = (partial: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  };

  const clientOptions = clients.map((client) => ({
    value: client.id,
    label: client.name,
    description: `${client.age} yrs · ${client.hoursPerWeek} hrs/wk`,
    meta: client.bcba
  }));

  return (
    <main className="mx-auto max-w-[1440px] px-6 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-3 rounded-full bg-primary-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-primary-500">
            ABA Analytics
            <span className="rounded-full bg-primary-500 px-2 py-1 text-[0.65rem] text-white">BCBA</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">
            Insight console for client programming
          </h1>
          <p className="max-w-2xl text-sm text-slate-500 dark:text-slate-300">
            Monitor acquisition, behaviors, and maintenance in one view. Filters apply instantly so you can pivot analysis
            without losing context. Drill directly into programs with the live metrics above.
          </p>
        </div>
        <ThemeSwitcher />
      </div>

      <div className="flex flex-col gap-6 md:flex-row">
        <FiltersSidebar
          filters={filters}
          updateFilters={updateFilters}
          availableDomains={availableDomains}
          availablePhases={availablePhases}
          availableSettings={settingFilters}
          availableStaff={availableStaff}
          availableBehaviors={behaviorFilters}
        />

        <section className="flex-1 space-y-6">
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)]">
            <SearchSelect
              label="Client"
              placeholder="Search clients"
              value={selectedClientId}
              onChange={(value) => {
                setSelectedClientId(value);
                setFilters(createInitialFilters());
                setMetricContext({});
              }}
              options={clientOptions}
              badge={selectedClient ? selectedClient.displayId : undefined}
            />
          </div>

          <SummaryCards metrics={metricTiles} onNavigate={handleMetricNavigate} activeMetricId={metricContext.activeTile} />

          <CumulativeChart
            data={cumulativeSeries}
            title="Cumulative mastery vs. introductions"
            subtitle="Visualize growth trajectory and introduction pacing"
            showMaintenance={filters.showMaintenance}
            timeframeLabel={timeframeLabels[filters.timeframe]}
          />

          <div ref={drilldownRef}>
            <ProgramDrilldown rows={programRows} activeMetric={metricContext.activeMetric} />
          </div>
        </section>
      </div>
    </main>
  );
}
