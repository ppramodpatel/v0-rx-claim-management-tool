"use client"

import { useState, useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Copy, Trash2, Save, Info } from "lucide-react"
import { toast } from "sonner"

// --- Types ---
type ActionType = "INCLUDE" | "EXCLUDE" | "FLAG"

interface Condition {
  id: string
  field: string
  operator: string
  value: string
}

interface Rule {
  id: string
  name: string
  description: string
  enabled: boolean
  action: ActionType
  conditions: Condition[]
}

// --- Constants ---
const FIELD_OPTIONS = [
  "Team Selection",
  "Exception Type",
  "Client",
  "Carrier",
  "GPI Level",
  "Drug Name",
  "Formulary",
  "Therapeutic Class",
  "Member Count",
  "Prior Auth Status",
  "NDC",
]

const OPERATOR_OPTIONS = [
  "Equals",
  "Not Equals",
  "Contains",
  "Does Not Contain",
  "Starts With",
  "Ends With",
  "Greater Than",
  "Less Than",
]

const VALUE_PRESETS: Record<string, string[]> = {
  "Team Selection": [
    "Commercial",
    "Medicare Part D",
    "Medicaid",
    "Health Exchange",
    "Specialty Pharmacy",
    "Mail Order",
    "Retail Network",
    "PBM Operations",
    "Clinical Programs",
    "Rebate Management",
    "Formulary Development",
    "Prior Authorization",
    "Appeals & Grievances",
  ],
  "Exception Type": [
    "International GPIs",
    "Partial GPIs",
    "Name Changes",
    "Client Opt-Out",
    "Discontinued",
    "New GPI with Existing Product",
    "Reclassification Only (No New Product)",
  ],
  "Prior Auth Status": ["Approved", "Denied", "Pending", "Expired"],
  "GPI Level": [
    "Level 2 - Class",
    "Level 4 - Subclass",
    "Level 6 - Name",
    "Level 8 - Name Extension",
    "Level 10 - Dosage",
    "Level 12 - Strength",
    "Level 14 - Strength Extension",
  ],
  "Formulary": ["Commercial", "Medicare", "Medicaid", "Exchange"],
}

// --- Seed rules ---
const SEED_RULES: Rule[] = [
  {
    id: "1",
    name: "Exclude International GPIs",
    description: "Exclude GPIs that are marked as international.",
    enabled: true,
    action: "EXCLUDE",
    conditions: [
      { id: "c1", field: "Exception Type", operator: "Equals", value: "International GPIs" },
      { id: "c2", field: "Client", operator: "Not Equals", value: "fgrg" },
      { id: "c3", field: "Client", operator: "Contains", value: "42354" },
    ],
  },
  {
    id: "2",
    name: "Flag Partial GPIs for Review",
    description: "Flag GPIs that are partially matched for manual review.",
    enabled: true,
    action: "FLAG",
    conditions: [
      { id: "c4", field: "Exception Type", operator: "Equals", value: "Partial GPIs" },
    ],
  },
  {
    id: "3",
    name: "Include Medicare Clients Only",
    description: "Include only clients that belong to Medicare formulary.",
    enabled: false,
    action: "INCLUDE",
    conditions: [
      { id: "c5", field: "Formulary", operator: "Equals", value: "Medicare" },
    ],
  },
]

function makeId() {
  return String(Date.now()) + Math.random().toString(36).slice(2, 6)
}

// --- Action badge color helper ---
function actionBadgeClass(action: ActionType) {
  switch (action) {
    case "EXCLUDE": return "bg-red-50 text-red-600 border-red-200"
    case "INCLUDE": return "bg-blue-50 text-blue-600 border-blue-200"
    case "FLAG": return "bg-amber-50 text-amber-600 border-amber-200"
  }
}

function actionButtonClass(action: ActionType, selected: boolean) {
  if (!selected) return "border-border text-foreground hover:bg-secondary/50"
  switch (action) {
    case "INCLUDE": return "border-[#0C55B8] bg-blue-50 text-[#0C55B8]"
    case "EXCLUDE": return "border-[#EF4444] bg-red-50 text-[#EF4444]"
    case "FLAG": return "border-[#F59E0B] bg-amber-50 text-[#F59E0B]"
  }
}

