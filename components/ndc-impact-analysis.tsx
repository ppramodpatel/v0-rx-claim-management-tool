"use client"

import { useState, useMemo, Fragment } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Search,
  Play,
  ShieldCheck,
  Copy,
  Activity,
  AlertTriangle,
  ArrowRight,
  Zap,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileSpreadsheet,
} from "lucide-react"
import { toast } from "sonner"

// --- Realistic NDC analysis data keyed by GPI ---

type ListEntry = { name: string; color: string }

interface NdcDetail {
  ndc: string
  label: string
  currentState: {
    gpi: string
    description: string
    lists: ListEntry[]
    tier: string
    coverage: string
  }
  newState: {
    gpi: string
    description: string
    lists: ListEntry[]
    tier: string
    tierChanged: boolean
    coverage: string
    coverageChanged: boolean
    conflicts: string[]
  }
  impact: {
    productsImpacted: number
    clientsImpacted: number
    formularyLists: number
    requiresManualReview: boolean
  }
  riskLevel: "LOW RISK" | "HIGH RISK" | "MEDIUM RISK"
}

interface GpiEntry {
  gpi: string
  gpiName: string
  ndcs: NdcDetail[]
}

const gpiDatabase: GpiEntry[] = [
  {
    gpi: "65200820001010",
    gpiName: "Atorvastatin Calcium 10mg Tablet",
    ndcs: [
      {
        ndc: "00093-7298-01",
        label: "Atorvastatin 10mg Tab - Teva",
        currentState: {
          gpi: "65200820001010",
          description: "Atorvastatin 10mg Tablet",
          lists: [
            { name: "Standard Formulary A", color: "bg-blue-100 text-blue-700" },
            { name: "Medicare Part D", color: "bg-blue-100 text-blue-700" },
          ],
          tier: "Tier 1",
          coverage: "Covered",
        },
        newState: {
          gpi: "65200820001010",
          description: "Atorvastatin 10mg Tablet",
          lists: [
            { name: "Standard Formulary A", color: "bg-blue-100 text-blue-700" },
            { name: "Medicare Part D", color: "bg-blue-100 text-blue-700" },
          ],
          tier: "Tier 1",
          tierChanged: false,
          coverage: "Covered",
          coverageChanged: false,
          conflicts: [],
        },
        impact: { productsImpacted: 0, clientsImpacted: 0, formularyLists: 0, requiresManualReview: false },
        riskLevel: "LOW RISK",
      },
      {
        ndc: "00378-6305-93",
        label: "Atorvastatin 10mg Tab - Mylan",
        currentState: {
          gpi: "65200820001010",
          description: "Atorvastatin 10mg Tablet",
          lists: [
            { name: "Standard Formulary A", color: "bg-blue-100 text-blue-700" },
            { name: "Commercial List B", color: "bg-green-100 text-green-700" },
          ],
          tier: "Tier 1",
          coverage: "Covered",
        },
        newState: {
          gpi: "65200820002010",
          description: "Atorvastatin 10mg Tablet (New Classification)",
          lists: [{ name: "Standard Formulary A", color: "bg-blue-100 text-blue-700" }],
          tier: "Tier 2",
          tierChanged: true,
          coverage: "Requires PA",
          coverageChanged: true,
          conflicts: ["Part D vs Part B conflict", "PA rule change"],
        },
        impact: { productsImpacted: 23, clientsImpacted: 5, formularyLists: 2, requiresManualReview: true },
        riskLevel: "HIGH RISK",
      },
      {
        ndc: "00071-0155-23",
        label: "Atorvastatin 10mg Tab - Pfizer",
        currentState: {
          gpi: "65200820001010",
          description: "Atorvastatin 10mg Tablet",
          lists: [
            { name: "Standard Formulary A", color: "bg-blue-100 text-blue-700" },
            { name: "Medicare Part D", color: "bg-blue-100 text-blue-700" },
            { name: "Medicaid Preferred", color: "bg-purple-100 text-purple-700" },
          ],
          tier: "Tier 1",
          coverage: "Covered",
        },
        newState: {
          gpi: "65200820001010",
          description: "Atorvastatin 10mg Tablet",
          lists: [
            { name: "Standard Formulary A", color: "bg-blue-100 text-blue-700" },
            { name: "Medicare Part D", color: "bg-blue-100 text-blue-700" },
            { name: "Medicaid Preferred", color: "bg-purple-100 text-purple-700" },
          ],
          tier: "Tier 1",
          tierChanged: false,
          coverage: "Covered",
          coverageChanged: false,
          conflicts: [],
        },
        impact: { productsImpacted: 0, clientsImpacted: 0, formularyLists: 0, requiresManualReview: false },
        riskLevel: "LOW RISK",
      },
    ],
  },
  {
    gpi: "27200020100110",
    gpiName: "Metformin Hydrochloride 500mg Tablet",
    ndcs: [
      {
        ndc: "00378-1805-01",
        label: "Metformin HCl 500mg - Mylan",
        currentState: {
          gpi: "27200020100110",
          description: "Metformin Hydrochloride 500mg Tablet",
          lists: [
            { name: "Standard Formulary A", color: "bg-blue-100 text-blue-700" },
            { name: "Diabetes Mgmt List", color: "bg-teal-100 text-teal-700" },
          ],
          tier: "Tier 1",
          coverage: "Covered",
        },
        newState: {
          gpi: "27200020200110",
          description: "Metformin Hydrochloride 500mg Tablet",
          lists: [
            { name: "Standard Formulary A", color: "bg-blue-100 text-blue-700" },
            { name: "Diabetes Mgmt List", color: "bg-teal-100 text-teal-700" },
          ],
          tier: "Tier 1",
          tierChanged: false,
          coverage: "Covered",
          coverageChanged: false,
          conflicts: [],
        },
        impact: { productsImpacted: 0, clientsImpacted: 0, formularyLists: 0, requiresManualReview: false },
        riskLevel: "LOW RISK",
      },
      {
        ndc: "00591-0405-01",
        label: "Metformin HCl 500mg - Watson",
        currentState: {
          gpi: "27200020100110",
          description: "Metformin Hydrochloride 500mg Tablet",
          lists: [
            { name: "Commercial List B", color: "bg-green-100 text-green-700" },
          ],
          tier: "Tier 1",
          coverage: "Covered",
        },
        newState: {
          gpi: "27200020200110",
          description: "Metformin Hydrochloride 500mg Tablet (Reclassified)",
          lists: [
            { name: "Commercial List B", color: "bg-green-100 text-green-700" },
          ],
          tier: "Tier 2",
          tierChanged: true,
          coverage: "Step Therapy Required",
          coverageChanged: true,
          conflicts: ["Step therapy protocol mismatch", "Formulary tier alignment issue"],
        },
        impact: { productsImpacted: 15, clientsImpacted: 3, formularyLists: 1, requiresManualReview: true },
        riskLevel: "HIGH RISK",
      },
    ],
  },
  {
    gpi: "36200010100310",
    gpiName: "Lisinopril 10mg Tablet",
    ndcs: [
      {
        ndc: "00071-0155-23",
        label: "Lisinopril 10mg Tab - Pfizer",
        currentState: {
          gpi: "36200010100310",
          description: "Lisinopril 10mg Tablet",
          lists: [
            { name: "Standard Formulary A", color: "bg-blue-100 text-blue-700" },
            { name: "Medicare Part D", color: "bg-blue-100 text-blue-700" },
          ],
          tier: "Tier 1",
          coverage: "Covered",
        },
        newState: {
          gpi: "36200010200310",
          description: "Lisinopril 10mg Tablet",
          lists: [
            { name: "Standard Formulary A", color: "bg-blue-100 text-blue-700" },
            { name: "Medicare Part D", color: "bg-blue-100 text-blue-700" },
          ],
          tier: "Tier 1",
          tierChanged: false,
          coverage: "Covered",
          coverageChanged: false,
          conflicts: [],
        },
        impact: { productsImpacted: 0, clientsImpacted: 0, formularyLists: 0, requiresManualReview: false },
        riskLevel: "LOW RISK",
      },
      {
        ndc: "00093-7380-01",
        label: "Lisinopril 10mg Tab - Teva",
        currentState: {
          gpi: "36200010100310",
          description: "Lisinopril 10mg Tablet",
          lists: [
            { name: "Standard Formulary A", color: "bg-blue-100 text-blue-700" },
            { name: "Commercial List B", color: "bg-green-100 text-green-700" },
            { name: "Medicaid Preferred", color: "bg-purple-100 text-purple-700" },
          ],
          tier: "Tier 1",
          coverage: "Covered",
        },
        newState: {
          gpi: "36200010200310",
          description: "Lisinopril 10mg Tablet (Reclassified)",
          lists: [
            { name: "Standard Formulary A", color: "bg-blue-100 text-blue-700" },
          ],
          tier: "Tier 3",
          tierChanged: true,
          coverage: "Requires PA",
          coverageChanged: true,
          conflicts: ["Medicaid preferred list removal", "PA rule change", "Multi-source generic pricing impact"],
        },
        impact: { productsImpacted: 45, clientsImpacted: 12, formularyLists: 3, requiresManualReview: true },
        riskLevel: "HIGH RISK",
      },
      {
        ndc: "00781-1506-10",
        label: "Lisinopril 10mg Tab - Sandoz",
        currentState: {
          gpi: "36200010100310",
          description: "Lisinopril 10mg Tablet",
          lists: [
            { name: "Medicare Part D", color: "bg-blue-100 text-blue-700" },
          ],
          tier: "Tier 1",
          coverage: "Covered",
        },
        newState: {
          gpi: "36200010200310",
          description: "Lisinopril 10mg Tablet",
          lists: [
            { name: "Medicare Part D", color: "bg-blue-100 text-blue-700" },
          ],
          tier: "Tier 2",
          tierChanged: true,
          coverage: "Covered",
          coverageChanged: false,
          conflicts: ["Tier change pending CMS review"],
        },
        impact: { productsImpacted: 8, clientsImpacted: 2, formularyLists: 1, requiresManualReview: false },
        riskLevel: "MEDIUM RISK",
      },
    ],
  },
  {
    gpi: "58160034100110",
    gpiName: "Sertraline Hydrochloride 50mg Tablet",
    ndcs: [
      {
        ndc: "00228-2775-11",
        label: "Sertraline HCl 50mg - Actavis",
        currentState: {
          gpi: "58160034100110",
          description: "Sertraline Hydrochloride 50mg Tablet",
          lists: [
            { name: "Standard Formulary A", color: "bg-blue-100 text-blue-700" },
            { name: "Mental Health Preferred", color: "bg-orange-100 text-orange-700" },
          ],
          tier: "Tier 1",
          coverage: "Covered",
        },
        newState: {
          gpi: "58160034200110",
          description: "Sertraline Hydrochloride 50mg Tablet",
          lists: [
            { name: "Standard Formulary A", color: "bg-blue-100 text-blue-700" },
            { name: "Mental Health Preferred", color: "bg-orange-100 text-orange-700" },
          ],
          tier: "Tier 1",
          tierChanged: false,
          coverage: "Covered",
          coverageChanged: false,
          conflicts: [],
        },
        impact: { productsImpacted: 0, clientsImpacted: 0, formularyLists: 0, requiresManualReview: false },
        riskLevel: "LOW RISK",
      },
      {
        ndc: "00093-7198-01",
        label: "Sertraline HCl 50mg - Teva",
        currentState: {
          gpi: "58160034100110",
          description: "Sertraline Hydrochloride 50mg Tablet",
          lists: [
            { name: "Commercial List B", color: "bg-green-100 text-green-700" },
          ],
          tier: "Tier 2",
          coverage: "Step Therapy",
        },
        newState: {
          gpi: "58160034200110",
          description: "Sertraline Hydrochloride 50mg Tablet (New Classification)",
          lists: [
            { name: "Commercial List B", color: "bg-green-100 text-green-700" },
          ],
          tier: "Tier 3",
          tierChanged: true,
          coverage: "Requires PA + Step Therapy",
          coverageChanged: true,
          conflicts: ["Dual utilization management conflict", "PA stacking not permitted per CMS"],
        },
        impact: { productsImpacted: 31, clientsImpacted: 8, formularyLists: 1, requiresManualReview: true },
        riskLevel: "HIGH RISK",
      },
    ],
  },
]

