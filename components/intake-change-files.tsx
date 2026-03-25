"use client"

// Intake and Change Files Component - GPI Mapping Management v2
import { useState, useRef, useMemo, useCallback, Fragment } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import {
  Upload,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  AlertTriangle,
  X,
  ChevronRight,
  Filter,
  Download,
  Hash,
  Layers,
  ChevronDown,
  ChevronUp,
  GitBranch,
  GitMerge,
  ArrowRightLeft,
  ArrowRight,
  Pill,
  FileOutput,
} from "lucide-react"
import { toast } from "sonner"

type UploadedFile = {
  name: string
  size: string
}

type NdcMapping = {
  ndc: string
  ndcName: string
  oldGpi: string
  oldGpiName: string
  newGpi: string
  newGpiName: string
  changeType: "Split" | "Merge" | "Move"
  notes: string
}

  const ndcMappingData: NdcMapping[] = [
  // Merge scenario: multiple old GPIs -> single new GPI
  { ndc: "00517117101", ndcName: "Potassium Chloride ER 10mEq Tab", oldGpi: "38900040002030", oldGpiName: "Potassium Chloride Extended Release", newGpi: "38000032002040", newGpiName: "Potassium Salts Oral", changeType: "Merge", notes: "Therapeutic class consolidation" },
  { ndc: "00517117110", ndcName: "Potassium Chloride ER 20mEq Tab", oldGpi: "38900040002030", oldGpiName: "Potassium Chloride Extended Release", newGpi: "38000032002040", newGpiName: "Potassium Salts Oral", changeType: "Merge", notes: "Therapeutic class consolidation" },
  { ndc: "00517303001", ndcName: "Potassium Chloride Powder 20mEq", oldGpi: "38900040002060", oldGpiName: "Potassium Chloride Powder/Oral Soln", newGpi: "38000032002040", newGpiName: "Potassium Salts Oral", changeType: "Merge", notes: "Dosage form consolidation" },
  { ndc: "00517303015", ndcName: "Potassium Chloride Powder 25mEq", oldGpi: "38900040002060", oldGpiName: "Potassium Chloride Powder/Oral Soln", newGpi: "38000032002040", newGpiName: "Potassium Salts Oral", changeType: "Merge", notes: "Dosage form consolidation" },
  { ndc: "00517408025", ndcName: "Potassium Chloride Oral Soln 10%", oldGpi: "38900040002070", oldGpiName: "Potassium Chloride Liquid", newGpi: "38000032002040", newGpiName: "Potassium Salts Oral", changeType: "Merge", notes: "Manufacturer consolidation" },
  // Split scenario: single old GPI -> multiple new GPIs
  { ndc: "00065903573", ndcName: "Timolol Maleate 0.25% Ophth Sol", oldGpi: "81200000000900", oldGpiName: "Beta-Blockers Ophthalmic", newGpi: "81200000000910", newGpiName: "Timolol Ophthalmic Solutions", changeType: "Split", notes: "Therapeutic reclassification" },
  { ndc: "00065904072", ndcName: "Timolol Maleate 0.5% Ophth Sol", oldGpi: "81200000000900", oldGpiName: "Beta-Blockers Ophthalmic", newGpi: "81200000000910", newGpiName: "Timolol Ophthalmic Solutions", changeType: "Split", notes: "Therapeutic reclassification" },
  { ndc: "00065904390", ndcName: "Timolol GFS 0.25% Ophth Gel", oldGpi: "81200000000900", oldGpiName: "Beta-Blockers Ophthalmic", newGpi: "81200000000910", newGpiName: "Timolol Ophthalmic Solutions", changeType: "Split", notes: "Therapeutic reclassification" },
  { ndc: "00065904590", ndcName: "Timolol GFS 0.5% Ophth Gel", oldGpi: "81200000000900", oldGpiName: "Beta-Blockers Ophthalmic", newGpi: "81200000000910", newGpiName: "Timolol Ophthalmic Solutions", changeType: "Split", notes: "Therapeutic reclassification" },
  { ndc: "00065914172", ndcName: "Betaxolol 0.25% Ophth Susp", oldGpi: "81200000000900", oldGpiName: "Beta-Blockers Ophthalmic", newGpi: "81200000000920", newGpiName: "Betaxolol Ophthalmic", changeType: "Split", notes: "Strength-based reclassification" },
  { ndc: "00065914272", ndcName: "Betaxolol 0.5% Ophth Sol", oldGpi: "81200000000900", oldGpiName: "Beta-Blockers Ophthalmic", newGpi: "81200000000920", newGpiName: "Betaxolol Ophthalmic", changeType: "Split", notes: "Strength-based reclassification" },
  { ndc: "00065915072", ndcName: "Levobunolol 0.25% Ophth Sol", oldGpi: "81200000000900", oldGpiName: "Beta-Blockers Ophthalmic", newGpi: "81200000000920", newGpiName: "Betaxolol Ophthalmic", changeType: "Split", notes: "Strength-based reclassification" },
  { ndc: "00065915073", ndcName: "Levobunolol 0.5% Ophth Sol", oldGpi: "81200000000900", oldGpiName: "Beta-Blockers Ophthalmic", newGpi: "81200000000930", newGpiName: "Levobunolol Ophthalmic", changeType: "Split", notes: "Route of administration change" },
  { ndc: "00065915272", ndcName: "Carteolol 1% Ophth Sol", oldGpi: "81200000000900", oldGpiName: "Beta-Blockers Ophthalmic", newGpi: "81200000000930", newGpiName: "Levobunolol Ophthalmic", changeType: "Split", notes: "Route of administration change" },
  { ndc: "00065915273", ndcName: "Metipranolol 0.3% Ophth Sol", oldGpi: "81200000000900", oldGpiName: "Beta-Blockers Ophthalmic", newGpi: "81200000000930", newGpiName: "Levobunolol Ophthalmic", changeType: "Split", notes: "Route of administration change" },
  // Move scenario: partial move (some NDCs stay on old GPI)
  { ndc: "00093310556", ndcName: "Carvedilol 3.125mg Tab", oldGpi: "27100015001510", oldGpiName: "Beta-Blockers Alpha Activity", newGpi: "27100015001520", newGpiName: "Carvedilol Oral", changeType: "Move", notes: "Subclass update per Medi-Span" },
  { ndc: "00093310605", ndcName: "Carvedilol 6.25mg Tab", oldGpi: "27100015001510", oldGpiName: "Beta-Blockers Alpha Activity", newGpi: "27100015001520", newGpiName: "Carvedilol Oral", changeType: "Move", notes: "Subclass update per Medi-Span" },
  // Complete Move scenario: ALL NDCs moving from old GPI to new GPI (old GPI becomes empty)
  { ndc: "00093311001", ndcName: "Labetalol 100mg Tab", oldGpi: "49280030201020", oldGpiName: "Labetalol Hydrochloride", newGpi: "49280030201010", newGpiName: "Alpha-Beta Blockers Oral", changeType: "Move", notes: "Complete GPI reclassification - all NDCs moving" },
  { ndc: "00093311010", ndcName: "Labetalol 200mg Tab", oldGpi: "49280030201020", oldGpiName: "Labetalol Hydrochloride", newGpi: "49280030201010", newGpiName: "Alpha-Beta Blockers Oral", changeType: "Move", notes: "Complete GPI reclassification - all NDCs moving" },
  { ndc: "00093311020", ndcName: "Labetalol 300mg Tab", oldGpi: "49280030201020", oldGpiName: "Labetalol Hydrochloride", newGpi: "49280030201010", newGpiName: "Alpha-Beta Blockers Oral", changeType: "Move", notes: "Complete GPI reclassification - all NDCs moving" },
  // Another Complete Move: Drug reformulation causing complete GPI change
  { ndc: "68462023530", ndcName: "Metoprolol Succinate ER 25mg", oldGpi: "66100020001005", oldGpiName: "Metoprolol Succinate ER", newGpi: "66100020002010", newGpiName: "Beta-1 Selective Blockers ER", changeType: "Move", notes: "Complete move - Drug reformulation" },
  { ndc: "68462023590", ndcName: "Metoprolol Succinate ER 50mg", oldGpi: "66100020001005", oldGpiName: "Metoprolol Succinate ER", newGpi: "66100020002010", newGpiName: "Beta-1 Selective Blockers ER", changeType: "Move", notes: "Complete move - Drug reformulation" },
  { ndc: "68462023630", ndcName: "Metoprolol Succinate ER 100mg", oldGpi: "66100020001005", oldGpiName: "Metoprolol Succinate ER", newGpi: "66100020002010", newGpiName: "Beta-1 Selective Blockers ER", changeType: "Move", notes: "Complete move - Drug reformulation" },
  { ndc: "68462023690", ndcName: "Metoprolol Succinate ER 200mg", oldGpi: "66100020001005", oldGpiName: "Metoprolol Succinate ER", newGpi: "66100020002010", newGpiName: "Beta-1 Selective Blockers ER", changeType: "Move", notes: "Complete move - Drug reformulation" },
]

