"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Play,
  CalendarDays,
  Clock,
  Shield,
  Radio,
  AlertTriangle,
  FileText,
  Mail,
  FlaskConical,
  ShieldAlert,
  Lock,
  Activity,
  Bell,
  Flag,
  OctagonX,
  CheckCircle,
} from "lucide-react"
import { toast } from "sonner"
import { profilesStore, type Profile } from "@/lib/profiles-store"

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

const SCHEDULED_JOBS = [
  {
    id: "1",
    name: "Aetna Q1 2026 Standard",
    status: "active" as const,
    nextRun: "2/4/2026 02:00 AM",
    frequency: "Daily",
  },
  {
    id: "2",
    name: "UnitedHealth Medicare Annual",
    status: "active" as const,
    nextRun: "2/7/2026 01:00 AM",
    frequency: "Weekly",
  },
  {
    id: "3",
    name: "BCBS Regional Update",
    status: "paused" as const,
    nextRun: "3/1/2026 03:00 AM",
    frequency: "Monthly",
  },
]

// Mock pre-flight data based on profile
const getPreFlightData = (profile: Profile | undefined) => {
  if (!profile) return null
  return {
    estimatedGPIs: Math.floor(Math.random() * 2000) + 500,
    gpiLevels: "8, 10, 14",
    wildcardLevel: profile.gpiLevel || "Level 8",
    carriers: profile.environments[0] === "Production" ? "All Carriers" : "Aetna, BCBS",
    conditionalRules: profile.rules?.length || 5,
    excludedGPIs: Math.floor(Math.random() * 30) + 10,
    excludeReason: "Due to international classification and client opt-outs",
  }
}

