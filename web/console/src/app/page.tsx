import Link from "next/link";
import { redirect } from "next/navigation";

import { DashboardWorkbench } from "@/components/dashboard-workbench";
import { LogoutButton } from "@/components/logout-button";
import { CoreApiError, getDashboardData } from "@/lib/core-client";
import { formatDate } from "@/lib/format";

export default async function DashboardPage() {
  let loaded: Awaited<ReturnType<typeof getDashboardData>> | null = null;
  let failureCode = "console_unavailable";
  try {
    loaded = await getDashboardData();
  } catch (error) {
    if (error instanceof CoreApiError && error.status === 401) {
      redirect("/login?reason=authentication_required");
    }
    failureCode = error instanceof CoreApiError ? error.code : failureCode;
  }
  if (!loaded) {
    return (
      <div className="page-shell"><div className="connection-error"><span>Disconnected</span><h1>Control plane is not reachable</h1><p>Start the local Compose profile, then refresh this page.</p><code>{failureCode}</code></div></div>
    );
  }

    const { session, tenant, profile, runs, csrf } = loaded;
    const canCreate = tenant.capabilities.includes("run:execute");
    const canDecide = tenant.capabilities.includes("approval:decide");

    return (
      <div className="page-shell">
        <section className="control-room-hero">
          <div className="control-room-hero__copy">
            <p className="eyebrow">Control Room / {tenant.slug}</p>
            <h1>Governed delivery,<br /><em>ready for action.</em></h1>
            <p>See what is running, what needs Human authority and which evidence supports every outcome.</p>
          </div>
          <div className="control-room-hero__actions">
            {canCreate && <Link className="button button--primary button--large" href="/runs/new">＋ Start a Run</Link>}
            {csrf && <LogoutButton csrf={csrf} />}
          </div>
          <dl className="posture-strip" aria-label="Active control-plane posture">
            <div><dt>Execution</dt><dd>Temporal + LangGraph</dd></div>
            <div><dt>Isolation</dt><dd>Docker Sandbox</dd></div>
            <div><dt>Authority</dt><dd>Human decides</dd></div>
            <div><dt>GitHub effect</dt><dd>{profile.github_effect_mode === "dry_run" ? "Dry-run only" : "Enabled"}</dd></div>
          </dl>
        </section>

        <section className="dashboard-main-grid">
          <DashboardWorkbench
            runs={runs.items.map((run) => ({ ...run, displayCreatedAt: formatDate(run.created_at) }))}
            canClarify={canCreate}
            canDecide={canDecide}
          />

          <aside className="panel governance-panel" id="governance">
            <p className="eyebrow">Runtime posture</p><h2>Governance is active</h2>
            <ul className="posture-list">
              <li><span>Identity</span><b>{session.profile === "local_mvp" ? "Two local actors" : "OIDC"}</b></li>
              <li><span>Model</span><b>{profile.model_mode === "ollama" ? "Local Ollama" : "Disabled"}</b></li>
              <li><span>GitHub effect</span><b>{profile.github_effect_mode === "dry_run" ? "Dry-run only" : "Enabled"}</b></li>
              <li><span>Authority</span><b>Human decides</b></li>
            </ul>
            <div className="governance-rule"><span>Policy #1</span><p>Agents may propose and test. They cannot grant their own authority.</p></div>
          </aside>
        </section>
      </div>
    );
}
