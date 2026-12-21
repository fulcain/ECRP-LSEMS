"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useTabParam } from "@/app/hooks/useTabParam";
import { ROUTES } from "@/configs/routes";
import { PageContainer } from "@/components/ui/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { LoadingState } from "@/components/ui/loading-state";
import { SupervisorTabs } from "./components/SupervisorTabs";

// Each tab is its own chunk: the page loads only the tab on screen and shows a
// loading state while the next one arrives, instead of shipping every tab and
// re-requesting the page on each click.
const LOAProcessor = dynamic(
  () => import("./components/LOAProcessor").then((mod) => mod.LOAProcessor),
  { loading: () => <LoadingState label="Loading LOA processing" /> },
);
const MeetingAgendaProcessor = dynamic(
  () =>
    import("./components/MeetingAgendaProcessor").then(
      (mod) => mod.MeetingAgendaProcessor,
    ),
  { loading: () => <LoadingState label="Loading meeting agendas" /> },
);
const ContractSigningProcessor = dynamic(
  () =>
    import("./components/ContractSigningProcessor").then(
      (mod) => mod.ContractSigningProcessor,
    ),
  { loading: () => <LoadingState label="Loading contract signing" /> },
);
const PromotionProcessor = dynamic(
  () =>
    import("./components/PromotionProcessor").then(
      (mod) => mod.PromotionProcessor,
    ),
  { loading: () => <LoadingState label="Loading promotions" /> },
);
const ResignationProcessor = dynamic(
  () =>
    import("./components/ResignationProcessor").then(
      (mod) => mod.ResignationProcessor,
    ),
  { loading: () => <LoadingState label="Loading resignations" /> },
);
const EmployeeDirectory = dynamic(
  () =>
    import("./components/EmployeeDirectory").then(
      (mod) => mod.EmployeeDirectory,
    ),
  { loading: () => <LoadingState label="Loading employees" /> },
);

const SUPERVISOR_TABS = [
  "loa",
  "meetings",
  "contract",
  "promotions",
  "resignations",
  "employees",
] as const;

export default function SupervisorPage() {
  const pathname = usePathname();
  const [requestedTab, setRequestedTab] = useTabParam(
    "supervisor-tab",
    SUPERVISOR_TABS,
    "loa",
  );
  const activeTab = pathname === ROUTES.management.supervisorStp ? "stp" : requestedTab;

  return (
    <PageContainer>
      <PageHeader
        title="Supervisor Tools"
        subtitle="Manage LOA processing, meeting agendas, contract signings, promotions, resignations, and supervisor tasks"
      />
      {/* Tab Selector + Content, at the same width as the heading above them */}
      <div className="w-full">
        <SupervisorTabs
          active={activeTab}
          onChange={(tab) => {
            if (tab !== "stp") setRequestedTab(tab);
          }}
        />

        {/* Tab Content */}
        {activeTab === "loa" && <LOAProcessor />}
        {activeTab === "meetings" && <MeetingAgendaProcessor />}
        {activeTab === "contract" && <ContractSigningProcessor />}
        {activeTab === "promotions" && <PromotionProcessor />}
        {activeTab === "resignations" && <ResignationProcessor />}
        {activeTab === "employees" && <EmployeeDirectory />}
      </div>
    </PageContainer>
  );
}
