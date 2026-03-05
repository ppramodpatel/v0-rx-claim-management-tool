"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import {
  Plus,
  Search,
  Edit,
  Copy,
  Trash2,
  Play,
  CalendarDays,
  Eye,
  CheckCircle,
  XCircle,
} from "lucide-react"
import { executionProfiles } from "@/lib/mock-data"
import { toast } from "sonner"

export function Profiles() {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredProfiles = executionProfiles.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.owner.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getEnvironmentColor = (env: string) => {
    switch (env) {
      case "Production":
        return "bg-red-50 text-red-600 border-red-200 hover:bg-red-50"
      case "Staging":
        return "bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-50"
      case "Test":
        return "bg-blue-50 text-[#0066CC] border-blue-200 hover:bg-blue-50"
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
        <Button className="bg-[#00A758] text-white hover:bg-[#008C48]" onClick={() => toast.info("Create profile modal would open")}>
          <Plus className="mr-2 h-4 w-4" /> Create New Profile
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search profiles..."
                className="pl-9 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <span className="text-sm text-muted-foreground">
              {filteredProfiles.length} profiles
            </span>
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
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Profile Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Owner</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Environments</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">GPI Config</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Last Run</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Active</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProfiles.map((profile) => (
                  <tr key={profile.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <span className="font-medium text-foreground cursor-pointer hover:text-[#00A758] transition-colors">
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
                      <Badge className={profile.lastRunStatus === "Success" ? "bg-[#E6F7EF] text-[#00A758] hover:bg-[#E6F7EF]" : "bg-red-50 text-red-600 hover:bg-red-50"}>
                        {profile.lastRunStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Switch checked={profile.isActive} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-0.5">
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="View">
                          <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Edit">
                          <Edit className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Clone" onClick={() => toast.success("Profile cloned")}>
                          <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Execute Now" onClick={() => toast.success("Execution started")}>
                          <Play className="h-3.5 w-3.5 text-[#00A758]" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Schedule">
                          <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title="Delete">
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
    </div>
  )
}
