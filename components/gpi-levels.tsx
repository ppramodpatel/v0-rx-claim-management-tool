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
  "RxInterACT Tables",
  "RxAuth Tables",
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

  const [expandedGPIs, setExpandedGPIs] = useState<string[]>([])

  // Group GPIs by wildcard level and combine NDCs
  const groupedGPIs = useMemo(() => {
    if (hierarchyLevel === 0) {
      // No selection - show all GPIs wildcarded
      return [{
        wildcardGPI: "XXXXXXXXXXXXXX",
        description: "All Drug Products",
        ndcList: IMPACTED_GPIS.flatMap((g) => g.ndcList),
        originalGPIs: IMPACTED_GPIS.map((g) => g.gpi),
      }]
    }

    if (oneToOneMapping || hierarchyLevel === 14) {
      // One-to-one mapping or full level - no grouping
      return IMPACTED_GPIS.map((g) => ({
        wildcardGPI: g.gpi,
        description: g.description,
        ndcList: g.ndcList,
        originalGPIs: [g.gpi],
      }))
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

      {/* Team Selection - Full Width at Top */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold">Team Selection</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">Select teams to apply GPI configuration</p>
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
              onClick={() => setSelectedTeams([])}
            >
              Clear All
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-x-4 gap-y-1.5 border border-border rounded-md p-3">
            {TEAM_OPTIONS.map((team) => (
              <div key={team} className="flex items-center gap-2.5 py-0.5">
                <Checkbox
                  checked={selectedTeams.includes(team)}
                  onCheckedChange={() => {
                    setSelectedTeams((prev) =>
                      prev.includes(team) ? prev.filter((t) => t !== team) : [...prev, team]
                    )
                  }}
                  id={`team-top-${team}`}
                />
                <label htmlFor={`team-top-${team}`} className="text-[11px] text-foreground cursor-pointer leading-tight">
                  {team}
                </label>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <Shield className="h-4 w-4 text-muted-foreground" />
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
                id="team-defaults-top"
              />
              <label htmlFor="team-defaults-top" className="text-xs text-foreground cursor-pointer">Use Team Defaults</label>
            </div>
          </div>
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
                  <Button size="sm" className="bg-[#0C55B8] text-white hover:bg-[#0A4A9E] text-[10px] h-6 px-2" onClick={() => { selectAll(); setOneToOneMapping(false); setUseTeamDefaults(false); }}>
                    All
                  </Button>
                  <Button size="sm" className="bg-[#0C55B8] text-white hover:bg-[#0A4A9E] text-[10px] h-6 px-2" onClick={() => { selectRange(2, 14); setOneToOneMapping(false); setUseTeamDefaults(false); }}>
                    2-14
                  </Button>
                  <Button size="sm" className="bg-[#0C55B8] text-white hover:bg-[#0A4A9E] text-[10px] h-6 px-2" onClick={() => { selectRange(4, 12); setOneToOneMapping(false); setUseTeamDefaults(false); }}>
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

          {/* Per-List Wildcard Overrides */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold">Per-List Wildcard Overrides</CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">Set custom wildcarding per list, client, or scenario</p>
                </div>
                <Switch checked={perListOverrides} onCheckedChange={setPerListOverrides} />
              </div>
            </CardHeader>
            {perListOverrides && (
              <CardContent className="space-y-4">
                {/* Client/List Filters */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-foreground">Client/List Filters</h4>
                    <Badge variant="outline" className="text-[9px]">Filter by team</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground">Filter by Client</label>
                      <Select defaultValue="all">
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="Select client" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Clients</SelectItem>
                          <SelectItem value="client-a">Client A - Pharmacy Benefits</SelectItem>
                          <SelectItem value="client-b">Client B - Health Plan</SelectItem>
                          <SelectItem value="client-c">Client C - Medicare</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground">Filter by Team</label>
                      <Select defaultValue="all">
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="Select team" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Teams</SelectItem>
                          {TEAM_OPTIONS.map((team) => (
                            <SelectItem key={team} value={team}>{team}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                
                <div className="border-t border-border pt-3">
                  <div className="rounded-md bg-[#0C55B8]/5 border border-[#0C55B8]/20 px-4 py-2.5">
                    <p className="text-xs text-[#0C55B8]">
                      <span className="font-semibold">Scenario 1.5:</span> Different lists can have different precision requirements. Override the default wildcard level for specific lists.
                    </p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {listOverrides.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">Wildcard Level:</span>
                        <Select
                          value={item.level}
                          onValueChange={(val) => {
                            setListOverrides((prev) =>
                              prev.map((o) => (o.id === item.id ? { ...o, level: val } : o))
                            )
                          }}
                        >
                          <SelectTrigger className="h-7 w-[110px] text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {GPI_LEVELS.map((g) => (
                              <SelectItem key={g.level} value={`Level ${g.level}`}>
                                Level {g.level}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            )}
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
