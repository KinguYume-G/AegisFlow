"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface ConsoleNavigationProps {
  canCreate: boolean;
}

export function ConsoleNavigation({ canCreate }: ConsoleNavigationProps) {
  const pathname = usePathname();
  const onRunDetail = pathname.startsWith("/runs/") && pathname !== "/runs/new";
  const items = [
    { href: "/", label: "Overview", icon: "⌂", current: pathname === "/" },
    ...(canCreate
      ? [{ href: "/runs/new", label: "New Run", icon: "+", current: pathname === "/runs/new" }]
      : []),
    { href: "/#runs", label: "Runs", icon: "↻", current: onRunDetail },
    { href: "/#governance", label: "Governance", icon: "◇", current: false },
  ];

  return (
    <nav aria-label="Primary navigation" className="primary-nav">
      {items.map((item) => (
        <Link
          aria-current={item.current ? "page" : undefined}
          href={item.href}
          key={item.label}
          title={item.label}
        >
          <span aria-hidden="true" className="nav-icon">{item.icon}</span>
          <span className="nav-label">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
