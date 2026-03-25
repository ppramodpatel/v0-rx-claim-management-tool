"use client"

import { useState, useMemo, Fragment } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Info, ChevronUp, ChevronDown, Shield, Save, Trash2, FolderOpen, Plus, Pencil } from "lucide-react"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"

interface SavedConfiguration {
  id: string
  name: string
  hierarchyLevel: number
  oneToOneMapping: boolean
  teams: string[]
  createdAt: string
}

const GPI_LEVELS = [
  { level: 2, label: "Drug Group", digits: "65", description: "Antihypertensives" },
  { level: 4, label: "Drug Class", digits: "97", description: "ACE Inhibitors" },
  { level: 6, label: "Drug Subclass", digits: "00", description: "Lisinopril" },
  { level: 8, label: "Drug Name", digits: "20", description: "Base" },
  { level: 10, label: "Drug Name Extension", digits: "10", description: "Tablet" },
  { level: 12, label: "Dosage", digits: "35", description: "10mg" },
  { level: 14, label: "Strength", digits: "10", description: "Standard" },
]

const TEAM_OPTIONS = [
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
]

const IMPACTED_GPIS = [
  { gpi: "65200820001010", description: "Atorvastatin 10mg Tablet", ndcList: ["00071015523", "00071015540", "00378202077", "00378202093", "00591370110", "00591370130", "16714068201", "16714068202", "31722070210", "31722070290"] },
  { gpi: "65200820001020", description: "Atorvastatin 20mg Tablet", ndcList: ["00071015623", "00071015640", "00378202177", "00378202193", "00591370210", "00591370230", "16714068301", "16714068302", "31722070310", "31722070390", "43547035150", "43547035190"] },
  { gpi: "65200820001030", description: "Atorvastatin 40mg Tablet", ndcList: ["00071015723", "00071015740", "00378202277", "00591370310", "00591370330", "16714068401", "31722070410", "31722070490"] },
  { gpi: "65200820001040", description: "Atorvastatin 80mg Tablet", ndcList: ["00071015823", "00071015840", "00378202377", "00591370410", "16714068501", "31722070510"] },
  { gpi: "65200820002010", description: "Rosuvastatin 5mg Tablet", ndcList: ["00310075190", "00310075139", "16714089701", "31722094810", "43547043050", "43547043090", "62332004531", "62332004590"] },
  { gpi: "65200820002020", description: "Rosuvastatin 10mg Tablet", ndcList: ["00310075290", "00310075239", "16714089801", "31722094910", "43547043150", "43547043190", "62332004631", "62332004690", "68180072103", "68180072106"] },
  { gpi: "65200820002030", description: "Rosuvastatin 20mg Tablet", ndcList: ["00310075390", "00310075339", "16714089901", "31722095010", "43547043250", "62332004731", "62332004790"] },
  { gpi: "65200820002040", description: "Rosuvastatin 40mg Tablet", ndcList: ["00310075490", "00310075439", "16714090001", "31722095110", "43547043350", "62332004831"] },
  { gpi: "27100015001510", description: "Metformin 500mg Tablet", ndcList: ["00003016311", "00003016321", "00093107201", "00093107210", "00378718201", "00378718210", "00591250601", "00591250610", "16714060201", "16714060202", "31722053001", "31722053010", "43547035650", "43547035690", "62332002531", "62332002590"] },
  { gpi: "27100015001520", description: "Metformin 850mg Tablet", ndcList: ["00003016421", "00093107301", "00093107310", "00378718301", "00591250701", "00591250710", "16714060301", "31722053101", "31722053110", "43547035750", "43547035790", "62332002631", "62332002690"] },
  ]