export function ExecutionScheduling() {
  const profiles = profilesStore.getProfiles()
  const activeProfiles = profiles.filter(p => p.isActive)
  const [selectedProfile, setSelectedProfile] = useState(activeProfiles[0]?.id || "")
  const [executionType, setExecutionType] = useState<"now" | "schedule">("schedule")
  const [frequency, setFrequency] = useState("Weekly")
  const [time, setTime] = useState("02:00")
  const [selectedDays, setSelectedDays] = useState<string[]>(["Mon"])
  const [dayOfMonth, setDayOfMonth] = useState("1")
  
  // Pre-Flight Summary Dialog
  const [showPreFlightDialog, setShowPreFlightDialog] = useState(false)
  const [preFlightData, setPreFlightData] = useState<ReturnType<typeof getPreFlightData>>(null)

  // Execution Options
  const [generateAudit, setGenerateAudit] = useState(true)
  const [sendEmail, setSendEmail] = useState(true)
  const [dryRun, setDryRun] = useState(false)
  const [preventDisruptive, setPreventDisruptive] = useState(true)

  // Configuration Lock-down
  const [enableLockdown, setEnableLockdown] = useState(true)
  const [cutoffTime, setCutoffTime] = useState("72")

  // Medi-Span DataFacts Monitoring
  const [monitorDataFacts, setMonitorDataFacts] = useState(true)
  const [alertUnexpected, setAlertUnexpected] = useState(true)
  const [flagStructural, setFlagStructural] = useState(true)
  const [haltCritical, setHaltCritical] = useState(false)

  const profile = activeProfiles.find((p) => p.id === selectedProfile) || activeProfiles[0]

  const toggleDay = (day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Execution & Scheduling</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Execute GPI reclassification jobs immediately or schedule for future runs
        </p>
      </div>

      {/* Two Column Layout */}
      <div className="flex gap-6 items-start">
        {/* Left Column - Configuration */}
        <div className="flex-1 space-y-5 min-w-0">
          {/* Select Profile */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Select Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {activeProfiles.length === 0 ? (
                <div className="text-sm text-muted-foreground py-4 text-center border border-dashed border-border rounded-md">
                  No active profiles available. Create a profile in Execution Profiles tab.
                </div>
              ) : (
                <>
                  <Select value={selectedProfile} onValueChange={setSelectedProfile}>
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Select a profile" />
                    </SelectTrigger>
                    <SelectContent>
                      {activeProfiles.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          <div className="flex items-center gap-2">
                            <span>{p.name}</span>
                            <Badge variant="outline" className="text-[9px] px-1.5 py-0">
                              {p.environments[0]}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {profile && (
                    <div className="flex flex-wrap gap-4 text-xs text-muted-foreground pt-1">
                      <div>
                        <span className="text-muted-foreground">Environment:</span>{" "}
                        <span className="font-medium text-foreground">{profile.environments.join(", ")}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">GPI Config:</span>{" "}
                        <span className="font-semibold text-foreground">{profile.gpiLevel}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Owner:</span>{" "}
                        <span className="font-medium text-foreground">{profile.owner}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Last Run:</span>{" "}
                        <span className="font-medium text-foreground" suppressHydrationWarning>
                          {profile.lastRunStatus === "Success" ? "Success" : "Failed"}
                        </span>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {/* Execution Type */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Execution Type</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Type Selector */}
              <div className="flex gap-3">
                <button
                  onClick={() => setExecutionType("now")}
                  className={`flex items-center gap-3 rounded-lg border-2 px-5 py-3 transition-all flex-1 ${
                    executionType === "now"
                      ? "border-[#0C55B8] bg-[#0C55B8]/5"
                      : "border-border hover:border-[#0C55B8]/40"
                  }`}
                >
                  <Play className={`h-5 w-5 ${executionType === "now" ? "text-[#0C55B8]" : "text-muted-foreground"}`} />
                  <div className="text-left">
                    <p className={`text-sm font-semibold ${executionType === "now" ? "text-[#0C55B8]" : "text-foreground"}`}>Run Now</p>
                    <p className="text-[11px] text-muted-foreground">Execute immediately</p>
                  </div>
                </button>
                <button
                  onClick={() => setExecutionType("schedule")}
                  className={`flex items-center gap-3 rounded-lg border-2 px-5 py-3 transition-all flex-1 ${
                    executionType === "schedule"
                      ? "border-[#0C55B8] bg-[#0C55B8]/5"
                      : "border-border hover:border-[#0C55B8]/40"
                  }`}
                >
                  <CalendarDays className={`h-5 w-5 ${executionType === "schedule" ? "text-[#0C55B8]" : "text-muted-foreground"}`} />
                  <div className="text-left">
                    <p className={`text-sm font-semibold ${executionType === "schedule" ? "text-[#0C55B8]" : "text-foreground"}`}>Schedule</p>
                    <p className="text-[11px] text-muted-foreground">Set up recurring job</p>
                  </div>
                </button>
              </div>

              {/* Schedule Options */}
              {executionType === "schedule" && (
                <div className="space-y-4 pt-1">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground">Frequency</label>
                      <Select value={frequency} onValueChange={setFrequency}>
                        <SelectTrigger className="h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Daily">Daily</SelectItem>
                          <SelectItem value="Weekly">Weekly</SelectItem>
                          <SelectItem value="Monthly">Monthly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground">Time</label>
                      <div className="relative">
                        <input
                          type="time"
                          value={time}
                          onChange={(e) => setTime(e.target.value)}
                          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Day of Week (Weekly) */}
                  {frequency === "Weekly" && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground">Day of Week</label>
                      <div className="flex gap-1">
                        {DAYS_OF_WEEK.map((day) => (
                          <button
                            key={day}
                            onClick={() => toggleDay(day)}
                            className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-all border ${
                              selectedDays.includes(day)
                                ? "bg-[#0C55B8] text-white border-[#0C55B8]"
                                : "bg-card text-foreground border-border hover:border-[#0C55B8]/40"
                            }`}
                          >
                            {day}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Day of Month (Monthly) */}
                  {frequency === "Monthly" && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground">Day of Month</label>
                      <input
                        type="number"
                        min={1}
                        max={31}
                        value={dayOfMonth}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10)
                          if (!isNaN(val) && val >= 1 && val <= 31) {
                            setDayOfMonth(String(val))
                          } else if (e.target.value === "") {
                            setDayOfMonth("")
                          }
                        }}
                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      />
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Execution Options */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Execution Options</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Checkbox checked={generateAudit} onCheckedChange={(v) => setGenerateAudit(!!v)} id="exec-audit" />
                <label htmlFor="exec-audit" className="cursor-pointer leading-none">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#0C55B8]" />
                    <span className="text-sm font-semibold text-foreground">Generate Audit Report</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 ml-6">Create detailed execution report with all changes</p>
                </label>
              </div>
              <div className="flex items-start gap-3">
                <Checkbox checked={sendEmail} onCheckedChange={(v) => setSendEmail(!!v)} id="exec-email" />
                <label htmlFor="exec-email" className="cursor-pointer leading-none">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-[#0C55B8]" />
                    <span className="text-sm font-semibold text-foreground">Send Email Notification</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 ml-6">Notify on completion, warnings, or failures</p>
                </label>
              </div>
              <div className="flex items-start gap-3">
                <Checkbox checked={dryRun} onCheckedChange={(v) => setDryRun(!!v)} id="exec-dry" />
                <label htmlFor="exec-dry" className="cursor-pointer leading-none">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-semibold text-foreground">Dry Run Mode</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 ml-6">Preview changes without applying them</p>
                </label>
              </div>
              <div className="flex items-start gap-3">
                <Checkbox checked={preventDisruptive} onCheckedChange={(v) => setPreventDisruptive(!!v)} id="exec-prevent" />
                <label htmlFor="exec-prevent" className="cursor-pointer leading-none">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-[#0C55B8]" />
                    <span className="text-sm font-semibold text-foreground">Prevent Disruptive Changes</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 ml-6">Block execution if major configuration changes detected</p>
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Configuration Lock-down */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2.5">
                <Lock className="h-5 w-5 text-[#0C55B8]" />
                <CardTitle className="text-base font-semibold">Configuration Lock-down</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Checkbox checked={enableLockdown} onCheckedChange={(v) => setEnableLockdown(!!v)} id="lockdown" />
                <label htmlFor="lockdown" className="cursor-pointer leading-none">
                  <span className="text-sm font-semibold text-foreground">Enable Configuration Lock-down</span>
                  <p className="text-[11px] text-muted-foreground mt-1">Prevent changes before go-live cutoff time</p>
                </label>
              </div>
              {enableLockdown && (
                <div className="space-y-1.5 ml-7">
                  <label className="text-xs font-medium text-muted-foreground">Cutoff Time (hours before execution)</label>
                  <Select value={cutoffTime} onValueChange={setCutoffTime}>
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="24">24 hours</SelectItem>
                      <SelectItem value="48">48 hours</SelectItem>
                      <SelectItem value="72">72 hours</SelectItem>
                      <SelectItem value="96">96 hours</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-[11px] text-muted-foreground">
                    Configuration changes will be locked {cutoffTime} hours before scheduled execution
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Medi-Span DataFacts Monitoring */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2.5">
                <Activity className="h-5 w-5 text-[#0C55B8]" />
                <CardTitle className="text-base font-semibold">Medi-Span DataFacts Monitoring</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Checkbox checked={monitorDataFacts} onCheckedChange={(v) => setMonitorDataFacts(!!v)} id="monitor-df" />
                <label htmlFor="monitor-df" className="cursor-pointer leading-none">
                  <div className="flex items-center gap-2">
                    <Radio className="h-4 w-4 text-[#007000]" />
                    <span className="text-sm font-semibold text-foreground">Monitor DataFacts Messages</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 ml-6">Detect unexpected GPI changes from Medi-Span</p>
                </label>
              </div>
              <div className="flex items-start gap-3">
                <Checkbox checked={alertUnexpected} onCheckedChange={(v) => setAlertUnexpected(!!v)} id="alert-unexpected" />
                <label htmlFor="alert-unexpected" className="cursor-pointer leading-none">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-[#007000]" />
                    <span className="text-sm font-semibold text-foreground">Alert on Unexpected Changes</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 ml-6">Notify when DataFacts indicates significant GPI changes</p>
                </label>
              </div>
              <div className="flex items-start gap-3">
                <Checkbox checked={flagStructural} onCheckedChange={(v) => setFlagStructural(!!v)} id="flag-structural" />
                <label htmlFor="flag-structural" className="cursor-pointer leading-none">
                  <div className="flex items-center gap-2">
                    <Flag className="h-4 w-4 text-[#F59E0B]" />
                    <span className="text-sm font-semibold text-foreground">Flag Structural Changes</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 ml-6">Identify GPI hierarchy or classification changes</p>
                </label>
              </div>
              <div className="flex items-start gap-3">
                <Checkbox checked={haltCritical} onCheckedChange={(v) => setHaltCritical(!!v)} id="halt-critical" />
                <label htmlFor="halt-critical" className="cursor-pointer leading-none">
                  <div className="flex items-center gap-2">
                    <OctagonX className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-semibold text-foreground">Halt on Critical Updates</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 ml-6">Pause execution if critical unplanned content updates detected</p>
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pb-4">
            <Button
              className="bg-[#0C55B8] text-white hover:bg-[#0A4A9E] gap-2"
              onClick={() => {
                if (!profile) {
                  toast.error("Please select a profile first")
                  return
                }
                // Show Pre-Flight Summary
                setPreFlightData(getPreFlightData(profile))
                setShowPreFlightDialog(true)
              }}
            >
              <CalendarDays className="h-4 w-4" />
              {executionType === "now" ? "Execute Now" : "Schedule Job"}
            </Button>
            <Button variant="outline" onClick={() => toast.info("Cancelled")}>
              Cancel
            </Button>
          </div>
        </div>

        {/* Right Column - Scheduled Jobs */}
        <div className="w-80 shrink-0 sticky top-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Scheduled Jobs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {SCHEDULED_JOBS.map((job) => (
                <div key={job.id} className="rounded-lg border border-border p-3.5 space-y-2">
                  <div className="flex items-start justify-between">
                    <h4 className="text-sm font-semibold text-foreground leading-tight">{job.name}</h4>
                    <Badge
                      variant="outline"
                      className={`text-[10px] shrink-0 ml-2 ${
                        job.status === "active"
                          ? "bg-[#E8F5E9] text-[#007000] border-[#007000]/20"
                          : "bg-amber-50 text-amber-600 border-amber-200"
                      }`}
                    >
                      {job.status}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>Next run: {job.nextRun}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CalendarDays className="h-3 w-3" />
                      <span>{job.frequency}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 pt-1">
                    <button
                      className="text-xs text-[#0C55B8] font-medium hover:underline"
                      onClick={() => toast.info(`Editing: ${job.name}`)}
                    >
                      Edit
                    </button>
                    <button
                      className="text-xs text-[#F59E0B] font-medium hover:underline"
                      onClick={() => toast.info(`${job.status === "active" ? "Pausing" : "Resuming"}: ${job.name}`)}
                    >
                      {job.status === "active" ? "Pause" : "Resume"}
                    </button>
                    <button
                      className="text-xs text-red-500 font-medium hover:underline"
                      onClick={() => toast.info(`Deleting: ${job.name}`)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Pre-Flight Summary Dialog */}
      <Dialog open={showPreFlightDialog} onOpenChange={setShowPreFlightDialog}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Pre-Flight Summary</DialogTitle>
            <DialogDescription>
              Review execution details before proceeding
            </DialogDescription>
          </DialogHeader>
          
          {profile && preFlightData && (
            <div className="space-y-4 py-2">
              {/* Profile Info Box */}
              <div className="rounded-lg border-2 border-[#0C55B8]/30 bg-[#0C55B8]/5 p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-[#0C55B8] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-foreground">Profile: {profile.name}</p>
                    <p className="text-sm text-[#0C55B8]">
                      Estimated {preFlightData.estimatedGPIs.toLocaleString()} GPIs to process
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs text-muted-foreground mb-1">GPI Levels</p>
                  <p className="font-semibold text-foreground">{preFlightData.gpiLevels}</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs text-muted-foreground mb-1">Wildcard Level</p>
                  <p className="font-semibold text-foreground">{preFlightData.wildcardLevel}</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs text-muted-foreground mb-1">Carriers</p>
                  <p className="font-semibold text-foreground">{preFlightData.carriers}</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs text-muted-foreground mb-1">Conditional Rules</p>
                  <p className="font-semibold text-foreground">{preFlightData.conditionalRules} active</p>
                </div>
              </div>
              
              {/* Warning Box */}
              <div className="rounded-lg border border-amber-300 bg-amber-50 p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-amber-700">
                      {preFlightData.excludedGPIs} GPIs will be excluded
                    </p>
                    <p className="text-sm text-amber-600">
                      {preFlightData.excludeReason}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Execution Options Summary */}
              <div className="flex flex-wrap gap-2 text-xs">
                {generateAudit && (
                  <Badge variant="outline" className="bg-[#E8F5E9] text-[#007000] border-[#007000]/20">
                    Audit Report
                  </Badge>
                )}
                {sendEmail && (
                  <Badge variant="outline" className="bg-[#E8F5E9] text-[#007000] border-[#007000]/20">
                    Email Notification
                  </Badge>
                )}
                {dryRun && (
                  <Badge variant="outline" className="bg-amber-50 text-amber-600 border-amber-200">
                    Dry Run Mode
                  </Badge>
                )}
                {preventDisruptive && (
                  <Badge variant="outline" className="bg-[#0C55B8]/10 text-[#0C55B8] border-[#0C55B8]/20">
                    Disruptive Protection
                  </Badge>
                )}
              </div>
            </div>
          )}
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowPreFlightDialog(false)}>
              Cancel
            </Button>
            <Button 
              className="bg-[#0C55B8] text-white hover:bg-[#0A4A9E] gap-2"
              onClick={() => {
                setShowPreFlightDialog(false)
                toast.success(
                  executionType === "now"
                    ? `Execution started: ${profile?.name}`
                    : `Job scheduled: ${profile?.name} (${frequency})`
                )
              }}
            >
              <Play className="h-4 w-4" />
              Execute Job
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
