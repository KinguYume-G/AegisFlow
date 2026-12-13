import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { DashboardWorkbench, type DashboardRun } from "./dashboard-workbench";

function run(index: number, status: string, title: string): DashboardRun {
  const suffix = index.toString().padStart(12, "0");
  return {
    run_id: `11111111-1111-4111-8111-${suffix}`,
    tenant_id: "22222222-2222-4222-8222-222222222222",
    status,
    source_type: "prd",
    title,
    requested_by: "urn:aegisflow:local-mvp|developer",
    created_at: "2026-09-09T00:00:00Z",
    updated_at: "2026-09-09T00:00:00Z",
    displayCreatedAt: "9 Sept 2026, 08:00",
  };
}

const runs = [
  run(1, "running", "Active delivery"),
  run(2, "waiting_clarification", "Needs developer context"),
  run(3, "waiting_approval", "Needs reviewer decision"),
  run(4, "completed", "Completed delivery"),
  run(5, "failed", "Failed delivery"),
  run(6, "future_status", "Unknown but visible"),
];

describe("DashboardWorkbench", () => {
  it("shows only capability-appropriate Human actions while retaining failure evidence", () => {
    const { rerender } = render(
      <DashboardWorkbench runs={runs} canClarify canDecide={false} />,
    );

    expect(screen.getByText("Answer clarification")).toBeInTheDocument();
    expect(screen.queryByText("Review exact action")).not.toBeInTheDocument();
    expect(screen.getByText("Inspect failure evidence")).toBeInTheDocument();

    rerender(<DashboardWorkbench runs={runs} canClarify={false} canDecide />);
    expect(screen.queryByText("Answer clarification")).not.toBeInTheDocument();
    expect(screen.getByText("Review exact action")).toBeInTheDocument();
  });

  it("filters the inventory with explicit pressed state and an announced count", async () => {
    const user = userEvent.setup();
    render(<DashboardWorkbench runs={runs} canClarify canDecide={false} />);

    const completed = screen.getByRole("button", { name: /Completed 1 Evidence ready/i });
    await user.click(completed);

    expect(completed).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Completed delivery")).toBeInTheDocument();
    expect(screen.queryByText("Active delivery")).not.toBeInTheDocument();
    expect(screen.getByText("1 Run shown")).toHaveAttribute("aria-live", "polite");
  });

  it("keeps unknown truth visible in All and recovers from an empty filter", async () => {
    const user = userEvent.setup();
    render(
      <DashboardWorkbench
        runs={[run(6, "future_status", "Unknown but visible")]}
        canClarify
        canDecide={false}
      />,
    );

    expect(screen.getByText("Unknown but visible")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Completed 0 Evidence ready/i }));
    expect(screen.getByText("No Completed Runs")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show all Runs" }));
    expect(screen.getByText("Unknown but visible")).toBeInTheDocument();
  });
});
