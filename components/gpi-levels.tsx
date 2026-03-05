"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Info, ChevronUp, ChevronDown, Shield } from "lucide-react"
import { toast } from "sonner"

const GPI_LEVELS = [
  { level: 2, label: "Class", digits: "65", description: "Antihypertensives" },
  { level: 4, label: "Subclass", digits: "97", description: "ACE Inhibitors" },
  { level: 6, label: "Name", digits: "00", description: "Lisinopril" },
  { level: 8, label: "Name Extension", digits: "20", description: "Base" },
  { level: 10, label: "Dosage", digits: "10", description: "Tablet" },
  { level: 12, label: "Strength", digits: "35", description: "10mg" },
  { level: 14, label: "Strength Extension", digits: "10", description: "Standard" },
]

const TEAM_OPTIONS = ["FDS Team", "Analysts", "Formulary", "CDUR", "PAS"]

const IMPACTED_GPIS = [
  { gpi: "65200820001010", description: "Atorvastatin 10mg Tablet", ndcs: 47 },
  { gpi: "65200820001020", description: "Atorvastatin 20mg Tablet", ndcs: 52 },
  { gpi: "65200820001030", description: "Atorvastatin 40mg Tablet", ndcs: 38 },
  { gpi: "65200820001040", description: "Atorvastatin 80mg Tablet", ndcs: 29 },
  { gpi: "65200820002010", description: "Rosuvastatin 5mg Tablet", ndcs: 34 },
  { gpi: "65200820002020", description: "Rosuvastatin 10mg Tablet", ndcs: 41 },
  { gpi: "65200820002030", description: "Rosuvastatin 20mg Tablet", ndcs: 36 },
  { gpi: "65200820002040", description: "Rosuvastatin 40mg Tablet", ndcs: 28 },
  { gpi: "27100015001510", description: "Metformin 500mg Tablet", ndcs: 156 },
  { gpi: "27100015001520", description: "Metformin 850mg Tablet", ndcs: 134 },
]

const LIST_OVERRIDES_DATA = [
  { id: "1", name: "Standard Formulary A", desc: "Custom wildcard configuration", level: "Level 10" },
  { id: "2", name: "Medicare Part D", desc: "Default wildcard settings", level: "Level 8" },
  { id: "3", name: "Specialty Pharmacy", desc: "High-precision matching", level: "Level 12" },
]

