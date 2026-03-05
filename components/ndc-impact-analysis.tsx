"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Package,
  AlertTriangle,
  Clock,
  CheckCircle,
  Eye,
  Flag,
  Check,
  Edit,
  ChevronDown,
  ChevronUp,
  Search,
  Download,
} from "lucide-react"
import { ndcImpactData, heatmapData } from "@/lib/mock-data"
import { toast } from "sonner"

export function NDCImpactAnalysis() {
  const [selectedRows, setSelectedRows] = useState<string[]>([])
  const [filtersExpanded, setFiltersExpanded] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [riskFilter, setRiskFilter] = useState<string[]>([])
  const [sortField, setSortField] = useState<string>("riskLevel")
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc")

  const toggleRow = (id: string) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    )
  }

  const toggleAll = () => {
    if (selectedRows.length === filteredData.length) {
      setSelectedRows([])
    } else {
      setSelectedRows(filteredData.map((d) => d.id))
    }
  }

  const filteredData = ndcImpactData
    .filter((d) => {
      if (searchTerm) {
        const term = searchTerm.toLowerCase()
        if (!d.drugName.toLowerCase().includes(term) && !d.ndc.includes(term)) return false
      }
      if (riskFilter.length > 0 && !riskFilter.includes(d.riskLevel)) return false
      return true
    })
    .sort((a, b) => {
      const riskOrder = { High: 3, Medium: 2, Low: 1 }
      if (sortField === "riskLevel") {
        const diff = riskOrder[b.riskLevel] - riskOrder[a.riskLevel]
        return sortDir === "desc" ? diff : -diff
      }
      if (sortField === "memberCount") {
        return sortDir === "desc" ? b.memberCount - a.memberCount : a.memberCount - b.memberCount
      }
      return 0
    })

  const stats = {
    total: ndcImpactData.length,
    highRisk: ndcImpactData.filter((d) => d.riskLevel === "High").length,
    pending: ndcImpactData.filter((d) => d.status === "Pending Review").length,
    approved: ndcImpactData.filter((d) => d.status === "Approved").length,
  }

  const getHeatmapColor = (val: number) => {
    if (val > 40) return "bg-red-600 text-white"
    if (val > 25) return "bg-red-400 text-white"
    if (val > 15) return "bg-orange-400 text-white"
    if (val > 8) return "bg-amber-300 text-foreground"
    if (val > 0) return "bg-[#E6F7EF] text-[#00A758]"
    return "bg-secondary text-muted-foreground"
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">NDC Impact Analysis</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Analyze impact of Medi-Span reclassifications with risk assessment and drill-down capabilities
        </p>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] font-medium text-muted-foreground">Total NDCs Affected</p>
                <p className="mt-2 text-3xl font-semibold text-foreground">3,456</p>
                <p className="text-xs text-muted-foreground mt-1">From latest change file</p>
              </div>
              <div className="rounded-lg bg-blue-50 p-2.5">
                <Package className="h-5 w-5 text-[#0066CC]" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] font-medium text-muted-foreground">High Risk Changes</p>
                <p className="mt-2 text-3xl font-semibold text-foreground">{stats.highRisk}</p>
                <p className="text-xs text-muted-foreground mt-1">Require immediate review</p>
              </div>
              <div className="rounded-lg bg-red-50 p-2.5">
                <AlertTriangle className="h-5 w-5 text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] font-medium text-muted-foreground">Pending Reviews</p>
                <p className="mt-2 text-3xl font-semibold text-foreground">{stats.pending}</p>
                <p className="text-xs text-muted-foreground mt-1">Awaiting analyst approval</p>
              </div>
              <div className="rounded-lg bg-amber-50 p-2.5">
                <Clock className="h-5 w-5 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] font-medium text-muted-foreground">Auto-Approved</p>
                <p className="mt-2 text-3xl font-semibold text-foreground">2,740</p>
                <p className="text-xs text-muted-foreground mt-1">Met approval criteria</p>
              </div>
              <div className="rounded-lg bg-[#E6F7EF] p-2.5">
                <CheckCircle className="h-5 w-5 text-[#00A758]" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-0">
          <button
            className="flex w-full items-center justify-between"
            onClick={() => setFiltersExpanded(!filtersExpanded)}
          >
            <CardTitle className="text-base font-semibold">Filters</CardTitle>
            {filtersExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </CardHeader>
        {filtersExpanded && (
          <CardContent className="pt-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-2 block">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="NDC or drug name..."
                    className="pl-9 text-sm"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-2 block">Risk Level</label>
                <div className="flex gap-3 mt-1">
                  {["High", "Medium", "Low"].map((level) => (
                    <div key={level} className="flex items-center gap-1.5">
                      <Checkbox
                        checked={riskFilter.includes(level)}
                        onCheckedChange={() =>
                          setRiskFilter((prev) =>
                            prev.includes(level)
                              ? prev.filter((l) => l !== level)
                              : [...prev, level]
                          )
                        }
                        id={`risk-${level}`}
                      />
                      <label htmlFor={`risk-${level}`} className="text-xs cursor-pointer">
                        {level}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-2 block">Results</label>
                <p className="text-sm text-foreground mt-1">
                  Showing {filteredData.length} of {ndcImpactData.length} NDCs
                </p>
              </div>
              <div className="flex items-end gap-2">
                <Button variant="outline" size="sm" className="text-xs" onClick={() => { setSearchTerm(""); setRiskFilter([]) }}>
                  Clear All
                </Button>
                <Button variant="outline" size="sm" className="text-xs">
                  <Download className="mr-1 h-3.5 w-3.5" /> Export
                </Button>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Risk Heatmap */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Risk Heatmap</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr>
                  <th className="px-3 py-2 text-left font-semibold text-muted-foreground w-36">Therapeutic Class</th>
                  <th className="px-3 py-2 text-center font-semibold text-muted-foreground">GPI Change</th>
                  <th className="px-3 py-2 text-center font-semibold text-muted-foreground">New CDUR</th>
                  <th className="px-3 py-2 text-center font-semibold text-muted-foreground">MAC Variance</th>
                  <th className="px-3 py-2 text-center font-semibold text-muted-foreground">Formulary</th>
                  <th className="px-3 py-2 text-center font-semibold text-muted-foreground">PA Changes</th>
                  <th className="px-3 py-2 text-center font-semibold text-muted-foreground">Qty Limits</th>
                </tr>
              </thead>
              <tbody>
                {heatmapData.map((row) => (
                  <tr key={row.therapeuticClass}>
                    <td className="px-3 py-1.5 font-medium text-foreground">{row.therapeuticClass}</td>
                    {[row.gpiChange, row.newCDUR, row.macVariance, row.formularyImpact, row.paChanges, row.quantityLimits].map(
                      (val, i) => (
                        <td key={i} className="px-1 py-1">
                          <div className={`mx-auto flex h-8 w-12 items-center justify-center rounded text-xs font-semibold ${getHeatmapColor(val)}`}>
                            {val}
                          </div>
                        </td>
                      )
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex items-center gap-4 text-[11px] text-muted-foreground">
            <span>Legend:</span>
            <div className="flex items-center gap-1"><div className="h-3 w-3 rounded bg-[#E6F7EF]" /> 1-8</div>
            <div className="flex items-center gap-1"><div className="h-3 w-3 rounded bg-amber-300" /> 9-15</div>
            <div className="flex items-center gap-1"><div className="h-3 w-3 rounded bg-orange-400" /> 16-25</div>
            <div className="flex items-center gap-1"><div className="h-3 w-3 rounded bg-red-400" /> 26-40</div>
            <div className="flex items-center gap-1"><div className="h-3 w-3 rounded bg-red-600" /> 40+</div>
          </div>
        </CardContent>
      </Card>

      {/* Impact Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Impact Analysis Table</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="px-3 py-3 text-left">
                    <Checkbox
                      checked={selectedRows.length === filteredData.length && filteredData.length > 0}
                      onCheckedChange={toggleAll}
                    />
                  </th>
                  <th className="px-3 py-3 text-left font-semibold text-muted-foreground">NDC</th>
                  <th className="px-3 py-3 text-left font-semibold text-muted-foreground">Drug Name</th>
                  <th className="px-3 py-3 text-left font-semibold text-muted-foreground">Old GPI</th>
                  <th className="px-3 py-3 text-left font-semibold text-muted-foreground">New GPI</th>
                  <th className="px-3 py-3 text-left font-semibold text-muted-foreground">Change Type</th>
                  <th className="px-3 py-3 text-left font-semibold text-muted-foreground cursor-pointer" onClick={() => { setSortField("riskLevel"); setSortDir(d => d === "asc" ? "desc" : "asc") }}>
                    Risk Level {sortField === "riskLevel" && (sortDir === "desc" ? <ChevronDown className="inline h-3 w-3" /> : <ChevronUp className="inline h-3 w-3" />)}
                  </th>
                  <th className="px-3 py-3 text-left font-semibold text-muted-foreground cursor-pointer" onClick={() => { setSortField("memberCount"); setSortDir(d => d === "asc" ? "desc" : "asc") }}>
                    Members {sortField === "memberCount" && (sortDir === "desc" ? <ChevronDown className="inline h-3 w-3" /> : <ChevronUp className="inline h-3 w-3" />)}
                  </th>
                  <th className="px-3 py-3 text-left font-semibold text-muted-foreground">Financial Impact</th>
                  <th className="px-3 py-3 text-left font-semibold text-muted-foreground">Status</th>
                  <th className="px-3 py-3 text-left font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((row) => (
                  <tr
                    key={row.id}
                    className={`border-b border-border last:border-0 transition-colors ${
                      row.riskLevel === "High"
                        ? "bg-red-50/50 hover:bg-red-50"
                        : row.riskLevel === "Medium"
                          ? "bg-amber-50/30 hover:bg-amber-50/50"
                          : "hover:bg-secondary/30"
                    }`}
                  >
                    <td className="px-3 py-3">
                      <Checkbox
                        checked={selectedRows.includes(row.id)}
                        onCheckedChange={() => toggleRow(row.id)}
                      />
                    </td>
                    <td className="px-3 py-3 font-mono text-xs text-foreground">{row.ndc}</td>
                    <td className="px-3 py-3 font-medium text-foreground max-w-[160px] truncate" title={row.drugName}>
                      {row.drugName}
                    </td>
                    <td className="px-3 py-3 font-mono text-xs text-muted-foreground">{row.oldGPI}</td>
                    <td className="px-3 py-3 font-mono text-xs text-foreground">{row.newGPI}</td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        {row.changeType.map((ct) => (
                          <Badge key={ct} variant="outline" className="text-[10px]">{ct}</Badge>
                        ))}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <Badge className={
                        row.riskLevel === "High"
                          ? "bg-red-600 text-white hover:bg-red-600"
                          : row.riskLevel === "Medium"
                            ? "bg-amber-500 text-white hover:bg-amber-500"
                            : "bg-[#10B981] text-white hover:bg-[#10B981]"
                      }>
                        {row.riskLevel}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-foreground">{row.memberCount.toLocaleString()}</td>
                    <td className={`px-3 py-3 font-medium ${row.financialImpact < 0 ? "text-red-600" : "text-[#10B981]"}`}>
                      ${Math.abs(row.financialImpact).toLocaleString()}
                    </td>
                    <td className="px-3 py-3">
                      <Badge className={
                        row.status === "Approved"
                          ? "bg-[#E6F7EF] text-[#00A758] hover:bg-[#E6F7EF]"
                          : row.status === "Flagged"
                            ? "bg-red-50 text-red-600 hover:bg-red-50"
                            : "bg-secondary text-muted-foreground hover:bg-secondary"
                      }>
                        {row.status}
                      </Badge>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex gap-0.5">
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="View Details">
                          <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Flag" onClick={() => toast.info("Flagged for review")}>
                          <Flag className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Approve" onClick={() => toast.success("Approved")}>
                          <Check className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Override">
                          <Edit className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Bulk Actions */}
          {selectedRows.length > 0 && (
            <div className="mt-4 flex items-center gap-3 rounded-lg bg-secondary p-3">
              <span className="text-sm font-medium text-foreground">{selectedRows.length} items selected</span>
              <Button size="sm" className="bg-[#00A758] text-white hover:bg-[#008C48] text-xs">
                Approve Selected
              </Button>
              <Button size="sm" className="bg-amber-500 text-white hover:bg-amber-600 text-xs">
                Flag for Review
              </Button>
              <Button size="sm" variant="outline" className="text-xs">
                Export Selected
              </Button>
              <button className="text-xs text-muted-foreground hover:text-foreground ml-auto" onClick={() => setSelectedRows([])}>
                Clear selection
              </button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
