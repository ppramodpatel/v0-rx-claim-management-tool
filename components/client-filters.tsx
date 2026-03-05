"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { X, Search, Save, Users, FileText, DollarSign, Trash2, ClipboardList, ListFilter } from "lucide-react"
import { toast } from "sonner"

const CARRIERS = [
  "UnitedHealthcare (UHC)",
  "Aetna",
  "Cigna",
  "Blue Cross Blue Shield (BCBS)",
  "Humana",
  "Anthem",
  "Centene",
  "CVS Health",
  "Kaiser Permanente",
  "Molina Healthcare",
]

const CLIENTS = [
  { name: "Acme Corp", id: "12345" },
  { name: "GlobalHealth Inc", id: "12346" },
  { name: "TechCare Solutions", id: "12347" },
  { name: "MedFirst Group", id: "12348" },
  { name: "PharmaLink Systems", id: "12349" },
  { name: "WellPath Networks", id: "12350" },
  { name: "HealthBridge LLC", id: "12351" },
  { name: "CarePoint Health", id: "12352" },
  { name: "Meridian Benefits", id: "12353" },
  { name: "Pacific Health Plan", id: "12354" },
  { name: "Sunrise Medical Group", id: "12355" },
  { name: "Northwest Health Systems", id: "12356" },
]

const DRUG_LISTS = [
  "Preferred Drug List (PDL)",
  "Medicare Part D Standard",
  "Commercial Formulary",
  "Medicaid Formulary",
  "Specialty Pharmacy",
  "Mail Order",
  "High Performance Network",
  "Value-Based Formulary",
]

const SAVED_FILTERS = [
  { id: "1", name: "Major Commercial Clients", description: "UHC, Aetna, BCBS with Commercial + Medicare formularies", filterCount: 5 },
  { id: "2", name: "Medicare Only", description: "All carriers, Medicare Part D Standard list only", filterCount: 2 },
  { id: "3", name: "Specialty Focus", description: "All carriers, Specialty Pharmacy + Mail Order lists", filterCount: 3 },
]

