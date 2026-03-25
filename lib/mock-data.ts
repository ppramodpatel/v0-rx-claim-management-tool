// Mock data for GPI Reclassification Management Tool

export const ndcImpactData = [
  { id: '1', ndc: '00071-0155-23', drugName: 'Lisinopril 10mg Tablets', manufacturer: 'Pfizer', oldGPI: '36200010100310', newGPI: '36200010200310', therapeuticClass: 'Cardiovascular', changeType: ['GPI Class Change'] as string[], riskLevel: 'High' as const, memberCount: 15200, estimatedClaimsImpact: 8500, financialImpact: -125000, status: 'Pending Review' as const, effectiveDate: '2026-04-01' },
  { id: '2', ndc: '00378-1805-01', drugName: 'Metformin HCl 500mg', manufacturer: 'Mylan', oldGPI: '27200020100110', newGPI: '27200020200110', therapeuticClass: 'Diabetes', changeType: ['Formulary Status Change'] as string[], riskLevel: 'Medium' as const, memberCount: 22400, estimatedClaimsImpact: 12000, financialImpact: -89000, status: 'Pending Review' as const, effectiveDate: '2026-04-01' },
  { id: '3', ndc: '00591-0365-01', drugName: 'Amlodipine Besylate 5mg', manufacturer: 'Watson', oldGPI: '34000040100210', newGPI: '34000040200210', therapeuticClass: 'Cardiovascular', changeType: ['GPI Class Change', 'MAC Price Change'] as string[], riskLevel: 'High' as const, memberCount: 18900, estimatedClaimsImpact: 9800, financialImpact: -156000, status: 'Flagged' as const, effectiveDate: '2026-04-01' },
  { id: '4', ndc: '00093-7146-01', drugName: 'Omeprazole 20mg DR Cap', manufacturer: 'Teva', oldGPI: '49270020100310', newGPI: '49270020300310', therapeuticClass: 'Gastrointestinal', changeType: ['New CDUR Rule'] as string[], riskLevel: 'Low' as const, memberCount: 8700, estimatedClaimsImpact: 4200, financialImpact: -23000, status: 'Approved' as const, effectiveDate: '2026-03-15' },
  { id: '5', ndc: '00228-2775-11', drugName: 'Sertraline HCl 50mg', manufacturer: 'Actavis', oldGPI: '58160034100110', newGPI: '58160034200110', therapeuticClass: 'Mental Health', changeType: ['PA Requirement Added'] as string[], riskLevel: 'High' as const, memberCount: 31200, estimatedClaimsImpact: 16500, financialImpact: -210000, status: 'Pending Review' as const, effectiveDate: '2026-04-01' },
  { id: '6', ndc: '00781-1506-01', drugName: 'Atorvastatin 20mg', manufacturer: 'Sandoz', oldGPI: '39400010200210', newGPI: '39400010300210', therapeuticClass: 'Cardiovascular', changeType: ['GPI Class Change'] as string[], riskLevel: 'Low' as const, memberCount: 42000, estimatedClaimsImpact: 21000, financialImpact: -45000, status: 'Approved' as const, effectiveDate: '2026-03-15' },
  { id: '7', ndc: '00555-0767-02', drugName: 'Levothyroxine 50mcg', manufacturer: 'Barr', oldGPI: '30100010100210', newGPI: '30100010200210', therapeuticClass: 'Endocrine', changeType: ['Quantity Limit Change'] as string[], riskLevel: 'Medium' as const, memberCount: 9800, estimatedClaimsImpact: 5100, financialImpact: -34000, status: 'Pending Review' as const, effectiveDate: '2026-04-01' },
  { id: '8', ndc: '00185-0241-01', drugName: 'Gabapentin 300mg Cap', manufacturer: 'Endo', oldGPI: '72200030300310', newGPI: '72200030400310', therapeuticClass: 'Pain Management', changeType: ['GPI Class Change', 'New CDUR Rule'] as string[], riskLevel: 'High' as const, memberCount: 25600, estimatedClaimsImpact: 14200, financialImpact: -178000, status: 'Flagged' as const, effectiveDate: '2026-04-01' },
  { id: '9', ndc: '65862-0198-01', drugName: 'Montelukast 10mg', manufacturer: 'Aurobindo', oldGPI: '44200010100110', newGPI: '44200010200110', therapeuticClass: 'Respiratory', changeType: ['Formulary Status Change'] as string[], riskLevel: 'Low' as const, memberCount: 14300, estimatedClaimsImpact: 7600, financialImpact: -19000, status: 'Approved' as const, effectiveDate: '2026-03-15' },
  { id: '10', ndc: '00093-3147-01', drugName: 'Clopidogrel 75mg', manufacturer: 'Teva', oldGPI: '85150020100310', newGPI: '85150020200310', therapeuticClass: 'Cardiovascular', changeType: ['MAC Price Change'] as string[], riskLevel: 'Medium' as const, memberCount: 11700, estimatedClaimsImpact: 6200, financialImpact: -67000, status: 'Pending Review' as const, effectiveDate: '2026-04-01' },
  { id: '11', ndc: '00591-0772-01', drugName: 'Losartan Potassium 50mg', manufacturer: 'Watson', oldGPI: '36400020100210', newGPI: '36400020200210', therapeuticClass: 'Cardiovascular', changeType: ['GPI Class Change'] as string[], riskLevel: 'Low' as const, memberCount: 19800, estimatedClaimsImpact: 10400, financialImpact: -28000, status: 'Approved' as const, effectiveDate: '2026-03-15' },
  { id: '12', ndc: '00378-0223-01', drugName: 'Escitalopram 10mg', manufacturer: 'Mylan', oldGPI: '58160016100110', newGPI: '58160016200110', therapeuticClass: 'Mental Health', changeType: ['Step Therapy Change'] as string[], riskLevel: 'Medium' as const, memberCount: 16500, estimatedClaimsImpact: 8800, financialImpact: -52000, status: 'Pending Review' as const, effectiveDate: '2026-04-01' },
];

