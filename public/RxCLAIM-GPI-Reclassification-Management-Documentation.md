# RxCLAIM GPI Reclassification Management Tool
## Business Documentation & Feature Guide

**Version:** 1.0  
**Last Updated:** March 2026  
**System:** Enterprise Pharmaceutical GPI Reclassification Management

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Navigation Overview](#navigation-overview)
3. [Dashboard](#1-dashboard)
4. [Intake & Change Files](#2-intake--change-files)
5. [GPI Level & Wildcarding](#3-gpi-level--wildcarding)
6. [Client/List Filters](#4-clientlist-filters)
7. [Conditional Logic Builder](#5-conditional-logic-builder)
8. [NDC Impact Analysis](#6-ndc-impact-analysis)
9. [Manual Override](#7-manual-override)
10. [Reporting Center](#8-reporting-center)
11. [Execution Profiles](#9-execution-profiles)
12. [Execution & Scheduling](#10-execution--scheduling)
13. [Audit Logs](#11-audit-logs)
14. [MAC List Reconciliation](#12-mac-list-reconciliation)
15. [CDUR Override Manager](#13-cdur-override-manager)

---

## Executive Summary

The RxCLAIM GPI Reclassification Management Tool is an enterprise-grade pharmaceutical system designed to manage GPI (Generic Product Identifier) reclassifications across multiple carriers, clients, and drug lists. The system enables:

- **Automated GPI Change Processing**: Ingest and process MediSpan GPI change files
- **Flexible Wildcarding**: Configure GPI hierarchy levels (2-14) for precise matching
- **Multi-Client Support**: Filter and apply changes across carriers, clients, and formularies
- **Impact Analysis**: Preview NDC-level impacts before execution
- **Audit Compliance**: Complete audit trail for regulatory requirements
- **Scheduling**: Automated job scheduling for recurring updates

---

## Navigation Overview

The application features a left sidebar navigation with the following main sections organized into logical groups:

### Data Management
- Dashboard
- Intake & Change Files

### Configuration
- GPI Level & Wildcarding
- Client/List Filters
- Conditional Logic Builder

### Analysis
- NDC Impact Analysis
- Manual Override

### Reporting
- Reporting Center

### Execution
- Execution Profiles
- Execution & Scheduling

### Administration
- Audit Logs
- MAC List Reconciliation
- CDUR Override Manager

---

## 1. Dashboard

### Purpose
The Dashboard provides a centralized view of system health, recent activity, and key metrics at a glance.

### Key Features

#### Summary Cards
- **Total GPIs Tracked**: Shows count of all GPIs being monitored across the system
- **Pending Changes**: Number of GPI changes awaiting processing or review
- **Completed This Week**: Successfully processed changes in the current week
- **Active Alerts**: Current alerts requiring attention

#### Recent Activity Feed
- Real-time feed showing recent system activities
- Color-coded status indicators (Success, Pending, Failed)
- Timestamps for all activities
- Quick links to related sections

#### System Status Indicators
- Processing queue status
- Last sync timestamp
- Next scheduled run information
- System health metrics

#### Quick Actions
- Navigate directly to key sections
- Start new intake process
- View pending approvals
- Access recent reports

### Business Value
Provides executives and analysts with immediate visibility into system operations without navigating through multiple screens.

---

## 2. Intake & Change Files

### Purpose
Manages the ingestion of GPI change files from MediSpan and other sources, tracking the complete lifecycle of each change file.

### Key Features

#### File Upload Section
- Drag-and-drop file upload interface
- Support for CSV, TXT, and Excel formats
- File validation before processing
- Batch upload capability

#### Change Files List
| Column | Description |
|--------|-------------|
| File ID | Unique identifier for each uploaded file |
| File Name | Original filename with format indicator |
| Upload Date | Date and time of file upload |
| Total Records | Number of GPI records in the file |
| Status | Current processing status (Pending, Processing, Completed, Failed) |
| Actions | View details, Process, Archive, Delete |

#### File Processing Status
- **Pending**: File uploaded, awaiting processing
- **Processing**: Currently being analyzed
- **Completed**: Successfully processed
- **Failed**: Processing errors encountered
- **Archived**: Historical file moved to archive

#### File Details View
- Record-by-record breakdown
- Validation results
- Error/warning messages
- Processing history

### Business Value
Centralizes all GPI change data sources and provides visibility into the complete data pipeline from ingestion to processing.

---

## 3. GPI Level & Wildcarding

### Purpose
Configures the GPI hierarchy level for matching and determines how specific or broad the reclassification rules should be applied.

### Key Features

#### GPI Hierarchy Levels
| Level | Digits | Description | Example |
|-------|--------|-------------|---------|
| Level 2 | 2 | Drug Group | 66 (Cardiovascular) |
| Level 4 | 4 | Drug Class | 6610 (Antihypertensives) |
| Level 6 | 6 | Drug Subclass | 661000 (Beta Blockers) |
| Level 8 | 8 | Drug Name | 66100010 (Metoprolol) |
| Level 10 | 10 | Drug Name Extension | 6610001000 |
| Level 12 | 12 | Dosage Form | 661000100000 |
| Level 14 | 14 | Strength | 66100010000000 |

#### One-to-One Mapping Toggle
- When enabled: Maps each GPI directly without wildcarding
- When disabled: Uses selected hierarchy level for grouping
- Visual indicator showing current mapping mode

#### Team Selection
Select which teams/lists the wildcarding configuration applies to:
- Commercial
- Medicare Part D
- Medicaid
- Health Exchange
- Specialty Pharmacy
- Mail Order
- Retail Network
- PBM Operations
- Clinical Programs
- Rebate Management
- Formulary Development
- Prior Authorization
- Appeals & Grievances

#### Impacted GPIs Preview
- Real-time preview of GPIs affected by current settings
- Shows wildcarded GPI pattern
- Displays associated NDC count
- Expandable NDC details

#### Save Configuration
- Save current settings as named configuration
- Load previously saved configurations
- Default configuration management

### Business Value
Provides precise control over GPI matching granularity, allowing different strategies for different business needs (broad formulary updates vs. specific drug targeting).

---

## 4. Client/List Filters

### Purpose
Filters GPI reclassifications to specific carriers, clients, and drug lists, ensuring changes are applied only where needed.

### Key Features

#### Carrier Selection
Multi-select dropdown for carriers:
- Aetna
- Anthem
- BCBS (Blue Cross Blue Shield)
- Cigna
- Humana
- Kaiser Permanente
- UnitedHealthcare

#### Client Selection
Hierarchical client selection based on selected carriers:
- Displays clients grouped by carrier
- Shows client ID and name
- Indicates active formulary status

#### Drug List Types
Filter by list category:
- Commercial Plans
- Medicare Part D
- Medicaid
- Health Exchange
- Specialty Pharmacy
- Mail Order
- Retail Network
- PBM Operations
- Clinical Programs
- Rebate Management
- Formulary Development
- Prior Authorization
- Appeals & Grievances

#### Team Selection
Same team options as GPI Level & Wildcarding for consistency across configurations.

#### Active Filters Summary
- Visual display of all active filters
- One-click filter removal
- Clear all filters option

#### Saved Filter Sets
- Save current filter combination
- Quick-load saved filter sets
- Share filter sets across users

### Business Value
Enables targeted application of GPI changes, reducing the risk of unintended impacts and improving processing efficiency.

---

## 5. Conditional Logic Builder

### Purpose
Creates complex business rules that determine when and how GPI reclassifications should be applied based on multiple conditions.

### Key Features

#### Rule Builder Interface
Visual rule construction with:
- Condition groups (AND/OR logic)
- Nested conditions support
- Multiple comparison operators

#### Available Conditions
| Field | Description |
|-------|-------------|
| Team Selection | Filter by team assignment |
| Exception Type | International GPIs, Partial GPIs, Name Changes, etc. |
| Client | Specific client targeting |
| Carrier | Carrier-based conditions |
| GPI Level | Hierarchy level matching |
| Drug Name | Drug name contains/equals |
| Formulary | Formulary type matching |
| Therapeutic Class | Drug classification |
| Member Count | Threshold-based rules |
| Prior Auth Status | PA status conditions |
| NDC | Specific NDC matching |

#### Exception Types
- International GPIs
- Partial GPIs
- Name Changes
- Client Opt-Out
- Discontinued
- New GPI with Existing Product
- Reclassification Only (No New Product)

#### Comparison Operators
- Equals / Not Equals
- Contains / Does Not Contain
- Greater Than / Less Than
- In List / Not In List
- Is Empty / Is Not Empty

#### Actions
- Include in Processing
- Exclude from Processing
- Flag for Review
- Add Prior Authorization
- Apply Custom Mapping

#### Rule Management
- Enable/Disable individual rules
- Rule priority ordering
- Test rule against sample data
- Rule version history

### Business Value
Automates complex decision-making processes that would otherwise require manual review, while maintaining flexibility for edge cases.

---

## 6. NDC Impact Analysis

### Purpose
Provides detailed preview of how GPI reclassifications will affect individual NDCs (National Drug Codes) before execution.

### Key Features

#### Impact Summary Dashboard
- Total NDCs affected
- NDCs by action type (Add, Update, Remove)
- NDCs by therapeutic class
- High-impact alerts

#### NDC Detail Grid
| Column | Description |
|--------|-------------|
| NDC | 11-digit National Drug Code |
| Drug Name | Brand/Generic drug name |
| Old GPI | Current GPI assignment |
| New GPI | Proposed GPI assignment |
| Change Type | Add, Update, or Remove |
| Formulary Impact | Lists affected |
| PA Impact | Prior auth changes |
| Rebate Impact | Rebate eligibility changes |

#### Filtering & Search
- Search by NDC, drug name, or GPI
- Filter by change type
- Filter by impact severity
- Filter by therapeutic class

#### Export Options
- Export to Excel
- Export to CSV
- Generate PDF report
- Send to Review Queue

#### Comparison View
- Side-by-side old vs. new comparison
- Highlighted differences
- Rollback simulation

### Business Value
Provides transparency into the exact impact of changes before they are applied, reducing risk and enabling informed decision-making.

---

## 7. Manual Override

### Purpose
Allows authorized users to manually adjust GPI mappings or exclude specific items from automated processing.

### Key Features

#### Override Entry Form
- Select GPI or NDC to override
- Choose override type (Include, Exclude, Custom Mapping)
- Provide business justification
- Set effective date range

#### Override Types
| Type | Description |
|------|-------------|
| Exclude from Processing | Prevents automated updates |
| Include Manually | Forces inclusion regardless of rules |
| Custom GPI Mapping | Assigns specific GPI |
| Delay Processing | Postpones to specific date |
| Permanent Exception | Never auto-process |

#### Override Queue
- List of all active overrides
- Status tracking (Pending Approval, Approved, Expired)
- Approval workflow integration

#### Approval Workflow
- Submit for approval
- Multi-level approval support
- Approval history
- Auto-expiration settings

#### Audit Trail
- Complete history of all overrides
- Who created, approved, modified
- Reason documentation
- Compliance reporting

### Business Value
Provides flexibility to handle exceptions and special cases that don't fit automated rules, while maintaining audit compliance.

---

## 8. Reporting Center

### Purpose
Centralized reporting hub for generating, viewing, and exporting various impact and status reports.

### Key Features

#### Report Selection
##### Application Options
- Plan GPI Options
- Member Prior Authorization
- Preferred Formulary GPI
- GPI Add/Name Update (Does not use From/Thru)
- Prior Authorization GPI Lists
- Network GPI Lists
- DUR User Override Lists
- Multi-Ingredient Compound List
- GPI Maintenance List
- Contingent Therapy Schedule
- MAC List
- RxInterACT Tables
- RxAuth Tables

##### Report Names with Descriptions
| Report Code | Description |
|-------------|-------------|
| RCGCD001WU | Report/Batch Update contains active and termed GPI List that have 'OLD' GPI linked |
| RCGCD002WA | Report/Batch Update contains active CAG-M Prior Auths that have 'OLD' GPI linked |
| RCGCD002WT | Report/Batch Update contains termed CAG-M Prior Auths that have 'OLD' GPI linked |
| RCGCD003W | Report/Batch Update contains active and termed Preferred GPI List that have 'OLD' GPI linked |
| RCGCD006 | MAC List entries to be reviewed and updated manually |
| RCGCD010WU | Report/Batch Update contains active and termed Prior Authorization GPI List that have 'OLD' GPI linked |
| RCGCD011W | Report/Batch Update contains active and termed Pharmacy Network GPI List that have 'OLD' GPI linked |
| RCGCD018W | Report/Batch Update contains active and termed Multi-Ingredient Compound list that have 'OLD' GPI linked |
| RCGCD019W | Report/Batch Update contains active and termed GPI Maintenance List that have 'OLD' GPI linked |
| RCGCD020W | Report/Batch Update contains active and termed Multi-Ingredient Compound list that have 'OLD' GPI linked |

#### Report Filters
- Date range selection (From Date / To Date)
- List ID filtering
- Carrier filtering
- GPI pattern filtering

#### Report Generation
- Generate Report button
- Real-time generation status
- Progress indicator

#### Report Viewer
- Interactive data grid
- Sortable columns
- Column visibility toggle
- Row selection

#### Export Options
- Export to Excel (.xlsx)
- Export to CSV
- Print-friendly view
- Email report directly

### Business Value
Provides comprehensive reporting capabilities for compliance, analysis, and operational monitoring needs.

---

## 9. Execution Profiles

### Purpose
Manages reusable execution configurations that combine wildcarding, filters, conditional logic, and environment settings.

### Key Features

#### Profile List View
| Column | Description |
|--------|-------------|
| Profile Name | Descriptive name and description |
| Owner | User who created the profile |
| Environments | Target environments (Dev, Test, Stage, Production) |
| GPI Config | Wildcarding configuration used |
| Last Run | Date/time of most recent execution |
| Status | Last run status (Success/Failed) |
| Active | Enable/disable toggle |
| Actions | View, Edit, Clone, Delete |

#### Create New Profile
Four configuration sections:

1. **Wildcarding Configurations**
   - Select from saved GPI Level & Wildcarding configurations
   - Shows hierarchy level and associated teams

2. **Client/List Filters**
   - Select from saved filter sets
   - Displays filter description

3. **Conditional Logic**
   - Multi-select enabled rules from Conditional Logic Builder
   - Shows rule action type

4. **Environment**
   - Dev
   - Test
   - Stage
   - Production
   - Production warning indicator

#### Profile Actions
- **View**: Read-only profile details
- **Edit**: Modify profile configuration
- **Clone**: Create copy of existing profile
- **Delete**: Remove profile (with confirmation)

#### Filtering & Sorting
- Search by profile name or owner
- Filter by environment
- Filter by status (Success/Failed)
- Filter by active/inactive
- Sort by name, owner, last run, or status

### Business Value
Enables standardized, repeatable execution configurations that can be scheduled and reused, reducing setup time and ensuring consistency.

---

## 10. Execution & Scheduling

### Purpose
Manages the execution of profiles either immediately or on a scheduled basis with comprehensive safety controls.

### Key Features

#### Profile Selection
- Dropdown of active execution profiles
- Shows environment, GPI config, owner, and last run status
- Warning if no active profiles exist

#### Execution Type
- **Execute Now**: Run immediately
- **Schedule**: Set up recurring execution

#### Schedule Options (when Schedule selected)
| Option | Description |
|--------|-------------|
| Frequency | Daily, Weekly, Monthly, Quarterly |
| Day of Week | For weekly schedules |
| Day of Month | For monthly schedules |
| Time | Execution time (timezone-aware) |

#### Safety Mode
Toggle between:
- **Report Only**: Generate reports without making changes
- **Auto-Apply**: Automatically apply approved changes

#### Safety Settings
Checkboxes for:
- Require Manager Approval for Production
- Enable Rollback Points
- Notify Stakeholders on Completion
- Pause on Critical Errors

#### Compliance Settings
Checkboxes for:
- Generate Audit Trail
- SOX Compliance Logging
- HIPAA Data Handling
- Retain Processing Logs (90 days)

#### Pre-Execution Checklist
System validates before execution:
- GPI hierarchy configuration completed
- Client/carrier filters applied
- Conditional logic rules validated
- Impact analysis reviewed
- Rollback plan in place

#### Execution Controls
- **Start Execution / Schedule Job** button
- Cancel scheduled job option
- View execution history

### Business Value
Provides controlled, auditable execution with multiple safety nets and compliance features built-in.

---

## 11. Audit Logs

### Purpose
Complete audit trail of all system activities for compliance, troubleshooting, and historical reference.

### Key Features

#### Audit Log Table
| Column | Description |
|--------|-------------|
| Timestamp | Date/time of activity |
| User | User who performed action |
| Action | Type of action taken |
| Section | Application section |
| Details | Activity description |
| Status | Success/Failure |
| IP Address | User's IP address |

#### Action Types
- Login/Logout
- Profile Created/Modified/Deleted
- Execution Started/Completed/Failed
- Configuration Changed
- Override Created/Approved
- Report Generated
- File Uploaded/Processed

#### Filtering Options
- Date range filter
- User filter
- Action type filter
- Section filter
- Status filter
- Full-text search

#### Export & Reporting
- Export filtered results
- Compliance report generation
- User activity summary
- System access report

### Business Value
Meets regulatory compliance requirements and provides forensic capability for troubleshooting and security auditing.

---

## 12. MAC List Reconciliation

### Purpose
Specialized module for reconciling Maximum Allowable Cost (MAC) lists with GPI reclassifications.

### Key Features

#### MAC List Selection
- Select MAC list to reconcile
- View list metadata
- Last reconciliation date

#### Reconciliation Status
- Items matched
- Items unmatched
- Items requiring review
- New items found

#### Reconciliation Grid
| Column | Description |
|--------|-------------|
| MAC List Name | List identifier |
| Existing GPI | Current GPI assignment |
| GPI Name | Drug name |
| Price Source | Pricing source indicator |
| Effective Date | When pricing takes effect |
| Termed Date | Termination date if applicable |
| Status | Match status |
| New GPI | Proposed new GPI |
| New GPI Name | New drug name |

#### Actions
- Auto-reconcile matched items
- Manual review queue
- Approve/Reject changes
- Export discrepancies

### Business Value
Ensures MAC pricing lists stay synchronized with GPI changes, preventing pricing errors and revenue leakage.

---

## 13. CDUR Override Manager

### Purpose
Manages Clinical Drug Utilization Review (CDUR) overrides in conjunction with GPI reclassifications.

### Key Features

#### Override Categories
- GPI Contraindications Override
- DUPRx GPI Override
- DDI-DTMS GPI Override
- Interacting DDI-DTMS GPI Override
- THERDOSE GPI Override
- Overlap Subgroup
- CDSAFETY Override
- DIAGCAUT GPI Override
- DOSECHEK GPI Override
- DRUG_AGE GPI Override
- DUPTHER GPI Override

#### Override Management
- View existing overrides
- Create new overrides
- Modify existing overrides
- Expire/deactivate overrides

#### Impact Preview
- See how GPI changes affect CDUR rules
- Identify potential safety gaps
- Review override coverage

#### Compliance Features
- Clinical justification documentation
- Approval workflow
- Audit trail
- Periodic review reminders

### Business Value
Ensures clinical safety overrides remain effective during GPI reclassifications, maintaining patient safety while enabling efficient drug database management.

---

## Appendix A: User Roles & Permissions

| Role | Dashboard | Config | Execution | Admin |
|------|-----------|--------|-----------|-------|
| Viewer | View Only | View Only | View Only | No Access |
| Analyst | Full | View Only | View Only | View Only |
| Configurator | Full | Full | View Only | View Only |
| Executor | Full | Full | Full | View Only |
| Administrator | Full | Full | Full | Full |

---

## Appendix B: Glossary

| Term | Definition |
|------|------------|
| GPI | Generic Product Identifier - 14-digit hierarchical drug classification system |
| NDC | National Drug Code - 11-digit unique identifier for drug products |
| MAC | Maximum Allowable Cost - pricing benchmark for generic drugs |
| CDUR | Clinical Drug Utilization Review - safety screening programs |
| DDI | Drug-Drug Interaction |
| DUR | Drug Utilization Review |
| PA | Prior Authorization |
| Wildcarding | Using X characters to match multiple GPIs at a hierarchy level |

---

## Appendix C: Contact Information

For technical support or questions about this system, contact:
- **System Administrator**: [Contact Info]
- **Business Owner**: [Contact Info]
- **Help Desk**: [Contact Info]

---

*This document is confidential and intended for authorized users only.*