// Existing NDCs in system (mock data representing current state before changes)
const EXISTING_NDCS_BY_GPI: Record<string, { ndc: string; ndcName: string }[]> = {
  // Old GPIs - NDCs currently assigned
  "38900040002030": [
    { ndc: "00517117101", ndcName: "Lisinopril 10mg Tab" },
    { ndc: "00517117110", ndcName: "Lisinopril 20mg Tab" },
    { ndc: "00517117125", ndcName: "Lisinopril 25mg Tab" },
    { ndc: "00517117150", ndcName: "Lisinopril 30mg Tab" },
    { ndc: "00517117175", ndcName: "Lisinopril 40mg Tab" }
  ],
  "38900040002060": [
    { ndc: "00517303001", ndcName: "Metformin 500mg Tab" },
    { ndc: "00517303015", ndcName: "Metformin 750mg Tab" },
    { ndc: "00517303030", ndcName: "Metformin 850mg Tab" },
    { ndc: "00517303060", ndcName: "Metformin 1000mg Tab" }
  ],
  "38900040002070": [
    { ndc: "00517408025", ndcName: "Atorvastatin 10mg Tab" },
    { ndc: "00517408050", ndcName: "Atorvastatin 20mg Tab" },
    { ndc: "00517408100", ndcName: "Atorvastatin 40mg Tab" }
  ],
  "81200000000900": [
    { ndc: "00065903573", ndcName: "Restasis 0.05% Eye Drop" },
    { ndc: "00065904072", ndcName: "Restasis 0.1% Eye Drop" },
    { ndc: "00065904390", ndcName: "Restasis Multi 0.05%" },
    { ndc: "00065904590", ndcName: "Restasis Multi 0.1%" },
    { ndc: "00065914172", ndcName: "Xiidra 5% Eye Drop" },
    { ndc: "00065914272", ndcName: "Xiidra 5% Multi" },
    { ndc: "00065915072", ndcName: "Cequa 0.09% Eye Drop" },
    { ndc: "00065915073", ndcName: "Cequa 0.09% Multi" },
    { ndc: "00065915272", ndcName: "Tyrvaya 0.03mg Spray" },
    { ndc: "00065915273", ndcName: "Tyrvaya 0.06mg Spray" },
    { ndc: "00065916001", ndcName: "Eysuvis 0.25% Drop" },
    { ndc: "00065916002", ndcName: "Eysuvis 0.25% Multi" }
  ],
  "27100015001510": [
    { ndc: "00093310556", ndcName: "Omeprazole 10mg Cap" },
    { ndc: "00093310605", ndcName: "Omeprazole 20mg Cap" },
    { ndc: "00093310710", ndcName: "Omeprazole 40mg Cap" },
    { ndc: "00093310801", ndcName: "Omeprazole DR 20mg" },
    { ndc: "00093310901", ndcName: "Omeprazole DR 40mg" }
  ],
  "49280030201020": [ // Complete move - ALL will move
    { ndc: "00093311001", ndcName: "Amlodipine 2.5mg Tab" },
    { ndc: "00093311010", ndcName: "Amlodipine 5mg Tab" },
    { ndc: "00093311020", ndcName: "Amlodipine 10mg Tab" }
  ],
  "66100020001005": [ // Complete move - ALL will move (drug reformulation)
    { ndc: "68462023530", ndcName: "Gabapentin 100mg Cap" },
    { ndc: "68462023590", ndcName: "Gabapentin 300mg Cap" },
    { ndc: "68462023630", ndcName: "Gabapentin 400mg Cap" },
    { ndc: "68462023690", ndcName: "Gabapentin 600mg Tab" }
  ],
  // New GPIs - NDCs already existing before merge/split/move
  "38000032002040": [ // Already has some NDCs
    { ndc: "00378201001", ndcName: "ACE Inhibitor Combo 5mg" },
    { ndc: "00378201010", ndcName: "ACE Inhibitor Combo 10mg" },
    { ndc: "00378201020", ndcName: "ACE Inhibitor Combo 20mg" }
  ],
  "81200000000910": [ // Pre-existing NDCs
    { ndc: "00591012001", ndcName: "Cyclosporine Opth 0.05%" },
    { ndc: "00591012010", ndcName: "Cyclosporine Opth 0.1%" }
  ],
  "81200000000920": [ // Pre-existing NDCs
    { ndc: "00591013001", ndcName: "Lifitegrast Opth 5%" }
  ],
  "81200000000930": [], // Empty - new GPI
  "27100015001520": [ // Pre-existing NDCs
    { ndc: "00093320101", ndcName: "Esomeprazole 20mg Cap" },
    { ndc: "00093320201", ndcName: "Esomeprazole 40mg Cap" },
    { ndc: "00093320301", ndcName: "Esomeprazole DR 20mg" }
  ],
  "49280030201010": [ // Pre-existing NDCs - will receive complete move
    { ndc: "00093321001", ndcName: "Amlodipine-Benaz 5mg" }
  ],
  "66100020002010": [ // Pre-existing NDCs - will receive drug reformulation move
    { ndc: "68462024001", ndcName: "Gabapentin ER 300mg" },
    { ndc: "68462024010", ndcName: "Gabapentin ER 600mg" }
  ]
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

  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null)
  const [expandedMappingRows, setExpandedMappingRows] = useState<string[]>([])

  const toggleMappingRowExpand = (rowKey: string) => {
    setExpandedMappingRows((prev) =>
      prev.includes(rowKey) ? prev.filter((k) => k !== rowKey) : [...prev, rowKey]
    )
  }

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
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-[#0C55B8]">
          Intake & Change Files
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Upload and process Medi-Span GPI reclassification files
        </p>
      </div>

      {/* Stepper */}
      <Card>
        <CardContent className="py-5 px-10">
          <div className="flex items-center justify-between">
            {steps.map((step, idx) => (
              <div key={step.number} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold ${
                      currentStep > step.number
                        ? "bg-[#007000] text-white"
                        : currentStep === step.number
                          ? "bg-[#0C55B8] text-white"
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
                          ? "bg-[#007000]"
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
          <CardContent className="p-5 space-y-5">
            <h2 className="text-lg font-semibold text-foreground">
              Upload Required Files
            </h2>

            {/* Medi-Span Change File */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-[#0C55B8]">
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
                    <CheckCircle2 className="h-5 w-5 text-[#007000]" />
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
                      ? "border-[#0C55B8] bg-blue-50/60 scale-[1.01]"
                      : "border-input bg-muted/30 hover:border-[#0C55B8] hover:bg-muted/50"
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
              <label className="text-sm font-semibold text-[#0C55B8]">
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
                    <CheckCircle2 className="h-5 w-5 text-[#007000]" />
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
                      ? "border-[#0C55B8] bg-blue-50/60 scale-[1.01]"
                      : "border-input bg-muted/30 hover:border-[#0C55B8] hover:bg-muted/50"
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
                    <CheckCircle2 className="h-5 w-5 text-[#007000]" />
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
                      ? "border-[#0C55B8] bg-blue-50/60 scale-[1.01]"
                      : "border-input bg-muted/30 hover:border-[#0C55B8] hover:bg-muted/50"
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
                    <CheckCircle2 className="h-5 w-5 text-[#007000]" />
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
                      ? "border-[#0C55B8] bg-blue-50/60 scale-[1.01]"
                      : "border-input bg-muted/30 hover:border-[#0C55B8] hover:bg-muted/50"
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
                className="bg-[#0C55B8] text-white hover:bg-[#0A4A9E] px-6"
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
          {/* GPI Classifications Notes */}
          <Card>
            <CardContent className="p-4">
              <h2 className="text-lg font-semibold text-foreground mb-3">
                GPI Classifications Notes
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-start gap-3 p-3 rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/5">
                  <span className="h-3 w-3 rounded-full bg-[#F59E0B] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-[#F59E0B]">Partial GPIs</p>
                    <p className="text-xs text-muted-foreground mt-0.5">GPIs with fewer than 14 digits require special handling during processing</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/5">
                  <span className="h-3 w-3 rounded-full bg-[#EF4444] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-[#EF4444]">International GPIs</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Non-US GPIs may have different classification rules and formats</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg border border-[#0C55B8]/30 bg-[#0C55B8]/5">
                  <span className="h-3 w-3 rounded-full bg-[#0C55B8] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-[#0C55B8]">Name Changes</p>
                    <p className="text-xs text-muted-foreground mt-0.5">GPIs with updated therapeutic classifications from Medi-Span</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 space-y-2">
              <h2 className="text-lg font-semibold text-foreground mb-4">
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
                <div className="flex items-center justify-between rounded-lg bg-[#E8F5E9] px-4 py-5 -mx-4">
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
                <div className="flex items-center justify-between rounded-lg bg-[#E8F5E9] px-4 py-5 -mx-4">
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
                <p className="text-sm text-[#0C55B8] font-medium">
                  Original Rows: {originalRows.toLocaleString()}
                </p>
                <p className="text-sm text-foreground font-medium italic">
                  After Cleaning: {afterCleaning.toLocaleString()}
                </p>
              </div>
              <Progress value={(afterCleaning / originalRows) * 100} className="h-3 bg-[#E8F5E9]" />
              <p className="text-xs text-[#007000] mt-2">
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
              className="bg-[#0C55B8] text-white hover:bg-[#0A4A9E] px-6"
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
          expandedMappingRows={expandedMappingRows}
          toggleMappingRowExpand={toggleMappingRowExpand}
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
  expandedMappingRows,
  toggleMappingRowExpand,
}: {
  reviewNotes: string
  setReviewNotes: (v: string) => void
  onBack: () => void
  onReset: () => void
  expandedMappingRows: string[]
  toggleMappingRowExpand: (rowKey: string) => void
}) {
  const stats = useMemo(() => computeSummary(ndcMappingData), [])

  // Filters
  const [filterChangeType, setFilterChangeType] = useState<string>("All")
  const [filterOldGpi, setFilterOldGpi] = useState<string>("All")
  const [filterNewGpi, setFilterNewGpi] = useState<string>("All")
  const [openFilter, setOpenFilter] = useState<string | null>(null)
  
  // Replication Control - track which GPIs to replicate (true) or exclude (false)
  const [replicationSettings, setReplicationSettings] = useState<Record<string, boolean>>(() => {
    // Initialize all GPIs to replicate by default
    const initial: Record<string, boolean> = {}
    ndcMappingData.forEach(row => {
      initial[`${row.oldGpi}-${row.newGpi}`] = true
    })
    return initial
  })
  
  const toggleReplication = (oldGpi: string, newGpi: string) => {
    const key = `${oldGpi}-${newGpi}`
    setReplicationSettings(prev => ({ ...prev, [key]: !prev[key] }))
  }
  
  const setAllReplication = (replicate: boolean) => {
    const updated: Record<string, boolean> = {}
    ndcMappingData.forEach(row => {
      updated[`${row.oldGpi}-${row.newGpi}`] = replicate
    })
    setReplicationSettings(updated)
  }
  
  // Compute replication stats
  const replicationStats = useMemo(() => {
    const total = Object.keys(replicationSettings).length
    const replicating = Object.values(replicationSettings).filter(v => v).length
    const excluded = total - replicating
    return { total, replicating, excluded }
  }, [replicationSettings])
  
  // Compute filtered stats based on replication settings
  // Each row in ndcMappingData is one NDC, so we count rows not sum ndcCount
  const filteredStats = useMemo(() => {
    const replicatedData = ndcMappingData.filter(row => replicationSettings[`${row.oldGpi}-${row.newGpi}`])
    const excludedData = ndcMappingData.filter(row => !replicationSettings[`${row.oldGpi}-${row.newGpi}`])
    
    return {
      total: replicatedData.length,
      splitNdcs: replicatedData.filter(r => r.changeType === "Split").length,
      mergeNdcs: replicatedData.filter(r => r.changeType === "Merge").length,
      moveNdcs: replicatedData.filter(r => r.changeType === "Move").length,
      uniqueOldGpis: new Set(replicatedData.map(r => r.oldGpi)).size,
      uniqueNewGpis: new Set(replicatedData.map(r => r.newGpi)).size,
      excludedTotal: excludedData.length,
      excludedOldGpis: new Set(excludedData.map(r => r.oldGpi)).size,
      excludedNewGpis: new Set(excludedData.map(r => r.newGpi)).size,
    }
  }, [replicationSettings])

  const allOldGpis = useMemo(() => Array.from(new Set(ndcMappingData.map((r) => r.oldGpi))).sort(), [])
  const allNewGpis = useMemo(() => Array.from(new Set(ndcMappingData.map((r) => r.newGpi))).sort(), [])
  const allChangeTypes = ["Split", "Merge", "Move"]

  const filteredData = useMemo(() => {
    return ndcMappingData.filter((row) => {
      if (filterChangeType !== "All" && row.changeType !== filterChangeType) return false
      if (filterOldGpi !== "All" && row.oldGpi !== filterOldGpi) return false
      if (filterNewGpi !== "All" && row.newGpi !== filterNewGpi) return false
      return true
    })
  }, [filterChangeType, filterOldGpi, filterNewGpi])

  // Group filtered data: Merge/Move by newGpi when multiple old GPIs -> one new GPI, Split by oldGpi
  const groupedData = useMemo(() => {
    // Separate by change type
    const mergeRows = filteredData.filter((r) => r.changeType === "Merge")
    const moveRows = filteredData.filter((r) => r.changeType === "Move")
    const splitRows = filteredData.filter((r) => r.changeType === "Split")

    // Group Merge by newGpi (multiple old GPIs merging to single new GPI)
    const mergeMap = new Map<string, NdcMapping[]>()
    for (const row of mergeRows) {
      if (!mergeMap.has(row.newGpi)) mergeMap.set(row.newGpi, [])
      mergeMap.get(row.newGpi)!.push(row)
    }
    const mergeGroups: Array<{ type: "merge"; newGpi: string; rows: NdcMapping[] }> = 
      Array.from(mergeMap.entries()).map(([newGpi, rows]) => ({ type: "merge", newGpi, rows }))

    // Group Move by newGpi (to consolidate multiple old GPIs moving to same new GPI)
    const moveMap = new Map<string, NdcMapping[]>()
    for (const row of moveRows) {
      if (!moveMap.has(row.newGpi)) moveMap.set(row.newGpi, [])
      moveMap.get(row.newGpi)!.push(row)
    }
    const moveGroups: Array<{ type: "move"; newGpi: string; rows: NdcMapping[] }> = 
      Array.from(moveMap.entries()).map(([newGpi, rows]) => ({ type: "move", newGpi, rows }))

    // Group Split by oldGpi (one old GPI splitting to multiple new GPIs)
    const splitMap = new Map<string, NdcMapping[]>()
    for (const row of splitRows) {
      if (!splitMap.has(row.oldGpi)) splitMap.set(row.oldGpi, [])
      splitMap.get(row.oldGpi)!.push(row)
    }
    const splitGroups: Array<{ type: "split"; oldGpi: string; rows: NdcMapping[] }> = 
      Array.from(splitMap.entries()).map(([oldGpi, rows]) => ({ type: "split", oldGpi, rows }))

    return { mergeGroups, moveGroups, splitGroups }
  }, [filteredData])

  const activeFilterCount = [filterChangeType, filterOldGpi, filterNewGpi].filter((f) => f !== "All").length

  const clearAllFilters = () => {
    setFilterChangeType("All")
    setFilterOldGpi("All")
    setFilterNewGpi("All")
  }

  const changeTypeConfig: Record<string, { color: string; bg: string; badgeBg: string }> = {
    Split: { color: "text-[#007000]", bg: "bg-[#007000]", badgeBg: "bg-[#E8F5E9]" },
    Merge: { color: "text-[#F59E0B]", bg: "bg-[#F59E0B]", badgeBg: "bg-amber-50" },
    Move: { color: "text-[#0C55B8]", bg: "bg-[#0C55B8]", badgeBg: "bg-blue-50" },
  }

  return (
    <>
      {/* Impact Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Total Affected NDCs */}
        <div className="rounded-lg border border-border bg-card p-3 border-l-4 border-l-[#0C55B8]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">Affected NDCs</p>
            <AlertTriangle className="h-4 w-4 text-[#0C55B8]" />
          </div>
          <p className="text-2xl font-bold text-foreground mt-1">{filteredStats.total.toLocaleString()}</p>
          {filteredStats.excludedTotal > 0 && (
            <p className="text-[10px] text-red-500 mt-1">-{filteredStats.excludedTotal} excluded</p>
          )}
        </div>

        {/* Split NDCs */}
        <div className="rounded-lg border border-border bg-card p-3 border-l-4 border-l-[#007000]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">Split NDCs</p>
            <GitBranch className="h-4 w-4 text-[#007000]" />
          </div>
          <p className="text-2xl font-bold text-foreground mt-1">{filteredStats.splitNdcs}</p>
          <p className="text-[10px] text-[#007000] mt-1">
            {filteredStats.total > 0 ? Math.round((filteredStats.splitNdcs / filteredStats.total) * 100) : 0}% of total
          </p>
        </div>

        {/* Merge NDCs */}
        <div className="rounded-lg border border-border bg-card p-3 border-l-4 border-l-[#F59E0B]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">Merge NDCs</p>
            <GitMerge className="h-4 w-4 text-[#F59E0B]" />
          </div>
          <p className="text-2xl font-bold text-foreground mt-1">{filteredStats.mergeNdcs}</p>
          <p className="text-[10px] text-[#F59E0B] mt-1">
            {filteredStats.total > 0 ? Math.round((filteredStats.mergeNdcs / filteredStats.total) * 100) : 0}% of total
          </p>
        </div>

        {/* Move NDCs */}
        <div className="rounded-lg border border-border bg-card p-3 border-l-4 border-l-[#0C55B8]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">Move NDCs</p>
            <ArrowRightLeft className="h-4 w-4 text-[#0C55B8]" />
          </div>
          <p className="text-2xl font-bold text-foreground mt-1">{filteredStats.moveNdcs}</p>
          <p className="text-[10px] text-[#0C55B8] mt-1">
            {filteredStats.total > 0 ? Math.round((filteredStats.moveNdcs / filteredStats.total) * 100) : 0}% of total
          </p>
        </div>

        {/* Unique Old GPIs */}
        <div className="rounded-lg border border-border bg-card p-3 border-l-4 border-l-[#8B5CF6]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">Old GPIs</p>
            <Layers className="h-4 w-4 text-[#8B5CF6]" />
          </div>
          <p className="text-2xl font-bold text-foreground mt-1">{filteredStats.uniqueOldGpis}</p>
          {filteredStats.excludedOldGpis > 0 && (
            <p className="text-[10px] text-red-500 mt-1">-{filteredStats.excludedOldGpis} excluded</p>
          )}
        </div>

        {/* Unique New GPIs */}
        <div className="rounded-lg border border-border bg-card p-3 border-l-4 border-l-[#06B6D4]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">New GPIs</p>
            <Layers className="h-4 w-4 text-[#06B6D4]" />
          </div>
          <p className="text-2xl font-bold text-foreground mt-1">{filteredStats.uniqueNewGpis}</p>
          {filteredStats.excludedNewGpis > 0 && (
            <p className="text-[10px] text-red-500 mt-1">-{filteredStats.excludedNewGpis} excluded</p>
          )}
        </div>
      </div>
        
      {/* Combined Replication Control & Export Panel */}
      <Card className="border-[#0C55B8]/20">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row lg:items-start gap-4">
            {/* Left: Replication Control */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Filter className="h-4 w-4 text-[#0C55B8]" />
                  Replication Control
                </h3>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => setAllReplication(true)} className="text-[10px] h-6 px-2 gap-1">
                    <CheckCircle2 className="h-3 w-3 text-[#007000]" /> All
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setAllReplication(false)} className="text-[10px] h-6 px-2 gap-1">
                    <X className="h-3 w-3 text-red-500" /> None
                  </Button>
                </div>
              </div>
              
              {/* Compact Stats Row */}
              <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-secondary/50 text-xs">
                  <span className="text-muted-foreground">Total:</span>
                  <span className="font-bold">{replicationStats.total}</span>
                </div>
                <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#E8F5E9] text-xs">
                  <span className="text-[#007000]">Replicate:</span>
                  <span className="font-bold text-[#007000]">{replicationStats.replicating}</span>
                </div>
                <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-red-50 text-xs">
                  <span className="text-red-600">Exclude:</span>
                  <span className="font-bold text-red-600">{replicationStats.excluded}</span>
                </div>
              </div>
              
              {/* Quick Actions - Compact */}
              <div className="flex flex-wrap gap-1.5">
                <Button variant="outline" size="sm" onClick={() => {
                  const updated = { ...replicationSettings }
                  ndcMappingData.filter(r => r.changeType === "Split").forEach(row => { updated[`${row.oldGpi}-${row.newGpi}`] = true })
                  setReplicationSettings(updated)
                  toast.success("All Splits set to replicate")
                }} className="text-[10px] h-6 px-2 gap-1 border-[#007000]/30 hover:bg-[#E8F5E9]">
                  <GitBranch className="h-3 w-3 text-[#007000]" /> +Splits
                </Button>
                <Button variant="outline" size="sm" onClick={() => {
                  const updated = { ...replicationSettings }
                  ndcMappingData.filter(r => r.changeType === "Merge").forEach(row => { updated[`${row.oldGpi}-${row.newGpi}`] = true })
                  setReplicationSettings(updated)
                  toast.success("All Merges set to replicate")
                }} className="text-[10px] h-6 px-2 gap-1 border-[#F59E0B]/30 hover:bg-amber-50">
                  <GitMerge className="h-3 w-3 text-[#F59E0B]" /> +Merges
                </Button>
                <Button variant="outline" size="sm" onClick={() => {
                  const updated = { ...replicationSettings }
                  ndcMappingData.filter(r => r.changeType === "Move").forEach(row => { updated[`${row.oldGpi}-${row.newGpi}`] = true })
                  setReplicationSettings(updated)
                  toast.success("All Moves set to replicate")
                }} className="text-[10px] h-6 px-2 gap-1 border-[#0C55B8]/30 hover:bg-blue-50">
                  <ArrowRightLeft className="h-3 w-3 text-[#0C55B8]" /> +Moves
                </Button>
                <div className="w-px h-5 bg-border mx-0.5" />
                <Button variant="outline" size="sm" onClick={() => {
                  const updated = { ...replicationSettings }
                  ndcMappingData.filter(r => r.changeType === "Split").forEach(row => { updated[`${row.oldGpi}-${row.newGpi}`] = false })
                  setReplicationSettings(updated)
                  toast.info("All Splits excluded")
                }} className="text-[10px] h-6 px-2 text-red-600 border-red-200 hover:bg-red-50">
                  -Splits
                </Button>
                <Button variant="outline" size="sm" onClick={() => {
                  const updated = { ...replicationSettings }
                  ndcMappingData.filter(r => r.changeType === "Merge").forEach(row => { updated[`${row.oldGpi}-${row.newGpi}`] = false })
                  setReplicationSettings(updated)
                  toast.info("All Merges excluded")
                }} className="text-[10px] h-6 px-2 text-red-600 border-red-200 hover:bg-red-50">
                  -Merges
                </Button>
                <Button variant="outline" size="sm" onClick={() => {
                  const updated = { ...replicationSettings }
                  ndcMappingData.filter(r => r.changeType === "Move").forEach(row => { updated[`${row.oldGpi}-${row.newGpi}`] = false })
                  setReplicationSettings(updated)
                  toast.info("All Moves excluded")
                }} className="text-[10px] h-6 px-2 text-red-600 border-red-200 hover:bg-red-50">
                  -Moves
                </Button>
              </div>
            </div>
            
            {/* Divider */}
            <div className="hidden lg:block w-px bg-border self-stretch" />
            <div className="lg:hidden h-px bg-border w-full" />
            
            {/* Right: Generate File */}
            <div className="lg:w-[320px]">
              <div className="flex items-center gap-3 mb-3">
                <FileOutput className="h-5 w-5 text-[#0C55B8]" />
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Generate Change File</h3>
                  <p className="text-[10px] text-muted-foreground">Export configured mappings</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 mb-3">
                <div className="flex-1 bg-[#0C55B8]/5 rounded-lg p-2 text-center">
                  <p className="text-lg font-bold text-[#0C55B8]">{replicationStats.replicating}</p>
                  <p className="text-[9px] text-muted-foreground">Ready to export</p>
                </div>
                {replicationStats.excluded > 0 && (
                  <div className="bg-red-50 rounded-lg p-2 text-center">
                    <p className="text-lg font-bold text-red-500">{replicationStats.excluded}</p>
                    <p className="text-[9px] text-red-500">Excluded</p>
                  </div>
                )}
              </div>
              
              <Button variant="outline" size="sm" className="text-xs h-8 gap-1.5" onClick={() => {
                const headers = ["NDC", "Old GPI", "New GPI", "Change Type", "Action"]
                const rows = ndcMappingData.filter(row => row && row.oldGpi && row.newGpi).map(row => {
                  const key = `${row.oldGpi}-${row.newGpi}`
                  const action = replicationSettings[key] ? "REPLICATE" : "EXCLUDE"
                  return [row.ndc || "", row.oldGpi || "", row.newGpi || "", row.changeType || "", action]
                })
                const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n")
                const blob = new Blob([csvContent], { type: "text/csv" })
                const url = URL.createObjectURL(blob)
                const a = document.createElement("a")
                a.href = url
                a.download = `gpi-change-file-${new Date().toISOString().split('T')[0]}.csv`
                a.click()
                URL.revokeObjectURL(url)
                toast.success(`Exported ${replicationStats.replicating} replications, ${replicationStats.excluded} exclusions`)
              }}>
                <Download className="h-3.5 w-3.5" /> Export CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* GPI Mapping Table - Grouped by Old GPI with column filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold text-foreground">GPI Mapping Table</h2>
              {activeFilterCount > 0 && (
                <Badge className="bg-[#0C55B8]/10 text-[#0C55B8] font-semibold text-xs">
                  {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""} active
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              {activeFilterCount > 0 && (
                <Button variant="ghost" size="sm" onClick={clearAllFilters} className="text-xs h-7 text-muted-foreground hover:text-foreground">
                  Clear filters
                </Button>
              )}
              <span className="text-xs text-muted-foreground">
                {filteredData.length} of {ndcMappingData.length} records
              </span>
            </div>
          </div>
          <div className="overflow-x-auto border border-border rounded-lg">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b-2 border-border bg-secondary/50">
                  {/* Old GPI header with filter */}
                  <th className="px-4 py-3 text-left">
                    <div className="relative">
                      <button
                        onClick={() => setOpenFilter(openFilter === "oldGpi" ? null : "oldGpi")}
                        className="flex items-center gap-1.5 font-semibold text-muted-foreground uppercase tracking-wide text-[11px] hover:text-foreground transition-colors"
                      >
                        Old GPI
                        <ChevronDown className={`h-3 w-3 transition-transform ${openFilter === "oldGpi" ? "rotate-180" : ""} ${filterOldGpi !== "All" ? "text-[#0C55B8]" : ""}`} />
                        {filterOldGpi !== "All" && <span className="w-1.5 h-1.5 rounded-full bg-[#0C55B8]" />}
                      </button>
                      {openFilter === "oldGpi" && (
                        <div className="absolute top-full left-0 mt-1 z-20 w-52 rounded-lg border border-border bg-card shadow-lg py-1 max-h-52 overflow-y-auto">
                          <button onClick={() => { setFilterOldGpi("All"); setOpenFilter(null) }} className={`w-full text-left px-3 py-2 text-xs hover:bg-muted/50 transition-colors ${filterOldGpi === "All" ? "font-semibold text-[#0C55B8] bg-blue-50/50" : "text-foreground"}`}>
                            All Old GPIs
                          </button>
                          {allOldGpis.map((gpi) => (
                            <button key={gpi} onClick={() => { setFilterOldGpi(gpi); setOpenFilter(null) }} className={`w-full text-left px-3 py-2 text-xs font-mono hover:bg-muted/50 transition-colors ${filterOldGpi === gpi ? "font-semibold text-[#0C55B8] bg-blue-50/50" : "text-foreground"}`}>
                              {gpi}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">Old GPI Name</th>
                  {/* New GPI(s) header with filter */}
                  <th className="px-4 py-3 text-left">
                    <div className="relative">
                      <button
                        onClick={() => setOpenFilter(openFilter === "newGpi" ? null : "newGpi")}
                        className="flex items-center gap-1.5 font-semibold text-muted-foreground uppercase tracking-wide text-[11px] hover:text-foreground transition-colors"
                      >
                        {'New GPI(s)'}
                        <ChevronDown className={`h-3 w-3 transition-transform ${openFilter === "newGpi" ? "rotate-180" : ""} ${filterNewGpi !== "All" ? "text-[#0C55B8]" : ""}`} />
                        {filterNewGpi !== "All" && <span className="w-1.5 h-1.5 rounded-full bg-[#0C55B8]" />}
                      </button>
                      {openFilter === "newGpi" && (
                        <div className="absolute top-full left-0 mt-1 z-20 w-52 rounded-lg border border-border bg-card shadow-lg py-1 max-h-52 overflow-y-auto">
                          <button onClick={() => { setFilterNewGpi("All"); setOpenFilter(null) }} className={`w-full text-left px-3 py-2 text-xs hover:bg-muted/50 transition-colors ${filterNewGpi === "All" ? "font-semibold text-[#0C55B8] bg-blue-50/50" : "text-foreground"}`}>
                            All New GPIs
                          </button>
                          {allNewGpis.map((gpi) => (
                            <button key={gpi} onClick={() => { setFilterNewGpi(gpi); setOpenFilter(null) }} className={`w-full text-left px-3 py-2 text-xs font-mono hover:bg-muted/50 transition-colors ${filterNewGpi === gpi ? "font-semibold text-[#0C55B8] bg-blue-50/50" : "text-foreground"}`}>
                              {gpi}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">New GPI Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">Impacted NDC</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">NDC Name</th>
                  {/* Change Type header with filter */}
                  <th className="px-4 py-3 text-left">
                    <div className="relative">
                      <button
                        onClick={() => setOpenFilter(openFilter === "changeType" ? null : "changeType")}
                        className="flex items-center gap-1.5 font-semibold text-muted-foreground uppercase tracking-wide text-[11px] hover:text-foreground transition-colors"
                      >
                        Change Type
                        <ChevronDown className={`h-3 w-3 transition-transform ${openFilter === "changeType" ? "rotate-180" : ""} ${filterChangeType !== "All" ? "text-[#0C55B8]" : ""}`} />
                        {filterChangeType !== "All" && <span className="w-1.5 h-1.5 rounded-full bg-[#0C55B8]" />}
                      </button>
                      {openFilter === "changeType" && (
                        <div className="absolute top-full left-0 mt-1 z-20 w-40 rounded-lg border border-border bg-card shadow-lg py-1">
                          <button onClick={() => { setFilterChangeType("All"); setOpenFilter(null) }} className={`w-full text-left px-3 py-2 text-xs hover:bg-muted/50 transition-colors ${filterChangeType === "All" ? "font-semibold text-[#0C55B8] bg-blue-50/50" : "text-foreground"}`}>
                            All Types
                          </button>
                          {allChangeTypes.map((ct) => (
                            <button key={ct} onClick={() => { setFilterChangeType(ct); setOpenFilter(null) }} className={`w-full text-left px-3 py-2 text-xs hover:bg-muted/50 transition-colors ${filterChangeType === ct ? "font-semibold text-[#0C55B8] bg-blue-50/50" : "text-foreground"}`}>
                              {ct}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </th>
                  <th className="px-4 py-3 text-center font-semibold text-muted-foreground uppercase tracking-wide text-[11px]">Replicate</th>
                </tr>
              </thead>
              <tbody>
                {/* Merge Groups - grouped by newGpi (multiple old GPIs -> single new GPI) */}
                {groupedData.mergeGroups.map((group) => {
                  const cfg = changeTypeConfig.Merge
                  const uniqueOldGpis = Array.from(new Set(group.rows.map((r) => r.oldGpi)))
                  const rowKey = `merge-${group.newGpi}`
                  const isExpanded = expandedMappingRows.includes(rowKey)
                  
                  // Get NDCs by old GPI for detailed view
                  const ndcsByOldGpi = uniqueOldGpis.map((oldGpi) => {
                    const existingNdcs = EXISTING_NDCS_BY_GPI[oldGpi] || []
                    const rowsForGpi = group.rows.filter((r) => r.oldGpi === oldGpi)
                    const movingNdcs = rowsForGpi.map((r) => ({ ndc: r.ndc, ndcName: r.ndcName }))
                    const remainingNdcs = existingNdcs.filter((item) => !rowsForGpi.some(r => r.ndc === item.ndc))
                    const oldGpiName = rowsForGpi[0]?.oldGpiName || ""
                    return { oldGpi, oldGpiName, existingNdcs, movingNdcs, remainingNdcs }
                  })
                  const newGpiName = group.rows[0]?.newGpiName || ""
                  
                  const existingNewNdcs = EXISTING_NDCS_BY_GPI[group.newGpi] || []
                  
                  return (
                    <Fragment key={rowKey}>
                      <tr className={`${!isExpanded ? "border-b-2 border-border" : "border-b border-border/30"} hover:bg-muted/30 transition-colors bg-amber-50/30`}>
                        {/* Old GPIs - multiple values stacked */}
                        <td className="px-4 py-3 align-top">
                          <div className="flex items-start gap-2">
                            <span className={`w-1 h-full min-h-[40px] rounded-full ${cfg.bg} shrink-0`} />
                            <div className="space-y-1">
                              {uniqueOldGpis.map((oldGpi, idx) => (
                                <div key={oldGpi} className="flex items-center gap-1.5">
                                  <span className="font-mono text-foreground font-semibold">{oldGpi}</span>
                                  {idx < uniqueOldGpis.length - 1 && (
                                    <span className="text-[10px] text-muted-foreground">+</span>
                                  )}
                                </div>
                              ))}
                              <p className="text-[10px] text-muted-foreground font-sans mt-1">
                                {uniqueOldGpis.length} GPIs merging
                              </p>
                              <button
                                onClick={() => toggleMappingRowExpand(rowKey)}
                                className="mt-1 text-[10px] text-[#0C55B8] hover:underline flex items-center gap-1"
                              >
                                <ChevronDown className={`h-3 w-3 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                                {isExpanded ? "Hide" : "View"} NDC details
                              </button>
                            </div>
                          </div>
                        </td>
                        {/* Old GPI Name */}
                        <td className="px-3 py-3 align-top text-xs text-muted-foreground min-w-[120px]">
                          <div className="space-y-1">
                            {ndcsByOldGpi.map(({ oldGpi, oldGpiName }) => (
                              <div key={oldGpi} className="whitespace-nowrap overflow-hidden text-ellipsis max-w-[140px]" title={oldGpiName}>{oldGpiName || "-"}</div>
                            ))}
                          </div>
                        </td>
                        {/* Single New GPI */}
                        <td className={`px-3 py-3 font-mono font-semibold ${cfg.color} align-top`}>
                          <div className="flex items-center gap-2">
                            <GitMerge className="h-4 w-4 shrink-0" />
                            {group.newGpi}
                          </div>
                          <p className="text-[10px] text-muted-foreground font-sans font-normal mt-1">
                            Consolidated target
                          </p>
                        </td>
                        {/* New GPI Name */}
                        <td className="px-3 py-3 align-top text-xs text-muted-foreground min-w-[120px]">
                          <div className="whitespace-nowrap overflow-hidden text-ellipsis max-w-[140px]" title={newGpiName}>{newGpiName || "-"}</div>
                        </td>
                        {/* Impacted NDCs - grouped by source GPI */}
                        <td className="px-4 py-3 align-top">
                          <div className="space-y-2 max-h-32 overflow-y-auto">
                            {ndcsByOldGpi.map(({ oldGpi, movingNdcs }, gpiIdx) => (
                              <div key={oldGpi} className={`${gpiIdx > 0 ? "pt-2 border-t border-dashed border-border" : ""}`}>
                                <div className="flex items-center gap-1.5 mb-1">
                                  <span className="text-[9px] font-semibold text-[#F59E0B] bg-[#F59E0B]/10 px-1.5 py-0.5 rounded">
                                    From: {oldGpi.slice(-4)}
                                  </span>
                                  <span className="text-[9px] text-muted-foreground">({movingNdcs.length})</span>
                                </div>
                                <div className="space-y-0.5 pl-1">
                                  {movingNdcs.map(({ ndc }) => (
                                    <div key={ndc} className="font-mono text-foreground text-xs">{ndc}</div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                          <p className="text-[10px] text-muted-foreground font-sans mt-1.5">
                            {group.rows.length} NDC{group.rows.length !== 1 ? "s" : ""} total
                          </p>
                        </td>
                        {/* NDC Names */}
                        <td className="px-3 py-3 align-top text-xs text-muted-foreground min-w-[140px]">
                          <div className="space-y-0.5 max-h-32 overflow-y-auto">
                            {ndcsByOldGpi.flatMap(({ movingNdcs }) => movingNdcs).map(({ ndc, ndcName }) => (
                              <div key={ndc} className="whitespace-nowrap overflow-hidden text-ellipsis max-w-[160px]" title={ndcName}>{ndcName || "-"}</div>
                            ))}
                          </div>
                        </td>
                        {/* Change Type */}
                        <td className="px-3 py-3 align-top">
                          <Badge className={`${cfg.badgeBg} ${cfg.color} font-semibold text-xs`}>
                            Merge
                          </Badge>
                        </td>
                        {/* Replicate Toggle */}
                        <td className="px-4 py-3 align-top text-center">
                          {(() => {
                            const allKeys = uniqueOldGpis.map(oldGpi => `${oldGpi}-${group.newGpi}`)
                            const allReplicate = allKeys.every(k => replicationSettings[k])
                            const someReplicate = allKeys.some(k => replicationSettings[k])
                            return (
                              <div className="flex flex-col items-center gap-1">
                                <Switch
                                  checked={allReplicate}
                                  onCheckedChange={(checked) => {
                                    const updated = { ...replicationSettings }
                                    allKeys.forEach(k => { updated[k] = checked })
                                    setReplicationSettings(updated)
                                  }}
                                  className="data-[state=checked]:bg-[#007000]"
                                />
                                <span className={`text-[9px] font-medium ${allReplicate ? "text-[#007000]" : someReplicate ? "text-amber-500" : "text-red-500"}`}>
                                  {allReplicate ? "Replicate" : someReplicate ? "Partial" : "Excluded"}
                                </span>
                              </div>
                            )
                          })()}
                        </td>
                      </tr>
                      
                      {/* Expanded NDC Details Row for Merge */}
                      {isExpanded && (
                        <tr className="border-b-2 border-border bg-amber-50/20">
                          <td colSpan={9} className="px-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                              {/* Left: NDCs by Source GPI (moving + remaining) */}
                              <div className="space-y-3">
                                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                                  Source GPIs Breakdown
                                </div>
                                {ndcsByOldGpi.map(({ oldGpi, oldGpiName, movingNdcs, remainingNdcs }) => (
                                  <div key={oldGpi} className="border border-border rounded-lg p-3 bg-background">
                                    <div className="font-mono text-sm font-semibold text-foreground mb-1">{oldGpi}</div>
                                    <div className="text-xs text-muted-foreground mb-2">{oldGpiName}</div>
                                    <div className="grid grid-cols-2 gap-3">
                                      <div>
                                        <div className="flex items-center gap-1.5 mb-1">
                                          <ArrowRight className="h-3 w-3 text-[#F59E0B]" />
                                          <span className="text-[10px] font-semibold text-[#F59E0B]">Moving</span>
                                          <Badge variant="outline" className="ml-auto text-[8px] px-1 py-0 border-[#F59E0B]/40 text-[#F59E0B]">
                                            {movingNdcs.length}
                                          </Badge>
                                        </div>
                                        <div className="space-y-0.5 max-h-24 overflow-y-auto">
                                          {movingNdcs.map(({ ndc, ndcName }) => (
                                            <div key={ndc} className="flex items-center gap-2">
                                              <span className="font-mono text-[10px] text-foreground shrink-0">{ndc}</span>
                                              <span className="text-[9px] text-muted-foreground truncate" title={ndcName}>{ndcName}</span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                      <div>
                                        <div className="flex items-center gap-1.5 mb-1">
                                          <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/40" />
                                          <span className="text-[10px] font-semibold text-muted-foreground">Remaining</span>
                                          <Badge variant="outline" className="ml-auto text-[8px] px-1 py-0">
                                            {remainingNdcs.length}
                                          </Badge>
                                        </div>
                                        <div className="space-y-0.5 max-h-24 overflow-y-auto">
                                          {remainingNdcs.length > 0 ? (
                                            remainingNdcs.map((item) => (
                                              <div key={item.ndc} className="flex items-center gap-2">
                                                <span className="font-mono text-[10px] text-muted-foreground shrink-0">{item.ndc}</span>
                                                <span className="text-[9px] text-muted-foreground/70 truncate" title={item.ndcName}>{item.ndcName}</span>
                                              </div>
                                            ))
                                          ) : (
                                            <p className="text-[9px] text-muted-foreground italic">GPI empty after merge</p>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                              
                              {/* Right: Target GPI existing NDCs */}
                              <div className="border border-[#0C55B8]/30 rounded-lg p-3 bg-[#0C55B8]/5">
                                <div className="flex items-center gap-2 mb-1">
                                  <GitMerge className="h-4 w-4 text-[#0C55B8]" />
                                  <span className="text-xs font-semibold text-[#0C55B8]">Target GPI: {group.newGpi}</span>
                                </div>
                                <div className="text-xs text-muted-foreground mb-3">{newGpiName}</div>
                                <div className="space-y-2">
                                  <div>
                                    <div className="flex items-center gap-1.5 mb-1">
                                      <span className="text-[10px] font-semibold text-[#0C55B8]">Existing NDCs (before merge)</span>
                                      <Badge variant="outline" className="ml-2 text-[8px] px-1 py-0 border-[#0C55B8]/40 text-[#0C55B8]">
                                        {existingNewNdcs.length}
                                      </Badge>
                                    </div>
                                    <div className="space-y-0.5 max-h-28 overflow-y-auto">
                                      {existingNewNdcs.length > 0 ? (
                                        existingNewNdcs.map((item) => (
                                          <div key={item.ndc} className="flex items-center gap-2">
                                            <span className="font-mono text-[10px] text-foreground/70 shrink-0">{item.ndc}</span>
                                            <span className="text-[9px] text-muted-foreground truncate" title={item.ndcName}>{item.ndcName}</span>
                                          </div>
                                        ))
                                      ) : (
                                        <p className="text-[9px] text-muted-foreground italic">New GPI (no existing NDCs)</p>
                                      )}
                                    </div>
                                  </div>
                                  <div className="border-t border-[#0C55B8]/20 pt-2 mt-2">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[10px] font-semibold text-[#0C55B8]">After merge total:</span>
                                      <Badge className="bg-[#0C55B8]/20 text-[#0C55B8] text-[10px]">
                                        {existingNewNdcs.length + group.rows.length} NDCs
                                      </Badge>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}

                {/* Move Groups - grouped by newGpi (multiple old GPIs moving to same new GPI) */}
                {groupedData.moveGroups.map((group) => {
                  const cfg = changeTypeConfig.Move
                  const uniqueOldGpis = Array.from(new Set(group.rows.map((r) => r.oldGpi)))
                  const rowKey = `move-${group.newGpi}`
                  const isExpanded = expandedMappingRows.includes(rowKey)
                  
                  // Get NDCs by old GPI for detailed view
                  const ndcsByOldGpi = uniqueOldGpis.map((oldGpi) => {
                    const existingNdcs = EXISTING_NDCS_BY_GPI[oldGpi] || []
                    const rowsForGpi = group.rows.filter((r) => r.oldGpi === oldGpi)
                    const movingNdcs = rowsForGpi.map((r) => ({ ndc: r.ndc, ndcName: r.ndcName }))
                    const remainingNdcs = existingNdcs.filter((item) => !rowsForGpi.some(r => r.ndc === item.ndc))
                    const oldGpiName = rowsForGpi[0]?.oldGpiName || ""
                    return { oldGpi, oldGpiName, existingNdcs, movingNdcs, remainingNdcs }
                  })
                  const newGpiName = group.rows[0]?.newGpiName || ""
                  
                  const existingNewNdcs = EXISTING_NDCS_BY_GPI[group.newGpi] || []
                  const totalMovingNdcs = group.rows.length
                  
                  return (
                    <Fragment key={rowKey}>
                      <tr className={`${!isExpanded ? "border-b-2 border-border" : "border-b border-border/30"} hover:bg-muted/30 transition-colors bg-blue-50/30`}>
                        {/* Old GPIs - multiple values stacked if more than one */}
                        <td className="px-4 py-3 align-top">
                          <div className="flex items-start gap-2">
                            <span className={`w-1 h-full min-h-[40px] rounded-full ${cfg.bg} shrink-0`} />
                            <div className="space-y-1">
                              {uniqueOldGpis.map((oldGpi, idx) => (
                                <div key={oldGpi} className="flex items-center gap-1.5">
                                  <span className="font-mono text-foreground font-semibold">{oldGpi}</span>
                                  {idx < uniqueOldGpis.length - 1 && (
                                    <span className="text-[10px] text-muted-foreground">+</span>
                                  )}
                                </div>
                              ))}
                              <p className="text-[10px] text-muted-foreground font-sans mt-1">
                                {uniqueOldGpis.length > 1 ? `${uniqueOldGpis.length} GPIs` : "1 GPI"} → {totalMovingNdcs} NDCs
                              </p>
                              <button
                                onClick={() => toggleMappingRowExpand(rowKey)}
                                className="mt-1 text-[10px] text-[#0C55B8] hover:underline flex items-center gap-1"
                              >
                                <ChevronDown className={`h-3 w-3 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                                {isExpanded ? "Hide" : "View"} NDC details
                              </button>
                            </div>
                          </div>
                        </td>
                        {/* Old GPI Name */}
                        <td className="px-3 py-3 align-top text-xs text-muted-foreground min-w-[120px]">
                          <div className="space-y-1">
                            {ndcsByOldGpi.map(({ oldGpi, oldGpiName }) => (
                              <div key={oldGpi} className="whitespace-nowrap overflow-hidden text-ellipsis max-w-[140px]" title={oldGpiName}>{oldGpiName || "-"}</div>
                            ))}
                          </div>
                        </td>
                        {/* Single New GPI */}
                        <td className={`px-3 py-3 font-mono font-semibold ${cfg.color} align-top`}>
                          <div className="flex items-center gap-2">
                            <ArrowRightLeft className="h-4 w-4 shrink-0" />
                            {group.newGpi}
                          </div>
                          <p className="text-[10px] text-muted-foreground font-sans font-normal mt-1">
                            Target GPI
                          </p>
                        </td>
                        {/* New GPI Name */}
                        <td className="px-3 py-3 align-top text-xs text-muted-foreground min-w-[120px]">
                          <div className="whitespace-nowrap overflow-hidden text-ellipsis max-w-[140px]" title={newGpiName}>{newGpiName || "-"}</div>
                        </td>
                        {/* Impacted NDCs - grouped by source GPI */}
                        <td className="px-3 py-3 align-top">
                          <div className="space-y-2 max-h-32 overflow-y-auto">
                            {ndcsByOldGpi.map(({ oldGpi, movingNdcs }, gpiIdx) => (
                              <div key={oldGpi} className={`${gpiIdx > 0 ? "pt-2 border-t border-dashed border-border" : ""}`}>
                                <div className="flex items-center gap-1.5 mb-1">
                                  <span className="text-[9px] font-semibold text-[#0C55B8] bg-[#0C55B8]/10 px-1.5 py-0.5 rounded">
                                    From: {oldGpi.slice(-4)}
                                  </span>
                                  <span className="text-[9px] text-muted-foreground">({movingNdcs.length})</span>
                                </div>
                                <div className="space-y-0.5 pl-1">
                                  {movingNdcs.map(({ ndc }) => (
                                    <div key={ndc} className="font-mono text-foreground text-xs">{ndc}</div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                          <p className="text-[10px] text-muted-foreground font-sans mt-1.5">
                            {group.rows.length} NDC{group.rows.length !== 1 ? "s" : ""} total
                          </p>
                        </td>
                        {/* NDC Names */}
                        <td className="px-3 py-3 align-top text-xs text-muted-foreground min-w-[140px]">
                          <div className="space-y-0.5 max-h-32 overflow-y-auto">
                            {ndcsByOldGpi.flatMap(({ movingNdcs }) => movingNdcs).map(({ ndc, ndcName }) => (
                              <div key={ndc} className="whitespace-nowrap overflow-hidden text-ellipsis max-w-[160px]" title={ndcName}>{ndcName || "-"}</div>
                            ))}
                          </div>
                        </td>
                        {/* Change Type */}
                        <td className="px-3 py-3 align-top">
                          <Badge className={`${cfg.badgeBg} ${cfg.color} font-semibold text-xs`}>
                            Move
                          </Badge>
                        </td>
                        {/* Replicate Toggle */}
                        <td className="px-4 py-3 align-top text-center">
                          {(() => {
                            const allKeys = uniqueOldGpis.map(oldGpi => `${oldGpi}-${group.newGpi}`)
                            const allReplicate = allKeys.every(k => replicationSettings[k])
                            const someReplicate = allKeys.some(k => replicationSettings[k])
                            return (
                              <div className="flex flex-col items-center gap-1">
                                <Switch
                                  checked={allReplicate}
                                  onCheckedChange={(checked) => {
                                    const updated = { ...replicationSettings }
                                    allKeys.forEach(k => { updated[k] = checked })
                                    setReplicationSettings(updated)
                                  }}
                                  className="data-[state=checked]:bg-[#007000]"
                                />
                                <span className={`text-[9px] font-medium ${allReplicate ? "text-[#007000]" : someReplicate ? "text-amber-500" : "text-red-500"}`}>
                                  {allReplicate ? "Replicate" : someReplicate ? "Partial" : "Excluded"}
                                </span>
                              </div>
                            )
                          })()}
                        </td>
                      </tr>
                      
                      {/* Expanded NDC Details Row for Move */}
                      {isExpanded && (
                        <tr className="border-b-2 border-border bg-blue-50/20">
                          <td colSpan={9} className="px-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                              {/* Left: NDCs by Source GPI (moving + remaining) */}
                              <div className="space-y-3">
                                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                                  Source GPIs Breakdown
                                </div>
                                {ndcsByOldGpi.map(({ oldGpi, oldGpiName, movingNdcs, remainingNdcs }) => (
                                  <div key={oldGpi} className="border border-border rounded-lg p-3 bg-background">
                                    <div className="font-mono text-sm font-semibold text-foreground mb-1">{oldGpi}</div>
                                    <div className="text-xs text-muted-foreground mb-2">{oldGpiName}</div>
                                    <div className="grid grid-cols-2 gap-3">
                                      <div>
                                        <div className="flex items-center gap-1.5 mb-1">
                                          <ArrowRight className="h-3 w-3 text-[#0C55B8]" />
                                          <span className="text-[10px] font-semibold text-[#0C55B8]">Moving</span>
                                          <Badge variant="outline" className="ml-auto text-[8px] px-1 py-0 border-[#0C55B8]/40 text-[#0C55B8]">
                                            {movingNdcs.length}
                                          </Badge>
                                        </div>
                                        <div className="space-y-0.5 max-h-24 overflow-y-auto">
                                          {movingNdcs.map(({ ndc, ndcName }) => (
                                            <div key={ndc} className="flex items-center gap-2">
                                              <span className="font-mono text-[10px] text-foreground shrink-0">{ndc}</span>
                                              <span className="text-[9px] text-muted-foreground truncate" title={ndcName}>{ndcName}</span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                      <div>
                                        <div className="flex items-center gap-1.5 mb-1">
                                          <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/40" />
                                          <span className="text-[10px] font-semibold text-muted-foreground">Remaining</span>
                                          <Badge variant="outline" className="ml-auto text-[8px] px-1 py-0">
                                            {remainingNdcs.length}
                                          </Badge>
                                        </div>
                                        <div className="space-y-0.5 max-h-24 overflow-y-auto">
                                          {remainingNdcs.length > 0 ? (
                                            remainingNdcs.map((item) => (
                                              <div key={item.ndc} className="flex items-center gap-2">
                                                <span className="font-mono text-[10px] text-muted-foreground shrink-0">{item.ndc}</span>
                                                <span className="text-[9px] text-muted-foreground/70 truncate" title={item.ndcName}>{item.ndcName}</span>
                                              </div>
                                            ))
                                          ) : (
                                            <p className="text-[9px] text-muted-foreground italic">GPI empty after move</p>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                              
                              {/* Right: Target GPI existing NDCs */}
                              <div className="border border-[#0C55B8]/30 rounded-lg p-3 bg-[#0C55B8]/5">
                                <div className="flex items-center gap-2 mb-1">
                                  <ArrowRightLeft className="h-4 w-4 text-[#0C55B8]" />
                                  <span className="text-xs font-semibold text-[#0C55B8]">Target GPI: {group.newGpi}</span>
                                </div>
                                <div className="text-xs text-muted-foreground mb-3">{newGpiName}</div>
                                <div className="space-y-2">
                                  <div>
                                    <div className="flex items-center gap-1.5 mb-1">
                                      <span className="text-[10px] font-semibold text-[#0C55B8]">Existing NDCs (before move)</span>
                                      <Badge variant="outline" className="ml-2 text-[8px] px-1 py-0 border-[#0C55B8]/40 text-[#0C55B8]">
                                        {existingNewNdcs.length}
                                      </Badge>
                                    </div>
                                    <div className="space-y-0.5 max-h-28 overflow-y-auto">
                                      {existingNewNdcs.length > 0 ? (
                                        existingNewNdcs.map((item) => (
                                          <div key={item.ndc} className="flex items-center gap-2">
                                            <span className="font-mono text-[10px] text-foreground/70 shrink-0">{item.ndc}</span>
                                            <span className="text-[9px] text-muted-foreground truncate" title={item.ndcName}>{item.ndcName}</span>
                                          </div>
                                        ))
                                      ) : (
                                        <p className="text-[9px] text-muted-foreground italic">New GPI (no existing NDCs)</p>
                                      )}
                                    </div>
                                  </div>
                                  <div className="border-t border-[#0C55B8]/20 pt-2 mt-2">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[10px] font-semibold text-[#0C55B8]">After move total:</span>
                                      <Badge className="bg-[#0C55B8]/20 text-[#0C55B8] text-[10px]">
                                        {existingNewNdcs.length + totalMovingNdcs} NDCs
                                      </Badge>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}

                {/* Split Groups - grouped by oldGpi (one old GPI splitting to multiple new GPIs) */}
                {groupedData.splitGroups.map((group) => {
                  const cfg = changeTypeConfig.Split
                  const rowKey = `split-${group.oldGpi}`
                  const isExpanded = expandedMappingRows.includes(rowKey)
                  
                  // Get existing NDCs
                  const existingOldNdcs = EXISTING_NDCS_BY_GPI[group.oldGpi] || []
                  const movingNdcs = group.rows.map((r) => r.ndc)
                  const remainingOldNdcs = existingOldNdcs.filter((item) => !movingNdcs.includes(item.ndc))
                  const oldGpiName = group.rows[0]?.oldGpiName || ""
                  
                  // Group by new GPI to show NDCs going to each target
                  const uniqueNewGpis = Array.from(new Set(group.rows.map((r) => r.newGpi)))
                  const ndcsByNewGpi = uniqueNewGpis.map((newGpi) => {
                    const rowsForGpi = group.rows.filter((r) => r.newGpi === newGpi)
                    const ndcsToThisGpi = rowsForGpi.map((r) => ({ ndc: r.ndc, ndcName: r.ndcName }))
                    const existingNewNdcs = EXISTING_NDCS_BY_GPI[newGpi] || []
                    const newGpiName = rowsForGpi[0]?.newGpiName || ""
                    return { newGpi, newGpiName, ndcsToThisGpi, existingNewNdcs }
                  })
                  
                  return (
                    <Fragment key={rowKey}>
                      <tr className={`${!isExpanded ? "border-b-2 border-border" : "border-b border-border/30"} hover:bg-muted/30 transition-colors bg-green-50/30`}>
                        {/* Old GPI */}
                        <td className="px-4 py-3 align-top">
                          <div className="flex items-start gap-2">
                            <span className={`w-1 h-full min-h-[40px] rounded-full ${cfg.bg} shrink-0`} />
                            <div>
                              <span className="font-mono text-foreground font-semibold">{group.oldGpi}</span>
                              <p className="text-[10px] text-muted-foreground font-sans mt-1">
                                1 GPI → {uniqueNewGpis.length} targets
                              </p>
                              <button
                                onClick={() => toggleMappingRowExpand(rowKey)}
                                className="mt-1 text-[10px] text-[#0C55B8] hover:underline flex items-center gap-1"
                              >
                                <ChevronDown className={`h-3 w-3 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                                {isExpanded ? "Hide" : "View"} NDC details
                              </button>
                            </div>
                          </div>
                        </td>
                        {/* Old GPI Name */}
                        <td className="px-3 py-3 align-top text-xs text-muted-foreground min-w-[120px]">
                          <div className="whitespace-nowrap overflow-hidden text-ellipsis max-w-[140px]" title={oldGpiName}>{oldGpiName || "-"}</div>
                        </td>
                        {/* New GPIs - multiple values stacked */}
                        <td className={`px-3 py-3 font-mono font-semibold ${cfg.color} align-top`}>
                          <div className="flex items-start gap-2">
                            <GitBranch className="h-4 w-4 shrink-0 mt-0.5" />
                            <div className="space-y-1">
                              {uniqueNewGpis.map((newGpi, idx) => (
                                <div key={newGpi} className="flex items-center gap-1.5">
                                  <span>{newGpi}</span>
                                  {idx < uniqueNewGpis.length - 1 && (
                                    <span className="text-[10px] text-muted-foreground">,</span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                          <p className="text-[10px] text-muted-foreground font-sans font-normal mt-1 ml-6">
                            {uniqueNewGpis.length} target GPI{uniqueNewGpis.length !== 1 ? "s" : ""}
                          </p>
                        </td>
                        {/* New GPI Names */}
                        <td className="px-3 py-3 align-top text-xs text-muted-foreground min-w-[120px]">
                          <div className="space-y-1">
                            {ndcsByNewGpi.map(({ newGpi, newGpiName }) => (
                              <div key={newGpi} className="whitespace-nowrap overflow-hidden text-ellipsis max-w-[140px]" title={newGpiName}>{newGpiName || "-"}</div>
                            ))}
                          </div>
                        </td>
                        {/* Impacted NDCs - grouped by target GPI */}
                        <td className="px-3 py-3 align-top">
                          <div className="space-y-2 max-h-32 overflow-y-auto">
                            {ndcsByNewGpi.map(({ newGpi, ndcsToThisGpi }, gpiIdx) => (
                              <div key={newGpi} className={`${gpiIdx > 0 ? "pt-2 border-t border-dashed border-border" : ""}`}>
                                <div className="flex items-center gap-1.5 mb-1">
                                  <span className="text-[9px] font-semibold text-[#007000] bg-[#007000]/10 px-1.5 py-0.5 rounded">
                                    To: {newGpi.slice(-4)}
                                  </span>
                                  <span className="text-[9px] text-muted-foreground">({ndcsToThisGpi.length})</span>
                                </div>
                                <div className="space-y-0.5 pl-1">
                                  {ndcsToThisGpi.map(({ ndc }) => (
                                    <div key={ndc} className="font-mono text-foreground text-xs">{ndc}</div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                          <p className="text-[10px] text-muted-foreground font-sans mt-1.5">
                            {group.rows.length} NDC{group.rows.length !== 1 ? "s" : ""} total
                          </p>
                        </td>
                        {/* NDC Names */}
                        <td className="px-3 py-3 align-top text-xs text-muted-foreground min-w-[140px]">
                          <div className="space-y-0.5 max-h-32 overflow-y-auto">
                            {ndcsByNewGpi.flatMap(({ ndcsToThisGpi }) => ndcsToThisGpi).map(({ ndc, ndcName }) => (
                              <div key={ndc} className="whitespace-nowrap overflow-hidden text-ellipsis max-w-[160px]" title={ndcName}>{ndcName || "-"}</div>
                            ))}
                          </div>
                        </td>
                        {/* Change Type */}
                        <td className="px-3 py-3 align-top">
                          <Badge className={`${cfg.badgeBg} ${cfg.color} font-semibold text-xs`}>
                            Split
                          </Badge>
                        </td>
                        {/* Replicate Toggle */}
                        <td className="px-4 py-3 align-top text-center">
                          {(() => {
                            const allKeys = uniqueNewGpis.map(newGpi => `${group.oldGpi}-${newGpi}`)
                            const allReplicate = allKeys.every(k => replicationSettings[k])
                            const someReplicate = allKeys.some(k => replicationSettings[k])
                            return (
                              <div className="flex flex-col items-center gap-1">
                                <Switch
                                  checked={allReplicate}
                                  onCheckedChange={(checked) => {
                                    const updated = { ...replicationSettings }
                                    allKeys.forEach(k => { updated[k] = checked })
                                    setReplicationSettings(updated)
                                  }}
                                  className="data-[state=checked]:bg-[#007000]"
                                />
                                <span className={`text-[9px] font-medium ${allReplicate ? "text-[#007000]" : someReplicate ? "text-amber-500" : "text-red-500"}`}>
                                  {allReplicate ? "Replicate" : someReplicate ? "Partial" : "Excluded"}
                                </span>
                              </div>
                            )
                          })()}
                        </td>
                      </tr>
                      
                      {/* Expanded NDC Details Row for Split */}
                      {isExpanded && (
                        <tr className="border-b-2 border-border bg-green-50/20">
                          <td colSpan={9} className="px-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                              {/* Left: Source GPI breakdown */}
                              <div className="space-y-3">
                                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                                  Source GPI: {group.oldGpi}
                                </div>
                                <div className="text-xs text-muted-foreground mb-2">{oldGpiName}</div>
                                <div className="border border-border rounded-lg p-3 bg-background">
                                  <div className="grid grid-cols-2 gap-3">
                                    <div>
                                      <div className="flex items-center gap-1.5 mb-1">
                                        <GitBranch className="h-3 w-3 text-[#007000]" />
                                        <span className="text-[10px] font-semibold text-[#007000]">Splitting Out</span>
                                        <Badge variant="outline" className="ml-auto text-[8px] px-1 py-0 border-[#007000]/40 text-[#007000]">
                                          {movingNdcs.length}
                                        </Badge>
                                      </div>
                                      <div className="space-y-0.5 max-h-24 overflow-y-auto">
                                        {movingNdcs.map((ndc) => (
                                          <div key={ndc} className="font-mono text-[10px] text-foreground">{ndc}</div>
                                        ))}
                                      </div>
                                    </div>
                                    <div>
                                      <div className="flex items-center gap-1.5 mb-1">
                                        <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/40" />
                                        <span className="text-[10px] font-semibold text-muted-foreground">Remaining</span>
                                        <Badge variant="outline" className="ml-auto text-[8px] px-1 py-0">
                                          {remainingOldNdcs.length}
                                        </Badge>
                                      </div>
                                      <div className="space-y-0.5 max-h-24 overflow-y-auto">
                                        {remainingOldNdcs.length > 0 ? (
                                          remainingOldNdcs.map((item) => (
                                            <div key={item.ndc} className="flex items-center gap-2">
                                              <span className="font-mono text-[10px] text-muted-foreground shrink-0">{item.ndc}</span>
                                              <span className="text-[9px] text-muted-foreground/70 truncate" title={item.ndcName}>{item.ndcName}</span>
                                            </div>
                                          ))
                                        ) : (
                                          <p className="text-[9px] text-muted-foreground italic">GPI empty after split</p>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              
                              {/* Right: Target GPIs breakdown */}
                              <div className="space-y-3">
                                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                                  Target GPIs ({uniqueNewGpis.length})
                                </div>
                                <div className="space-y-2 max-h-48 overflow-y-auto">
                                  {ndcsByNewGpi.map(({ newGpi, newGpiName, ndcsToThisGpi, existingNewNdcs }) => (
                                    <div key={newGpi} className="border border-[#007000]/30 rounded-lg p-2.5 bg-[#007000]/5">
                                      <div className="flex items-center gap-2 mb-0.5">
                                        <span className="font-mono text-xs font-semibold text-[#007000]">{newGpi}</span>
                                      </div>
                                      <div className="text-[10px] text-muted-foreground mb-1.5">{newGpiName}</div>
                                      <div className="grid grid-cols-2 gap-3">
                                        <div>
                                          <div className="flex items-center gap-1 mb-0.5">
                                            <span className="text-[9px] font-semibold text-[#007000]">Incoming</span>
                                            <Badge variant="outline" className="text-[8px] px-1 py-0 border-[#007000]/40 text-[#007000]">
                                              {ndcsToThisGpi.length}
                                            </Badge>
                                          </div>
                                          <div className="space-y-0.5">
                                            {ndcsToThisGpi.map(({ ndc, ndcName }) => (
                                              <div key={ndc} className="flex items-center gap-1.5">
                                                <span className="font-mono text-[9px] text-foreground shrink-0">{ndc}</span>
                                                <span className="text-[8px] text-muted-foreground truncate" title={ndcName}>{ndcName}</span>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                        <div>
                                          <div className="flex items-center gap-1 mb-0.5">
                                            <span className="text-[9px] font-semibold text-muted-foreground">Existing</span>
                                            <Badge variant="outline" className="text-[8px] px-1 py-0">
                                              {existingNewNdcs.length}
                                            </Badge>
                                          </div>
                                          <div className="space-y-0.5">
                                            {existingNewNdcs.length > 0 ? (
                                              existingNewNdcs.map((item) => (
                                                <div key={item.ndc} className="flex items-center gap-1.5">
                                                  <span className="font-mono text-[9px] text-muted-foreground shrink-0">{item.ndc}</span>
                                                  <span className="text-[8px] text-muted-foreground/70 truncate" title={item.ndcName}>{item.ndcName}</span>
                                                </div>
                                              ))
                                            ) : (
                                              <p className="text-[8px] text-muted-foreground italic">New GPI</p>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                      <div className="border-t border-[#007000]/20 pt-1 mt-1.5">
                                        <span className="text-[9px] text-[#007000]">After split: {existingNewNdcs.length + ndcsToThisGpi.length} NDCs</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground text-sm">
                      <Filter className="h-5 w-5 mx-auto mb-2 text-muted-foreground/50" />
                      No records match the current filters.
                      <button onClick={clearAllFilters} className="text-[#0C55B8] hover:underline ml-1">Clear filters</button>
                    </td>
                  </tr>
                )}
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
            className="px-6 border-[#0C55B8] text-[#0C55B8] hover:bg-blue-50"
          >
            Save Draft
          </Button>
          <Button onClick={onReset} className="bg-[#002677] text-white hover:bg-[#001B5E] px-6">
            Confirm & Process
          </Button>
        </div>
      </div>
    </>
  )
}
