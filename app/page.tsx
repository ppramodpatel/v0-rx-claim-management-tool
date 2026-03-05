"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { Dashboard } from "@/components/dashboard"
import { IntakeChangeFiles } from "@/components/intake-change-files"
import { GPILevels } from "@/components/gpi-levels"
import { ClientFilters } from "@/components/client-filters"
import { ConditionalLogic } from "@/components/conditional-logic"
import { NDCImpactAnalysis } from "@/components/ndc-impact-analysis"
import { ManualOverride } from "@/components/manual-override"
import { ReportingCenter } from "@/components/reporting-center"
import { Profiles } from "@/components/profiles"
import { ExecutionScheduling } from "@/components/execution-scheduling"
import { AuditLogs } from "@/components/audit-logs"
import { MACListReconciliation } from "@/components/mac-list-reconciliation"
import { CDUROverrideManager } from "@/components/cdur-override-manager"
import type { NavigationItem } from "@/lib/types"

export default function Home() {
  const [activeSection, setActiveSection] = useState<NavigationItem>("dashboard")

  const renderSection = () => {
    switch (activeSection) {
      case "dashboard":
        return <Dashboard onNavigate={setActiveSection} />
      case "intake-change-files":
        return <IntakeChangeFiles />
      case "gpi-levels":
        return <GPILevels />
      case "client-filters":
        return <ClientFilters />
      case "conditional-logic":
        return <ConditionalLogic />
      case "ndc-impact-analysis":
        return <NDCImpactAnalysis />
      case "manual-override":
        return <ManualOverride />
      case "reporting-center":
        return <ReportingCenter />
      case "profiles":
        return <Profiles />
      case "execution":
        return <ExecutionScheduling />
      case "audit-logs":
        return <AuditLogs />
      case "mac-list":
        return <MACListReconciliation />
      case "cdur-manager":
        return <CDUROverrideManager />
      default:
        return <Dashboard onNavigate={setActiveSection} />
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Navigation activeSection={activeSection} onNavigate={setActiveSection} />
      <main className="ml-60 flex-1 p-6">
        {renderSection()}
      </main>
    </div>
  )
}
