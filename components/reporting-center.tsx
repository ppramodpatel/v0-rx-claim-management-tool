"use client"

import { useState, useMemo, useEffect, useRef } from "react"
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
  Loader2,
} from "lucide-react"
import { toast } from "sonner"

type ReportType = {
  id: string
  title: string
  description: string
  iconBg: string
  iconColor: string
}

const REPORT_TYPES: ReportType[] = [
  {
    id: "pre-load",
    title: "Pre-Load Impact Report",
    description: "Analysis before GPI reclassification is applied",
    iconBg: "bg-blue-100",
    iconColor: "text-[#0066CC]",
  },
  {
    id: "post-load",
    title: "Post-Load Impact Report",
    description: "Validation after GPI reclassification is completed",
    iconBg: "bg-green-100",
    iconColor: "text-[#00A758]",
  },
  {
    id: "carrier-level",
    title: "Carrier-Level Report",
    description: "Carrier-specific impact and movement analysis",
    iconBg: "bg-orange-100",
    iconColor: "text-orange-600",
  },
  {
    id: "gpi-location",
    title: "GPI Location Report",
    description: "All lists where a specific GPI is placed",
    iconBg: "bg-red-100",
    iconColor: "text-red-600",
  },
  {
    id: "utilization",
    title: "Utilization Report",
    description: "Member impact and prescription volume analysis",
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
  },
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
  "Contingent Therapy Schedule": [
    "RCGC1016A", "RCGC1016B", "RCGC1016E", "RCGC1016M", "RCGC1016O",
  ],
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

// --- REPORT DATA (from RCGCD001WU PDF) ---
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
}

type ReportListGroup = {
  listName: string
  rows: ReportRow[]
  count: number
}

