"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  FileText,
  Users,
  Clock,
  AlertTriangle,
  Plus,
  Upload,
  Search,
  Play,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  XCircle,
} from "lucide-react"
import { recentActivity, scheduledExecutions } from "@/lib/mock-data"
import type { NavigationItem } from "@/lib/types"

interface DashboardProps {
  onNavigate: (section: NavigationItem) => void
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const kpiTiles = [
    {
      label: "Pending Reclassifications",
      value: "589",
      trend: "+12% from last week",
      trendUp: true,
      icon: FileText,
      iconColor: "text-amber-500",
      iconBg: "bg-amber-50",
      nav: "ndc-impact-analysis" as NavigationItem,
    },
    {
      label: "Active Profiles",
      value: "4",
      trend: "1 created this week",
      trendUp: true,
      icon: Users,
      iconColor: "text-[#00A758]",
      iconBg: "bg-[#E6F7EF]",
      nav: "profiles" as NavigationItem,
    },
    {
      label: "Last Execution",
      value: "2h ago",
      trend: "Success",
      trendUp: true,
      icon: Clock,
      iconColor: "text-[#0066CC]",
      iconBg: "bg-blue-50",
      nav: "audit-logs" as NavigationItem,
    },
    {
      label: "Affected NDCs",
      value: "3,456",
      trend: "127 high risk",
      trendUp: false,
      icon: AlertTriangle,
      iconColor: "text-red-500",
      iconBg: "bg-red-50",
      nav: "ndc-impact-analysis" as NavigationItem,
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Overview of GPI reclassification activity and system status
        </p>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiTiles.map((tile) => {
          const Icon = tile.icon
          return (
            <Card
              key={tile.label}
              className="cursor-pointer transition-shadow hover:shadow-md"
              onClick={() => onNavigate(tile.nav)}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[13px] font-medium text-muted-foreground">
                      {tile.label}
                    </p>
                    <p className="mt-2 text-3xl font-semibold text-foreground">
                      {tile.value}
                    </p>
                    <div className="mt-2 flex items-center gap-1">
                      {tile.trendUp ? (
                        tile.label === "Last Execution" ? (
                          <CheckCircle className="h-3.5 w-3.5 text-[#10B981]" />
                        ) : (
                          <TrendingUp className="h-3.5 w-3.5 text-[#10B981]" />
                        )
                      ) : (
                        <TrendingDown className="h-3.5 w-3.5 text-red-500" />
                      )}
                      <span className="text-xs text-muted-foreground">{tile.trend}</span>
                    </div>
                  </div>
                  <div className={cn(tile.iconBg, "rounded-lg p-2.5")}>
                    <Icon className={cn("h-5 w-5", tile.iconColor)} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Activity + Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Recent Activity */}
        <Card className="lg:col-span-3">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[360px] pr-4">
              <div className="space-y-1">
                {Object.entries(
                  recentActivity.reduce(
                    (groups, item) => {
                      const group = item.group
                      if (!groups[group]) groups[group] = []
                      groups[group].push(item)
                      return groups
                    },
                    {} as Record<string, typeof recentActivity>
                  )
                ).map(([group, items]) => (
                  <div key={group}>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground py-2">
                      {group}
                    </p>
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-3 rounded-md p-2.5 hover:bg-secondary transition-colors"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E6F7EF] text-xs font-semibold text-[#00A758]">
                          {item.user === "System"
                            ? "SY"
                            : item.user
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] text-foreground">
                            <span className="font-medium">{item.user}</span>{" "}
                            {item.action}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {item.time} &middot; {item.affected}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              className="w-full justify-start gap-3 bg-[#00A758] text-white hover:bg-[#008C48]"
              onClick={() => onNavigate("profiles")}
            >
              <Plus className="h-4 w-4" /> Create New Profile
            </Button>
            <Button
              className="w-full justify-start gap-3 bg-[#00A758] text-white hover:bg-[#008C48]"
              onClick={() => onNavigate("intake-change-files")}
            >
              <Upload className="h-4 w-4" /> Upload Change File
            </Button>
            <Button
              className="w-full justify-start gap-3 bg-[#00A758] text-white hover:bg-[#008C48]"
              onClick={() => onNavigate("ndc-impact-analysis")}
            >
              <Search className="h-4 w-4" /> View Impact Analysis
            </Button>
            <Button
              className="w-full justify-start gap-3 bg-[#00A758] text-white hover:bg-[#008C48]"
              onClick={() => onNavigate("execution")}
            >
              <Play className="h-4 w-4" /> Run Manual Execution
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Executions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Upcoming Executions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    Profile Name
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    Next Run
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    Environments
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {scheduledExecutions.map((exec) => (
                  <tr
                    key={exec.id}
                    className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors"
                  >
                    <td className="px-4 py-3 font-medium text-foreground">
                      {exec.profileName}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground" suppressHydrationWarning>
                      {new Date(exec.nextRun).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                        timeZone: "UTC",
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {exec.environments.map((env) => (
                          <Badge
                            key={env}
                            variant="outline"
                            className="text-[11px] font-medium"
                          >
                            {env}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        className={cn(
                          "text-[11px]",
                          exec.status === "Active"
                            ? "bg-[#E6F7EF] text-[#00A758] hover:bg-[#E6F7EF]"
                            : "bg-amber-50 text-amber-600 hover:bg-amber-50"
                        )}
                      >
                        {exec.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(" ")
}
