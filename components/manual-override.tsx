"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Plus,
  ChevronDown,
  ChevronUp,
  Eye,
  Check,
  X,
  Flag,
  Search,
  Download,
  RefreshCw,
} from "lucide-react"
import { overrideRequests } from "@/lib/mock-data"
import { toast } from "sonner"

export function ManualOverride() {
  const [formExpanded, setFormExpanded] = useState(false)
  const [activeTab, setActiveTab] = useState("pending")

  const pendingRequests = overrideRequests.filter(
    (r) => r.status === "Pending Approval" || r.status === "Info Requested"
  )
  const allRequests = overrideRequests

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Approved":
        return "bg-[#E8F5E9] text-[#007000] hover:bg-[#E8F5E9]"
      case "Pending Approval":
        return "bg-amber-50 text-amber-600 hover:bg-amber-50"
      case "Rejected":
        return "bg-red-50 text-red-600 hover:bg-red-50"
      case "Info Requested":
        return "bg-blue-50 text-[#0C55B8] hover:bg-blue-50"
      case "Draft":
        return "bg-secondary text-muted-foreground hover:bg-secondary"
      default:
        return "bg-secondary text-muted-foreground hover:bg-secondary"
    }
  }

  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case "High":
        return "bg-red-600 text-white hover:bg-red-600"
      case "Medium":
        return "bg-amber-500 text-white hover:bg-amber-500"
      case "Low":
        return "bg-[#10B981] text-white hover:bg-[#10B981]"
      default:
        return "bg-secondary text-muted-foreground"
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Manual Override & Exceptions</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Create, manage, and approve manual overrides for reclassifications
        </p>
      </div>

      {/* Override Request Form */}
      <Card>
        <CardHeader className="pb-0">
          <button
            className="flex w-full items-center justify-between"
            onClick={() => setFormExpanded(!formExpanded)}
          >
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Plus className="h-4 w-4" /> Create Override Request
            </CardTitle>
            {formExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </CardHeader>
        {formExpanded && (
          <CardContent className="pt-4">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <Label className="text-sm">NDC Search <span className="text-red-500">*</span></Label>
                  <div className="relative mt-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input placeholder="Search by NDC, drug name, or GPI..." className="pl-9" />
                  </div>
                </div>
                <div>
                  <Label className="text-sm">Override Type <span className="text-red-500">*</span></Label>
                  <Select>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select override type..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="skip">Skip Reclassification</SelectItem>
                      <SelectItem value="force">Force Specific GPI</SelectItem>
                      <SelectItem value="cdur">Custom CDUR Rule</SelectItem>
                      <SelectItem value="mac">MAC Price Exception</SelectItem>
                      <SelectItem value="formulary">Formulary Override</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm">Override Reason <span className="text-red-500">*</span></Label>
                  <Select>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select reason..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="clinical">Clinical Necessity</SelectItem>
                      <SelectItem value="therapeutic">Therapeutic Equivalence</SelectItem>
                      <SelectItem value="formulary">Formulary Alignment</SelectItem>
                      <SelectItem value="access">Member Access</SelectItem>
                      <SelectItem value="prescriber">Prescriber Request</SelectItem>
                      <SelectItem value="contract">Contract Requirement</SelectItem>
                      <SelectItem value="error">System Error Correction</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm">Detailed Justification <span className="text-red-500">*</span></Label>
                  <Textarea
                    className="mt-1 min-h-[120px]"
                    placeholder="Provide comprehensive clinical or business justification for this override... (minimum 50 characters)"
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">0/50 minimum characters</p>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm">Start Date <span className="text-red-500">*</span></Label>
                    <Input type="date" className="mt-1" defaultValue="2026-03-05" />
                  </div>
                  <div>
                    <Label className="text-sm">End Date <span className="text-red-500">*</span></Label>
                    <Input type="date" className="mt-1" />
                  </div>
                </div>
                <div>
                  <Label className="text-sm">Priority</Label>
                  <Select defaultValue="normal">
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm">Supporting Documentation</Label>
                  <div className="mt-1 rounded-lg border-2 border-dashed border-input p-6 text-center text-sm text-muted-foreground cursor-pointer hover:border-[#007000] transition-colors">
                    Drag & drop files or click to browse
                    <br />
                    <span className="text-xs">PDF, DOC, XLSX (Max 10MB)</span>
                  </div>
                </div>
                <div className="rounded-lg border border-border bg-secondary/30 p-4">
                  <h4 className="text-xs font-semibold text-muted-foreground mb-2">Impact Assessment</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-muted-foreground">Est. Members:</span> <span className="font-medium text-foreground">--</span></div>
                    <div><span className="text-muted-foreground">Monthly Claims:</span> <span className="font-medium text-foreground">--</span></div>
                    <div><span className="text-muted-foreground">Financial Impact:</span> <span className="font-medium text-foreground">--</span></div>
                    <div><span className="text-muted-foreground">Risk Level:</span> <span className="font-medium text-foreground">--</span></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <Button className="bg-[#002677] text-white hover:bg-[#001B5E]" onClick={() => toast.success("Override request submitted")}>
                Submit Request
              </Button>
              <Button variant="outline" onClick={() => toast.info("Draft saved")}>
                Save as Draft
              </Button>
              <Button variant="ghost" onClick={() => setFormExpanded(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Exception Queue */}
      <Card>
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="border-b border-border px-4 pt-4">
              <TabsList className="bg-transparent p-0 h-auto">
                <TabsTrigger value="pending" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-[#007000] data-[state=active]:text-[#007000] rounded-none px-4 pb-3 text-sm">
                  Pending Approval ({pendingRequests.length})
                </TabsTrigger>
                <TabsTrigger value="all" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-[#007000] data-[state=active]:text-[#007000] rounded-none px-4 pb-3 text-sm">
                  All Exceptions ({allRequests.length})
                </TabsTrigger>
                <TabsTrigger value="my" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-[#007000] data-[state=active]:text-[#007000] rounded-none px-4 pb-3 text-sm">
                  My Requests
                </TabsTrigger>
                <TabsTrigger value="drafts" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-[#007000] data-[state=active]:text-[#007000] rounded-none px-4 pb-3 text-sm">
                  Drafts
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="pending" className="mt-0">
              <RequestTable requests={pendingRequests} getStatusStyle={getStatusStyle} getSeverityStyle={getSeverityStyle} />
            </TabsContent>
            <TabsContent value="all" className="mt-0">
              <RequestTable requests={allRequests} getStatusStyle={getStatusStyle} getSeverityStyle={getSeverityStyle} />
            </TabsContent>
            <TabsContent value="my" className="mt-0 p-6">
              <p className="text-sm text-muted-foreground text-center py-8">
                Your submitted requests will appear here
              </p>
            </TabsContent>
            <TabsContent value="drafts" className="mt-0 p-6">
              <p className="text-sm text-muted-foreground text-center py-8">
                No saved drafts
              </p>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Approved / Active Exceptions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Active Exceptions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">NDC</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Drug Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Override Type</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Effective Dates</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Expires In</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {overrideRequests
                  .filter((r) => r.status === "Approved")
                  .map((req) => (
                    <tr key={req.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs">{req.ndc}</td>
                      <td className="px-4 py-3 font-medium">{req.drugName}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="text-[11px]">{req.overrideType}</Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{req.effectiveDates}</td>
                      <td className="px-4 py-3">
                        <Badge className="bg-[#E8F5E9] text-[#007000] hover:bg-[#E8F5E9]">88 days</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" className="h-7 text-xs">
                            <Eye className="mr-1 h-3.5 w-3.5" /> View
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 text-xs">
                            <RefreshCw className="mr-1 h-3.5 w-3.5" /> Renew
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

function RequestTable({
  requests,
  getStatusStyle,
  getSeverityStyle,
}: {
  requests: typeof overrideRequests
  getStatusStyle: (s: string) => string
  getSeverityStyle: (s: string) => string
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[13px]">
        <thead>
          <tr className="border-b border-border bg-secondary/50">
            <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Request ID</th>
            <th className="px-4 py-3 text-left font-semibold text-muted-foreground">NDC</th>
            <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Drug Name</th>
            <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Override Type</th>
            <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Severity</th>
            <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Requestor</th>
            <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Priority</th>
            <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Status</th>
            <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Actions</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((req) => (
            <tr key={req.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
              <td className="px-4 py-3 font-medium text-[#0C55B8] cursor-pointer">{req.id}</td>
              <td className="px-4 py-3 font-mono text-xs">{req.ndc}</td>
              <td className="px-4 py-3 font-medium">{req.drugName}</td>
              <td className="px-4 py-3">
                <Badge variant="outline" className="text-[11px]">{req.overrideType}</Badge>
              </td>
              <td className="px-4 py-3">
                <Badge className={getSeverityStyle(req.severity)}>{req.severity}</Badge>
              </td>
              <td className="px-4 py-3 text-foreground">{req.requestor}</td>
              <td className="px-4 py-3">
                {req.priority === "High" ? (
                  <Flag className="h-4 w-4 text-red-500" />
                ) : (
                  <span className="text-muted-foreground text-xs">{req.priority}</span>
                )}
              </td>
              <td className="px-4 py-3">
                <Badge className={getStatusStyle(req.status)}>{req.status}</Badge>
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-0.5">
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="View">
                    <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Approve" onClick={() => toast.success("Approved")}>
                    <Check className="h-3.5 w-3.5 text-[#10B981]" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Reject" onClick={() => toast.error("Rejected")}>
                    <X className="h-3.5 w-3.5 text-red-500" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