export const executionProfiles = [
  { id: '1', name: 'Q1 2026 Commercial Reclassification', description: 'Quarterly reclassification for major commercial clients', owner: 'Sarah Johnson', environments: ['Test', 'Production'] as string[], gpiLevel: 'Level 8 - Formulary Standard', lastRun: '2026-03-01T03:00:00Z', lastRunStatus: 'Success' as const, isActive: true, visibility: 'Organization' as const },
  { id: '2', name: 'Medicare Part D Monthly Update', description: 'Monthly Medicare formulary alignment', owner: 'Michael Chen', environments: ['Production'] as string[], gpiLevel: 'Level 10 - Analyst Default', lastRun: '2026-02-28T06:00:00Z', lastRunStatus: 'Success' as const, isActive: true, visibility: 'Team' as const },
  { id: '3', name: 'CDUR Clinical Review Batch', description: 'Batch processing for CDUR clinical edits', owner: 'Dr. Emily Davis', environments: ['Test'] as string[], gpiLevel: 'Level 6 - CDUR Standard', lastRun: '2026-03-02T14:00:00Z', lastRunStatus: 'Failed' as const, isActive: true, visibility: 'Team' as const },
  { id: '4', name: 'PAS Strength Level Processing', description: 'Prior Auth system strength-level updates', owner: 'Robert Martinez', environments: ['Development', 'Test'] as string[], gpiLevel: 'Level 12 - PAS Specific', lastRun: '2026-02-25T09:00:00Z', lastRunStatus: 'Success' as const, isActive: false, visibility: 'Private' as const },
  { id: '5', name: 'High-Risk Change Isolation', description: 'Isolated processing for high-risk GPI changes', owner: 'Sarah Johnson', environments: ['Staging', 'Production'] as string[], gpiLevel: 'Level 8 - Custom', lastRun: '2026-03-03T22:00:00Z', lastRunStatus: 'Success' as const, isActive: true, visibility: 'Organization' as const },
];

