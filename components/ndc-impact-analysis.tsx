"use client"

import { useState, useMemo } from "react"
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
  ndcs: NdcDetail[]
}

const gpiDatabase: GpiEntry[] = [
  {
    gpi: "65200820001010",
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
  const [gpiSearch, setGpiSearch] = useState("65200820001010")
  const [selectedNdcs, setSelectedNdcs] = useState<string[]>(["00093-7298-01", "00378-6305-93"])
  const [analyzed, setAnalyzed] = useState(true)
  const [showNdcLevel, setShowNdcLevel] = useState(true)
  const [showCoverageBreakdown, setShowCoverageBreakdown] = useState(true)

  // Find matching GPI entry
  const matchedGpi = useMemo(
    () => gpiDatabase.find((g) => g.gpi === gpiSearch.trim()),
    [gpiSearch]
  )

  const availableNdcs = matchedGpi?.ndcs ?? []
  const analyzedNdcs = useMemo(
    () => (analyzed ? availableNdcs.filter((n) => selectedNdcs.includes(n.ndc)) : []),
    [analyzed, availableNdcs, selectedNdcs]
  )

  const toggleNdc = (ndc: string) => {
    setSelectedNdcs((prev) =>
      prev.includes(ndc) ? prev.filter((n) => n !== ndc) : [...prev, ndc]
    )
    setAnalyzed(false)
  }

  const handleAnalyze = () => {
    if (selectedNdcs.length === 0) {
      toast.error("Please select at least one NDC to analyze")
      return
    }
    if (!matchedGpi) {
      toast.error("GPI not found in database. Try: 65200820001010, 27200020100110, 36200010100310, or 58160034100110")
      return
    }
    setAnalyzed(true)
    toast.success(`Analyzing ${selectedNdcs.length} NDC(s) for GPI ${gpiSearch}`)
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
        <p className="text-sm text-[#0066CC] mt-1">
          Analyze NDC movement between GPIs and assess coverage impacts
        </p>
      </div>

      {/* Two-column layout */}
      <div className="flex gap-6 items-start">
        {/* Left: Input Panel */}
        <div className="w-[420px] shrink-0 space-y-4">
          <Card>
            <CardContent className="p-6 space-y-5">
              <h2 className="text-base font-semibold text-foreground">Input Panel</h2>

              {/* GPI Search */}
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">
                  Select or Enter GPI
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={gpiSearch}
                    onChange={(e) => {
                      setGpiSearch(e.target.value)
                      setAnalyzed(false)
                    }}
                    placeholder="Enter GPI code..."
                    className="pl-9 font-mono text-sm"
                  />
                </div>
                {gpiSearch && !matchedGpi && (
                  <p className="text-xs text-destructive mt-1">
                    GPI not found. Try: 65200820001010, 27200020100110, 36200010100310, 58160034100110
                  </p>
                )}
              </div>

              {/* NDC Checklist */}
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">
                  Select NDCs
                </label>
                <div className="border border-border rounded-md max-h-48 overflow-y-auto">
                  {availableNdcs.length === 0 ? (
                    <p className="p-4 text-sm text-muted-foreground text-center">
                      {gpiSearch ? "No NDCs found for this GPI" : "Enter a GPI to see available NDCs"}
                    </p>
                  ) : (
                    availableNdcs.map((ndc) => (
                      <label
                        key={ndc.ndc}
                        className="flex items-start gap-3 px-4 py-3 border-b border-border last:border-0 cursor-pointer hover:bg-muted/40 transition-colors"
                      >
                        <Checkbox
                          checked={selectedNdcs.includes(ndc.ndc)}
                          onCheckedChange={() => toggleNdc(ndc.ndc)}
                          className="mt-0.5"
                        />
                        <div>
                          <p className="text-sm font-mono font-medium text-foreground">{ndc.ndc}</p>
                          <p className="text-xs text-muted-foreground">{ndc.label}</p>
                        </div>
                      </label>
                    ))
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">
                  {selectedNdcs.filter((n) => availableNdcs.some((a) => a.ndc === n)).length} NDC(s) selected
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5">
                <Button
                  className="w-full bg-[#00A758] hover:bg-[#008C48] text-white font-medium"
                  onClick={handleAnalyze}
                >
                  <Play className="mr-2 h-4 w-4" /> Analyze Movement
                </Button>
                <Button
                  className="w-full bg-[#0066CC] hover:bg-[#0055AA] text-white font-medium"
                  onClick={handleVerify}
                >
                  <ShieldCheck className="mr-2 h-4 w-4" /> Verify NDC
                </Button>
                <Button
                  className="w-full bg-[#F59E0B] hover:bg-[#D97706] text-white font-medium"
                  onClick={handleDetectDuplicates}
                >
                  <Copy className="mr-2 h-4 w-4" /> Detect Duplicates
                </Button>
                <Button
                  className="w-full bg-[#0F172A] hover:bg-[#1E293B] text-white font-medium"
                  onClick={handleSimulation}
                >
                  <Activity className="mr-2 h-4 w-4" /> Run Pre/Post Simulation
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Display Options */}
          <Card>
            <CardContent className="p-6 space-y-3">
              <h3 className="text-sm font-semibold text-foreground">Display Options</h3>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <Checkbox
                  checked={showNdcLevel}
                  onCheckedChange={(v) => setShowNdcLevel(!!v)}
                />
                <span className="text-sm text-foreground">Show NDC-Level Reporting</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <Checkbox
                  checked={showCoverageBreakdown}
                  onCheckedChange={(v) => setShowCoverageBreakdown(!!v)}
                />
                <span className="text-sm text-foreground">Show Coverage Category Breakdown</span>
              </label>
            </CardContent>
          </Card>
        </div>

        {/* Right: Analysis Results */}
        <div className="flex-1 min-w-0 space-y-8">
          <h2 className="text-base font-semibold text-foreground">Analysis Results</h2>

          {!analyzed && (
            <Card>
              <CardContent className="p-12 text-center">
                <Search className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-foreground font-medium">Select NDCs and click Analyze Movement</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Enter a GPI, select one or more NDCs, then run the analysis
                </p>
              </CardContent>
            </Card>
          )}

          {analyzed &&
            analyzedNdcs.map((ndc) => (
              <div key={ndc.ndc} className="space-y-3">
                {/* NDC Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-foreground font-mono">
                      {ndc.ndc}
                    </h3>
                    <p className="text-sm text-muted-foreground">Impact Analysis</p>
                  </div>
                  <Badge className={`${riskBadgeClass(ndc.riskLevel)} text-xs px-3 py-1`}>
                    {ndc.riskLevel}
                  </Badge>
                </div>

                {/* 3-column cards */}
                <div className="grid grid-cols-3 gap-4">
                  {/* Current State */}
                  <Card className="border-t-2 border-t-[#0066CC]">
                    <CardContent className="p-5 space-y-3">
                      <div className="flex items-center gap-2 text-[#0066CC]">
                        <Zap className="h-4 w-4" />
                        <h4 className="font-semibold text-sm">CURRENT State</h4>
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-[#0066CC]">GPI:</p>
                        <p className="text-sm font-mono text-foreground">{ndc.currentState.gpi}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#0066CC]">Description:</p>
                        <p className="text-sm text-foreground">{ndc.currentState.description}</p>
                      </div>

                      {showCoverageBreakdown && (
                        <div>
                          <p className="text-xs font-semibold text-[#0066CC]">Lists:</p>
                          <div className="flex flex-col gap-1 mt-1">
                            {ndc.currentState.lists.map((l) => (
                              <span
                                key={l.name}
                                className={`text-xs px-2 py-1 rounded ${l.color}`}
                              >
                                {l.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div>
                        <p className="text-xs font-semibold text-[#0066CC]">Tier:</p>
                        <p className="text-sm text-foreground">{ndc.currentState.tier}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#0066CC]">Coverage:</p>
                        <p className="text-sm text-foreground">{ndc.currentState.coverage}</p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* New State (Projected) */}
                  <Card className="border-t-2 border-t-[#00A758]">
                    <CardContent className="p-5 space-y-3">
                      <div className="flex items-center gap-2 text-[#00A758]">
                        <ArrowRight className="h-4 w-4" />
                        <h4 className="font-semibold text-sm">NEW State (Projected)</h4>
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-[#00A758]">New GPI:</p>
                        <p
                          className={`text-sm font-mono ${
                            ndc.newState.gpi !== ndc.currentState.gpi
                              ? "text-[#EF4444] font-bold"
                              : "text-foreground"
                          }`}
                        >
                          {ndc.newState.gpi}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#00A758]">Description:</p>
                        <p className="text-sm text-foreground">{ndc.newState.description}</p>
                      </div>

                      {showCoverageBreakdown && (
                        <div>
                          <p className="text-xs font-semibold text-[#00A758]">Lists:</p>
                          <div className="flex flex-col gap-1 mt-1">
                            {ndc.newState.lists.map((l) => (
                              <span
                                key={l.name}
                                className={`text-xs px-2 py-1 rounded ${l.color}`}
                              >
                                {l.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div>
                        <p className="text-xs font-semibold text-[#00A758]">Tier:</p>
                        <p
                          className={`text-sm ${
                            ndc.newState.tierChanged ? "text-[#EF4444] font-bold" : "text-foreground"
                          }`}
                        >
                          {ndc.newState.tier}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#00A758]">Coverage:</p>
                        <p
                          className={`text-sm ${
                            ndc.newState.coverageChanged ? "text-[#F59E0B] font-bold" : "text-foreground"
                          }`}
                        >
                          {ndc.newState.coverage}
                        </p>
                      </div>

                      {ndc.newState.conflicts.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-[#EF4444] flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" /> Conflicts:
                          </p>
                          <div className="flex flex-col gap-1 mt-1">
                            {ndc.newState.conflicts.map((c) => (
                              <span
                                key={c}
                                className="text-xs px-2 py-1 rounded bg-red-50 text-red-700"
                              >
                                {c}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Impact Summary */}
                  <Card className="border-t-2 border-t-muted-foreground">
                    <CardContent className="p-5 space-y-4">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <CheckCircle2 className="h-4 w-4" />
                        <h4 className="font-semibold text-sm text-foreground">IMPACT Summary</h4>
                      </div>

                      <div className="border border-border rounded-md p-3">
                        <p className="text-xs text-muted-foreground">Products Impacted</p>
                        <p className="text-2xl font-bold text-foreground">{ndc.impact.productsImpacted}</p>
                      </div>
                      <div className="border border-border rounded-md p-3">
                        <p className="text-xs text-muted-foreground">Clients Impacted</p>
                        <p className="text-2xl font-bold text-foreground">{ndc.impact.clientsImpacted}</p>
                      </div>
                      <div className="border border-border rounded-md p-3">
                        <p className="text-xs text-muted-foreground">Formulary Lists</p>
                        <p className="text-2xl font-bold text-foreground">{ndc.impact.formularyLists}</p>
                      </div>

                      {ndc.impact.requiresManualReview && (
                        <div className="rounded-md bg-red-50 border border-red-200 px-3 py-2 flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" />
                          <span className="text-xs font-medium text-red-700">Requires Manual Review</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            ))}

          {analyzed && analyzedNdcs.length === 0 && matchedGpi && (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">No NDCs selected for analysis. Check one or more NDCs in the Input Panel.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
