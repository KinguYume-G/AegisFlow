"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import type { RunSummary } from "@/lib/contracts";
import { shortId } from "@/lib/format";

import { StatusPill } from "./status-pill";

type RunFilter = "all" | "active" | "attention" | "completed" | "failed";

export type DashboardRun = RunSummary & { displayCreatedAt: string };

const FILTERS: Array<{ id: RunFilter; label: string; hint: string }> = [
  { id: "all", label: "All", hint: "Full inventory" },
  { id: "active", label: "Active", hint: "Executing now" },
  { id: "attention", label: "Needs attention", hint: "Human checkpoint" },
  { id: "completed", label: "Completed", hint: "Evidence ready" },
  { id: "failed", label: "Failed", hint: "Review required" },
];

function matchesFilter(run: RunSummary, filter: RunFilter): boolean {
  if (filter === "all") return true;
  if (filter === "active") return run.status === "pending" || run.status === "running";
  if (filter === "attention") return run.status.startsWith("waiting_");
  if (filter === "completed") return run.status === "completed";
  return ["failed", "rejected", "cancelled"].includes(run.status);
}

function runCount(count: number): string {
  return `${count} ${count === 1 ? "Run" : "Runs"}`;
}

function filterHeading(filter: RunFilter): string {
  return FILTERS.find((item) => item.id === filter)?.label ?? "All";
}

interface DashboardWorkbenchProps {
  runs: DashboardRun[];
  canClarify: boolean;
  canDecide: boolean;
}

export function DashboardWorkbench({ runs, canClarify, canDecide }: DashboardWorkbenchProps) {
  const [filter, setFilter] = useState<RunFilter>("all");
  const visibleRuns = useMemo(() => runs.filter((run) => matchesFilter(run, filter)), [filter, runs]);
  const actionItems = useMemo(
    () => runs.flatMap((run) => {
      if (run.status === "waiting_clarification" && canClarify) {
        return [{ run, action: "Answer clarification", context: "Developer input required", tone: "amber" }];
      }
      if (run.status === "waiting_approval" && canDecide) {
        return [{ run, action: "Review exact action", context: "Independent Human decision required", tone: "amber" }];
      }
      if (run.status === "failed") {
        return [{ run, action: "Inspect failure evidence", context: "Run stopped safely", tone: "red" }];
      }
      return [];
    }),
    [canClarify, canDecide, runs],
  );

  return (
    <div className="dashboard-workbench">
      <section aria-label="Run status filters" className="status-filters">
        {FILTERS.map((item) => {
          const count = runs.filter((run) => matchesFilter(run, item.id)).length;
          return (
            <button
              aria-pressed={filter === item.id}
              className={`status-filter status-filter--${item.id}`}
              key={item.id}
              onClick={() => setFilter(item.id)}
              type="button"
            >
              <span>{item.label}</span>
              <strong>{count}</strong>
              <small>{item.hint}</small>
            </button>
          );
        })}
      </section>

      <section aria-labelledby="attention-heading" className="attention-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Human attention</p>
            <h2 id="attention-heading">Your action inbox</h2>
          </div>
          <span>{actionItems.length} {actionItems.length === 1 ? "action" : "actions"}</span>
        </div>
        {actionItems.length === 0 ? (
          <div className="attention-empty"><span>✓</span><div><b>No action required</b><p>There are no capability-matched Human checkpoints.</p></div></div>
        ) : (
          <div className="attention-list">
            {actionItems.map(({ run, action, context, tone }) => (
              <Link className="attention-row" href={`/runs/${run.run_id}`} key={run.run_id}>
                <span aria-hidden="true" className={`attention-signal attention-signal--${tone}`} />
                <span className="attention-copy"><b>{run.title}</b><small>{context} · RUN-{shortId(run.run_id).toUpperCase()}</small></span>
                <strong>{action}<span aria-hidden="true"> →</span></strong>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="panel panel--runs" id="runs">
        <div className="panel-heading">
          <div><p className="eyebrow">Run inventory</p><h2>{filterHeading(filter)} Runs</h2></div>
          <span aria-live="polite">{runCount(visibleRuns.length)} shown</span>
        </div>
        {visibleRuns.length === 0 ? (
          <div className="empty-state empty-state--compact">
            <span aria-hidden="true">⌁</span>
            <h3>No {filterHeading(filter)} Runs</h3>
            <p>The authoritative inventory has no Runs in this state.</p>
            {filter !== "all" && <button className="button button--secondary" onClick={() => setFilter("all")} type="button">Show all Runs</button>}
          </div>
        ) : (
          <div className="run-list">
            {visibleRuns.map((run) => (
              <Link className="run-row" href={`/runs/${run.run_id}`} key={run.run_id}>
                <span className={`run-row__signal run-row__signal--${run.status}`} />
                <span className="run-row__main"><b>{run.title}</b><small>{run.source_type.toUpperCase()} · {shortId(run.run_id)} · {run.displayCreatedAt}</small></span>
                <StatusPill status={run.status} /><span aria-hidden="true" className="run-row__arrow">→</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
