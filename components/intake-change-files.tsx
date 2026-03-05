"use client"

import { useState, useRef } from "react"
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
} from "lucide-react"
import { toast } from "sonner"

type UploadedFile = {
  name: string
  size: string
}

const gpiMappingData = [
  {
    oldGpi: "65200820001020",
    newGpis: ["65200820001030", "65200820001040"],
    changeType: "Split",
    impactedNdcCount: 47,
    confidence: "High",
    notes: "Split based on dosage form differentiation",
  },
  {
    oldGpi: "27100015001510",
    newGpis: ["27100015001520"],
    changeType: "Move",
    impactedNdcCount: 134,
    confidence: "High",
    notes: "Therapeutic reclassification",
  },
  {
    oldGpi: "49280030201020",
    newGpis: ["49280030201010"],
    changeType: "Merge",
    impactedNdcCount: 23,
    confidence: "Medium",
    notes: "Consolidation of similar products",
  },
  {
    oldGpi: "58200010001010",
    newGpis: ["58200010002010"],
    changeType: "Move",
    impactedNdcCount: 89,
    confidence: "High",
    notes: "Updated classification standard",
  },
  {
    oldGpi: "72400050505050",
    newGpis: ["72400050505060", "72400050505070"],
    changeType: "Split",
    impactedNdcCount: 56,
    confidence: "High",
    notes: "Strength-based differentiation",
  },
]

const changeTypeColors: Record<string, string> = {
  Split: "text-[#00A758]",
  Move: "text-[#0066CC]",
  Merge: "text-[#F59E0B]",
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
        <>
          <Card>
            <CardContent className="p-8">
              <h2 className="text-lg font-semibold text-foreground mb-6">
                GPI Mapping Table
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-[13px]">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="px-4 py-3 text-left font-semibold text-muted-foreground uppercase tracking-wide text-xs">
                        Old GPI
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-muted-foreground uppercase tracking-wide text-xs">
                        New GPI(s)
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-muted-foreground uppercase tracking-wide text-xs">
                        Change Type
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-muted-foreground uppercase tracking-wide text-xs">
                        Impacted NDC Count
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-muted-foreground uppercase tracking-wide text-xs">
                        Confidence
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-muted-foreground uppercase tracking-wide text-xs">
                        Notes
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {gpiMappingData.map((row, idx) => (
                      <tr
                        key={idx}
                        className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                      >
                        <td className="px-4 py-3 font-mono text-foreground">
                          {row.oldGpi}
                        </td>
                        <td className="px-4 py-3 font-mono text-foreground">
                          {row.newGpis.map((gpi, i) => (
                            <div key={i}>{gpi}</div>
                          ))}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`font-semibold ${changeTypeColors[row.changeType] || "text-foreground"}`}
                          >
                            {row.changeType}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center text-foreground">
                          {row.impactedNdcCount}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            className={
                              row.confidence === "High"
                                ? "bg-[#E6F7EF] text-[#00A758] hover:bg-[#E6F7EF]"
                                : row.confidence === "Medium"
                                  ? "bg-amber-50 text-amber-600 hover:bg-amber-50"
                                  : "bg-red-50 text-red-600 hover:bg-red-50"
                            }
                          >
                            {row.confidence}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground max-w-[240px]">
                          {row.notes}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Review Notes */}
          <Card>
            <CardContent className="p-8">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                Review Notes
              </h2>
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
            <Button
              variant="outline"
              onClick={() => setCurrentStep(2)}
              className="px-6"
            >
              Back
            </Button>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => toast.success("Draft saved successfully")}
                className="px-6 border-[#0066CC] text-[#0066CC] hover:bg-blue-50"
              >
                Save Draft
              </Button>
              <Button
                onClick={() => {
                  toast.success(
                    "GPI reclassification confirmed and submitted for processing!"
                  )
                  setCurrentStep(1)
                  setMediSpanFile(null)
                  setNdcFile(null)
                  setTechBulletinFile(null)
                  setPriorCycleFile(null)
                  setReviewNotes("")
                }}
                className="bg-[#00A758] text-white hover:bg-[#008C48] px-6"
              >
                Confirm & Process
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