export function NDCImpactAnalysis() {
  const [gpiSearch, setGpiSearch] = useState("")
  const [selectedGpis, setSelectedGpis] = useState<string[]>(["65200820001010"])
  const [selectedNdcs, setSelectedNdcs] = useState<string[]>(["00093-7298-01", "00378-6305-93"])
  const [analyzed, setAnalyzed] = useState(true)
  const [expandedNdc, setExpandedNdc] = useState<string | null>(null)
  const [showCoverageBreakdown, setShowCoverageBreakdown] = useState(true)

  // Filter GPI list by search
  const filteredGpis = useMemo(
    () => gpiSearch.trim() ? gpiDatabase.filter((g) => g.gpi.includes(gpiSearch.trim())) : gpiDatabase,
    [gpiSearch]
  )

  // All NDCs from selected GPIs
  const availableNdcs = useMemo(
    () => gpiDatabase.filter((g) => selectedGpis.includes(g.gpi)).flatMap((g) => g.ndcs),
    [selectedGpis]
  )

  const analyzedNdcs = useMemo(
    () => (analyzed ? availableNdcs.filter((n) => selectedNdcs.includes(n.ndc)) : []),
    [analyzed, availableNdcs, selectedNdcs]
  )

  const toggleGpi = (gpi: string) => {
    setSelectedGpis((prev) => {
      const next = prev.includes(gpi) ? prev.filter((g) => g !== gpi) : [...prev, gpi]
      return next
    })
    setAnalyzed(false)
  }

  const toggleNdc = (ndc: string) => {
    setSelectedNdcs((prev) =>
      prev.includes(ndc) ? prev.filter((n) => n !== ndc) : [...prev, ndc]
    )
    setAnalyzed(false)
  }

  const selectAllNdcs = () => {
    setSelectedNdcs(availableNdcs.map((n) => n.ndc))
    setAnalyzed(false)
  }

  const deselectAllNdcs = () => {
    setSelectedNdcs([])
    setAnalyzed(false)
  }

  const handleAnalyze = () => {
    if (selectedGpis.length === 0) {
      toast.error("Please select at least one GPI")
      return
    }
    if (selectedNdcs.length === 0) {
      toast.error("Please select at least one NDC to analyze")
      return
    }
    setAnalyzed(true)
    toast.success(`Analyzing ${selectedNdcs.length} NDC(s) across ${selectedGpis.length} GPI(s)`)
  }

  const handleVerify = () => {
    toast.info("Running NDC verification against master reference...")
    setTimeout(() => toast.success("All selected NDCs verified successfully"), 1200)
  }

  const handleDetectDuplicates = () => {
    toast.info("Scanning for duplicate NDC assignments...")
    setTimeout(() => toast.warning("1 potential duplicate detected: 00071-0155-23 appears in multiple GPI groups"), 1500)
  }

  const handleSimulation = () => {
    toast.info("Initiating Pre/Post simulation run...")
    setTimeout(() => toast.success("Simulation complete. 2 of 3 NDCs show no coverage impact."), 2000)
  }

  const riskBadgeClass = (risk: string) => {
    switch (risk) {
      case "LOW RISK":
        return "bg-[#10B981] text-white"
      case "MEDIUM RISK":
        return "bg-[#F59E0B] text-white"
      case "HIGH RISK":
        return "bg-[#EF4444] text-white"
      default:
        return "bg-secondary text-foreground"
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">NDC Impact Analysis</h1>
        <p className="text-sm text-[#0C55B8] mt-1">
          Analyze NDC movement between GPIs and assess coverage impacts
        </p>
      </div>

      {/* Two-column layout */}
      <div className="flex gap-5 items-start">
        {/* Left: Input Panel */}
        <div className="w-[380px] shrink-0 space-y-3">
          <Card>
            <CardContent className="p-4 space-y-4">
              <h2 className="text-sm font-semibold text-foreground">Input Panel</h2>

              {/* GPI Multi-Select */}
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">
                  Select GPIs <span className="text-muted-foreground font-normal">({selectedGpis.length} selected)</span>
                </label>
                <div className="relative mb-1.5">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    value={gpiSearch}
                    onChange={(e) => setGpiSearch(e.target.value)}
                    placeholder="Filter GPIs..."
                    className="pl-8 font-mono text-xs h-8"
                  />
                </div>
                <div className="border border-border rounded-md max-h-36 overflow-y-auto">
                  {filteredGpis.map((entry) => (
                    <label
                      key={entry.gpi}
                      className="flex items-center gap-2.5 px-3 py-1.5 border-b border-border last:border-0 cursor-pointer hover:bg-muted/40 transition-colors"
                    >
                      <Checkbox
                        checked={selectedGpis.includes(entry.gpi)}
                        onCheckedChange={() => toggleGpi(entry.gpi)}
                        className="h-3.5 w-3.5"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-medium text-foreground">{entry.gpi}</span>
                          <span className="text-[10px] text-muted-foreground">({entry.ndcs.length} NDCs)</span>
                        </div>
                        <span className="text-[10px] text-muted-foreground truncate block">{entry.gpiName}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* NDC Checklist */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-foreground">
                    Select NDCs <span className="text-muted-foreground font-normal">({selectedNdcs.filter((n) => availableNdcs.some((a) => a.ndc === n)).length}/{availableNdcs.length})</span>
                  </label>
                  <div className="flex gap-1.5">
                    <button onClick={selectAllNdcs} className="text-[10px] text-[#0C55B8] hover:underline">All</button>
                    <span className="text-[10px] text-muted-foreground">/</span>
                    <button onClick={deselectAllNdcs} className="text-[10px] text-[#0C55B8] hover:underline">None</button>
                  </div>
                </div>
                <div className="border border-border rounded-md max-h-36 overflow-y-auto">
                  {availableNdcs.length === 0 ? (
                    <p className="p-3 text-xs text-muted-foreground text-center">Select GPIs above to see NDCs</p>
                  ) : (
                    availableNdcs.map((ndc) => (
                      <label
                        key={ndc.ndc}
                        className="flex items-center gap-2.5 px-3 py-1.5 border-b border-border last:border-0 cursor-pointer hover:bg-muted/40 transition-colors"
                      >
                        <Checkbox
                          checked={selectedNdcs.includes(ndc.ndc)}
                          onCheckedChange={() => toggleNdc(ndc.ndc)}
                          className="h-3.5 w-3.5"
                        />
                        <div className="min-w-0">
                          <span className="text-xs font-mono font-medium text-foreground">{ndc.ndc}</span>
                          <span className="text-[10px] text-muted-foreground ml-1.5 truncate">{ndc.label}</span>
                        </div>
                      </label>
                    ))
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              {(() => {
                const validNdcCount = selectedNdcs.filter((n) => availableNdcs.some((a) => a.ndc === n)).length
                const noSelection = selectedGpis.length === 0 || validNdcCount === 0
                return (
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      className="bg-[#002677] hover:bg-[#001B5E] text-white font-medium text-xs h-8"
                      disabled={noSelection}
                      onClick={handleAnalyze}
                    >
                      <Play className="mr-1.5 h-3.5 w-3.5" /> Analyze
                    </Button>
                    <Button
                      className="bg-[#0C55B8] hover:bg-[#0A4A9E] text-white font-medium text-xs h-8"
                      disabled={noSelection}
                      onClick={handleVerify}
                    >
                      <ShieldCheck className="mr-1.5 h-3.5 w-3.5" /> Verify
                    </Button>
                    <Button
                      className="bg-[#F59E0B] hover:bg-[#D97706] text-white font-medium text-xs h-8"
                      disabled={noSelection}
                      onClick={handleDetectDuplicates}
                    >
                      <Copy className="mr-1.5 h-3.5 w-3.5" /> Duplicates
                    </Button>
                    <Button
                      className="bg-[#0F172A] hover:bg-[#1E293B] text-white font-medium text-xs h-8"
                      disabled={noSelection}
                      onClick={handleSimulation}
                    >
                      <Activity className="mr-1.5 h-3.5 w-3.5" /> Simulate
                    </Button>
                  </div>
                )
              })()}

              {/* Display Options */}
              <label className="flex items-center gap-2 cursor-pointer pt-1 border-t border-border">
                <Checkbox
                  checked={showCoverageBreakdown}
                  onCheckedChange={(v) => setShowCoverageBreakdown(!!v)}
                  className="h-3.5 w-3.5"
                />
                <span className="text-xs text-foreground">Show Coverage Breakdown</span>
              </label>
            </CardContent>
          </Card>
        </div>

        {/* Right: Analysis Results */}
        <div className="flex-1 min-w-0 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">
              Analysis Results
              {analyzed && analyzedNdcs.length > 0 && (
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  {analyzedNdcs.length} NDC(s) across {selectedGpis.length} GPI(s)
                </span>
              )}
            </h2>
            {analyzed && analyzedNdcs.length > 0 && (
              <div className="flex items-center gap-3 text-[10px]">
                <span className="flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-[#10B981]" /> Low</span>
                <span className="flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-[#F59E0B]" /> Medium</span>
                <span className="flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-[#EF4444]" /> High</span>
              </div>
            )}
          </div>

          {!analyzed && (
            <Card>
              <CardContent className="p-8 text-center">
                <Search className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-foreground font-medium">Select GPIs & NDCs, then click Analyze</p>
                <p className="text-xs text-muted-foreground mt-1">Choose one or more GPIs, select NDCs, then run the analysis</p>
              </CardContent>
            </Card>
          )}

          {analyzed && analyzedNdcs.length > 0 && (
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b-2 border-border bg-secondary/60">
                      <th className="px-2 py-2 text-left font-semibold text-foreground w-6"></th>
                      <th className="px-2 py-2 text-left font-semibold text-foreground">NDC</th>
                      <th className="px-2 py-2 text-left font-semibold text-foreground">Product</th>
                      <th className="px-2 py-2 text-left font-semibold text-foreground">Current GPI</th>
                      <th className="px-2 py-2 text-center font-semibold text-foreground">
                        <ArrowRight className="h-3 w-3 mx-auto" />
                      </th>
                      <th className="px-2 py-2 text-left font-semibold text-foreground">New GPI</th>
                      <th className="px-2 py-2 text-center font-semibold text-foreground">Tier</th>
                      <th className="px-2 py-2 text-center font-semibold text-foreground">Coverage</th>
                      <th className="px-2 py-2 text-center font-semibold text-foreground">Products</th>
                      <th className="px-2 py-2 text-center font-semibold text-foreground">Clients</th>
                      <th className="px-2 py-2 text-center font-semibold text-foreground">Risk</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analyzedNdcs.map((ndc) => {
                      const isExpanded = expandedNdc === ndc.ndc
                      const gpiChanged = ndc.newState.gpi !== ndc.currentState.gpi
                      return (
                        <Fragment key={ndc.ndc}>
                          <tr
                            className="border-b border-border/50 hover:bg-blue-50/40 transition-colors cursor-pointer"
                            onClick={() => setExpandedNdc(isExpanded ? null : ndc.ndc)}
                          >
                            <td className="px-2 py-1.5 text-center">
                              <button className="text-muted-foreground hover:text-foreground">
                                {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                              </button>
                            </td>
                            <td className="px-2 py-1.5 font-mono font-medium text-foreground whitespace-nowrap">{ndc.ndc}</td>
                            <td className="px-2 py-1.5 text-foreground max-w-[140px] truncate" title={ndc.label}>{ndc.label}</td>
                            <td className="px-2 py-1.5 font-mono text-foreground whitespace-nowrap">{ndc.currentState.gpi}</td>
                            <td className="px-2 py-1.5 text-center">
                              <ArrowRight className={`h-3 w-3 mx-auto ${gpiChanged ? "text-[#EF4444]" : "text-muted-foreground"}`} />
                            </td>
                            <td className={`px-2 py-1.5 font-mono whitespace-nowrap ${gpiChanged ? "text-[#EF4444] font-bold" : "text-foreground"}`}>
                              {ndc.newState.gpi}
                            </td>
                            <td className="px-2 py-1.5 text-center">
                              <span className={ndc.newState.tierChanged ? "text-[#EF4444] font-bold" : "text-foreground"}>
                                {ndc.newState.tier}
                              </span>
                            </td>
                            <td className="px-2 py-1.5 text-center">
                              <span className={`${ndc.newState.coverageChanged ? "text-[#F59E0B] font-bold" : "text-foreground"} max-w-[90px] truncate inline-block`} title={ndc.newState.coverage}>
                                {ndc.newState.coverage}
                              </span>
                            </td>
                            <td className="px-2 py-1.5 text-center font-semibold text-foreground">{ndc.impact.productsImpacted}</td>
                            <td className="px-2 py-1.5 text-center font-semibold text-foreground">{ndc.impact.clientsImpacted}</td>
                            <td className="px-2 py-1.5 text-center">
                              <Badge className={`${riskBadgeClass(ndc.riskLevel)} text-[9px] px-1.5 py-0`}>
                                {ndc.riskLevel.replace(" RISK", "")}
                              </Badge>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr key={`${ndc.ndc}-detail`} className="bg-secondary/30">
                              <td></td>
                              <td colSpan={10} className="px-2 py-3">
                                <div className="grid grid-cols-3 gap-4">
                                  {/* Current State Detail */}
                                  <div className="space-y-1.5">
                                    <p className="text-[10px] font-semibold text-[#0C55B8] flex items-center gap-1">
                                      <Zap className="h-3 w-3" /> CURRENT STATE
                                    </p>
                                    <p className="text-[10px] text-muted-foreground">{ndc.currentState.description}</p>
                                    {showCoverageBreakdown && (
                                      <div className="flex flex-wrap gap-1">
                                        {ndc.currentState.lists.map((l) => (
                                          <span key={l.name} className={`text-[9px] px-1.5 py-0.5 rounded ${l.color}`}>{l.name}</span>
                                        ))}
                                      </div>
                                    )}
                                    <div className="flex gap-3">
                                      <span className="text-[10px] text-muted-foreground">Tier: <strong className="text-foreground">{ndc.currentState.tier}</strong></span>
                                      <span className="text-[10px] text-muted-foreground">Coverage: <strong className="text-foreground">{ndc.currentState.coverage}</strong></span>
                                    </div>
                                  </div>

                                  {/* New State Detail */}
                                  <div className="space-y-1.5">
                                    <p className="text-[10px] font-semibold text-[#007000] flex items-center gap-1">
                                      <ArrowRight className="h-3 w-3" /> NEW STATE (PROJECTED)
                                    </p>
                                    <p className="text-[10px] text-muted-foreground">{ndc.newState.description}</p>
                                    {showCoverageBreakdown && (
                                      <div className="flex flex-wrap gap-1">
                                        {ndc.newState.lists.map((l) => (
                                          <span key={l.name} className={`text-[9px] px-1.5 py-0.5 rounded ${l.color}`}>{l.name}</span>
                                        ))}
                                      </div>
                                    )}
                                    {ndc.newState.conflicts.length > 0 && (
                                      <div className="flex flex-wrap gap-1">
                                        {ndc.newState.conflicts.map((c) => (
                                          <span key={c} className="text-[9px] px-1.5 py-0.5 rounded bg-red-50 text-red-700">{c}</span>
                                        ))}
                                      </div>
                                    )}
                                  </div>

                                  {/* Impact Detail */}
                                  <div className="space-y-1.5">
                                    <p className="text-[10px] font-semibold text-foreground flex items-center gap-1">
                                      <CheckCircle2 className="h-3 w-3 text-muted-foreground" /> IMPACT SUMMARY
                                    </p>
                                    <div className="grid grid-cols-3 gap-2">
                                      <div className="border border-border rounded px-2 py-1.5 text-center">
                                        <p className="text-[9px] text-muted-foreground">Products</p>
                                        <p className="text-sm font-bold text-foreground">{ndc.impact.productsImpacted}</p>
                                      </div>
                                      <div className="border border-border rounded px-2 py-1.5 text-center">
                                        <p className="text-[9px] text-muted-foreground">Clients</p>
                                        <p className="text-sm font-bold text-foreground">{ndc.impact.clientsImpacted}</p>
                                      </div>
                                      <div className="border border-border rounded px-2 py-1.5 text-center">
                                        <p className="text-[9px] text-muted-foreground">Lists</p>
                                        <p className="text-sm font-bold text-foreground">{ndc.impact.formularyLists}</p>
                                      </div>
                                    </div>
                                    {ndc.impact.requiresManualReview && (
                                      <div className="rounded bg-red-50 border border-red-200 px-2 py-1 flex items-center gap-1.5">
                                        <AlertTriangle className="h-3 w-3 text-red-600 shrink-0" />
                                        <span className="text-[10px] font-medium text-red-700">Requires Manual Review</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* Export Options */}
          {analyzed && analyzedNdcs.length > 0 && (
            <div className="flex items-center justify-end gap-2">
              <span className="text-xs text-muted-foreground mr-1">Export results:</span>
              <Button
                variant="outline"
                className="h-7 text-xs px-3 border-[#EF4444]/30 text-[#EF4444] hover:bg-[#EF4444]/5 hover:text-[#EF4444]"
                onClick={() => toast.success("Exporting analysis results as PDF...")}
              >
                <Download className="mr-1.5 h-3 w-3" /> PDF
              </Button>
              <Button
                variant="outline"
                className="h-7 text-xs px-3 border-[#007000]/30 text-[#007000] hover:bg-[#007000]/5 hover:text-[#007000]"
                onClick={() => toast.success("Exporting analysis results as Excel...")}
              >
                <FileSpreadsheet className="mr-1.5 h-3 w-3" /> Excel
              </Button>
            </div>
          )}

          {analyzed && analyzedNdcs.length === 0 && selectedGpis.length > 0 && (
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-sm text-muted-foreground">No NDCs selected for analysis. Check one or more NDCs in the Input Panel.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