export const auditLogEntries = [
  { id: '1', timestamp: '2026-03-04T14:23:15Z', userName: 'john.doe', action: 'Execute Profile', component: 'Profiles' as const, status: 'Success' as const, environment: 'Production', profile: 'Aetna Q1 2026 Standard', gpis: 1247, excluded: 23, duration: '4m 32s', details: 'Successfully processed 1,247 GPIs with 23 exclusions (international: 15, opt-outs: 8)',
    gpiBreakdown: { replicated: 1089, modified: 135, excluded: 23, splits: 45, merges: 28, moves: 62 },
    excludedReasons: [{ reason: 'International Classification', count: 15 }, { reason: 'Client Opt-outs', count: 8 }],
    sampleGpis: { replicated: ['36200010200310', '27200020200110', '34000040200210'], excluded: ['58160034200110', '72200030400310'], modified: ['39400010300210', '30100010200210'] }
  },
  { id: '2', timestamp: '2026-03-04T14:20:08Z', userName: 'jane.smith', action: 'Execute Profile', component: 'Execution' as const, status: 'Success' as const, environment: 'Production', profile: 'UnitedHealth Medicare Annual', gpis: 3521, excluded: 45, duration: '12m 18s', details: 'Successfully processed 3,521 GPIs with 45 exclusions (international: 28, opt-outs: 17)',
    gpiBreakdown: { replicated: 3102, modified: 374, excluded: 45, splits: 156, merges: 89, moves: 129 },
    excludedReasons: [{ reason: 'International Classification', count: 28 }, { reason: 'Client Opt-outs', count: 17 }],
    sampleGpis: { replicated: ['44200010200110', '85150020200310', '36400020200210'], excluded: ['58160016200110', '49270020300310'], modified: ['27200020200110', '34000040200210'] }
  },
  { id: '3', timestamp: '2026-03-03T23:30:45Z', userName: 'system', action: 'Scheduled Execution', component: 'Execution' as const, status: 'Warning' as const, environment: 'Staging', profile: 'BCBS Regional Update', gpis: 892, excluded: 12, duration: '3m 05s', details: 'Processed 892 GPIs with 12 exclusions. 3 GPI codes flagged for manual review due to ambiguous reclassification paths.',
    gpiBreakdown: { replicated: 756, modified: 121, excluded: 12, flagged: 3, splits: 34, merges: 22, moves: 65 },
    excludedReasons: [{ reason: 'Ambiguous Path', count: 3 }, { reason: 'International', count: 6 }, { reason: 'Discontinued', count: 3 }],
    sampleGpis: { replicated: ['36200010200310', '27200020200110'], excluded: ['72200030400310'], modified: ['39400010300210'], flagged: ['58160034200110', '85150020200310', '44200010200110'] }
  },
  { id: '4', timestamp: '2026-03-03T09:20:15Z', userName: 'john.doe', action: 'Execute Profile', component: 'Execution' as const, status: 'Failed' as const, environment: 'Production', profile: 'Cigna MAC List Sync', gpis: 0, excluded: 0, duration: '0m 12s', details: 'Error: GPI reference table version mismatch. Expected v2026.03, found v2026.02. Execution aborted.',
    gpiBreakdown: { replicated: 0, modified: 0, excluded: 0, splits: 0, merges: 0, moves: 0 },
    excludedReasons: [],
    sampleGpis: { replicated: [], excluded: [], modified: [] }
  },
  { id: '5', timestamp: '2026-03-03T07:00:22Z', userName: 'system', action: 'Scheduled Execution', component: 'Execution' as const, status: 'Success' as const, environment: 'Production', profile: 'Humana Wildcard Level 8', gpis: 2134, excluded: 31, duration: '7m 44s', details: 'Successfully processed 2,134 GPIs with 31 exclusions (international: 22, discontinued: 9)',
    gpiBreakdown: { replicated: 1876, modified: 227, excluded: 31, splits: 89, merges: 56, moves: 82 },
    excludedReasons: [{ reason: 'International Classification', count: 22 }, { reason: 'Discontinued Products', count: 9 }],
    sampleGpis: { replicated: ['36200010200310', '27200020200110', '34000040200210', '39400010300210'], excluded: ['58160034200110', '72200030400310'], modified: ['30100010200210', '44200010200110'] }
  },
  { id: '6', timestamp: '2026-03-02T15:15:08Z', userName: 'mike.johnson', action: 'Update Profile', component: 'Profiles' as const, status: 'Success' as const, environment: 'Staging', profile: 'Multi-Carrier Regional Update', gpis: 0, excluded: 0, duration: '-', details: 'Updated client filter set and conditional logic rules for multi-carrier regional profile.',
    gpiBreakdown: { replicated: 0, modified: 0, excluded: 0, splits: 0, merges: 0, moves: 0 },
    excludedReasons: [],
    sampleGpis: { replicated: [], excluded: [], modified: [] }
  },
  { id: '7', timestamp: '2026-03-02T13:45:33Z', userName: 'jane.smith', action: 'Create Profile', component: 'Profiles' as const, status: 'Success' as const, environment: 'Test', profile: 'Anthem Q1 2026 Baseline', gpis: 0, excluded: 0, duration: '-', details: 'Created new execution profile with Level 6 GPI configuration and Medicare client filters.',
    gpiBreakdown: { replicated: 0, modified: 0, excluded: 0, splits: 0, merges: 0, moves: 0 },
    excludedReasons: [],
    sampleGpis: { replicated: [], excluded: [], modified: [] }
  },
  { id: '8', timestamp: '2026-03-01T10:20:55Z', userName: 'system', action: 'Scheduled Execution', component: 'Execution' as const, status: 'Success' as const, environment: 'Production', profile: 'Aetna Q1 2026 Standard', gpis: 1245, excluded: 21, duration: '4m 28s', details: 'Successfully processed 1,245 GPIs with 21 exclusions (international: 14, opt-outs: 7)',
    gpiBreakdown: { replicated: 1098, modified: 126, excluded: 21, splits: 42, merges: 31, moves: 53 },
    excludedReasons: [{ reason: 'International Classification', count: 14 }, { reason: 'Client Opt-outs', count: 7 }],
    sampleGpis: { replicated: ['36200010200310', '27200020200110', '34000040200210'], excluded: ['58160034200110', '72200030400310'], modified: ['39400010300210', '30100010200210'] }
  },
];

