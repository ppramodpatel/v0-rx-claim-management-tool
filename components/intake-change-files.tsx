"use client"

import { useState, useRef, useMemo, useCallback } from "react"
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
  GitBranch,
  GitMerge,
  ArrowRightLeft,
  AlertTriangle,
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
  notes: string
}

const ndcMappingData: NdcMapping[] = [
  // Merge scenario: multiple old GPIs -> single new GPI
  { ndc: "00517117101", oldGpi: "38900040002030", newGpi: "38000032002040", changeType: "Merge", notes: "Therapeutic class consolidation" },
  { ndc: "00517117110", oldGpi: "38900040002030", newGpi: "38000032002040", changeType: "Merge", notes: "Therapeutic class consolidation" },
  { ndc: "00517303001", oldGpi: "38900040002060", newGpi: "38000032002040", changeType: "Merge", notes: "Dosage form consolidation" },
  // Split scenario: single old GPI -> multiple new GPIs
  { ndc: "00065903573", oldGpi: "81200000000900", newGpi: "81200000000910", changeType: "Split", notes: "Therapeutic reclassification" },
  { ndc: "00065904072", oldGpi: "81200000000900", newGpi: "81200000000910", changeType: "Split", notes: "Therapeutic reclassification" },
  { ndc: "00065904390", oldGpi: "81200000000900", newGpi: "81200000000910", changeType: "Split", notes: "Therapeutic reclassification" },
  { ndc: "00065904590", oldGpi: "81200000000900", newGpi: "81200000000910", changeType: "Split", notes: "Therapeutic reclassification" },
  { ndc: "00065914172", oldGpi: "81200000000900", newGpi: "81200000000920", changeType: "Split", notes: "Strength-based reclassification" },
  { ndc: "00065914272", oldGpi: "81200000000900", newGpi: "81200000000920", changeType: "Split", notes: "Strength-based reclassification" },
  { ndc: "00065915072", oldGpi: "81200000000900", newGpi: "81200000000920", changeType: "Split", notes: "Strength-based reclassification" },
  { ndc: "00065915073", oldGpi: "81200000000900", newGpi: "81200000000930", changeType: "Split", notes: "Route of administration change" },
  { ndc: "00065915272", oldGpi: "81200000000900", newGpi: "81200000000930", changeType: "Split", notes: "Route of administration change" },
  { ndc: "00065915273", oldGpi: "81200000000900", newGpi: "81200000000930", changeType: "Split", notes: "Route of administration change" },
  // Move scenario: 1-to-1 reclassification
  { ndc: "00093310556", oldGpi: "27100015001510", newGpi: "27100015001520", changeType: "Move", notes: "Subclass update per Medi-Span" },
  { ndc: "00093310605", oldGpi: "27100015001510", newGpi: "27100015001520", changeType: "Move", notes: "Subclass update per Medi-Span" },
  { ndc: "00093311001", oldGpi: "49280030201020", newGpi: "49280030201010", changeType: "Move", notes: "Therapeutic equivalence revision" },
]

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

  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null)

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

  const handleDrop = useCallback(
    (e: React.DragEvent, setter: (f: UploadedFile | null) => void, targetId: string) => {
      e.preventDefault()
      e.stopPropagation()
      setDragOverTarget(null)
      const file = e.dataTransfer.files?.[0]
      if (file) {
        setter({
          name: file.name,
          size: `${(file.size / 1024).toFixed(2)} KB`,
        })
        toast.success(`${file.name} uploaded successfully`)
      }
    },
    []
  )

  const handleDragOver = useCallback((e: React.DragEvent, targetId: string) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOverTarget(targetId)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOverTarget(null)
  }, [])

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
                  onDrop={(e) => handleDrop(e, setMediSpanFile, "medispan")}
                  onDragOver={(e) => handleDragOver(e, "medispan")}
                  onDragLeave={handleDragLeave}
                  className={`flex h-24 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors ${
                    dragOverTarget === "medispan"
                      ? "border-[#0066CC] bg-blue-50/60 scale-[1.01]"
                      : "border-input bg-muted/30 hover:border-[#0066CC] hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Upload className="h-4 w-4" />
                    {dragOverTarget === "medispan"
                      ? "Drop file here"
                      : "Drag & drop or click to upload Medi-Span Change File"}
                  </div>
                  <p className="text-xs text-muted-foreground/70 mt-1">CSV, XLSX, XLS</p>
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
                  onDrop={(e) => handleDrop(e, setNdcFile, "ndc")}
                  onDragOver={(e) => handleDragOver(e, "ndc")}
                  onDragLeave={handleDragLeave}
                  className={`flex h-24 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors ${
                    dragOverTarget === "ndc"
                      ? "border-[#0066CC] bg-blue-50/60 scale-[1.01]"
                      : "border-input bg-muted/30 hover:border-[#0066CC] hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Upload className="h-4 w-4" />
                    {dragOverTarget === "ndc"
                      ? "Drop file here"
                      : "Drag & drop or click to upload NDC Affected List"}
                  </div>
                  <p className="text-xs text-muted-foreground/70 mt-1">CSV, XLSX, XLS</p>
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
                  onDrop={(e) => handleDrop(e, setTechBulletinFile, "tech")}
                  onDragOver={(e) => handleDragOver(e, "tech")}
                  onDragLeave={handleDragLeave}
                  className={`flex h-32 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors ${
                    dragOverTarget === "tech"
                      ? "border-[#0066CC] bg-blue-50/60 scale-[1.01]"
                      : "border-input bg-muted/30 hover:border-[#0066CC] hover:bg-muted/50"
                  }`}
                >
                  <FileText className="mb-2 h-8 w-8 text-muted-foreground" />
                  <p className="text-sm font-medium text-foreground">
                    {dragOverTarget === "tech" ? "Drop file here" : "Optional: Technical Bulletin (PDF)"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Drag & drop or click to upload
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
                  onDrop={(e) => handleDrop(e, setPriorCycleFile, "prior")}
                  onDragOver={(e) => handleDragOver(e, "prior")}
                  onDragLeave={handleDragLeave}
                  className={`flex h-32 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors ${
                    dragOverTarget === "prior"
                      ? "border-[#0066CC] bg-blue-50/60 scale-[1.01]"
                      : "border-input bg-muted/30 hover:border-[#0066CC] hover:bg-muted/50"
                  }`}
                >
                  <FileText className="mb-2 h-8 w-8 text-muted-foreground" />
                  <p className="text-sm font-medium text-foreground">
                    {dragOverTarget === "prior"
                      ? "Drop file here"
                      : <span>Optional: <span className="font-semibold">Prior cycle edited file</span></span>}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Drag & drop or click to upload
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

// ==================== STEP 3 TABLE COMPONENT ====================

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
  const stats = useMemo(() => computeSummary(ndcMappingData), [])
  const highRiskCount = useMemo(
    () => ndcMappingData.filter((r) => r.changeType === "Split" || r.changeType === "Merge").length,
    []
  )

  const changeTypeConfig: Record<string, { color: string; bg: string; badgeBg: string }> = {
    Split: { color: "text-[#00A758]", bg: "bg-[#00A758]", badgeBg: "bg-[#E6F7EF]" },
    Merge: { color: "text-[#F59E0B]", bg: "bg-[#F59E0B]", badgeBg: "bg-amber-50" },
    Move: { color: "text-[#0066CC]", bg: "bg-[#0066CC]", badgeBg: "bg-blue-50" },
  }

  return (
    <>
      {/* Impact Summary - Card-based layout matching reference */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Split NDCs Card */}
        <div className="rounded-xl border border-border bg-card p-5 border-l-4 border-l-[#00A758]">
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-muted-foreground">Split NDCs</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E6F7EF]">
              <GitBranch className="h-4.5 w-4.5 text-[#00A758]" />
            </span>
          </div>
          <p className="text-3xl font-bold text-foreground mt-2 tracking-tight">{stats.splitNdcs}</p>
          <p className="text-xs text-[#00A758] mt-2 flex items-center gap-1">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 3v8M4 6l3-3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            {stats.total > 0 ? Math.round((stats.splitNdcs / stats.total) * 100) : 0}% of total
          </p>
        </div>

        {/* Merge NDCs Card */}
        <div className="rounded-xl border border-border bg-card p-5 border-l-4 border-l-[#F59E0B]">
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-muted-foreground">Merge NDCs</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50">
              <GitMerge className="h-4.5 w-4.5 text-[#F59E0B]" />
            </span>
          </div>
          <p className="text-3xl font-bold text-foreground mt-2 tracking-tight">{stats.mergeNdcs}</p>
          <p className="text-xs text-[#F59E0B] mt-2 flex items-center gap-1">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 3v8M4 6l3-3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            {stats.total > 0 ? Math.round((stats.mergeNdcs / stats.total) * 100) : 0}% of total
          </p>
        </div>

        {/* Move NDCs Card */}
        <div className="rounded-xl border border-border bg-card p-5 border-l-4 border-l-[#0066CC]">
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-muted-foreground">Move NDCs</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50">
              <ArrowRightLeft className="h-4.5 w-4.5 text-[#0066CC]" />
            </span>
          </div>
          <p className="text-3xl font-bold text-foreground mt-2 tracking-tight">{stats.moveNdcs}</p>
          <p className="text-xs text-[#0066CC] mt-2 flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {'Low risk'}
          </p>
        </div>

        {/* Total Affected NDCs Card */}
        <div className="rounded-xl border border-border bg-card p-5 border-l-4 border-l-[#EF4444]">
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-muted-foreground">Affected NDCs</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50">
              <AlertTriangle className="h-4.5 w-4.5 text-[#EF4444]" />
            </span>
          </div>
          <p className="text-3xl font-bold text-foreground mt-2 tracking-tight">{stats.total.toLocaleString()}</p>
          <p className="text-xs text-[#EF4444] mt-2 flex items-center gap-1">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 11V3M4 8l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            {highRiskCount} high risk
          </p>
        </div>
      </div>

      {/* GPI Mapping Table - Single unified table */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">GPI Mapping Table</h2>
            <span className="text-xs text-muted-foreground">
              {ndcMappingData.length} records &middot; {stats.uniqueOldGpis} Old GPIs &middot; {stats.uniqueNewGpis} New GPIs
            </span>
          </div>
          <div className="overflow-x-auto border border-border rounded-lg">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b-2 border-border bg-secondary/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">Old GPI</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">New GPI(s)</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">Impacted NDC</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">Change Type</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">Notes</th>
                </tr>
              </thead>
              <tbody>
                {ndcMappingData.map((row, idx) => {
                  const cfg = changeTypeConfig[row.changeType]
                  return (
                    <tr
                      key={`${row.ndc}-${idx}`}
                      className="border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-4 py-2.5 font-mono text-foreground">{row.oldGpi}</td>
                      <td className={`px-4 py-2.5 font-mono font-medium ${cfg.color}`}>{row.newGpi}</td>
                      <td className="px-4 py-2.5 font-mono text-foreground">{row.ndc}</td>
                      <td className="px-4 py-2.5">
                        <Badge className={`${cfg.badgeBg} ${cfg.color} font-semibold text-xs`}>
                          {row.changeType}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground text-xs max-w-[220px]">{row.notes}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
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
