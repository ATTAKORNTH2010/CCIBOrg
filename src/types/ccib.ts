export type PoliceRankCode =
  | "ผบช."
  | "รอง ผบช."
  | "ผบก."
  | "รอง ผบก."
  | "ผกก."
  | "รอง ผกก."
  | "สว."
  | "รอง สว."
  | "ผบ.หมู่";

export interface RankMetadata {
  code: PoliceRankCode;
  level: number; // 1 = highest (ผบช.), 9 = lowest (ผบ.หมู่)
  fullNameThai: string;
  englishTitle: string;
  typicalPrefix: string;
  badgeColor: string;
}

export type UnitLevel = "bureau" | "division" | "subdivision" | "group";

export interface UnitNode {
  id: string;
  parentId: string | null;
  divisionId: string;
  code: string;
  shortName: string;
  fullName: string;
  level: UnitLevel;
  location: string;
  jurisdiction?: string;
  jurisdictionRegions?: string[];
  mission: string;
  accentColor?: string;
}

export type PositionStatus = "filled" | "vacant" | "detached";

export interface Position {
  id: string;
  code: string; // e.g., CCIB-101-001
  unitId: string;
  title: string;
  requiredRank: PoliceRankCode;
  assignedOfficerId: string | null;
  /** If the assigned officer is detached (ช่วยราชการ) to another unit */
  detachedToUnitId?: string | null;
  /** Optional acting officer covering while vacant/detached */
  isActingRole?: boolean;
  notes?: string;
}

export type OfficerDutyStatus = "active" | "detached" | "unassigned";

export type SkillTag =
  | "Digital Forensics"
  | "Crypto Tracing"
  | "OSINT"
  | "Malware Analysis"
  | "Financial Crime"
  | "Network Security"
  | "ICAC / Child Protection"
  | "Cyber Law";

export interface Officer {
  id: string;
  badgeNumber: string;
  policeRankPrefix: string; // e.g., พ.ต.อ., พ.ต.ท., ร.ต.อ.
  rank: PoliceRankCode;
  firstName: string;
  lastName: string;
  /** Decoupled pointer to primary Position slot; null means unassigned transfer pool */
  primaryPositionId: string | null;
  dutyStatus: OfficerDutyStatus;
  /** When dutyStatus === 'detached', points to the host unit where officer temporarily serves */
  detachedToUnitId: string | null;
  skills: SkillTag[];
  activeCaseLoad: number;
  yearsOfService: number;
  clearanceLevel: "SECRET" | "TOP SECRET" | "CONFIDENTIAL";
}

export interface TaskForce {
  id: string;
  code: string;
  name: string;
  mission: string;
  priority: "critical" | "high" | "standard";
  status: "active" | "standby" | "completed";
  leadOfficerId: string | null;
  requiredSkills: SkillTag[];
  memberOfficerIds: string[];
  createdAt: string;
  targetCases: number;
}

export interface OrgSnapshot {
  units: UnitNode[];
  positions: Position[];
  officers: Officer[];
}

export interface SandboxDraft {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  baseSnapshot: OrgSnapshot;
  workingSnapshot: OrgSnapshot;
  mutationCount: number;
}

export type UserRole = "bureau_admin" | "division_admin" | "viewer";

export interface UserPersona {
  role: UserRole;
  displayName: string;
  titleThai: string;
  badgeNumber: string;
  scopedDivisionId: string | null; // null = entire Bureau (บช.สอท.)
  permissionsSummary: string;
}

export type AuditActionType =
  | "ASSIGN_OFFICER"
  | "UNASSIGN_OFFICER"
  | "REASSIGN_UNIT"
  | "TOGGLE_DETACHED"
  | "TASKFORCE_CREATE"
  | "TASKFORCE_UPDATE_MEMBERS"
  | "SANDBOX_CREATE"
  | "SANDBOX_COMMIT"
  | "SANDBOX_DISCARD";

export type ValidationSeverity = "valid" | "warning" | "error";

export interface RankValidationResult {
  severity: ValidationSeverity;
  officerRank: PoliceRankCode;
  requiredRank: PoliceRankCode;
  rankDiff: number; // positive = officer is lower rank than required; negative = officer is higher rank
  titleThai: string;
  detailThai: string;
  requiresOverrideReason: boolean;
  blockedForDivisionAdmin: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  scope: "PRODUCTION" | "SANDBOX";
  draftName?: string;
  actionType: AuditActionType;
  targetLabel: string;
  divisionId: string;
  beforeSummary: string;
  afterSummary: string;
  validationSeverity: ValidationSeverity;
  overrideReason?: string;
  hash: string;
}

export interface DivisionWorkload {
  divisionId: string;
  jurisdictionCode: string;
  jurisdictionName: string;
  provincesCount: number;
  monthlyCyberCases: number;
  pendingCases: number;
  clearanceRate: number; // %
  categories: {
    onlineShoppingFraud: number;
    callCenterMule: number;
    cryptoInvestmentScam: number;
    gamblingMalware: number;
    otherCyber: number;
  };
}

export type ActiveTab =
  | "org-chart"
  | "dashboard"
  | "task-force"
  | "sandbox"
  | "audit-log";
