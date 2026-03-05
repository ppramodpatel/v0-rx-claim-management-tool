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
  Plus,
  Search,
  Eye,
  Edit,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Activity,
  Filter,
  Shield,
  FileText,
  Calendar,
} from "lucide-react"
import { cdurOverrides } from "@/lib/mock-data"
import { toast } from "sonner"

export function CDUROverrideManager() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [severityFilter, setSeverityFilter] = useState("all")

  const filtered = cdurOverrides.filter((o) => {
    const matchesSearch =
      o.drugName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.ndc.includes(searchTerm) ||
      o.id.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || o.status === statusFilter
    const matchesSeverity = severityFilter === "all" || o.severity === severityFilter
    return matchesSearch && matchesStatus && matchesSeverity
  })

  const approvedCount = cdurOverrides.filter((o) => o.status === "Approved").length
  const pendingCount = cdurOverrides.filter((o) => o.status === "Pending" || o.status === "Under Review").length
  const expiringCount = cdurOverrides.filter((o) => o.expiresIn > 0 && o.expiresIn <= 30).length

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Approved":
        return "bg-[#E8F5E9] text-[#007000] hover:bg-[#E8F5E9]"
      case "Pending":
        return "bg-amber-50 text-amber-600 hover:bg-amber-50"
      case "Under Review":
        return "bg-blue-50 text-[#0C55B8] hover:bg-blue-50"
      case "Rejected":
        return "bg-red-50 text-red-600 hover:bg-red-50"
      case "Expired":
        return "bg-secondary text-muted-foreground hover:bg-secondary"
      default:
        return "bg-secondary text-muted-foreground hover:bg-secondary"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Approved":
        return <CheckCircle className="h-3 w-3" />
      case "Pending":
        return <Clock className="h-3 w-3" />
      case "Under Review":
        return <Eye className="h-3 w-3" />
      case "Rejected":
        return <XCircle className="h-3 w-3" />
      default:
        return <AlertTriangle className="h-3 w-3" />
    }
  }

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "High":
        return "bg-red-50 text-red-600 border-red-200 hover:bg-red-50"
      case "Medium":
        return "bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-50"
      case "Low":
        return "bg-[#E8F5E9] text-[#007000] border-[#007000]/20 hover:bg-[#E8F5E9]"
      default:
        return "bg-secondary text-muted-foreground hover:bg-secondary"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">CDUR Override Manager</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage CDUR clinical edits overrides with approval workflows and expiration tracking
          </p>
        </div>
        <Button
          className="bg-[#002677] text-white hover:bg-[#001B5E]"
          onClick={() => toast.info("Create CDUR override request modal would open")}
        >
          <Plus className="mr-2 h-4 w-4" /> Create Override Request
        </Button>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Total Overrides</p>
                <p className="text-2xl font-bold text-foreground mt-1">{cdurOverrides.length}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                <Activity className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Approved</p>
                <p className="text-2xl font-bold text-[#007000] mt-1">{approvedCount}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E8F5E9]">
                <Shield className="h-5 w-5 text-[#007000]" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Pending Review</p>
                <p className="text-2xl font-bold text-[#F59E0B] mt-1">{pendingCount}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50">
                <Clock className="h-5 w-5 text-[#F59E0B]" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Expiring Soon</p>
                <p className="text-2xl font-bold text-red-500 mt-1">{expiringCount}</p>
                <p className="text-[11px] text-muted-foreground">within 30 days</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50">
                <Calendar className="h-5 w-5 text-red-500" />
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
                placeholder="Search by NDC, drug name, or ID..."
                className="pl-9 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px] text-sm">
                <Filter className="mr-2 h-3.5 w-3.5" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Under Review">Under Review</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-[140px] text-sm">
                <Filter className="mr-2 h-3.5 w-3.5" />
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severity</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground ml-auto">{filtered.length} overrides</span>
          </div>
        </CardContent>
      </Card>

      {/* Overrides Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">CDUR Override Requests</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Override ID</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">NDC</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Drug Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Override Type</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Severity</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Requestor</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Approver</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Effective Dates</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Expires</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((override) => (
                  <tr
                    key={override.id}
                    className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-medium text-[#0C55B8] cursor-pointer hover:underline">
                        {override.id}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-foreground">{override.ndc}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-foreground">{override.drugName}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className="bg-secondary text-muted-foreground hover:bg-secondary text-[10px]">
                        {override.overrideType}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className={`text-[10px] ${getSeverityBadge(override.severity)}`}>
                        {override.severity}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                          {override.requestor
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </div>
                        <span className="text-xs">{override.requestor}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{override.approver}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{override.effectiveDates}</td>
                    <td className="px-4 py-3">
                      {override.expiresIn > 0 ? (
                        <span
                          className={`text-xs font-medium ${
                            override.expiresIn <= 30
                              ? "text-red-500"
                              : override.expiresIn <= 90
                              ? "text-[#F59E0B]"
                              : "text-muted-foreground"
                          }`}
                        >
                          {override.expiresIn}d
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">--</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={getStatusBadge(override.status)}>
                        <span className="flex items-center gap-1">
                          {getStatusIcon(override.status)}
                          {override.status}
                        </span>
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-0.5">
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="View Details">
                          <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Edit">
                          <Edit className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="View Documentation">
                          <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        {(override.status === "Pending" || override.status === "Under Review") && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs text-[#007000]"
                              onClick={() => toast.success(`Override ${override.id} approved`)}
                            >
                              Approve
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs text-red-500"
                              onClick={() => toast.error(`Override ${override.id} rejected`)}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                      </div>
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
