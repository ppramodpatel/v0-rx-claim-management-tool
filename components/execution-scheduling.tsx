"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import {
  Plus,
  Search,
  CalendarDays,
  Clock,
  Play,
  Pause,
  Edit,
  Trash2,
  Eye,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  Timer,
} from "lucide-react"
import { scheduledExecutions } from "@/lib/mock-data"
import { toast } from "sonner"

function getTimeUntil(dateStr: string) {
  const target = new Date(dateStr)
  const now = new Date()
  const diff = target.getTime() - now.getTime()
  if (diff <= 0) return "Overdue"
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  if (days > 0) return `${days}d ${hours}h`
  return `${hours}h`
}

export function ExecutionScheduling() {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredSchedules = scheduledExecutions.filter((s) =>
    s.profileName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const activeCount = scheduledExecutions.filter((s) => s.status === "Active").length
  const pausedCount = scheduledExecutions.filter((s) => s.status === "Paused").length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Execution & Scheduling</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Schedule and monitor automated execution runs across environments
          </p>
        </div>
        <Button
          className="bg-[#00A758] text-white hover:bg-[#008C48]"
          onClick={() => toast.info("Schedule new execution modal would open")}
        >
          <Plus className="mr-2 h-4 w-4" /> Schedule New Execution
        </Button>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Total Schedules</p>
                <p className="text-2xl font-bold text-foreground mt-1">{scheduledExecutions.length}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E6F7EF]">
                <CalendarDays className="h-5 w-5 text-[#00A758]" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Active</p>
                <p className="text-2xl font-bold text-[#00A758] mt-1">{activeCount}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E6F7EF]">
                <CheckCircle className="h-5 w-5 text-[#00A758]" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Paused</p>
                <p className="text-2xl font-bold text-[#F59E0B] mt-1">{pausedCount}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50">
                <Pause className="h-5 w-5 text-[#F59E0B]" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Next Run</p>
                <p className="text-2xl font-bold text-foreground mt-1" suppressHydrationWarning>
                  {getTimeUntil(
                    scheduledExecutions
                      .filter((s) => s.status === "Active")
                      .sort((a, b) => new Date(a.nextRun).getTime() - new Date(b.nextRun).getTime())[0]?.nextRun || ""
                  )}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                <Timer className="h-5 w-5 text-[#0066CC]" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search schedules..."
                className="pl-9 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <span className="text-sm text-muted-foreground">{filteredSchedules.length} schedules</span>
          </div>
        </CardContent>
      </Card>

      {/* Schedules Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Scheduled Executions</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Profile Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Frequency</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Schedule Details</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Next Run</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Environments</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Active</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSchedules.map((schedule) => (
                  <tr
                    key={schedule.id}
                    className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="font-medium text-foreground">{schedule.profileName}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={
                          schedule.scheduleType === "Daily"
                            ? "bg-blue-50 text-[#0066CC] border-blue-200 hover:bg-blue-50"
                            : schedule.scheduleType === "Weekly"
                            ? "bg-[#E6F7EF] text-[#00A758] border-[#00A758]/20 hover:bg-[#E6F7EF]"
                            : "bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-50"
                        }
                      >
                        {schedule.scheduleType}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-muted-foreground">{schedule.frequency}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-foreground" suppressHydrationWarning>
                            {new Date(schedule.nextRun).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                              timeZone: "UTC",
                            })}
                          </p>
                          <p className="text-[11px] text-muted-foreground" suppressHydrationWarning>
                            {schedule.status === "Active" ? `in ${getTimeUntil(schedule.nextRun)}` : "Paused"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {schedule.environments.map((env) => (
                          <Badge
                            key={env}
                            variant="outline"
                            className={
                              env === "Production"
                                ? "bg-red-50 text-red-600 border-red-200 hover:bg-red-50 text-[10px]"
                                : env === "Staging"
                                ? "bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-50 text-[10px]"
                                : "bg-blue-50 text-[#0066CC] border-blue-200 hover:bg-blue-50 text-[10px]"
                            }
                          >
                            {env}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        className={
                          schedule.status === "Active"
                            ? "bg-[#E6F7EF] text-[#00A758] hover:bg-[#E6F7EF]"
                            : "bg-amber-50 text-amber-600 hover:bg-amber-50"
                        }
                      >
                        {schedule.status === "Active" ? (
                          <span className="flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" />
                            Active
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            Paused
                          </span>
                        )}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Switch checked={schedule.status === "Active"} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-0.5">
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="View Details">
                          <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Edit Schedule">
                          <Edit className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          title="Run Now"
                          onClick={() => toast.success(`Manually triggered: ${schedule.profileName}`)}
                        >
                          <Play className="h-3.5 w-3.5 text-[#00A758]" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Refresh">
                          <RefreshCw className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Delete">
                          <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Execution History */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Recent Execution History</CardTitle>
            <Button variant="outline" size="sm" className="text-xs">
              View All History
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Profile</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Trigger</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Started</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Duration</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">NDCs Processed</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { profile: "Medicare Part D Monthly Update", trigger: "Scheduled", started: "2026-03-04T06:00:00Z", duration: "2m 34s", ndcs: 2100, status: "Success" },
                  { profile: "Q1 2026 Commercial Reclassification", trigger: "Manual", started: "2026-03-03T15:30:00Z", duration: "47s", ndcs: 3456, status: "Success" },
                  { profile: "High-Risk Change Isolation", trigger: "Scheduled", started: "2026-03-03T22:00:00Z", duration: "12s", ndcs: 0, status: "Failed" },
                  { profile: "CDUR Clinical Review Batch", trigger: "Scheduled", started: "2026-03-03T14:00:00Z", duration: "1m 15s", ndcs: 890, status: "Success" },
                  { profile: "PAS Strength Level Processing", trigger: "Manual", started: "2026-02-25T09:00:00Z", duration: "3m 02s", ndcs: 4200, status: "Success" },
                ].map((exec, i) => (
                  <tr key={i} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">{exec.profile}</td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className={exec.trigger === "Scheduled" ? "bg-blue-50 text-[#0066CC] border-blue-200 hover:bg-blue-50" : "bg-secondary text-muted-foreground hover:bg-secondary"}>
                        {exec.trigger}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground" suppressHydrationWarning>
                      {new Date(exec.started).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" })}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{exec.duration}</td>
                    <td className="px-4 py-3 text-xs text-foreground">{exec.ndcs.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <Badge className={exec.status === "Success" ? "bg-[#E6F7EF] text-[#00A758] hover:bg-[#E6F7EF]" : "bg-red-50 text-red-600 hover:bg-red-50"}>
                        {exec.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="View Details">
                        <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                      </Button>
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