export const overrideRequests = [
  { id: 'OVR-2026-00089', ndc: '00071-0155-23', drugName: 'Lisinopril 10mg Tablets', overrideType: 'Skip Reclassification', severity: 'High' as const, requestor: 'Sarah Johnson', dateRequested: '2026-03-01', status: 'Approved' as const, approver: 'Dr. Emily Davis', priority: 'High' as const, effectiveDates: '03/01/2026 - 06/01/2026' },
  { id: 'OVR-2026-00090', ndc: '00185-0241-01', drugName: 'Gabapentin 300mg Cap', overrideType: 'Custom CDUR Rule', severity: 'Medium' as const, requestor: 'John Doe', dateRequested: '2026-03-02', status: 'Pending Approval' as const, approver: 'Dr. Emily Davis', priority: 'Normal' as const, effectiveDates: '03/15/2026 - 09/15/2026' },
  { id: 'OVR-2026-00091', ndc: '00228-2775-11', drugName: 'Sertraline HCl 50mg', overrideType: 'Formulary Override', severity: 'High' as const, requestor: 'Michael Chen', dateRequested: '2026-03-03', status: 'Pending Approval' as const, approver: 'Sarah Johnson', priority: 'High' as const, effectiveDates: '04/01/2026 - 10/01/2026' },
  { id: 'OVR-2026-00092', ndc: '00093-3147-01', drugName: 'Clopidogrel 75mg', overrideType: 'MAC Price Exception', severity: 'Low' as const, requestor: 'Robert Martinez', dateRequested: '2026-03-03', status: 'Info Requested' as const, approver: 'Dr. Emily Davis', priority: 'Normal' as const, effectiveDates: '04/01/2026 - 07/01/2026' },
  { id: 'OVR-2026-00093', ndc: '00378-1805-01', drugName: 'Metformin HCl 500mg', overrideType: 'Force Specific GPI', severity: 'Medium' as const, requestor: 'Jane Smith', dateRequested: '2026-03-04', status: 'Draft' as const, approver: 'Unassigned', priority: 'Low' as const, effectiveDates: '04/01/2026 - 04/30/2026' },
];

