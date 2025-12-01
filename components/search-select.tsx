"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import classNames from "classnames";

interface SelectOption {
  value: string;
  label: string;
  description?: string;
  meta?: string;
}

interface SearchSelectProps {
  value: string | null;
  onChange: (value: string | null) => void;
  options: SelectOption[];
  placeholder?: string;
  label?: string;
  allowClear?: boolean;
  badge?: string;
}

export function SearchSelect({
  value,
  onChange,
  options,
  placeholder = "Search",
  label,
  allowClear = true,
  badge
}: SearchSelectProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const selected = options.find((option) => option.value === value) ?? null;

  const filtered = useMemo(() => {
    const input = query.trim().toLowerCase();
    if (!input) return options;
    return options.filter((option) =>
      [option.label, option.description, option.meta]
        .filter(Boolean)
        .some((chunk) => chunk!.toLowerCase().includes(input))
    );
  }, [options, query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!wrapperRef.current) return;
      if (wrapperRef.current.contains(event.target as Node)) return;
      setOpen(false);
      setQuery("");
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  return (
    <div ref={wrapperRef} className="relative space-y-1">
      {label && (
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
          <span>{label}</span>
          {badge && <span className="rounded-full bg-primary-500/10 px-2 py-0.5 text-primary-500">{badge}</span>}
        </div>
      )}
      <div
        className={classNames(
          "group relative flex items-center justify-between rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-sm shadow-sm transition hover:border-primary-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/60 dark:hover:border-primary-700",
          open && "ring-2 ring-primary-400/50"
        )}
        onClick={() => setOpen(true)}
      >
        <div className="flex-1">
          <div className="text-[0.68rem] uppercase tracking-wide text-slate-400 dark:text-slate-500">{label}</div>
          <div className="text-sm font-medium text-slate-800 dark:text-slate-100">
            {selected ? selected.label : <span className="text-slate-400">{placeholder}</span>}
          </div>
        </div>
        {allowClear && selected && (
          <button
            type="button"
            className="rounded-full border border-transparent p-1 text-xs text-slate-400 hover:border-slate-300 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-200"
            onClick={(event) => {
              event.stopPropagation();
              onChange(null);
              setQuery("");
            }}
          >
            ✕
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2 dark:border-slate-700">
            <span className="text-slate-400">🔍</span>
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={placeholder}
              className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 dark:text-slate-100"
            />
          </div>
          <ul className="max-h-72 overflow-y-auto">
            {filtered.length === 0 && (
              <li className="px-4 py-3 text-sm text-slate-400">No matches</li>
            )}
            {filtered.map((option) => (
              <li
                key={option.value}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                  setQuery("");
                }}
                className={classNames(
                  "cursor-pointer space-y-0.5 border-b border-slate-50 px-4 py-2 text-sm transition last:border-none hover:bg-primary-50/70 dark:border-slate-800 dark:hover:bg-primary-500/20",
                  value === option.value && "bg-primary-50/90 text-primary-600 dark:bg-primary-500/30 dark:text-primary-100"
                )}
              >
                <div className="font-medium">{option.label}</div>
                {(option.description || option.meta) && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {[option.description, option.meta].filter(Boolean).join(" · ")}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