export function ClientFilters() {
  const [selectedCarriers, setSelectedCarriers] = useState<string[]>(["UnitedHealthcare (UHC)", "Aetna"])
  const [selectedClients, setSelectedClients] = useState<string[]>([])
  const [selectedLists, setSelectedLists] = useState<string[]>(["Commercial Formulary", "Medicare Part D Standard"])
  const [carrierSearch, setCarrierSearch] = useState("")
  const [clientSearch, setClientSearch] = useState("")
  const [listSearch, setListSearch] = useState("")
  const [excludeInactiveCarriers, setExcludeInactiveCarriers] = useState(true)
  const [excludeInactiveClients, setExcludeInactiveClients] = useState(true)
  const [excludeInactiveLists, setExcludeInactiveLists] = useState(false)

  const toggleItem = (item: string, selected: string[], setSelected: React.Dispatch<React.SetStateAction<string[]>>) => {
    setSelected((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    )
  }

  const allFilters = [
    ...selectedCarriers.map((c) => ({ type: "Carrier", value: c.split(" (")[0] })),
    ...selectedClients.map((c) => ({ type: "Client", value: c })),
    ...selectedLists.map((l) => ({ type: "List", value: l.split(" (")[0] })),
  ]

  const filteredCarriers = CARRIERS.filter(
    (c) => c.toLowerCase().includes(carrierSearch.toLowerCase())
  )
  const filteredClients = CLIENTS.filter(
    (c) =>
      c.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
      c.id.includes(clientSearch)
  )
  const filteredLists = DRUG_LISTS.filter(
    (l) => l.toLowerCase().includes(listSearch.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Client/List Filters</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure multi-select filtering for carriers, clients, and drug lists
        </p>
      </div>

      {/* Exclude Inactive Toggle Bar */}
      <Card className="border-border">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">Exclude Inactive Clients</p>
              <p className="text-xs text-muted-foreground mt-0.5">Only show and process active client accounts</p>
            </div>
            <Switch
              checked={excludeInactiveClients}
              onCheckedChange={setExcludeInactiveClients}
            />
          </div>
        </CardContent>
      </Card>

      {/* Three Column Filter Panels */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Carriers & Groups */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2.5">
              <Building2 className="h-5 w-5 text-[#0066CC]" />
              <CardTitle className="text-sm font-semibold">Carriers & Groups</CardTitle>
            </div>
            <div className="flex items-center justify-between mt-2">
              <Label className="text-xs text-muted-foreground cursor-pointer flex items-center gap-2">
                <Switch
                  checked={excludeInactiveCarriers}
                  onCheckedChange={setExcludeInactiveCarriers}
                  className="scale-75 origin-left"
                />
                Exclude inactive
              </Label>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search carriers..."
                className="pl-9 text-sm h-9"
                value={carrierSearch}
                onChange={(e) => setCarrierSearch(e.target.value)}
              />
            </div>
            <div className="space-y-1.5 max-h-56 overflow-y-auto">
              {filteredCarriers.map((carrier) => (
                <div key={carrier} className="flex items-center gap-2.5 py-0.5">
                  <Checkbox
                    checked={selectedCarriers.includes(carrier)}
                    onCheckedChange={() => toggleItem(carrier, selectedCarriers, setSelectedCarriers)}
                    id={`carrier-${carrier}`}
                  />
                  <label htmlFor={`carrier-${carrier}`} className="text-[13px] text-foreground cursor-pointer">
                    {carrier}
                  </label>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#0066CC] mt-3 font-medium">
              {selectedCarriers.length} of {CARRIERS.length} selected
            </p>
          </CardContent>
        </Card>

        {/* Clients */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 text-[#0066CC]" />
              <CardTitle className="text-sm font-semibold">Clients</CardTitle>
            </div>
            <div className="flex items-center justify-between mt-2">
              <Label className="text-xs text-muted-foreground cursor-pointer flex items-center gap-2">
                <Switch
                  checked={excludeInactiveClients}
                  onCheckedChange={setExcludeInactiveClients}
                  className="scale-75 origin-left"
                />
                Exclude inactive
              </Label>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search clients..."
                className="pl-9 text-sm h-9"
                value={clientSearch}
                onChange={(e) => setClientSearch(e.target.value)}
              />
            </div>
            <div className="space-y-1.5 max-h-56 overflow-y-auto">
              {filteredClients.map((client) => (
                <div key={client.id} className="flex items-center gap-2.5 py-0.5">
                  <Checkbox
                    checked={selectedClients.includes(client.name)}
                    onCheckedChange={() => toggleItem(client.name, selectedClients, setSelectedClients)}
                    id={`client-${client.id}`}
                  />
                  <label htmlFor={`client-${client.id}`} className="text-[13px] text-foreground cursor-pointer">
                    {client.name} <span className="text-muted-foreground text-[11px]">({client.id})</span>
                  </label>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#0066CC] mt-3 font-medium">
              {selectedClients.length} of {CLIENTS.length} selected
            </p>
          </CardContent>
        </Card>

        {/* Lists */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2.5">
              <List className="h-5 w-5 text-[#0066CC]" />
              <CardTitle className="text-sm font-semibold">Lists</CardTitle>
            </div>
            <div className="flex items-center justify-between mt-2">
              <Label className="text-xs text-muted-foreground cursor-pointer flex items-center gap-2">
                <Switch
                  checked={excludeInactiveLists}
                  onCheckedChange={setExcludeInactiveLists}
                  className="scale-75 origin-left"
                />
                Exclude inactive
              </Label>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search lists..."
                className="pl-9 text-sm h-9"
                value={listSearch}
                onChange={(e) => setListSearch(e.target.value)}
              />
            </div>
            <div className="space-y-1.5 max-h-56 overflow-y-auto">
              {filteredLists.map((list) => (
                <div key={list} className="flex items-center gap-2.5 py-0.5">
                  <Checkbox
                    checked={selectedLists.includes(list)}
                    onCheckedChange={() => toggleItem(list, selectedLists, setSelectedLists)}
                    id={`list-${list}`}
                  />
                  <label htmlFor={`list-${list}`} className="text-[13px] text-foreground cursor-pointer">
                    {list}
                  </label>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#0066CC] mt-3 font-medium">
              {selectedLists.length} of {DRUG_LISTS.length} selected
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Applied Filters */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold">
              Applied Filters ({allFilters.length})
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground"
              onClick={() => {
                setSelectedCarriers([])
                setSelectedClients([])
                setSelectedLists([])
              }}
            >
              Clear All Filters
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {allFilters.map((filter, i) => (
              <Badge
                key={i}
                variant="outline"
                className="gap-1.5 px-2.5 py-1 text-xs"
              >
                <span className="font-semibold">{filter.type}:</span> {filter.value}
                <button className="ml-1 hover:text-red-500">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            {allFilters.length === 0 && (
              <p className="text-sm text-muted-foreground">No filters applied</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Impact Estimator */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Impact Estimator</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-lg border border-border p-4">
              <Users className="h-5 w-5 text-[#0066CC]" />
              <div>
                <p className="text-xl font-semibold text-foreground">~125,000</p>
                <p className="text-xs text-muted-foreground">Affected Members</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-border p-4">
              <FileText className="h-5 w-5 text-amber-500" />
              <div>
                <p className="text-xl font-semibold text-foreground">~45,000</p>
                <p className="text-xs text-muted-foreground">Monthly Claims</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-border p-4">
              <DollarSign className="h-5 w-5 text-[#00A758]" />
              <div>
                <p className="text-xl font-semibold text-foreground">3,456</p>
                <p className="text-xs text-muted-foreground">NDCs in Scope</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Saved Filter Sets */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold">Saved Filter Sets</CardTitle>
            <Button
              size="sm"
              className="bg-[#00A758] text-white hover:bg-[#008C48] text-xs"
              onClick={() => toast.success("Filters saved")}
            >
              <Save className="mr-1.5 h-3.5 w-3.5" /> Save Current Filters
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {SAVED_FILTERS.map((filter) => (
              <div key={filter.id} className="rounded-lg border border-border p-4 hover:shadow-sm transition-shadow">
                <h3 className="text-sm font-semibold text-foreground">{filter.name}</h3>
                <p className="text-xs text-muted-foreground mt-1">{filter.description}</p>
                <p className="text-xs text-muted-foreground mt-1">{filter.filterCount} filters</p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" className="bg-[#00A758] text-white hover:bg-[#008C48] text-xs">
                    Apply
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
