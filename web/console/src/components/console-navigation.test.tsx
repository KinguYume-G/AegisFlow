import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ConsoleNavigation } from "./console-navigation";

const navigation = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
}));

describe("ConsoleNavigation", () => {
  beforeEach(() => {
    navigation.pathname = "/";
  });

  it("marks only the truthful global route as current", () => {
    navigation.pathname = "/runs/new";
    render(<ConsoleNavigation canCreate />);

    expect(screen.getByRole("link", { name: "New Run" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Overview" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Runs" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Governance" })).toHaveAttribute("href", "/#governance");
  });

  it("uses Runs as the current global destination for a Run detail", () => {
    navigation.pathname = "/runs/11111111-1111-4111-8111-111111111111";
    render(<ConsoleNavigation canCreate />);

    expect(screen.getByRole("link", { name: "Runs" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "New Run" })).not.toHaveAttribute("aria-current");
  });

  it("does not expose New Run when the server-approved actor cannot create", () => {
    render(<ConsoleNavigation canCreate={false} />);

    expect(screen.queryByRole("link", { name: "New Run" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Overview" })).toBeInTheDocument();
  });
});
