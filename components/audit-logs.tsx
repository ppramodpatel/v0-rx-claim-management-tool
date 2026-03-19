"use client"

import { useState, useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Search,
  Download,
  Eye,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Calendar,
  FileText,
  GitBranch,
  GitMerge,
  ArrowRightLeft,
  Copy,
  Ban,
  RefreshCw,
} from "lucide-react"
import { auditLogEntries } from "@/lib/mock-data"
import { toast } from "sonner"

type LogEntry = (typeof auditLogEntries)[number]

export function AuditLogs() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [dateRange, setDateRange] = useState("7")
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null)
  const [page, setPage] = useState(0)
  const perPage = 8

  const filtered = useMemo(() => {
    return auditLogEntries.filter((entry) => {
      const matchesSearch =
        entry.profile.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.action.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesStatus =
        statusFilter === "all" || entry.status.toLowerCase() === statusFilter.toLowerCase()
      return matchesSearch && matchesStatus
    })
  }, [searchTerm, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))
  const paginated = filtered.slice(page * perPage, (page + 1) * perPage)

  const totalExecutions = auditLogEntries.filter(
    (e) => e.action.includes("Execution") || e.action.includes("Execute")
  ).length
  const successCount = auditLogEntries.filter((e) => e.status === "Success").length
  const warningCount = auditLogEntries.filter((e) => e.status === "Warning").length
  const failedCount = auditLogEntries.filter((e) => e.status === "Failed").length
  const successRate =
    auditLogEntries.length > 0
      ? ((successCount / auditLogEntries.length) * 100).toFixed(1)
      : "0"

  const getStatusIcon = (status: string, size = "h-3.5 w-3.5") => {
    switch (status) {
      case "Success":
        return <CheckCircle className={`${size} text-[#10B981]`} />
      case "Failed":
        return <XCircle className={`${size} text-red-500`} />
      case "Warning":
        return <AlertTriangle className={`${size} text-[#F59E0B]`} />
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Success":
        return "bg-[#E8F5E9] text-[#007000] hover:bg-[#E8F5E9]"
      case "Failed":
        return "bg-red-50 text-red-600 hover:bg-red-50"
      case "Warning":
        return "bg-amber-50 text-amber-600 hover:bg-amber-50"
      default:
        return "bg-blue-50 text-[#0C55B8] hover:bg-blue-50"
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Audit Logs</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Detailed execution history with timestamps, users, and changes
          </p>
        </div>
        <Button
          className="bg-[#0C55B8] hover:bg-[#0A4A9E] text-white font-medium"
          onClick={() => toast.success("Downloading audit report...")}
        >
          <Download className="mr-2 h-4 w-4" /> Download Report
        </Button>
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-[1fr_200px_180px] gap-4 items-end">
            <div>
              <p className="text-xs font-medium text-foreground mb-1.5">Search</p>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by profile, user, or action..."
                  className="pl-9 text-sm"
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setPage(0) }}
                />
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-foreground mb-1.5">Status</p>
              <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(0) }}>
                <SelectTrigger className="text-sm">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="Success">Success</SelectItem>
                  <SelectItem value="Warning">Warning</SelectItem>
                  <SelectItem value="Failed">Error</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <p className="text-xs font-medium text-foreground mb-1.5">Date Range</p>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 Days</SelectItem>
                  <SelectItem value="14">Last 14 Days</SelectItem>
                  <SelectItem value="30">Last 30 Days</SelectItem>
                  <SelectItem value="90">Last 90 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table + Detail Panel */}
      <div className="flex gap-5 items-start">
        {/* Main Table */}
        <div className="flex-1 min-w-0">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-[13px]">
                  <thead>
                    <tr className="border-b-2 border-border bg-[#F8F9FC]">
                      <th className="px-3 py-2.5 text-left font-semibold text-[#0C55B8] uppercase text-[11px] tracking-wide">Timestamp</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-[#0C55B8] uppercase text-[11px] tracking-wide">User</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-[#0C55B8] uppercase text-[11px] tracking-wide">Action</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-[#0C55B8] uppercase text-[11px] tracking-wide">Profile</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-[#0C55B8] uppercase text-[11px] tracking-wide">Environment</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-[#0C55B8] uppercase text-[11px] tracking-wide">Status</th>
                      <th className="px-3 py-2.5 text-right font-semibold text-[#0C55B8] uppercase text-[11px] tracking-wide">GPIs</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-[#0C55B8] uppercase text-[11px] tracking-wide">Details</th>
                      <th className="px-3 py-2.5 text-center font-semibold text-[#0C55B8] uppercase text-[11px] tracking-wide">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((entry) => (
                      <tr
                        key={entry.id}
                        className={`border-b border-border last:border-0 hover:bg-blue-50/30 transition-colors cursor-pointer ${selectedLog?.id === entry.id ? "bg-blue-50/50" : ""}`}
                        onClick={() => setSelectedLog(entry)}
                      >
                        <td className="px-3 py-2.5 whitespace-nowrap" suppressHydrationWarning>
                          <span className="text-foreground" suppressHydrationWarning>
                            {new Date(entry.timestamp).toLocaleDateString("en-US", { month: "numeric", day: "numeric", year: "numeric", timeZone: "UTC" })}{" "}
                            {new Date(entry.timestamp).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true, timeZone: "UTC" })}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="text-[#0C55B8] font-medium">{entry.userName}</span>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="text-foreground">{entry.action}</span>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="text-foreground">{entry.profile}</span>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="text-xs text-muted-foreground">{entry.environment}</span>
                        </td>
                        <td className="px-3 py-2.5">
                          <Badge className={`${getStatusBadge(entry.status)} text-[10px] px-2 py-0.5`}>
                            <span className="flex items-center gap-1">
                              {getStatusIcon(entry.status)}
                              {entry.status === "Failed" ? "error" : entry.status.toLowerCase()}
                            </span>
                          </Badge>
                        </td>
                        <td className="px-3 py-2.5 text-right font-medium text-foreground">
                          {entry.gpis > 0 ? entry.gpis.toLocaleString() : "-"}
                        </td>
                        <td className="px-3 py-2.5 max-w-[180px]">
                          <p className="text-xs text-muted-foreground truncate" title={entry.details}>
                            {entry.details}
                          </p>
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
                            title="View Details"
                            onClick={(e) => { e.stopPropagation(); setSelectedLog(entry) }}
                          >
                            <Eye className="h-4 w-4 text-muted-foreground hover:text-[#0C55B8]" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                <p className="text-xs text-[#0C55B8]">
                  Showing {filtered.length > 0 ? page * perPage + 1 : 0}-{Math.min((page + 1) * perPage, filtered.length)} of {filtered.length} logs
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs h-7 px-3"
                    disabled={page === 0}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs h-7 px-3"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Log Details Panel */}
        <div className="w-[320px] shrink-0">
          <Card className="sticky top-4">
            <CardContent className="p-5">
              <h2 className="text-base font-semibold text-foreground mb-4">Log Details</h2>

              {!selectedLog ? (
                <div className="py-12 text-center">
                  <p className="text-sm text-[#0C55B8]">Select a log entry</p>
                  <p className="text-xs text-muted-foreground mt-1">to view details</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Status Badge */}
                  <Badge className={`${getStatusBadge(selectedLog.status)} text-xs px-3 py-1`}>
                    <span className="flex items-center gap-1.5">
                      {getStatusIcon(selectedLog.status, "h-4 w-4")}
                      {selectedLog.status.toUpperCase()}
                    </span>
                  </Badge>

                  <hr className="border-border" />

                  {/* Detail Fields */}
                  <div className="space-y-3.5">
                    <div>
                      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Timestamp</p>
                      <p className="text-sm font-medium text-foreground mt-0.5" suppressHydrationWarning>
                        {new Date(selectedLog.timestamp).toLocaleDateString("en-US", { month: "numeric", day: "numeric", year: "numeric", timeZone: "UTC" })}{" "}
                        {new Date(selectedLog.timestamp).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true, timeZone: "UTC" })}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">User</p>
                      <p className="text-sm font-medium text-foreground mt-0.5">{selectedLog.userName}@optum.com</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Action</p>
                      <p className="text-sm font-medium text-foreground mt-0.5">{selectedLog.action}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Profile</p>
                      <p className="text-sm font-semibold text-foreground mt-0.5">{selectedLog.profile}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Environment</p>
                      <p className="text-sm font-medium text-foreground mt-0.5">{selectedLog.environment}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">GPIs Processed</p>
                      <p className="text-sm font-medium text-foreground mt-0.5">
                        {selectedLog.gpis > 0 ? selectedLog.gpis.toLocaleString() : "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Excluded</p>
                      <p className="text-sm font-medium text-foreground mt-0.5">
                        {selectedLog.excluded > 0 ? selectedLog.excluded : "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Duration</p>
                      <p className="text-sm font-medium text-foreground mt-0.5">{selectedLog.duration}</p>
                    </div>
                  </div>

                  <hr className="border-border" />

                  {/* GPI Breakdown Section */}
                  {selectedLog.gpiBreakdown && (selectedLog.gpiBreakdown.replicated > 0 || selectedLog.gpiBreakdown.excluded > 0) && (
                    <>
                      <div>
                        <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-2">GPI Outcome Summary</p>
                        <div className="grid grid-cols-3 gap-2">
                          <div className="rounded-md bg-[#E8F5E9] p-2 text-center">
                            <p className="text-lg font-bold text-[#007000]">{selectedLog.gpiBreakdown.replicated.toLocaleString()}</p>
                            <p className="text-[9px] text-[#007000]">Replicated</p>
                          </div>
                          <div className="rounded-md bg-amber-50 p-2 text-center">
                            <p className="text-lg font-bold text-amber-600">{selectedLog.gpiBreakdown.modified.toLocaleString()}</p>
                            <p className="text-[9px] text-amber-600">Modified</p>
                          </div>
                          <div className="rounded-md bg-red-50 p-2 text-center">
                            <p className="text-lg font-bold text-red-500">{selectedLog.gpiBreakdown.excluded.toLocaleString()}</p>
                            <p className="text-[9px] text-red-500">Excluded</p>
                          </div>
                        </div>
                      </div>
                      
                      {/* Change Type Breakdown */}
                      <div>
                        <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-2">By Change Type</p>
                        <div className="flex flex-wrap gap-2">
                          <div className="flex items-center gap-1.5 text-xs bg-[#007000]/10 text-[#007000] px-2 py-1 rounded">
                            <GitBranch className="h-3 w-3" />
                            <span>{selectedLog.gpiBreakdown.splits} Splits</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded">
                            <GitMerge className="h-3 w-3" />
                            <span>{selectedLog.gpiBreakdown.merges} Merges</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs bg-[#0C55B8]/10 text-[#0C55B8] px-2 py-1 rounded">
                            <ArrowRightLeft className="h-3 w-3" />
                            <span>{selectedLog.gpiBreakdown.moves} Moves</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Exclusion Reasons */}
                      {selectedLog.excludedReasons && selectedLog.excludedReasons.length > 0 && (
                        <div>
                          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-2">Exclusion Reasons</p>
                          <div className="space-y-1.5">
                            {selectedLog.excludedReasons.map((reason: { reason: string; count: number }, idx: number) => (
                              <div key={idx} className="flex items-center justify-between text-xs bg-secondary/50 rounded px-2 py-1.5">
                                <span className="text-muted-foreground flex items-center gap-1.5">
                                  <Ban className="h-3 w-3 text-red-400" />
                                  {reason.reason}
                                </span>
                                <span className="font-medium text-foreground">{reason.count}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Sample GPIs */}
                      {selectedLog.sampleGpis && (
                        <div>
                          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-2">Sample GPIs</p>
                          <div className="space-y-2 text-[10px]">
                            {selectedLog.sampleGpis.replicated?.length > 0 && (
                              <div>
                                <p className="text-[9px] text-[#007000] font-medium mb-1 flex items-center gap-1">
                                  <CheckCircle className="h-3 w-3" /> Replicated
                                </p>
                                <div className="flex flex-wrap gap-1">
                                  {selectedLog.sampleGpis.replicated.slice(0, 3).map((gpi: string, i: number) => (
                                    <code key={i} className="bg-[#E8F5E9] text-[#007000] px-1.5 py-0.5 rounded text-[9px] font-mono">{gpi}</code>
                                  ))}
                                </div>
                              </div>
                            )}
                            {selectedLog.sampleGpis.modified?.length > 0 && (
                              <div>
                                <p className="text-[9px] text-amber-600 font-medium mb-1 flex items-center gap-1">
                                  <RefreshCw className="h-3 w-3" /> Modified
                                </p>
                                <div className="flex flex-wrap gap-1">
                                  {selectedLog.sampleGpis.modified.slice(0, 3).map((gpi: string, i: number) => (
                                    <code key={i} className="bg-amber-50 text-amber-600 px-1.5 py-0.5 rounded text-[9px] font-mono">{gpi}</code>
                                  ))}
                                </div>
                              </div>
                            )}
                            {selectedLog.sampleGpis.excluded?.length > 0 && (
                              <div>
                                <p className="text-[9px] text-red-500 font-medium mb-1 flex items-center gap-1">
                                  <XCircle className="h-3 w-3" /> Excluded
                                </p>
                                <div className="flex flex-wrap gap-1">
                                  {selectedLog.sampleGpis.excluded.slice(0, 3).map((gpi: string, i: number) => (
                                    <code key={i} className="bg-red-50 text-red-500 px-1.5 py-0.5 rounded text-[9px] font-mono">{gpi}</code>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      
                      <hr className="border-border" />
                    </>
                  )}

                  {/* Details text */}
                  <div>
                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Details</p>
                    <p className="text-xs text-foreground mt-1 leading-relaxed">{selectedLog.details}</p>
                  </div>

                  {/* View Full Report */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1 text-xs font-medium"
                      onClick={() => toast.success("Opening full report...")}
                    >
                      <FileText className="mr-1.5 h-3.5 w-3.5" /> Full Report
                    </Button>
                    <Button
                      variant="outline"
                      className="text-xs font-medium"
                      onClick={() => {
                        navigator.clipboard.writeText(JSON.stringify(selectedLog, null, 2))
                        toast.success("Log details copied to clipboard")
                      }}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Executions</p>
                <p className="text-2xl font-bold text-foreground mt-1">{totalExecutions}</p>
              </div>
              <Calendar className="h-5 w-5 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Success Rate</p>
                <p className="text-2xl font-bold text-[#10B981] mt-1">{successRate}%</p>
              </div>
              <CheckCircle className="h-5 w-5 text-[#10B981]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Warnings</p>
                <p className="text-2xl font-bold text-foreground mt-1">{warningCount}</p>
              </div>
              <AlertTriangle className="h-5 w-5 text-[#F59E0B]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Failures</p>
                <p className="text-2xl font-bold text-red-500 mt-1">{failedCount}</p>
              </div>
              <XCircle className="h-5 w-5 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
