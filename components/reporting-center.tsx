"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  FileText,
  AlertTriangle,
  Edit,
  DollarSign,
  Activity,
  Clock,
  Shield,
  Users,
  Download,
  CalendarDays,
  Play,
  Pause,
  Eye,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

const REPORT_CARDS = [
  { title: "Weekly Reclassification Summary", icon: FileText, iconColor: "text-[#0066CC]", description: "Comprehensive overview of all reclassification activities, approvals, and exceptions for the selected week.", lastGenerated: "Mar 3, 2026" },
  { title: "High-Risk Changes Report", icon: AlertTriangle, iconColor: "text-red-500", description: "Detailed analysis of all high-risk NDC changes requiring immediate attention and review.", lastGenerated: "Mar 4, 2026" },
  { title: "Exception Analysis", icon: Edit, iconColor: "text-[#0066CC]", description: "Analysis of manual overrides and exceptions, including patterns, justifications, and approval metrics.", lastGenerated: "Mar 1, 2026" },
  { title: "MAC Reconciliation Report", icon: DollarSign, iconColor: "text-[#00A758]", description: "Comprehensive MAC pricing reconciliation showing price variances, conflicts, and financial impact.", lastGenerated: "Mar 2, 2026" },
  { title: "CDUR Impact Report", icon: Activity, iconColor: "text-purple-500", description: "Clinical edit impact analysis showing CDUR rule changes, overrides, and patient safety metrics.", lastGenerated: "Feb 28, 2026" },
  { title: "Execution History", icon: Clock, iconColor: "text-muted-foreground", description: "Profile execution performance including success rates, timing, and error analysis.", lastGenerated: "Mar 4, 2026" },
  { title: "Audit & Compliance", icon: Shield, iconColor: "text-amber-500", description: "Comprehensive audit trail and compliance report for regulatory requirements and internal audits.", lastGenerated: "Mar 1, 2026" },
  { title: "Client Impact Dashboard", icon: Users, iconColor: "text-[#0066CC]", description: "Client-specific impact analysis showing how reclassifications affect each client's members and costs.", lastGenerated: "Feb 28, 2026" },
]

const REPORT_HISTORY = [
  { id: "1", name: "Weekly Reclassification Summary", type: "Summary", date: "Mar 4, 2026 10:15 AM", generatedBy: "Sarah Johnson", size: "2.4 MB", status: "Success" as const, format: "PDF" },
  { id: "2", name: "High-Risk Changes Report", type: "Analysis", date: "Mar 4, 2026 09:30 AM", generatedBy: "John Doe", size: "1.8 MB", status: "Success" as const, format: "Excel" },
  { id: "3", name: "MAC Reconciliation Report", type: "Financial", date: "Mar 3, 2026 03:00 PM", generatedBy: "Michael Chen", size: "3.1 MB", status: "Success" as const, format: "Excel" },
  { id: "4", name: "CDUR Impact Report", type: "Clinical", date: "Mar 3, 2026 11:00 AM", generatedBy: "Dr. Emily Davis", size: "0 MB", status: "Failed" as const, format: "PDF" },
  { id: "5", name: "Audit & Compliance", type: "Compliance", date: "Mar 1, 2026 06:00 AM", generatedBy: "System", size: "5.6 MB", status: "Success" as const, format: "PDF" },
]

const SCHEDULED_REPORTS = [
  { id: "1", name: "Weekly Summary", frequency: "Weekly", nextRun: "Mar 10, 2026 6:00 AM", lastRun: "Mar 3, 2026", status: "Active" as const, recipients: 5 },
  { id: "2", name: "Monthly Compliance", frequency: "Monthly", nextRun: "Apr 1, 2026 6:00 AM", lastRun: "Mar 1, 2026", status: "Active" as const, recipients: 3 },
  { id: "3", name: "Daily High-Risk Alert", frequency: "Daily", nextRun: "Mar 5, 2026 8:00 AM", lastRun: "Mar 4, 2026", status: "Paused" as const, recipients: 8 },
]

