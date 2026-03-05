"use client"

import { useState, useRef, useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import {
  CheckCircle2,
  FileText,
  X,
  Upload,
  ChevronDown,
  ChevronRight,
} from "lucide-react"
import { toast } from "sonner"

type UploadedFile = {
  name: string
  size: string
}

type NdcMapping = {
  ndc: string
  oldGpi: string
  newGpi: string
  changeType: "Split" | "Merge" | "Move"
}

const ndcMappingData: NdcMapping[] = [
  // Merge scenario: multiple old GPIs -> single new GPI
  { ndc: "00517117101", oldGpi: "38900040002030", newGpi: "38000032002040", changeType: "Merge" },
  { ndc: "00517117110", oldGpi: "38900040002030", newGpi: "38000032002040", changeType: "Merge" },
  { ndc: "00517303001", oldGpi: "38900040002060", newGpi: "38000032002040", changeType: "Merge" },
  // Split scenario: single old GPI -> multiple new GPIs
  { ndc: "00065903573", oldGpi: "81200000000900", newGpi: "81200000000910", changeType: "Split" },
  { ndc: "00065904072", oldGpi: "81200000000900", newGpi: "81200000000910", changeType: "Split" },
  { ndc: "00065904390", oldGpi: "81200000000900", newGpi: "81200000000910", changeType: "Split" },
  { ndc: "00065904590", oldGpi: "81200000000900", newGpi: "81200000000910", changeType: "Split" },
  { ndc: "00065914172", oldGpi: "81200000000900", newGpi: "81200000000920", changeType: "Split" },
  { ndc: "00065914272", oldGpi: "81200000000900", newGpi: "81200000000920", changeType: "Split" },
  { ndc: "00065915072", oldGpi: "81200000000900", newGpi: "81200000000920", changeType: "Split" },
  { ndc: "00065915073", oldGpi: "81200000000900", newGpi: "81200000000930", changeType: "Split" },
  { ndc: "00065915272", oldGpi: "81200000000900", newGpi: "81200000000930", changeType: "Split" },
  { ndc: "00065915273", oldGpi: "81200000000900", newGpi: "81200000000930", changeType: "Split" },
  // Move scenario: 1-to-1 reclassification
  { ndc: "00093310556", oldGpi: "27100015001510", newGpi: "27100015001520", changeType: "Move" },
  { ndc: "00093310605", oldGpi: "27100015001510", newGpi: "27100015001520", changeType: "Move" },
  { ndc: "00093311001", oldGpi: "49280030201020", newGpi: "49280030201010", changeType: "Move" },
]

const changeTypeColors: Record<string, string> = {
  Split: "text-[#00A758]",
  Move: "text-[#0066CC]",
  Merge: "text-[#F59E0B]",
}

const changeTypeBgColors: Record<string, string> = {
  Split: "bg-[#E6F7EF]",
  Move: "bg-blue-50",
  Merge: "bg-amber-50",
}

// Helper to compute summary stats from NDC data
function computeSummary(data: NdcMapping[]) {
  const mergeNdcs = data.filter((r) => r.changeType === "Merge").length
  const splitNdcs = data.filter((r) => r.changeType === "Split").length
  const moveNdcs = data.filter((r) => r.changeType === "Move").length
  const uniqueOldGpis = new Set(data.map((r) => r.oldGpi)).size
  const uniqueNewGpis = new Set(data.map((r) => r.newGpi)).size
  return { total: data.length, mergeNdcs, splitNdcs, moveNdcs, uniqueOldGpis, uniqueNewGpis }
}

export function IntakeChangeFiles() {
  const [currentStep, setCurrentStep] = useState(1)
  const [mediSpanFile, setMediSpanFile] = useState<UploadedFile | null>(null)
  const [ndcFile, setNdcFile] = useState<UploadedFile | null>(null)
  const [techBulletinFile, setTechBulletinFile] = useState<UploadedFile | null>(null)
  const [priorCycleFile, setPriorCycleFile] = useState<UploadedFile | null>(null)
  const [reviewNotes, setReviewNotes] = useState("")

  const [cleaningOptions, setCleaningOptions] = useState({
    removeInternationalNDCs: true,
    removePartialGPIs: true,
    removeNameOnlyChanges: true,
    identifyExistingGPIs: true,
    detectSplitMerge: true,
  })

  const mediSpanRef = useRef<HTMLInputElement>(null)
  const ndcRef = useRef<HTMLInputElement>(null)
  const techRef = useRef<HTMLInputElement>(null)
  const priorRef = useRef<HTMLInputElement>(null)

  const canProceedToStep2 = mediSpanFile && ndcFile

  const handleFileSelect = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (f: UploadedFile | null) => void
  ) => {
    const file = e.target.files?.[0]
    if (file) {
      setter({
        name: file.name,
        size: `${(file.size / 1024).toFixed(2)} KB`,
      })
      toast.success(`${file.name} uploaded successfully`)
    }
  }

  const steps = [
    { number: 1, label: "Upload", sublabel: "Upload change files" },
    { number: 2, label: "Clean & Normalize", sublabel: "Data cleaning options" },
    { number: 3, label: "Map & Confirm", sublabel: "Review mappings" },
  ]

  const originalRows = 18342
  const removedRows = 344
  const afterCleaning = originalRows - removedRows
  const removedPercent = ((removedRows / originalRows) * 100).toFixed(1)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-[#0066CC]">
          Intake & Change Files
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Upload and process Medi-Span GPI reclassification files
        </p>
      </div>

      {/* Stepper */}
      <Card>
        <CardContent className="py-8 px-12">
          <div className="flex items-center justify-between">
            {steps.map((step, idx) => (
              <div key={step.number} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold ${
                      currentStep > step.number
                        ? "bg-[#00A758] text-white"
                        : currentStep === step.number
                          ? "bg-[#0066CC] text-white"
                          : "bg-muted text-muted-foreground border border-border"
                    }`}
                  >
                    {currentStep > step.number ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      step.number
                    )}
                  </div>
                  <p
                    className={`mt-2 text-sm font-semibold ${
                      currentStep >= step.number
                        ? "text-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    {step.label}
                  </p>
                  <p className="text-xs text-muted-foreground">{step.sublabel}</p>
                </div>
                {idx < steps.length - 1 && (
                  <div className="flex-1 mx-4 mt-[-2rem]">
                    <div
                      className={`h-1 rounded-full ${
                        currentStep > step.number
                          ? "bg-[#00A758]"
                          : "bg-border"
                      }`}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Step 1: Upload */}
      {currentStep === 1 && (
        <Card>
          <CardContent className="p-8 space-y-6">
            <h2 className="text-lg font-semibold text-foreground">
              Upload Required Files
            </h2>

            {/* Medi-Span Change File */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-[#0066CC]">
                Medi-Span Change File <span className="text-destructive">*</span>
              </label>
              <input
                ref={mediSpanRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                onChange={(e) => handleFileSelect(e, setMediSpanFile)}
              />
              {mediSpanFile ? (
                <div className="flex items-center justify-between rounded-lg border border-border p-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[#00A758]" />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {mediSpanFile.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {mediSpanFile.size}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setMediSpanFile(null)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => mediSpanRef.current?.click()}
                  className="flex h-20 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-input bg-muted/30 transition-colors hover:border-[#0066CC] hover:bg-muted/50"
                >
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Upload className="h-4 w-4" />
                    Click to upload Medi-Span Change File
                  </div>
                </div>
              )}
            </div>

            {/* NDC Affected List */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-[#0066CC]">
                NDC Affected List <span className="text-destructive">*</span>
              </label>
              <input
                ref={ndcRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                onChange={(e) => handleFileSelect(e, setNdcFile)}
              />
              {ndcFile ? (
                <div className="flex items-center justify-between rounded-lg border border-border p-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[#00A758]" />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {ndcFile.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {ndcFile.size}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setNdcFile(null)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => ndcRef.current?.click()}
                  className="flex h-20 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-input bg-muted/30 transition-colors hover:border-[#0066CC] hover:bg-muted/50"
                >
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Upload className="h-4 w-4" />
                    Click to upload NDC Affected List
                  </div>
                </div>
              )}
            </div>

            {/* Technical Bulletin (Optional) */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-[#F59E0B]">
                Technical Bulletin (Optional)
              </label>
              <input
                ref={techRef}
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => handleFileSelect(e, setTechBulletinFile)}
              />
              {techBulletinFile ? (
                <div className="flex items-center justify-between rounded-lg border border-border p-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[#00A758]" />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {techBulletinFile.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {techBulletinFile.size}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setTechBulletinFile(null)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => techRef.current?.click()}
                  className="flex h-32 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-input bg-muted/30 transition-colors hover:border-[#0066CC] hover:bg-muted/50"
                >
                  <FileText className="mb-2 h-8 w-8 text-muted-foreground" />
                  <p className="text-sm font-medium text-foreground">
                    Optional: Technical Bulletin (PDF)
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Upload technical documentation
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2 text-xs"
                    onClick={(e) => {
                      e.stopPropagation()
                      techRef.current?.click()
                    }}
                  >
                    Select File (Optional)
                  </Button>
                </div>
              )}
            </div>

            {/* Prior Cycle Edited File (Optional) */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-[#F59E0B]">
                Prior Cycle Edited File (Optional)
              </label>
              <input
                ref={priorRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                onChange={(e) => handleFileSelect(e, setPriorCycleFile)}
              />
              {priorCycleFile ? (
                <div className="flex items-center justify-between rounded-lg border border-border p-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[#00A758]" />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {priorCycleFile.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {priorCycleFile.size}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setPriorCycleFile(null)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => priorRef.current?.click()}
                  className="flex h-32 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-input bg-muted/30 transition-colors hover:border-[#0066CC] hover:bg-muted/50"
                >
                  <FileText className="mb-2 h-8 w-8 text-muted-foreground" />
                  <p className="text-sm font-medium text-foreground">
                    Optional: <span className="font-semibold">Prior cycle edited file</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Upload previous cycle file for comparison
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2 text-xs"
                    onClick={(e) => {
                      e.stopPropagation()
                      priorRef.current?.click()
                    }}
                  >
                    Select File (Optional)
                  </Button>
                </div>
              )}
            </div>

            {/* Next button */}
            <div className="flex justify-end pt-4">
              <Button
                disabled={!canProceedToStep2}
                onClick={() => {
                  setCurrentStep(2)
                  toast.success("Files validated. Proceeding to Clean & Normalize.")
                }}
                className="bg-[#0066CC] text-white hover:bg-[#0055AA] px-6"
              >
                Next: Clean & Normalize
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Clean & Normalize */}
      {currentStep === 2 && (
        <>
          <Card>
            <CardContent className="p-8 space-y-2">
              <h2 className="text-lg font-semibold text-foreground mb-6">
                Data Cleaning Options
              </h2>

              <div className="space-y-0 divide-y divide-border">
                {/* Remove International NDCs */}
                <div className="flex items-center justify-between py-5">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Remove International NDCs
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Exclude non-US market products
                    </p>
                  </div>
                  <Switch
                    checked={cleaningOptions.removeInternationalNDCs}
                    onCheckedChange={(v) =>
                      setCleaningOptions({ ...cleaningOptions, removeInternationalNDCs: v })
                    }
                  />
                </div>

                {/* Remove Partial GPIs */}
                <div className="flex items-center justify-between py-5">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Remove Partial GPIs
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Filter out incomplete GPI classifications
                    </p>
                  </div>
                  <Switch
                    checked={cleaningOptions.removePartialGPIs}
                    onCheckedChange={(v) =>
                      setCleaningOptions({ ...cleaningOptions, removePartialGPIs: v })
                    }
                  />
                </div>

                {/* Remove Name-Only Changes */}
                <div className="flex items-center justify-between py-5">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Remove Name-Only Changes
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Exclude entries with only naming updates
                    </p>
                  </div>
                  <Switch
                    checked={cleaningOptions.removeNameOnlyChanges}
                    onCheckedChange={(v) =>
                      setCleaningOptions({ ...cleaningOptions, removeNameOnlyChanges: v })
                    }
                  />
                </div>

                {/* Identify Existing GPIs */}
                <div className="flex items-center justify-between rounded-lg bg-[#E6F7EF] px-4 py-5 -mx-4">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Identify Existing GPIs
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Flag GPIs already present in system
                    </p>
                  </div>
                  <Switch
                    checked={cleaningOptions.identifyExistingGPIs}
                    onCheckedChange={(v) =>
                      setCleaningOptions({ ...cleaningOptions, identifyExistingGPIs: v })
                    }
                  />
                </div>

                {/* Detect Split/Merge Scenarios */}
                <div className="flex items-center justify-between rounded-lg bg-[#E6F7EF] px-4 py-5 -mx-4">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Detect Split/Merge Scenarios
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Automatically identify complex GPI changes
                    </p>
                  </div>
                  <Switch
                    checked={cleaningOptions.detectSplitMerge}
                    onCheckedChange={(v) =>
                      setCleaningOptions({ ...cleaningOptions, detectSplitMerge: v })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Processing Summary */}
          <Card>
            <CardContent className="p-8">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                Processing Summary
              </h2>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-[#0066CC] font-medium">
                  Original Rows: {originalRows.toLocaleString()}
                </p>
                <p className="text-sm text-foreground font-medium italic">
                  After Cleaning: {afterCleaning.toLocaleString()}
                </p>
              </div>
              <Progress value={(afterCleaning / originalRows) * 100} className="h-3 bg-[#E6F7EF]" />
              <p className="text-xs text-[#00A758] mt-2">
                {removedRows.toLocaleString()} rows removed ({removedPercent}%)
              </p>
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={() => setCurrentStep(1)}
              className="px-6"
            >
              Back
            </Button>
            <Button
              onClick={() => {
                setCurrentStep(3)
                toast.success("Data cleaned. Proceeding to Map & Confirm.")
              }}
              className="bg-[#0066CC] text-white hover:bg-[#0055AA] px-6"
            >
              Next: Map & Confirm
            </Button>
          </div>
        </>
      )}

      {/* Step 3: Map & Confirm */}
      {currentStep === 3 && (
        <Step3Content
          reviewNotes={reviewNotes}
          setReviewNotes={setReviewNotes}
          onBack={() => setCurrentStep(2)}
          onReset={() => {
            toast.success("GPI reclassification confirmed and submitted for processing!")
            setCurrentStep(1)
            setMediSpanFile(null)
            setNdcFile(null)
            setTechBulletinFile(null)
            setPriorCycleFile(null)
            setReviewNotes("")
          }}
        />
      )}
    </div>
  )
}

// ==================== STEP 3 GROUPED COMPONENT ====================

type GpiGroup = {
  oldGpi: string
  changeType: "Split" | "Merge" | "Move"
  newGpis: string[]
  ndcs: { ndc: string; newGpi: string }[]
}

function buildGroups(data: NdcMapping[]): GpiGroup[] {
  const map = new Map<string, GpiGroup>()
  for (const row of data) {
    const key = row.oldGpi
    if (!map.has(key)) {
      map.set(key, {
        oldGpi: row.oldGpi,
        changeType: row.changeType,
        newGpis: [],
        ndcs: [],
      })
    }
    const group = map.get(key)!
    if (!group.newGpis.includes(row.newGpi)) group.newGpis.push(row.newGpi)
    group.ndcs.push({ ndc: row.ndc, newGpi: row.newGpi })
  }
  return Array.from(map.values())
}

function Step3Content({
  reviewNotes,
  setReviewNotes,
  onBack,
  onReset,
}: {
  reviewNotes: string
  setReviewNotes: (v: string) => void
  onBack: () => void
  onReset: () => void
}) {
  const groups = useMemo(() => buildGroups(ndcMappingData), [])
  const stats = useMemo(() => computeSummary(ndcMappingData), [])
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())

  const toggleGroup = (oldGpi: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev)
      if (next.has(oldGpi)) next.delete(oldGpi)
      else next.add(oldGpi)
      return next
    })
  }

  const expandAll = () => setExpandedGroups(new Set(groups.map((g) => g.oldGpi)))
  const collapseAll = () => setExpandedGroups(new Set())

  return (
    <>
      {/* Summary Table */}
      <Card>
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Impact Summary</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-border bg-secondary/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">Metric</th>
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">Count</th>
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">% of Total</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border bg-secondary/20 font-semibold">
                  <td className="px-4 py-2.5 text-foreground">Total Impacted NDCs</td>
                  <td className="px-4 py-2.5 text-right font-mono text-foreground">{stats.total}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-foreground">100%</td>
                  <td className="px-4 py-2.5">
                    <span className="inline-block w-full max-w-[120px] h-2 rounded-full bg-foreground/20" />
                  </td>
                </tr>
                <tr className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-2.5 text-foreground flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00A758]" />
                    Split NDCs
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono font-semibold text-[#00A758]">{stats.splitNdcs}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-foreground">{stats.total > 0 ? Math.round((stats.splitNdcs / stats.total) * 100) : 0}%</td>
                  <td className="px-4 py-2.5">
                    <div className="w-full max-w-[120px] h-2 rounded-full bg-secondary overflow-hidden">
                      <div className="h-full bg-[#00A758] rounded-full" style={{ width: `${stats.total > 0 ? (stats.splitNdcs / stats.total) * 100 : 0}%` }} />
                    </div>
                  </td>
                </tr>
                <tr className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-2.5 text-foreground flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                    Merge NDCs
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono font-semibold text-[#F59E0B]">{stats.mergeNdcs}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-foreground">{stats.total > 0 ? Math.round((stats.mergeNdcs / stats.total) * 100) : 0}%</td>
                  <td className="px-4 py-2.5">
                    <div className="w-full max-w-[120px] h-2 rounded-full bg-secondary overflow-hidden">
                      <div className="h-full bg-[#F59E0B] rounded-full" style={{ width: `${stats.total > 0 ? (stats.mergeNdcs / stats.total) * 100 : 0}%` }} />
                    </div>
                  </td>
                </tr>
                <tr className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-2.5 text-foreground flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0066CC]" />
                    Move NDCs
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono font-semibold text-[#0066CC]">{stats.moveNdcs}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-foreground">{stats.total > 0 ? Math.round((stats.moveNdcs / stats.total) * 100) : 0}%</td>
                  <td className="px-4 py-2.5">
                    <div className="w-full max-w-[120px] h-2 rounded-full bg-secondary overflow-hidden">
                      <div className="h-full bg-[#0066CC] rounded-full" style={{ width: `${stats.total > 0 ? (stats.moveNdcs / stats.total) * 100 : 0}%` }} />
                    </div>
                  </td>
                </tr>
                <tr className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-2.5 text-foreground">Unique Old GPIs</td>
                  <td className="px-4 py-2.5 text-right font-mono font-semibold text-foreground">{stats.uniqueOldGpis}</td>
                  <td className="px-4 py-2.5 text-right text-muted-foreground text-xs">--</td>
                  <td className="px-4 py-2.5 text-muted-foreground text-xs">Source GPIs</td>
                </tr>
                <tr className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-2.5 text-foreground">Unique New GPIs</td>
                  <td className="px-4 py-2.5 text-right font-mono font-semibold text-foreground">{stats.uniqueNewGpis}</td>
                  <td className="px-4 py-2.5 text-right text-muted-foreground text-xs">--</td>
                  <td className="px-4 py-2.5 text-muted-foreground text-xs">Target GPIs</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-foreground">
              GPI Mapping Table &mdash; Grouped by Old GPI
            </h2>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={expandAll} className="text-xs h-7">
                Expand All
              </Button>
              <Button variant="outline" size="sm" onClick={collapseAll} className="text-xs h-7">
                Collapse All
              </Button>
            </div>
          </div>

          <div className="space-y-0 border border-border rounded-lg overflow-hidden">
            {groups.map((group) => {
              const isExpanded = expandedGroups.has(group.oldGpi)
              // Sub-group by new GPI for display
              const subGroups = new Map<string, string[]>()
              for (const n of group.ndcs) {
                if (!subGroups.has(n.newGpi)) subGroups.set(n.newGpi, [])
                subGroups.get(n.newGpi)!.push(n.ndc)
              }

              return (
                <div key={group.oldGpi} className="border-b border-border last:border-0">
                  {/* Group header row */}
                  <button
                    onClick={() => toggleGroup(group.oldGpi)}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-secondary/40 hover:bg-secondary/70 transition-colors text-left"
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                    )}
                    <span className="font-mono font-semibold text-sm text-foreground">{group.oldGpi}</span>
                    <Badge className={`${changeTypeBgColors[group.changeType]} ${changeTypeColors[group.changeType]} font-semibold text-xs`}>
                      {group.changeType}
                    </Badge>
                    <span className="text-xs text-muted-foreground ml-auto">
                      {group.ndcs.length} NDC{group.ndcs.length !== 1 ? "s" : ""} &rarr; {group.newGpis.length} New GPI{group.newGpis.length !== 1 ? "s" : ""}
                    </span>
                  </button>

                  {/* Expanded detail */}
                  {isExpanded && (
                    <div className="px-4 pb-4 pt-2 bg-card">
                      {Array.from(subGroups.entries()).map(([newGpi, ndcs]) => (
                        <div key={newGpi} className="mb-4 last:mb-0">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-semibold text-muted-foreground">New GPI:</span>
                            <span className="font-mono text-sm font-semibold text-[#0066CC]">{newGpi}</span>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-[13px]">
                              <thead>
                                <tr className="border-b border-border bg-secondary/30">
                                  <th className="px-3 py-2 text-left font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">NDC</th>
                                  <th className="px-3 py-2 text-left font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">Old GPI</th>
                                  <th className="px-3 py-2 text-left font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">New GPI</th>
                                  <th className="px-3 py-2 text-left font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">Change Type</th>
                                </tr>
                              </thead>
                              <tbody>
                                {ndcs.map((ndc) => (
                                  <tr key={ndc} className="border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors">
                                    <td className="px-3 py-2 font-mono text-foreground">{ndc}</td>
                                    <td className="px-3 py-2 font-mono text-foreground">{group.oldGpi}</td>
                                    <td className="px-3 py-2 font-mono text-[#0066CC] font-medium">{newGpi}</td>
                                    <td className="px-3 py-2">
                                      <Badge className={`${changeTypeBgColors[group.changeType]} ${changeTypeColors[group.changeType]} font-semibold text-xs`}>
                                        {group.changeType}
                                      </Badge>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <p className="text-xs text-muted-foreground mt-4">
            Showing {ndcMappingData.length} impacted NDCs across{" "}
            {groups.length} old GPIs and{" "}
            {new Set(ndcMappingData.map((r) => r.newGpi)).size} new GPIs
          </p>
        </CardContent>
      </Card>

      {/* Review Notes */}
      <Card>
        <CardContent className="p-8">
          <h2 className="text-lg font-semibold text-foreground mb-4">Review Notes</h2>
          <Textarea
            placeholder="Add any notes or comments about this import cycle..."
            value={reviewNotes}
            onChange={(e) => setReviewNotes(e.target.value)}
            className="min-h-24"
          />
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={onBack} className="px-6">Back</Button>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => toast.success("Draft saved successfully")}
            className="px-6 border-[#0066CC] text-[#0066CC] hover:bg-blue-50"
          >
            Save Draft
          </Button>
          <Button onClick={onReset} className="bg-[#00A758] text-white hover:bg-[#008C48] px-6">
            Confirm & Process
          </Button>
        </div>
      </div>
    </>
  )
}
