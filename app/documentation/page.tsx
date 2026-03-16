"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Printer,
  Download,
  ChevronLeft,
  LayoutDashboard,
  FolderOpen,
  Hash,
  Target,
  GitBranch,
  BarChart3,
  FileEdit,
  Search,
  Zap,
  User,
  CalendarDays,
  Eye,
  ScrollText,
  Settings,
  Filter,
  Server,
  CheckCircle,
  AlertTriangle,
  Info,
  ArrowRight,
} from "lucide-react"
import Link from "next/link"

// Section screenshots as descriptive visual cards
const sections = [
  {
    id: "dashboard",
    title: "Dashboard",
    icon: LayoutDashboard,
    color: "#0C55B8",
    description: "Central command center providing real-time overview of GPI reclassification activities across the organization.",
    features: [
      "Summary statistics cards showing Pending Changes, Processing, Completed, and Issues",
      "Quick action buttons for common tasks",
      "Recent activity timeline",
      "System health indicators",
      "Carrier-wise breakdown charts"
    ],
    screenshot: {
      type: "dashboard",
      stats: [
        { label: "Pending Changes", value: "1,247", trend: "+12%", color: "#F59E0B" },
        { label: "Processing", value: "156", trend: "Active", color: "#0C55B8" },
        { label: "Completed Today", value: "892", trend: "+8%", color: "#007000" },
        { label: "Issues", value: "23", trend: "-5%", color: "#DC2626" },
      ]
    }
  },
  {
    id: "client-filters",
    title: "Client/List Filters",
    icon: FolderOpen,
    color: "#F59E0B",
    description: "Multi-level filtering system to select specific carriers, clients, and drug lists for targeted GPI updates.",
    features: [
      "Three-panel cascading filter design (Carriers → Clients → Drug Lists)",
      "Search functionality within each panel",
      "Multi-select with Select All / Deselect All options",
      "Save and load filter presets",
      "Visual count badges showing selection summary"
    ],
    screenshot: {
      type: "filters",
      panels: [
        { title: "Carriers", items: ["Aetna", "UnitedHealthcare", "BCBS", "Cigna", "Humana"], selected: 2 },
        { title: "Clients", items: ["Enterprise Plan", "Regional HMO", "Medicare Advantage"], selected: 1 },
        { title: "Drug Lists", items: ["Commercial Formulary", "Medicare Part D", "Specialty"], selected: 3 },
      ]
    }
  },
  {
    id: "gpi-levels",
    title: "GPI Level & Wildcarding",
    icon: Hash,
    color: "#0C55B8",
    description: "Configure GPI hierarchy levels and wildcarding rules to control the granularity of reclassification matching.",
    features: [
      "Interactive GPI hierarchy selector (Levels 2-14)",
      "Visual GPI breakdown showing Group, Class, Subclass, Name, Form, Strength",
      "One-to-One Mapping toggle for exact matches",
      "Real-time preview of impacted GPIs based on selection",
      "Save configurations for reuse in execution profiles"
    ],
    screenshot: {
      type: "gpi-levels",
      levels: [
        { level: 2, name: "Group", example: "66" },
        { level: 4, name: "Class", example: "6610" },
        { level: 6, name: "Subclass", example: "661000" },
        { level: 8, name: "Name", example: "66100010" },
        { level: 10, name: "Name Ext", example: "6610001000" },
        { level: 12, name: "Form", example: "661000100010" },
        { level: 14, name: "Strength", example: "66100010001020" },
      ]
    }
  },
  {
    id: "team-assignment",
    title: "Team Assignment",
    icon: Target,
    color: "#007000",
    description: "Assign specific GPI categories and drug lists to teams for ownership and accountability.",
    features: [
      "Drag-and-drop team assignment interface",
      "Team workload visualization with progress bars",
      "Assignment history and audit trail",
      "Bulk assignment capabilities",
      "Team performance metrics"
    ],
    screenshot: {
      type: "teams",
      teams: [
        { name: "Formulary Team A", members: 5, assigned: 342, color: "#0C55B8" },
        { name: "PA Review Team", members: 3, assigned: 156, color: "#007000" },
        { name: "MAC List Team", members: 4, assigned: 89, color: "#F59E0B" },
      ]
    }
  },
  {
    id: "conditional-logic",
    title: "Conditional Logic Builder",
    icon: GitBranch,
    color: "#7C3AED",
    description: "Create rule-based conditions to automatically handle specific GPI scenarios during reclassification.",
    features: [
      "Visual rule builder with AND/OR logic",
      "Multiple condition types (GPI contains, Drug Class equals, etc.)",
      "Actions: Include, Exclude, Flag for Review, Add PA",
      "Enable/disable rules without deleting",
      "Rule testing and validation"
    ],
    screenshot: {
      type: "rules",
      rules: [
        { name: "Exclude International GPIs", condition: "GPI starts with '99'", action: "Exclude", enabled: true },
        { name: "Flag High-Cost Drugs", condition: "AWP > $10,000", action: "Flag for Review", enabled: true },
        { name: "PA for Specialty", condition: "Drug Class = Specialty", action: "Add PA", enabled: true },
      ]
    }
  },
  {
    id: "reporting",
    title: "Reporting Center",
    icon: BarChart3,
    color: "#DC2626",
    description: "Generate and view impact reports showing which records will be affected by GPI changes.",
    features: [
      "Filter by Application, Carrier, Client, Date Range",
      "Multiple report types per application (e.g., RCGCD001WU, RCGCD002WA)",
      "Detailed report descriptions from documentation",
      "Export to Excel/CSV",
      "Scheduled report generation"
    ],
    screenshot: {
      type: "reports",
      applications: [
        { name: "Plan GPI Options", reports: ["RCGCD001WU"] },
        { name: "Member Prior Authorization", reports: ["RCGCD002WA", "RCGCD002WT"] },
        { name: "Multi-Ingredient Compound List", reports: ["RCGCD018W", "RCGCD020W"] },
        { name: "GPI Maintenance List", reports: ["RCGCD019W"] },
      ]
    }
  },
  {
    id: "manual-overrides",
    title: "Manual Overrides",
    icon: FileEdit,
    color: "#F59E0B",
    description: "Manually override automated GPI mappings for specific cases that require human judgment.",
    features: [
      "Search and select specific GPIs",
      "Override reason categorization",
      "Approval workflow for overrides",
      "Override history and audit trail",
      "Bulk override import via CSV"
    ],
    screenshot: {
      type: "overrides",
      columns: ["Old GPI", "New GPI", "Override Type", "Reason", "Status", "Created By"]
    }
  },
  {
    id: "search",
    title: "Search & Lookup",
    icon: Search,
    color: "#0C55B8",
    description: "Comprehensive search functionality to find GPIs, NDCs, and drug information across the system.",
    features: [
      "Multi-field search (GPI, NDC, Drug Name, Manufacturer)",
      "Advanced filter options",
      "Search history",
      "Quick lookup with autocomplete",
      "Export search results"
    ],
    screenshot: {
      type: "search",
      fields: ["GPI Number", "NDC Code", "Drug Name", "Manufacturer", "Drug Class"]
    }
  },
  {
    id: "execution-profiles",
    title: "Execution Profiles",
    icon: Zap,
    color: "#007000",
    description: "Create and manage execution profiles that combine configurations for repeatable batch processing.",
    features: [
      "Create profiles with 4 configuration options:",
      "- Wildcarding Configurations (from GPI Level & Wildcarding)",
      "- Client/List Filters (saved filter sets)",
      "- Conditional Logic (enabled rules)",
      "- Environment (Dev, Test, Stage, Production)",
      "View, Edit, Clone, Delete profiles",
      "Filter and sort profile list"
    ],
    screenshot: {
      type: "profiles",
      profiles: [
        { name: "Q1 2026 Commercial Reclassification", env: "Production", status: "Success", active: true },
        { name: "Medicare Part D Monthly Update", env: "Production", status: "Success", active: true },
        { name: "CDUR Clinical Review Batch", env: "Test", status: "Failed", active: true },
      ]
    }
  },
  {
    id: "execution-scheduling",
    title: "Execution & Scheduling",
    icon: CalendarDays,
    color: "#0C55B8",
    description: "Schedule and execute GPI reclassification jobs with comprehensive options and safeguards.",
    features: [
      "Select from saved execution profiles",
      "Execute Now or Schedule for later",
      "Frequency options: Daily, Weekly, Monthly, Custom",
      "Pre-execution validations and safeguards",
      "Approval workflow options",
      "Notification settings for job completion"
    ],
    screenshot: {
      type: "scheduling",
      options: ["Execute Now", "Schedule: Daily at 2:00 AM", "Weekly on Sunday", "Monthly on 1st"]
    }
  },
  {
    id: "audit-history",
    title: "Audit & History",
    icon: ScrollText,
    color: "#6B7280",
    description: "Complete audit trail of all changes, executions, and user actions in the system.",
    features: [
      "Chronological activity log",
      "Filter by user, action type, date range",
      "Detailed change records with before/after values",
      "Export audit reports for compliance",
      "Real-time activity monitoring"
    ],
    screenshot: {
      type: "audit",
      events: [
        { action: "Profile Executed", user: "Sarah Johnson", time: "10:45 AM" },
        { action: "Rule Created", user: "Michael Chen", time: "9:30 AM" },
        { action: "Manual Override", user: "Emily Davis", time: "Yesterday" },
      ]
    }
  },
  {
    id: "review-approval",
    title: "Review & Approval",
    icon: Eye,
    color: "#F59E0B",
    description: "Workflow for reviewing and approving GPI changes before they are applied to production.",
    features: [
      "Pending approval queue",
      "Side-by-side comparison view",
      "Approve, Reject, or Request Changes",
      "Bulk approval capabilities",
      "Approval delegation and escalation"
    ],
    screenshot: {
      type: "approval",
      stats: { pending: 47, approved: 892, rejected: 12 }
    }
  },
  {
    id: "settings",
    title: "Settings",
    icon: Settings,
    color: "#6B7280",
    description: "System configuration and preferences for the GPI Reclassification Management tool.",
    features: [
      "User preferences and notifications",
      "Default configuration settings",
      "Integration settings",
      "Data retention policies",
      "System administration options"
    ],
    screenshot: {
      type: "settings",
      tabs: ["General", "Notifications", "Integrations", "Security", "Advanced"]
    }
  },
]

