"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import type { NavigationItem } from "@/lib/types"
import {
  LayoutDashboard,
  Settings,
  FolderOpen,
  Hash,
  Target,
  GitBranch,
  BarChart3,
  FileEdit,
  Search,
  Zap,
  User,
  CalendarDays,
  Eye,
  ScrollText,
  DollarSign,
  Activity,
  ChevronDown,
  FileDown,
  HelpCircle,
} from "lucide-react"

interface NavGroup {
  id: string
  label: string
  icon: React.ElementType
  children: { id: NavigationItem; label: string; icon: React.ElementType }[]
  autoNavigate?: NavigationItem
}

const navItems: (
  | { id: NavigationItem; label: string; icon: React.ElementType; type: "item" }
  | (NavGroup & { type: "group" })
)[] = [
  { type: "item", id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { type: "item", id: "intake-change-files", label: "Intake & Change Files", icon: FolderOpen },
  {
    type: "group",
    id: "ndc-impact",
    label: "NDC Impact",
    icon: BarChart3,
    autoNavigate: "reporting-center",
    children: [
      { id: "reporting-center", label: "Reporting Center", icon: BarChart3 },
      { id: "ndc-impact-analysis", label: "NDC Impact Analysis", icon: Search },
      { id: "manual-override", label: "Manual Override & Exceptions", icon: FileEdit },
    ],
  },
  {
    type: "group",
    id: "configuration",
    label: "Configuration",
    icon: Settings,
    children: [
      { id: "gpi-levels", label: "GPI Levels & Wildcarding", icon: Hash },
      { id: "client-filters", label: "Client/List Filters", icon: Target },
      { id: "conditional-logic", label: "Conditional Logic Builder", icon: GitBranch },
    ],
  },
  {
    type: "group",
    id: "execution-profiles",
    label: "Execution & Profiles",
    icon: Zap,
    children: [
      { id: "profiles", label: "Execution Profiles", icon: User },
      { id: "execution", label: "Execution & Scheduling", icon: CalendarDays },
    ],
  },
  {
    type: "group",
    id: "monitoring-audit",
    label: "Monitoring & Audit",
    icon: Eye,
    children: [
      { id: "audit-logs", label: "Audit Logs", icon: ScrollText },
      { id: "mac-list", label: "MAC List Reconciliation", icon: DollarSign },
      { id: "cdur-manager", label: "CDUR Override Manager", icon: Activity },
    ],
  },
]

interface NavigationProps {
  activeSection: NavigationItem
  onNavigate: (section: NavigationItem) => void
}

export function Navigation({ activeSection, onNavigate }: NavigationProps) {
  const [expandedGroups, setExpandedGroups] = useState<string[]>(() => {
    // Auto-expand groups that contain the active section
    const expanded: string[] = []
    for (const item of navItems) {
      if (item.type === "group") {
        if (item.children.some((c) => c.id === activeSection)) {
          expanded.push(item.id)
        }
      }
    }
    return expanded.length > 0 ? expanded : ["configuration"]
  })

  const toggleGroup = (groupId: string, autoNav?: NavigationItem) => {
    setExpandedGroups((prev) => {
      if (prev.includes(groupId)) {
        return prev.filter((g) => g !== groupId)
      }
      return [...prev, groupId]
    })
    if (autoNav) {
      onNavigate(autoNav)
    }
  }

  const isChildActive = (children: { id: NavigationItem }[]) => {
    return children.some((c) => c.id === activeSection)
  }

  return (
    <nav
      className="fixed left-0 top-0 flex h-screen w-60 flex-col bg-[#002677] overflow-y-auto"
      aria-label="Main navigation"
    >
      {/* Logo / Brand */}
      <div className="flex h-16 items-center gap-3 border-b border-white/15 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#FF612B]">
          <span className="text-sm font-bold text-white">Rx</span>
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-white">RxCLAIM</span>
          <span className="text-[11px] text-white/60">GPI Management</span>
        </div>
      </div>

      {/* Nav Items */}
      <div className="flex-1 py-3 px-3">
        {navItems.map((item) => {
          if (item.type === "item") {
            const Icon = item.icon
            const isActive = activeSection === item.id
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-[13px] font-medium transition-colors",
                  isActive
                    ? "border-l-[3px] border-l-[#FF612B] bg-white/12 text-white font-semibold"
                    : "text-white/65 hover:bg-white/8 hover:text-white"
                )}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {item.label}
              </button>
            )
          }

          // Group
          const isExpanded = expandedGroups.includes(item.id)
          const hasActive = isChildActive(item.children)
          const GroupIcon = item.icon

          return (
            <div key={item.id} className="mt-1">
              <button
                onClick={() => toggleGroup(item.id, item.autoNavigate)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-[13px] font-medium transition-colors",
                  hasActive
                    ? "text-white font-semibold"
                    : "text-white/65 hover:bg-white/8 hover:text-white"
                )}
              >
                <GroupIcon className="h-[18px] w-[18px] shrink-0" />
                <span className="flex-1 text-left">{item.label}</span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 transition-transform duration-200",
                    isExpanded ? "rotate-0" : "-rotate-90"
                  )}
                />
              </button>

              {isExpanded && (
                <div className="ml-4 mt-0.5 space-y-0.5 border-l border-white/15 pl-3">
                  {item.children.map((child) => {
                    const ChildIcon = child.icon
                    const isActive = activeSection === child.id
                    return (
                      <button
                        key={child.id}
                        onClick={() => onNavigate(child.id)}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-[13px] transition-colors",
                          isActive
                            ? "border-l-[3px] border-l-[#FF612B] bg-white/12 text-white font-semibold -ml-[calc(0.75rem+1px)] pl-[calc(0.75rem+1px+0.75rem)]"
                            : "text-white/55 hover:bg-white/8 hover:text-white"
                        )}
                      >
                        <ChildIcon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{child.label}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Documentation Download */}
      <div className="border-t border-white/15 px-3 py-2">
        <a
          href="/RxCLAIM-Documentation.html"
          download="RxCLAIM-GPI-Management-Documentation.html"
          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-[12px] text-white/55 hover:bg-white/8 hover:text-white transition-colors"
        >
          <FileDown className="h-4 w-4 shrink-0" />
          <span>Download Documentation</span>
        </a>
        <a
          href="/RxCLAIM-GPI-Reclassification-Management-Documentation.md"
          download
          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-[12px] text-white/55 hover:bg-white/8 hover:text-white transition-colors"
        >
          <HelpCircle className="h-4 w-4 shrink-0" />
          <span>Documentation (Markdown)</span>
        </a>
      </div>

      {/* Footer */}
      <div className="border-t border-white/15 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FF612B] text-xs font-semibold text-white">
            SJ
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium text-white">Sarah Johnson</span>
            <span className="text-[11px] text-white/55">Sr. Analyst</span>
          </div>
        </div>
      </div>
    </nav>
  )
}
