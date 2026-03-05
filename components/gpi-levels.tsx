"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Info, ChevronUp, ChevronDown, Shield } from "lucide-react"
import { toast } from "sonner"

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
  const [selectedTeams, setSelectedTeams] = useState<string[]>(["Plan GPI Options"])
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
                          ? "bg-[#3B6CB5] text-white"
                          : isBelow
                            ? "bg-[#4A7DC7] text-white"
                            : "bg-[#E8ECF0] text-muted-foreground"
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
                  <Button size="sm" className="bg-[#0066CC] text-white hover:bg-[#0055AA] text-[10px] h-6 px-2" onClick={() => { selectAll(); setOneToOneMapping(false); setUseTeamDefaults(false); }}>
                    All
                  </Button>
                  <Button size="sm" className="bg-[#0066CC] text-white hover:bg-[#0055AA] text-[10px] h-6 px-2" onClick={() => { selectRange(2, 14); setOneToOneMapping(false); setUseTeamDefaults(false); }}>
                    2-14
                  </Button>
                  <Button size="sm" className="bg-[#0066CC] text-white hover:bg-[#0055AA] text-[10px] h-6 px-2" onClick={() => { selectRange(4, 12); setOneToOneMapping(false); setUseTeamDefaults(false); }}>
                    4-12
                  </Button>
                  <Button size="sm" className="bg-red-500 text-white hover:bg-red-600 text-[10px] h-6 px-2" onClick={clearAll}>
                    Clear
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Wildcard Configuration - hidden when Team Defaults active */}
          {!useTeamDefaults && (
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
              </CardContent>
            </Card>
          )}

          {/* Team Selection */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Team Selection</CardTitle>
                <Badge variant="outline" className="text-[10px] font-medium border-[#0066CC]/30 text-[#0066CC] bg-[#0066CC]/5">
                  {selectedTeams.length} selected
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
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
              <div className="space-y-1.5 max-h-52 overflow-y-auto border border-border rounded-md p-2.5">
                {TEAM_OPTIONS.map((team) => (
                  <div key={team} className="flex items-center gap-2.5 py-0.5">
                    <Checkbox
                      checked={selectedTeams.includes(team)}
                      onCheckedChange={() => {
                        setSelectedTeams((prev) =>
                          prev.includes(team) ? prev.filter((t) => t !== team) : [...prev, team]
                        )
                      }}
                      id={`team-${team}`}
                    />
                    <label htmlFor={`team-${team}`} className="text-[12px] text-foreground cursor-pointer leading-tight">
                      {team}
                    </label>
                  </div>
                ))}
              </div>
                <div className="flex items-center gap-2">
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
              {/* Configuration Summary */}
              <div className="rounded-md border border-border bg-secondary/30 p-3.5 space-y-1.5">
                <h4 className="text-xs font-semibold text-[#0066CC] mb-2">
                  {useTeamDefaults ? "Team Default Configuration" : "Wildcard Configuration"}
                </h4>
                {useTeamDefaults ? (
                  <>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Mode:</span>
                      <span className="font-semibold text-[#00A758]">Team Default</span>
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
                      <p className="text-[11px] text-[#00A758] font-medium">All wildcard and mapping settings are inherited from the selected team defaults.</p>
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
                      <span className="font-semibold text-[#0066CC]">Level {defaultWildcardLevel}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Teams:</span>
                      <span className="font-semibold text-foreground text-right max-w-[60%]">{selectedTeams.length > 0 ? selectedTeams.slice(0, 2).join(", ") + (selectedTeams.length > 2 ? ` +${selectedTeams.length - 2}` : "") : "None"}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Mode:</span>
                      <span className="font-semibold text-[#0066CC]">{oneToOneMapping ? "One-to-One (Level 14)" : "Wildcarding"}</span>
                    </div>
                  </>
                )}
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
