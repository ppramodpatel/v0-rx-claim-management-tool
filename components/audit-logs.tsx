"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
  ScrollText,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  Filter,
  RefreshCw,
} from "lucide-react"
import { auditLogEntries } from "@/lib/mock-data"
import { toast } from "sonner"

export function AuditLogs() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [componentFilter, setComponentFilter] = useState("all")

  const filtered = auditLogEntries.filter((entry) => {
    const matchesSearch =
      entry.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.details.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || entry.status === statusFilter
    const matchesComponent = componentFilter === "all" || entry.component === componentFilter
    return matchesSearch && matchesStatus && matchesComponent
  })

  const successCount = auditLogEntries.filter((e) => e.status === "Success").length
  const failedCount = auditLogEntries.filter((e) => e.status === "Failed").length

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Success":
        return <CheckCircle className="h-3.5 w-3.5 text-[#10B981]" />
      case "Failed":
        return <XCircle className="h-3.5 w-3.5 text-red-500" />
      case "Warning":
        return <AlertTriangle className="h-3.5 w-3.5 text-[#F59E0B]" />
      default:
        return <Info className="h-3.5 w-3.5 text-[#0066CC]" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Success":
        return "bg-[#E6F7EF] text-[#00A758] hover:bg-[#E6F7EF]"
      case "Failed":
        return "bg-red-50 text-red-600 hover:bg-red-50"
      case "Warning":
        return "bg-amber-50 text-amber-600 hover:bg-amber-50"
      default:
        return "bg-blue-50 text-[#0066CC] hover:bg-blue-50"
    }
  }

  const getComponentBadge = (component: string) => {
    switch (component) {
      case "Profiles":
      case "Execution":
        return "bg-blue-50 text-[#0066CC] border-blue-200 hover:bg-blue-50"
      case "Intake Change Files":
        return "bg-[#E6F7EF] text-[#00A758] border-[#00A758]/20 hover:bg-[#E6F7EF]"
      case "Manual Override":
      case "Conditional Logic":
        return "bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-50"
      case "Reporting":
        return "bg-secondary text-muted-foreground hover:bg-secondary"
      default:
        return "bg-secondary text-muted-foreground hover:bg-secondary"
    }
  }

  const uniqueComponents = [...new Set(auditLogEntries.map((e) => e.component))]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Audit Logs</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Complete activity trail for compliance, investigation, and user tracking
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => toast.success("Audit log exported")}>
            <Download className="mr-2 h-4 w-4" /> Export Logs
          </Button>
          <Button variant="outline" size="sm">
            <RefreshCw className="mr-2 h-4 w-4" /> Refresh
          </Button>
        </div>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Total Entries</p>
                <p className="text-2xl font-bold text-foreground mt-1">{auditLogEntries.length}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                <ScrollText className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Successful</p>
                <p className="text-2xl font-bold text-[#00A758] mt-1">{successCount}</p>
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
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Failed</p>
                <p className="text-2xl font-bold text-red-500 mt-1">{failedCount}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50">
                <XCircle className="h-5 w-5 text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Unique Users</p>
                <p className="text-2xl font-bold text-foreground mt-1">
                  {new Set(auditLogEntries.map((e) => e.userName)).size}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                <Info className="h-5 w-5 text-[#0066CC]" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search actions, users, details..."
                className="pl-9 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px] text-sm">
                <Filter className="mr-2 h-3.5 w-3.5" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Success">Success</SelectItem>
                <SelectItem value="Failed">Failed</SelectItem>
                <SelectItem value="Warning">Warning</SelectItem>
              </SelectContent>
            </Select>
            <Select value={componentFilter} onValueChange={setComponentFilter}>
              <SelectTrigger className="w-[180px] text-sm">
                <Filter className="mr-2 h-3.5 w-3.5" />
                <SelectValue placeholder="Component" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Components</SelectItem>
                {uniqueComponents.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground ml-auto">{filtered.length} entries</span>
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Timestamp</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">User</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Action</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Component</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Environment</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Details</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((entry) => (
                  <tr key={entry.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="px-4 py-3" suppressHydrationWarning>
                      <div>
                        <p className="text-xs text-foreground" suppressHydrationWarning>
                          {new Date(entry.timestamp).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            timeZone: "UTC",
                          })}
                        </p>
                        <p className="text-[11px] text-muted-foreground" suppressHydrationWarning>
                          {new Date(entry.timestamp).toLocaleTimeString("en-US", {
                            hour: "numeric",
                            minute: "2-digit",
                            timeZone: "UTC",
                            second: "2-digit",
                          })}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold ${
                            entry.userName === "System"
                              ? "bg-secondary text-muted-foreground"
                              : "bg-primary text-primary-foreground"
                          }`}
                        >
                          {entry.userName === "System"
                            ? "SY"
                            : entry.userName
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                        </div>
                        <span className="text-foreground">{entry.userName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-foreground">{entry.action}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className={`text-[10px] ${getComponentBadge(entry.component)}`}>
                        {entry.component}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-muted-foreground">{entry.environment}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`${getStatusBadge(entry.status)}`}>
                        <span className="flex items-center gap-1">
                          {getStatusIcon(entry.status)}
                          {entry.status}
                        </span>
                      </Badge>
                    </td>
                    <td className="px-4 py-3 max-w-[250px]">
                      <p className="text-xs text-muted-foreground truncate" title={entry.details}>
                        {entry.details}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="View Full Details">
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
