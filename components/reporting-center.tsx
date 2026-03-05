"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import {
  FileText,
  CheckCircle2,
  Download,
  Filter,
} from "lucide-react"
import { toast } from "sonner"

type ReportType = {
  id: string
  title: string
  description: string
  iconBg: string
  iconColor: string
}

const REPORT_TYPES: ReportType[] = [
  {
    id: "pre-load",
    title: "Pre-Load Impact Report",
    description: "Analysis before GPI reclassification is applied",
    iconBg: "bg-blue-100",
    iconColor: "text-[#0066CC]",
  },
  {
    id: "post-load",
    title: "Post-Load Impact Report",
    description: "Validation after GPI reclassification is completed",
    iconBg: "bg-green-100",
    iconColor: "text-[#00A758]",
  },
  {
    id: "carrier-level",
    title: "Carrier-Level Report",
    description: "Carrier-specific impact and movement analysis",
    iconBg: "bg-orange-100",
    iconColor: "text-orange-600",
  },
  {
    id: "gpi-location",
    title: "GPI Location Report",
    description: "All lists where a specific GPI is placed",
    iconBg: "bg-red-100",
    iconColor: "text-red-600",
  },
  {
    id: "utilization",
    title: "Utilization Report",
    description: "Member impact and prescription volume analysis",
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
  },
]

const APPLICATION_OPTIONS = [
  "Plan GPI Options",
  "Member Prior Authorization",
  "Preferred Formulary GPI",
  "GPI Add/Name Update (Does not use From/Thru)",
  "Prior Authorization GPI Lists",
  "Network GPI Lists",
  "DUR User Override Lists",
  "Multi-Ingredient Compound GPI Lists",
  "GPI Lists",
  "Contingent Therapy Schedule",
  "MAC List",
  "RxInterACT Tables",
  "RxAuth Tables",
]

const RECENT_REPORTS = [
  {
    id: "1",
    name: "Pre-Load Impact - Spring 2025",
    date: "2025-02-27",
    size: "2.4 MB",
    generatedBy: "John Doe",
  },
  {
    id: "2",
    name: "Carrier Report - Aetna Commercial",
    date: "2025-02-26",
    size: "1.8 MB",
    generatedBy: "Jane Smith",
  },
  {
    id: "3",
    name: "Utilization Analysis - Med D",
    date: "2025-02-25",
    size: "3.2 MB",
    generatedBy: "Mike Johnson",
  },
  {
    id: "4",
    name: "GPI Location - Cardiovascular",
    date: "2025-02-24",
    size: "0.9 MB",
    generatedBy: "Sarah Williams",
  },
]

