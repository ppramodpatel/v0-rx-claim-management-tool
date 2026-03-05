"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { GripVertical, Plus, X, Play, Save, AlertTriangle, CheckCircle } from "lucide-react"
import { toast } from "sonner"

interface RuleBlock {
  id: string
  type: "condition" | "action"
  operator?: "IF" | "AND" | "OR" | "THEN" | "ELSE"
  conditionType?: string
  conditionValue?: string
  actionType?: string
}

const CONDITION_TYPES = [
  "GPI Class changes",
  "Affected Members exceeds threshold",
  "Drug is in Therapeutic Class",
  "Prior Auth status changes",
  "Quantity Limit changes",
  "Step Therapy changes",
  "MAC Price changes by percentage",
]

const ACTION_TYPES = [
  "Apply Reclassification",
  "Flag for Manual Review",
  "Send Notification",
  "Skip Reclassification",
  "Apply Custom GPI",
  "Create Exception",
]

const EXAMPLE_RULES = [
  { name: "High-volume drug class changes require review", conditions: 2, actions: 1 },
  { name: "Auto-approve low-risk generic substitutions", conditions: 3, actions: 1 },
  { name: "Flag significant MAC price increases", conditions: 1, actions: 2 },
]

export function ConditionalLogic() {
  const [blocks, setBlocks] = useState<RuleBlock[]>([
    { id: "1", type: "condition", operator: "IF", conditionType: "Affected Members exceeds threshold", conditionValue: "5000" },
    { id: "2", type: "condition", operator: "AND", conditionType: "GPI Class changes" },
    { id: "3", type: "action", operator: "THEN", actionType: "Flag for Manual Review" },
    { id: "4", type: "action", operator: "ELSE", actionType: "Apply Reclassification" },
  ])

  const addCondition = () => {
    const newBlock: RuleBlock = {
      id: String(Date.now()),
      type: "condition",
      operator: "AND",
      conditionType: "",
    }
    const lastCondIdx = blocks.reduce(
      (last, b, i) => (b.type === "condition" ? i : last),
      -1
    )
    const newBlocks = [...blocks]
    newBlocks.splice(lastCondIdx + 1, 0, newBlock)
    setBlocks(newBlocks)
  }

  const addAction = () => {
    setBlocks([
      ...blocks,
      {
        id: String(Date.now()),
        type: "action",
        operator: "ELSE",
        actionType: "",
      },
    ])
  }

  const removeBlock = (id: string) => {
    setBlocks(blocks.filter((b) => b.id !== id))
  }

  const updateBlock = (id: string, field: string, value: string) => {
    setBlocks(
      blocks.map((b) => (b.id === id ? { ...b, [field]: value } : b))
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Conditional Logic Builder</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Visual no-code builder for creating IF-THEN-ELSE conditional rules
        </p>
      </div>

      {/* Rule Canvas */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Rule Canvas</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="text-xs" onClick={addCondition}>
                <Plus className="mr-1 h-3.5 w-3.5" /> Add Condition
              </Button>
              <Button variant="outline" size="sm" className="text-xs" onClick={addAction}>
                <Plus className="mr-1 h-3.5 w-3.5" /> Add Action
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {blocks.map((block) => (
              <div key={block.id} className="flex items-center gap-3">
                {/* Drag handle */}
                <div className="cursor-grab text-muted-foreground">
                  <GripVertical className="h-4 w-4" />
                </div>

                {/* Operator label */}
                <Badge
                  className={`w-14 justify-center text-xs font-semibold ${
                    block.operator === "IF" || block.operator === "AND" || block.operator === "OR"
                      ? "bg-secondary text-muted-foreground hover:bg-secondary"
                      : block.operator === "THEN"
                        ? "bg-[#E6F7EF] text-[#00A758] hover:bg-[#E6F7EF]"
                        : "bg-amber-50 text-amber-600 hover:bg-amber-50"
                  }`}
                >
                  {block.operator}
                </Badge>

                {/* Block content */}
                <div
                  className={`flex flex-1 items-center gap-3 rounded-lg border p-3 ${
                    block.type === "condition"
                      ? "border-[#0066CC]/20 bg-blue-50/50"
                      : "border-[#00A758]/20 bg-[#E6F7EF]/50"
                  }`}
                >
                  {block.type === "condition" ? (
                    <>
                      <Select
                        value={block.conditionType}
                        onValueChange={(v) => updateBlock(block.id, "conditionType", v)}
                      >
                        <SelectTrigger className="w-64 bg-card text-sm">
                          <SelectValue placeholder="Select condition..." />
                        </SelectTrigger>
                        <SelectContent>
                          {CONDITION_TYPES.map((ct) => (
                            <SelectItem key={ct} value={ct}>
                              {ct}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {block.conditionType?.includes("threshold") && (
                        <Input
                          className="w-24 bg-card text-sm"
                          placeholder="Value"
                          value={block.conditionValue || ""}
                          onChange={(e) =>
                            updateBlock(block.id, "conditionValue", e.target.value)
                          }
                        />
                      )}
                    </>
                  ) : (
                    <Select
                      value={block.actionType}
                      onValueChange={(v) => updateBlock(block.id, "actionType", v)}
                    >
                      <SelectTrigger className="w-64 bg-card text-sm">
                        <SelectValue placeholder="Select action..." />
                      </SelectTrigger>
                      <SelectContent>
                        {ACTION_TYPES.map((at) => (
                          <SelectItem key={at} value={at}>
                            {at}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {/* Remove */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-red-500"
                  onClick={() => removeBlock(block.id)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <div className="mt-6 flex gap-3">
            <Button className="bg-[#00A758] text-white hover:bg-[#008C48]">
              <Save className="mr-2 h-4 w-4" /> Save Rule
            </Button>
            <Button variant="outline" onClick={() => toast.info("Test results: 2 conditions matched, THEN action would execute")}>
              <Play className="mr-2 h-4 w-4" /> Test Rule
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Rule Validation */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Rule Validation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle className="h-4 w-4 text-[#10B981]" />
              <span className="text-foreground">At least one IF condition defined</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle className="h-4 w-4 text-[#10B981]" />
              <span className="text-foreground">THEN action defined</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle className="h-4 w-4 text-[#10B981]" />
              <span className="text-foreground">All condition types selected</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              <span className="text-muted-foreground">Optional: Consider adding an ELSE fallback action</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pre-built Rule Examples */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Rule Examples</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {EXAMPLE_RULES.map((rule) => (
              <button
                key={rule.name}
                className="rounded-lg border border-border p-4 text-left transition-all hover:border-[#00A758]/30 hover:shadow-sm"
                onClick={() => toast.info(`Rule "${rule.name}" loaded into canvas`)}
              >
                <h3 className="text-sm font-semibold text-foreground">{rule.name}</h3>
                <p className="text-xs text-muted-foreground mt-2">
                  {rule.conditions} conditions &middot; {rule.actions} action(s)
                </p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