export const changeFiles = [
  { id: '1', filename: 'medispan_march_2026.csv', uploadDate: '2026-03-04T14:20:08Z', uploadedBy: 'Jane Smith', fileSize: '2.4 MB', records: 15678, status: 'Processed' as const },
  { id: '2', filename: 'medispan_feb_2026.csv', uploadDate: '2026-02-03T09:15:00Z', uploadedBy: 'Jane Smith', fileSize: '2.1 MB', records: 14230, status: 'Processed' as const },
  { id: '3', filename: 'medispan_jan_2026.csv', uploadDate: '2026-01-06T11:30:00Z', uploadedBy: 'Michael Chen', fileSize: '1.9 MB', records: 13456, status: 'Processed' as const },
  { id: '4', filename: 'medispan_hotfix_feb.csv', uploadDate: '2026-02-15T16:45:00Z', uploadedBy: 'Sarah Johnson', fileSize: '0.3 MB', records: 456, status: 'Processed' as const },
  { id: '5', filename: 'medispan_q1_supplement.csv', uploadDate: '2026-03-04T10:00:00Z', uploadedBy: 'John Doe', fileSize: '0.8 MB', records: 2340, status: 'Processing' as const },
];

export const macConflicts = [
  { id: '1', ndc: '00071-0155-23', drugName: 'Lisinopril 10mg', oldGPI: '36200010100310', newGPI: '36200010200310', currentMAC: 15.50, suggestedMAC: 24.75, variance: 9.25, variancePct: 59.7, financialImpact: 12450, riskLevel: 'High' as const, status: 'Pending' as const },
  { id: '2', ndc: '00378-1805-01', drugName: 'Metformin HCl 500mg', oldGPI: '27200020100110', newGPI: '27200020200110', currentMAC: 8.25, suggestedMAC: 9.10, variance: 0.85, variancePct: 10.3, financialImpact: 3200, riskLevel: 'Medium' as const, status: 'Pending' as const },
  { id: '3', ndc: '00591-0365-01', drugName: 'Amlodipine 5mg', oldGPI: '34000040100210', newGPI: '34000040200210', currentMAC: 12.30, suggestedMAC: 11.80, variance: -0.50, variancePct: -4.1, financialImpact: -2100, riskLevel: 'Low' as const, status: 'Resolved' as const },
  { id: '4', ndc: '00781-1506-01', drugName: 'Atorvastatin 20mg', oldGPI: '39400010200210', newGPI: '39400010300210', currentMAC: 22.40, suggestedMAC: 28.60, variance: 6.20, variancePct: 27.7, financialImpact: 8900, riskLevel: 'High' as const, status: 'Pending' as const },
  { id: '5', ndc: '00093-7146-01', drugName: 'Omeprazole 20mg', oldGPI: '49270020100310', newGPI: '49270020300310', currentMAC: 18.90, suggestedMAC: 19.50, variance: 0.60, variancePct: 3.2, financialImpact: 1800, riskLevel: 'Low' as const, status: 'Resolved' as const },
];

export const cdurOverrides = [
  { id: 'CDR-001', ndc: '00071-0155-23', drugName: 'Lisinopril 10mg', overrideType: 'Drug-Drug Interaction', severity: 'High' as const, requestor: 'Dr. Emily Davis', dateRequested: '2026-02-15', status: 'Approved' as const, effectiveDates: '02/15/2026 - 08/15/2026', approver: 'Medical Director', expiresIn: 163 },
  { id: 'CDR-002', ndc: '00185-0241-01', drugName: 'Gabapentin 300mg', overrideType: 'Duplicate Therapy', severity: 'Medium' as const, requestor: 'John Doe', dateRequested: '2026-03-01', status: 'Pending' as const, effectiveDates: '03/15/2026 - 09/15/2026', approver: 'Dr. Emily Davis', expiresIn: 0 },
  { id: 'CDR-003', ndc: '00228-2775-11', drugName: 'Sertraline HCl 50mg', overrideType: 'Geriatric Warning', severity: 'Low' as const, requestor: 'Michael Chen', dateRequested: '2026-02-20', status: 'Approved' as const, effectiveDates: '02/20/2026 - 02/20/2027', approver: 'Medical Director', expiresIn: 352 },
  { id: 'CDR-004', ndc: '00093-3147-01', drugName: 'Clopidogrel 75mg', overrideType: 'Age/Gender Restriction', severity: 'Medium' as const, requestor: 'Sarah Johnson', dateRequested: '2026-03-03', status: 'Under Review' as const, effectiveDates: '04/01/2026 - 10/01/2026', approver: 'Dr. Emily Davis', expiresIn: 0 },
];