function buildRCGCD001WUData(): ReportListGroup[] {
  return [
    {
      listName: "*AAAAAAAAA",
      rows: [
        { listName: "*AAAAAAAAA", existingGpiId: "66109902200320", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "11/11/02", termedDate: "", sts: "y", newGpiId: "66109902200620", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 50-0.2 MG" },
        { listName: "*AAAAAAAAA", existingGpiId: "66109902200330", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "11/11/02", termedDate: "", sts: "y", newGpiId: "66109902200630", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 75-0.2 MG" },
      ],
      count: 2,
    },
    {
      listName: "*BNSCMS",
      rows: [
        { listName: "*BNSCMS", existingGpiId: "66109902200320", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "11/11/02", termedDate: "", sts: "y", newGpiId: "66109902200620", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 50-0.2 MG" },
        { listName: "*BNSCMS", existingGpiId: "66109902200330", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "11/11/02", termedDate: "", sts: "y", newGpiId: "66109902200630", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 75-0.2 MG" },
      ],
      count: 2,
    },
    {
      listName: "A-CATAST",
      rows: [
        { listName: "A-CATAST", existingGpiId: "77************", gpiName: "VITAMINS", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "R", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TAB 500 MG" },
        { listName: "A-CATAST", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "R", newGpiId: "82992006550330", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-VIT C-E & MINERALS TAB 60-1 MG" },
        { listName: "A-CATAST", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "R", newGpiId: "82992008700130", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU CAP 106-1 MG" },
        { listName: "A-CATAST", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "R", newGpiId: "82992008700330", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU TAB 106-1 MG" },
        { listName: "A-CATAST", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "P", newGpiId: "84200007302000", newGpiName: "FERRIC SUBSULFATE SOLN" },
        { listName: "A-CATAST", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "P", newGpiId: "96525052802000", newGpiName: "FERRIC SUBSULFATE (BULK) SOLN" },
        { listName: "A-CATAST", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "12/31/00", termedDate: "12/31/39", sts: "P", newGpiId: "96525052802900", newGpiName: "FERRIC SUBSULFATE (BULK) POWDER" },
      ],
      count: 7,
    },
    {
      listName: "AFSTEST01",
      rows: [
        { listName: "AFSTEST01", existingGpiId: "49102030002010", gpiName: "GLYCOPYRROLATE INJ 0.2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "49102030002012", newGpiName: "GLYCOPYRROLATE INJ 0.4 MG/2ML (0.2 MG/ML)" },
        { listName: "AFSTEST01", existingGpiId: "49102030002010", gpiName: "GLYCOPYRROLATE INJ 0.2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "49102030002013", newGpiName: "GLYCOPYRROLATE INJ 1 MG/5ML (0.2 MG/ML)" },
        { listName: "AFSTEST01", existingGpiId: "49102030002010", gpiName: "GLYCOPYRROLATE INJ 0.2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "49102030002014", newGpiName: "GLYCOPYRROLATE INJ 4 MG/20ML (0.2 MG/ML)" },
        { listName: "AFSTEST01", existingGpiId: "65100055102005", gpiName: "MORPHINE SULFATE INJ 2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "65100055102055", newGpiName: "MORPHINE SULFATE INJ PF 2 MG/ML" },
        { listName: "AFSTEST01", existingGpiId: "65100055102005", gpiName: "MORPHINE SULFATE INJ 2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "65100055102057", newGpiName: "MORPHINE SULFATE IV SOLN PF 2 MG/ML" },
        { listName: "AFSTEST01", existingGpiId: "65100055107460", gpiName: "MORPHINE SULFATE TAB CR 100 MG", msc: "*", effectiveDate: "2/02/01", termedDate: "8/01/01", sts: "F", newGpiId: "65100055100460", newGpiName: "MORPHINE SULFATE TAB ER 100 MG" },
        { listName: "AFSTEST01", existingGpiId: "66109902200320", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "2/12/02", termedDate: "", sts: "F", newGpiId: "66109902200620", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 50-0.2 MG" },
        { listName: "AFSTEST01", existingGpiId: "66109902200330", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "2/12/02", termedDate: "", sts: "F", newGpiId: "66109902200630", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 75-0.2 MG" },
        { listName: "AFSTEST01", existingGpiId: "74200010102005", gpiName: "ATRACURIUM BESYLATE IV SOLN", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "74200010102010", newGpiName: "ATRACURIUM BESYLATE PF IV SOLN 50 MG/5ML" },
        { listName: "AFSTEST01", existingGpiId: "74200010102005", gpiName: "ATRACURIUM BESYLATE IV SOLN", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "74200010102020", newGpiName: "ATRACURIUM BESYLATE IV SOLN 100 MG/10ML" },
        { listName: "AFSTEST01", existingGpiId: "77************", gpiName: "VITAMINS", msc: "*", effectiveDate: "5/06/98", termedDate: "", sts: "F", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TAB 500 MG" },
        { listName: "AFSTEST01", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", effectiveDate: "5/28/98", termedDate: "", sts: "F", newGpiId: "82992006550330", newGpiName: "IRON POLYSACCH-FA-B COMPLEX-VIT C-E & MINERALS TAB 60-1 MG" },
        { listName: "AFSTEST01", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", effectiveDate: "5/28/98", termedDate: "", sts: "F", newGpiId: "82992008700130", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU CAP 106-1 MG" },
        { listName: "AFSTEST01", existingGpiId: "78************", gpiName: "MULTIVITAMINS", msc: "*", effectiveDate: "5/28/98", termedDate: "", sts: "F", newGpiId: "82992008700330", newGpiName: "FERROUS FUMARATE-FA-B COMPLEX-C-ZN-MG-MN-CU TAB 106-1 MG" },
        { listName: "AFSTEST01", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", msc: "*", effectiveDate: "9/27/99", termedDate: "", sts: "F", newGpiId: "84200007302000", newGpiName: "FERRIC SUBSULFATE SOLN" },
        { listName: "AFSTEST01", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", msc: "*", effectiveDate: "9/27/99", termedDate: "", sts: "F", newGpiId: "96525052802000", newGpiName: "FERRIC SUBSULFATE (BULK) SOLN" },
        { listName: "AFSTEST01", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", msc: "*", effectiveDate: "9/27/99", termedDate: "", sts: "F", newGpiId: "96525052802900", newGpiName: "FERRIC SUBSULFATE (BULK) POWDER" },
        { listName: "AFSTEST01", existingGpiId: "83100020202035", gpiName: "HEPARIN SODIUM (PORCINE)", msc: "*", effectiveDate: "1/15/01", termedDate: "12/31/39", sts: "F", newGpiId: "83100020202034", newGpiName: "HEPARIN SODIUM (PORCINE) PF INJ 5000 UNIT/0.5ML" },
      ],
      count: 23,
    },
    {
      listName: "COFBM1",
      rows: [
        { listName: "COFBM1", existingGpiId: "49102030002010", gpiName: "GLYCOPYRROLATE INJ 0.2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "49102030002012", newGpiName: "GLYCOPYRROLATE INJ 0.4 MG/2ML (0.2 MG/ML)" },
        { listName: "COFBM1", existingGpiId: "49102030002010", gpiName: "GLYCOPYRROLATE INJ 0.2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "49102030002013", newGpiName: "GLYCOPYRROLATE INJ 1 MG/5ML (0.2 MG/ML)" },
        { listName: "COFBM1", existingGpiId: "49102030002010", gpiName: "GLYCOPYRROLATE INJ 0.2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "49102030002014", newGpiName: "GLYCOPYRROLATE INJ 4 MG/20ML (0.2 MG/ML)" },
        { listName: "COFBM1", existingGpiId: "65100055102005", gpiName: "MORPHINE SULFATE INJ 2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "65100055102055", newGpiName: "MORPHINE SULFATE INJ PF 2 MG/ML" },
        { listName: "COFBM1", existingGpiId: "65100055102005", gpiName: "MORPHINE SULFATE INJ 2 MG", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "65100055102057", newGpiName: "MORPHINE SULFATE IV SOLN PF 2 MG/ML" },
        { listName: "COFBM1", existingGpiId: "65100055107460", gpiName: "MORPHINE SULFATE TAB CR 100 MG", msc: "*", effectiveDate: "2/02/01", termedDate: "8/01/01", sts: "F", newGpiId: "65100055100460", newGpiName: "MORPHINE SULFATE TAB ER 100 MG" },
        { listName: "COFBM1", existingGpiId: "66109902200320", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "2/12/02", termedDate: "", sts: "F", newGpiId: "66109902200620", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 50-0.2 MG" },
        { listName: "COFBM1", existingGpiId: "66109902200330", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "2/12/02", termedDate: "", sts: "F", newGpiId: "66109902200630", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 75-0.2 MG" },
        { listName: "COFBM1", existingGpiId: "74200010102005", gpiName: "ATRACURIUM BESYLATE IV SOLN", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "74200010102010", newGpiName: "ATRACURIUM BESYLATE PF IV SOLN 50 MG/5ML" },
        { listName: "COFBM1", existingGpiId: "74200010102005", gpiName: "ATRACURIUM BESYLATE IV SOLN", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "74200010102020", newGpiName: "ATRACURIUM BESYLATE IV SOLN 100 MG/10ML" },
        { listName: "COFBM1", existingGpiId: "74200013102010", gpiName: "CISATRACURIUM BESYLATE IV SOLN", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "74200013102014", newGpiName: "CISATRACURIUM BESYLATE (PF) IV SOLN 10 MG/5ML" },
        { listName: "COFBM1", existingGpiId: "74200013102010", gpiName: "CISATRACURIUM BESYLATE IV SOLN", msc: "*", effectiveDate: "1/01/91", termedDate: "12/31/39", sts: "F", newGpiId: "74200013102016", newGpiName: "CISATRACURIUM BESYLATE IV SOLN 20 MG/10ML" },
        { listName: "COFBM1", existingGpiId: "77************", gpiName: "VITAMINS", msc: "*", effectiveDate: "5/06/98", termedDate: "", sts: "F", newGpiId: "39450050000350", newGpiName: "NIACIN (ANTIHYPERLIPIDEMIC) TAB 500 MG" },
        { listName: "COFBM1", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", msc: "*", effectiveDate: "9/27/99", termedDate: "", sts: "F", newGpiId: "84200007302000", newGpiName: "FERRIC SUBSULFATE SOLN" },
        { listName: "COFBM1", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", msc: "*", effectiveDate: "9/27/99", termedDate: "", sts: "F", newGpiId: "96525052802000", newGpiName: "FERRIC SUBSULFATE (BULK) SOLN" },
        { listName: "COFBM1", existingGpiId: "82************", gpiName: "HEMATOPOIETIC AGENTS", msc: "*", effectiveDate: "9/27/99", termedDate: "", sts: "F", newGpiId: "96525052802900", newGpiName: "FERRIC SUBSULFATE (BULK) POWDER" },
        { listName: "COFBM1", existingGpiId: "83100020202035", gpiName: "HEPARIN SODIUM (PORCINE)", msc: "*", effectiveDate: "1/15/01", termedDate: "12/31/39", sts: "F", newGpiId: "83100020202034", newGpiName: "HEPARIN SODIUM (PORCINE) PF INJ 5000 UNIT/0.5ML" },
      ],
      count: 21,
    },
    {
      listName: "BIMCT01",
      rows: [
        { listName: "BIMCT01", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "1/10/10", termedDate: "12/31/39", sts: "P", newGpiId: "84200007302000", newGpiName: "FERRIC SUBSULFATE SOLN" },
        { listName: "BIMCT01", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "1/10/10", termedDate: "12/31/39", sts: "P", newGpiId: "96525052802000", newGpiName: "FERRIC SUBSULFATE (BULK) SOLN" },
        { listName: "BIMCT01", existingGpiId: "823000********", gpiName: "IRON", msc: "*", effectiveDate: "1/10/10", termedDate: "12/31/39", sts: "P", newGpiId: "96525052802900", newGpiName: "FERRIC SUBSULFATE (BULK) POWDER" },
      ],
      count: 3,
    },
    {
      listName: "BWTEST",
      rows: [
        { listName: "BWTEST", existingGpiId: "66109902200320", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "2/11/04", termedDate: "", sts: "R", newGpiId: "66109902200620", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 50-0.2 MG" },
        { listName: "BWTEST", existingGpiId: "66109902200330", gpiName: "DICLOFENAC W/ MISOPROSTOL", msc: "*", effectiveDate: "2/11/04", termedDate: "", sts: "R", newGpiId: "66109902200630", newGpiName: "DICLOFENAC W/ MISOPROSTOL TAB DELAYED RELEASE 75-0.2 MG" },
      ],
      count: 2,
    },
  ]
}

// -- helpers --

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

// ----------- REPORT VIEWER ----------------
function ReportViewer({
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
  const reportRef = useRef<HTMLDivElement>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const ROWS_PER_PAGE = 20

  const data = useMemo(() => buildRCGCD001WUData(), [])
  const allRows = useMemo(() => data.flatMap((g) => g.rows), [data])
  const totalPages = Math.max(1, Math.ceil(allRows.length / ROWS_PER_PAGE))
  const paginatedRows = allRows.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  )

  const now = new Date()
  const timestamp = `${now.toLocaleDateString("en-US")} ${now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`
  const totalListCount = data.reduce((acc, g) => acc + g.count, 0)

  const handlePrint = () => {
    window.print()
    toast.success("Print dialog opened")
  }

  return (
    <div className="space-y-4">
      {/* Report toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={onClose}>
            <X className="h-4 w-4 mr-1" />
            Close Report
          </Button>
          <Separator orientation="vertical" className="h-6" />
          <h2 className="text-lg font-bold text-foreground">{reportCode}</h2>
          <Badge className="bg-[#E6F7EF] text-[#00A758] hover:bg-[#E6F7EF]">
            {application}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-1" />
            Print
          </Button>
          <Button
            size="sm"
            className="bg-[#00A758] hover:bg-[#008C48] text-white"
            onClick={() => toast.success("Downloading report...")}
          >
            <Download className="h-4 w-4 mr-1" />
            Export
          </Button>
        </div>
      </div>

      {/* Report content */}
      <Card ref={reportRef} className="border-2 border-border">
        <CardContent className="p-0">
          {/* Report Header - mimics mainframe report */}
          <div className="bg-[#0F172A] text-white p-4 rounded-t-lg">
            <div className="flex items-center justify-between text-xs font-mono">
              <span>PPATEL13</span>
              <span>RxCLAIM (QA2) {timestamp}</span>
            </div>
            <div className="flex items-center justify-between text-xs font-mono mt-1">
              <span>{reportCode}</span>
              <span>{application}</span>
              <span>Page: {currentPage} of {totalPages}</span>
            </div>
            <div className="text-center mt-3">
              <p className="text-sm font-semibold tracking-wide">WILDCARD ENTRIES</p>
              <p className="text-xs text-gray-300 mt-0.5">WILDCARDS THAT MAY BE ADDED</p>
            </div>
            <div className="flex justify-between text-xs font-mono mt-2 text-gray-300">
              <span>From List ID: {listIdFrom || "BEGINNING"}</span>
              <span>To List ID: {listIdThru || "END"}</span>
            </div>
          </div>

          {/* Column headers */}
          <div className="overflow-x-auto">
            <table className="w-full text-[12px] font-mono">
              <thead>
                <tr className="bg-secondary border-b-2 border-border">
                  <th className="px-3 py-2.5 text-left text-xs font-bold text-foreground whitespace-nowrap">Plan GPI List Name</th>
                  <th className="px-3 py-2.5 text-left text-xs font-bold text-foreground whitespace-nowrap">Existing GPI ID</th>
                  <th className="px-3 py-2.5 text-left text-xs font-bold text-foreground whitespace-nowrap">GPI Name</th>
                  <th className="px-2 py-2.5 text-center text-xs font-bold text-foreground whitespace-nowrap">MSC</th>
                  <th className="px-3 py-2.5 text-left text-xs font-bold text-foreground whitespace-nowrap">Effective Date</th>
                  <th className="px-3 py-2.5 text-left text-xs font-bold text-foreground whitespace-nowrap">Termed Date</th>
                  <th className="px-2 py-2.5 text-center text-xs font-bold text-foreground whitespace-nowrap">Sts</th>
                  <th className="px-3 py-2.5 text-left text-xs font-bold text-foreground whitespace-nowrap">New GPI ID</th>
                  <th className="px-3 py-2.5 text-left text-xs font-bold text-foreground whitespace-nowrap">New GPI Name</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRows.map((row, idx) => {
                  const globalIdx = (currentPage - 1) * ROWS_PER_PAGE + idx
                  const prevRow = globalIdx > 0 ? allRows[globalIdx - 1] : null
                  const isNewList = !prevRow || prevRow.listName !== row.listName

                  // Find the group summary row
                  const nextRow = globalIdx < allRows.length - 1 ? allRows[globalIdx + 1] : null
                  const isLastInList = !nextRow || nextRow.listName !== row.listName
                  const group = data.find((g) => g.listName === row.listName)

                  return (
                    <>
                      {isNewList && idx !== 0 && (
                        <tr key={`sep-${idx}`}>
                          <td colSpan={9} className="h-1 bg-border" />
                        </tr>
                      )}
                      <tr
                        key={idx}
                        className={`border-b border-border/50 hover:bg-blue-50/50 transition-colors ${
                          isNewList ? "bg-secondary/30" : ""
                        }`}
                      >
                        <td className="px-3 py-1.5 text-foreground whitespace-nowrap font-semibold">
                          {isNewList ? row.listName : ""}
                        </td>
                        <td className="px-3 py-1.5 text-foreground whitespace-nowrap">
                          {row.existingGpiId}
                        </td>
                        <td className="px-3 py-1.5 text-foreground whitespace-nowrap max-w-[200px] truncate" title={row.gpiName}>
                          {row.gpiName}
                        </td>
                        <td className="px-2 py-1.5 text-center text-foreground">
                          {row.msc}
                        </td>
                        <td className="px-3 py-1.5 text-foreground whitespace-nowrap">
                          {row.effectiveDate}
                        </td>
                        <td className="px-3 py-1.5 text-foreground whitespace-nowrap">
                          {row.termedDate || ""}
                        </td>
                        <td className="px-2 py-1.5 text-center">
                          <span
                            className={`font-bold ${
                              row.sts === "F"
                                ? "text-[#0066CC]"
                                : row.sts === "R"
                                  ? "text-[#EF4444]"
                                  : row.sts === "P"
                                    ? "text-[#F59E0B]"
                                    : row.sts === "N"
                                      ? "text-[#00A758]"
                                      : "text-foreground"
                            }`}
                          >
                            {row.sts}
                          </span>
                        </td>
                        <td className="px-3 py-1.5 text-[#0066CC] font-semibold whitespace-nowrap">
                          {row.newGpiId}
                        </td>
                        <td className="px-3 py-1.5 text-foreground whitespace-nowrap max-w-[280px] truncate" title={row.newGpiName}>
                          {row.newGpiName}
                        </td>
                      </tr>
                      {isLastInList && group && (
                        <tr key={`count-${idx}`} className="bg-secondary/60">
                          <td colSpan={9} className="px-3 py-1.5 text-xs font-semibold text-muted-foreground">
                            Number of Plan GPI for List {row.listName}: {group.count}
                          </td>
                        </tr>
                      )}
                    </>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Report footer */}
          <div className="bg-secondary/50 border-t-2 border-border px-4 py-3 flex items-center justify-between">
            <div className="text-xs text-muted-foreground font-mono">
              Optum Development - RXDV1 &bull; Total Records: {totalListCount} &bull;{" "}
              {data.length} List(s)
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => p - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-xs font-medium text-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// -------------- MAIN COMPONENT ----------------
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

  // Generated report state
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedReport, setGeneratedReport] = useState<{
    reportCode: string
    application: string
  } | null>(null)

  const selectedReportData = REPORT_TYPES.find((r) => r.id === selectedReport)
  const isCarrierListOnly = CARRIER_LIST_ONLY_APPS.includes(application)

  const availableReportNames = useMemo(() => {
    if (application === "all") return []
    return REPORT_NAME_MAP[application] || []
  }, [application])

  useEffect(() => {
    setReportName("all")
  }, [application])

  useEffect(() => {
    if (availableReportNames.length === 1) {
      setReportName(availableReportNames[0])
    }
  }, [availableReportNames])

  const dateError = useMemo(
    () => validateDateRange(dateFrom, dateThru),
    [dateFrom, dateThru]
  )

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
    const finalReportCode =
      reportName !== "all" ? reportName : availableReportNames[0] || application
    setIsGenerating(true)
    // Simulate generation
    setTimeout(() => {
      setIsGenerating(false)
      setGeneratedReport({
        reportCode: finalReportCode,
        application,
      })
      toast.success(`Report ${finalReportCode} generated successfully`)
    }, 1800)
  }

  // If a report is generated, show the viewer full width
  if (generatedReport) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Reporting Center
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Generate and download impact reports for analysis and compliance
          </p>
        </div>
        <ReportViewer
          reportCode={generatedReport.reportCode}
          application={generatedReport.application}
          listIdFrom={listIdFrom}
          listIdThru={listIdThru}
          onClose={() => setGeneratedReport(null)}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          Reporting Center
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Generate and download impact reports for analysis and compliance
        </p>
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
                    <Label className="text-xs font-medium text-foreground">
                      Application
                    </Label>
                    <Select
                      value={application}
                      onValueChange={(val) => {
                        setApplication(val)
                        if (CARRIER_LIST_ONLY_APPS.includes(val)) {
                          setDateFrom("")
                          setDateThru("")
                          setGpiLevel("all")
                        }
                      }}
                    >
                      <SelectTrigger className="mt-1.5">
                        <SelectValue placeholder="Select Application" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Applications</SelectItem>
                        {APPLICATION_OPTIONS.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-foreground">
                      Report Name
                    </Label>
                    <Select
                      value={reportName}
                      onValueChange={setReportName}
                      disabled={
                        application === "all" ||
                        availableReportNames.length === 0
                      }
                    >
                      <SelectTrigger className="mt-1.5">
                        <SelectValue
                          placeholder={
                            application === "all"
                              ? "Select Application first"
                              : availableReportNames.length === 0
                                ? "No reports available"
                                : "Select Report Name"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {availableReportNames.length > 1 && (
                          <SelectItem value="all">All Reports</SelectItem>
                        )}
                        {availableReportNames.map((code) => (
                          <SelectItem key={code} value={code}>
                            {code}
                          </SelectItem>
                        ))}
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
                  <Label className="text-xs font-medium text-foreground">
                    Carrier ID
                  </Label>
                  <div className="grid grid-cols-2 gap-4 mt-1.5">
                    <div>
                      <Label className="text-[11px] text-muted-foreground">
                        From
                      </Label>
                      <Input
                        placeholder="From Carrier ID"
                        value={carrierIdFrom}
                        onChange={(e) => setCarrierIdFrom(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-[11px] text-muted-foreground">
                        Through
                      </Label>
                      <Input
                        placeholder="Through Carrier ID"
                        value={carrierIdThru}
                        onChange={(e) => setCarrierIdThru(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>
                </div>

                {/* List ID */}
                <div>
                  <Label className="text-xs font-medium text-foreground">
                    List ID
                  </Label>
                  <div className="grid grid-cols-2 gap-4 mt-1.5">
                    <div>
                      <Label className="text-[11px] text-muted-foreground">
                        From
                      </Label>
                      <Input
                        placeholder="From List ID"
                        value={listIdFrom}
                        onChange={(e) => setListIdFrom(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-[11px] text-muted-foreground">
                        Through
                      </Label>
                      <Input
                        placeholder="Through List ID"
                        value={listIdThru}
                        onChange={(e) => setListIdThru(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>
                </div>

                {/* Algorithm & GPI Level */}
                {!isCarrierListOnly && (
                  <>
                    <div>
                      <Label className="text-xs font-medium text-foreground">
                        Algorithm
                      </Label>
                      <p className="text-[11px] text-muted-foreground mb-1.5">
                        Select a date range (max 10 years)
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-[11px] text-muted-foreground">
                            From
                          </Label>
                          <Input
                            type="date"
                            value={dateFrom}
                            onChange={(e) =>
                              handleDateFromChange(e.target.value)
                            }
                            max={dateThru || undefined}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-[11px] text-muted-foreground">
                            Through
                          </Label>
                          <Input
                            type="date"
                            value={dateThru}
                            onChange={(e) => setDateThru(e.target.value)}
                            min={dateFrom || undefined}
                            max={dateFrom ? getMaxDate(dateFrom) : undefined}
                            className="mt-1"
                          />
                        </div>
                      </div>
                      {dateError && (
                        <p className="text-xs text-[#EF4444] mt-1.5 flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          {dateError}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-foreground">
                        GPI Level
                      </Label>
                      <Select value={gpiLevel} onValueChange={setGpiLevel}>
                        <SelectTrigger className="mt-1.5">
                          <SelectValue placeholder="All Levels" />
                        </SelectTrigger>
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
              <CardTitle className="text-base font-semibold">
                Select Report Type
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {REPORT_TYPES.map((report) => {
                const isSelected = selectedReport === report.id
                return (
                  <button
                    key={report.id}
                    onClick={() => setSelectedReport(report.id)}
                    className={`w-full flex items-center gap-4 p-4 rounded-lg border transition-all text-left ${
                      isSelected
                        ? "border-[#00A758] bg-[#F0FDF4]"
                        : "border-border hover:bg-secondary/50"
                    }`}
                  >
                    <div
                      className={`shrink-0 rounded-lg p-2.5 ${report.iconBg}`}
                    >
                      <FileText className={`h-5 w-5 ${report.iconColor}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {report.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {report.description}
                      </p>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="h-5 w-5 text-[#00A758] shrink-0" />
                    )}
                  </button>
                )
              })}
            </CardContent>
          </Card>

          {/* Output Format */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-base font-semibold text-foreground mb-4">
                Output Format
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <Button
                  className="bg-[#00A758] hover:bg-[#008C48] text-white h-11"
                  onClick={() => toast.success("Downloading CSV report...")}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download CSV
                </Button>
                <Button
                  className="bg-[#EF4444] hover:bg-[#DC2626] text-white h-11"
                  onClick={() => toast.success("Downloading PDF report...")}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download PDF
                </Button>
                <Button
                  className="bg-[#0066CC] hover:bg-[#0052A3] text-white h-11"
                  onClick={() => toast.success("Downloading Excel report...")}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Excel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="w-[300px] shrink-0 space-y-5">
          {/* Report Summary */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">
                Report Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Selected Type:</span>
                  <span className="font-medium text-foreground text-right">
                    {selectedReportData?.title || ""}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Application:</span>
                  <span className="font-medium text-foreground text-right max-w-[180px] truncate">
                    {application === "all" ? "All" : application}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Report Name:</span>
                  <span className="font-medium text-foreground text-right">
                    {reportName === "all"
                      ? application === "all"
                        ? "All"
                        : availableReportNames.length === 0
                          ? "N/A"
                          : "All"
                      : reportName}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Carrier ID:</span>
                  <span className="font-medium text-foreground">
                    {carrierIdFrom || carrierIdThru
                      ? `${carrierIdFrom || "*"} - ${carrierIdThru || "*"}`
                      : "All"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">List ID:</span>
                  <span className="font-medium text-foreground">
                    {listIdFrom || listIdThru
                      ? `${listIdFrom || "*"} - ${listIdThru || "*"}`
                      : "All"}
                  </span>
                </div>
                {!isCarrierListOnly && (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Algorithm:</span>
                      <span className="font-medium text-foreground">
                        {dateFrom || dateThru
                          ? `${dateFrom || "*"} to ${dateThru || "*"}`
                          : "All"}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">GPI Level:</span>
                      <span className="font-medium text-foreground">
                        {gpiLevel === "all" ? "All" : `GPI-${gpiLevel}`}
                      </span>
                    </div>
                  </>
                )}
              </div>

              <Separator className="my-3" />

              {/* Generate Report Button */}
              <div className="pt-1">
                <Button
                  className="w-full bg-[#00A758] hover:bg-[#008a49] text-white h-12 font-bold text-sm shadow-md"
                  onClick={handleGenerateReport}
                  disabled={isGenerating || application === "all"}
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Play className="h-5 w-5 mr-2" />
                      Generate Report
                    </>
                  )}
                </Button>
                {application === "all" && (
                  <p className="text-[11px] text-muted-foreground mt-2 text-center">
                    Select an Application to generate
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Reports */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">
                Recent Reports
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {RECENT_REPORTS.map((report) => (
                <div
                  key={report.id}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-secondary/50 transition-colors"
                >
                  <FileText className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#0066CC]">
                      {report.name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {report.date} &bull; {report.size}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Generated by {report.generatedBy}
                    </p>
                  </div>
                  <button
                    className="text-xs font-medium text-[#0066CC] hover:underline shrink-0 mt-0.5"
                    onClick={() =>
                      toast.success(`Downloading ${report.name}...`)
                    }
                  >
                    Download
                  </button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
