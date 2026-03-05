"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Briefcase, ClipboardList, Activity, FileText, Save, Trash2, Edit } from "lucide-react"
import { toast } from "sonner"

const GPI_LEVELS = [
  { level: 2, label: "GPI Class", digits: "65", description: "Antihypertensives" },
  { level: 4, label: "GPI Subclass", digits: "97", description: "ACE Inhibitors" },
  { level: 6, label: "GPI Name", digits: "00", description: "Lisinopril" },
  { level: 8, label: "Name Extension", digits: "20", description: "Base" },
  { level: 10, label: "Dosage Form", digits: "10", description: "Tablet" },
  { level: 12, label: "Strength", digits: "35", description: "10mg" },
  { level: 14, label: "Strength Extension", digits: "10", description: "Standard" },
]

const TEAM_PRESETS = [
  { team: "Analysts", icon: Briefcase, level: 10, wildcardFrom: 11, color: "bg-blue-50 border-blue-200 text-blue-700" },
  { team: "Formulary", icon: ClipboardList, level: 8, wildcardFrom: 9, color: "bg-[#E6F7EF] border-[#00A758]/20 text-[#00A758]" },
  { team: "CDUR", icon: Activity, level: 6, wildcardFrom: 7, color: "bg-purple-50 border-purple-200 text-purple-700" },
  { team: "PAS", icon: FileText, level: 12, wildcardFrom: 13, color: "bg-amber-50 border-amber-200 text-amber-700" },
]

const SAVED_TEMPLATES = [
  { id: "1", name: "Formulary Standard Q1 2026", pattern: "65 97 00 20 XX XX XX", createdBy: "Sarah Johnson", lastUsed: "Mar 1, 2026" },
  { id: "2", name: "CDUR Broad Match", pattern: "65 97 XX XX XX XX XX", createdBy: "Dr. Emily Davis", lastUsed: "Feb 28, 2026" },
  { id: "3", name: "PAS Strength Level", pattern: "65 97 00 20 10 35 XX", createdBy: "Robert Martinez", lastUsed: "Feb 25, 2026" },
]

export function GPILevels() {
  const [selectedLevel, setSelectedLevel] = useState(8)
  const [wildcardLevels, setWildcardLevels] = useState<number[]>([10, 12, 14])

  const toggleWildcard = (level: number) => {
    setWildcardLevels((prev) =>
      prev.includes(level) ? prev.filter((l) => l !== level) : [...prev, level]
    )
  }

  const applyPreset = (level: number, wildcardFrom: number) => {
    setSelectedLevel(level)
    const wc = GPI_LEVELS.filter((g) => g.level >= wildcardFrom).map((g) => g.level)
    setWildcardLevels(wc)
    toast.success("Preset applied")
  }

  const getPattern = () => {
    return GPI_LEVELS.map((g) =>
      wildcardLevels.includes(g.level) ? "XX" : g.digits
    ).join(" ")
  }

  const estimatedMatches = () => {
    const wildcardCount = wildcardLevels.length
    return Math.floor(100 * Math.pow(3.2, wildcardCount))
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">GPI Levels & Wildcarding</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure GPI level selection and wildcard patterns with team-specific defaults
        </p>
      </div>

      {/* GPI Hierarchy Selector */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">GPI Hierarchy Visual Selector</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-secondary/50 p-4">
            {GPI_LEVELS.map((level, i) => (
              <div key={level.level} className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setSelectedLevel(level.level)
                    const wc = GPI_LEVELS.filter((g) => g.level > level.level).map((g) => g.level)
                    setWildcardLevels(wc)
                  }}
                  className={`group relative flex flex-col items-center rounded-lg border-2 px-4 py-3 transition-all ${
                    wildcardLevels.includes(level.level)
                      ? "border-muted-foreground/20 bg-secondary text-muted-foreground"
                      : level.level === selectedLevel
                        ? "border-[#00A758] bg-[#E6F7EF] text-[#00A758]"
                        : "border-border bg-card text-foreground hover:border-[#00A758]/50"
                  }`}
                  title={`Level ${level.level}: ${level.description}`}
                >
                  <span className="text-lg font-mono font-bold">
                    {wildcardLevels.includes(level.level) ? "XX" : level.digits}
                  </span>
                  <span className="text-[10px] font-medium mt-1">{level.label}</span>
                  <span className="text-[9px] opacity-60">Lvl {level.level}</span>
                </button>
                {i < GPI_LEVELS.length - 1 && (
                  <span className="text-muted-foreground font-mono text-lg mx-0.5">|</span>
                )}
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Click a segment to set the GPI level. Segments beyond selection become wildcards (XX).
          </p>
        </CardContent>
      </Card>

      {/* Team Presets */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Team Presets</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM_PRESETS.map((preset) => {
              const Icon = preset.icon
              return (
                <button
                  key={preset.team}
                  onClick={() => applyPreset(preset.level, preset.wildcardFrom)}
                  className={`flex flex-col items-center rounded-lg border p-4 transition-all hover:shadow-md ${preset.color}`}
                >
                  <Icon className="h-6 w-6 mb-2" />
                  <span className="text-sm font-semibold">{preset.team}</span>
                  <span className="text-xs mt-1">Level {preset.level}</span>
                  <span className="text-[11px] opacity-75">Wildcard {preset.wildcardFrom}-14</span>
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Custom Wildcard Builder */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Custom Wildcard Builder</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {GPI_LEVELS.map((level) => (
              <div
                key={level.level}
                className="flex items-center gap-4 rounded-md border border-border p-3 hover:bg-secondary/30 transition-colors"
              >
                <div className="w-32 text-sm font-medium text-foreground">
                  Level {level.level}: {level.label}
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={wildcardLevels.includes(level.level)}
                    onCheckedChange={() => toggleWildcard(level.level)}
                    id={`wc-${level.level}`}
                  />
                  <label htmlFor={`wc-${level.level}`} className="text-sm text-muted-foreground cursor-pointer">
                    Apply Wildcard
                  </label>
                </div>
                <span className="font-mono text-sm font-bold ml-auto">
                  {wildcardLevels.includes(level.level) ? (
                    <span className="text-muted-foreground">XX</span>
                  ) : (
                    <span className="text-foreground">{level.digits}</span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Preview */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Pattern Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg bg-secondary/50 p-6 text-center">
            <p className="font-mono text-3xl font-bold text-foreground tracking-wider">
              {getPattern()}
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              This pattern matches drugs at Level {selectedLevel} ({GPI_LEVELS.find((l) => l.level === selectedLevel)?.label})
            </p>
            <Badge className="mt-2 bg-[#E6F7EF] text-[#00A758] hover:bg-[#E6F7EF]">
              ~{estimatedMatches().toLocaleString()} estimated NDC matches
            </Badge>
          </div>
          <div className="mt-4 flex gap-3">
            <Button className="bg-[#00A758] text-white hover:bg-[#008C48]">
              <Save className="mr-2 h-4 w-4" /> Save as Template
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Saved Templates */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Saved Templates</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SAVED_TEMPLATES.map((tmpl) => (
              <div key={tmpl.id} className="rounded-lg border border-border p-4 hover:shadow-sm transition-shadow">
                <h3 className="text-sm font-semibold text-foreground">{tmpl.name}</h3>
                <p className="font-mono text-sm text-[#00A758] mt-1">{tmpl.pattern}</p>
                <p className="text-xs text-muted-foreground mt-2">
                  Created by {tmpl.createdBy} &middot; Last used {tmpl.lastUsed}
                </p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" className="bg-[#00A758] text-white hover:bg-[#008C48] text-xs">
                    Apply
                  </Button>
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