// --- Component ---
export function ConditionalLogic() {
  const [rules, setRules] = useState<Rule[]>(SEED_RULES)
  const [selectedRuleId, setSelectedRuleId] = useState<string>("1")

  const selectedRule = rules.find((r) => r.id === selectedRuleId) || null

  // --- Rule CRUD ---
  const addRule = () => {
    const newRule: Rule = {
      id: makeId(),
      name: "New Rule",
      description: "",
      enabled: true,
      action: "INCLUDE",
      conditions: [{ id: makeId(), field: "", operator: "Equals", value: "" }],
    }
    setRules((prev) => [...prev, newRule])
    setSelectedRuleId(newRule.id)
    toast.success("New rule created")
  }

  const duplicateRule = (ruleId: string) => {
    const source = rules.find((r) => r.id === ruleId)
    if (!source) return
    const dup: Rule = {
      ...source,
      id: makeId(),
      name: `${source.name} (Copy)`,
      conditions: source.conditions.map((c) => ({ ...c, id: makeId() })),
    }
    setRules((prev) => [...prev, dup])
    setSelectedRuleId(dup.id)
    toast.success("Rule duplicated")
  }

  const deleteRule = (ruleId: string) => {
    setRules((prev) => prev.filter((r) => r.id !== ruleId))
    if (selectedRuleId === ruleId) {
      setSelectedRuleId(rules.find((r) => r.id !== ruleId)?.id || "")
    }
    toast.success("Rule deleted")
  }

  const toggleRule = (ruleId: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, enabled: !r.enabled } : r))
    )
  }

  const updateRule = (field: keyof Rule, value: string | boolean | ActionType) => {
    if (!selectedRuleId) return
    setRules((prev) =>
      prev.map((r) => (r.id === selectedRuleId ? { ...r, [field]: value } : r))
    )
  }

  // --- Condition CRUD ---
  const addCondition = () => {
    if (!selectedRuleId) return
    const newCond: Condition = { id: makeId(), field: "", operator: "Equals", value: "" }
    setRules((prev) =>
      prev.map((r) =>
        r.id === selectedRuleId ? { ...r, conditions: [...r.conditions, newCond] } : r
      )
    )
  }

  const updateCondition = (condId: string, field: keyof Condition, value: string) => {
    if (!selectedRuleId) return
    setRules((prev) =>
      prev.map((r) =>
        r.id === selectedRuleId
          ? { ...r, conditions: r.conditions.map((c) => (c.id === condId ? { ...c, [field]: value } : c)) }
          : r
      )
    )
  }

  const removeCondition = (condId: string) => {
    if (!selectedRuleId) return
    setRules((prev) =>
      prev.map((r) =>
        r.id === selectedRuleId
          ? { ...r, conditions: r.conditions.filter((c) => c.id !== condId) }
          : r
      )
    )
  }

  // --- Rule preview ---
  const rulePreview = useMemo(() => {
    if (!selectedRule) return ""
    const conds = selectedRule.conditions
      .filter((c) => c.field && c.operator)
      .map((c, i) => {
        const prefix = i === 0 ? "IF" : "AND"
        const op = c.operator.toLowerCase()
        const val = c.value ? `"${c.value}"` : '""'
        return `${prefix} ${c.field} ${op} ${val}`
      })
      .join(" ")
    return conds ? `${conds} THEN ${selectedRule.action}` : ""
  }, [selectedRule])

  const handleSave = () => {
    if (!selectedRule) return
    if (!selectedRule.name.trim()) {
      toast.error("Please enter a rule name")
      return
    }
    if (selectedRule.conditions.length === 0) {
      toast.error("Please add at least one condition")
      return
    }
    toast.success(`Rule "${selectedRule.name}" saved successfully`)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Conditional Logic Builder</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Create no-code rules to control GPI inclusion, exclusion, and flagging
        </p>
      </div>

      {/* Enabled rules status */}
      {(() => {
        const enabledCount = rules.filter((r) => r.enabled).length
        return (
          <div className={`flex items-center gap-2.5 px-4 py-2.5 rounded-md border ${enabledCount > 0 ? "bg-[#0C55B8]/5 border-[#0C55B8]/20" : "bg-muted/40 border-border"}`}>
            <Info className={`h-4 w-4 shrink-0 ${enabledCount > 0 ? "text-[#0C55B8]" : "text-muted-foreground"}`} />
            <p className="text-sm text-foreground">
              <span className={`font-semibold ${enabledCount > 0 ? "text-[#0C55B8]" : "text-muted-foreground"}`}>{enabledCount}</span>
              {" "}
              {enabledCount === 1 ? "rule" : "rules"} enabled and ready for execution
              {enabledCount === 0 && <span className="text-muted-foreground ml-1">-- toggle rules on to include them in processing</span>}
            </p>
          </div>
        )
      })()}

      {/* Two-panel layout */}
      <div className="flex gap-5 items-start">
        {/* Left panel: Rules list */}
        <Card className="w-[420px] shrink-0">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-foreground">
                Rules ({rules.length})
              </h2>
              <Button
                className="bg-[#0C55B8] hover:bg-[#0A4A9E] text-white text-xs h-8"
                onClick={addRule}
              >
                <Plus className="mr-1.5 h-3.5 w-3.5" /> Add Rule
              </Button>
            </div>

            <div className="space-y-2.5">
              {rules.map((rule) => {
                const isSelected = selectedRuleId === rule.id
                return (
                  <div
                    key={rule.id}
                    onClick={() => setSelectedRuleId(rule.id)}
                    className={`rounded-lg border p-3.5 cursor-pointer transition-all ${
                      isSelected
                        ? "border-[#0C55B8] bg-blue-50/30 shadow-sm"
                        : "border-border hover:border-border/80 hover:bg-secondary/30"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className={`text-sm font-semibold truncate ${rule.enabled ? "text-foreground" : "text-muted-foreground"}`}>
                          {rule.name}
                        </span>
                        <Switch
                          checked={rule.enabled}
                          onCheckedChange={() => toggleRule(rule.id)}
                          className="scale-75"
                        />
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2.5">
                      {rule.conditions.length} condition{rule.conditions.length !== 1 ? "s" : ""}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${actionBadgeClass(rule.action)}`}>
                        {rule.action}
                      </span>
                      <div className="flex gap-1">
                        <button
                          className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                          onClick={(e) => { e.stopPropagation(); duplicateRule(rule.id) }}
                          title="Duplicate rule"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          className="p-1 text-muted-foreground hover:text-red-500 transition-colors"
                          onClick={(e) => { e.stopPropagation(); deleteRule(rule.id) }}
                          title="Delete rule"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
              {rules.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-6">
                  No rules yet. Click + Add Rule to get started.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Right panel: Edit Rule */}
        <Card className="flex-1 min-w-0">
          <CardContent className="p-5">
            {!selectedRule ? (
              <div className="text-center py-16">
                <p className="text-sm text-muted-foreground">Select a rule from the left panel or create a new one.</p>
              </div>
            ) : (
              <div className="space-y-5">
                <h2 className="text-base font-semibold text-foreground">Edit Rule</h2>

                {/* Rule Name */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Rule Name</label>
                  <Input
                    value={selectedRule.name}
                    onChange={(e) => updateRule("name", e.target.value)}
                    placeholder="Enter rule name..."
                    className="text-sm"
                  />
                </div>

                {/* Rule Description */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Rule Description</label>
                  <Textarea
                    value={selectedRule.description}
                    onChange={(e) => updateRule("description", e.target.value)}
                    placeholder="Describe what this rule does..."
                    className="text-sm resize-y min-h-[60px]"
                    rows={2}
                  />
                </div>

                {/* Conditions */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium text-foreground">Conditions</label>
                    <button
                      className="text-xs text-[#0C55B8] hover:underline font-medium flex items-center gap-1"
                      onClick={addCondition}
                    >
                      <Plus className="h-3 w-3" /> Add Condition
                    </button>
                  </div>

                  <div className="space-y-0">
                    {selectedRule.conditions.map((cond, idx) => (
                      <div key={cond.id}>
                        {/* AND separator */}
                        {idx > 0 && (
                          <div className="flex items-center gap-3 py-2">
                            <div className="flex-1 h-px bg-border" />
                            <span className="text-[10px] font-semibold text-muted-foreground tracking-wider">AND</span>
                            <div className="flex-1 h-px bg-border" />
                          </div>
                        )}

                        {/* Condition row */}
                        <div className="flex items-center gap-2">
                          {/* Field */}
                          <Select
                            value={cond.field}
                            onValueChange={(v) => updateCondition(cond.id, "field", v)}
                          >
                            <SelectTrigger className="w-[200px] text-sm">
                              <SelectValue placeholder="Select Field" />
                            </SelectTrigger>
                            <SelectContent>
                              {FIELD_OPTIONS.map((f) => (
                                <SelectItem key={f} value={f}>{f}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          {/* Operator */}
                          <Select
                            value={cond.operator}
                            onValueChange={(v) => updateCondition(cond.id, "operator", v)}
                          >
                            <SelectTrigger className="w-[170px] text-sm">
                              <SelectValue placeholder="Operator" />
                            </SelectTrigger>
                            <SelectContent>
                              {OPERATOR_OPTIONS.map((o) => (
                                <SelectItem key={o} value={o}>{o}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          {/* Value -- show preset dropdown if field has presets, else free input */}
                          {VALUE_PRESETS[cond.field] ? (
                            <Select
                              value={cond.value}
                              onValueChange={(v) => updateCondition(cond.id, "value", v)}
                            >
                              <SelectTrigger className="flex-1 text-sm">
                                <SelectValue placeholder="Select Value" />
                              </SelectTrigger>
                              <SelectContent>
                                {VALUE_PRESETS[cond.field].map((v) => (
                                  <SelectItem key={v} value={v}>{v}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          ) : (
                            <Input
                              value={cond.value}
                              onChange={(e) => updateCondition(cond.id, "value", e.target.value)}
                              placeholder="Enter value..."
                              className="flex-1 text-sm"
                            />
                          )}

                          {/* Delete condition */}
                          <button
                            className="p-1.5 text-muted-foreground hover:text-red-500 transition-colors shrink-0"
                            onClick={() => removeCondition(cond.id)}
                            title="Remove condition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}

                    {selectedRule.conditions.length === 0 && (
                      <p className="text-xs text-muted-foreground text-center py-4 border border-dashed border-border rounded-md">
                        No conditions yet. Click + Add Condition above.
                      </p>
                    )}
                  </div>
                </div>

                {/* Then Action */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-2.5 block">Then Action</label>
                  <div className="grid grid-cols-3 gap-3">
                    {(["INCLUDE", "EXCLUDE", "FLAG"] as ActionType[]).map((a) => (
                      <button
                        key={a}
                        onClick={() => updateRule("action", a)}
                        className={`py-2.5 rounded-lg border text-sm font-medium transition-all ${actionButtonClass(a, selectedRule.action === a)}`}
                      >
                        {a.charAt(0) + a.slice(1).toLowerCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Rule Preview */}
                {rulePreview && (
                  <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
                    <p className="text-xs font-semibold text-[#0C55B8] mb-1">Rule Preview</p>
                    <p className="text-xs text-[#0C55B8] leading-relaxed font-mono">
                      {selectedRule.conditions
                        .filter((c) => c.field && c.operator)
                        .map((c, i) => {
                          const prefix = i === 0 ? "IF" : "AND"
                          return (
                            <span key={c.id}>
                              {i > 0 && " "}
                              <strong>{prefix}</strong>{" "}
                              <span className="italic">{c.field}</span>{" "}
                              <span>{c.operator.toLowerCase()}</span>{" "}
                              <span>{`"${c.value}"`}</span>
                            </span>
                          )
                        })}
                      {" "}
                      <strong>THEN</strong>{" "}
                      <strong className={
                        selectedRule.action === "EXCLUDE" ? "text-red-600"
                          : selectedRule.action === "FLAG" ? "text-amber-600"
                          : "text-blue-700"
                      }>
                        {selectedRule.action}
                      </strong>
                    </p>
                  </div>
                )}

                {/* Save button */}
                <div className="flex gap-3 pt-1">
                  <Button
                    className="bg-[#002677] hover:bg-[#001B5E] text-white"
                    onClick={handleSave}
                  >
                    <Save className="mr-2 h-4 w-4" /> Save Rule
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
