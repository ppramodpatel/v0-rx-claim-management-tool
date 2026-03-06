"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

import { X, Search, Save, Users, FileText, DollarSign, Trash2, ClipboardList, ListFilter, Shield, Plus, Pencil } from "lucide-react"
import { toast } from "sonner"

const TEAM_OPTIONS = [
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
]

const CARRIERS = [
  { name: "UnitedHealthcare (UHC)", active: true },
  { name: "Aetna", active: true },
  { name: "Cigna", active: true },
  { name: "Blue Cross Blue Shield (BCBS)", active: true },
  { name: "Humana", active: true },
  { name: "Anthem", active: false },
  { name: "Centene", active: true },
  { name: "CVS Health", active: false },
  { name: "Kaiser Permanente", active: true },
  { name: "Molina Healthcare", active: false },
]

const CLIENTS = [
  { name: "Acme Corp", id: "12345", active: true },
  { name: "GlobalHealth Inc", id: "12346", active: true },
  { name: "TechCare Solutions", id: "12347", active: false },
  { name: "MedFirst Group", id: "12348", active: true },
  { name: "PharmaLink Systems", id: "12349", active: true },
  { name: "WellPath Networks", id: "12350", active: false },
  { name: "HealthBridge LLC", id: "12351", active: true },
  { name: "CarePoint Health", id: "12352", active: true },
  { name: "Meridian Benefits", id: "12353", active: false },
  { name: "Pacific Health Plan", id: "12354", active: true },
  { name: "Sunrise Medical Group", id: "12355", active: true },
  { name: "Northwest Health Systems", id: "12356", active: false },
]

const DRUG_LISTS = [
  { name: "Preferred Drug List (PDL)", owner: "Optum Owned" as const, active: true },
  { name: "Medicare Part D Standard", owner: "Optum Owned" as const, active: true },
  { name: "Commercial Formulary", owner: "Client Owned" as const, active: true },
  { name: "Medicaid Formulary", owner: "Optum Owned" as const, active: false },
  { name: "Specialty Pharmacy", owner: "Client Owned" as const, active: true },
  { name: "Mail Order", owner: "Optum Owned" as const, active: false },
  { name: "High Performance Network", owner: "Client Owned" as const, active: true },
  { name: "Value-Based Formulary", owner: "Client Owned" as const, active: false },
]

interface SavedFilter {
  id: string
  name: string
  description: string
  teams: string[]
  carriers: string[]
  clients: string[]
  lists: string[]
}

const INITIAL_SAVED_FILTERS: SavedFilter[] = [
  { id: "1", name: "Major Commercial Clients", description: "UHC, Aetna, BCBS with Commercial + Medicare formularies", teams: ["Commercial", "Medicare Part D"], carriers: ["UnitedHealthcare (UHC)", "Aetna", "Blue Cross Blue Shield (BCBS)"], clients: [], lists: ["Commercial Formulary", "Medicare Part D Standard"] },
  { id: "2", name: "Medicare Only", description: "All carriers, Medicare Part D Standard list only", teams: ["Medicare Part D"], carriers: [], clients: [], lists: ["Medicare Part D Standard"] },
  { id: "3", name: "Specialty Focus", description: "All carriers, Specialty Pharmacy + Mail Order lists", teams: ["Specialty Pharmacy", "Mail Order"], carriers: [], clients: [], lists: ["Specialty Pharmacy", "Mail Order"] },
]

