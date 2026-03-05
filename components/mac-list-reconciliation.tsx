"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Search,
  Upload,
  Download,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  ArrowUpDown,
  Eye,
  Filter,
  FileCheck,
} from "lucide-react"
import { macConflicts } from "@/lib/mock-data"
import { toast } from "sonner"

export function MACListReconciliation() {
  const [searchTerm, setSearchTerm] = useState("")
  const [riskFilter, setRiskFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  const filtered = macConflicts.filter((c) => {
    const matchesSearch =
      c.drugName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.ndc.includes(searchTerm)
    const matchesRisk = riskFilter === "all" || c.riskLevel === riskFilter
    const matchesStatus = statusFilter === "all" || c.status === statusFilter
    return matchesSearch && matchesRisk && matchesStatus
  })

  const totalNDCs = 15678
  const affectedNDCs = macConflicts.length
  const highVarianceCount = macConflicts.filter((c) => Math.abs(c.variancePct) > 20).length
  const totalFinancialImpact = macConflicts.reduce((sum, c) => sum + c.financialImpact, 0)
  const resolvedCount = macConflicts.filter((c) => c.status === "Resolved").length
  const resolvedPct = Math.round((resolvedCount / macConflicts.length) * 100)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">MAC List Reconciliation</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Cross-reference GPI reclassification with MAC pricing for variance detection
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => toast.info("Upload MAC file dialog would open")}>
            <Upload className="mr-2 h-4 w-4" /> Upload MAC File
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast.success("Reconciliation report exported")}>
            <Download className="mr-2 h-4 w-4" /> Export Report
          </Button>
        </div>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Total NDCs</p>
                <p className="text-2xl font-bold text-foreground mt-1">{totalNDCs.toLocaleString()}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                <FileCheck className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Affected</p>
                <p className="text-2xl font-bold text-[#0C55B8] mt-1">{affectedNDCs}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                <ArrowUpDown className="h-5 w-5 text-[#0C55B8]" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{"High Variance (>20%)"}</p>
                <p className="text-2xl font-bold text-red-500 mt-1">{highVarianceCount}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50">
                <AlertTriangle className="h-5 w-5 text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Financial Impact</p>
                <p className="text-2xl font-bold text-[#F59E0B] mt-1">
                  ${Math.abs(totalFinancialImpact).toLocaleString()}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50">
                <DollarSign className="h-5 w-5 text-[#F59E0B]" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Resolution Progress</p>
              <p className="text-2xl font-bold text-[#007000] mt-1">{resolvedPct}%</p>
              <Progress value={resolvedPct} className="mt-2 h-1.5" />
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
                placeholder="Search by NDC or drug name..."
                className="pl-9 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={riskFilter} onValueChange={setRiskFilter}>
              <SelectTrigger className="w-[140px] text-sm">
                <Filter className="mr-2 h-3.5 w-3.5" />
                <SelectValue placeholder="Risk" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Risk</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px] text-sm">
                <Filter className="mr-2 h-3.5 w-3.5" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground ml-auto">{filtered.length} conflicts</span>
          </div>
        </CardContent>
      </Card>

      {/* Conflicts Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">MAC Price Conflicts</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">NDC</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Drug Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Old GPI</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">New GPI</th>
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Current MAC</th>
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Suggested MAC</th>
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Variance</th>
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Financial Impact</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Risk</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((conflict) => (
                  <tr
                    key={conflict.id}
                    className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-foreground">{conflict.ndc}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-foreground">{conflict.drugName}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-[11px] text-muted-foreground">{conflict.oldGPI}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-[11px] text-[#007000]">{conflict.newGPI}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-mono text-xs">${conflict.currentMAC.toFixed(2)}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-mono text-xs">${conflict.suggestedMAC.toFixed(2)}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {conflict.variance > 0 ? (
                          <TrendingUp className="h-3.5 w-3.5 text-red-500" />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5 text-[#10B981]" />
                        )}
                        <span
                          className={`font-mono text-xs font-medium ${
                            conflict.variance > 0 ? "text-red-500" : "text-[#10B981]"
                          }`}
                        >
                          {conflict.variance > 0 ? "+" : ""}
                          {conflict.variancePct.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`font-mono text-xs font-medium ${
                          conflict.financialImpact > 0 ? "text-red-500" : "text-[#10B981]"
                        }`}
                      >
                        {conflict.financialImpact > 0 ? "+" : ""}${conflict.financialImpact.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={
                          conflict.riskLevel === "High"
                            ? "bg-red-50 text-red-600 border-red-200 hover:bg-red-50"
                            : conflict.riskLevel === "Medium"
                            ? "bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-50"
                            : "bg-[#E8F5E9] text-[#007000] border-[#007000]/20 hover:bg-[#E8F5E9]"
                        }
                      >
                        {conflict.riskLevel}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        className={
                          conflict.status === "Resolved"
                            ? "bg-[#E8F5E9] text-[#007000] hover:bg-[#E8F5E9]"
                            : "bg-amber-50 text-amber-600 hover:bg-amber-50"
                        }
                      >
                        {conflict.status === "Resolved" ? (
                          <span className="flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" />
                            Resolved
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            Pending
                          </span>
                        )}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-0.5">
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="View Details">
                          <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        {conflict.status === "Pending" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs text-[#007000]"
                            onClick={() => toast.success(`Accepted suggested MAC for ${conflict.drugName}`)}
                          >
                            Accept
                          </Button>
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
