"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Plus,
  Search,
  Edit,
  Copy,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  Settings2,
  Filter,
  GitBranch,
  Server,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X,
} from "lucide-react"
import { profilesStore, type Profile } from "@/lib/profiles-store"
import { toast } from "sonner"

// Mock data for saved configurations (from GPI Level & Wildcarding)
const WILDCARDING_CONFIGS = [
  { id: "config-1", name: "Standard Formulary Config", hierarchyLevel: 8, teams: ["Plan GPI Options", "Preferred Formulary GPI"] },
  { id: "config-2", name: "PA GPI Configuration", hierarchyLevel: 10, teams: ["Member Prior Authorization", "Prior Authorization GPI Lists"] },
  { id: "config-3", name: "Full Match (1:1)", hierarchyLevel: 14, teams: ["MAC List"] },
]

// Mock data for saved filter sets (from Client/List Filters)
const SAVED_FILTER_SETS = [
  { id: "1", name: "Major Commercial Clients", description: "UHC, Aetna, BCBS with Commercial + Medicare formularies" },
  { id: "2", name: "Medicare Only", description: "All carriers, Medicare Part D Standard list only" },
  { id: "3", name: "Specialty Focus", description: "All carriers, Specialty Pharmacy + Mail Order lists" },
]

// Mock data for conditional logic rules (enabled ones from Conditional Logic Builder)
const CONDITIONAL_RULES = [
  { id: "rule-1", name: "Exclude International GPIs", action: "Exclude", enabled: true },
  { id: "rule-2", name: "Flag High-Cost Drugs", action: "Flag for Review", enabled: true },
  { id: "rule-3", name: "PA Required for Specialty", action: "Add PA", enabled: true },
  { id: "rule-4", name: "Auto-Include Generic Equivalents", action: "Include", enabled: false },
]

// Environment options
const ENVIRONMENT_OPTIONS = ["Dev", "Test", "Stage", "Production"]

type SortField = "name" | "owner" | "lastRun" | "status"
type SortDirection = "asc" | "desc"