export function GPILevels() {
  const [selectedLevels, setSelectedLevels] = useState<number[]>([14])
  const [oneToOneMapping, setOneToOneMapping] = useState(false)
  const [defaultWildcardLevel, setDefaultWildcardLevel] = useState("8")
  const [minWildcardLevel, setMinWildcardLevel] = useState("8")
  const [wildcardDepth, setWildcardDepth] = useState([2])
  const [selectedTeam, setSelectedTeam] = useState("FDS Team")
  const [useTeamDefaults, setUseTeamDefaults] = useState(true)
  const [perListOverrides, setPerListOverrides] = useState(true)
  const [listOverrides, setListOverrides] = useState(LIST_OVERRIDES_DATA)

  // Existing GPI Hierarchy Visual Selector state
  const [hierarchyLevel, setHierarchyLevel] = useState(8)
  const [wildcardLevels, setWildcardLevels] = useState<number[]>([10, 12, 14])

  const toggleLevel = (level: number) => {
    setSelectedLevels((prev) =>
      prev.includes(level) ? prev.filter((l) => l !== level) : [...prev, level]
    )
  }

  const selectAll = () => setSelectedLevels(GPI_LEVELS.map((g) => g.level))
  const selectRange = (from: number, to: number) =>
    setSelectedLevels(GPI_LEVELS.filter((g) => g.level >= from && g.level <= to).map((g) => g.level))
  const clearAll = () => setSelectedLevels([])

  const getPattern = () => {
    return GPI_LEVELS.map((g) =>
      wildcardLevels.includes(g.level) ? "XX" : g.digits
    ).join("")
  }

  const wildcardPattern = useMemo(() => {
    const lvl = parseInt(defaultWildcardLevel)
    return GPI_LEVELS.map((g) => (g.level > lvl ? "**" : g.digits)).join("")
  }, [defaultWildcardLevel])

  const totalNDCs = IMPACTED_GPIS.reduce((sum, g) => sum + g.ndcs, 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">GPI Levels & Wildcarding</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure GPI level selection, wildcarding rules, and replication depth
        </p>
      </div>

      <div className="flex gap-5 items-start">
        {/* Left Column */}
        <div className="flex-1 space-y-5 min-w-0">

          {/* GPI Hierarchy Visual Selector */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Select GPI Levels</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Visual hierarchy blocks */}
              <div className="flex items-stretch gap-0 rounded-lg border border-border overflow-hidden">
                {GPI_LEVELS.map((level, i) => {
                  const isSelected = selectedLevels.includes(level.level)
                  const isActiveHierarchy = level.level === hierarchyLevel
                  const isWildcard = wildcardLevels.includes(level.level)
                  return (
                    <button
                      key={level.level}
                      onClick={() => {
                        toggleLevel(level.level)
                        setHierarchyLevel(level.level)
                        const wc = GPI_LEVELS.filter((g) => g.level > level.level).map((g) => g.level)
                        setWildcardLevels(wc)
                      }}
                      className={`flex-1 flex flex-col items-center justify-center py-4 px-2 transition-all relative ${
                        i < GPI_LEVELS.length - 1 ? "border-r border-border" : ""
                      } ${
                        isSelected && isActiveHierarchy
                          ? "bg-[#0066CC] text-white"
                          : isSelected
                            ? "bg-[#0066CC]/10 text-[#0066CC]"
                            : isWildcard
                              ? "bg-muted/40 text-muted-foreground"
                              : "bg-card text-foreground hover:bg-[#0066CC]/5"
                      }`}
                      title={`Level ${level.level}: ${level.description}`}
                    >
                      <span className={`text-sm font-bold leading-tight text-center ${isSelected && isActiveHierarchy ? "text-white" : ""}`}>
                        {level.label}
                      </span>
                      <span className={`text-[10px] mt-0.5 ${isSelected && isActiveHierarchy ? "text-white/70" : "text-muted-foreground"}`}>
                        Lvl {level.level}
                      </span>
                      <span className={`font-mono text-lg font-bold mt-1.5 ${
                        isWildcard
                          ? "text-muted-foreground/50"
                          : isSelected && isActiveHierarchy
                            ? "text-white/90"
                            : isSelected
                              ? "text-[#0066CC]/70"
                              : "text-foreground/60"
                      }`}>
                        {isWildcard ? "XX" : level.digits}
                      </span>
                      <span className={`text-[9px] mt-0.5 truncate max-w-full px-1 ${isSelected && isActiveHierarchy ? "text-white/60" : "text-muted-foreground/70"}`}>
                        {level.description}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Info */}
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Info className="h-3.5 w-3.5" />
                <span>Selected levels: {selectedLevels.sort((a, b) => a - b).join(", ") || "None"}</span>
              </div>
              {/* Quick select buttons */}
              <div className="flex gap-2 flex-wrap">
                <Button size="sm" className="bg-[#0066CC] text-white hover:bg-[#0055AA] text-xs h-7 px-3" onClick={selectAll}>
                  Select All
                </Button>
                <Button size="sm" className="bg-[#0066CC] text-white hover:bg-[#0055AA] text-xs h-7 px-3" onClick={() => selectRange(2, 14)}>
                  Select 2-14
                </Button>
                <Button size="sm" className="bg-[#0066CC] text-white hover:bg-[#0055AA] text-xs h-7 px-3" onClick={() => selectRange(4, 12)}>
                  Select 4-12
                </Button>
                <Button size="sm" className="bg-red-500 text-white hover:bg-red-600 text-xs h-7 px-3" onClick={clearAll}>
                  Clear All
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Click a segment to set the GPI level. Segments beyond selection become wildcards (XX).
              </p>
            </CardContent>
          </Card>

          {/* One-to-One Mapping */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">One-to-One Mapping</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{"Force 14\u219214 digit GPI mapping"}</p>
                </div>
                <Switch checked={oneToOneMapping} onCheckedChange={setOneToOneMapping} />
              </div>
            </CardContent>
          </Card>

          {/* Wildcard Configuration */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Wildcard Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Default Wildcard Level */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Default Wildcard Level</label>
                <Select value={defaultWildcardLevel} onValueChange={setDefaultWildcardLevel}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GPI_LEVELS.map((g) => (
                      <SelectItem key={g.level} value={String(g.level)}>
                        Level {g.level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {/* Minimum Wildcard Level */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Minimum Wildcard Level (Prevent Below)</label>
                <Select value={minWildcardLevel} onValueChange={setMinWildcardLevel}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GPI_LEVELS.map((g) => (
                      <SelectItem key={g.level} value={String(g.level)}>
                        Level {g.level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-muted-foreground">Wildcarding will not occur below this level</p>
              </div>
              {/* Wildcard Depth Slider */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Wildcard Depth: {wildcardDepth[0]} levels
                </label>
                <Slider
                  value={wildcardDepth}
                  onValueChange={setWildcardDepth}
                  min={1}
                  max={6}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>1</span>
                  <span>6</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Team Selection */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Team Selection</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <Select value={selectedTeam} onValueChange={setSelectedTeam}>
                  <SelectTrigger className="h-9 flex-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TEAM_OPTIONS.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-muted-foreground opacity-0" />
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={useTeamDefaults}
                    onCheckedChange={(v) => setUseTeamDefaults(!!v)}
                    id="team-defaults"
                  />
                  <label htmlFor="team-defaults" className="text-xs text-foreground cursor-pointer">Use Team Defaults</label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* GPI Classifications */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">GPI Classifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-2.5">
                <span className="h-2 w-2 rounded-full bg-[#F59E0B] mt-1.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-[#F59E0B]">Partial GPIs</p>
                  <p className="text-xs text-muted-foreground">GPIs with fewer than 14 digits require special handling</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="h-2 w-2 rounded-full bg-[#EF4444] mt-1.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-[#EF4444]">International GPIs</p>
                  <p className="text-xs text-muted-foreground">Non-US GPIs may have different classification rules</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="h-2 w-2 rounded-full bg-[#0066CC] mt-1.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-[#0066CC]">Name Changes</p>
                  <p className="text-xs text-muted-foreground">GPIs with updated therapeutic classifications</p>
                </div>
              </div>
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
                <div className="rounded-md bg-[#0066CC]/5 border border-[#0066CC]/20 px-4 py-2.5">
                  <p className="text-xs text-[#0066CC]">
                    <span className="font-semibold">Scenario 1.5:</span> Different lists can have different precision requirements. Override the default wildcard level for specific lists.
                  </p>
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
              {/* Wildcard Configuration Summary */}
              <div className="rounded-md border border-border bg-secondary/30 p-3.5 space-y-1.5">
                <h4 className="text-xs font-semibold text-[#0066CC] mb-2">Wildcard Configuration</h4>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Pattern:</span>
                  <span className="font-mono font-semibold text-foreground">{wildcardPattern}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Wildcard Level:</span>
                  <span className="font-semibold text-[#0066CC]">Level {defaultWildcardLevel}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Team Default:</span>
                  <span className="font-semibold text-foreground">{selectedTeam}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Mode:</span>
                  <span className="font-semibold text-[#0066CC]">Wildcarding</span>
                </div>
              </div>

              {/* Impacted GPIs Table */}
              <div className="border border-border rounded-md overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-secondary/50 border-b border-border">
                      <th className="text-left px-3 py-2 font-semibold text-muted-foreground">GPI</th>
                      <th className="text-left px-3 py-2 font-semibold text-muted-foreground">Description</th>
                      <th className="text-right px-3 py-2 font-semibold text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          NDCs
                          <span className="inline-flex flex-col -space-y-0.5">
                            <ChevronUp className="h-2.5 w-2.5 text-muted-foreground/60" />
                            <ChevronDown className="h-2.5 w-2.5 text-muted-foreground/60" />
                          </span>
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {IMPACTED_GPIS.map((row) => (
                      <tr key={row.gpi} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                        <td className="px-3 py-2.5 font-mono text-foreground font-medium">{row.gpi}</td>
                        <td className="px-3 py-2.5 text-muted-foreground">{row.description}</td>
                        <td className="px-3 py-2.5 text-right font-semibold text-foreground">{row.ndcs}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="flex justify-between pt-1">
                <div className="text-xs">
                  <span className="text-muted-foreground">Total Matches:</span>
                </div>
                <span className="text-xs font-semibold text-[#0066CC]">20 GPIs</span>
              </div>
              <div className="flex justify-between">
                <div className="text-xs">
                  <span className="text-muted-foreground">Total NDCs:</span>
                </div>
                <span className="text-xs font-semibold text-[#0066CC]">{totalNDCs.toLocaleString()} NDCs</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