export function ClientFilters() {
  const [selectedTeams, setSelectedTeams] = useState<string[]>(["Commercial", "Medicare Part D"])
  const [teamSearch, setTeamSearch] = useState("")
  const [selectedCarriers, setSelectedCarriers] = useState<string[]>(["UnitedHealthcare (UHC)", "Aetna"])
  const [selectedClients, setSelectedClients] = useState<string[]>([])
  const [selectedLists, setSelectedLists] = useState<string[]>(["Commercial Formulary", "Medicare Part D Standard"])
  const [carrierSearch, setCarrierSearch] = useState("")
  const [clientSearch, setClientSearch] = useState("")
  const [listSearch, setListSearch] = useState("")
  const [excludeInactiveCarriers, setExcludeInactiveCarriers] = useState(true)
  const [excludeInactiveClients, setExcludeInactiveClients] = useState(true)
  const [excludeInactiveLists, setExcludeInactiveLists] = useState(false)
  
  // Saved filters state
  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>(INITIAL_SAVED_FILTERS)
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [editingFilter, setEditingFilter] = useState<SavedFilter | null>(null)
  const [filterName, setFilterName] = useState("")
  const [filterDescription, setFilterDescription] = useState("")
  const [editTeams, setEditTeams] = useState<string[]>([])
  const [editCarriers, setEditCarriers] = useState<string[]>([])
  const [editClients, setEditClients] = useState<string[]>([])
  const [editLists, setEditLists] = useState<string[]>([])
  
  const filteredTeams = TEAM_OPTIONS.filter((t) => t.toLowerCase().includes(teamSearch.toLowerCase()))
  
  const openSaveDialog = () => {
    setEditingFilter(null)
    setFilterName("")
    setFilterDescription("")
    setEditTeams([...selectedTeams])
    setEditCarriers([...selectedCarriers])
    setEditClients([...selectedClients])
    setEditLists([...selectedLists])
    setShowSaveDialog(true)
  }
  
  const openEditDialog = (filter: SavedFilter) => {
    setEditingFilter(filter)
    setFilterName(filter.name)
    setFilterDescription(filter.description)
    setEditTeams([...filter.teams])
    setEditCarriers([...filter.carriers])
    setEditClients([...filter.clients])
    setEditLists([...filter.lists])
    setShowSaveDialog(true)
  }
  
  const handleSaveFilter = () => {
    if (!filterName.trim()) {
      toast.error("Please enter a filter name")
      return
    }
    
    if (editingFilter) {
      // Update existing filter
      setSavedFilters((prev) =>
        prev.map((f) =>
          f.id === editingFilter.id
            ? {
                ...f,
                name: filterName.trim(),
                description: filterDescription.trim() || `${editTeams.length} teams, ${editCarriers.length} carriers, ${editClients.length} clients, ${editLists.length} lists`,
                teams: [...editTeams],
                carriers: [...editCarriers],
                clients: [...editClients],
                lists: [...editLists],
              }
            : f
        )
      )
      toast.success(`Filter "${filterName}" updated successfully`)
    } else {
      // Create new filter
      const newFilter: SavedFilter = {
        id: Date.now().toString(),
        name: filterName.trim(),
        description: filterDescription.trim() || `${editTeams.length} teams, ${editCarriers.length} carriers, ${editClients.length} clients, ${editLists.length} lists`,
        teams: [...editTeams],
        carriers: [...editCarriers],
        clients: [...editClients],
        lists: [...editLists],
      }
      setSavedFilters((prev) => [...prev, newFilter])
      toast.success(`Filter "${newFilter.name}" saved successfully`)
    }
    
    setShowSaveDialog(false)
    setEditingFilter(null)
    setFilterName("")
    setFilterDescription("")
  }
  
  const handleDeleteFilter = (filterId: string) => {
    const filter = savedFilters.find((f) => f.id === filterId)
    setSavedFilters((prev) => prev.filter((f) => f.id !== filterId))
    toast.success(`Filter "${filter?.name}" deleted`)
  }
  
  const handleApplyFilter = (filter: SavedFilter) => {
    setSelectedTeams(filter.teams)
    setSelectedCarriers(filter.carriers)
    setSelectedClients(filter.clients)
    setSelectedLists(filter.lists)
    toast.success(`Applied filter "${filter.name}"`)
  }
  
  const toggleEditItem = (item: string, selected: string[], setSelected: React.Dispatch<React.SetStateAction<string[]>>) => {
    setSelected((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    )
  }

  const toggleItem = (item: string, selected: string[], setSelected: React.Dispatch<React.SetStateAction<string[]>>) => {
    setSelected((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    )
  }

  const allFilters = [
    ...selectedTeams.map((t) => ({ type: "Team", value: t })),
    ...selectedCarriers.map((c) => ({ type: "Carrier", value: c.replace(/ \(.*\)/, "") })),
    ...selectedClients.map((c) => ({ type: "Client", value: c })),
    ...selectedLists.map((l) => ({ type: "List", value: l.replace(/ \(.*\)/, "") })),
  ]

  const filteredCarriers = CARRIERS
    .filter((c) => !excludeInactiveCarriers || c.active)
    .filter((c) => c.name.toLowerCase().includes(carrierSearch.toLowerCase()))
  const filteredClients = CLIENTS
    .filter((c) => !excludeInactiveClients || c.active)
    .filter((c) => c.name.toLowerCase().includes(clientSearch.toLowerCase()) || c.id.includes(clientSearch))
  const filteredLists = DRUG_LISTS
    .filter((l) => !excludeInactiveLists || l.active)
    .filter((l) => l.name.toLowerCase().includes(listSearch.toLowerCase()) || l.owner.toLowerCase().includes(listSearch.toLowerCase()))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Client/List Filters</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure multi-select filtering for carriers, clients, and drug lists
        </p>
      </div>

      {/* Team Selection - Full Width */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Shield className="h-5 w-5 text-[#0C55B8]" />
              <div>
                <CardTitle className="text-sm font-semibold">Team Selection</CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">Select teams to filter configurations</p>
              </div>
            </div>
            <Badge variant="outline" className="text-[10px] font-medium border-[#0C55B8]/30 text-[#0C55B8] bg-[#0C55B8]/5">
              {selectedTeams.length} of {TEAM_OPTIONS.length} selected
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search teams..."
                className="pl-9 text-sm h-9"
                value={teamSearch}
                onChange={(e) => setTeamSearch(e.target.value)}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="text-xs h-9 px-3"
              onClick={() => setSelectedTeams([...TEAM_OPTIONS])}
            >
              Select All
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-xs h-9 px-3"
              onClick={() => setSelectedTeams([])}
            >
              Clear All
            </Button>
          </div>
          <div className="grid grid-cols-4 gap-x-4 gap-y-1.5 border border-border rounded-md p-3 max-h-40 overflow-y-auto">
            {filteredTeams.map((team) => (
              <div key={team} className="flex items-center gap-2.5 py-0.5">
                <Checkbox
                  checked={selectedTeams.includes(team)}
                  onCheckedChange={() => toggleItem(team, selectedTeams, setSelectedTeams)}
                  id={`team-${team}`}
                />
                <label htmlFor={`team-${team}`} className="text-[12px] text-foreground cursor-pointer leading-tight">
                  {team}
                </label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Three Column Filter Panels */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Carriers & Groups */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ClipboardList className="h-5 w-5 text-[#0C55B8]" />
                <CardTitle className="text-sm font-semibold">Carriers & Groups</CardTitle>
              </div>
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
              <span className="text-xs text-muted-foreground">Exclude Inactive</span>
              <Switch
                checked={excludeInactiveCarriers}
                onCheckedChange={(checked) => {
                  setExcludeInactiveCarriers(checked)
                  if (checked) {
                    const inactiveNames = CARRIERS.filter((c) => !c.active).map((c) => c.name)
                    setSelectedCarriers((prev) => prev.filter((c) => !inactiveNames.includes(c)))
                  }
                }}
              />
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
                <div key={carrier.name} className="flex items-center gap-2.5 py-0.5">
                  <Checkbox
                    checked={selectedCarriers.includes(carrier.name)}
                    onCheckedChange={() => toggleItem(carrier.name, selectedCarriers, setSelectedCarriers)}
                    id={`carrier-${carrier.name}`}
                  />
                  <label htmlFor={`carrier-${carrier.name}`} className="text-[13px] text-foreground cursor-pointer flex items-center gap-2">
                    {carrier.name}
                    {!carrier.active && (
                      <Badge variant="outline" className="text-[9px] px-1.5 py-0 font-medium border-red-200 text-red-500 bg-red-50">Inactive</Badge>
                    )}
                  </label>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#0C55B8] mt-3 font-medium">
              {selectedCarriers.length} of {filteredCarriers.length} selected
            </p>
          </CardContent>
        </Card>

        {/* Clients */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Users className="h-5 w-5 text-[#0C55B8]" />
                <CardTitle className="text-sm font-semibold">Clients</CardTitle>
              </div>
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
              <span className="text-xs text-muted-foreground">Exclude Inactive</span>
              <Switch
                checked={excludeInactiveClients}
                onCheckedChange={(checked) => {
                  setExcludeInactiveClients(checked)
                  if (checked) {
                    const inactiveNames = CLIENTS.filter((c) => !c.active).map((c) => c.name)
                    setSelectedClients((prev) => prev.filter((c) => !inactiveNames.includes(c)))
                  }
                }}
              />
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
                  <label htmlFor={`client-${client.id}`} className="text-[13px] text-foreground cursor-pointer flex items-center gap-2">
                    {client.name} <span className="text-muted-foreground text-[11px]">({client.id})</span>
                    {!client.active && (
                      <Badge variant="outline" className="text-[9px] px-1.5 py-0 font-medium border-red-200 text-red-500 bg-red-50">Inactive</Badge>
                    )}
                  </label>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#0C55B8] mt-3 font-medium">
              {selectedClients.length} of {filteredClients.length} selected
            </p>
          </CardContent>
        </Card>

        {/* Lists */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ListFilter className="h-5 w-5 text-[#0C55B8]" />
                <CardTitle className="text-sm font-semibold">Lists</CardTitle>
              </div>
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
              <span className="text-xs text-muted-foreground">Exclude Inactive</span>
              <Switch
                checked={excludeInactiveLists}
                onCheckedChange={(checked) => {
                  setExcludeInactiveLists(checked)
                  if (checked) {
                    const inactiveNames = DRUG_LISTS.filter((l) => !l.active).map((l) => l.name)
                    setSelectedLists((prev) => prev.filter((l) => !inactiveNames.includes(l)))
                  }
                }}
              />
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
                <div key={list.name} className="flex items-center gap-2.5 py-0.5">
                  <Checkbox
                    checked={selectedLists.includes(list.name)}
                    onCheckedChange={() => toggleItem(list.name, selectedLists, setSelectedLists)}
                    id={`list-${list.name}`}
                  />
                  <label htmlFor={`list-${list.name}`} className="text-[13px] text-foreground cursor-pointer flex items-center gap-2 flex-wrap">
                    <span>{list.name}</span>
                    <Badge
                      variant="outline"
                      className={`text-[9px] px-1.5 py-0 font-medium border ${
                        list.owner === "Optum Owned"
                          ? "border-[#0C55B8]/30 text-[#0C55B8] bg-[#0C55B8]/5"
                          : "border-[#F59E0B]/30 text-[#B45309] bg-[#F59E0B]/5"
                      }`}
                    >
                      {list.owner}
                    </Badge>
                    {!list.active && (
                      <Badge variant="outline" className="text-[9px] px-1.5 py-0 font-medium border-red-200 text-red-500 bg-red-50">Inactive</Badge>
                    )}
                  </label>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#0C55B8] mt-3 font-medium">
              {selectedLists.length} of {filteredLists.length} selected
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
                setSelectedTeams([])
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
              <Users className="h-5 w-5 text-[#0C55B8]" />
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
              <DollarSign className="h-5 w-5 text-[#007000]" />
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
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-sm font-semibold">Saved Filter Sets ({savedFilters.length})</CardTitle>
            <Button
              size="sm"
              className="bg-[#002677] text-white hover:bg-[#001B5E] text-xs w-full sm:w-auto"
              onClick={openSaveDialog}
              disabled={allFilters.length === 0}
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" /> Save Current Filters
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {savedFilters.length === 0 ? (
            <div className="text-center py-8 border border-dashed border-border rounded-lg">
              <Save className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No saved filter sets</p>
              <p className="text-xs text-muted-foreground mt-1">Apply filters and save them for quick access</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {savedFilters.map((filter) => {
                const filterCount = filter.teams.length + filter.carriers.length + filter.clients.length + filter.lists.length
                return (
                  <div key={filter.id} className="rounded-lg border border-border p-4 hover:shadow-sm transition-shadow hover:border-[#0C55B8]/30">
                    <h3 className="text-sm font-semibold text-foreground">{filter.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{filter.description}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {filter.teams.length > 0 && (
                        <Badge variant="outline" className="text-[9px] px-1.5 py-0">{filter.teams.length} teams</Badge>
                      )}
                      {filter.carriers.length > 0 && (
                        <Badge variant="outline" className="text-[9px] px-1.5 py-0">{filter.carriers.length} carriers</Badge>
                      )}
                      {filter.clients.length > 0 && (
                        <Badge variant="outline" className="text-[9px] px-1.5 py-0">{filter.clients.length} clients</Badge>
                      )}
                      {filter.lists.length > 0 && (
                        <Badge variant="outline" className="text-[9px] px-1.5 py-0">{filter.lists.length} lists</Badge>
                      )}
                    </div>
                    <p className="text-[10px] text-[#0C55B8] mt-2 font-medium">{filterCount} total filters</p>
                    <div className="mt-3 flex gap-2">
                      <Button 
                        size="sm" 
                        className="bg-[#002677] text-white hover:bg-[#001B5E] text-xs flex-1"
                        onClick={() => handleApplyFilter(filter)}
                      >
                        Apply
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-[#0C55B8] hover:bg-[#0C55B8]/10"
                        onClick={() => openEditDialog(filter)}
                        title="Edit filter"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-red-500 hover:bg-red-50"
                        onClick={() => handleDeleteFilter(filter.id)}
                        title="Delete filter"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Save/Edit Filter Dialog */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingFilter ? "Edit Filter Set" : "Save Filter Set"}</DialogTitle>
            <DialogDescription>
              {editingFilter 
                ? "Modify the filter name, description, and selections below."
                : "Save your current filter selection for quick access later."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="filter-name">Filter Name *</Label>
                <Input
                  id="filter-name"
                  placeholder="e.g., Commercial Medicare Q1"
                  value={filterName}
                  onChange={(e) => setFilterName(e.target.value)}
                  className="h-9"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="filter-description">Description (optional)</Label>
                <Input
                  id="filter-description"
                  placeholder="Brief description of this filter set"
                  value={filterDescription}
                  onChange={(e) => setFilterDescription(e.target.value)}
                  className="h-9"
                />
              </div>
            </div>
            
            {/* Editable Filter Selections */}
            <div className="space-y-4">
              {/* Teams */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Teams</Label>
                  <Badge variant="outline" className="text-[10px]">{editTeams.length} selected</Badge>
                </div>
                <div className="border border-border rounded-md p-2 max-h-24 overflow-y-auto">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
                    {TEAM_OPTIONS.map((team) => (
                      <div key={team} className="flex items-center gap-1.5">
                        <Checkbox
                          checked={editTeams.includes(team)}
                          onCheckedChange={() => toggleEditItem(team, editTeams, setEditTeams)}
                          id={`edit-team-${team}`}
                          className="h-3.5 w-3.5"
                        />
                        <label htmlFor={`edit-team-${team}`} className="text-[11px] text-foreground cursor-pointer truncate">
                          {team}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Carriers */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Carriers</Label>
                  <Badge variant="outline" className="text-[10px]">{editCarriers.length} selected</Badge>
                </div>
                <div className="border border-border rounded-md p-2 max-h-24 overflow-y-auto">
                  <div className="grid grid-cols-2 gap-1">
                    {CARRIERS.map((carrier) => (
                      <div key={carrier.name} className="flex items-center gap-1.5">
                        <Checkbox
                          checked={editCarriers.includes(carrier.name)}
                          onCheckedChange={() => toggleEditItem(carrier.name, editCarriers, setEditCarriers)}
                          id={`edit-carrier-${carrier.name}`}
                          className="h-3.5 w-3.5"
                        />
                        <label htmlFor={`edit-carrier-${carrier.name}`} className="text-[11px] text-foreground cursor-pointer truncate">
                          {carrier.name}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Clients */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Clients</Label>
                  <Badge variant="outline" className="text-[10px]">{editClients.length} selected</Badge>
                </div>
                <div className="border border-border rounded-md p-2 max-h-24 overflow-y-auto">
                  <div className="grid grid-cols-2 gap-1">
                    {CLIENTS.map((client) => (
                      <div key={client.id} className="flex items-center gap-1.5">
                        <Checkbox
                          checked={editClients.includes(client.name)}
                          onCheckedChange={() => toggleEditItem(client.name, editClients, setEditClients)}
                          id={`edit-client-${client.id}`}
                          className="h-3.5 w-3.5"
                        />
                        <label htmlFor={`edit-client-${client.id}`} className="text-[11px] text-foreground cursor-pointer truncate">
                          {client.name}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Lists */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Drug Lists</Label>
                  <Badge variant="outline" className="text-[10px]">{editLists.length} selected</Badge>
                </div>
                <div className="border border-border rounded-md p-2 max-h-24 overflow-y-auto">
                  <div className="grid grid-cols-2 gap-1">
                    {DRUG_LISTS.map((list) => (
                      <div key={list.name} className="flex items-center gap-1.5">
                        <Checkbox
                          checked={editLists.includes(list.name)}
                          onCheckedChange={() => toggleEditItem(list.name, editLists, setEditLists)}
                          id={`edit-list-${list.name}`}
                          className="h-3.5 w-3.5"
                        />
                        <label htmlFor={`edit-list-${list.name}`} className="text-[11px] text-foreground cursor-pointer truncate">
                          {list.name}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Summary */}
            <div className="rounded-md bg-[#0C55B8]/5 border border-[#0C55B8]/20 p-3">
              <p className="text-xs font-medium text-[#0C55B8] mb-2">Filter Summary:</p>
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="outline" className="text-[10px] border-[#0C55B8]/30 text-[#0C55B8]">{editTeams.length} Teams</Badge>
                <Badge variant="outline" className="text-[10px] border-[#0C55B8]/30 text-[#0C55B8]">{editCarriers.length} Carriers</Badge>
                <Badge variant="outline" className="text-[10px] border-[#0C55B8]/30 text-[#0C55B8]">{editClients.length} Clients</Badge>
                <Badge variant="outline" className="text-[10px] border-[#0C55B8]/30 text-[#0C55B8]">{editLists.length} Lists</Badge>
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
              Cancel
            </Button>
            <Button 
              className="bg-[#002677] text-white hover:bg-[#001B5E]"
              onClick={handleSaveFilter}
            >
              <Save className="mr-1.5 h-4 w-4" /> {editingFilter ? "Update Filter" : "Save Filter"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