// Visual Screenshot Components
function DashboardScreenshot({ data }: { data: typeof sections[0]["screenshot"] }) {
  if (data.type !== "dashboard") return null
  return (
    <div className="bg-secondary/30 rounded-lg p-4 border border-border">
      <div className="grid grid-cols-4 gap-3">
        {data.stats.map((stat, i) => (
          <div key={i} className="bg-background rounded-md p-3 border border-border">
            <p className="text-[10px] text-muted-foreground">{stat.label}</p>
            <p className="text-lg font-bold" style={{ color: stat.color }}>{stat.value}</p>
            <p className="text-[9px] text-muted-foreground">{stat.trend}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 h-20 bg-gradient-to-r from-[#0C55B8]/10 to-[#007000]/10 rounded-md flex items-center justify-center">
        <span className="text-xs text-muted-foreground">Activity Chart Area</span>
      </div>
    </div>
  )
}

function FiltersScreenshot({ data }: { data: typeof sections[0]["screenshot"] }) {
  if (data.type !== "filters") return null
  return (
    <div className="bg-secondary/30 rounded-lg p-4 border border-border">
      <div className="grid grid-cols-3 gap-3">
        {data.panels.map((panel, i) => (
          <div key={i} className="bg-background rounded-md p-2 border border-border">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold">{panel.title}</p>
              <Badge variant="secondary" className="text-[9px]">{panel.selected} selected</Badge>
            </div>
            <div className="space-y-1">
              {panel.items.slice(0, 3).map((item, j) => (
                <div key={j} className="flex items-center gap-1.5 text-[10px]">
                  <div className={`h-3 w-3 rounded border ${j < panel.selected ? 'bg-[#0C55B8] border-[#0C55B8]' : 'border-border'}`} />
                  <span className="truncate">{item}</span>
                </div>
              ))}
              {panel.items.length > 3 && (
                <p className="text-[9px] text-muted-foreground pl-4">+{panel.items.length - 3} more</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function GPILevelsScreenshot({ data }: { data: typeof sections[0]["screenshot"] }) {
  if (data.type !== "gpi-levels") return null
  return (
    <div className="bg-secondary/30 rounded-lg p-4 border border-border">
      <div className="flex items-center gap-1 mb-3">
        {data.levels.map((level, i) => (
          <div key={i} className="flex items-center">
            <div className={`px-2 py-1 rounded text-[9px] font-mono ${i < 4 ? 'bg-[#0C55B8] text-white' : 'bg-secondary text-muted-foreground'}`}>
              L{level.level}
            </div>
            {i < data.levels.length - 1 && <ArrowRight className="h-3 w-3 text-muted-foreground mx-0.5" />}
          </div>
        ))}
      </div>
      <div className="bg-background rounded-md p-2 border border-border">
        <p className="text-[10px] text-muted-foreground mb-1">Sample GPI at Level 8:</p>
        <p className="font-mono text-sm text-[#0C55B8]">66100010<span className="text-muted-foreground">XXXXXX</span></p>
      </div>
    </div>
  )
}

function TeamsScreenshot({ data }: { data: typeof sections[0]["screenshot"] }) {
  if (data.type !== "teams") return null
  return (
    <div className="bg-secondary/30 rounded-lg p-4 border border-border">
      <div className="space-y-2">
        {data.teams.map((team, i) => (
          <div key={i} className="bg-background rounded-md p-2 border border-border">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs font-semibold">{team.name}</p>
              <Badge variant="outline" className="text-[9px]">{team.members} members</Badge>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${(team.assigned / 400) * 100}%`, backgroundColor: team.color }} />
              </div>
              <span className="text-[10px] text-muted-foreground">{team.assigned} GPIs</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function RulesScreenshot({ data }: { data: typeof sections[0]["screenshot"] }) {
  if (data.type !== "rules") return null
  return (
    <div className="bg-secondary/30 rounded-lg p-4 border border-border">
      <div className="space-y-2">
        {data.rules.map((rule, i) => (
          <div key={i} className="bg-background rounded-md p-2 border border-border flex items-center gap-2">
            <div className={`h-2 w-2 rounded-full ${rule.enabled ? 'bg-[#007000]' : 'bg-gray-300'}`} />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{rule.name}</p>
              <p className="text-[9px] text-muted-foreground truncate">{rule.condition}</p>
            </div>
            <Badge variant="outline" className="text-[9px] shrink-0">{rule.action}</Badge>
          </div>
        ))}
      </div>
    </div>
  )
}

function ReportsScreenshot({ data }: { data: typeof sections[0]["screenshot"] }) {
  if (data.type !== "reports") return null
  return (
    <div className="bg-secondary/30 rounded-lg p-4 border border-border">
      <div className="space-y-2">
        {data.applications.map((app, i) => (
          <div key={i} className="bg-background rounded-md p-2 border border-border">
            <p className="text-xs font-medium mb-1">{app.name}</p>
            <div className="flex flex-wrap gap-1">
              {app.reports.map((report, j) => (
                <Badge key={j} variant="secondary" className="text-[9px] font-mono">{report}</Badge>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ProfilesScreenshot({ data }: { data: typeof sections[0]["screenshot"] }) {
  if (data.type !== "profiles") return null
  return (
    <div className="bg-secondary/30 rounded-lg p-4 border border-border">
      <div className="space-y-2">
        {data.profiles.map((profile, i) => (
          <div key={i} className="bg-background rounded-md p-2 border border-border flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{profile.name}</p>
            </div>
            <Badge variant="outline" className={`text-[9px] ${profile.env === 'Production' ? 'border-red-300 text-red-600' : 'border-blue-300 text-blue-600'}`}>
              {profile.env}
            </Badge>
            <Badge className={`text-[9px] ${profile.status === 'Success' ? 'bg-[#E8F5E9] text-[#007000]' : 'bg-red-50 text-red-600'}`}>
              {profile.status}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  )
}

function GenericScreenshot({ data }: { data: typeof sections[0]["screenshot"] }) {
  return (
    <div className="bg-secondary/30 rounded-lg p-4 border border-border">
      <div className="h-24 flex items-center justify-center">
        <span className="text-xs text-muted-foreground">Visual representation of {data.type} interface</span>
      </div>
    </div>
  )
}

function ScreenshotRenderer({ data }: { data: typeof sections[0]["screenshot"] }) {
  switch (data.type) {
    case "dashboard": return <DashboardScreenshot data={data} />
    case "filters": return <FiltersScreenshot data={data} />
    case "gpi-levels": return <GPILevelsScreenshot data={data} />
    case "teams": return <TeamsScreenshot data={data} />
    case "rules": return <RulesScreenshot data={data} />
    case "reports": return <ReportsScreenshot data={data} />
    case "profiles": return <ProfilesScreenshot data={data} />
    default: return <GenericScreenshot data={data} />
  }
}

export default function DocumentationPage() {
  const [activeSection, setActiveSection] = useState("all")

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header - Hidden in print */}
      <header className="sticky top-0 z-50 bg-[#002677] text-white print:hidden">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-2 text-white/70 hover:text-white transition-colors">
                <ChevronLeft className="h-4 w-4" />
                <span className="text-sm">Back to App</span>
              </Link>
              <div className="h-6 w-px bg-white/20" />
              <h1 className="text-lg font-semibold">RxCLAIM GPI Reclassification - Documentation</h1>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="bg-white/10 border-white/20 text-white hover:bg-white/20" onClick={handlePrint}>
                <Printer className="h-4 w-4 mr-2" />
                Print / Save as PDF
              </Button>
              <a href="/RxCLAIM-Documentation.html" download>
                <Button variant="outline" size="sm" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                  <Download className="h-4 w-4 mr-2" />
                  Download HTML
                </Button>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Print Header */}
      <div className="hidden print:block bg-[#002677] text-white p-6 mb-6">
        <h1 className="text-2xl font-bold">RxCLAIM GPI Reclassification Management</h1>
        <p className="text-white/70 mt-1">Comprehensive Feature Documentation</p>
      </div>

      <main className="container mx-auto px-6 py-8 print:py-0">
        {/* Introduction */}
        <Card className="mb-8 print:shadow-none print:border-0">
          <CardHeader>
            <CardTitle className="text-xl text-[#002677]">Application Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              The RxCLAIM GPI Reclassification Management Tool is an enterprise-grade application designed for OptumRx 
              to manage pharmaceutical Generic Product Identifier (GPI) reclassifications across multiple carriers, clients, 
              and drug lists. This system provides end-to-end workflow management from configuration through execution 
              and audit compliance.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
              <div className="text-center p-3 bg-secondary/50 rounded-lg">
                <p className="text-2xl font-bold text-[#0C55B8]">13</p>
                <p className="text-xs text-muted-foreground">Functional Modules</p>
              </div>
              <div className="text-center p-3 bg-secondary/50 rounded-lg">
                <p className="text-2xl font-bold text-[#007000]">30+</p>
                <p className="text-xs text-muted-foreground">Report Types</p>
              </div>
              <div className="text-center p-3 bg-secondary/50 rounded-lg">
                <p className="text-2xl font-bold text-[#F59E0B]">14</p>
                <p className="text-xs text-muted-foreground">GPI Levels</p>
              </div>
              <div className="text-center p-3 bg-secondary/50 rounded-lg">
                <p className="text-2xl font-bold text-[#DC2626]">4</p>
                <p className="text-xs text-muted-foreground">Environments</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section Filter - Hidden in print */}
        <div className="mb-6 print:hidden">
          <Tabs value={activeSection} onValueChange={setActiveSection}>
            <TabsList className="flex-wrap h-auto gap-1 bg-secondary/50 p-1">
              <TabsTrigger value="all" className="text-xs">All Sections</TabsTrigger>
              {sections.map((section) => (
                <TabsTrigger key={section.id} value={section.id} className="text-xs">
                  {section.title}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Documentation Sections */}
        <div className="space-y-8 print:space-y-6">
          {sections
            .filter((s) => activeSection === "all" || activeSection === s.id)
            .map((section, index) => (
              <Card key={section.id} className="print:break-inside-avoid print:shadow-none print:border print:border-gray-200">
                <CardHeader className="pb-4">
                  <div className="flex items-start gap-4">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-lg shrink-0"
                      style={{ backgroundColor: `${section.color}15` }}
                    >
                      <section.icon className="h-6 w-6" style={{ color: section.color }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-[10px]">Section {index + 1}</Badge>
                      </div>
                      <CardTitle className="text-lg" style={{ color: section.color }}>
                        {section.title}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">{section.description}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Visual Screenshot */}
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                      <Eye className="h-3 w-3" /> Interface Preview
                    </p>
                    <ScreenshotRenderer data={section.screenshot} />
                  </div>

                  {/* Features List */}
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" /> Key Features & Functionality
                    </p>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1.5">
                      {section.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <div
                            className="h-1.5 w-1.5 rounded-full mt-1.5 shrink-0"
                            style={{ backgroundColor: section.color }}
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>

        {/* Report Codes Reference */}
        <Card className="mt-8 print:break-inside-avoid print:shadow-none">
          <CardHeader>
            <CardTitle className="text-lg text-[#002677]">Report Codes Reference</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-2 font-semibold">Application</th>
                    <th className="text-left py-2 px-2 font-semibold">Report Codes</th>
                    <th className="text-left py-2 px-2 font-semibold">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="py-2 px-2">Plan GPI Options</td>
                    <td className="py-2 px-2 font-mono">RCGCD001WU</td>
                    <td className="py-2 px-2 text-muted-foreground">Active and termed GPI List with OLD GPI linked</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2">Member Prior Authorization</td>
                    <td className="py-2 px-2 font-mono">RCGCD002WA, RCGCD002WT</td>
                    <td className="py-2 px-2 text-muted-foreground">Active/Termed CAG-M Prior Auths with OLD GPI</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2">Preferred Formulary GPI</td>
                    <td className="py-2 px-2 font-mono">RCGCD003W</td>
                    <td className="py-2 px-2 text-muted-foreground">Active and termed Preferred GPI List</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2">Multi-Ingredient Compound List</td>
                    <td className="py-2 px-2 font-mono">RCGCD018W, RCGCD020W</td>
                    <td className="py-2 px-2 text-muted-foreground">Multi-Ingredient Compound entries</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2">GPI Maintenance List</td>
                    <td className="py-2 px-2 font-mono">RCGCD019W</td>
                    <td className="py-2 px-2 text-muted-foreground">GPI Maintenance List entries</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2">MAC List</td>
                    <td className="py-2 px-2 font-mono">RCGCD006</td>
                    <td className="py-2 px-2 text-muted-foreground">MAC List entries - Manual review required</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2">Contingent Therapy Schedule</td>
                    <td className="py-2 px-2 font-mono">RCGC1016A/B/E/M/O</td>
                    <td className="py-2 px-2 text-muted-foreground">Contingent Therapy with various modifiers</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-border text-center text-xs text-muted-foreground print:mt-6">
          <p>RxCLAIM GPI Reclassification Management Tool - OptumRx</p>
          <p className="mt-1">Document generated on {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
        </div>
      </main>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:block {
            display: block !important;
          }
          .print\\:break-inside-avoid {
            break-inside: avoid;
          }
        }
      `}</style>
    </div>
  )
}