export function ReportingCenter() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Reporting Center</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Generate, schedule, and manage reports for all aspects of the reclassification process
        </p>
      </div>

      {/* Report Builder */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Quick Report Generator</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Label className="text-xs font-medium text-muted-foreground">Report Type</Label>
              <Select>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select report..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="summary">Executive Summary</SelectItem>
                  <SelectItem value="impact">Detailed Impact Analysis</SelectItem>
                  <SelectItem value="audit">Audit Trail Report</SelectItem>
                  <SelectItem value="exception">Exception Report</SelectItem>
                  <SelectItem value="mac">MAC Reconciliation</SelectItem>
                  <SelectItem value="cdur">CDUR Analysis Report</SelectItem>
                  <SelectItem value="performance">Profile Performance</SelectItem>
                  <SelectItem value="compliance">Compliance Report</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-medium text-muted-foreground">Date Range</Label>
              <Select defaultValue="7">
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last Quarter</SelectItem>
                  <SelectItem value="365">Last Year</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-medium text-muted-foreground">Output Format</Label>
              <Select defaultValue="pdf">
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="excel">Excel</SelectItem>
                  <SelectItem value="csv">CSV</SelectItem>
                  <SelectItem value="json">JSON</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2">
              <Button className="bg-[#00A758] text-white hover:bg-[#008C48] flex-1" onClick={() => toast.success("Report generation started")}>
                Generate Now
              </Button>
              <Button variant="outline" size="icon" title="Schedule">
                <CalendarDays className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pre-Built Reports */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Pre-Built Reports</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {REPORT_CARDS.map((report) => {
            const Icon = report.icon
            return (
              <Card key={report.title} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="rounded-lg bg-secondary p-2">
                      <Icon className={`h-5 w-5 ${report.iconColor}`} />
                    </div>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">{report.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">
                    {report.description}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-2">
                    Last generated: {report.lastGenerated}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" className="bg-[#00A758] text-white hover:bg-[#008C48] text-xs flex-1" onClick={() => toast.success(`Generating ${report.title}...`)}>
                      Generate
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs">
                      Schedule
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Report History */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Report History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Report Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Type</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Generated Date</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Generated By</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Size</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Format</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {REPORT_HISTORY.map((report) => (
                  <tr key={report.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-[#0066CC] cursor-pointer hover:underline">{report.name}</td>
                    <td className="px-4 py-3"><Badge variant="outline" className="text-[11px]">{report.type}</Badge></td>
                    <td className="px-4 py-3 text-muted-foreground">{report.date}</td>
                    <td className="px-4 py-3 text-foreground">{report.generatedBy}</td>
                    <td className="px-4 py-3 text-muted-foreground">{report.size}</td>
                    <td className="px-4 py-3">
                      <Badge className={report.status === "Success" ? "bg-[#E6F7EF] text-[#00A758] hover:bg-[#E6F7EF]" : "bg-red-50 text-red-600 hover:bg-red-50"}>
                        {report.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{report.format}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {report.status === "Success" && (
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Download">
                            <Download className="h-3.5 w-3.5 text-muted-foreground" />
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="View">
                          <Eye className="h-3.5 w-3.5 text-muted-foreground" />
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

      {/* Scheduled Reports */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Scheduled Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Report Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Frequency</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Next Run</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Last Run</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Recipients</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {SCHEDULED_REPORTS.map((report) => (
                  <tr key={report.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">{report.name}</td>
                    <td className="px-4 py-3"><Badge variant="outline" className="text-[11px]">{report.frequency}</Badge></td>
                    <td className="px-4 py-3 text-muted-foreground">{report.nextRun}</td>
                    <td className="px-4 py-3 text-muted-foreground">{report.lastRun}</td>
                    <td className="px-4 py-3">
                      <Badge className={report.status === "Active" ? "bg-[#E6F7EF] text-[#00A758] hover:bg-[#E6F7EF]" : "bg-amber-50 text-amber-600 hover:bg-amber-50"}>
                        {report.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-foreground">{report.recipients}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title={report.status === "Active" ? "Pause" : "Resume"}>
                          {report.status === "Active" ? <Pause className="h-3.5 w-3.5 text-muted-foreground" /> : <Play className="h-3.5 w-3.5 text-muted-foreground" />}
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
    </div>
  )
}