export function Profiles() {
  const [searchTerm, setSearchTerm] = useState("")
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showViewDialog, setShowViewDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null)
  
  // Profiles state - synced with store
  const [profiles, setProfiles] = useState<Profile[]>(profilesStore.getProfiles())
  
  // Filter state
  const [filterEnvironment, setFilterEnvironment] = useState<string>("all")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [filterActive, setFilterActive] = useState<string>("all")
  
  // Sort state
  const [sortField, setSortField] = useState<SortField>("lastRun")
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc")
  
  // New profile form state
  const [profileName, setProfileName] = useState("")
  const [profileDescription, setProfileDescription] = useState("")
  const [selectedWildcardConfig, setSelectedWildcardConfig] = useState("")
  const [selectedFilterSet, setSelectedFilterSet] = useState("")
  const [selectedRules, setSelectedRules] = useState<string[]>([])
  const [selectedEnvironment, setSelectedEnvironment] = useState("")
  
  // Edit form state
  const [editName, setEditName] = useState("")
  const [editDescription, setEditDescription] = useState("")
  const [editWildcardConfig, setEditWildcardConfig] = useState("")
  const [editFilterSet, setEditFilterSet] = useState("")
  const [editRules, setEditRules] = useState<string[]>([])
  const [editEnvironment, setEditEnvironment] = useState("")
  
  const toggleRule = (ruleId: string) => {
    setSelectedRules((prev) =>
      prev.includes(ruleId) ? prev.filter((id) => id !== ruleId) : [...prev, ruleId]
    )
  }
  
  const toggleEditRule = (ruleId: string) => {
    setEditRules((prev) =>
      prev.includes(ruleId) ? prev.filter((id) => id !== ruleId) : [...prev, ruleId]
    )
  }
  
  const updateProfiles = (newProfiles: Profile[]) => {
    setProfiles(newProfiles)
    profilesStore.setProfiles(newProfiles)
  }
  
  const handleCreateProfile = () => {
    if (!profileName.trim()) {
      toast.error("Please enter a profile name")
      return
    }
    if (!selectedEnvironment) {
      toast.error("Please select an environment")
      return
    }
    
    const newProfile: Profile = {
      id: Date.now().toString(),
      name: profileName.trim(),
      description: profileDescription.trim() || "New execution profile",
      owner: "Current User",
      environments: [selectedEnvironment],
      gpiLevel: selectedWildcardConfig 
        ? WILDCARDING_CONFIGS.find(c => c.id === selectedWildcardConfig)?.name || "Custom"
        : "Default",
      lastRun: new Date().toISOString(),
      lastRunStatus: "Success",
      isActive: true,
      visibility: "Team",
      wildcardConfig: selectedWildcardConfig,
      filterSet: selectedFilterSet,
      rules: selectedRules,
    }
    
    const newProfiles = [newProfile, ...profiles]
    updateProfiles(newProfiles)
    toast.success(`Profile "${profileName}" created successfully`)
    setShowCreateDialog(false)
    resetForm()
  }
  
  const handleDeleteProfile = (profileId: string) => {
    const profile = profiles.find(p => p.id === profileId)
    const newProfiles = profiles.filter(p => p.id !== profileId)
    updateProfiles(newProfiles)
    toast.success(`Profile "${profile?.name}" deleted`)
  }
  
  const handleToggleActive = (profileId: string) => {
    const newProfiles = profiles.map(p => 
      p.id === profileId ? { ...p, isActive: !p.isActive } : p
    )
    updateProfiles(newProfiles)
  }
  
  const handleViewProfile = (profile: Profile) => {
    setSelectedProfile(profile)
    setShowViewDialog(true)
  }
  
  const handleOpenEditDialog = (profile: Profile) => {
    setSelectedProfile(profile)
    setEditName(profile.name)
    setEditDescription(profile.description)
    setEditWildcardConfig(profile.wildcardConfig || "")
    setEditFilterSet(profile.filterSet || "")
    setEditRules(profile.rules || [])
    setEditEnvironment(profile.environments[0] || "")
    setShowEditDialog(true)
  }
  
  const handleUpdateProfile = () => {
    if (!selectedProfile) return
    if (!editName.trim()) {
      toast.error("Please enter a profile name")
      return
    }
    if (!editEnvironment) {
      toast.error("Please select an environment")
      return
    }
    
    const newProfiles = profiles.map(p => 
      p.id === selectedProfile.id 
        ? {
            ...p,
            name: editName.trim(),
            description: editDescription.trim() || p.description,
            environments: [editEnvironment],
            gpiLevel: editWildcardConfig 
              ? WILDCARDING_CONFIGS.find(c => c.id === editWildcardConfig)?.name || "Custom"
              : p.gpiLevel,
            wildcardConfig: editWildcardConfig,
            filterSet: editFilterSet,
            rules: editRules,
          }
        : p
    )
    updateProfiles(newProfiles)
    toast.success(`Profile "${editName}" updated successfully`)
    setShowEditDialog(false)
    setSelectedProfile(null)
  }
  
  const handleCloneProfile = (profile: Profile) => {
    const clonedProfile = { 
      ...profile, 
      id: Date.now().toString(), 
      name: `${profile.name} (Copy)` 
    }
    const newProfiles = [clonedProfile, ...profiles]
    updateProfiles(newProfiles)
    toast.success("Profile cloned")
  }
  
  const resetForm = () => {
    setProfileName("")
    setProfileDescription("")
    setSelectedWildcardConfig("")
    setSelectedFilterSet("")
    setSelectedRules([])
    setSelectedEnvironment("")
  }
  
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }
  
  const clearFilters = () => {
    setFilterEnvironment("all")
    setFilterStatus("all")
    setFilterActive("all")
    setSearchTerm("")
  }
  
  const hasActiveFilters = filterEnvironment !== "all" || filterStatus !== "all" || filterActive !== "all" || searchTerm !== ""

  // Filter and sort profiles
  const filteredProfiles = profiles
    .filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.owner.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesEnv = filterEnvironment === "all" || p.environments.includes(filterEnvironment)
      const matchesStatus = filterStatus === "all" || p.lastRunStatus === filterStatus
      const matchesActive = filterActive === "all" || 
        (filterActive === "active" && p.isActive) || 
        (filterActive === "inactive" && !p.isActive)
      return matchesSearch && matchesEnv && matchesStatus && matchesActive
    })
    .sort((a, b) => {
      let comparison = 0
      switch (sortField) {
        case "name":
          comparison = a.name.localeCompare(b.name)
          break
        case "owner":
          comparison = a.owner.localeCompare(b.owner)
          break
        case "lastRun":
          comparison = new Date(a.lastRun).getTime() - new Date(b.lastRun).getTime()
          break
        case "status":
          comparison = a.lastRunStatus.localeCompare(b.lastRunStatus)
          break
      }
      return sortDirection === "asc" ? comparison : -comparison
    })

  const getEnvironmentColor = (env: string) => {
    switch (env) {
      case "Production":
        return "bg-red-50 text-red-600 border-red-200 hover:bg-red-50"
      case "Staging":
        return "bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-50"
      case "Test":
        return "bg-blue-50 text-[#0C55B8] border-blue-200 hover:bg-blue-50"
      case "Development":
        return "bg-secondary text-muted-foreground hover:bg-secondary"
      default:
        return "bg-secondary text-muted-foreground hover:bg-secondary"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Execution Profiles</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage execution configurations with environment selection and profile templates
          </p>
        </div>
        <Button className="bg-[#002677] text-white hover:bg-[#001B5E]" onClick={() => setShowCreateDialog(true)}>
          <Plus className="mr-2 h-4 w-4" /> Create New Profile
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4">
            {/* Top row - Search and count */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search profiles..."
                  className="pl-9 text-sm h-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm text-muted-foreground">
                  {filteredProfiles.length} of {profiles.length} profiles
                </span>
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs text-muted-foreground hover:text-foreground"
                    onClick={clearFilters}
                  >
                    <X className="h-3 w-3 mr-1" /> Clear filters
                  </Button>
                )}
              </div>
            </div>
            
            {/* Filter row */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">Filters:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Select value={filterEnvironment} onValueChange={setFilterEnvironment}>
                  <SelectTrigger className="h-8 w-[130px] text-xs">
                    <SelectValue placeholder="Environment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Environments</SelectItem>
                    <SelectItem value="Development">Development</SelectItem>
                    <SelectItem value="Test">Test</SelectItem>
                    <SelectItem value="Staging">Staging</SelectItem>
                    <SelectItem value="Production">Production</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="h-8 w-[110px] text-xs">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="Success">Success</SelectItem>
                    <SelectItem value="Failed">Failed</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={filterActive} onValueChange={setFilterActive}>
                  <SelectTrigger className="h-8 w-[100px] text-xs">
                    <SelectValue placeholder="Active" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    <button 
                      className="flex items-center gap-1 hover:text-foreground transition-colors"
                      onClick={() => handleSort("name")}
                    >
                      Profile Name
                      {sortField === "name" ? (
                        sortDirection === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                      ) : (
                        <ArrowUpDown className="h-3 w-3 opacity-50" />
                      )}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    <button 
                      className="flex items-center gap-1 hover:text-foreground transition-colors"
                      onClick={() => handleSort("owner")}
                    >
                      Owner
                      {sortField === "owner" ? (
                        sortDirection === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                      ) : (
                        <ArrowUpDown className="h-3 w-3 opacity-50" />
                      )}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Environments</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">GPI Config</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    <button 
                      className="flex items-center gap-1 hover:text-foreground transition-colors"
                      onClick={() => handleSort("lastRun")}
                    >
                      Last Run
                      {sortField === "lastRun" ? (
                        sortDirection === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                      ) : (
                        <ArrowUpDown className="h-3 w-3 opacity-50" />
                      )}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    <button 
                      className="flex items-center gap-1 hover:text-foreground transition-colors"
                      onClick={() => handleSort("status")}
                    >
                      Status
                      {sortField === "status" ? (
                        sortDirection === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
                      ) : (
                        <ArrowUpDown className="h-3 w-3 opacity-50" />
                      )}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Active</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProfiles.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <Search className="h-8 w-8 text-muted-foreground/50" />
                        <p className="text-sm text-muted-foreground">No profiles found</p>
                        <p className="text-xs text-muted-foreground">Try adjusting your search or filters</p>
                        {hasActiveFilters && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-2 text-xs"
                            onClick={clearFilters}
                          >
                            Clear all filters
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : null}
                {filteredProfiles.map((profile) => (
                  <tr key={profile.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <span className="font-medium text-foreground cursor-pointer hover:text-[#007000] transition-colors">
                          {profile.name}
                        </span>
                        <p className="text-xs text-muted-foreground mt-0.5">{profile.description}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                          {profile.owner.split(" ").map((n) => n[0]).join("")}
                        </div>
                        <span className="text-foreground">{profile.owner}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {profile.environments.map((env) => (
                          <Badge key={env} variant="outline" className={`text-[10px] ${getEnvironmentColor(env)}`}>
                            {env}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{profile.gpiLevel}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {profile.lastRunStatus === "Success" ? (
                          <CheckCircle className="h-3.5 w-3.5 text-[#10B981]" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-red-500" />
                        )}
                        <span className="text-xs text-muted-foreground" suppressHydrationWarning>
                          {new Date(profile.lastRun).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                            timeZone: "UTC",
                          })}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={profile.lastRunStatus === "Success" ? "bg-[#E8F5E9] text-[#007000] hover:bg-[#E8F5E9]" : "bg-red-50 text-red-600 hover:bg-red-50"}>
                        {profile.lastRunStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Switch 
                        checked={profile.isActive} 
                        onCheckedChange={() => handleToggleActive(profile.id)}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-0.5">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-7 w-7 p-0 hover:text-[#0C55B8] hover:bg-[#0C55B8]/10" 
                          title="View"
                          onClick={() => handleViewProfile(profile)}
                        >
                          <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-7 w-7 p-0 hover:text-[#007000] hover:bg-[#007000]/10" 
                          title="Edit"
                          onClick={() => handleOpenEditDialog(profile)}
                        >
                          <Edit className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-7 w-7 p-0" 
                          title="Clone" 
                          onClick={() => handleCloneProfile(profile)}
                        >
                          <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-7 w-7 p-0 hover:text-red-500 hover:bg-red-50" 
                          title="Delete"
                          onClick={() => handleDeleteProfile(profile.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      
      {/* Create New Profile Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Execution Profile</DialogTitle>
            <DialogDescription>
              Configure a new execution profile by selecting from saved configurations, filters, and rules.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-5 py-4">
            {/* Profile Name & Description */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Profile Name *</Label>
                <Input
                  id="profile-name"
                  placeholder="e.g., Q1 Commercial Update"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="h-9"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-desc">Description (optional)</Label>
                <Input
                  id="profile-desc"
                  placeholder="Brief description"
                  value={profileDescription}
                  onChange={(e) => setProfileDescription(e.target.value)}
                  className="h-9"
                />
              </div>
            </div>
            
            {/* Options Grid - 2x2 on larger screens */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 1. Wildcarding Configurations */}
              <div className="space-y-2 border border-border rounded-lg p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Settings2 className="h-4 w-4 text-[#0C55B8] shrink-0" />
                  <Label className="text-sm font-semibold">Wildcarding Configurations</Label>
                  <Badge variant="outline" className="text-[8px] ml-auto hidden sm:inline-flex">GPI Level & Wildcarding</Badge>
                </div>
                <p className="text-[11px] text-muted-foreground">Select a saved GPI hierarchy and wildcarding configuration.</p>
                <Select value={selectedWildcardConfig} onValueChange={setSelectedWildcardConfig}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Select configuration" />
                  </SelectTrigger>
                  <SelectContent>
                    {WILDCARDING_CONFIGS.map((config) => (
                      <SelectItem key={config.id} value={config.id}>
                        <div className="flex items-center gap-2">
                          <span className="text-xs">{config.name}</span>
                          <span className="text-[10px] text-muted-foreground">(L{config.hierarchyLevel})</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedWildcardConfig && (
                  <div className="text-[10px] text-muted-foreground bg-secondary/50 rounded p-1.5 line-clamp-2">
                    Teams: {WILDCARDING_CONFIGS.find((c) => c.id === selectedWildcardConfig)?.teams.join(", ")}
                  </div>
                )}
              </div>
              
              {/* 2. Client/List Filters */}
              <div className="space-y-2 border border-border rounded-lg p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Filter className="h-4 w-4 text-[#F59E0B] shrink-0" />
                  <Label className="text-sm font-semibold">Client/List Filters</Label>
                  <Badge variant="outline" className="text-[8px] ml-auto hidden sm:inline-flex">Client/List Filters</Badge>
                </div>
                <p className="text-[11px] text-muted-foreground">Select a saved filter set for carriers, clients, and lists.</p>
                <Select value={selectedFilterSet} onValueChange={setSelectedFilterSet}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Select filter set" />
                  </SelectTrigger>
                  <SelectContent>
                    {SAVED_FILTER_SETS.map((filter) => (
                      <SelectItem key={filter.id} value={filter.id}>
                        <span className="text-xs">{filter.name}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedFilterSet && (
                  <div className="text-[10px] text-muted-foreground bg-secondary/50 rounded p-1.5 line-clamp-2">
                    {SAVED_FILTER_SETS.find((f) => f.id === selectedFilterSet)?.description}
                  </div>
                )}
              </div>
              
              {/* 3. Conditional Logic */}
              <div className="space-y-2 border border-border rounded-lg p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <GitBranch className="h-4 w-4 text-[#007000] shrink-0" />
                  <Label className="text-sm font-semibold">Conditional Logic</Label>
                  <Badge variant="outline" className="text-[8px] ml-auto hidden sm:inline-flex">Logic Builder</Badge>
                </div>
                <p className="text-[11px] text-muted-foreground">Select enabled rules to include.</p>
                <div className="border border-border rounded-md p-1.5 max-h-24 overflow-y-auto space-y-0.5">
                  {CONDITIONAL_RULES.filter((r) => r.enabled).map((rule) => (
                    <div key={rule.id} className="flex items-center gap-1.5 py-0.5 px-1 rounded hover:bg-secondary/50">
                      <Checkbox
                        checked={selectedRules.includes(rule.id)}
                        onCheckedChange={() => toggleRule(rule.id)}
                        id={`rule-${rule.id}`}
                        className="h-3.5 w-3.5"
                      />
                      <label htmlFor={`rule-${rule.id}`} className="text-[11px] text-foreground cursor-pointer flex-1 truncate">
                        {rule.name}
                      </label>
                      <Badge variant="outline" className="text-[8px] px-1 py-0 shrink-0">
                        {rule.action}
                      </Badge>
                    </div>
                  ))}
                  {CONDITIONAL_RULES.filter((r) => r.enabled).length === 0 && (
                    <p className="text-[10px] text-muted-foreground italic py-2 text-center">No enabled rules</p>
                  )}
                </div>
                {selectedRules.length > 0 && (
                  <div className="text-[10px] text-muted-foreground">
                    {selectedRules.length} rule{selectedRules.length !== 1 ? "s" : ""} selected
                  </div>
                )}
              </div>
              
              {/* 4. Environment */}
              <div className="space-y-2 border border-border rounded-lg p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Server className="h-4 w-4 text-red-500 shrink-0" />
                  <Label className="text-sm font-semibold">Environment *</Label>
                </div>
                <p className="text-[11px] text-muted-foreground">Select the target environment for this profile.</p>
                <Select value={selectedEnvironment} onValueChange={setSelectedEnvironment}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Select environment" />
                  </SelectTrigger>
                  <SelectContent>
                    {ENVIRONMENT_OPTIONS.map((env) => (
                      <SelectItem key={env} value={env}>
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              env === "Production"
                                ? "bg-red-500"
                                : env === "Stage"
                                  ? "bg-amber-500"
                                  : env === "Test"
                                    ? "bg-blue-500"
                                    : "bg-gray-400"
                            }`}
                          />
                          <span className="text-xs">{env}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedEnvironment === "Production" && (
                  <div className="text-[10px] text-red-500 bg-red-50 rounded p-1.5 border border-red-200">
                    Warning: Production changes affect live data.
                  </div>
                )}
              </div>
            </div>
            
            {/* Summary */}
            <div className="rounded-md bg-[#0C55B8]/5 border border-[#0C55B8]/20 p-3">
              <p className="text-xs font-medium text-[#0C55B8] mb-2">Profile Summary:</p>
              <div className="flex flex-wrap gap-2">
                {selectedWildcardConfig && (
                  <Badge variant="outline" className="text-[10px] border-[#0C55B8]/30 text-[#0C55B8]">
                    <Settings2 className="h-3 w-3 mr-1" />
                    {WILDCARDING_CONFIGS.find((c) => c.id === selectedWildcardConfig)?.name}
                  </Badge>
                )}
                {selectedFilterSet && (
                  <Badge variant="outline" className="text-[10px] border-[#F59E0B]/30 text-[#F59E0B]">
                    <Filter className="h-3 w-3 mr-1" />
                    {SAVED_FILTER_SETS.find((f) => f.id === selectedFilterSet)?.name}
                  </Badge>
                )}
                {selectedRules.length > 0 && (
                  <Badge variant="outline" className="text-[10px] border-[#007000]/30 text-[#007000]">
                    <GitBranch className="h-3 w-3 mr-1" />
                    {selectedRules.length} Rules
                  </Badge>
                )}
                {selectedEnvironment && (
                  <Badge variant="outline" className={`text-[10px] ${
                    selectedEnvironment === "Production"
                      ? "border-red-300 text-red-600"
                      : selectedEnvironment === "Stage"
                        ? "border-amber-300 text-amber-600"
                        : selectedEnvironment === "Test"
                          ? "border-blue-300 text-blue-600"
                          : "border-gray-300 text-gray-600"
                  }`}>
                    <Server className="h-3 w-3 mr-1" />
                    {selectedEnvironment}
                  </Badge>
                )}
                {!selectedWildcardConfig && !selectedFilterSet && selectedRules.length === 0 && !selectedEnvironment && (
                  <span className="text-xs text-muted-foreground italic">No selections made yet</span>
                )}
              </div>
            </div>
          </div>
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => { setShowCreateDialog(false); resetForm(); }}>
              Cancel
            </Button>
            <Button 
              className="bg-[#002677] text-white hover:bg-[#001B5E]"
              onClick={handleCreateProfile}
            >
              <Plus className="mr-1.5 h-4 w-4" /> Create Profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* View Profile Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-[#0C55B8]" />
              View Execution Profile
            </DialogTitle>
            <DialogDescription>
              Details for {selectedProfile?.name}
            </DialogDescription>
          </DialogHeader>
          
          {selectedProfile && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Profile Name</Label>
                  <p className="text-sm font-medium">{selectedProfile.name}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Owner</Label>
                  <p className="text-sm font-medium">{selectedProfile.owner}</p>
                </div>
              </div>
              
              <div>
                <Label className="text-xs text-muted-foreground">Description</Label>
                <p className="text-sm">{selectedProfile.description}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Environment</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedProfile.environments.map((env) => (
                      <Badge key={env} variant="outline" className={`text-xs ${getEnvironmentColor(env)}`}>
                        {env}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <div className="mt-1">
                    <Badge className={selectedProfile.lastRunStatus === "Success" ? "bg-[#E8F5E9] text-[#007000]" : "bg-red-50 text-red-600"}>
                      {selectedProfile.lastRunStatus}
                    </Badge>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">GPI Configuration</Label>
                  <p className="text-sm">{selectedProfile.gpiLevel}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Last Run</Label>
                  <p className="text-sm" suppressHydrationWarning>
                    {new Date(selectedProfile.lastRun).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                      timeZone: "UTC",
                    })}
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Active</Label>
                  <p className="text-sm">{selectedProfile.isActive ? "Yes" : "No"}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Visibility</Label>
                  <p className="text-sm">{selectedProfile.visibility}</p>
                </div>
              </div>
              
              {selectedProfile.wildcardConfig && (
                <div>
                  <Label className="text-xs text-muted-foreground">Wildcarding Configuration</Label>
                  <p className="text-sm">{WILDCARDING_CONFIGS.find(c => c.id === selectedProfile.wildcardConfig)?.name || selectedProfile.wildcardConfig}</p>
                </div>
              )}
              
              {selectedProfile.filterSet && (
                <div>
                  <Label className="text-xs text-muted-foreground">Filter Set</Label>
                  <p className="text-sm">{SAVED_FILTER_SETS.find(f => f.id === selectedProfile.filterSet)?.name || selectedProfile.filterSet}</p>
                </div>
              )}
              
              {selectedProfile.rules && selectedProfile.rules.length > 0 && (
                <div>
                  <Label className="text-xs text-muted-foreground">Conditional Rules</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedProfile.rules.map(ruleId => {
                      const rule = CONDITIONAL_RULES.find(r => r.id === ruleId)
                      return rule ? (
                        <Badge key={ruleId} variant="outline" className="text-xs">
                          {rule.name}
                        </Badge>
                      ) : null
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowViewDialog(false)}>
              Close
            </Button>
            <Button 
              className="bg-[#002677] text-white hover:bg-[#001B5E]"
              onClick={() => {
                setShowViewDialog(false)
                if (selectedProfile) handleOpenEditDialog(selectedProfile)
              }}
            >
              <Edit className="mr-1.5 h-4 w-4" /> Edit Profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Edit Profile Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-[#007000]" />
              Edit Execution Profile
            </DialogTitle>
            <DialogDescription>
              Update the profile configuration and settings.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-5 py-4">
            {/* Profile Name & Description */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-profile-name">Profile Name *</Label>
                <Input
                  id="edit-profile-name"
                  placeholder="e.g., Q1 Commercial Update"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="h-9"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-profile-desc">Description (optional)</Label>
                <Input
                  id="edit-profile-desc"
                  placeholder="Brief description"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="h-9"
                />
              </div>
            </div>
            
            {/* Options Grid - 2x2 on larger screens */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 1. Wildcarding Configurations */}
              <div className="space-y-2 border border-border rounded-lg p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Settings2 className="h-4 w-4 text-[#0C55B8] shrink-0" />
                  <Label className="text-sm font-semibold">Wildcarding Configurations</Label>
                </div>
                <Select value={editWildcardConfig} onValueChange={setEditWildcardConfig}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Select configuration" />
                  </SelectTrigger>
                  <SelectContent>
                    {WILDCARDING_CONFIGS.map((config) => (
                      <SelectItem key={config.id} value={config.id}>
                        <span className="text-xs">{config.name} (L{config.hierarchyLevel})</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {/* 2. Client/List Filters */}
              <div className="space-y-2 border border-border rounded-lg p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Filter className="h-4 w-4 text-[#F59E0B] shrink-0" />
                  <Label className="text-sm font-semibold">Client/List Filters</Label>
                </div>
                <Select value={editFilterSet} onValueChange={setEditFilterSet}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Select filter set" />
                  </SelectTrigger>
                  <SelectContent>
                    {SAVED_FILTER_SETS.map((filter) => (
                      <SelectItem key={filter.id} value={filter.id}>
                        <span className="text-xs">{filter.name}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {/* 3. Conditional Logic */}
              <div className="space-y-2 border border-border rounded-lg p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <GitBranch className="h-4 w-4 text-[#007000] shrink-0" />
                  <Label className="text-sm font-semibold">Conditional Logic</Label>
                </div>
                <div className="border border-border rounded-md p-1.5 max-h-24 overflow-y-auto space-y-0.5">
                  {CONDITIONAL_RULES.filter((r) => r.enabled).map((rule) => (
                    <div key={rule.id} className="flex items-center gap-1.5 py-0.5 px-1 rounded hover:bg-secondary/50">
                      <Checkbox
                        checked={editRules.includes(rule.id)}
                        onCheckedChange={() => toggleEditRule(rule.id)}
                        id={`edit-rule-${rule.id}`}
                        className="h-3.5 w-3.5"
                      />
                      <label htmlFor={`edit-rule-${rule.id}`} className="text-[11px] text-foreground cursor-pointer flex-1 truncate">
                        {rule.name}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* 4. Environment */}
              <div className="space-y-2 border border-border rounded-lg p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Server className="h-4 w-4 text-red-500 shrink-0" />
                  <Label className="text-sm font-semibold">Environment *</Label>
                </div>
                <Select value={editEnvironment} onValueChange={setEditEnvironment}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Select environment" />
                  </SelectTrigger>
                  <SelectContent>
                    {ENVIRONMENT_OPTIONS.map((env) => (
                      <SelectItem key={env} value={env}>
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              env === "Production"
                                ? "bg-red-500"
                                : env === "Stage"
                                  ? "bg-amber-500"
                                  : env === "Test"
                                    ? "bg-blue-500"
                                    : "bg-gray-400"
                            }`}
                          />
                          <span className="text-xs">{env}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {editEnvironment === "Production" && (
                  <div className="text-[10px] text-red-500 bg-red-50 rounded p-1.5 border border-red-200">
                    Warning: Production changes affect live data.
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button 
              className="bg-[#002677] text-white hover:bg-[#001B5E]"
              onClick={handleUpdateProfile}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
