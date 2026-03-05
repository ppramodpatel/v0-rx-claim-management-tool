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

type ReportRow = {
  listName: string
  existingGpiId: string
  gpiName: string
  msc: string
  effectiveDate: string
  termedDate: string
  sts: string
  newGpiId: string
  newGpiName: string
  impactedNdcs: string[]
}

// ==================== CONSTANTS ====================

const REPORT_TYPES: ReportType[] = [
  { id: "pre-load", title: "Pre-Load Impact Report", description: "Analysis before GPI reclassification is applied", iconBg: "bg-blue-100", iconColor: "text-[#0066CC]" },
  { id: "post-load", title: "Post-Load Impact Report", description: "Validation after GPI reclassification is completed", iconBg: "bg-green-100", iconColor: "text-[#00A758]" },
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
  "Multi-Ingredient Compound GPI Lists",
  "GPI Lists",
  "Contingent Therapy Schedule",
  "MAC List",
  "RxInterACT Tables",
  "RxAuth Tables",
]

const REPORT_NAME_MAP: Record<string, string[]> = {
  "Plan GPI Options": ["RCGCD001WU"],
  "Member Prior Authorization": ["RCGCD002WA", "RCGCD002WT"],
  "Preferred Formulary GPI": ["RCGCD003W"],
  "GPI Add/Name Update (Does not use From/Thru)": [],
  "Prior Authorization GPI Lists": ["RCGCD010WU", "RCGCD011W"],
  "Network GPI Lists": [],
  "DUR User Override Lists": [
    "RCGCD012W", "RCGCD013W", "RCGCD014W", "RCGCD015W",
    "RCGCD020W", "RCGCD021W", "RCGCD022W", "RCGCD023W",
    "RCGCD024W", "RCGCD025W", "RCGCD026W", "RCGCD027W",
    "RCGCD028W", "RCGCD029W", "RCGCD030W",
  ],
  "Multi-Ingredient Compound GPI Lists": [],
  "GPI Lists": ["RCGCD019"],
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

const RECENT_REPORTS = [
  { id: "1", name: "Pre-Load Impact - Spring 2025", date: "2025-02-27", size: "2.4 MB", generatedBy: "John Doe" },
  { id: "2", name: "Carrier Report - Aetna Commercial", date: "2025-02-26", size: "1.8 MB", generatedBy: "Jane Smith" },
  { id: "3", name: "Utilization Analysis - Med D", date: "2025-02-25", size: "3.2 MB", generatedBy: "Mike Johnson" },
  { id: "4", name: "GPI Location - Cardiovascular", date: "2025-02-24", size: "0.9 MB", generatedBy: "Sarah Williams" },
]

// ==================== REPORT DATA ====================

function buildReportData(): ReportRow[] {
  return [
    // *AAAAAAAAA
    { listName: "*AAAAAAAAA", existingGpiId: "66109902200320", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "11/11/02", termedDate: "", sts: "y", newGpiId: "66109902200620", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 50-0.2 MG", impactedNdcs: ["00025151131", "00025151161", "00591345530"] },
    { listName: "*AAAAAAAAA", existingGpiId: "66109902200330", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "11/11/02", termedDate: "", sts: "y", newGpiId: "66109902200630", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 75-0.2 MG", impactedNdcs: ["00025152131", "00025152161"] },
    // *BNSCMS
    { listName: "*BNSCMS", existingGpiId: "66109902200320", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "11/11/02", termedDate: "", sts: "y", newGpiId: "66109902200620", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 50-0.2 MG", impactedNdcs: ["00025151131", "00025151161"] },
    { listName: "*BNSCMS", existingGpiId: "66109902200330", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "11/11/02", termedDate: "", sts: "y", newGpiId: "66109902200630", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 75-0.2 MG", impactedNdcs: ["00025152131"] },
    // A-CATAST
    { listName: "A-CATAST", existingGpiId: "77************", gpiName: "VITAMINS", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "R", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TAB 500 MG", impactedNdcs: ["00591216901", "00591216910", "54569614600", "63739031210"] },
    { listName: "A-CATAST", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "R", newGpiId: "82992006550330", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-VIT C-E & MINERALS TAB 60-1 MG", impactedNdcs: ["10135016801", "10135016802", "63044045001"] },
    { listName: "A-CATAST", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "R", newGpiId: "82992008700130", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU CAP 106-1 MG", impactedNdcs: ["00904650806", "00904650860"] },
    { listName: "A-CATAST", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "R", newGpiId: "82992008700330", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU TAB 106-1 MG", impactedNdcs: ["00904650906"] },
    { listName: "A-CATAST", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "P", newGpiId: "84200007302000", newGpiName: "FERRIC SUBSULFATE SOLN", impactedNdcs: ["67467018300", "67467018310"] },
    { listName: "A-CATAST", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "P", newGpiId: "96525052802000", newGpiName: "FERRIC SUBSULFATE (BULK) SOLN", impactedNdcs: ["96525052800"] },
    { listName: "A-CATAST", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "P", newGpiId: "96525052802900", newGpiName: "FERRIC SUBSULFATE (BULK) POWDER", impactedNdcs: ["96525052801"] },
    // AFSTEST01
    { listName: "AFSTEST01", existingGpiId: "49102030002010", gpiName: "GLYCOPYRROLATE INJ 0.2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "49102030002012", newGpiName: "GLYCOPYRROLATE INJ 0.4 MG/2ML (0.2 MG/ML)", impactedNdcs: ["00143959201", "63323026402"] },
    { listName: "AFSTEST01", existingGpiId: "49102030002010", gpiName: "GLYCOPYRROLATE INJ 0.2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "49102030002013", newGpiName: "GLYCOPYRROLATE INJ 1 MG/5ML (0.2 MG/ML)", impactedNdcs: ["00143959205", "63323026405"] },
    { listName: "AFSTEST01", existingGpiId: "49102030002010", gpiName: "GLYCOPYRROLATE INJ 0.2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "49102030002014", newGpiName: "GLYCOPYRROLATE INJ 4 MG/20ML (0.2 MG/ML)", impactedNdcs: ["00143959220"] },
    { listName: "AFSTEST01", existingGpiId: "65100055102005", gpiName: "MORPHINE SULFATE INJ 2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "65100055102055", newGpiName: "MORPHINE SULFATE INJ PF 2 MG/ML", impactedNdcs: ["00641113125", "00641113201", "10019022701"] },
    { listName: "AFSTEST01", existingGpiId: "65100055102005", gpiName: "MORPHINE SULFATE INJ 2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "65100055102057", newGpiName: "MORPHINE SULFATE IV SOLN PF 2 MG/ML", impactedNdcs: ["00409174211", "00641114001"] },
    { listName: "AFSTEST01", existingGpiId: "65100055107460", gpiName: "MORPHINE SULFATE TAB CR 100 MG", msc: "*", effectiveDate: "2/02/01", termedDate: "8/01/01", sts: "F", newGpiId: "65100055100460", newGpiName: "MORPHINE SULFATE TAB ER 100 MG", impactedNdcs: ["00034515550", "00591355960", "59011045020"] },
    { listName: "AFSTEST01", existingGpiId: "66109902200320", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "2/12/02", termedDate: "", sts: "F", newGpiId: "66109902200620", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 50-0.2 MG", impactedNdcs: ["00025151131", "00025151161", "00591345530"] },
    { listName: "AFSTEST01", existingGpiId: "66109902200330", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "2/12/02", termedDate: "", sts: "F", newGpiId: "66109902200630", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 75-0.2 MG", impactedNdcs: ["00025152131", "00025152161"] },
    { listName: "AFSTEST01", existingGpiId: "74200010102005", gpiName: "ATRACURIUM BESYLATE IV SOLN", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "74200010102010", newGpiName: "ATRACURIUM BESYLATE PF IV SOLN 50 MG/5ML", impactedNdcs: ["00409614302", "00409614322"] },
    { listName: "AFSTEST01", existingGpiId: "74200010102005", gpiName: "ATRACURIUM BESYLATE IV SOLN", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "74200010102020", newGpiName: "ATRACURIUM BESYLATE IV SOLN 100 MG/10ML", impactedNdcs: ["00409614310"] },
    { listName: "AFSTEST01", existingGpiId: "77************", gpiName: "VITAMINS", msc: "*", effectiveDate: "5/06/98", termedDate: "", sts: "F", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TAB 500 MG", impactedNdcs: ["00591216901", "00591216910", "54569614600"] },
    // COFBM1
    { listName: "COFBM1", existingGpiId: "49102030002010", gpiName: "GLYCOPYRROLATE INJ 0.2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "49102030002012", newGpiName: "GLYCOPYRROLATE INJ 0.4 MG/2ML (0.2 MG/ML)", impactedNdcs: ["00143959201", "63323026402"] },
    { listName: "COFBM1", existingGpiId: "65100055102005", gpiName: "MORPHINE SULFATE INJ 2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "65100055102055", newGpiName: "MORPHINE SULFATE INJ PF 2 MG/ML", impactedNdcs: ["00641113125", "00641113201"] },
    { listName: "COFBM1", existingGpiId: "66109902200320", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "2/12/02", termedDate: "", sts: "F", newGpiId: "66109902200620", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 50-0.2 MG", impactedNdcs: ["00025151131", "00025151161"] },
    { listName: "COFBM1", existingGpiId: "74200010102005", gpiName: "ATRACURIUM BESYLATE IV SOLN", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "74200010102010", newGpiName: "ATRACURIUM BESYLATE PF IV SOLN 50 MG/5ML", impactedNdcs: ["00409614302"] },
    { listName: "COFBM1", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", msc: "*", effectiveDate: "9/27/99", termedDate: "", sts: "F", newGpiId: "84200007302000", newGpiName: "FERRIC SUBSULFATE SOLN", impactedNdcs: ["67467018300"] },
    // BIMCT01
    { listName: "BIMCT01", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "1/10/10", termedDate: "12/31/39", sts: "P", newGpiId: "84200007302000", newGpiName: "FERRIC SUBSULFATE SOLN", impactedNdcs: ["67467018300", "67467018310"] },
    { listName: "BIMCT01", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "1/10/10", termedDate: "12/31/39", sts: "P", newGpiId: "96525052802000", newGpiName: "FERRIC SUBSULFATE (BULK) SOLN", impactedNdcs: ["96525052800"] },
    { listName: "BIMCT01", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "1/10/10", termedDate: "12/31/39", sts: "P", newGpiId: "96525052802900", newGpiName: "FERRIC SUBSULFATE (BULK) POWDER", impactedNdcs: ["96525052801"] },
    // BWTEST
    { listName: "BWTEST", existingGpiId: "66109902200320", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "2/11/04", termedDate: "", sts: "R", newGpiId: "66109902200620", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 50-0.2 MG", impactedNdcs: ["00025151131", "00025151161", "00591345530"] },
    { listName: "BWTEST", existingGpiId: "66109902200330", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "2/11/04", termedDate: "", sts: "R", newGpiId: "66109902200630", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 75-0.2 MG", impactedNdcs: ["00025152131"] },
    // EROS
    { listName: "EROS", existingGpiId: "77************", gpiName: "VITAMINS", msc: "*", effectiveDate: "5/06/98", termedDate: "", sts: "F", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TAB 500 MG", impactedNdcs: ["00591216901", "00591216910"] },
    { listName: "EROS", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", effectiveDate: "5/28/98", termedDate: "", sts: "R", newGpiId: "82992006550330", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-VIT C-E & MINERALS TAB 60-1 MG", impactedNdcs: ["10135016801"] },
    { listName: "EROS", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", msc: "*", effectiveDate: "9/27/99", termedDate: "", sts: "F", newGpiId: "84200007302000", newGpiName: "FERRIC SUBSULFATE SOLN", impactedNdcs: ["67467018300"] },
    { listName: "EROS", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", msc: "*", effectiveDate: "9/27/99", termedDate: "", sts: "F", newGpiId: "96525052802000", newGpiName: "FERRIC SUBSULFATE (BULK) SOLN", impactedNdcs: ["96525052800"] },
    { listName: "EROS", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", msc: "*", effectiveDate: "9/27/99", termedDate: "", sts: "F", newGpiId: "96525052802900", newGpiName: "FERRIC SUBSULFATE (BULK) POWDER", impactedNdcs: ["96525052801"] },
    // EVU
    { listName: "EVU", existingGpiId: "66109902200320", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "5/03/04", termedDate: "", sts: "F", newGpiId: "66109902200620", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 50-0.2 MG", impactedNdcs: ["00025151131", "00025151161"] },
    { listName: "EVU", existingGpiId: "66109902200330", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "5/03/04", termedDate: "", sts: "F", newGpiId: "66109902200630", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 75-0.2 MG", impactedNdcs: ["00025152131"] },
    // FLEXCEPT
    { listName: "FLEXCEPT", existingGpiId: "77************", gpiName: "VITAMINS", msc: "*", effectiveDate: "7/01/14", termedDate: "12/31/39", sts: "P", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TAB 500 MG", impactedNdcs: ["00591216901", "63739031210"] },
    { listName: "FLEXCEPT", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", effectiveDate: "7/01/14", termedDate: "12/31/39", sts: "P", newGpiId: "82992006550330", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-VIT C-E & MINERALS TAB 60-1 MG", impactedNdcs: ["10135016801", "10135016802"] },
    { listName: "FLEXCEPT", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", effectiveDate: "7/01/14", termedDate: "12/31/39", sts: "P", newGpiId: "82992008700130", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU CAP 106-1 MG", impactedNdcs: ["00904650806"] },
    // GAMPAQLL
    { listName: "GAMPAQLL", existingGpiId: "65100055107415", gpiName: "MORPHINE SULFATE TAB CR 15 MG", msc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "P", newGpiId: "65100055100415", newGpiName: "MORPHINE SULFATE TAB ER 15 MG", impactedNdcs: ["00034515240", "00034515515", "00591356060"] },
    { listName: "GAMPAQLL", existingGpiId: "65100055107430", gpiName: "MORPHINE SULFATE TAB CR 30 MG", msc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "P", newGpiId: "65100055100432", newGpiName: "MORPHINE SULFATE TAB ER 30 MG", impactedNdcs: ["00034515530", "00591355830", "59011043020"] },
    { listName: "GAMPAQLL", existingGpiId: "65100055107460", gpiName: "MORPHINE SULFATE TAB CR 100 MG", msc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "P", newGpiId: "65100055100460", newGpiName: "MORPHINE SULFATE TAB ER 100 MG", impactedNdcs: ["00034515550", "00591355960"] },
    { listName: "GAMPAQLL", existingGpiId: "65100055107480", gpiName: "MORPHINE SULFATE TAB CR 200 MG", msc: "*", effectiveDate: "1/01/01", termedDate: "12/31/39", sts: "P", newGpiId: "65100055100480", newGpiName: "MORPHINE SULFATE TAB ER 200 MG", impactedNdcs: ["00034515560"] },
  ]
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
  F: "text-[#0066CC]",
  R: "text-[#EF4444]",
  P: "text-[#F59E0B]",
  N: "text-[#00A758]",
  y: "text-[#00A758]",
  a: "text-[#0066CC]",
  C: "text-orange-600",
  G: "text-emerald-600",
  z: "text-[#0066CC]",
}

// ==================== INLINE REPORT VIEWER ====================

function InlineReportViewer({
  reportCode,
  application,
  listIdFrom,
  listIdThru,
  onClose,
}: {
  reportCode: string
  application: string
  listIdFrom: string
  listIdThru: string
  onClose: () => void
}) {
  const allRows = useMemo(() => buildReportData(), [])

  // Column filters
  const [filters, setFilters] = useState<Record<string, string>>({
    listName: "",
    existingGpiId: "",
    gpiName: "",
    msc: "",
    effectiveDate: "",
    sts: "",
    newGpiId: "",
    newGpiName: "",
    ndc: "",
  })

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
      const f = filters
      if (f.listName && !row.listName.toLowerCase().includes(f.listName.toLowerCase())) return false
      if (f.existingGpiId && !row.existingGpiId.toLowerCase().includes(f.existingGpiId.toLowerCase())) return false
      if (f.gpiName && !row.gpiName.toLowerCase().includes(f.gpiName.toLowerCase())) return false
      if (f.msc && !row.msc.toLowerCase().includes(f.msc.toLowerCase())) return false
      if (f.effectiveDate && !row.effectiveDate.includes(f.effectiveDate)) return false
      if (f.sts && !row.sts.toLowerCase().includes(f.sts.toLowerCase())) return false
      if (f.newGpiId && !row.newGpiId.toLowerCase().includes(f.newGpiId.toLowerCase())) return false
      if (f.newGpiName && !row.newGpiName.toLowerCase().includes(f.newGpiName.toLowerCase())) return false
      if (f.ndc && !row.impactedNdcs.some((n) => n.includes(f.ndc))) return false
      return true
    })
  }, [allRows, filters])

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / ROWS_PER_PAGE))
  const paginatedRows = filteredRows.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  )

  const now = new Date()
  const timestamp = `${now.toLocaleDateString("en-US")} ${now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`
  const totalNdcs = filteredRows.reduce((acc, r) => acc + r.impactedNdcs.length, 0)
  const uniqueLists = new Set(filteredRows.map((r) => r.listName)).size

  const hasActiveFilters = Object.values(filters).some((v) => v !== "")

  const handlePrint = () => {
    const el = document.getElementById("printable-report")
    if (!el) return
    const printWindow = window.open("", "_blank")
    if (!printWindow) return
    printWindow.document.write(`<!DOCTYPE html><html><head><title>${reportCode} - Report</title><style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 16px; color: #0F172A; font-size: 11px; }
      table { width: 100%; border-collapse: collapse; }
      th, td { padding: 4px 8px; text-align: left; border-bottom: 1px solid #E2E8F0; }
      th { background: #F3F4F6; font-weight: 700; font-size: 10px; text-transform: uppercase; }
      .header-bar { background: #0F172A; color: white; padding: 12px 16px; border-radius: 4px; margin-bottom: 12px; }
      .header-bar .badge { background: #00A758; color: white; padding: 2px 10px; border-radius: 4px; font-weight: 700; font-size: 12px; }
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
    <Card className="border-2 border-[#00A758]/30">
      <CardContent className="p-0" id="printable-report">
        {/* Report header bar */}
        <div className="bg-[#0F172A] text-white p-4 rounded-t-lg header-bar">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Badge className="bg-[#00A758] text-white hover:bg-[#00A758] text-sm px-3 py-1">
                {reportCode}
              </Badge>
              <span className="text-sm font-medium">{application}</span>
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
                className="h-8 bg-[#00A758] hover:bg-[#008C48] text-white"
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
            <span>WILDCARD ENTRIES &mdash; WILDCARDS THAT MAY BE ADDED</span>
            <span>From: {listIdFrom || "BEGINNING"} &bull; To: {listIdThru || "END"}</span>
          </div>
        </div>

        {/* Stats strip */}
        <div className="flex items-center gap-6 px-4 py-2.5 bg-secondary/60 border-b border-border text-xs">
          <span className="font-semibold text-foreground">{filteredRows.length} Records</span>
          <span className="text-muted-foreground">{uniqueLists} Lists</span>
          <span className="text-muted-foreground">{totalNdcs} Impacted NDCs</span>
          {hasActiveFilters && (
            <button
              onClick={() => setFilters({ listName: "", existingGpiId: "", gpiName: "", msc: "", effectiveDate: "", sts: "", newGpiId: "", newGpiName: "", ndc: "" })}
              className="ml-auto text-[#0066CC] hover:underline font-medium"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* Scrollable table */}
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead>
              {/* Column labels */}
              <tr className="bg-secondary border-b border-border">
                <th className="px-2 py-2 text-left text-[11px] font-bold text-foreground whitespace-nowrap w-8"></th>
                <th className="px-2 py-2 text-left text-[11px] font-bold text-foreground whitespace-nowrap">List Name</th>
                <th className="px-2 py-2 text-left text-[11px] font-bold text-foreground whitespace-nowrap">Existing GPI ID</th>
                <th className="px-2 py-2 text-left text-[11px] font-bold text-foreground whitespace-nowrap">GPI Name</th>
                <th className="px-2 py-2 text-center text-[11px] font-bold text-foreground whitespace-nowrap w-12">MSC</th>
                <th className="px-2 py-2 text-left text-[11px] font-bold text-foreground whitespace-nowrap">Eff. Date</th>
                <th className="px-2 py-2 text-center text-[11px] font-bold text-foreground whitespace-nowrap w-10">Sts</th>
                <th className="px-2 py-2 text-left text-[11px] font-bold text-foreground whitespace-nowrap">New GPI ID</th>
                <th className="px-2 py-2 text-left text-[11px] font-bold text-foreground whitespace-nowrap">New GPI Name</th>
                <th className="px-2 py-2 text-center text-[11px] font-bold text-foreground whitespace-nowrap">NDCs</th>
              </tr>
              {/* Filter row */}
              <tr className="bg-secondary/40 border-b-2 border-border">
                <td className="px-2 py-1">
                  <Filter className="h-3 w-3 text-muted-foreground" />
                </td>
                <td className="px-1 py-1">
                  <Input className="h-6 text-[11px] px-1.5 rounded" placeholder="Filter..." value={filters.listName} onChange={(e) => updateFilter("listName", e.target.value)} />
                </td>
                <td className="px-1 py-1">
                  <Input className="h-6 text-[11px] px-1.5 rounded" placeholder="Filter..." value={filters.existingGpiId} onChange={(e) => updateFilter("existingGpiId", e.target.value)} />
                </td>
                <td className="px-1 py-1">
                  <Input className="h-6 text-[11px] px-1.5 rounded" placeholder="Filter..." value={filters.gpiName} onChange={(e) => updateFilter("gpiName", e.target.value)} />
                </td>
                <td className="px-1 py-1">
                  <Input className="h-6 text-[11px] px-1.5 rounded w-10" placeholder="*" value={filters.msc} onChange={(e) => updateFilter("msc", e.target.value)} />
                </td>
                <td className="px-1 py-1">
                  <Input className="h-6 text-[11px] px-1.5 rounded" placeholder="Filter..." value={filters.effectiveDate} onChange={(e) => updateFilter("effectiveDate", e.target.value)} />
                </td>
                <td className="px-1 py-1">
                  <Input className="h-6 text-[11px] px-1.5 rounded w-10" placeholder="*" value={filters.sts} onChange={(e) => updateFilter("sts", e.target.value)} />
                </td>
                <td className="px-1 py-1">
                  <Input className="h-6 text-[11px] px-1.5 rounded" placeholder="Filter..." value={filters.newGpiId} onChange={(e) => updateFilter("newGpiId", e.target.value)} />
                </td>
                <td className="px-1 py-1">
                  <Input className="h-6 text-[11px] px-1.5 rounded" placeholder="Filter..." value={filters.newGpiName} onChange={(e) => updateFilter("newGpiName", e.target.value)} />
                </td>
                <td className="px-1 py-1">
                  <Input className="h-6 text-[11px] px-1.5 rounded w-20" placeholder="NDC..." value={filters.ndc} onChange={(e) => updateFilter("ndc", e.target.value)} />
                </td>
              </tr>
            </thead>
            <tbody>
              {paginatedRows.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-sm text-muted-foreground">
                    No records match the current filters.
                  </td>
                </tr>
              ) : (
                paginatedRows.flatMap((row, idx) => {
                  const globalIdx = (currentPage - 1) * ROWS_PER_PAGE + idx
                  const isExpanded = expandedRows.has(globalIdx)
                  const prevRow = idx > 0 ? paginatedRows[idx - 1] : null
                  const isNewList = !prevRow || prevRow.listName !== row.listName
                  const rows: React.ReactNode[] = []

                  if (isNewList && idx !== 0) {
                    rows.push(
                      <tr key={`sep-${globalIdx}`}><td colSpan={10} className="h-[2px] bg-[#00A758]/20" /></tr>
                    )
                  }

                  rows.push(
                    <tr key={`row-${globalIdx}`} className={`border-b border-border/50 hover:bg-blue-50/40 transition-colors cursor-pointer ${isNewList ? "bg-secondary/20" : ""}`} onClick={() => toggleExpand(globalIdx)}>
                      <td className="px-2 py-1.5 text-center">
                        <button className="text-muted-foreground hover:text-foreground">
                          {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                        </button>
                      </td>
                      <td className="px-2 py-1.5 font-mono font-semibold text-foreground whitespace-nowrap">{isNewList ? row.listName : ""}</td>
                      <td className="px-2 py-1.5 font-mono text-foreground whitespace-nowrap">{row.existingGpiId}</td>
                      <td className="px-2 py-1.5 text-foreground whitespace-nowrap max-w-[180px] truncate" title={row.gpiName}>{row.gpiName}</td>
                      <td className="px-2 py-1.5 text-center font-mono text-foreground">{row.msc}</td>
                      <td className="px-2 py-1.5 font-mono text-foreground whitespace-nowrap">{row.effectiveDate}</td>
                      <td className="px-2 py-1.5 text-center">
                        <span className={`font-bold ${STS_COLORS[row.sts] || "text-foreground"}`}>{row.sts}</span>
                      </td>
                      <td className="px-2 py-1.5 font-mono text-[#0066CC] font-semibold whitespace-nowrap">{row.newGpiId}</td>
                      <td className="px-2 py-1.5 text-foreground whitespace-nowrap max-w-[220px] truncate" title={row.newGpiName}>{row.newGpiName}</td>
                      <td className="px-2 py-1.5 text-center">
                        <Badge variant="outline" className="text-[10px] font-mono px-1.5">{row.impactedNdcs.length}</Badge>
                      </td>
                    </tr>
                  )

                  if (isExpanded) {
                    rows.push(
                      <tr key={`ndc-${globalIdx}`} className="bg-blue-50/60">
                        <td></td>
                        <td colSpan={9} className="px-3 py-2">
                          <div className="flex items-start gap-3">
                            <span className="text-[11px] font-semibold text-muted-foreground whitespace-nowrap pt-0.5">Impacted NDCs:</span>
                            <div className="flex flex-wrap gap-1.5">
                              {row.impactedNdcs.map((ndc) => (
                                <Badge key={ndc} variant="outline" className="font-mono text-[11px] bg-white border-border px-2 py-0.5">{ndc}</Badge>
                              ))}
                            </div>
                          </div>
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
  const [generatedReport, setGeneratedReport] = useState<{ reportCode: string; application: string } | null>(null)

  const selectedReportData = REPORT_TYPES.find((r) => r.id === selectedReport)
  const isCarrierListOnly = CARRIER_LIST_ONLY_APPS.includes(application)

  const availableReportNames = useMemo(() => {
    if (application === "all") return []
    return REPORT_NAME_MAP[application] || []
  }, [application])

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
    const finalReportCode = reportName !== "all" ? reportName : availableReportNames[0] || application
    setIsGenerating(true)
    setGeneratedReport(null)
    setTimeout(() => {
      setIsGenerating(false)
      setGeneratedReport({ reportCode: finalReportCode, application })
      toast.success(`Report ${finalReportCode} generated successfully`)
    }, 1800)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Reporting Center</h1>
        <p className="text-sm text-muted-foreground mt-1">Generate and download impact reports for analysis and compliance</p>
      </div>

      {/* Main 2-column layout */}
      <div className="flex gap-5 items-start">
        {/* Left Column */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Report Filters */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                Report Filters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-5">
                {/* Application & Report Name */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs font-medium text-foreground">Application</Label>
                    <Select value={application} onValueChange={(val) => {
                      setApplication(val)
                      setGeneratedReport(null)
                      if (CARRIER_LIST_ONLY_APPS.includes(val)) { setDateFrom(""); setDateThru(""); setGpiLevel("all") }
                    }}>
                      <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select Application" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Applications</SelectItem>
                        {APPLICATION_OPTIONS.map((opt) => (<SelectItem key={opt} value={opt}>{opt}</SelectItem>))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-foreground">Report Name</Label>
                    <Select value={reportName} onValueChange={(val) => { setReportName(val); setGeneratedReport(null) }} disabled={application === "all" || availableReportNames.length === 0}>
                      <SelectTrigger className="mt-1.5">
                        <SelectValue placeholder={application === "all" ? "Select Application first" : availableReportNames.length === 0 ? "No reports available" : "Select Report Name"} />
                      </SelectTrigger>
                      <SelectContent>
                        {availableReportNames.length > 1 && <SelectItem value="all">All Reports</SelectItem>}
                        {availableReportNames.map((code) => (<SelectItem key={code} value={code}>{code}</SelectItem>))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {isCarrierListOnly && (
                  <p className="text-xs text-[#0066CC] flex items-center gap-1 -mt-2">
                    <AlertCircle className="h-3 w-3" />
                    This application only requires Carrier ID and List ID
                  </p>
                )}

                {/* Carrier ID */}
                <div>
                  <Label className="text-xs font-medium text-foreground">Carrier ID</Label>
                  <div className="grid grid-cols-2 gap-4 mt-1.5">
                    <div>
                      <Label className="text-[11px] text-muted-foreground">From</Label>
                      <Input placeholder="From Carrier ID" value={carrierIdFrom} onChange={(e) => setCarrierIdFrom(e.target.value)} className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-[11px] text-muted-foreground">Through</Label>
                      <Input placeholder="Through Carrier ID" value={carrierIdThru} onChange={(e) => setCarrierIdThru(e.target.value)} className="mt-1" />
                    </div>
                  </div>
                </div>

                {/* List ID */}
                <div>
                  <Label className="text-xs font-medium text-foreground">List ID</Label>
                  <div className="grid grid-cols-2 gap-4 mt-1.5">
                    <div>
                      <Label className="text-[11px] text-muted-foreground">From</Label>
                      <Input placeholder="From List ID" value={listIdFrom} onChange={(e) => setListIdFrom(e.target.value)} className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-[11px] text-muted-foreground">Through</Label>
                      <Input placeholder="Through List ID" value={listIdThru} onChange={(e) => setListIdThru(e.target.value)} className="mt-1" />
                    </div>
                  </div>
                </div>

                {/* Algorithm & GPI Level */}
                {!isCarrierListOnly && (
                  <>
                    <div>
                      <Label className="text-xs font-medium text-foreground">Algorithm</Label>
                      <p className="text-[11px] text-muted-foreground mb-1.5">Select a date range (max 10 years)</p>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-[11px] text-muted-foreground">From</Label>
                          <Input type="date" value={dateFrom} onChange={(e) => handleDateFromChange(e.target.value)} max={dateThru || undefined} className="mt-1" />
                        </div>
                        <div>
                          <Label className="text-[11px] text-muted-foreground">Through</Label>
                          <Input type="date" value={dateThru} onChange={(e) => setDateThru(e.target.value)} min={dateFrom || undefined} max={dateFrom ? getMaxDate(dateFrom) : undefined} className="mt-1" />
                        </div>
                      </div>
                      {dateError && (
                        <p className="text-xs text-[#EF4444] mt-1.5 flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />{dateError}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-foreground">GPI Level</Label>
                      <Select value={gpiLevel} onValueChange={setGpiLevel}>
                        <SelectTrigger className="mt-1.5"><SelectValue placeholder="All Levels" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Levels</SelectItem>
                          <SelectItem value="2">GPI-2 (Group)</SelectItem>
                          <SelectItem value="4">GPI-4 (Class)</SelectItem>
                          <SelectItem value="6">GPI-6 (Sub-Class)</SelectItem>
                          <SelectItem value="8">GPI-8 (Base Name)</SelectItem>
                          <SelectItem value="10">GPI-10 (Name Extension)</SelectItem>
                          <SelectItem value="12">GPI-12 (Dosage Form)</SelectItem>
                          <SelectItem value="14">GPI-14 (Strength)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Select Report Type */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Select Report Type</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {REPORT_TYPES.map((report) => {
                const isSelected = selectedReport === report.id
                return (
                  <button key={report.id} onClick={() => setSelectedReport(report.id)} className={`w-full flex items-center gap-4 p-4 rounded-lg border transition-all text-left ${isSelected ? "border-[#00A758] bg-[#F0FDF4]" : "border-border hover:bg-secondary/50"}`}>
                    <div className={`shrink-0 rounded-lg p-2.5 ${report.iconBg}`}>
                      <FileText className={`h-5 w-5 ${report.iconColor}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground">{report.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{report.description}</p>
                    </div>
                    {isSelected && <CheckCircle2 className="h-5 w-5 text-[#00A758] shrink-0" />}
                  </button>
                )
              })}
            </CardContent>
          </Card>

          {/* Output Format */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-base font-semibold text-foreground mb-4">Output Format</h3>
              <div className="grid grid-cols-3 gap-4">
                <Button className="bg-[#00A758] hover:bg-[#008C48] text-white h-11" onClick={() => toast.success("Downloading CSV report...")}><Download className="h-4 w-4 mr-2" />Download CSV</Button>
                <Button className="bg-[#EF4444] hover:bg-[#DC2626] text-white h-11" onClick={() => toast.success("Downloading PDF report...")}><Download className="h-4 w-4 mr-2" />Download PDF</Button>
                <Button className="bg-[#0066CC] hover:bg-[#0052A3] text-white h-11" onClick={() => toast.success("Downloading Excel report...")}><Download className="h-4 w-4 mr-2" />Download Excel</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="w-[300px] shrink-0 space-y-5">
          {/* Report Summary */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Report Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2.5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Selected Type:</span>
                  <span className="font-medium text-foreground text-right text-xs max-w-[160px] truncate">{selectedReportData?.title || ""}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Application:</span>
                  <span className="font-medium text-foreground text-right text-xs max-w-[160px] truncate">{application === "all" ? "All" : application}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Report Name:</span>
                  <span className="font-medium text-foreground text-right text-xs">{reportName === "all" ? (application === "all" ? "All" : availableReportNames.length === 0 ? "N/A" : "All") : reportName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Carrier ID:</span>
                  <span className="font-medium text-foreground text-xs">{carrierIdFrom || carrierIdThru ? `${carrierIdFrom || "*"} - ${carrierIdThru || "*"}` : "All"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">List ID:</span>
                  <span className="font-medium text-foreground text-xs">{listIdFrom || listIdThru ? `${listIdFrom || "*"} - ${listIdThru || "*"}` : "All"}</span>
                </div>
                {!isCarrierListOnly && (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Algorithm:</span>
                      <span className="font-medium text-foreground text-xs">{dateFrom || dateThru ? `${dateFrom || "*"} to ${dateThru || "*"}` : "All"}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">GPI Level:</span>
                      <span className="font-medium text-foreground text-xs">{gpiLevel === "all" ? "All" : `GPI-${gpiLevel}`}</span>
                    </div>
                  </>
                )}
              </div>

              <Separator className="my-3" />

              <Button
                className="w-full bg-[#00A758] hover:bg-[#008a49] text-white h-12 font-bold text-sm shadow-md"
                onClick={handleGenerateReport}
                disabled={isGenerating || application === "all"}
              >
                {isGenerating ? (
                  <><Loader2 className="h-5 w-5 mr-2 animate-spin" />Generating...</>
                ) : (
                  <><Play className="h-5 w-5 mr-2" />Generate Report</>
                )}
              </Button>
              {application === "all" && (
                <p className="text-[11px] text-muted-foreground mt-2 text-center">Select an Application to generate</p>
              )}
            </CardContent>
          </Card>

          {/* Recent Reports */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Recent Reports</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {RECENT_REPORTS.map((report) => (
                <div key={report.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-secondary/50 transition-colors">
                  <FileText className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#0066CC]">{report.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{report.date} &bull; {report.size}</p>
                    <p className="text-xs text-muted-foreground">Generated by {report.generatedBy}</p>
                  </div>
                  <button className="text-xs font-medium text-[#0066CC] hover:underline shrink-0 mt-0.5" onClick={() => toast.success(`Downloading ${report.name}...`)}>Download</button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* INLINE GENERATED REPORT */}
      {isGenerating && (
        <Card className="border-2 border-[#00A758]/30">
          <CardContent className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-10 w-10 text-[#00A758] animate-spin" />
              <p className="text-sm font-medium text-foreground">Generating report...</p>
              <p className="text-xs text-muted-foreground">Processing GPI wildcard entries and impacted NDCs</p>
            </div>
          </CardContent>
        </Card>
      )}

      {generatedReport && !isGenerating && (
        <InlineReportViewer
          reportCode={generatedReport.reportCode}
          application={generatedReport.application}
          listIdFrom={listIdFrom}
          listIdThru={listIdThru}
          onClose={() => setGeneratedReport(null)}
        />
      )}
    </div>
  )
}