export function ReportingCenter() {
  const [selectedReport, setSelectedReport] = useState<string>("pre-load")
  const [application, setApplication] = useState("all")
  const [carrierIdFrom, setCarrierIdFrom] = useState("")
  const [carrierIdThru, setCarrierIdThru] = useState("")
  const [listIdFrom, setListIdFrom] = useState("")
  const [listIdThru, setListIdThru] = useState("")
  const [algorithmFrom, setAlgorithmFrom] = useState("")
  const [algorithmThru, setAlgorithmThru] = useState("")
  const [gpiLevel, setGpiLevel] = useState("all")

  const selectedReportData = REPORT_TYPES.find((r) => r.id === selectedReport)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Reporting Center</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Generate and download impact reports for analysis and compliance
        </p>
      </div>

      {/* Main 2-column layout */}
      <div className="flex gap-6 items-start">
        {/* Left Column */}
        <div className="flex-1 space-y-6">

          {/* Report Filters - Now on top */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                Report Filters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-5">
                {/* Row 1: Application (full width) */}
                <div>
                  <Label className="text-xs font-medium text-foreground">Application</Label>
                  <Select value={application} onValueChange={setApplication}>
                    <SelectTrigger className="mt-1.5">
                      <SelectValue placeholder="Select Application" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Applications</SelectItem>
                      {APPLICATION_OPTIONS.map((opt) => (
                        <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Row 2: Carrier ID - From / Through */}
                <div>
                  <Label className="text-xs font-medium text-foreground">Carrier ID</Label>
                  <div className="grid grid-cols-2 gap-4 mt-1.5">
                    <div>
                      <Label className="text-[11px] text-muted-foreground">From</Label>
                      <Input
                        placeholder="From Carrier ID"
                        value={carrierIdFrom}
                        onChange={(e) => setCarrierIdFrom(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-[11px] text-muted-foreground">Through</Label>
                      <Input
                        placeholder="Through Carrier ID"
                        value={carrierIdThru}
                        onChange={(e) => setCarrierIdThru(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>
                </div>

                {/* Row 3: List ID - From / Through */}
                <div>
                  <Label className="text-xs font-medium text-foreground">List ID</Label>
                  <div className="grid grid-cols-2 gap-4 mt-1.5">
                    <div>
                      <Label className="text-[11px] text-muted-foreground">From</Label>
                      <Input
                        placeholder="From List ID"
                        value={listIdFrom}
                        onChange={(e) => setListIdFrom(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-[11px] text-muted-foreground">Through</Label>
                      <Input
                        placeholder="Through List ID"
                        value={listIdThru}
                        onChange={(e) => setListIdThru(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>
                </div>

                {/* Row 4: Algorithm - From / Through */}
                <div>
                  <Label className="text-xs font-medium text-foreground">Algorithm</Label>
                  <div className="grid grid-cols-2 gap-4 mt-1.5">
                    <div>
                      <Label className="text-[11px] text-muted-foreground">From</Label>
                      <Input
                        placeholder="From Algorithm"
                        value={algorithmFrom}
                        onChange={(e) => setAlgorithmFrom(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-[11px] text-muted-foreground">Through</Label>
                      <Input
                        placeholder="Through Algorithm"
                        value={algorithmThru}
                        onChange={(e) => setAlgorithmThru(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>
                </div>

                {/* Row 5: Date Range & GPI Level */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs font-medium text-foreground">Date Range</Label>
                    <Input type="date" className="mt-1.5" />
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-foreground">GPI Level</Label>
                    <Select value={gpiLevel} onValueChange={setGpiLevel}>
                      <SelectTrigger className="mt-1.5">
                        <SelectValue placeholder="All Levels" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Levels</SelectItem>
                        <SelectItem value="2">GPI-2 (Group)</SelectItem>
                        <SelectItem value="4">GPI-4 (Class)</SelectItem>
                        <SelectItem value="6">GPI-6 (Sub-Class)</SelectItem>
                        <SelectItem value="8">GPI-8 (Base Name)</SelectItem>
                        <SelectItem value="10">GPI-10 (Name Extension)</SelectItem>
                        <SelectItem value="12">GPI-12 (Dosage Form)</SelectItem>
                        <SelectItem value="14">GPI-14 (Strength)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Select Report Type - Now below filters */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Select Report Type</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {REPORT_TYPES.map((report) => {
                const isSelected = selectedReport === report.id
                return (
                  <button
                    key={report.id}
                    onClick={() => setSelectedReport(report.id)}
                    className={`w-full flex items-center gap-4 p-4 rounded-lg border transition-all text-left ${
                      isSelected
                        ? "border-[#00A758] bg-[#F0FDF4]"
                        : "border-border hover:bg-secondary/50"
                    }`}
                  >
                    <div className={`shrink-0 rounded-lg p-2.5 ${report.iconBg}`}>
                      <FileText className={`h-5 w-5 ${report.iconColor}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground">{report.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{report.description}</p>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="h-5 w-5 text-[#00A758] shrink-0" />
                    )}
                  </button>
                )
              })}
            </CardContent>
          </Card>

          {/* Output Format */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-base font-semibold text-foreground mb-4">Output Format</h3>
              <div className="grid grid-cols-3 gap-4">
                <Button
                  className="bg-[#00A758] hover:bg-[#008C48] text-white h-11"
                  onClick={() => toast.success("Downloading CSV report...")}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download CSV
                </Button>
                <Button
                  className="bg-[#EF4444] hover:bg-[#DC2626] text-white h-11"
                  onClick={() => toast.success("Downloading PDF report...")}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download PDF
                </Button>
                <Button
                  className="bg-[#0066CC] hover:bg-[#0052A3] text-white h-11"
                  onClick={() => toast.success("Downloading Excel report...")}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Excel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="w-[340px] shrink-0 space-y-6">
          {/* Recent Reports */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Recent Reports</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {RECENT_REPORTS.map((report) => (
                <div
                  key={report.id}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-secondary/50 transition-colors"
                >
                  <FileText className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#0066CC]">{report.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {report.date} &bull; {report.size}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Generated by {report.generatedBy}
                    </p>
                  </div>
                  <button
                    className="text-xs font-medium text-[#0066CC] hover:underline shrink-0 mt-0.5"
                    onClick={() => toast.success(`Downloading ${report.name}...`)}
                  >
                    Download
                  </button>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Report Summary */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Report Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Selected Type:</span>
                  <span className="font-medium text-foreground text-right">
                    {selectedReportData?.title || ""}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Application:</span>
                  <span className="font-medium text-foreground text-right max-w-[180px] truncate">
                    {application === "all" ? "All" : application}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Carrier ID:</span>
                  <span className="font-medium text-foreground">
                    {carrierIdFrom || carrierIdThru
                      ? `${carrierIdFrom || "*"} - ${carrierIdThru || "*"}`
                      : "All"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">List ID:</span>
                  <span className="font-medium text-foreground">
                    {listIdFrom || listIdThru
                      ? `${listIdFrom || "*"} - ${listIdThru || "*"}`
                      : "All"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Algorithm:</span>
                  <span className="font-medium text-foreground">
                    {algorithmFrom || algorithmThru
                      ? `${algorithmFrom || "*"} - ${algorithmThru || "*"}`
                      : "All"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