const LIST_OVERRIDES_DATA = [
  { id: "1", name: "Standard Formulary A", desc: "Custom wildcard configuration", level: "Level 10" },
  { id: "2", name: "Medicare Part D", desc: "Default wildcard settings", level: "Level 8" },
  { id: "3", name: "Specialty Pharmacy", desc: "High-precision matching", level: "Level 12" },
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

// Sample data for Preferred Formulary GPI
const PREFERRED_GPI_LISTS = [
  { id: "PFGPI001", name: "Preferred Generic List A", status: "active" },
  { id: "PFGPI002", name: "Preferred Brand List B", status: "active" },
  { id: "PFGPI003", name: "Specialty Preferred List", status: "active" },
  { id: "PFGPI004", name: "Tier 1 Formulary", status: "active" },
  { id: "PFGPI005", name: "Legacy Preferred List", status: "inactive" },
]

// Sample data for MAC List (Carrier ID -> MAC List)
const MAC_LIST_DATA = {
  carriers: [
    { id: "1656", name: "1656 - UHC Commercial", status: "active" },
    { id: "BAM", name: "BAM - Blue Advantage", status: "active" },
    { id: "FLEXCEPT", name: "FLEXCEPT - Flex Benefits", status: "active" },
    { id: "HCRGASA", name: "HCRGASA - Healthcare Regional", status: "inactive" },
  ],
  macLists: {
    "1656": [
      { id: "MAC001", name: "MAC Standard List", status: "active" },
      { id: "MAC002", name: "MAC Generic First", status: "active" },
      { id: "MAC003", name: "MAC Legacy", status: "inactive" },
    ],
    "BAM": [
      { id: "MAC_BAM01", name: "BAM MAC Primary", status: "active" },
      { id: "MAC_BAM02", name: "BAM MAC Secondary", status: "active" },
    ],
    "FLEXCEPT": [
      { id: "MAC_FLX01", name: "Flex MAC List", status: "active" },
    ],
    "HCRGASA": [
      { id: "MAC_HCR01", name: "Regional MAC List", status: "active" },
    ],
  },
}

// Sample data for Prior Authorization GPI Lists
const PA_GPI_LISTS = [
  { id: "PAGPI001", name: "PA Required GPI List", status: "active" },
  { id: "PAGPI002", name: "Step Therapy PA List", status: "active" },
  { id: "PAGPI003", name: "Quantity Limit PA List", status: "active" },
  { id: "PAGPI004", name: "Age Restriction PA List", status: "active" },
  { id: "PAGPI005", name: "Diagnosis PA List", status: "inactive" },
]

// Sample data for Network GPI Lists
const PHARMACY_NETWORK_GPI_LISTS = [
  { id: "NETGPI001", name: "Retail Network GPI", status: "active" },
  { id: "NETGPI002", name: "Mail Order Network GPI", status: "active" },
  { id: "NETGPI003", name: "Specialty Network GPI", status: "active" },
  { id: "NETGPI004", name: "90-Day Retail Network", status: "active" },
  { id: "NETGPI005", name: "Legacy Network GPI", status: "inactive" },
]

// Sample data for Contingent Therapy Schedule
const CT_SCHEDULES = [
  { id: "CTS001", name: "Standard CT Schedule", status: "active" },
  { id: "CTS002", name: "Step Therapy Schedule", status: "active" },
  { id: "CTS003", name: "Biosimilar CT Schedule", status: "active" },
  { id: "CTS004", name: "Generic First CT", status: "active" },
  { id: "CTS005", name: "Legacy CT Schedule", status: "inactive" },
]

// Sample data for Multi-Ingredient Compound GPI Lists
const MI_COMPOUND_GPI_LISTS = [
  { id: "MIC001", name: "Topical Compound List", status: "active" },
  { id: "MIC002", name: "Injectable Compound List", status: "active" },
  { id: "MIC003", name: "Oral Compound List", status: "active" },
  { id: "MIC004", name: "Specialty Compound List", status: "active" },
  { id: "MIC005", name: "Legacy Compound List", status: "inactive" },
]

// DUR User Override Lists - Each report is a level with its own override lists
const DUR_OVERRIDE_LEVELS = [
  { code: "RCGCD012W", name: "GPI Contraindications Override Lists" },
  { code: "RCGCD013W", name: "DUPRX GPI Override List" },
  { code: "RCGCD014W", name: "DDI-DTMS GPI Override List" },
  { code: "RCGCD015W", name: "DDI-DTMS GPI Override List" },
  { code: "RCGCD020W", name: "THERDOSE GPI Override List" },
  { code: "RCGCD021W", name: "MEDLIMIT GPI List" },
  { code: "RCGCD022W", name: "Overlap Subgroup Table" },
  { code: "RCGCD023W", name: "GPI Override List" },
  { code: "RCGCD024W", name: "Super GPI O/R List" },
  { code: "RCGCD025W", name: "DIAGCAUT GPI Override List" },
  { code: "RCGCD026W", name: "DOSECHEK GPI Override List" },
  { code: "RCGCD027W", name: "GPI Override List" },
  { code: "RCGCD028W", name: "DRUG_AGE GPI Override List" },
  { code: "RCGCD029W", name: "GPI Override List" },
  { code: "RCGCD030W", name: "Super GPI O/R List" },
]

// Sample data for GPI Lists (for "GPI Lists" report type)
const GPI_LISTS = [
  { id: "GPIL001", name: "Standard GPI List", status: "active" },
  { id: "GPIL002", name: "Specialty GPI List", status: "active" },
  { id: "GPIL003", name: "Generic GPI List", status: "active" },
  { id: "GPIL004", name: "Brand GPI List", status: "active" },
  { id: "GPIL005", name: "Legacy GPI List", status: "inactive" },
]

// Sample data for DUR Override Lists (per level/report)
const DUR_OVERRIDE_LISTS: Record<string, { id: string; name: string; status: string }[]> = {
  "RCGCD012W": [
    { id: "DUR012_01", name: "Contraindication List A", status: "active" },
    { id: "DUR012_02", name: "Contraindication List B", status: "active" },
    { id: "DUR012_03", name: "Contraindication List C", status: "inactive" },
  ],
  "RCGCD013W": [
    { id: "DUR013_01", name: "DUPRX Override A", status: "active" },
    { id: "DUR013_02", name: "DUPRX Override B", status: "inactive" },
  ],
  "RCGCD014W": [
    { id: "DUR014_01", name: "DDI-DTMS List 1", status: "active" },
    { id: "DUR014_02", name: "DDI-DTMS List 2", status: "active" },
  ],
  "RCGCD015W": [
    { id: "DUR015_01", name: "DDI-DTMS Extended A", status: "active" },
    { id: "DUR015_02", name: "DDI-DTMS Extended B", status: "active" },
  ],
  "RCGCD020W": [
    { id: "DUR020_01", name: "THERDOSE Override A", status: "active" },
    { id: "DUR020_02", name: "THERDOSE Override B", status: "active" },
  ],
  "RCGCD021W": [
    { id: "DUR021_01", name: "MEDLIMIT GPI A", status: "active" },
    { id: "DUR021_02", name: "MEDLIMIT GPI B", status: "active" },
  ],
  "RCGCD022W": [
    { id: "DUR022_01", name: "Overlap Subgroup A", status: "active" },
    { id: "DUR022_02", name: "Overlap Subgroup B", status: "active" },
  ],
  "RCGCD023W": [
    { id: "DUR023_01", name: "GPI Override A", status: "active" },
    { id: "DUR023_02", name: "GPI Override B", status: "active" },
  ],
  "RCGCD024W": [
    { id: "DUR024_01", name: "Super GPI O/R A", status: "active" },
    { id: "DUR024_02", name: "Super GPI O/R B", status: "inactive" },
  ],
  "RCGCD025W": [
    { id: "DUR025_01", name: "DIAGCAUT Override A", status: "active" },
    { id: "DUR025_02", name: "DIAGCAUT Override B", status: "active" },
  ],
  "RCGCD026W": [
    { id: "DUR026_01", name: "DOSECHEK Override A", status: "active" },
    { id: "DUR026_02", name: "DOSECHEK Override B", status: "active" },
  ],
  "RCGCD027W": [
    { id: "DUR027_01", name: "GPI Override A", status: "active" },
    { id: "DUR027_02", name: "GPI Override B", status: "active" },
  ],
  "RCGCD028W": [
    { id: "DUR028_01", name: "DRUG_AGE Override A", status: "active" },
    { id: "DUR028_02", name: "DRUG_AGE Override B", status: "inactive" },
  ],
  "RCGCD029W": [
    { id: "DUR029_01", name: "GPI Override List A", status: "active" },
    { id: "DUR029_02", name: "GPI Override List B", status: "active" },
  ],
  "RCGCD030W": [
    { id: "DUR030_01", name: "Super GPI O/R Extended A", status: "active" },
    { id: "DUR030_02", name: "Super GPI O/R Extended B", status: "active" },
  ],
}

const INITIAL_SAVED_CONFIGS: SavedConfiguration[] = [
  {
    id: "config-1",
    name: "Standard Formulary Config",
    hierarchyLevel: 8,
    oneToOneMapping: false,
    teams: ["Plan GPI Options", "Preferred Formulary GPI"],
    createdAt: "2024-01-15",
  },
  {
    id: "config-2",
    name: "PA GPI Configuration",
    hierarchyLevel: 10,
    oneToOneMapping: false,
    teams: ["Member Prior Authorization", "Prior Authorization GPI Lists"],
    createdAt: "2024-02-20",
  },
  {
    id: "config-3",
    name: "Full Match (1:1)",
    hierarchyLevel: 14,
    oneToOneMapping: true,
    teams: ["MAC List"],
    createdAt: "2024-03-01",
  },
]

export function GPILevels() {
  const [selectedLevels, setSelectedLevels] = useState<number[]>([14])
  const [oneToOneMapping, setOneToOneMapping] = useState(false)
  const [defaultWildcardLevel, setDefaultWildcardLevel] = useState("8")
  const [minWildcardLevel, setMinWildcardLevel] = useState("8")
  const [selectedTeams, setSelectedTeams] = useState<string[]>(["Plan GPI Options"])
  const [useTeamDefaults, setUseTeamDefaults] = useState(true)
  const [perListOverrides, setPerListOverrides] = useState(true)
  const [listOverrides, setListOverrides] = useState(LIST_OVERRIDES_DATA)

  // Existing GPI Hierarchy Visual Selector state
  const [hierarchyLevel, setHierarchyLevel] = useState(8)
  const [wildcardLevels, setWildcardLevels] = useState<number[]>([10, 12, 14])

  // Saved Configurations
  const [savedConfigurations, setSavedConfigurations] = useState<SavedConfiguration[]>(INITIAL_SAVED_CONFIGS)
  const [showSaveForm, setShowSaveForm] = useState(false)
  const [newConfigName, setNewConfigName] = useState("")
  const [saveConfigTeams, setSaveConfigTeams] = useState<string[]>([])
  const [editingConfigId, setEditingConfigId] = useState<string | null>(null)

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

  // Preferred Formulary GPI state
  const [selectedPreferredGpiLists, setSelectedPreferredGpiLists] = useState<string[]>([])
  const [showInactivePreferredGpi, setShowInactivePreferredGpi] = useState(false)

  // MAC List state (Carrier ID -> MAC List)
  const [selectedMacCarriers, setSelectedMacCarriers] = useState<string[]>([])
  const [showInactiveMacCarriers, setShowInactiveMacCarriers] = useState(false)
  const [selectedMacLists, setSelectedMacLists] = useState<string[]>([])
  const [showInactiveMacLists, setShowInactiveMacLists] = useState(false)

  // Prior Authorization GPI Lists state
  const [selectedPaGpiLists, setSelectedPaGpiLists] = useState<string[]>([])
  const [showInactivePaGpi, setShowInactivePaGpi] = useState(false)

  // Network GPI Lists state
  const [selectedNetworkGpiLists, setSelectedNetworkGpiLists] = useState<string[]>([])
  const [showInactiveNetworkGpi, setShowInactiveNetworkGpi] = useState(false)

  // Contingent Therapy Schedule state
  const [selectedCtSchedules, setSelectedCtSchedules] = useState<string[]>([])
  const [showInactiveCtSchedules, setShowInactiveCtSchedules] = useState(false)

  // Multi-Ingredient Compound GPI Lists state
  const [selectedMiCompoundLists, setSelectedMiCompoundLists] = useState<string[]>([])
  const [showInactiveMiCompound, setShowInactiveMiCompound] = useState(false)

  // DUR User Override Lists state - now tracks selections per level
  const [expandedDurLevels, setExpandedDurLevels] = useState<string[]>([])
  const [selectedDurOverrideLists, setSelectedDurOverrideLists] = useState<Record<string, string[]>>({})
  const [showInactiveDurLists, setShowInactiveDurLists] = useState(false)

  // GPI Lists state (for "GPI Lists" report type)
  const [selectedGpiLists, setSelectedGpiLists] = useState<string[]>([])
  const [showInactiveGpiLists, setShowInactiveGpiLists] = useState(false)

  const handleSaveConfiguration = () => {
    if (!newConfigName.trim()) {
      toast.error("Please enter a configuration name")
      return
    }
    if (saveConfigTeams.length === 0) {
      toast.error("Please select at least one team")
      return
    }

    if (editingConfigId) {
      // Update existing configuration
      setSavedConfigurations((prev) =>
        prev.map((c) =>
          c.id === editingConfigId
            ? {
                ...c,
                name: newConfigName.trim(),
                hierarchyLevel,
                oneToOneMapping,
                teams: saveConfigTeams,
              }
            : c
        )
      )
      toast.success(`Configuration "${newConfigName}" updated successfully`)
      setEditingConfigId(null)
    } else {
      // Create new configuration
      const newConfig: SavedConfiguration = {
        id: `config-${Date.now()}`,
        name: newConfigName.trim(),
        hierarchyLevel,
        oneToOneMapping,
        teams: saveConfigTeams,
        createdAt: new Date().toISOString().split("T")[0],
      }
      setSavedConfigurations((prev) => [...prev, newConfig])
      toast.success(`Configuration "${newConfig.name}" saved successfully`)
    }

    setNewConfigName("")
    setSaveConfigTeams([])
    setShowSaveForm(false)
  }

  const handleEditConfiguration = (config: SavedConfiguration) => {
    setEditingConfigId(config.id)
    setNewConfigName(config.name)
    setSaveConfigTeams(config.teams)
    setHierarchyLevel(config.hierarchyLevel)
    setOneToOneMapping(config.oneToOneMapping)
    // Update selected levels based on hierarchy
    const selected = GPI_LEVELS.filter((g) => g.level <= config.hierarchyLevel).map((g) => g.level)
    setSelectedLevels(selected)
    const wc = GPI_LEVELS.filter((g) => g.level > config.hierarchyLevel).map((g) => g.level)
    setWildcardLevels(wc)
    setShowSaveForm(true)
  }

  const handleLoadConfiguration = (config: SavedConfiguration) => {
    setHierarchyLevel(config.hierarchyLevel)
    setOneToOneMapping(config.oneToOneMapping)
    setSelectedTeams(config.teams)
    setUseTeamDefaults(false)

    // Update selected levels based on hierarchy
    const selected = GPI_LEVELS.filter((g) => g.level <= config.hierarchyLevel).map((g) => g.level)
    setSelectedLevels(selected)
    const wc = GPI_LEVELS.filter((g) => g.level > config.hierarchyLevel).map((g) => g.level)
    setWildcardLevels(wc)

    toast.success(`Loaded configuration "${config.name}"`)
  }

  const handleDeleteConfiguration = (configId: string) => {
    setSavedConfigurations((prev) => prev.filter((c) => c.id !== configId))
    toast.success("Configuration deleted")
  }

  const toggleLevel = (level: number) => {
    setSelectedLevels((prev) =>
      prev.includes(level) ? prev.filter((l) => l !== level) : [...prev, level]
    )
  }

  const selectAll = () => {
    setSelectedLevels(GPI_LEVELS.map((g) => g.level))
    setHierarchyLevel(14)
    setWildcardLevels([])
  }
  const selectRange = (from: number, to: number) => {
    const levels = GPI_LEVELS.filter((g) => g.level >= from && g.level <= to).map((g) => g.level)
    setSelectedLevels(levels)
    const maxLevel = Math.max(...levels)
    setHierarchyLevel(maxLevel)
    setWildcardLevels(GPI_LEVELS.filter((g) => g.level > maxLevel).map((g) => g.level))
  }
  const clearAll = () => {
    setSelectedLevels([])
    setHierarchyLevel(0)
    setWildcardLevels(GPI_LEVELS.map((g) => g.level))
  }

  const getPattern = () => {
    return GPI_LEVELS.map((g) =>
      wildcardLevels.includes(g.level) ? "XX" : g.digits
    ).join("")
  }

  const wildcardPattern = useMemo(() => {
    if (oneToOneMapping) {
      return GPI_LEVELS.map((g) => g.digits).join("") // Full 14-digit, no wildcards
    }
    if (hierarchyLevel === 0) {
      return "XXXXXXXXXXXXXX" // All wildcarded
    }
    return GPI_LEVELS.map((g) => (g.level > hierarchyLevel ? "XX" : g.digits)).join("")
  }, [hierarchyLevel, oneToOneMapping])

  // Check if specific teams are selected
  const isPlanGpiOptions = selectedTeams.includes("Plan GPI Options")
  const isMemberPriorAuth = selectedTeams.includes("Member Prior Authorization")
  const isPreferredFormularyGpi = selectedTeams.includes("Preferred Formulary GPI")
  const isMacList = selectedTeams.includes("MAC List")
  const isPaGpiLists = selectedTeams.includes("Prior Authorization GPI Lists")
  const isNetworkGpiLists = selectedTeams.includes("Network GPI Lists")
  const isContingentTherapy = selectedTeams.includes("Contingent Therapy Schedule")
  const isMiCompoundLists = selectedTeams.includes("Multi-Ingredient Compound GPI Lists")
  const isDurOverrideLists = selectedTeams.includes("DUR User Override Lists")
  const isGpiLists = selectedTeams.includes("GPI Lists")

  // Filtered GPI Lists (for "GPI Lists" report type)
  const filteredGpiLists = useMemo(() => {
    return GPI_LISTS.filter(l => showInactiveGpiLists || l.status === "active")
  }, [showInactiveGpiLists])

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

  // Filtered Preferred GPI Lists
  const filteredPreferredGpiLists = useMemo(() => {
    return PREFERRED_GPI_LISTS.filter(l => showInactivePreferredGpi || l.status === "active")
  }, [showInactivePreferredGpi])

  // Filtered MAC Carriers
  const filteredMacCarriers = useMemo(() => {
    return MAC_LIST_DATA.carriers.filter(c => showInactiveMacCarriers || c.status === "active")
  }, [showInactiveMacCarriers])

  // Filtered MAC Lists based on selected carriers
  const filteredMacLists = useMemo(() => {
    if (selectedMacCarriers.length === 0) return []
    const lists: typeof MAC_LIST_DATA.macLists["1656"] = []
    selectedMacCarriers.forEach(cid => {
      const carrierMacLists = MAC_LIST_DATA.macLists[cid as keyof typeof MAC_LIST_DATA.macLists] || []
      carrierMacLists.forEach(l => {
        if (showInactiveMacLists || l.status === "active") {
          if (!lists.find(x => x.id === l.id)) lists.push(l)
        }
      })
    })
    return lists
  }, [selectedMacCarriers, showInactiveMacLists])

  // Filtered PA GPI Lists
  const filteredPaGpiLists = useMemo(() => {
    return PA_GPI_LISTS.filter(l => showInactivePaGpi || l.status === "active")
  }, [showInactivePaGpi])

  // Filtered Network GPI Lists
  const filteredNetworkGpiLists = useMemo(() => {
    return PHARMACY_NETWORK_GPI_LISTS.filter(l => showInactiveNetworkGpi || l.status === "active")
  }, [showInactiveNetworkGpi])

  // Filtered CT Schedules
  const filteredCtSchedules = useMemo(() => {
    return CT_SCHEDULES.filter(s => showInactiveCtSchedules || s.status === "active")
  }, [showInactiveCtSchedules])

  // Filtered MI Compound Lists
  const filteredMiCompoundLists = useMemo(() => {
    return MI_COMPOUND_GPI_LISTS.filter(l => showInactiveMiCompound || l.status === "active")
  }, [showInactiveMiCompound])

  // Get filtered DUR Override Lists for a specific level
  const getFilteredDurOverrideLists = (levelCode: string) => {
    const lists = DUR_OVERRIDE_LISTS[levelCode] || []
    return lists.filter(l => showInactiveDurLists || l.status === "active")
  }

  // Get total selected DUR override lists count
  const totalSelectedDurLists = useMemo(() => {
    return Object.values(selectedDurOverrideLists).flat().length
  }, [selectedDurOverrideLists])

  const [expandedGPIs, setExpandedGPIs] = useState<string[]>([])

  // Group GPIs by wildcard level and combine NDCs
  const groupedGPIs = useMemo(() => {
    // One-to-one mapping takes precedence - show individual GPIs like Level 14
    if (oneToOneMapping || hierarchyLevel === 14) {
      return IMPACTED_GPIS.map((g) => ({
        wildcardGPI: g.gpi,
        description: g.description,
        ndcList: g.ndcList,
        originalGPIs: [g.gpi],
      }))
    }

    if (hierarchyLevel === 0) {
      // No selection - show all GPIs wildcarded
      return [{
        wildcardGPI: "XXXXXXXXXXXXXX",
        description: "All Drug Products",
        ndcList: IMPACTED_GPIS.flatMap((g) => g.ndcList),
        originalGPIs: IMPACTED_GPIS.map((g) => g.gpi),
      }]
    }

    // Group by the selected hierarchy level
    const groups = new Map<string, { descriptions: string[]; ndcList: string[]; originalGPIs: string[] }>()

    IMPACTED_GPIS.forEach((g) => {
      // Extract prefix based on hierarchy level (level / 2 gives number of digit pairs = digits count)
      const prefixLength = hierarchyLevel
      const prefix = g.gpi.substring(0, prefixLength)
      const wildcardSuffix = "X".repeat(14 - prefixLength)
      const wildcardGPI = prefix + wildcardSuffix

      if (!groups.has(wildcardGPI)) {
        groups.set(wildcardGPI, { descriptions: [], ndcList: [], originalGPIs: [] })
      }

      const group = groups.get(wildcardGPI)!
      group.descriptions.push(g.description)
      group.ndcList.push(...g.ndcList)
      group.originalGPIs.push(g.gpi)
    })

    return Array.from(groups.entries()).map(([wildcardGPI, data]) => ({
      wildcardGPI,
      description: data.descriptions.length > 1
        ? `${data.descriptions[0]} (+${data.descriptions.length - 1} more)`
        : data.descriptions[0],
      ndcList: data.ndcList,
      originalGPIs: data.originalGPIs,
    }))
  }, [hierarchyLevel, oneToOneMapping])

  const totalNDCs = groupedGPIs.reduce((sum, g) => sum + g.ndcList.length, 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">GPI Levels & Wildcarding</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure GPI level selection, wildcarding rules, and replication depth
        </p>
      </div>

      {/* Report Selection - Full Width at Top */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Shield className="h-5 w-5 text-[#0C55B8]" />
              <div>
                <CardTitle className="text-base font-semibold">Report Selection</CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">Select reports to apply GPI configuration</p>
              </div>
            </div>
            <Badge variant="outline" className="text-[10px] font-medium border-[#0C55B8]/30 text-[#0C55B8] bg-[#0C55B8]/5">
              {selectedTeams.length} of {TEAM_OPTIONS.length} selected
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2 mb-2">
            <Button
              variant="outline"
              size="sm"
              className="text-[10px] h-6 px-2"
              onClick={() => setSelectedTeams([...TEAM_OPTIONS])}
            >
              Select All
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-[10px] h-6 px-2"
              onClick={() => {
                setSelectedTeams([])
                // Reset all cascading selections
                setSelectedPlanGpiLists([])
                setSelectedCarriers([])
                setSelectedAccounts([])
                setSelectedGroups([])
                setSelectedMembers([])
                setSelectedPriorAuths([])
                // Reset new filter selections
                setSelectedPreferredGpiLists([])
                setSelectedMacCarriers([])
                setSelectedMacLists([])
                setSelectedPaGpiLists([])
                setSelectedNetworkGpiLists([])
                setSelectedCtSchedules([])
                setSelectedMiCompoundLists([])
                setExpandedDurLevels([])
                setSelectedDurOverrideLists({})
                setSelectedGpiLists([])
              }}
            >
              Clear All
            </Button>
          </div>
          <div className="grid grid-cols-4 gap-x-4 gap-y-1.5 border border-border rounded-md p-3">
            {TEAM_OPTIONS.map((team) => (
              <div key={team} className="flex items-center gap-2.5 py-0.5">
                <Checkbox
                  checked={selectedTeams.includes(team)}
                  onCheckedChange={() => {
                    const wasSelected = selectedTeams.includes(team)
                    setSelectedTeams((prev) =>
                      prev.includes(team) ? prev.filter((t) => t !== team) : [...prev, team]
                    )
                    // Reset cascading selections when team is deselected
                    if (wasSelected) {
                      if (team === "Plan GPI Options") setSelectedPlanGpiLists([])
                      if (team === "Member Prior Authorization") {
                        setSelectedCarriers([])
                        setSelectedAccounts([])
                        setSelectedGroups([])
                        setSelectedMembers([])
                        setSelectedPriorAuths([])
                      }
                      if (team === "Preferred Formulary GPI") setSelectedPreferredGpiLists([])
                      if (team === "MAC List") {
                        setSelectedMacCarriers([])
                        setSelectedMacLists([])
                      }
                      if (team === "Prior Authorization GPI Lists") setSelectedPaGpiLists([])
                      if (team === "Network GPI Lists") setSelectedNetworkGpiLists([])
                      if (team === "Contingent Therapy Schedule") setSelectedCtSchedules([])
                      if (team === "Multi-Ingredient Compound GPI Lists") setSelectedMiCompoundLists([])
                      if (team === "DUR User Override Lists") {
                        setExpandedDurLevels([])
                        setSelectedDurOverrideLists({})
                      }
                      if (team === "GPI Lists") setSelectedGpiLists([])
                    }
                  }}
                  id={`team-gpi-${team}`}
                />
                <label htmlFor={`team-gpi-${team}`} className="text-[11px] text-foreground cursor-pointer leading-tight">
                  {team}
                </label>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <div className="flex items-center gap-2">
              <Checkbox
                checked={useTeamDefaults}
                onCheckedChange={(v) => {
                  const checked = !!v
                  setUseTeamDefaults(checked)
                  if (checked) {
                    setOneToOneMapping(false)
                  }
                }}
                id="team-defaults-gpi"
              />
              <label htmlFor="team-defaults-gpi" className="text-xs text-foreground cursor-pointer">Use Team Defaults</label>
            </div>
          </div>

          {/* Plan GPI Options - Plan GPI List selection */}
          {isPlanGpiOptions && (
            <div className="border-t pt-3 mt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#0C55B8]">Plan GPI Options Settings</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">Include Inactive</span>
                  <Switch checked={showInactivePlanLists} onCheckedChange={setShowInactivePlanLists} className="scale-75" />
                </div>
              </div>
              <div>
                <span className="text-xs font-medium text-foreground">Plan GPI List</span>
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

          {/* Member Prior Authorization - Cascading selections */}
          {isMemberPriorAuth && (
            <div className="border-t pt-3 mt-2">
              <span className="text-xs font-semibold text-[#0C55B8] block mb-2">Member Prior Authorization Settings</span>
              <div className="grid grid-cols-5 gap-3">
                {/* Carrier ID */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-medium text-foreground">Carrier ID</span>
                    <div className="flex items-center gap-1">
                      <span className="text-[8px] text-muted-foreground">Inactive</span>
                      <Switch checked={showInactiveCarriers} onCheckedChange={setShowInactiveCarriers} className="scale-[0.5]" />
                    </div>
                  </div>
                  <div className="border rounded-md p-1.5 max-h-28 overflow-y-auto bg-secondary/20">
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
                        <label htmlFor={`car-${carrier.id}`} className="text-[9px] text-foreground cursor-pointer flex-1 truncate" title={carrier.name}>{carrier.id}</label>
                        {carrier.status === "inactive" && <span className="text-[7px] text-muted-foreground">*</span>}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Account ID */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-medium text-foreground">Account ID</span>
                    <div className="flex items-center gap-1">
                      <span className="text-[8px] text-muted-foreground">Inactive</span>
                      <Switch checked={showInactiveAccounts} onCheckedChange={setShowInactiveAccounts} className="scale-[0.5]" disabled={selectedCarriers.length === 0} />
                    </div>
                  </div>
                  <div className="border rounded-md p-1.5 max-h-28 overflow-y-auto bg-secondary/20">
                    {selectedCarriers.length === 0 ? (
                      <p className="text-[8px] text-muted-foreground text-center py-2">Select Carrier first</p>
                    ) : filteredAccounts.length === 0 ? (
                      <p className="text-[8px] text-muted-foreground text-center py-2">No accounts</p>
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
                          <label htmlFor={`acc-${account.id}`} className="text-[9px] text-foreground cursor-pointer flex-1 truncate" title={account.name}>{account.id}</label>
                          {account.status === "inactive" && <span className="text-[7px] text-muted-foreground">*</span>}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Group ID */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-medium text-foreground">Group ID</span>
                    <div className="flex items-center gap-1">
                      <span className="text-[8px] text-muted-foreground">Inactive</span>
                      <Switch checked={showInactiveGroups} onCheckedChange={setShowInactiveGroups} className="scale-[0.5]" disabled={selectedAccounts.length === 0} />
                    </div>
                  </div>
                  <div className="border rounded-md p-1.5 max-h-28 overflow-y-auto bg-secondary/20">
                    {selectedAccounts.length === 0 ? (
                      <p className="text-[8px] text-muted-foreground text-center py-2">Select Account first</p>
                    ) : filteredGroups.length === 0 ? (
                      <p className="text-[8px] text-muted-foreground text-center py-2">No groups</p>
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
                          <label htmlFor={`grp-${group.id}`} className="text-[9px] text-foreground cursor-pointer flex-1 truncate" title={group.name}>{group.id}</label>
                          {group.status === "inactive" && <span className="text-[7px] text-muted-foreground">*</span>}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Member ID */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-medium text-foreground">Member ID</span>
                    <div className="flex items-center gap-1">
                      <span className="text-[8px] text-muted-foreground">Inactive</span>
                      <Switch checked={showInactiveMembers} onCheckedChange={setShowInactiveMembers} className="scale-[0.5]" disabled={selectedGroups.length === 0} />
                    </div>
                  </div>
                  <div className="border rounded-md p-1.5 max-h-28 overflow-y-auto bg-secondary/20">
                    {selectedGroups.length === 0 ? (
                      <p className="text-[8px] text-muted-foreground text-center py-2">Select Group first</p>
                    ) : filteredMembers.length === 0 ? (
                      <p className="text-[8px] text-muted-foreground text-center py-2">No members</p>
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
                          <label htmlFor={`mbr-${member.id}`} className="text-[9px] text-foreground cursor-pointer flex-1 truncate" title={member.name}>{member.id}</label>
                          {member.status === "inactive" && <span className="text-[7px] text-muted-foreground">*</span>}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Prior Auth Number */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-medium text-foreground">Prior Auth #</span>
                    <div className="flex items-center gap-1">
                      <span className="text-[8px] text-muted-foreground">Inactive</span>
                      <Switch checked={showInactivePriorAuths} onCheckedChange={setShowInactivePriorAuths} className="scale-[0.5]" disabled={selectedMembers.length === 0} />
                    </div>
                  </div>
                  <div className="border rounded-md p-1.5 max-h-28 overflow-y-auto bg-secondary/20">
                    {selectedMembers.length === 0 ? (
                      <p className="text-[8px] text-muted-foreground text-center py-2">Select Member first</p>
                    ) : filteredPriorAuths.length === 0 ? (
                      <p className="text-[8px] text-muted-foreground text-center py-2">No prior auths</p>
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
                          <label htmlFor={`pa-${auth.id}`} className="text-[9px] text-foreground cursor-pointer flex-1 truncate" title={auth.name}>{auth.id}</label>
                          {auth.status === "inactive" && <span className="text-[7px] text-muted-foreground">*</span>}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
              <p className="text-[8px] text-muted-foreground mt-1.5">* indicates inactive items</p>
            </div>
          )}

          {/* Preferred Formulary GPI - Preferred GPI List selection */}
          {isPreferredFormularyGpi && (
            <div className="border-t pt-3 mt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#0C55B8]">Preferred Formulary GPI Settings</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">Include Inactive</span>
                  <Switch checked={showInactivePreferredGpi} onCheckedChange={setShowInactivePreferredGpi} className="scale-75" />
                </div>
              </div>
              <div>
                <span className="text-xs font-medium text-foreground">Preferred GPI List</span>
                <div className="mt-1.5 border rounded-md p-2 max-h-32 overflow-y-auto bg-secondary/20">
                  {filteredPreferredGpiLists.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-2">No lists available</p>
                  ) : (
                    <div className="space-y-1">
                      {filteredPreferredGpiLists.map(list => (
                        <div key={list.id} className="flex items-center gap-2">
                          <Checkbox
                            id={`pfgpi-${list.id}`}
                            checked={selectedPreferredGpiLists.includes(list.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedPreferredGpiLists(prev => [...prev, list.id])
                              } else {
                                setSelectedPreferredGpiLists(prev => prev.filter(id => id !== list.id))
                              }
                            }}
                            className="h-3.5 w-3.5"
                          />
                          <label htmlFor={`pfgpi-${list.id}`} className="text-[11px] text-foreground cursor-pointer flex-1">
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
                {selectedPreferredGpiLists.length > 0 && (
                  <p className="text-[10px] text-muted-foreground mt-1">{selectedPreferredGpiLists.length} list(s) selected</p>
                )}
              </div>
            </div>
          )}

          {/* MAC List - Carrier ID -> MAC List selection */}
          {isMacList && (
            <div className="border-t pt-3 mt-2">
              <span className="text-xs font-semibold text-[#0C55B8] block mb-2">MAC List Settings</span>
              <div className="grid grid-cols-2 gap-3">
                {/* Carrier ID */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-medium text-foreground">Carrier ID</span>
                    <div className="flex items-center gap-1">
                      <span className="text-[8px] text-muted-foreground">Inactive</span>
                      <Switch checked={showInactiveMacCarriers} onCheckedChange={setShowInactiveMacCarriers} className="scale-[0.5]" />
                    </div>
                  </div>
                  <div className="border rounded-md p-1.5 max-h-28 overflow-y-auto bg-secondary/20">
                    {filteredMacCarriers.map(carrier => (
                      <div key={carrier.id} className="flex items-center gap-1.5 py-0.5">
                        <Checkbox
                          id={`mac-car-${carrier.id}`}
                          checked={selectedMacCarriers.includes(carrier.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedMacCarriers(prev => [...prev, carrier.id])
                            } else {
                              setSelectedMacCarriers(prev => prev.filter(id => id !== carrier.id))
                              setSelectedMacLists([])
                            }
                          }}
                          className="h-3 w-3"
                        />
                        <label htmlFor={`mac-car-${carrier.id}`} className="text-[9px] text-foreground cursor-pointer flex-1 truncate" title={carrier.name}>{carrier.id}</label>
                        {carrier.status === "inactive" && <span className="text-[7px] text-muted-foreground">*</span>}
                      </div>
                    ))}
                  </div>
                </div>

                {/* MAC List */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-medium text-foreground">MAC List</span>
                    <div className="flex items-center gap-1">
                      <span className="text-[8px] text-muted-foreground">Inactive</span>
                      <Switch checked={showInactiveMacLists} onCheckedChange={setShowInactiveMacLists} className="scale-[0.5]" disabled={selectedMacCarriers.length === 0} />
                    </div>
                  </div>
                  <div className="border rounded-md p-1.5 max-h-28 overflow-y-auto bg-secondary/20">
                    {selectedMacCarriers.length === 0 ? (
                      <p className="text-[8px] text-muted-foreground text-center py-2">Select Carrier first</p>
                    ) : filteredMacLists.length === 0 ? (
                      <p className="text-[8px] text-muted-foreground text-center py-2">No MAC lists</p>
                    ) : (
                      filteredMacLists.map(list => (
                        <div key={list.id} className="flex items-center gap-1.5 py-0.5">
                          <Checkbox
                            id={`mac-list-${list.id}`}
                            checked={selectedMacLists.includes(list.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedMacLists(prev => [...prev, list.id])
                              } else {
                                setSelectedMacLists(prev => prev.filter(id => id !== list.id))
                              }
                            }}
                            className="h-3 w-3"
                          />
                          <label htmlFor={`mac-list-${list.id}`} className="text-[9px] text-foreground cursor-pointer flex-1 truncate" title={list.name}>{list.name}</label>
                          {list.status === "inactive" && <span className="text-[7px] text-muted-foreground">*</span>}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
              <p className="text-[8px] text-muted-foreground mt-1.5">* indicates inactive items</p>
            </div>
          )}

          {/* Prior Authorization GPI Lists - PA GPI List selection */}
          {isPaGpiLists && (
            <div className="border-t pt-3 mt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#0C55B8]">Prior Authorization GPI Lists Settings</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">Include Inactive</span>
                  <Switch checked={showInactivePaGpi} onCheckedChange={setShowInactivePaGpi} className="scale-75" />
                </div>
              </div>
              <div>
                <span className="text-xs font-medium text-foreground">PA GPI List</span>
                <div className="mt-1.5 border rounded-md p-2 max-h-32 overflow-y-auto bg-secondary/20">
                  {filteredPaGpiLists.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-2">No lists available</p>
                  ) : (
                    <div className="space-y-1">
                      {filteredPaGpiLists.map(list => (
                        <div key={list.id} className="flex items-center gap-2">
                          <Checkbox
                            id={`pagpi-${list.id}`}
                            checked={selectedPaGpiLists.includes(list.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedPaGpiLists(prev => [...prev, list.id])
                              } else {
                                setSelectedPaGpiLists(prev => prev.filter(id => id !== list.id))
                              }
                            }}
                            className="h-3.5 w-3.5"
                          />
                          <label htmlFor={`pagpi-${list.id}`} className="text-[11px] text-foreground cursor-pointer flex-1">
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
                {selectedPaGpiLists.length > 0 && (
                  <p className="text-[10px] text-muted-foreground mt-1">{selectedPaGpiLists.length} list(s) selected</p>
                )}
              </div>
            </div>
          )}

          {/* Network GPI Lists - Pharmacy Network GPI List selection */}
          {isNetworkGpiLists && (
            <div className="border-t pt-3 mt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#0C55B8]">Network GPI Lists Settings</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">Include Inactive</span>
                  <Switch checked={showInactiveNetworkGpi} onCheckedChange={setShowInactiveNetworkGpi} className="scale-75" />
                </div>
              </div>
              <div>
                <span className="text-xs font-medium text-foreground">Pharmacy Network GPI List</span>
                <div className="mt-1.5 border rounded-md p-2 max-h-32 overflow-y-auto bg-secondary/20">
                  {filteredNetworkGpiLists.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-2">No lists available</p>
                  ) : (
                    <div className="space-y-1">
                      {filteredNetworkGpiLists.map(list => (
                        <div key={list.id} className="flex items-center gap-2">
                          <Checkbox
                            id={`netgpi-${list.id}`}
                            checked={selectedNetworkGpiLists.includes(list.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedNetworkGpiLists(prev => [...prev, list.id])
                              } else {
                                setSelectedNetworkGpiLists(prev => prev.filter(id => id !== list.id))
                              }
                            }}
                            className="h-3.5 w-3.5"
                          />
                          <label htmlFor={`netgpi-${list.id}`} className="text-[11px] text-foreground cursor-pointer flex-1">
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
                {selectedNetworkGpiLists.length > 0 && (
                  <p className="text-[10px] text-muted-foreground mt-1">{selectedNetworkGpiLists.length} list(s) selected</p>
                )}
              </div>
            </div>
          )}

          {/* Contingent Therapy Schedule - C.T. Schedule selection */}
          {isContingentTherapy && (
            <div className="border-t pt-3 mt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#0C55B8]">Contingent Therapy Schedule Settings</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">Include Inactive</span>
                  <Switch checked={showInactiveCtSchedules} onCheckedChange={setShowInactiveCtSchedules} className="scale-75" />
                </div>
              </div>
              <div>
                <span className="text-xs font-medium text-foreground">C.T. Schedule</span>
                <div className="mt-1.5 border rounded-md p-2 max-h-32 overflow-y-auto bg-secondary/20">
                  {filteredCtSchedules.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-2">No schedules available</p>
                  ) : (
                    <div className="space-y-1">
                      {filteredCtSchedules.map(schedule => (
                        <div key={schedule.id} className="flex items-center gap-2">
                          <Checkbox
                            id={`ct-${schedule.id}`}
                            checked={selectedCtSchedules.includes(schedule.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedCtSchedules(prev => [...prev, schedule.id])
                              } else {
                                setSelectedCtSchedules(prev => prev.filter(id => id !== schedule.id))
                              }
                            }}
                            className="h-3.5 w-3.5"
                          />
                          <label htmlFor={`ct-${schedule.id}`} className="text-[11px] text-foreground cursor-pointer flex-1">
                            {schedule.name}
                          </label>
                          {schedule.status === "inactive" && (
                            <Badge variant="outline" className="text-[8px] px-1 py-0 text-muted-foreground">Inactive</Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {selectedCtSchedules.length > 0 && (
                  <p className="text-[10px] text-muted-foreground mt-1">{selectedCtSchedules.length} schedule(s) selected</p>
                )}
              </div>
            </div>
          )}

          {/* Multi-Ingredient Compound GPI Lists - M.I.Compound GPI List selection */}
          {isMiCompoundLists && (
            <div className="border-t pt-3 mt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#0C55B8]">Multi-Ingredient Compound GPI Lists Settings</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">Include Inactive</span>
                  <Switch checked={showInactiveMiCompound} onCheckedChange={setShowInactiveMiCompound} className="scale-75" />
                </div>
              </div>
              <div>
                <span className="text-xs font-medium text-foreground">M.I.Compound GPI List</span>
                <div className="mt-1.5 border rounded-md p-2 max-h-32 overflow-y-auto bg-secondary/20">
                  {filteredMiCompoundLists.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-2">No lists available</p>
                  ) : (
                    <div className="space-y-1">
                      {filteredMiCompoundLists.map(list => (
                        <div key={list.id} className="flex items-center gap-2">
                          <Checkbox
                            id={`mic-${list.id}`}
                            checked={selectedMiCompoundLists.includes(list.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedMiCompoundLists(prev => [...prev, list.id])
                              } else {
                                setSelectedMiCompoundLists(prev => prev.filter(id => id !== list.id))
                              }
                            }}
                            className="h-3.5 w-3.5"
                          />
                          <label htmlFor={`mic-${list.id}`} className="text-[11px] text-foreground cursor-pointer flex-1">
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
                {selectedMiCompoundLists.length > 0 && (
                  <p className="text-[10px] text-muted-foreground mt-1">{selectedMiCompoundLists.length} list(s) selected</p>
                )}
              </div>
            </div>
          )}

          {/* DUR User Override Lists - Report Type -> List Type cascade */}
          {isDurOverrideLists && (
            <div className="border-t pt-3 mt-2">
              <span className="text-xs font-semibold text-[#0C55B8] block mb-2">DUR User Override Lists Settings</span>
              <div className="grid grid-cols-2 gap-3">
                {/* Report Type */}
                <div>
                  <span className="text-[10px] font-medium text-foreground block mb-1">Report Type</span>
                  <Select value={expandedDurLevels[0] || ""} onValueChange={(val) => {
                    setExpandedDurLevels(val ? [val] : [])
                    // Clear selections when report type changes
                    if (val !== expandedDurLevels[0]) {
                      setSelectedDurOverrideLists({})
                    }
                  }}>
                    <SelectTrigger className="h-8 text-[10px]">
                      <SelectValue placeholder="Select Report Type" />
                    </SelectTrigger>
                    <SelectContent>
                      {DUR_OVERRIDE_LEVELS.map(level => (
                        <SelectItem key={level.code} value={level.code} className="text-[10px]">
                          {level.code}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* List Type based on Report Type */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-medium text-foreground">
                      {expandedDurLevels[0] ? DUR_OVERRIDE_LEVELS.find(l => l.code === expandedDurLevels[0])?.name : "List Type"}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="text-[8px] text-muted-foreground">Inactive</span>
                      <Switch checked={showInactiveDurLists} onCheckedChange={setShowInactiveDurLists} className="scale-[0.5]" disabled={!expandedDurLevels[0]} />
                    </div>
                  </div>
                  <div className="border rounded-md p-1.5 max-h-28 overflow-y-auto bg-secondary/20">
                    {!expandedDurLevels[0] ? (
                      <p className="text-[8px] text-muted-foreground text-center py-2">Select Report Type first</p>
                    ) : getFilteredDurOverrideLists(expandedDurLevels[0]).length === 0 ? (
                      <p className="text-[8px] text-muted-foreground text-center py-2">No lists available</p>
                    ) : (
                      getFilteredDurOverrideLists(expandedDurLevels[0]).map(list => {
                        const selectedInLevel = selectedDurOverrideLists[expandedDurLevels[0]] || []
                        return (
                          <div key={list.id} className="flex items-center gap-1.5 py-0.5">
                            <Checkbox
                              id={`dur-${expandedDurLevels[0]}-${list.id}`}
                              checked={selectedInLevel.includes(list.id)}
                              onCheckedChange={(checked) => {
                                const levelCode = expandedDurLevels[0]
                                setSelectedDurOverrideLists(prev => {
                                  const current = prev[levelCode] || []
                                  if (checked) {
                                    return { ...prev, [levelCode]: [...current, list.id] }
                                  } else {
                                    return { ...prev, [levelCode]: current.filter(id => id !== list.id) }
                                  }
                                })
                              }}
                              className="h-3 w-3"
                            />
                            <label 
                              htmlFor={`dur-${expandedDurLevels[0]}-${list.id}`} 
                              className="text-[9px] text-foreground cursor-pointer flex-1 truncate" 
                              title={list.name}
                            >
                              {list.name}
                            </label>
                            {list.status === "inactive" && <span className="text-[7px] text-muted-foreground">*</span>}
                          </div>
                        )
                      })
                    )}
                  </div>
                </div>
              </div>
              <p className="text-[8px] text-muted-foreground mt-1.5">* indicates inactive items</p>
              {totalSelectedDurLists > 0 && (
                <p className="text-[10px] text-muted-foreground mt-1">{totalSelectedDurLists} list(s) selected</p>
              )}
            </div>
          )}

          {/* GPI Lists - GPI List selection */}
          {isGpiLists && (
            <div className="border-t pt-3 mt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#0C55B8]">GPI Lists Settings</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">Include Inactive</span>
                  <Switch checked={showInactiveGpiLists} onCheckedChange={setShowInactiveGpiLists} className="scale-75" />
                </div>
              </div>
              <div>
                <span className="text-xs font-medium text-foreground">GPI List</span>
                <div className="mt-1.5 border rounded-md p-2 max-h-32 overflow-y-auto bg-secondary/20">
                  {filteredGpiLists.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-2">No lists available</p>
                  ) : (
                    <div className="space-y-1">
                      {filteredGpiLists.map(list => (
                        <div key={list.id} className="flex items-center gap-2">
                          <Checkbox
                            id={`gpilist-${list.id}`}
                            checked={selectedGpiLists.includes(list.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedGpiLists(prev => [...prev, list.id])
                              } else {
                                setSelectedGpiLists(prev => prev.filter(id => id !== list.id))
                              }
                            }}
                            className="h-3.5 w-3.5"
                          />
                          <label htmlFor={`gpilist-${list.id}`} className="text-[11px] text-foreground cursor-pointer flex-1">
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
                {selectedGpiLists.length > 0 && (
                  <p className="text-[10px] text-muted-foreground mt-1">{selectedGpiLists.length} list(s) selected</p>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-5 items-start">
        {/* Left Column */}
        <div className="flex-1 space-y-5 min-w-0">

          {/* One-to-One Mapping (moved above GPI selector) */}
          <Card>
            <CardContent className="p-5 space-y-0">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">One-to-One Mapping</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{"Force 14\u219214 digit GPI mapping"}</p>
                </div>
                <Switch
                  checked={oneToOneMapping}
                  onCheckedChange={(checked) => {
                    setOneToOneMapping(checked)
                    if (checked) {
                      // Clear GPI level selections and uncheck team defaults
                      setSelectedLevels([])
                      setHierarchyLevel(0)
                      setWildcardLevels(GPI_LEVELS.map((g) => g.level))
                      setUseTeamDefaults(false)
                    }
                  }}
                />
              </div>
              {oneToOneMapping && (
                <div className="mt-3 flex items-start gap-2 rounded-md border border-[#F59E0B]/30 bg-[#F59E0B]/5 px-3 py-2.5">
                  <Info className="h-4 w-4 text-[#F59E0B] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#92400E] font-medium">
                    Wildcarding will be disabled. All GPIs will replicate at level 14.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* GPI Hierarchy Visual Selector */}
          <Card className={oneToOneMapping ? "opacity-50 pointer-events-none" : ""}>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Select GPI Levels</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Compact visual hierarchy blocks */}
              <div className="flex items-stretch gap-0 rounded-md overflow-hidden border border-border">
                {GPI_LEVELS.map((level, i) => {
                  const isWildcard = level.level > hierarchyLevel
                  const isActive = level.level === hierarchyLevel
                  const isBelow = level.level <= hierarchyLevel
                  return (
                    <button
                      key={level.level}
                      onClick={() => {
                        setHierarchyLevel(level.level)
                        const selected = GPI_LEVELS.filter((g) => g.level <= level.level).map((g) => g.level)
                        setSelectedLevels(selected)
                        const wc = GPI_LEVELS.filter((g) => g.level > level.level).map((g) => g.level)
                        setWildcardLevels(wc)
                        // Disable one-to-one and uncheck team defaults
                        setOneToOneMapping(false)
                        setUseTeamDefaults(false)
                      }}
                      className={`flex-1 flex flex-col items-center justify-center py-2.5 px-1 transition-all ${
                        i < GPI_LEVELS.length - 1 ? "border-r border-white/20" : ""
                      } ${
                        isActive
                          ? "bg-[#0C55B8] text-white"
                          : isBelow
                            ? "bg-[#1A6BD4] text-white"
                            : "bg-[#EDF0F7] text-muted-foreground"
                      }`}
                      title={`Level ${level.level}: ${level.description}`}
                    >
                      <span className={`text-[11px] font-bold leading-tight text-center ${isWildcard ? "text-foreground/70" : "text-white"}`}>
                        {level.label}
                      </span>
                      <span className={`text-[9px] ${isWildcard ? "text-muted-foreground" : "text-white/70"}`}>
                        Lvl {level.level}
                      </span>
                      <span className={`font-mono text-sm font-bold mt-1 ${isWildcard ? "text-muted-foreground/60" : "text-white/90"}`}>
                        {isWildcard ? "XX" : level.digits}
                      </span>
                      <span className={`text-[8px] mt-0.5 truncate max-w-full px-0.5 ${isWildcard ? "text-muted-foreground/60" : "text-white/60"}`}>
                        {level.description}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Info + Quick select */}
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Info className="h-3.5 w-3.5" />
                  <span>Selected through Level {hierarchyLevel} &middot; {GPI_LEVELS.filter((g) => g.level > hierarchyLevel).length} levels wildcarded</span>
                </div>
                <div className="flex gap-1.5">
                  <Button 
                    size="sm" 
                    variant={selectedLevels.length === GPI_LEVELS.length && hierarchyLevel === 14 ? "default" : "outline"}
                    className={selectedLevels.length === GPI_LEVELS.length && hierarchyLevel === 14 
                      ? "bg-[#0C55B8] text-white hover:bg-[#0A4A9E] text-[10px] h-6 px-2 ring-2 ring-[#0C55B8] ring-offset-1" 
                      : "bg-white text-[#0C55B8] border-[#0C55B8] hover:bg-[#0C55B8]/10 text-[10px] h-6 px-2"} 
                    onClick={() => { selectAll(); setOneToOneMapping(false); setUseTeamDefaults(false); }}
                  >
                    All
                  </Button>
                  <Button 
                    size="sm" 
                    variant={selectedLevels.length === GPI_LEVELS.length && hierarchyLevel === 14 && !oneToOneMapping ? "default" : "outline"}
                    className={selectedLevels.length === GPI_LEVELS.length && hierarchyLevel === 14 && !oneToOneMapping
                      ? "bg-[#0C55B8] text-white hover:bg-[#0A4A9E] text-[10px] h-6 px-2 ring-2 ring-[#0C55B8] ring-offset-1" 
                      : "bg-white text-[#0C55B8] border-[#0C55B8] hover:bg-[#0C55B8]/10 text-[10px] h-6 px-2"} 
                    onClick={() => { selectRange(2, 14); setOneToOneMapping(false); setUseTeamDefaults(false); }}
                  >
                    2-14
                  </Button>
                  <Button 
                    size="sm" 
                    variant={hierarchyLevel === 12 && selectedLevels.includes(4) && !selectedLevels.includes(2) ? "default" : "outline"}
                    className={hierarchyLevel === 12 && selectedLevels.includes(4) && !selectedLevels.includes(2)
                      ? "bg-[#0C55B8] text-white hover:bg-[#0A4A9E] text-[10px] h-6 px-2 ring-2 ring-[#0C55B8] ring-offset-1" 
                      : "bg-white text-[#0C55B8] border-[#0C55B8] hover:bg-[#0C55B8]/10 text-[10px] h-6 px-2"} 
                    onClick={() => { selectRange(4, 12); setOneToOneMapping(false); setUseTeamDefaults(false); }}
                  >
                    4-12
                  </Button>
                  <Button size="sm" className="bg-red-500 text-white hover:bg-red-600 text-[10px] h-6 px-2" onClick={clearAll}>
                    Clear
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Saved Configurations */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Saved Configurations</CardTitle>
                <Button
                  size="sm"
                  className="h-7 px-2.5 bg-[#0C55B8] text-white hover:bg-[#0A4A9E] text-[11px]"
                  onClick={() => {
                    setSaveConfigTeams([...selectedTeams])
                    setShowSaveForm(true)
                  }}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Save Current
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Save/Edit Configuration Form */}
              {showSaveForm && (
                <div className="border border-[#0C55B8]/30 rounded-md p-3 bg-[#0C55B8]/5 space-y-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-[#0C55B8]">
                      {editingConfigId ? "Edit Configuration" : "Save New Configuration"}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Configuration Name</label>
                    <Input
                      placeholder="e.g., Standard Formulary Setup"
                      value={newConfigName}
                      onChange={(e) => setNewConfigName(e.target.value)}
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Apply to Teams</label>
                    <div className="space-y-1 max-h-32 overflow-y-auto border border-border rounded-md p-2 bg-background">
                      {TEAM_OPTIONS.map((team) => (
                        <div key={team} className="flex items-center gap-2 py-0.5">
                          <Checkbox
                            checked={saveConfigTeams.includes(team)}
                            onCheckedChange={() => {
                              setSaveConfigTeams((prev) =>
                                prev.includes(team) ? prev.filter((t) => t !== team) : [...prev, team]
                              )
                            }}
                            id={`save-team-${team}`}
                          />
                          <label htmlFor={`save-team-${team}`} className="text-[11px] text-foreground cursor-pointer leading-tight">
                            {team}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="text-[11px] text-muted-foreground bg-secondary/50 rounded px-2 py-1.5">
                    Will save: Level {hierarchyLevel} wildcarding{oneToOneMapping ? " (1:1 mapping)" : ""}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" className="h-7 text-[11px] bg-[#002677] hover:bg-[#001B5E]" onClick={handleSaveConfiguration}>
                      <Save className="h-3 w-3 mr-1" />
                      {editingConfigId ? "Update Configuration" : "Save Configuration"}
                    </Button>
                    <Button size="sm" variant="outline" className="h-7 text-[11px]" onClick={() => {
                      setShowSaveForm(false)
                      setEditingConfigId(null)
                      setNewConfigName("")
                      setSaveConfigTeams([])
                    }}>
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {/* Saved Configurations List */}
              {savedConfigurations.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground">
                  <FolderOpen className="h-8 w-8 mx-auto mb-2 opacity-40" />
                  <p className="text-xs">No saved configurations yet</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {savedConfigurations.map((config) => (
                    <div
                      key={config.id}
                      className="border border-border rounded-md p-2.5 hover:bg-secondary/30 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-foreground truncate">{config.name}</span>
                            {config.oneToOneMapping && (
                              <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-[#FF612B]/40 text-[#FF612B]">
                                1:1
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                              Level {config.hierarchyLevel}
                            </Badge>
                            <span className="text-[10px] text-muted-foreground">
                              {config.teams.length} team{config.teams.length !== 1 ? "s" : ""}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {config.teams.slice(0, 2).map((team) => (
                              <span key={team} className="text-[9px] bg-secondary px-1.5 py-0.5 rounded text-muted-foreground truncate max-w-[120px]">
                                {team}
                              </span>
                            ))}
                            {config.teams.length > 2 && (
                              <span className="text-[9px] text-muted-foreground">+{config.teams.length - 2} more</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 w-7 p-0 text-[#0C55B8] hover:bg-[#0C55B8]/10"
                            onClick={() => handleLoadConfiguration(config)}
                            title="Load configuration"
                          >
                            <FolderOpen className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 w-7 p-0 text-[#F59E0B] hover:bg-[#F59E0B]/10"
                            onClick={() => handleEditConfiguration(config)}
                            title="Edit configuration"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 w-7 p-0 text-red-500 hover:bg-red-500/10"
                            onClick={() => handleDeleteConfiguration(config.id)}
                            title="Delete configuration"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

        </div>

        {/* Right Column - Impacted GPIs */}
        <div className="w-[480px] shrink-0 sticky top-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Impacted GPIs</CardTitle>
              <p className="text-xs text-muted-foreground">GPIs matching current wildcard configuration</p>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Configuration Summary */}
              <div className="rounded-md border border-border bg-secondary/30 p-3.5 space-y-1.5">
                <h4 className="text-xs font-semibold text-[#0C55B8] mb-2">
                  {useTeamDefaults ? "Team Default Configuration" : "Wildcard Configuration"}
                </h4>
                {useTeamDefaults ? (
                  <>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Mode:</span>
                      <span className="font-semibold text-[#007000]">Team Default</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Teams:</span>
                      <span className="font-semibold text-foreground text-right max-w-[60%]">{selectedTeams.length > 0 ? selectedTeams.slice(0, 2).join(", ") + (selectedTeams.length > 2 ? ` +${selectedTeams.length - 2}` : "") : "None"}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">One-to-One:</span>
                      <span className="font-semibold text-muted-foreground">Disabled</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Wildcard Config:</span>
                      <span className="font-semibold text-muted-foreground">Managed by team</span>
                    </div>
                    <div className="mt-2 pt-2 border-t border-border">
                      <p className="text-[11px] text-[#007000] font-medium">All wildcard and mapping settings are inherited from the selected team defaults.</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Pattern:</span>
                      <span className="font-mono font-semibold text-foreground">{wildcardPattern}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Wildcard Level:</span>
                      <span className="font-semibold text-[#0C55B8]">{hierarchyLevel === 0 ? "None" : `Level ${hierarchyLevel}`}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Teams:</span>
                      <span className="font-semibold text-foreground text-right max-w-[60%]">{selectedTeams.length > 0 ? selectedTeams.slice(0, 2).join(", ") + (selectedTeams.length > 2 ? ` +${selectedTeams.length - 2}` : "") : "None"}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Mode:</span>
                      <span className="font-semibold text-[#0C55B8]">{oneToOneMapping ? "One-to-One (Level 14)" : "Wildcarding"}</span>
                    </div>
                  </>
                )}

                {/* Dynamic Selected Configuration */}
                {(selectedPlanGpiLists.length > 0 || selectedCarriers.length > 0 || selectedPreferredGpiLists.length > 0 || selectedMacCarriers.length > 0 || selectedPaGpiLists.length > 0 || selectedNetworkGpiLists.length > 0 || selectedCtSchedules.length > 0 || selectedMiCompoundLists.length > 0 || expandedDurLevels.length > 0 || selectedGpiLists.length > 0) && (
                  <div className="mt-2 pt-2 border-t border-border space-y-1.5">
                    <h5 className="text-[10px] font-semibold text-[#007000] uppercase tracking-wide">Selected Filters</h5>
                    
                    {/* Plan GPI Lists */}
                    {isPlanGpiOptions && selectedPlanGpiLists.length > 0 && (
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Plan GPI Lists:</span>
                        <span className="font-semibold text-foreground text-right max-w-[60%] truncate" title={selectedPlanGpiLists.map(id => PLAN_GPI_LISTS.find(l => l.id === id)?.name).join(", ")}>
                          {selectedPlanGpiLists.length} selected
                        </span>
                      </div>
                    )}
                    
                    {/* Member Prior Auth Selections */}
                    {isMemberPriorAuth && (
                      <>
                        {selectedCarriers.length > 0 && (
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">Carriers:</span>
                            <span className="font-semibold text-foreground text-right max-w-[60%] truncate" title={selectedCarriers.join(", ")}>
                              {selectedCarriers.length <= 2 ? selectedCarriers.join(", ") : `${selectedCarriers.slice(0, 2).join(", ")} +${selectedCarriers.length - 2}`}
                            </span>
                          </div>
                        )}
                        {selectedAccounts.length > 0 && (
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">Accounts:</span>
                            <span className="font-semibold text-foreground text-right max-w-[60%] truncate" title={selectedAccounts.join(", ")}>
                              {selectedAccounts.length <= 2 ? selectedAccounts.join(", ") : `${selectedAccounts.slice(0, 2).join(", ")} +${selectedAccounts.length - 2}`}
                            </span>
                          </div>
                        )}
                        {selectedGroups.length > 0 && (
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">Groups:</span>
                            <span className="font-semibold text-foreground text-right max-w-[60%] truncate" title={selectedGroups.join(", ")}>
                              {selectedGroups.length <= 2 ? selectedGroups.join(", ") : `${selectedGroups.slice(0, 2).join(", ")} +${selectedGroups.length - 2}`}
                            </span>
                          </div>
                        )}
                        {selectedMembers.length > 0 && (
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">Members:</span>
                            <span className="font-semibold text-foreground text-right max-w-[60%] truncate" title={selectedMembers.join(", ")}>
                              {selectedMembers.length <= 2 ? selectedMembers.join(", ") : `${selectedMembers.slice(0, 2).join(", ")} +${selectedMembers.length - 2}`}
                            </span>
                          </div>
                        )}
                        {selectedPriorAuths.length > 0 && (
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">Prior Auths:</span>
                            <span className="font-semibold text-foreground text-right max-w-[60%] truncate" title={selectedPriorAuths.join(", ")}>
                              {selectedPriorAuths.length <= 2 ? selectedPriorAuths.join(", ") : `${selectedPriorAuths.slice(0, 2).join(", ")} +${selectedPriorAuths.length - 2}`}
                            </span>
                          </div>
                        )}
                      </>
                    )}

                    {/* Preferred Formulary GPI */}
                    {isPreferredFormularyGpi && selectedPreferredGpiLists.length > 0 && (
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Preferred GPI:</span>
                        <span className="font-semibold text-foreground text-right max-w-[60%] truncate" title={selectedPreferredGpiLists.map(id => PREFERRED_GPI_LISTS.find(l => l.id === id)?.name).join(", ")}>
                          {selectedPreferredGpiLists.length} selected
                        </span>
                      </div>
                    )}

                    {/* MAC List */}
                    {isMacList && (
                      <>
                        {selectedMacCarriers.length > 0 && (
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">MAC Carriers:</span>
                            <span className="font-semibold text-foreground text-right max-w-[60%] truncate" title={selectedMacCarriers.join(", ")}>
                              {selectedMacCarriers.length <= 2 ? selectedMacCarriers.join(", ") : `${selectedMacCarriers.slice(0, 2).join(", ")} +${selectedMacCarriers.length - 2}`}
                            </span>
                          </div>
                        )}
                        {selectedMacLists.length > 0 && (
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">MAC Lists:</span>
                            <span className="font-semibold text-foreground text-right max-w-[60%] truncate" title={selectedMacLists.join(", ")}>
                              {selectedMacLists.length} selected
                            </span>
                          </div>
                        )}
                      </>
                    )}

                    {/* PA GPI Lists */}
                    {isPaGpiLists && selectedPaGpiLists.length > 0 && (
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">PA GPI Lists:</span>
                        <span className="font-semibold text-foreground text-right max-w-[60%] truncate" title={selectedPaGpiLists.map(id => PA_GPI_LISTS.find(l => l.id === id)?.name).join(", ")}>
                          {selectedPaGpiLists.length} selected
                        </span>
                      </div>
                    )}

                    {/* Network GPI Lists */}
                    {isNetworkGpiLists && selectedNetworkGpiLists.length > 0 && (
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Network GPI:</span>
                        <span className="font-semibold text-foreground text-right max-w-[60%] truncate" title={selectedNetworkGpiLists.map(id => PHARMACY_NETWORK_GPI_LISTS.find(l => l.id === id)?.name).join(", ")}>
                          {selectedNetworkGpiLists.length} selected
                        </span>
                      </div>
                    )}

                    {/* CT Schedules */}
                    {isContingentTherapy && selectedCtSchedules.length > 0 && (
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">C.T. Schedules:</span>
                        <span className="font-semibold text-foreground text-right max-w-[60%] truncate" title={selectedCtSchedules.map(id => CT_SCHEDULES.find(s => s.id === id)?.name).join(", ")}>
                          {selectedCtSchedules.length} selected
                        </span>
                      </div>
                    )}

                    {/* MI Compound Lists */}
                    {isMiCompoundLists && selectedMiCompoundLists.length > 0 && (
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">M.I. Compound:</span>
                        <span className="font-semibold text-foreground text-right max-w-[60%] truncate" title={selectedMiCompoundLists.map(id => MI_COMPOUND_GPI_LISTS.find(l => l.id === id)?.name).join(", ")}>
                          {selectedMiCompoundLists.length} selected
                        </span>
                      </div>
                    )}

                    {/* DUR Override Lists */}
                    {isDurOverrideLists && (
                      <>
                        {expandedDurLevels[0] && (
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">Report Type:</span>
                            <span className="font-semibold text-foreground text-right max-w-[60%] truncate" title={DUR_OVERRIDE_LEVELS.find(l => l.code === expandedDurLevels[0])?.name}>
                              {expandedDurLevels[0]}
                            </span>
                          </div>
                        )}
                        {totalSelectedDurLists > 0 && (
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">List Type:</span>
                            <span className="font-semibold text-foreground text-right max-w-[60%] truncate" title={Object.entries(selectedDurOverrideLists).filter(([_, v]) => v.length > 0).map(([k, v]) => `${DUR_OVERRIDE_LEVELS.find(l => l.code === k)?.name}: ${v.length}`).join(", ")}>
                              {totalSelectedDurLists} selected
                            </span>
                          </div>
                        )}
                      </>
                    )}

                    {/* GPI Lists */}
                    {isGpiLists && selectedGpiLists.length > 0 && (
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">GPI Lists:</span>
                        <span className="font-semibold text-foreground text-right max-w-[60%] truncate" title={selectedGpiLists.map(id => GPI_LISTS.find(l => l.id === id)?.name).join(", ")}>
                          {selectedGpiLists.length} selected
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Impacted GPIs Table with dynamic wildcarding */}
              <div className="border border-border rounded-md overflow-hidden max-h-[420px] overflow-y-auto">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-secondary/80 border-b border-border">
                      <th className="text-left px-3 py-2 font-semibold text-muted-foreground w-6"></th>
                      <th className="text-left px-3 py-2 font-semibold text-muted-foreground">Wildcarded GPI</th>
                      <th className="text-left px-3 py-2 font-semibold text-muted-foreground">Description</th>
                      <th className="text-right px-3 py-2 font-semibold text-muted-foreground">NDCs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupedGPIs.map((row) => {
                      const isExpanded = expandedGPIs.includes(row.wildcardGPI)
                      const hasWildcard = row.wildcardGPI.includes("X")
                      return (
                        <Fragment key={row.wildcardGPI}>
                          <tr
                            className="border-b border-border hover:bg-secondary/30 transition-colors cursor-pointer"
                            onClick={() =>
                              setExpandedGPIs((prev) =>
                                prev.includes(row.wildcardGPI) ? prev.filter((g) => g !== row.wildcardGPI) : [...prev, row.wildcardGPI]
                              )
                            }
                          >
                            <td className="px-2 py-2.5 text-center">
                              <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${isExpanded ? "rotate-0" : "-rotate-90"}`} />
                            </td>
                            <td className="px-3 py-2.5 font-mono text-foreground font-medium">
                              {hasWildcard ? (
                                <>
                                  <span>{row.wildcardGPI.replace(/X+$/, "")}</span>
                                  <span className="text-[#FF612B]">{row.wildcardGPI.match(/X+$/)?.[0] || ""}</span>
                                </>
                              ) : (
                                row.wildcardGPI
                              )}
                              {row.originalGPIs.length > 1 && (
                                <span className="ml-2 text-[10px] text-muted-foreground">({row.originalGPIs.length} GPIs)</span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-muted-foreground">{row.description}</td>
                            <td className="px-3 py-2.5 text-right">
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#0C55B8]/10 text-[#0C55B8] px-2 py-0.5 text-[10px] font-semibold">
                                {row.ndcList.length}
                              </span>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr className="bg-secondary/20">
                              <td colSpan={4} className="px-4 py-3">
                                {row.originalGPIs.length > 1 && (
                                  <div className="mb-2 pb-2 border-b border-border">
                                    <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Matched GPIs:</span>
                                    <div className="flex flex-wrap gap-1.5 mt-1">
                                      {row.originalGPIs.map((gpi) => (
                                        <span key={gpi} className="font-mono text-[10px] bg-secondary px-1.5 py-0.5 rounded text-foreground/80">{gpi}</span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">NDC List ({row.ndcList.length}):</span>
                                <div className="grid grid-cols-4 gap-x-3 gap-y-1 mt-1">
                                  {row.ndcList.map((ndc) => (
                                    <span key={ndc} className="font-mono text-[11px] text-foreground/80">{ndc}</span>
                                  ))}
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

              {/* Total NDCs only */}
              <div className="flex justify-between pt-1">
                <div className="text-xs">
                  <span className="text-muted-foreground">Total NDCs:</span>
                </div>
                <span className="text-xs font-semibold text-[#0C55B8]">{totalNDCs.toLocaleString()} NDCs</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