export const scheduledExecutions = [
  { id: '1', profileName: 'Q1 2026 Commercial Reclassification', scheduleType: 'Monthly' as const, nextRun: '2026-04-01T03:00:00Z', frequency: 'Every 1st of month at 3:00 AM ET', environments: ['Production'] as string[], status: 'Active' as const },
  { id: '2', profileName: 'Medicare Part D Monthly Update', scheduleType: 'Monthly' as const, nextRun: '2026-03-28T06:00:00Z', frequency: 'Last Friday of month at 6:00 AM ET', environments: ['Production'] as string[], status: 'Active' as const },
  { id: '3', profileName: 'CDUR Clinical Review Batch', scheduleType: 'Weekly' as const, nextRun: '2026-03-10T14:00:00Z', frequency: 'Every Monday at 2:00 PM ET', environments: ['Test'] as string[], status: 'Active' as const },
  { id: '4', profileName: 'High-Risk Change Isolation', scheduleType: 'Daily' as const, nextRun: '2026-03-05T22:00:00Z', frequency: 'Daily at 10:00 PM ET', environments: ['Staging'] as string[], status: 'Paused' as const },
];

export const recentActivity = [
  { id: '1', user: 'Sarah Johnson', action: 'Approved 45 low-risk NDC reclassifications', time: '25 minutes ago', affected: '45 NDCs', group: 'Today' },
  { id: '2', user: 'System', action: 'Completed scheduled execution "Medicare Monthly"', time: '2 hours ago', affected: '2,100 NDCs processed', group: 'Today' },
  { id: '3', user: 'John Doe', action: 'Created override request for Gabapentin 300mg', time: '3 hours ago', affected: '1 NDC', group: 'Today' },
  { id: '4', user: 'Jane Smith', action: 'Uploaded change file medispan_march_2026.csv', time: '4 hours ago', affected: '15,678 records', group: 'Today' },
  { id: '5', user: 'Dr. Emily Davis', action: 'Approved CDUR override for Sertraline', time: 'Yesterday', affected: '1 NDC, 16,500 members', group: 'Yesterday' },
  { id: '6', user: 'Michael Chen', action: 'Generated MAC Reconciliation Report', time: 'Yesterday', affected: '87 price variances', group: 'Yesterday' },
  { id: '7', user: 'Robert Martinez', action: 'Updated PAS execution profile settings', time: '2 days ago', affected: '1 profile', group: 'This Week' },
];

export const heatmapData = [
  { therapeuticClass: 'Cardiovascular', gpiChange: 45, newCDUR: 12, macVariance: 23, formularyImpact: 8, paChanges: 5, quantityLimits: 3 },
  { therapeuticClass: 'Diabetes', gpiChange: 28, newCDUR: 8, macVariance: 15, formularyImpact: 12, paChanges: 7, quantityLimits: 4 },
  { therapeuticClass: 'Pain Management', gpiChange: 35, newCDUR: 22, macVariance: 18, formularyImpact: 6, paChanges: 15, quantityLimits: 8 },
  { therapeuticClass: 'Mental Health', gpiChange: 22, newCDUR: 15, macVariance: 10, formularyImpact: 9, paChanges: 11, quantityLimits: 5 },
  { therapeuticClass: 'Antibiotics', gpiChange: 18, newCDUR: 5, macVariance: 8, formularyImpact: 3, paChanges: 2, quantityLimits: 1 },
  { therapeuticClass: 'Oncology', gpiChange: 12, newCDUR: 18, macVariance: 25, formularyImpact: 15, paChanges: 20, quantityLimits: 10 },
  { therapeuticClass: 'Respiratory', gpiChange: 15, newCDUR: 7, macVariance: 9, formularyImpact: 4, paChanges: 3, quantityLimits: 2 },
  { therapeuticClass: 'Gastrointestinal', gpiChange: 10, newCDUR: 4, macVariance: 6, formularyImpact: 2, paChanges: 1, quantityLimits: 1 },
  { therapeuticClass: 'Endocrine', gpiChange: 8, newCDUR: 6, macVariance: 7, formularyImpact: 5, paChanges: 4, quantityLimits: 3 },
  { therapeuticClass: 'Dermatology', gpiChange: 5, newCDUR: 3, macVariance: 4, formularyImpact: 2, paChanges: 1, quantityLimits: 0 },
];
