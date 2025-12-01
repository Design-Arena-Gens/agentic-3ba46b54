"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import classNames from "classnames";

interface MultiSelectOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
}

interface MultiSelectProps {
  values: string[];
  onChange: (values: string[]) => void;
  options: MultiSelectOption[];
  label: string;
  placeholder?: string;
  collapsible?: boolean;
}

export function MultiSelect({
  values,
  onChange,
  options,
  label,
  placeholder = "Select",
  collapsible = false
}: MultiSelectProps) {
  const [open, setOpen] = useState(!collapsible);
  const [search, setSearch] = useState("");
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!collapsible) return;
    const closeOnOutside = (event: MouseEvent) => {
      if (!wrapperRef.current) return;
      if (wrapperRef.current.contains(event.target as Node)) return;
      setOpen(false);
      setSearch("");
    };
    document.addEventListener("mousedown", closeOnOutside);
    return () => document.removeEventListener("mousedown", closeOnOutside);
  }, [collapsible]);

  const filteredOptions = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return options;
    return options.filter((option) =>
      [option.label, option.description, option.badge]
        .filter(Boolean)
        .some((text) => text!.toLowerCase().includes(needle))
    );
  }, [options, search]);

  const toggleValue = (value: string) => {
    if (values.includes(value)) {
      onChange(values.filter((item) => item !== value));
    } else {
      onChange([...values, value]);
    }
  };

  const clear = () => onChange([]);

  return (
    <div ref={wrapperRef} className="space-y-2 rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm ring-1 ring-transparent transition hover:border-primary-200 hover:ring-primary-100 dark:border-slate-700 dark:bg-slate-900/40 dark:hover:border-primary-700 dark:hover:ring-primary-800/40">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">{label}</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            {values.length ? `${values.length} selected` : placeholder}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {values.length > 0 && (
            <button
              type="button"
              onClick={clear}
              className="text-xs text-primary-500 hover:text-primary-600"
            >
              Clear
            </button>
          )}
          {collapsible && (
            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-300"
            >
              {open ? "−" : "+"}
            </button>
          )}
        </div>
      </div>
      {open && (
        <>
          <div className="relative">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Filter ${label.toLowerCase()}`}
              className="w-full rounded-xl border border-slate-200 bg-white/60 px-3 py-2 text-sm shadow-inner focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-primary-600 dark:focus:ring-primary-900/60"
            />
            <span className="pointer-events-none absolute right-3 top-2.5 text-xs text-slate-400">⌕</span>
          </div>
          <div className="max-h-48 space-y-1 overflow-y-auto pt-2">
            {filteredOptions.map((option) => {
              const active = values.includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => toggleValue(option.value)}
                  className={classNames(
                    "w-full rounded-xl border border-transparent px-3 py-2 text-left text-sm transition",
                    active
                      ? "border-primary-500/50 bg-primary-100/70 text-primary-700 dark:border-primary-500/70 dark:bg-primary-500/20 dark:text-primary-100"
                      : "hover:border-primary-200 hover:bg-primary-50/60 dark:hover:border-primary-500/40 dark:hover:bg-primary-500/10"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{option.label}</span>
                    {option.badge && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[0.65rem] uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                        {option.badge}
                      </span>
                    )}
                  </div>
                  {option.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{option.description}</p>
                  )}
                </button>
              );
            })}
            {filteredOptions.length === 0 && (
              <p className="rounded-xl border border-dashed border-slate-200 px-3 py-6 text-center text-sm text-slate-400 dark:border-slate-700 dark:text-slate-500">
                No matches
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
