"use client"

import React, { useState, useMemo, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import {
  FileText,
  CheckCircle2,
  Download,
  Filter,
  AlertCircle,
  Play,
  Printer,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react"
import { toast } from "sonner"

// ==================== TYPES ====================

type ReportType = {
  id: string
  title: string
  description: string
  iconBg: string
  iconColor: string
}

// ==================== CONSTANTS ====================

const REPORT_TYPES: ReportType[] = [
  { id: "pre-load", title: "Pre-Load Impact Report", description: "Analysis before GPI reclassification is applied", iconBg: "bg-blue-100", iconColor: "text-[#0C55B8]" },
  { id: "post-load", title: "Post-Load Impact Report", description: "Validation after GPI reclassification is completed", iconBg: "bg-green-100", iconColor: "text-[#007000]" },
  { id: "carrier-level", title: "Carrier-Level Report", description: "Carrier-specific impact and movement analysis", iconBg: "bg-orange-100", iconColor: "text-orange-600" },
  { id: "gpi-location", title: "GPI Location Report", description: "All lists where a specific GPI is placed", iconBg: "bg-red-100", iconColor: "text-red-600" },
  { id: "utilization", title: "Utilization Report", description: "Member impact and prescription volume analysis", iconBg: "bg-emerald-100", iconColor: "text-emerald-600" },
]

const APPLICATION_OPTIONS = [
  "Plan GPI Options",
  "Member Prior Authorization",
  "Preferred Formulary GPI",
  "GPI Add/Name Update (Does not use From/Thru)",
  "Prior Authorization GPI Lists",
  "Network GPI Lists",
  "DUR User Override Lists",
  "Multi-Ingredient Compound List",
  "GPI Maintenance List",
  "Contingent Therapy Schedule",
  "MAC List",
  "RxInterACT Tables",
  "RxAuth Tables",
]

// Report descriptions based on Impact Report Detail documentation
const REPORT_DESCRIPTIONS: Record<string, string> = {
  "RCGCD001WU": "Report/Batch Update contains active and termed GPI List that have 'OLD' GPI linked.",
  "RCGCD002WA": "Report/Batch Update contains active CAG-M Prior Auths that have 'OLD' GPI linked.",
  "RCGCD002WT": "Report/Batch Update contains termed CAG-M Prior Auths that have 'OLD' GPI linked.",
  "RCGCD003W": "Report/Batch Update contains active and termed Preferred GPI List that have 'OLD' GPI linked.",
  "RCGCD006": "MAC List entries to be reviewed and updated manually.",
  "RCGCD010WU": "Report/Batch Update contains active and termed Prior Authorization GPI List that have 'OLD' GPI linked.",
  "RCGCD011W": "Report/Batch Update contains active and termed Pharmacy Network GPI List that have 'OLD' GPI linked.",
  "RCGCD012W": "Report/Batch Update contains active and termed GPI Contraindications Override List that have 'OLD' GPI linked.",
  "RCGCD013W": "Report/Batch Update contains active and termed DUPRx GPI Override List that have 'OLD' GPI linked.",
  "RCGCD014W": "Report/Batch Update contains active and termed DDI-DTMS GPI Override List that have 'OLD' GPI linked.",
  "RCGCD015W": "Report/Batch Update contains active and termed Interacting DDI-DTMS GPI Override List that have 'OLD' GPI linked.",
  "RCGC1016A": "Report/Batch Update contains active and termed Contingent Therapy Schedule List (Modifier: A) that have 'OLD' GPI linked.",
  "RCGC1016B": "Report contains active and termed Contingent Therapy Schedule List (Modifier: BLANK) - Records are not replicated. Manual review required.",
  "RCGC1016E": "Report contains active and termed Contingent Therapy Schedule List (Modifier: other than BLANK, A, N, M, O) - Manual review required.",
  "RCGC1016M": "Report/Batch Update contains active and termed Contingent Therapy Schedule List (Modifier: M or N) that have 'OLD' GPI linked.",
  "RCGC1016O": "Report/Batch Update contains active and termed Contingent Therapy Schedule List (Modifier: O) that have 'OLD' GPI linked.",
  "RCGCD018W": "Report/Batch Update contains active and termed Multi-Ingredient Compound list that have 'OLD' GPI linked.",
  "RCGCD019W": "Report/Batch Update contains active and termed GPI Maintenance List that have 'OLD' GPI linked.",
  "RCGCD020W": "Report/Batch Update contains active and termed Multi-Ingredient Compound list that have 'OLD' GPI linked.",
  "RCGCD021W": "Report/Batch Update contains active and termed THERDOSE GPI Override List that have 'OLD' GPI linked.",
  "RCGCD022W": "Report/Batch Update contains active and termed Overlap Subgroup List that have 'OLD' GPI linked.",
  "RCGCD023W": "Report/Batch Update contains active and termed CDSAFETY Override List with Interacting GPI that have 'OLD' GPI linked.",
  "RCGCD024W": "Report/Batch Update contains active and termed CDSAFETY Override Detail that have 'OLD' GPI linked.",
  "RCGCD025W": "Report/Batch Update contains active and termed DIAGCAUT GPI Override List that have 'OLD' GPI linked.",
  "RCGCD026W": "Report/Batch Update contains active and termed DOSECHEK GPI Override List that have 'OLD' GPI linked.",
  "RCGCD027W": "Report/Batch Update contains active and termed Diagcaut Override Detail that have 'OLD' GPI linked.",
  "RCGCD028W": "Report/Batch Update contains active and termed DRUG_AGE GPI Override List that have 'OLD' GPI linked.",
  "RCGCD029W": "Report/Batch Update contains active and termed DUPTHER GPI Override List that have 'OLD' GPI linked.",
  "RCGCD030W": "Report/Batch Update contains active and termed DUPTHER Interacting GPI Override List that have 'OLD' GPI linked.",
}

const REPORT_NAME_MAP: Record<string, string[]> = {
  "Plan GPI Options": ["RCGCD001WU"],
  "Member Prior Authorization": ["RCGCD002WA", "RCGCD002WT"],
  "Preferred Formulary GPI": ["RCGCD003W"],
  "GPI Add/Name Update (Does not use From/Thru)": [],
  "Prior Authorization GPI Lists": ["RCGCD010WU", "RCGCD011W"],
  "Network GPI Lists": [],
  "DUR User Override Lists": [
    "RCGCD012W", "RCGCD013W", "RCGCD014W", "RCGCD015W",
    "RCGCD021W", "RCGCD022W", "RCGCD023W",
    "RCGCD024W", "RCGCD025W", "RCGCD026W", "RCGCD027W",
    "RCGCD028W", "RCGCD029W", "RCGCD030W",
  ],
  "Multi-Ingredient Compound List": ["RCGCD018W", "RCGCD020W"],
  "GPI Maintenance List": ["RCGCD019W"],
  "Contingent Therapy Schedule": ["RCGC1016A", "RCGC1016B", "RCGC1016E", "RCGC1016M", "RCGC1016O"],
  "MAC List": ["RCGCD006"],
  "RxInterACT Tables": [],
  "RxAuth Tables": [],
}

const CARRIER_LIST_ONLY_APPS = [
  "GPI Add/Name Update (Does not use From/Thru)",
  "RxInterACT Tables",
  "RxAuth Tables",
]

// Sample data for Plan GPI List dropdown
const PLAN_GPI_LISTS = [
  { id: "PGL001", name: "Commercial Standard List", status: "active" },
  { id: "PGL002", name: "Medicare Part D List", status: "active" },
  { id: "PGL003", name: "Medicaid Preferred List", status: "active" },
  { id: "PGL004", name: "Specialty Drug List", status: "active" },
  { id: "PGL005", name: "Generic Preferred List", status: "inactive" },
  { id: "PGL006", name: "Brand Required List", status: "inactive" },
  { id: "PGL007", name: "Step Therapy List", status: "active" },
]

// Sample data for Member Prior Authorization cascading dropdowns
const MEMBER_PA_DATA = {
  carriers: [
    { id: "1656", name: "1656 - UHC Commercial", status: "active" },
    { id: "BAM", name: "BAM - Blue Advantage", status: "active" },
    { id: "FLEXCEPT", name: "FLEXCEPT - Flex Benefits", status: "active" },
    { id: "HCRGASA", name: "HCRGASA - Healthcare Regional", status: "inactive" },
    { id: "TEST", name: "TEST - Test Carrier", status: "inactive" },
  ],
  accounts: {
    "1656": [
      { id: "SCO004SRT", name: "SCO004SRT - Standard Commercial", status: "active" },
      { id: "ACC001", name: "ACC001 - Primary Account", status: "active" },
      { id: "ACC002", name: "ACC002 - Secondary Account", status: "inactive" },
    ],
    "BAM": [
      { id: "BAM", name: "BAM - Default Account", status: "active" },
      { id: "BAM_PREM", name: "BAM_PREM - Premium Account", status: "active" },
    ],
    "FLEXCEPT": [
      { id: "FLEXCEPT_AC", name: "FLEXCEPT_AC - Main Account", status: "active" },
    ],
    "HCRGASA": [
      { id: "SOUTHERN_PA_OR", name: "SOUTHERN_PA_OR - Southern Region", status: "active" },
    ],
    "TEST": [
      { id: "ACC_TEST_1", name: "ACC_TEST_1 - Test Account", status: "active" },
    ],
  },
  groups: {
    "SCO004SRT": [
      { id: "MGBMBR2", name: "MGBMBR2 - Main Group", status: "active" },
      { id: "GRP001", name: "GRP001 - Group One", status: "active" },
    ],
    "ACC001": [
      { id: "GRP002", name: "GRP002 - Group Two", status: "active" },
    ],
    "BAM": [
      { id: "BAM", name: "BAM - Default Group", status: "active" },
    ],
    "FLEXCEPT_AC": [
      { id: "GRP_FLX01", name: "GRP_FLX01 - Flex Group", status: "active" },
    ],
    "SOUTHERN_PA_OR": [
      { id: "PCC4571_PA88II", name: "PCC4571_PA88II - PA Group", status: "active" },
    ],
    "ACC_TEST_1": [
      { id: "GRP_TEST_1", name: "GRP_TEST_1 - Test Group", status: "active" },
    ],
  },
  members: {
    "MGBMBR2": [
      { id: "MGBMBR2", name: "MGBMBR2 - Member One", status: "active" },
      { id: "MBR001", name: "MBR001 - John Doe", status: "active" },
    ],
    "BAM": [
      { id: "AQIKLOHYMC", name: "AQIKLOHYMC - Member BAM", status: "active" },
    ],
    "GRP_FLX01": [
      { id: "MBR_FLX1001", name: "MBR_FLX1001 - Flex Member", status: "active" },
    ],
    "PCC4571_PA88II": [
      { id: "10020688_PA", name: "10020688_PA - PA Member", status: "active" },
    ],
    "GRP_TEST_1": [
      { id: "AQIKLOHYMC", name: "AQIKLOHYMC - Test Member", status: "active" },
    ],
  },
  priorAuths: {
    "MGBMBR2": [
      { id: "PA182", name: "PA182 - Authorization 1", status: "active" },
      { id: "PA183", name: "PA183 - Authorization 2", status: "active" },
      { id: "PA184", name: "PA184 - Authorization 3", status: "inactive" },
    ],
    "AQIKLOHYMC": [
      { id: "0000177", name: "0000177 - BAM Auth", status: "active" },
    ],
    "MBR_FLX1001": [
      { id: "PA002201", name: "PA002201 - Flex Auth 1", status: "active" },
      { id: "PA002202", name: "PA002202 - Flex Auth 2", status: "active" },
    ],
    "10020688_PA": [
      { id: "04291882", name: "04291882 - Regional Auth", status: "active" },
    ],
  },
}



// ==================== REPORT SCHEMAS (dynamic per report type) ====================

type ReportColumn = {
  key: string
  label: string
  mono?: boolean
  center?: boolean
  maxW?: string
}

// Column definitions per report code family
const REPORT_SCHEMAS: Record<string, { title: string; subtitle: string; columns: ReportColumn[] }> = {
  RCGCD001: {
    title: "Plan GPI Options",
    subtitle: "WILDCARD ENTRIES -- WILDCARDS THAT MAY BE ADDED",
    columns: [
      { key: "listName", label: "Plan GPI List Name", mono: true },
      { key: "existingGpiId", label: "Existing GPI ID", mono: true },
      { key: "gpiName", label: "GPI Name", maxW: "180px" },
      { key: "msc", label: "MSC", center: true, mono: true },
      { key: "effectiveDate", label: "Eff. Date", mono: true },
      { key: "termedDate", label: "Termed Date", mono: true },
      { key: "sts", label: "Sts", center: true },
      { key: "newGpiId", label: "New GPI ID", mono: true },
      { key: "newGpiName", label: "New GPI Name", maxW: "220px" },
    ],
  },
  RCGCD002WA: {
    title: "Member Prior Authorization",
    subtitle: "RECORDS TO BE UPDATED",
    columns: [
      { key: "carrierId", label: "Carrier ID", mono: true },
      { key: "accountId", label: "Account ID", mono: true },
      { key: "groupId", label: "Group ID", mono: true },
      { key: "memberId", label: "Member ID", mono: true },
      { key: "priorAuthNumber", label: "Prior Auth Number", mono: true },
      { key: "existingGpiId", label: "Existing GPI ID", mono: true },
      { key: "existingGpiName", label: "GPI Name", maxW: "160px" },
      { key: "effectiveDate", label: "Eff. Date", mono: true },
      { key: "termedDate", label: "Termed Date", mono: true },
      { key: "reasonCode", label: "Reason Code", center: true, mono: true },
      { key: "agentCode", label: "Agent Code", center: true, mono: true },
      { key: "newGpiId", label: "New GPI ID", mono: true },
      { key: "newGpiName", label: "New GPI Name", maxW: "160px" },
    ],
  },
  RCGCD002WT: {
    title: "Member Prior Authorization",
    subtitle: "TERMED RECORDS TO BE UPDATED",
    columns: [
      { key: "carrierId", label: "Carrier ID", mono: true },
      { key: "accountId", label: "Account ID", mono: true },
      { key: "groupId", label: "Group ID", mono: true },
      { key: "memberId", label: "Member ID", mono: true },
      { key: "priorAuthNumber", label: "Prior Auth Number", mono: true },
      { key: "existingGpiId", label: "Existing GPI ID", mono: true },
      { key: "existingGpiName", label: "GPI Name", maxW: "160px" },
      { key: "effectiveDate", label: "Eff. Date", mono: true },
      { key: "termedDate", label: "Termed Date", mono: true },
      { key: "reasonCode", label: "Reason Code", center: true, mono: true },
      { key: "agentCode", label: "Agent Code", center: true, mono: true },
      { key: "newGpiId", label: "New GPI ID", mono: true },
      { key: "newGpiName", label: "New GPI Name", maxW: "160px" },
    ],
  },
  RCGCD003W: {
    title: "Preferred Formulary GPI",
    subtitle: "WILDCARD ENTRIES",
    columns: [
      { key: "listName", label: "Pref. Formulary List Name", mono: true },
      { key: "existingGpiId", label: "Existing GPI ID", mono: true },
      { key: "gpiName", label: "GPI Name", maxW: "180px" },
      { key: "msc", label: "MSC", center: true, mono: true },
      { key: "otc", label: "OTC", center: true, mono: true },
      { key: "effectiveDate", label: "From Date", mono: true },
      { key: "termedDate", label: "Thru Date", mono: true },
      { key: "sts", label: "Sts", center: true },
      { key: "newGpiId", label: "New GPI ID", mono: true },
      { key: "newGpiName", label: "New GPI Name", maxW: "220px" },
    ],
  },
  RCGCD010WU: {
    title: "Prior Authorization GPI Lists",
    subtitle: "WILDCARD ENTRIES -- WILDCARDS THAT MAY BE ADDED",
    columns: [
      { key: "listName", label: "Prior Auth GPI List Name", mono: true },
      { key: "existingGpiId", label: "Existing GPI ID", mono: true },
      { key: "gpiName", label: "GPI Name", maxW: "220px" },
      { key: "newGpiId", label: "New GPI ID", mono: true },
      { key: "newGpiName", label: "New GPI Name", maxW: "260px" },
    ],
  },
  RCGCD011W: {
    title: "Pharmacy Network GPI List",
    subtitle: "WILDCARD ENTRIES",
    columns: [
      { key: "listName", label: "GPI List Name", mono: true },
      { key: "existingGpiId", label: "Existing GPI ID", mono: true },
      { key: "gpiName", label: "GPI Name", maxW: "220px" },
      { key: "newGpiId", label: "New GPI ID", mono: true },
      { key: "newGpiName", label: "New GPI Name", maxW: "260px" },
    ],
  },
  RCGCD012: {
    title: "DUR User Override Lists",
    subtitle: "DUR USER OVERRIDE ENTRIES THAT MAY BE IMPACTED",
    columns: [
      { key: "listName", label: "DUR List Name", mono: true },
      { key: "existingGpiId", label: "Existing GPI ID", mono: true },
      { key: "gpiName", label: "GPI Name", maxW: "180px" },
      { key: "msc", label: "DUR Type", center: true, mono: true },
      { key: "effectiveDate", label: "Eff. Date", mono: true },
      { key: "termedDate", label: "Termed Date", mono: true },
      { key: "sts", label: "Sts", center: true },
      { key: "newGpiId", label: "New GPI ID", mono: true },
      { key: "newGpiName", label: "New GPI Name", maxW: "220px" },
    ],
  },
  RCGCD019: {
    title: "GPI Lists",
    subtitle: "GPI LIST ENTRIES THAT MAY BE IMPACTED",
    columns: [
      { key: "listName", label: "GPI List Name", mono: true },
      { key: "existingGpiId", label: "Existing GPI ID", mono: true },
      { key: "gpiName", label: "GPI Name", maxW: "180px" },
      { key: "msc", label: "MSC", center: true, mono: true },
      { key: "effectiveDate", label: "Eff. Date", mono: true },
      { key: "termedDate", label: "Termed Date", mono: true },
      { key: "sts", label: "Sts", center: true },
      { key: "newGpiId", label: "New GPI ID", mono: true },
      { key: "newGpiName", label: "New GPI Name", maxW: "220px" },
    ],
  },
  RCGC1016: {
    title: "Contingent Therapy Schedule",
    subtitle: "CONTINGENT THERAPY ENTRIES THAT MAY BE IMPACTED",
    columns: [
      { key: "listName", label: "Schedule Name", mono: true },
      { key: "existingGpiId", label: "Existing GPI ID", mono: true },
      { key: "gpiName", label: "GPI Name", maxW: "180px" },
      { key: "msc", label: "Step", center: true, mono: true },
      { key: "effectiveDate", label: "Eff. Date", mono: true },
      { key: "termedDate", label: "Termed Date", mono: true },
      { key: "sts", label: "Sts", center: true },
      { key: "newGpiId", label: "New GPI ID", mono: true },
      { key: "newGpiName", label: "New Therapy Name", maxW: "220px" },
    ],
  },
  RCGCD006: {
    title: "MAC List",
    subtitle: "MAC LIST ENTRIES THAT MAY BE IMPACTED",
    columns: [
      { key: "listName", label: "MAC List Name", mono: true },
      { key: "existingGpiId", label: "Existing GPI ID", mono: true },
      { key: "gpiName", label: "GPI Name", maxW: "180px" },
      { key: "msc", label: "Price Src", center: true, mono: true },
      { key: "effectiveDate", label: "Eff. Date", mono: true },
      { key: "termedDate", label: "Termed Date", mono: true },
      { key: "sts", label: "Sts", center: true },
      { key: "newGpiId", label: "New GPI ID", mono: true },
      { key: "newGpiName", label: "New GPI Name", maxW: "220px" },
    ],
  },
  RCGCD018: {
    title: "Multi-Ingredient Compound List",
    subtitle: "MULTI-INGREDIENT COMPOUND ENTRIES THAT MAY BE IMPACTED",
    columns: [
      { key: "listName", label: "Compound List Name", mono: true },
      { key: "existingGpiId", label: "Existing GPI ID", mono: true },
      { key: "gpiName", label: "GPI Name", maxW: "180px" },
      { key: "msc", label: "MSC", center: true, mono: true },
      { key: "effectiveDate", label: "Eff. Date", mono: true },
      { key: "termedDate", label: "Termed Date", mono: true },
      { key: "sts", label: "Sts", center: true },
      { key: "newGpiId", label: "New GPI ID", mono: true },
      { key: "newGpiName", label: "New GPI Name", maxW: "220px" },
    ],
  },
  RCGCD019W: {
    title: "GPI Maintenance List",
    subtitle: "GPI MAINTENANCE LIST ENTRIES THAT MAY BE IMPACTED",
    columns: [
      { key: "listName", label: "GPI List Name", mono: true },
      { key: "existingGpiId", label: "Existing GPI ID", mono: true },
      { key: "gpiName", label: "GPI Name", maxW: "180px" },
      { key: "msc", label: "MSC", center: true, mono: true },
      { key: "effectiveDate", label: "Eff. Date", mono: true },
      { key: "termedDate", label: "Termed Date", mono: true },
      { key: "sts", label: "Sts", center: true },
      { key: "newGpiId", label: "New GPI ID", mono: true },
      { key: "newGpiName", label: "New GPI Name", maxW: "220px" },
    ],
  },
  RCGCD020: {
    title: "Multi-Ingredient Compound List",
    subtitle: "MULTI-INGREDIENT COMPOUND ENTRIES THAT MAY BE IMPACTED",
    columns: [
      { key: "listName", label: "Compound List Name", mono: true },
      { key: "existingGpiId", label: "Existing GPI ID", mono: true },
      { key: "gpiName", label: "GPI Name", maxW: "180px" },
      { key: "msc", label: "MSC", center: true, mono: true },
      { key: "effectiveDate", label: "Eff. Date", mono: true },
      { key: "termedDate", label: "Termed Date", mono: true },
      { key: "sts", label: "Sts", center: true },
      { key: "newGpiId", label: "New GPI ID", mono: true },
      { key: "newGpiName", label: "New GPI Name", maxW: "220px" },
    ],
  },
}

function getSchemaForReport(reportCode: string) {
  // Match the report code to the closest schema family
  for (const prefix of Object.keys(REPORT_SCHEMAS)) {
    if (reportCode.startsWith(prefix)) return REPORT_SCHEMAS[prefix]
  }
  return REPORT_SCHEMAS["RCGCD001"] // fallback
}

// ==================== NDC NAME MAPPING ====================

const NDC_NAME_MAP: Record<string, string> = {
  "67467018300": "Ferric Subsulfate 20% Soln",
  "67467018310": "Ferric Subsulfate 20% Soln 8oz",
  "96525052800": "Ferric Subsulfate Bulk Soln",
  "96525052801": "Ferric Subsulfate Bulk Powder",
  "00065903573": "Restasis 0.05% Eye Emulsion",
  "00065904072": "Restasis 0.1% Eye Emulsion",
  "00591216901": "Niacin 500mg Tab",
  "00591216910": "Niacin 500mg Tab 100ct",
  "63739031210": "Niacin ER 500mg Tab",
  "10135016801": "Iron Polysaccharide 60mg Cap",
  "10135016802": "Iron Polysaccharide 60mg Cap 90ct",
  "00904650806": "Ferrous Fumarate 106mg Cap",
  "00904650860": "Ferrous Fumarate 106mg Cap 60ct",
  "63044045001": "Folic Acid-B12-B6 Tab",
  "00143959201": "Glycopyrrolate 0.4mg/2ml Inj",
  "63323026402": "Glycopyrrolate 0.2mg/ml Inj",
  "00143959205": "Glycopyrrolate 1mg/5ml Inj",
  "00143959220": "Glycopyrrolate 4mg/20ml Inj",
  "55494010030": "Doxylamine-Pyridoxine DR Tab",
  "00641113125": "Morphine Sulfate 2mg/ml Inj",
  "00641113201": "Morphine Sulfate 2mg/ml Vial",
  "00409174211": "Morphine Sulfate PF 2mg/ml",
  "00517117101": "Lisinopril 10mg Tab",
  "00517117110": "Lisinopril 20mg Tab",
  "00378201001": "ACE Inhibitor Combo 5mg",
  "00378201010": "ACE Inhibitor Combo 10mg",
  "00378201020": "ACE Inhibitor Combo 20mg",
}

// ==================== REPORT DATA ====================

type ReportRowGeneric = Record<string, string> & { impactedNdcs: (string | { ndc: string; ndcName: string })[] }

// Helper to convert NDC string array to objects with names
function ndcsWithNames(ndcs: string[]): { ndc: string; ndcName: string }[] {
  return ndcs.map(ndc => ({ ndc, ndcName: NDC_NAME_MAP[ndc] || "Unknown Drug" }))
}

function buildMemberPAData(reportCode: string): ReportRowGeneric[] {
  if (reportCode === "RCGCD002WA") {
    // Records to be Updated / Added - distinct WA data
    return [
      { carrierId: "1656", accountId: "SCO004SRT", groupId: "MGBMBR2", memberId: "MGBMBR2", priorAuthNumber: "PA182", existingGpiId: "84200007302000", existingGpiName: "Ferric Subsulfate Soln", effectiveDate: "1/01/25", termedDate: "12/31/39", reasonCode: "OD", agentCode: "h", newGpiId: "84200007302000", newGpiName: "Ferric Subsulfate Soln", impactedNdcs: ndcsWithNames(["67467018300", "67467018310"]) },
      { carrierId: "1656", accountId: "SCO004SRT", groupId: "MGBMBR2", memberId: "MGBMBR2", priorAuthNumber: "PA182", existingGpiId: "96525052802000", existingGpiName: "Ferric Subsulfate Bulk Soln", effectiveDate: "1/01/25", termedDate: "12/31/39", reasonCode: "OD", agentCode: "h", newGpiId: "96525052802000", newGpiName: "Ferric Subsulfate Bulk Soln", impactedNdcs: ndcsWithNames(["96525052800"]) },
      { carrierId: "1656", accountId: "SCO004SRT", groupId: "MGBMBR2", memberId: "MGBMBR2", priorAuthNumber: "PA182", existingGpiId: "96525052802900", existingGpiName: "Ferric Subsulfate Bulk Powder", effectiveDate: "1/01/25", termedDate: "12/31/39", reasonCode: "OD", agentCode: "h", newGpiId: "96525052802900", newGpiName: "Ferric Subsulfate Bulk Powder", impactedNdcs: ndcsWithNames(["96525052801"]) },
      { carrierId: "1656", accountId: "SCO004SRT", groupId: "MGBMBR2", memberId: "MGBMBR2", priorAuthNumber: "PA182", existingGpiId: "81259905400320", existingGpiName: "Folic Acid-B12-B6-Arginine Tab", effectiveDate: "1/01/25", termedDate: "12/31/39", reasonCode: "OD", agentCode: "h", newGpiId: "81259905400320", newGpiName: "Folic Acid-B12-B6-Arginine Tab", impactedNdcs: ndcsWithNames(["00065903573", "00065904072"]) },
      { carrierId: "BAM", accountId: "BAM", groupId: "BAM", memberId: "AQIKLOHYMC", priorAuthNumber: "0000177", existingGpiId: "103010******", existingGpiName: "Niacin Antihyperlipidemic", effectiveDate: "2/09/11", termedDate: "2/14/22", reasonCode: "OD", agentCode: "@", newGpiId: "39450050******", newGpiName: "Niacin Antihyperlipidemic Tab", impactedNdcs: ndcsWithNames(["00591216901", "00591216910"]) },
      { carrierId: "FLEXCEPT", accountId: "FLEXCEPT_AC", groupId: "GRP_FLX01", memberId: "MBR_FLX1001", priorAuthNumber: "PA002201", existingGpiId: "77************", existingGpiName: "Vitamins", effectiveDate: "7/01/14", termedDate: "12/31/39", reasonCode: "OD", agentCode: "h", newGpiId: "39450050000350", newGpiName: "Niacin Antihyperlipidemic Tab 500mg", impactedNdcs: ndcsWithNames(["00591216901", "63739031210"]) },
      { carrierId: "FLEXCEPT", accountId: "FLEXCEPT_AC", groupId: "GRP_FLX01", memberId: "MBR_FLX1001", priorAuthNumber: "PA002202", existingGpiId: "78************", existingGpiName: "Multivitamins", effectiveDate: "7/01/14", termedDate: "12/31/39", reasonCode: "OD", agentCode: "h", newGpiId: "82992006550330", newGpiName: "Iron Polysacch-FA-B Complex Tab", impactedNdcs: ndcsWithNames(["10135016801", "10135016802"]) },
    ]
  }
  // RCGCD002WT - Termed Records to be Updated
  return [
    { carrierId: "BAM", accountId: "BAM", groupId: "BAM", memberId: "AQIKLOHYMC", priorAuthNumber: "0000177", existingGpiId: "103010******", existingGpiName: "Niacin Antihyperlipidemic", effectiveDate: "2/09/11", termedDate: "2/14/22", reasonCode: "AA", agentCode: "@", newGpiId: "39450050******", newGpiName: "Niacin Antihyperlipidemic Tab", impactedNdcs: ndcsWithNames(["00591216901", "00591216910"]) },
    { carrierId: "HCRGASA", accountId: "SOUTHERN_PA_OR", groupId: "PCC4571_PA88II", memberId: "10020688_PA", priorAuthNumber: "04291882", existingGpiId: "84200007302000", existingGpiName: "Ferric Subsulfate Soln", effectiveDate: "3/31/19", termedDate: "4/01/19", reasonCode: "PA", agentCode: "A", newGpiId: "84200007302000", newGpiName: "Ferric Subsulfate Soln", impactedNdcs: ndcsWithNames(["67467018300"]) },
    { carrierId: "HCRGASA", accountId: "SOUTHERN_PA_OR", groupId: "PCC4571_PA88II", memberId: "10020688_PA", priorAuthNumber: "04291882", existingGpiId: "96525052802000", existingGpiName: "Ferric Subsulfate Bulk Soln", effectiveDate: "3/31/19", termedDate: "4/01/19", reasonCode: "PA", agentCode: "A", newGpiId: "96525052802000", newGpiName: "Ferric Subsulfate Bulk Soln", impactedNdcs: ndcsWithNames(["96525052800"]) },
    { carrierId: "HCRGASA", accountId: "SOUTHERN_PA_OR", groupId: "PCC4571_PA88II", memberId: "10020688_PA", priorAuthNumber: "04291882", existingGpiId: "96525052802900", existingGpiName: "Ferric Subsulfate Bulk Powder", effectiveDate: "3/31/19", termedDate: "4/01/19", reasonCode: "PA", agentCode: "A", newGpiId: "96525052802900", newGpiName: "Ferric Subsulfate Bulk Powder", impactedNdcs: ndcsWithNames(["96525052801"]) },
    { carrierId: "HCRGASA", accountId: "SOUTHERN_PA_OR", groupId: "PCC4571_PA88II", memberId: "10020688_PA", priorAuthNumber: "04291882", existingGpiId: "81259905400320", existingGpiName: "Folic Acid-B12-B6-Arginine Tab", effectiveDate: "3/31/19", termedDate: "4/01/19", reasonCode: "PA", agentCode: "A", newGpiId: "81259905400320", newGpiName: "Folic Acid-B12-B6-Arginine Tab", impactedNdcs: ndcsWithNames(["00065903573"]) },
    { carrierId: "TEST", accountId: "ACC_TEST_1", groupId: "GRP_TEST_1", memberId: "AQIKLOHYMC", priorAuthNumber: "0000177", existingGpiId: "103010******", existingGpiName: "Niacin Antihyperlipidemic", effectiveDate: "2/09/11", termedDate: "2/14/22", reasonCode: "AA", agentCode: "@", newGpiId: "39450050******", newGpiName: "Niacin Antihyperlipidemic Tab", impactedNdcs: ndcsWithNames(["00591216901"]) },
  ]
}

function buildPreferredFormularyData(): ReportRowGeneric[] {
  return [
    // List: APPGL002
    { listName: "APPGL002", existingGpiId: "78135010000140*", gpiName: "B-COMPLEX W/ C-MIN-FE & FOLIC", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "82992008700130*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX", impactedNdcs: ["00904650806", "00904650860"] },
    { listName: "APPGL002", existingGpiId: "78313010000310*", gpiName: "MULTIPLE VITAMINS W/ MINERALS", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "82992006550330*", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-V", impactedNdcs: ["10135016801", "10135016802"] },
    { listName: "APPGL002", existingGpiId: "82991504150330", gpiName: "FOLIC ACID-VIT B12-VIT B6-ARGI", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "81259905400320*", newGpiName: "FOLIC ACID-B12-B6-ARGININE-BL", impactedNdcs: ["63044045001"] },
    // List: BX0PRV001A
    { listName: "BX0PRV001A", existingGpiId: "78135010000140*", gpiName: "B-COMPLEX W/ C-MIN-FE & FOLIC", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "82992008700130*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX", impactedNdcs: ["00904650806"] },
    { listName: "BX0PRV001A", existingGpiId: "78313010000310*", gpiName: "MULTIPLE VITAMINS W/ MINERALS", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "82992006550330*", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-V", impactedNdcs: ["10135016801"] },
    { listName: "BX0PRV001A", existingGpiId: "82991504150330", gpiName: "FOLIC ACID-VIT B12-VIT B6-ARGI", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "81259905400320*", newGpiName: "FOLIC ACID-B12-B6-ARGININE-BL", impactedNdcs: ["63044045001"] },
    // List: BX0PRV001B
    { listName: "BX0PRV001B", existingGpiId: "78135010000140*", gpiName: "B-COMPLEX W/ C-MIN-FE & FOLIC", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "82992008700130*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX", impactedNdcs: ["00904650806"] },
    { listName: "BX0PRV001B", existingGpiId: "78313010000310*", gpiName: "MULTIPLE VITAMINS W/ MINERALS", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "82992006550330*", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-V", impactedNdcs: ["10135016801"] },
    { listName: "BX0PRV001B", existingGpiId: "82991504150330", gpiName: "FOLIC ACID-VIT B12-VIT B6-ARGI", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "81259905400320*", newGpiName: "FOLIC ACID-B12-B6-ARGININE-BL", impactedNdcs: ["63044045001"] },
    // List: GPIALPHA2
    { listName: "GPIALPHA2", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", msc: "*", otc: "*", effectiveDate: "", termedDate: "7/08/16", sts: "F", newGpiId: "84200007302000*", newGpiName: "FERRIC SUBSULFATE SOLN", impactedNdcs: ["67467018300", "67467018310"] },
    { listName: "GPIALPHA2", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", msc: "*", otc: "*", effectiveDate: "", termedDate: "7/08/16", sts: "F", newGpiId: "96525052802000", newGpiName: "FERRIC SUBSULFATE (BULK) SOLN", impactedNdcs: ["96525052800"] },
    { listName: "GPIALPHA2", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", msc: "*", otc: "*", effectiveDate: "", termedDate: "7/08/16", sts: "F", newGpiId: "96525052802900", newGpiName: "FERRIC SUBSULFATE (BULK) POWDE", impactedNdcs: ["96525052801"] },
    { listName: "GPIALPHA2", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", msc: "*", otc: "*", effectiveDate: "", termedDate: "7/08/16", sts: "F", newGpiId: "81259905400320*", newGpiName: "FOLIC ACID-B12-B6-ARGININE-BL", impactedNdcs: ["63044045001"] },
    { listName: "GPIALPHA2", existingGpiId: "823000********", gpiName: "IRON", msc: "*", otc: "*", effectiveDate: "7/08/16", termedDate: "7/08/16", sts: "F", newGpiId: "84200007302000*", newGpiName: "FERRIC SUBSULFATE SOLN", impactedNdcs: ["67467018300"] },
    { listName: "GPIALPHA2", existingGpiId: "823000********", gpiName: "IRON", msc: "*", otc: "*", effectiveDate: "7/08/16", termedDate: "7/08/16", sts: "F", newGpiId: "96525052802000", newGpiName: "FERRIC SUBSULFATE (BULK) SOLN", impactedNdcs: ["96525052800"] },
    { listName: "GPIALPHA2", existingGpiId: "823000********", gpiName: "IRON", msc: "*", otc: "*", effectiveDate: "7/08/16", termedDate: "7/08/16", sts: "F", newGpiId: "96525052802900", newGpiName: "FERRIC SUBSULFATE (BULK) POWDE", impactedNdcs: ["96525052801"] },
    // List: KBW36093
    { listName: "KBW36093", existingGpiId: "49102030002010", gpiName: "GLYCOPYRROLATE INJ 0.2 MG/ML", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "49102030002012", newGpiName: "GLYCOPYRROLATE INJ 0.4 MG/2ML", impactedNdcs: ["00143959201", "63323026402"] },
    { listName: "KBW36093", existingGpiId: "49102030002010", gpiName: "GLYCOPYRROLATE INJ 0.2 MG/ML", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "49102030002013", newGpiName: "GLYCOPYRROLATE INJ 1 MG/5ML (0", impactedNdcs: ["00143959205"] },
    { listName: "KBW36093", existingGpiId: "49102030002010", gpiName: "GLYCOPYRROLATE INJ 0.2 MG/ML", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "49102030002014", newGpiName: "GLYCOPYRROLATE INJ 4 MG/20ML (", impactedNdcs: ["00143959220"] },
    { listName: "KBW36093", existingGpiId: "50309902100420", gpiName: "DOXYLAMINE-PYRIDOXINE TAB CR 1", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "50309902100620", newGpiName: "DOXYLAMINE-PYRIDOXINE TAB DELA", impactedNdcs: ["55494010030"] },
    { listName: "KBW36093", existingGpiId: "65100055102005", gpiName: "MORPHINE SULFATE INJ 2 MG/ML", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "65100055102055", newGpiName: "MORPHINE SULFATE INJ PF 2 MG/M", impactedNdcs: ["00641113125", "00641113201"] },
    { listName: "KBW36093", existingGpiId: "65100055102005", gpiName: "MORPHINE SULFATE INJ 2 MG/ML", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "65100055102057", newGpiName: "MORPHINE SULFATE IV SOLN PF 2", impactedNdcs: ["00409174211"] },
    { listName: "KBW36093", existingGpiId: "77103010000350", gpiName: "NIACIN TAB 500 MG", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TA", impactedNdcs: ["00591216901", "00591216910"] },
    { listName: "KBW36093", existingGpiId: "78135010000340*", gpiName: "B-COMPLEX W/ C-MIN-FE & FOLIC", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "82992008700330*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX", impactedNdcs: ["00904650806"] },
    { listName: "KBW36093", existingGpiId: "82300015102000", gpiName: "FERRIC SUBSULFATE SOLN", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "84200007302000*", newGpiName: "FERRIC SUBSULFATE SOLN", impactedNdcs: ["67467018300"] },
    { listName: "KBW36093", existingGpiId: "82300015102000", gpiName: "FERRIC SUBSULFATE SOLN", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "96525052802000", newGpiName: "FERRIC SUBSULFATE (BULK) SOLN", impactedNdcs: ["96525052800"] },
    { listName: "KBW36093", existingGpiId: "82300015102900", gpiName: "FERRIC SUBSULFATE POWDER", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "96525052802900", newGpiName: "FERRIC SUBSULFATE (BULK) POWDE", impactedNdcs: ["96525052801"] },
    // List: TEST
    { listName: "TEST", existingGpiId: "78135010000140*", gpiName: "B-COMPLEX W/ C-MIN-FE & FOLIC", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "82992008700130*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX", impactedNdcs: ["00904650806"] },
    { listName: "TEST", existingGpiId: "78313010000310*", gpiName: "MULTIPLE VITAMINS W/ MINERALS", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "82992006550330*", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-V", impactedNdcs: ["10135016801"] },
    { listName: "TEST", existingGpiId: "82991504150330", gpiName: "FOLIC ACID-VIT B12-VIT B6-ARGI", msc: "*", otc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "81259905400320*", newGpiName: "FOLIC ACID-B12-B6-ARGININE-BL", impactedNdcs: ["63044045001"] },
    // List: 999TESTJG
    { listName: "999TESTJG", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", otc: "Y", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "82992008700130*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX", impactedNdcs: ["00904650806"] },
    { listName: "999TESTJG", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", otc: "Y", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "82992008700330*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX", impactedNdcs: ["00904650860"] },
    { listName: "999TESTJG", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", otc: "Y", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "F", newGpiId: "82992006550330*", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-V", impactedNdcs: ["10135016801"] },
  ]
}

function buildPriorAuthGPIListData(): ReportRowGeneric[] {
  // RCGCD010WU - Prior Authorization GPI Lists (Wildcards That May Be Added)
  return [
    // List: KPAGI5
    { listName: "KPAGI5", existingGpiId: "77************", gpiName: "VITAMINS", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TAB 500 MG", impactedNdcs: ["00591216901", "00591216910"] },
    // List: MEDLIMIT
    { listName: "MEDLIMIT", existingGpiId: "65100055102005", gpiName: "MORPHINE SULFATE INJ 2 MG/ML", newGpiId: "65100055102055", newGpiName: "MORPHINE SULFATE INJ PF 2 MG/ML", impactedNdcs: ["00641113125", "00641113201"] },
    { listName: "MEDLIMIT", existingGpiId: "65100055102005", gpiName: "MORPHINE SULFATE INJ 2 MG/ML", newGpiId: "65100055102057", newGpiName: "MORPHINE SULFATE IV SOLN PF 2 MG/ML", impactedNdcs: ["00409174211"] },
    // List: OWCALL
    { listName: "OWCALL", existingGpiId: "77************", gpiName: "VITAMINS", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TAB 500 MG", impactedNdcs: ["00591216901", "00591216910"] },
    { listName: "OWCALL", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700130*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU CAP 106-1 MG", impactedNdcs: ["00904650806", "00904650860"] },
    { listName: "OWCALL", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700330*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU TAB 106-1 MG", impactedNdcs: ["00904650806"] },
    { listName: "OWCALL", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992006550330*", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-VIT C-E & MINERALS TAB 60-1 MG", impactedNdcs: ["10135016801", "10135016802"] },
    { listName: "OWCALL", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", newGpiId: "84200007302000*", newGpiName: "FERRIC SUBSULFATE SOLN", impactedNdcs: ["67467018300", "67467018310"] },
    { listName: "OWCALL", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", newGpiId: "96525052802000", newGpiName: "FERRIC SUBSULFATE (BULK) SOLN", impactedNdcs: ["96525052800"] },
    { listName: "OWCALL", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", newGpiId: "96525052802900", newGpiName: "FERRIC SUBSULFATE (BULK) POWDER", impactedNdcs: ["96525052801"] },
    { listName: "OWCALL", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", newGpiId: "81259905400320*", newGpiName: "FOLIC ACID-B12-B6-ARGININE-BLACK PEPPER TAB", impactedNdcs: ["63044045001"] },
    // List: TWMEDLIMIT
    { listName: "TWMEDLIMIT", existingGpiId: "65100055102005", gpiName: "MORPHINE SULFATE INJ 2 MG/ML", newGpiId: "65100055102055", newGpiName: "MORPHINE SULFATE INJ PF 2 MG/ML", impactedNdcs: ["00641113125"] },
    { listName: "TWMEDLIMIT", existingGpiId: "65100055102005", gpiName: "MORPHINE SULFATE INJ 2 MG/ML", newGpiId: "65100055102057", newGpiName: "MORPHINE SULFATE IV SOLN PF 2 MG/ML", impactedNdcs: ["00409174211"] },
  ]
}

function buildPharmacyNetworkGPIData(): ReportRowGeneric[] {
  // RCGCD011W - Pharmacy Network GPI List (Wildcard Entries)
  return [
    // List: *9CWORLD
    { listName: "*9CWORLD", existingGpiId: "77************", gpiName: "VITAMINS", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TAB 500 MG", impactedNdcs: ["00591216901"] },
    { listName: "*9CWORLD", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992006550330*", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-VIT C-E & MINERALS TAB 60-1 MG", impactedNdcs: ["10135016801"] },
    { listName: "*9CWORLD", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700130*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU CAP 106-1 MG", impactedNdcs: ["00904650806"] },
    { listName: "*9CWORLD", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700330*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU TAB 106-1 MG", impactedNdcs: ["00904650806"] },
    { listName: "*9CWORLD", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", newGpiId: "81259905400320*", newGpiName: "FOLIC ACID-B12-B6-ARGININE-BLACK PEPPER TAB", impactedNdcs: ["63044045001"] },
    { listName: "*9CWORLD", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", newGpiId: "84200007302000*", newGpiName: "FERRIC SUBSULFATE SOLN", impactedNdcs: ["67467018300"] },
    { listName: "*9CWORLD", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", newGpiId: "96525052802000", newGpiName: "FERRIC SUBSULFATE (BULK) SOLN", impactedNdcs: ["96525052800"] },
    { listName: "*9CWORLD", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", newGpiId: "96525052802900", newGpiName: "FERRIC SUBSULFATE (BULK) POWDER", impactedNdcs: ["96525052801"] },
    // List: *9CWORLD 2
    { listName: "*9CWORLD 2", existingGpiId: "77************", gpiName: "VITAMINS", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TAB 500 MG", impactedNdcs: ["00591216901"] },
    { listName: "*9CWORLD 2", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992006550330*", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-VIT C-E & MINERALS TAB 60-1 MG", impactedNdcs: ["10135016801"] },
    { listName: "*9CWORLD 2", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700130*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU CAP 106-1 MG", impactedNdcs: ["00904650806"] },
    { listName: "*9CWORLD 2", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700330*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU TAB 106-1 MG", impactedNdcs: ["00904650806"] },
    { listName: "*9CWORLD 2", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", newGpiId: "81259905400320*", newGpiName: "FOLIC ACID-B12-B6-ARGININE-BLACK PEPPER TAB", impactedNdcs: ["63044045001"] },
    { listName: "*9CWORLD 2", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", newGpiId: "84200007302000*", newGpiName: "FERRIC SUBSULFATE SOLN", impactedNdcs: ["67467018300"] },
    { listName: "*9CWORLD 2", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", newGpiId: "96525052802000", newGpiName: "FERRIC SUBSULFATE (BULK) SOLN", impactedNdcs: ["96525052800"] },
    { listName: "*9CWORLD 2", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", newGpiId: "96525052802900", newGpiName: "FERRIC SUBSULFATE (BULK) POWDER", impactedNdcs: ["96525052801"] },
    // List: NTGPIL2
    { listName: "NTGPIL2", existingGpiId: "77************", gpiName: "VITAMINS", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TAB 500 MG", impactedNdcs: ["00591216901"] },
    // List: PNG001
    { listName: "PNG001", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992006550330*", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-VIT C-E & MINERALS TAB 60-1 MG", impactedNdcs: ["10135016801"] },
    { listName: "PNG001", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700130*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU CAP 106-1 MG", impactedNdcs: ["00904650806"] },
    { listName: "PNG001", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700330*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU TAB 106-1 MG", impactedNdcs: ["00904650806"] },
    // List: PNG001A
    { listName: "PNG001A", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992006550330*", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-VIT C-E & MINERALS TAB 60-1 MG", impactedNdcs: ["10135016801"] },
    { listName: "PNG001A", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700130*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU CAP 106-1 MG", impactedNdcs: ["00904650806"] },
    { listName: "PNG001A", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700330*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU TAB 106-1 MG", impactedNdcs: ["00904650806"] },
    // List: PNG002
    { listName: "PNG002", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992006550330*", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-VIT C-E & MINERALS TAB 60-1 MG", impactedNdcs: ["10135016801"] },
    { listName: "PNG002", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700130*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU CAP 106-1 MG", impactedNdcs: ["00904650806"] },
    { listName: "PNG002", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700330*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU TAB 106-1 MG", impactedNdcs: ["00904650806"] },
    // List: PNG002A
    { listName: "PNG002A", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992006550330*", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-VIT C-E & MINERALS TAB 60-1 MG", impactedNdcs: ["10135016801"] },
    { listName: "PNG002A", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700130*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU CAP 106-1 MG", impactedNdcs: ["00904650806"] },
    { listName: "PNG002A", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700330*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU TAB 106-1 MG", impactedNdcs: ["00904650806"] },
    // List: PNG003
    { listName: "PNG003", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992006550330*", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-VIT C-E & MINERALS TAB 60-1 MG", impactedNdcs: ["10135016801"] },
    { listName: "PNG003", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700130*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU CAP 106-1 MG", impactedNdcs: ["00904650806"] },
    { listName: "PNG003", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700330*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU TAB 106-1 MG", impactedNdcs: ["00904650806"] },
    // List: PNG003A
    { listName: "PNG003A", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992006550330*", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-VIT C-E & MINERALS TAB 60-1 MG", impactedNdcs: ["10135016801"] },
    { listName: "PNG003A", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700130*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU CAP 106-1 MG", impactedNdcs: ["00904650806"] },
    { listName: "PNG003A", existingGpiId: "78************", gpiName: "MULTIVITAMINS", newGpiId: "82992008700330*", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU TAB 106-1 MG", impactedNdcs: ["00904650806"] },
    // List: SPPUHCEI
    { listName: "SPPUHCEI", existingGpiId: "83100020202035", gpiName: "HEPARIN SODIUM (PORCINE) INJ", newGpiId: "83100020202034", newGpiName: "HEPARIN SODIUM (PORCINE) PF INJ 5000 UNIT/0.5ML", impactedNdcs: ["63323054002"] },
    // List: TWTEST
    { listName: "TWTEST", existingGpiId: "74200010102005", gpiName: "ATRACURIUM BESYLATE IV SOLN", newGpiId: "74200010102010", newGpiName: "ATRACURIUM BESYLATE PRESERVATIVE FREE (PF) IV SOLN 50 MG/5ML", impactedNdcs: ["00143967205"] },
    { listName: "TWTEST", existingGpiId: "74200010102005", gpiName: "ATRACURIUM BESYLATE IV SOLN", newGpiId: "74200010102020", newGpiName: "ATRACURIUM BESYLATE IV SOLN 100 MG/10ML", impactedNdcs: ["00143967210"] },
    // List: 373376NG02
    { listName: "373376NG02", existingGpiId: "77************", gpiName: "VITAMINS", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TAB 500 MG", impactedNdcs: ["00591216901"] },
  ]
}

function buildReportData(reportCode: string): ReportRowGeneric[] {
  // Return report-specific data for Member Prior Authorization
  if (reportCode === "RCGCD002WA" || reportCode === "RCGCD002WT") {
    return buildMemberPAData(reportCode)
  }

  // Return report-specific data for Preferred Formulary GPI
  if (reportCode === "RCGCD003W") {
    return buildPreferredFormularyData()
  }

  // Return report-specific data for Prior Authorization GPI Lists
  if (reportCode === "RCGCD010WU") {
    return buildPriorAuthGPIListData()
  }

  // Return report-specific data for Pharmacy Network GPI List
  if (reportCode === "RCGCD011W") {
    return buildPharmacyNetworkGPIData()
  }

  // base data reused across other report types
  const baseRows: ReportRowGeneric[] = [
    { listName: "*AAAAAAAAA", existingGpiId: "66109902200320", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "11/11/02", termedDate: "", sts: "y", newGpiId: "66109902200620", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 50-0.2 MG", impactedNdcs: ["00025151131", "00025151161", "00591345530"] },
    { listName: "*AAAAAAAAA", existingGpiId: "66109902200330", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "11/11/02", termedDate: "", sts: "y", newGpiId: "66109902200630", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 75-0.2 MG", impactedNdcs: ["00025152131", "00025152161"] },
    { listName: "*BNSCMS", existingGpiId: "66109902200320", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "11/11/02", termedDate: "", sts: "y", newGpiId: "66109902200620", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 50-0.2 MG", impactedNdcs: ["00025151131", "00025151161"] },
    { listName: "*BNSCMS", existingGpiId: "66109902200330", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "11/11/02", termedDate: "", sts: "y", newGpiId: "66109902200630", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 75-0.2 MG", impactedNdcs: ["00025152131"] },
    { listName: "A-CATAST", existingGpiId: "77************", gpiName: "VITAMINS", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "R", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TAB 500 MG", impactedNdcs: ["00591216901", "00591216910", "54569614600", "63739031210"] },
    { listName: "A-CATAST", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "R", newGpiId: "82992006550330", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-VIT C-E & MINERALS TAB 60-1 MG", impactedNdcs: ["10135016801", "10135016802", "63044045001"] },
    { listName: "A-CATAST", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "R", newGpiId: "82992008700130", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU CAP 106-1 MG", impactedNdcs: ["00904650806", "00904650860"] },
    { listName: "A-CATAST", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "P", newGpiId: "84200007302000", newGpiName: "FERRIC SUBSULFATE SOLN", impactedNdcs: ["67467018300", "67467018310"] },
    { listName: "A-CATAST", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "P", newGpiId: "96525052802000", newGpiName: "FERRIC SUBSULFATE (BULK) SOLN", impactedNdcs: ["96525052800"] },
    { listName: "A-CATAST", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "P", newGpiId: "96525052802900", newGpiName: "FERRIC SUBSULFATE (BULK) POWDER", impactedNdcs: ["96525052801"] },
    { listName: "AFSTEST01", existingGpiId: "49102030002010", gpiName: "GLYCOPYRROLATE INJ 0.2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "49102030002012", newGpiName: "GLYCOPYRROLATE INJ 0.4 MG/2ML (0.2 MG/ML)", impactedNdcs: ["00143959201", "63323026402"] },
    { listName: "AFSTEST01", existingGpiId: "49102030002010", gpiName: "GLYCOPYRROLATE INJ 0.2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "49102030002013", newGpiName: "GLYCOPYRROLATE INJ 1 MG/5ML (0.2 MG/ML)", impactedNdcs: ["00143959205", "63323026405"] },
    { listName: "AFSTEST01", existingGpiId: "49102030002010", gpiName: "GLYCOPYRROLATE INJ 0.2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "49102030002014", newGpiName: "GLYCOPYRROLATE INJ 4 MG/20ML (0.2 MG/ML)", impactedNdcs: ["00143959220"] },
    { listName: "AFSTEST01", existingGpiId: "65100055102005", gpiName: "MORPHINE SULFATE INJ 2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "65100055102055", newGpiName: "MORPHINE SULFATE INJ PF 2 MG/ML", impactedNdcs: ["00641113125", "00641113201", "10019022701"] },
    { listName: "AFSTEST01", existingGpiId: "65100055102005", gpiName: "MORPHINE SULFATE INJ 2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "65100055102057", newGpiName: "MORPHINE SULFATE IV SOLN PF 2 MG/ML", impactedNdcs: ["00409174211", "00641114001"] },
    { listName: "AFSTEST01", existingGpiId: "66109902200320", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "2/12/02", termedDate: "", sts: "F", newGpiId: "66109902200620", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 50-0.2 MG", impactedNdcs: ["00025151131", "00025151161", "00591345530"] },
    { listName: "AFSTEST01", existingGpiId: "66109902200330", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "2/12/02", termedDate: "", sts: "F", newGpiId: "66109902200630", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 75-0.2 MG", impactedNdcs: ["00025152131", "00025152161"] },
    { listName: "AFSTEST01", existingGpiId: "74200010102005", gpiName: "ATRACURIUM BESYLATE IV SOLN", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "74200010102010", newGpiName: "ATRACURIUM BESYLATE PF IV SOLN 50 MG/5ML", impactedNdcs: ["00409614302", "00409614322"] },
    { listName: "AFSTEST01", existingGpiId: "77************", gpiName: "VITAMINS", msc: "*", effectiveDate: "5/06/98", termedDate: "", sts: "F", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TAB 500 MG", impactedNdcs: ["00591216901", "00591216910", "54569614600"] },
    { listName: "COFBM1", existingGpiId: "49102030002010", gpiName: "GLYCOPYRROLATE INJ 0.2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "49102030002012", newGpiName: "GLYCOPYRROLATE INJ 0.4 MG/2ML (0.2 MG/ML)", impactedNdcs: ["00143959201", "63323026402"] },
    { listName: "COFBM1", existingGpiId: "65100055102005", gpiName: "MORPHINE SULFATE INJ 2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "65100055102055", newGpiName: "MORPHINE SULFATE INJ PF 2 MG/ML", impactedNdcs: ["00641113125", "00641113201"] },
    { listName: "COFBM1", existingGpiId: "66109902200320", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "2/12/02", termedDate: "", sts: "F", newGpiId: "66109902200620", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 50-0.2 MG", impactedNdcs: ["00025151131", "00025151161"] },
    { listName: "COFBM1", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", msc: "*", effectiveDate: "9/27/99", termedDate: "", sts: "F", newGpiId: "84200007302000", newGpiName: "FERRIC SUBSULFATE SOLN", impactedNdcs: ["67467018300"] },
    { listName: "BIMCT01", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "1/10/10", termedDate: "12/31/39", sts: "P", newGpiId: "84200007302000", newGpiName: "FERRIC SUBSULFATE SOLN", impactedNdcs: ["67467018300", "67467018310"] },
    { listName: "BIMCT01", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "1/10/10", termedDate: "12/31/39", sts: "P", newGpiId: "96525052802000", newGpiName: "FERRIC SUBSULFATE (BULK) SOLN", impactedNdcs: ["96525052800"] },
    { listName: "BIMCT01", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "1/10/10", termedDate: "12/31/39", sts: "P", newGpiId: "96525052802900", newGpiName: "FERRIC SUBSULFATE (BULK) POWDER", impactedNdcs: ["96525052801"] },
    { listName: "BWTEST", existingGpiId: "66109902200320", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "2/11/04", termedDate: "", sts: "R", newGpiId: "66109902200620", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 50-0.2 MG", impactedNdcs: ["00025151131", "00025151161", "00591345530"] },
    { listName: "BWTEST", existingGpiId: "66109902200330", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "2/11/04", termedDate: "", sts: "R", newGpiId: "66109902200630", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 75-0.2 MG", impactedNdcs: ["00025152131"] },
    { listName: "EROS", existingGpiId: "77************", gpiName: "VITAMINS", msc: "*", effectiveDate: "5/06/98", termedDate: "", sts: "F", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TAB 500 MG", impactedNdcs: ["00591216901", "00591216910"] },
    { listName: "EROS", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", msc: "*", effectiveDate: "9/27/99", termedDate: "", sts: "F", newGpiId: "84200007302000", newGpiName: "FERRIC SUBSULFATE SOLN", impactedNdcs: ["67467018300"] },
    { listName: "EROS", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", msc: "*", effectiveDate: "9/27/99", termedDate: "", sts: "F", newGpiId: "96525052802000", newGpiName: "FERRIC SUBSULFATE (BULK) SOLN", impactedNdcs: ["96525052800"] },
    { listName: "EVU", existingGpiId: "66109902200320", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "5/03/04", termedDate: "", sts: "F", newGpiId: "66109902200620", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 50-0.2 MG", impactedNdcs: ["00025151131", "00025151161"] },
    { listName: "EVU", existingGpiId: "66109902200330", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "5/03/04", termedDate: "", sts: "F", newGpiId: "66109902200630", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 75-0.2 MG", impactedNdcs: ["00025152131"] },
    { listName: "FLEXCEPT", existingGpiId: "77************", gpiName: "VITAMINS", msc: "*", effectiveDate: "7/01/14", termedDate: "12/31/39", sts: "P", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TAB 500 MG", impactedNdcs: ["00591216901", "63739031210"] },
    { listName: "FLEXCEPT", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", effectiveDate: "7/01/14", termedDate: "12/31/39", sts: "P", newGpiId: "82992006550330", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-VIT C-E & MINERALS TAB 60-1 MG", impactedNdcs: ["10135016801", "10135016802"] },
    { listName: "GAMPAQLL", existingGpiId: "65100055107415", gpiName: "MORPHINE SULFATE TAB CR 15 MG", msc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "P", newGpiId: "65100055100415", newGpiName: "MORPHINE SULFATE TAB ER 15 MG", impactedNdcs: ["00034515240", "00034515515", "00591356060"] },
    { listName: "GAMPAQLL", existingGpiId: "65100055107430", gpiName: "MORPHINE SULFATE TAB CR 30 MG", msc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "P", newGpiId: "65100055100432", newGpiName: "MORPHINE SULFATE TAB ER 30 MG", impactedNdcs: ["00034515530", "00591355830", "59011043020"] },
    { listName: "GAMPAQLL", existingGpiId: "65100055107460", gpiName: "MORPHINE SULFATE TAB CR 100 MG", msc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "P", newGpiId: "65100055100460", newGpiName: "MORPHINE SULFATE TAB ER 100 MG", impactedNdcs: ["00034515550", "00591355960"] },
    { listName: "GAMPAQLL", existingGpiId: "65100055107480", gpiName: "MORPHINE SULFATE TAB CR 200 MG", msc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "P", newGpiId: "65100055100480", newGpiName: "MORPHINE SULFATE TAB ER 200 MG", impactedNdcs: ["00034515560"] },
  ]
  return baseRows
}

// ==================== HELPERS ====================

function getMaxDate(fromDate: string): string {
  if (!fromDate) return ""
  const d = new Date(fromDate)
  d.setFullYear(d.getFullYear() + 10)
  return d.toISOString().split("T")[0]
}

function validateDateRange(from: string, thru: string): string | null {
  if (!from || !thru) return null
  const fromDate = new Date(from)
  const thruDate = new Date(thru)
  if (thruDate < fromDate) return "Through date must be after From date"
  const diff = thruDate.getFullYear() - fromDate.getFullYear()
  const monthDiff = thruDate.getMonth() - fromDate.getMonth()
  const dayDiff = thruDate.getDate() - fromDate.getDate()
  const totalYears = diff + monthDiff / 12 + dayDiff / 365
  if (totalYears > 10) return "Date range cannot exceed 10 years"
  return null
}

const STS_COLORS: Record<string, string> = {
  F: "text-[#0C55B8]",
  R: "text-[#EF4444]",
  P: "text-[#F59E0B]",
  N: "text-[#007000]",
  y: "text-[#007000]",
  a: "text-[#0C55B8]",
  C: "text-orange-600",
  G: "text-emerald-600",
  z: "text-[#0C55B8]",
}

// ==================== INLINE REPORT VIEWER ====================

function InlineReportViewer({
  reportCode,
  application,
  listIdFrom,
  listIdThru,
  carrierIdFrom,
  carrierIdThru,
  onClose,
}: {
  reportCode: string
  application: string
  listIdFrom: string
  listIdThru: string
  carrierIdFrom: string
  carrierIdThru: string
  onClose: () => void
}) {
  const schema = useMemo(() => getSchemaForReport(reportCode), [reportCode])
  const allRows = useMemo(() => buildReportData(reportCode), [reportCode])

  // Column filters - dynamic based on schema
  const emptyFilters = useMemo(() => {
    const f: Record<string, string> = {}
    for (const col of schema.columns) f[col.key] = ""
    f["ndc"] = ""
    return f
  }, [schema])
  const [filters, setFilters] = useState<Record<string, string>>(emptyFilters)

  // Expanded NDC rows
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set())

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const ROWS_PER_PAGE = 25

  const toggleExpand = (idx: number) => {
    setExpandedRows((prev) => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      return next
    })
  }

  const updateFilter = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setCurrentPage(1)
  }

  const filteredRows = useMemo(() => {
    return allRows.filter((row) => {
      for (const col of schema.columns) {
        const fv = filters[col.key]
        if (fv && !(row[col.key] || "").toLowerCase().includes(fv.toLowerCase())) return false
      }
      if (filters.ndc && !row.impactedNdcs.some((n) => {
      const ndcVal = typeof n === "string" ? n : n.ndc
      return ndcVal.includes(filters.ndc)
    })) return false
      return true
    })
  }, [allRows, filters, schema])

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / ROWS_PER_PAGE))
  const paginatedRows = filteredRows.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  )

  const now = new Date()
  const timestamp = `${now.toLocaleDateString("en-US", { timeZone: "UTC" })} ${now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "UTC" })}`
  const totalNdcs = filteredRows.reduce((acc, r) => acc + r.impactedNdcs.length, 0)
  const isMemberPA = reportCode.startsWith("RCGCD002")
  const isFormulary = reportCode.startsWith("RCGCD003")
  const isPriorAuthGPI = reportCode.startsWith("RCGCD010")
  const isNetworkGPI = reportCode.startsWith("RCGCD011")
  const hasGroupSubtotals = isMemberPA || isFormulary || isPriorAuthGPI || isNetworkGPI
  const firstColKey = schema.columns[0]?.key || "listName"
  const uniqueLists = new Set(filteredRows.map((r) => r[firstColKey])).size
  const groupLabel = isMemberPA ? "Carriers" : "Lists"

  // Compute per-group subtotals for Member PA and Formulary reports
  const groupSubtotals = useMemo(() => {
    if (!hasGroupSubtotals) return new Map<string, number>()
    const map = new Map<string, number>()
    for (const row of filteredRows) {
      const key = row[firstColKey] || ""
      map.set(key, (map.get(key) || 0) + 1)
    }
    return map
  }, [filteredRows, hasGroupSubtotals, firstColKey])

  const hasActiveFilters = Object.values(filters).some((v) => v !== "")

  const handlePrint = () => {
    const el = document.getElementById("printable-report")
    if (!el) return
    const printWindow = window.open("", "_blank")
    if (!printWindow) return
    printWindow.document.write(`<!DOCTYPE html><html><head><title>${reportCode} - ${schema.title}</title><style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 16px; color: #0F172A; font-size: 11px; }
      table { width: 100%; border-collapse: collapse; }
      th, td { padding: 4px 8px; text-align: left; border-bottom: 1px solid #E2E8F0; }
      th { background: #F3F4F6; font-weight: 700; font-size: 10px; text-transform: uppercase; }
      .header-bar { background: #0F172A; color: white; padding: 12px 16px; border-radius: 4px; margin-bottom: 12px; }
      .header-bar .badge { background: #007000; color: white; padding: 2px 10px; border-radius: 4px; font-weight: 700; font-size: 12px; }
      .stats { display: flex; gap: 24px; margin-bottom: 12px; font-size: 11px; padding: 8px 0; border-bottom: 1px solid #E2E8F0; }
      .ndc-row { background: #EFF6FF; }
      .ndc-badge { display: inline-block; border: 1px solid #E2E8F0; border-radius: 3px; padding: 1px 6px; margin: 1px 3px; font-family: monospace; font-size: 10px; }
      @media print { body { padding: 0; } }
    </style></head><body>`)
    printWindow.document.write(el.innerHTML)
    printWindow.document.write("</body></html>")
    printWindow.document.close()
    printWindow.focus()
    printWindow.print()
    printWindow.close()
  }

  return (
    <Card className="border-2 border-[#007000]/30">
      <CardContent className="p-0" id="printable-report">
        {/* Report header bar */}
        <div className="bg-[#0F172A] text-white p-4 rounded-t-lg header-bar">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Badge className="bg-[#007000] text-white hover:bg-[#007000] text-sm px-3 py-1">
                {reportCode}
              </Badge>
              <span className="text-sm font-medium">{schema.title}</span>
              <span className="text-xs text-gray-400">|</span>
              <span className="text-xs text-gray-400">{application}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400 font-mono">{timestamp}</span>
              <Button
                variant="outline"
                size="sm"
                className="h-8 border-gray-600 text-gray-300 hover:text-white hover:bg-white/10"
                onClick={handlePrint}
              >
                <Printer className="h-3.5 w-3.5 mr-1" />
                Print
              </Button>
              <Button
                size="sm"
                className="h-8 bg-[#002677] hover:bg-[#001B5E] text-white"
                onClick={() => toast.success(`Exporting ${reportCode}...`)}
              >
                <Download className="h-3.5 w-3.5 mr-1" />
                Export
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 border-gray-600 text-gray-300 hover:text-white hover:bg-white/10"
                onClick={onClose}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
          <div className="flex justify-between mt-2 text-xs font-mono text-gray-400">
            <span>{schema.subtitle}</span>
            <span>{isMemberPA ? `From Carrier ID: ${carrierIdFrom || "BEGINNING"} To Carrier ID: ${carrierIdThru || "END"}` : `From: ${listIdFrom || "BEGINNING"} \u2022 To: ${listIdThru || "END"}`}</span>
          </div>
        </div>

        {/* Stats strip */}
        <div className="flex items-center gap-6 px-4 py-2.5 bg-secondary/60 border-b border-border text-xs">
          <span className="font-semibold text-foreground">{filteredRows.length} Records</span>
          <span className="text-muted-foreground">{uniqueLists} {groupLabel}</span>
          <span className="text-muted-foreground">{isMemberPA ? `${filteredRows.length} Prior Authorizations` : isFormulary ? `${filteredRows.length} Formulary GPIs` : isPriorAuthGPI ? `${filteredRows.length} PA GPIs` : isNetworkGPI ? `${filteredRows.length} Network GPIs` : `${totalNdcs} Impacted NDCs`}</span>
          {hasActiveFilters && (
            <button
              onClick={() => setFilters({ ...emptyFilters })}
              className="ml-auto text-[#0C55B8] hover:underline font-medium"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* Scrollable table */}
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead>
              {/* Column labels - dynamic from schema */}
              <tr className="bg-secondary border-b border-border">
                <th className="px-2 py-2 text-left text-[11px] font-bold text-foreground whitespace-nowrap w-8"></th>
                {schema.columns.map((col) => (
                  <th key={col.key} className={`px-2 py-2 text-[11px] font-bold text-foreground whitespace-nowrap ${col.center ? "text-center w-12" : "text-left"}`}>
                    {col.label}
                  </th>
                ))}
                <th className="px-2 py-2 text-center text-[11px] font-bold text-foreground whitespace-nowrap">NDCs</th>
              </tr>
              {/* Filter row - dynamic from schema */}
              <tr className="bg-secondary/40 border-b-2 border-border">
                <td className="px-2 py-1">
                  <Filter className="h-3 w-3 text-muted-foreground" />
                </td>
                {schema.columns.map((col) => (
                  <td key={col.key} className="px-1 py-1">
                    <Input
                      className={`h-6 text-[11px] px-1.5 rounded ${col.center ? "w-10" : ""}`}
                      placeholder="Filter..."
                      value={filters[col.key] || ""}
                      onChange={(e) => updateFilter(col.key, e.target.value)}
                    />
                  </td>
                ))}
                <td className="px-1 py-1">
                  <Input className="h-6 text-[11px] px-1.5 rounded w-20" placeholder="NDC..." value={filters.ndc} onChange={(e) => updateFilter("ndc", e.target.value)} />
                </td>
              </tr>
            </thead>
            <tbody>
              {paginatedRows.length === 0 ? (
                <tr>
                  <td colSpan={schema.columns.length + 2} className="px-4 py-8 text-center text-sm text-muted-foreground">
                    No records match the current filters.
                  </td>
                </tr>
              ) : (
                paginatedRows.flatMap((row, idx) => {
                  const globalIdx = (currentPage - 1) * ROWS_PER_PAGE + idx
                  const isExpanded = expandedRows.has(globalIdx)
                  const prevRow = idx > 0 ? paginatedRows[idx - 1] : null
                  const isNewGroup = !prevRow || prevRow[firstColKey] !== row[firstColKey]
                  const nextRow = idx < paginatedRows.length - 1 ? paginatedRows[idx + 1] : null
                  const isLastInGroup = !nextRow || nextRow[firstColKey] !== row[firstColKey]
                  const rows: React.ReactNode[] = []

                  if (isNewGroup && idx !== 0 && !hasGroupSubtotals) {
                    rows.push(
                      <tr key={`sep-${globalIdx}`}><td colSpan={schema.columns.length + 2} className="h-[2px] bg-[#007000]/20" /></tr>
                    )
                  }

                  rows.push(
                    <tr key={`row-${globalIdx}`} className={`border-b border-border/50 hover:bg-blue-50/40 transition-colors cursor-pointer ${isNewGroup ? "bg-secondary/20" : ""}`} onClick={() => toggleExpand(globalIdx)}>
                      <td className="px-2 py-1.5 text-center">
                        <button className="text-muted-foreground hover:text-foreground">
                          {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                        </button>
                      </td>
                      {schema.columns.map((col, ci) => {
                        const val = row[col.key] || ""
                        const isFirst = ci === 0
                        const isSts = col.key === "sts" || col.key === "reasonCode" || col.key === "agentCode"
                        const isNewGpi = col.key === "newGpiId"
                        return (
                          <td
                            key={col.key}
                            className={`px-2 py-1.5 whitespace-nowrap ${col.center ? "text-center" : ""} ${col.mono ? "font-mono" : ""} ${col.maxW ? `max-w-[${col.maxW}] truncate` : ""} ${isFirst && isNewGroup ? "font-semibold" : ""} ${isSts ? "" : isNewGpi ? "text-[#0C55B8] font-semibold" : "text-foreground"}`}
                            title={col.maxW ? val : undefined}
                          >
                            {isFirst ? (isNewGroup ? val : "") : isSts ? (
                              <span className={`font-bold ${STS_COLORS[val] || "text-foreground"}`}>{val}</span>
                            ) : val}
                          </td>
                        )
                      })}
                      <td className="px-2 py-1.5 text-center">
                        <Badge variant="outline" className="text-[10px] font-mono px-1.5">{row.impactedNdcs.length}</Badge>
                      </td>
                    </tr>
                  )

                  if (isExpanded) {
                    rows.push(
                      <tr key={`ndc-${globalIdx}`} className="bg-blue-50/60">
                        <td></td>
                        <td colSpan={schema.columns.length + 1} className="px-3 py-2">
                          <div className="flex items-start gap-3">
                            <span className="text-[11px] font-semibold text-muted-foreground whitespace-nowrap pt-0.5">Impacted NDCs:</span>
                            <div className="flex flex-wrap gap-x-4 gap-y-1">
                              {row.impactedNdcs.map((item) => {
                                const ndc = typeof item === "string" ? item : item.ndc
                                const ndcName = typeof item === "string" ? (NDC_NAME_MAP[item] || "") : item.ndcName
                                return (
                                  <div key={ndc} className="flex items-center gap-1.5">
                                    <Badge variant="outline" className="font-mono text-[11px] bg-white border-border px-2 py-0.5">{ndc}</Badge>
                                    {ndcName && <span className="text-[10px] text-muted-foreground">{ndcName}</span>}
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )
                  }

                  // Add subtotal for the last row of a group
                  if (hasGroupSubtotals && isLastInGroup) {
                    const currentGroup = row[firstColKey]
                    const subtotal = groupSubtotals.get(currentGroup) || 0
                    const subtotalLabel = isMemberPA
                      ? <>Carrier <span className="font-mono font-bold">{currentGroup}</span> Number of Prior Authorizations</>
                      : isPriorAuthGPI
                      ? <>Number of Prior Authorization GPIs for <span className="font-mono font-bold">{currentGroup}</span></>
                      : isNetworkGPI
                      ? <>Number of GPI for List <span className="font-mono font-bold">{currentGroup}</span></>
                      : <>Number of Preferred Formulary GPIs for <span className="font-mono font-bold">{currentGroup}</span></>
                    rows.push(
                      <tr key={`subtotal-end-${globalIdx}`} className="bg-[#F59E0B]/5 border-b-2 border-[#F59E0B]/30">
                        <td></td>
                        <td colSpan={schema.columns.length + 1} className="px-3 py-2 text-xs font-semibold text-foreground">
                          {subtotalLabel}
                          <span className="ml-3 font-mono font-bold text-[#0C55B8]">{subtotal}</span>
                        </td>
                      </tr>
                    )
                  }

                  return rows
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Grand total for Member PA / Formulary reports */}
        {hasGroupSubtotals && filteredRows.length > 0 && (
          <div className="flex items-center gap-3 px-4 py-2.5 bg-[#0C55B8]/5 border-t-2 border-[#0C55B8]/30">
            <span className="text-xs font-bold text-foreground">
              {isMemberPA ? "Number of Prior Authorizations" : isPriorAuthGPI ? "Number of Prior Authorization GPIs" : isNetworkGPI ? "Total Number of GPIs" : "Number of Preferred Formulary GPIs"}
            </span>
            <span className="text-sm font-mono font-bold text-[#0C55B8]">{filteredRows.length}</span>
            <span className="text-xs text-muted-foreground font-mono ml-auto">{'** END OF REPORT **'}</span>
          </div>
        )}

        {/* Footer with pagination */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-secondary/50 border-t-2 border-border">
          <span className="text-xs text-muted-foreground font-mono">
            Optum Development - RXDV1 &bull; Showing {((currentPage - 1) * ROWS_PER_PAGE) + 1}-{Math.min(currentPage * ROWS_PER_PAGE, filteredRows.length)} of {filteredRows.length}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-7" disabled={currentPage <= 1} onClick={() => setCurrentPage((p) => p - 1)}>
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <span className="text-xs font-medium text-foreground">Page {currentPage} of {totalPages}</span>
            <Button variant="outline" size="sm" className="h-7" disabled={currentPage >= totalPages} onClick={() => setCurrentPage((p) => p + 1)}>
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ==================== MAIN COMPONENT ====================

export function ReportingCenter() {
  const [selectedReport, setSelectedReport] = useState<string>("pre-load")
  const [application, setApplication] = useState("all")
  const [reportName, setReportName] = useState("all")
  const [carrierIdFrom, setCarrierIdFrom] = useState("")
  const [carrierIdThru, setCarrierIdThru] = useState("")
  const [listIdFrom, setListIdFrom] = useState("")
  const [listIdThru, setListIdThru] = useState("")
  const [dateFrom, setDateFrom] = useState("")
  const [dateThru, setDateThru] = useState("")
  const [gpiLevel, setGpiLevel] = useState("all")

  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedReport, setGeneratedReport] = useState<{ reportCodes: string[]; application: string } | null>(null)
  const [reportHistory, setReportHistory] = useState<{ id: string; application: string; reportCodes: string[]; timestamp: string }[]>([])

  // Plan GPI Options state
  const [selectedPlanGpiLists, setSelectedPlanGpiLists] = useState<string[]>([])
  const [showInactivePlanLists, setShowInactivePlanLists] = useState(false)

  // Member Prior Authorization cascading state
  const [selectedCarriers, setSelectedCarriers] = useState<string[]>([])
  const [showInactiveCarriers, setShowInactiveCarriers] = useState(false)
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([])
  const [showInactiveAccounts, setShowInactiveAccounts] = useState(false)
  const [selectedGroups, setSelectedGroups] = useState<string[]>([])
  const [showInactiveGroups, setShowInactiveGroups] = useState(false)
  const [selectedMembers, setSelectedMembers] = useState<string[]>([])
  const [showInactiveMembers, setShowInactiveMembers] = useState(false)
  const [selectedPriorAuths, setSelectedPriorAuths] = useState<string[]>([])
  const [showInactivePriorAuths, setShowInactivePriorAuths] = useState(false)

  const selectedReportData = REPORT_TYPES.find((r) => r.id === selectedReport)
  const isCarrierListOnly = CARRIER_LIST_ONLY_APPS.includes(application)
  const isPlanGpiOptions = application === "Plan GPI Options"
  const isMemberPriorAuth = application === "Member Prior Authorization"

  const availableReportNames = useMemo(() => {
    if (application === "all") return []
    return REPORT_NAME_MAP[application] || []
  }, [application])

  // Filtered Plan GPI Lists
  const filteredPlanGpiLists = useMemo(() => {
    return PLAN_GPI_LISTS.filter(l => showInactivePlanLists || l.status === "active")
  }, [showInactivePlanLists])

  // Filtered carriers
  const filteredCarriers = useMemo(() => {
    return MEMBER_PA_DATA.carriers.filter(c => showInactiveCarriers || c.status === "active")
  }, [showInactiveCarriers])

  // Filtered accounts based on selected carriers
  const filteredAccounts = useMemo(() => {
    if (selectedCarriers.length === 0) return []
    const accounts: typeof MEMBER_PA_DATA.accounts["1656"] = []
    selectedCarriers.forEach(cid => {
      const carrierAccounts = MEMBER_PA_DATA.accounts[cid as keyof typeof MEMBER_PA_DATA.accounts] || []
      carrierAccounts.forEach(a => {
        if (showInactiveAccounts || a.status === "active") {
          if (!accounts.find(x => x.id === a.id)) accounts.push(a)
        }
      })
    })
    return accounts
  }, [selectedCarriers, showInactiveAccounts])

  // Filtered groups based on selected accounts
  const filteredGroups = useMemo(() => {
    if (selectedAccounts.length === 0) return []
    const groups: typeof MEMBER_PA_DATA.groups["SCO004SRT"] = []
    selectedAccounts.forEach(aid => {
      const accountGroups = MEMBER_PA_DATA.groups[aid as keyof typeof MEMBER_PA_DATA.groups] || []
      accountGroups.forEach(g => {
        if (showInactiveGroups || g.status === "active") {
          if (!groups.find(x => x.id === g.id)) groups.push(g)
        }
      })
    })
    return groups
  }, [selectedAccounts, showInactiveGroups])

  // Filtered members based on selected groups
  const filteredMembers = useMemo(() => {
    if (selectedGroups.length === 0) return []
    const members: typeof MEMBER_PA_DATA.members["MGBMBR2"] = []
    selectedGroups.forEach(gid => {
      const groupMembers = MEMBER_PA_DATA.members[gid as keyof typeof MEMBER_PA_DATA.members] || []
      groupMembers.forEach(m => {
        if (showInactiveMembers || m.status === "active") {
          if (!members.find(x => x.id === m.id)) members.push(m)
        }
      })
    })
    return members
  }, [selectedGroups, showInactiveMembers])

  // Filtered prior auths based on selected members
  const filteredPriorAuths = useMemo(() => {
    if (selectedMembers.length === 0) return []
    const auths: typeof MEMBER_PA_DATA.priorAuths["MGBMBR2"] = []
    selectedMembers.forEach(mid => {
      const memberAuths = MEMBER_PA_DATA.priorAuths[mid as keyof typeof MEMBER_PA_DATA.priorAuths] || []
      memberAuths.forEach(a => {
        if (showInactivePriorAuths || a.status === "active") {
          if (!auths.find(x => x.id === a.id)) auths.push(a)
        }
      })
    })
    return auths
  }, [selectedMembers, showInactivePriorAuths])

  useEffect(() => { setReportName("all") }, [application])
  useEffect(() => { if (availableReportNames.length === 1) setReportName(availableReportNames[0]) }, [availableReportNames])

  const dateError = useMemo(() => validateDateRange(dateFrom, dateThru), [dateFrom, dateThru])

  const handleDateFromChange = (value: string) => {
    setDateFrom(value)
    if (dateThru) {
      const err = validateDateRange(value, dateThru)
      if (err) setDateThru("")
    }
  }

  const handleGenerateReport = () => {
    if (application === "all") {
      toast.error("Please select an Application first")
      return
    }
    const reportCodes = reportName !== "all"
      ? [reportName]
      : availableReportNames.length > 0 ? availableReportNames : [application]
    setIsGenerating(true)
    setGeneratedReport(null)
    setTimeout(() => {
      setIsGenerating(false)
      setGeneratedReport({ reportCodes, application })
      setReportHistory((prev) => {
        const entry = {
          id: `${Date.now()}`,
          application,
          reportCodes,
          timestamp: new Date().toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" }),
        }
        return [entry, ...prev].slice(0, 5)
      })
      toast.success(
        reportCodes.length > 1
          ? `${reportCodes.length} reports generated successfully`
          : `Report ${reportCodes[0]} generated successfully`
      )
    }, 1800)
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Reporting Center</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Generate and download impact reports for analysis and compliance</p>
      </div>

      {/* Main 2-column layout */}
      <div className="flex gap-4 items-start">
        {/* Left Column */}
        <div className="flex-1 min-w-0">
          {/* Report Filters */}
          <Card>
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                Report Filters
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 pt-0">
              <div className="space-y-3">
                {/* Application & Report Name */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-medium text-foreground">Report Section</Label>
                    <Select value={application} onValueChange={(val) => {
                      setApplication(val)
                      setGeneratedReport(null)
                      if (CARRIER_LIST_ONLY_APPS.includes(val)) { setDateFrom(""); setDateThru(""); setGpiLevel("all") }
                      // Reset Plan GPI Options selections
                      setSelectedPlanGpiLists([])
                      // Reset Member Prior Auth cascading selections
                      setSelectedCarriers([])
                      setSelectedAccounts([])
                      setSelectedGroups([])
                      setSelectedMembers([])
                      setSelectedPriorAuths([])
                    }}>
                      <SelectTrigger className="mt-1 h-9"><SelectValue placeholder="Select Report Section" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Sections</SelectItem>
                        {APPLICATION_OPTIONS.map((opt) => (<SelectItem key={opt} value={opt}>{opt}</SelectItem>))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-foreground">Report Name</Label>
                    <Select value={reportName} onValueChange={(val) => { setReportName(val); setGeneratedReport(null) }} disabled={application === "all" || availableReportNames.length === 0}>
                      <SelectTrigger className="mt-1 h-9">
                        <SelectValue placeholder={application === "all" ? "Select Report Section first" : availableReportNames.length === 0 ? "No reports available" : "Select Report Name"} />
                      </SelectTrigger>
                      <SelectContent>
                        {availableReportNames.length > 1 && <SelectItem value="all">All Reports</SelectItem>}
                        {availableReportNames.map((code) => (
                          <SelectItem key={code} value={code}>{code}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {reportName && reportName !== "all" && REPORT_DESCRIPTIONS[reportName] && (
                      <p className="text-[10px] text-muted-foreground mt-1.5 leading-relaxed bg-secondary/50 rounded p-1.5 border border-border">{REPORT_DESCRIPTIONS[reportName]}</p>
                    )}
                  </div>
                </div>

                {isCarrierListOnly && (
                  <p className="text-xs text-[#0C55B8] flex items-center gap-1 -mt-1">
                    <AlertCircle className="h-3 w-3" />
                    This report section only requires Carrier ID and List ID
                  </p>
                )}

                {/* Carrier ID & List ID in 2x2 grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-medium text-foreground">Carrier ID From</Label>
                    <Input placeholder="From Carrier ID" value={carrierIdFrom} onChange={(e) => setCarrierIdFrom(e.target.value)} className="mt-1 h-9" />
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-foreground">Carrier ID Through</Label>
                    <Input placeholder="Through Carrier ID" value={carrierIdThru} onChange={(e) => setCarrierIdThru(e.target.value)} className="mt-1 h-9" />
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-foreground">List ID From</Label>
                    <Input placeholder="From List ID" value={listIdFrom} onChange={(e) => setListIdFrom(e.target.value)} className="mt-1 h-9" />
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-foreground">List ID Through</Label>
                    <Input placeholder="Through List ID" value={listIdThru} onChange={(e) => setListIdThru(e.target.value)} className="mt-1 h-9" />
                  </div>
                </div>

                {/* Algorithm & GPI Level */}
                {!isCarrierListOnly && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs font-medium text-foreground">Algorithm From</Label>
                      <p className="text-[10px] text-muted-foreground">Select date range (max 10 years)</p>
                      <Input type="date" value={dateFrom} onChange={(e) => handleDateFromChange(e.target.value)} max={dateThru || undefined} className="mt-1 h-9" />
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-foreground">Algorithm Through</Label>
                      <p className="text-[10px] text-muted-foreground">&nbsp;</p>
                      <Input type="date" value={dateThru} onChange={(e) => setDateThru(e.target.value)} min={dateFrom || undefined} max={dateFrom ? getMaxDate(dateFrom) : undefined} className="mt-1 h-9" />
                    </div>
                    {dateError && (
                      <p className="text-xs text-[#EF4444] col-span-2 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />{dateError}
                      </p>
                    )}
                    <div>
                      <Label className="text-xs font-medium text-foreground">GPI Level</Label>
                      <Select value={gpiLevel} onValueChange={setGpiLevel}>
                        <SelectTrigger className="mt-1 h-9"><SelectValue placeholder="All Levels" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Levels</SelectItem>
                          <SelectItem value="2">GPI-2 (Drug Group)</SelectItem>
                          <SelectItem value="4">GPI-4 (Drug Class)</SelectItem>
                          <SelectItem value="6">GPI-6 (Drug Subclass)</SelectItem>
                          <SelectItem value="8">GPI-8 (Drug Name)</SelectItem>
                          <SelectItem value="10">GPI-10 (Drug Name Extension)</SelectItem>
                          <SelectItem value="12">GPI-12 (Dosage Form)</SelectItem>
                          <SelectItem value="14">GPI-14 (Strength)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {/* Report Selection - Plan GPI Options */}
                {isPlanGpiOptions && (
                  <div className="border-t pt-3 mt-1">
                    <div className="flex items-center justify-between mb-2">
                      <Label className="text-xs font-semibold text-[#0C55B8]">Report Selection</Label>
                      <div className="flex items-center gap-2">
                        <Label className="text-[10px] text-muted-foreground">Include Inactive</Label>
                        <Switch checked={showInactivePlanLists} onCheckedChange={setShowInactivePlanLists} className="scale-75" />
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-foreground">Plan GPI List</Label>
                      <div className="mt-1.5 border rounded-md p-2 max-h-32 overflow-y-auto bg-secondary/20">
                        {filteredPlanGpiLists.length === 0 ? (
                          <p className="text-xs text-muted-foreground text-center py-2">No lists available</p>
                        ) : (
                          <div className="space-y-1">
                            {filteredPlanGpiLists.map(list => (
                              <div key={list.id} className="flex items-center gap-2">
                                <Checkbox
                                  id={`pgl-${list.id}`}
                                  checked={selectedPlanGpiLists.includes(list.id)}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      setSelectedPlanGpiLists(prev => [...prev, list.id])
                                    } else {
                                      setSelectedPlanGpiLists(prev => prev.filter(id => id !== list.id))
                                    }
                                  }}
                                  className="h-3.5 w-3.5"
                                />
                                <label htmlFor={`pgl-${list.id}`} className="text-[11px] text-foreground cursor-pointer flex-1">
                                  {list.name}
                                </label>
                                {list.status === "inactive" && (
                                  <Badge variant="outline" className="text-[8px] px-1 py-0 text-muted-foreground">Inactive</Badge>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      {selectedPlanGpiLists.length > 0 && (
                        <p className="text-[10px] text-muted-foreground mt-1">{selectedPlanGpiLists.length} list(s) selected</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Report Selection - Member Prior Authorization */}
                {isMemberPriorAuth && (
                  <div className="border-t pt-3 mt-1">
                    <Label className="text-xs font-semibold text-[#0C55B8] block mb-2">Report Selection</Label>
                    <div className="space-y-2.5">
                      {/* Carrier ID */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <Label className="text-xs font-medium text-foreground">Carrier ID</Label>
                          <div className="flex items-center gap-1.5">
                            <Label className="text-[9px] text-muted-foreground">Include Inactive</Label>
                            <Switch checked={showInactiveCarriers} onCheckedChange={setShowInactiveCarriers} className="scale-[0.6]" />
                          </div>
                        </div>
                        <div className="border rounded-md p-1.5 max-h-24 overflow-y-auto bg-secondary/20">
                          {filteredCarriers.map(carrier => (
                            <div key={carrier.id} className="flex items-center gap-1.5 py-0.5">
                              <Checkbox
                                id={`car-${carrier.id}`}
                                checked={selectedCarriers.includes(carrier.id)}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    setSelectedCarriers(prev => [...prev, carrier.id])
                                  } else {
                                    setSelectedCarriers(prev => prev.filter(id => id !== carrier.id))
                                    setSelectedAccounts([])
                                    setSelectedGroups([])
                                    setSelectedMembers([])
                                    setSelectedPriorAuths([])
                                  }
                                }}
                                className="h-3 w-3"
                              />
                              <label htmlFor={`car-${carrier.id}`} className="text-[10px] text-foreground cursor-pointer flex-1 truncate">{carrier.name}</label>
                              {carrier.status === "inactive" && <Badge variant="outline" className="text-[7px] px-0.5 py-0">Inactive</Badge>}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Account ID */}
                      {selectedCarriers.length > 0 && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <Label className="text-xs font-medium text-foreground">Account ID</Label>
                            <div className="flex items-center gap-1.5">
                              <Label className="text-[9px] text-muted-foreground">Include Inactive</Label>
                              <Switch checked={showInactiveAccounts} onCheckedChange={setShowInactiveAccounts} className="scale-[0.6]" />
                            </div>
                          </div>
                          <div className="border rounded-md p-1.5 max-h-24 overflow-y-auto bg-secondary/20">
                            {filteredAccounts.length === 0 ? (
                              <p className="text-[10px] text-muted-foreground text-center py-1">No accounts available</p>
                            ) : (
                              filteredAccounts.map(account => (
                                <div key={account.id} className="flex items-center gap-1.5 py-0.5">
                                  <Checkbox
                                    id={`acc-${account.id}`}
                                    checked={selectedAccounts.includes(account.id)}
                                    onCheckedChange={(checked) => {
                                      if (checked) {
                                        setSelectedAccounts(prev => [...prev, account.id])
                                      } else {
                                        setSelectedAccounts(prev => prev.filter(id => id !== account.id))
                                        setSelectedGroups([])
                                        setSelectedMembers([])
                                        setSelectedPriorAuths([])
                                      }
                                    }}
                                    className="h-3 w-3"
                                  />
                                  <label htmlFor={`acc-${account.id}`} className="text-[10px] text-foreground cursor-pointer flex-1 truncate">{account.name}</label>
                                  {account.status === "inactive" && <Badge variant="outline" className="text-[7px] px-0.5 py-0">Inactive</Badge>}
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}

                      {/* Group ID */}
                      {selectedAccounts.length > 0 && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <Label className="text-xs font-medium text-foreground">Group ID</Label>
                            <div className="flex items-center gap-1.5">
                              <Label className="text-[9px] text-muted-foreground">Include Inactive</Label>
                              <Switch checked={showInactiveGroups} onCheckedChange={setShowInactiveGroups} className="scale-[0.6]" />
                            </div>
                          </div>
                          <div className="border rounded-md p-1.5 max-h-24 overflow-y-auto bg-secondary/20">
                            {filteredGroups.length === 0 ? (
                              <p className="text-[10px] text-muted-foreground text-center py-1">No groups available</p>
                            ) : (
                              filteredGroups.map(group => (
                                <div key={group.id} className="flex items-center gap-1.5 py-0.5">
                                  <Checkbox
                                    id={`grp-${group.id}`}
                                    checked={selectedGroups.includes(group.id)}
                                    onCheckedChange={(checked) => {
                                      if (checked) {
                                        setSelectedGroups(prev => [...prev, group.id])
                                      } else {
                                        setSelectedGroups(prev => prev.filter(id => id !== group.id))
                                        setSelectedMembers([])
                                        setSelectedPriorAuths([])
                                      }
                                    }}
                                    className="h-3 w-3"
                                  />
                                  <label htmlFor={`grp-${group.id}`} className="text-[10px] text-foreground cursor-pointer flex-1 truncate">{group.name}</label>
                                  {group.status === "inactive" && <Badge variant="outline" className="text-[7px] px-0.5 py-0">Inactive</Badge>}
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}

                      {/* Member ID */}
                      {selectedGroups.length > 0 && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <Label className="text-xs font-medium text-foreground">Member ID</Label>
                            <div className="flex items-center gap-1.5">
                              <Label className="text-[9px] text-muted-foreground">Include Inactive</Label>
                              <Switch checked={showInactiveMembers} onCheckedChange={setShowInactiveMembers} className="scale-[0.6]" />
                            </div>
                          </div>
                          <div className="border rounded-md p-1.5 max-h-24 overflow-y-auto bg-secondary/20">
                            {filteredMembers.length === 0 ? (
                              <p className="text-[10px] text-muted-foreground text-center py-1">No members available</p>
                            ) : (
                              filteredMembers.map(member => (
                                <div key={member.id} className="flex items-center gap-1.5 py-0.5">
                                  <Checkbox
                                    id={`mbr-${member.id}`}
                                    checked={selectedMembers.includes(member.id)}
                                    onCheckedChange={(checked) => {
                                      if (checked) {
                                        setSelectedMembers(prev => [...prev, member.id])
                                      } else {
                                        setSelectedMembers(prev => prev.filter(id => id !== member.id))
                                        setSelectedPriorAuths([])
                                      }
                                    }}
                                    className="h-3 w-3"
                                  />
                                  <label htmlFor={`mbr-${member.id}`} className="text-[10px] text-foreground cursor-pointer flex-1 truncate">{member.name}</label>
                                  {member.status === "inactive" && <Badge variant="outline" className="text-[7px] px-0.5 py-0">Inactive</Badge>}
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}

                      {/* Prior Auth Number */}
                      {selectedMembers.length > 0 && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <Label className="text-xs font-medium text-foreground">Prior Auth Number</Label>
                            <div className="flex items-center gap-1.5">
                              <Label className="text-[9px] text-muted-foreground">Include Inactive</Label>
                              <Switch checked={showInactivePriorAuths} onCheckedChange={setShowInactivePriorAuths} className="scale-[0.6]" />
                            </div>
                          </div>
                          <div className="border rounded-md p-1.5 max-h-24 overflow-y-auto bg-secondary/20">
                            {filteredPriorAuths.length === 0 ? (
                              <p className="text-[10px] text-muted-foreground text-center py-1">No prior auths available</p>
                            ) : (
                              filteredPriorAuths.map(auth => (
                                <div key={auth.id} className="flex items-center gap-1.5 py-0.5">
                                  <Checkbox
                                    id={`pa-${auth.id}`}
                                    checked={selectedPriorAuths.includes(auth.id)}
                                    onCheckedChange={(checked) => {
                                      if (checked) {
                                        setSelectedPriorAuths(prev => [...prev, auth.id])
                                      } else {
                                        setSelectedPriorAuths(prev => prev.filter(id => id !== auth.id))
                                      }
                                    }}
                                    className="h-3 w-3"
                                  />
                                  <label htmlFor={`pa-${auth.id}`} className="text-[10px] text-foreground cursor-pointer flex-1 truncate">{auth.name}</label>
                                  {auth.status === "inactive" && <Badge variant="outline" className="text-[7px] px-0.5 py-0">Inactive</Badge>}
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="w-[260px] shrink-0 space-y-3">
          {/* Report Summary */}
          <Card>
            <CardHeader className="py-2.5 px-4">
              <CardTitle className="text-sm font-semibold">Report Summary</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3 pt-0">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Selected Type:</span>
                  <span className="font-medium text-foreground text-right max-w-[130px] truncate">{selectedReportData?.title || ""}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Application:</span>
                  <span className="font-medium text-foreground text-right max-w-[130px] truncate">{application === "all" ? "All" : application}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Report Name:</span>
                  <span className="font-medium text-foreground text-right">{reportName === "all" ? (application === "all" ? "All" : availableReportNames.length === 0 ? "N/A" : "All") : reportName}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Carrier ID:</span>
                  <span className="font-medium text-foreground">{carrierIdFrom || carrierIdThru ? `${carrierIdFrom || "*"} - ${carrierIdThru || "*"}` : "All"}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">List ID:</span>
                  <span className="font-medium text-foreground">{listIdFrom || listIdThru ? `${listIdFrom || "*"} - ${listIdThru || "*"}` : "All"}</span>
                </div>
                {!isCarrierListOnly && (
                  <>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Algorithm:</span>
                      <span className="font-medium text-foreground">{dateFrom || dateThru ? `${dateFrom || "*"} to ${dateThru || "*"}` : "All"}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">GPI Level:</span>
                      <span className="font-medium text-foreground">{gpiLevel === "all" ? "All" : `GPI-${gpiLevel}`}</span>
                    </div>
                  </>
                )}
              </div>

              <Separator className="my-2.5" />

              <Button
                className="w-full bg-[#007000] hover:bg-[#008a49] text-white h-10 font-bold text-sm shadow-md"
                onClick={handleGenerateReport}
                disabled={isGenerating || application === "all"}
              >
                {isGenerating ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Generating...</>
                ) : (
                  <><Play className="h-4 w-4 mr-2" />Generate Report</>
                )}
              </Button>
              {application === "all" && (
                <p className="text-[10px] text-muted-foreground mt-1.5 text-center">Select an Application to generate</p>
              )}
            </CardContent>
          </Card>

          {/* Last 5 Generated Reports */}
          <Card>
            <CardHeader className="py-2.5 px-4">
              <CardTitle className="text-sm font-semibold">Last Generated Reports</CardTitle>
              <p className="text-[10px] text-muted-foreground">Up to 5 most recent</p>
            </CardHeader>
            <CardContent className="px-4 pb-3 pt-0">
              {reportHistory.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-3">No reports generated yet</p>
              ) : (
                <div className="space-y-0.5">
                  {reportHistory.map((entry) => (
                    <div key={entry.id} className="flex items-start gap-2 p-2 rounded-lg hover:bg-secondary/50 transition-colors">
                      <FileText className="h-3.5 w-3.5 text-[#0C55B8] shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-semibold text-foreground truncate" title={entry.application}>{entry.application}</p>
                        <p className="text-[10px] font-mono text-[#0C55B8]">{entry.reportCodes.join(", ")}</p>
                        <p className="text-[9px] text-muted-foreground" suppressHydrationWarning>{entry.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* INLINE GENERATED REPORT */}
      {isGenerating && (
        <Card className="border-2 border-[#007000]/30">
          <CardContent className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-10 w-10 text-[#007000] animate-spin" />
              <p className="text-sm font-medium text-foreground">Generating report...</p>
              <p className="text-xs text-muted-foreground">Processing GPI wildcard entries and impacted NDCs</p>
            </div>
          </CardContent>
        </Card>
      )}

      {generatedReport && !isGenerating && generatedReport.reportCodes.map((code) => (
        <InlineReportViewer
          key={code}
          reportCode={code}
          application={generatedReport.application}
          listIdFrom={listIdFrom}
          listIdThru={listIdThru}
          carrierIdFrom={carrierIdFrom}
          carrierIdThru={carrierIdThru}
          onClose={() => setGeneratedReport(null)}
        />
      ))}
    </div>
  )
}
