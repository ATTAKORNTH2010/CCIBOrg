"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type {
  ActiveTab,
  AuditActionType,
  AuditLogEntry,
  OrgSnapshot,
  RankValidationResult,
  SandboxDraft,
  SkillTag,
  TaskForce,
  UserPersona,
  UserRole,
  ValidationSeverity,
} from "@/types/ccib";
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_PRODUCTION_SNAPSHOT,
  INITIAL_SANDBOX_DRAFTS,
  INITIAL_TASK_FORCES,
} from "@/data/seedData";
import {
  canUserMutateDivision,
  USER_PERSONAS,
  validateRankAssignment,
} from "@/lib/rankValidation";
import { computeAuditHash } from "@/lib/utils";

export interface PendingAssignmentRequest {
  officerId: string;
  targetPositionId: string;
  validation: RankValidationResult;
  mode: "assign" | "swap";
}

export interface ToastNotice {
  id: string;
  type: "success" | "warning" | "error" | "info";
  title: string;
  message: string;
}

interface CCIBContextValue {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  currentPersona: UserPersona;

  productionSnapshot: OrgSnapshot;
  sandboxDrafts: SandboxDraft[];
  activeSandboxId: string | null;
  activeDraft: SandboxDraft | null;
  activeSnapshot: OrgSnapshot;
  isSandboxMode: boolean;
  setActiveSandboxId: (draftId: string | null) => void;

  selectedUnitId: string;
  setSelectedUnitId: (unitId: string) => void;

  taskForces: TaskForce[];
  auditLogs: AuditLogEntry[];

  pendingAssignment: PendingAssignmentRequest | null;
  clearPendingAssignment: () => void;
  confirmPendingAssignment: (overrideReason: string) => void;

  toast: ToastNotice | null;
  dismissToast: () => void;
  showToast: (
    type: ToastNotice["type"],
    title: string,
    message: string
  ) => void;

  requestAssignOfficer: (officerId: string, targetPositionId: string) => void;
  unassignOfficer: (positionId: string) => void;
  reassignSubUnit: (unitId: string, targetDivisionId: string) => void;
  toggleDetachedDuty: (
    positionId: string,
    detachedToUnitId: string | null
  ) => void;

  createTaskForce: (input: {
    name: string;
    mission: string;
    priority: TaskForce["priority"];
    requiredSkills: SkillTag[];
    memberOfficerIds: string[];
    targetCases: number;
  }) => void;
  toggleTaskForceMember: (taskForceId: string, officerId: string) => void;
  setTaskForceLead: (taskForceId: string, officerId: string) => void;

  createSandboxDraft: (name: string, description: string) => void;
  commitSandboxDraft: (draftId: string) => void;
  discardSandboxDraft: (draftId: string) => void;
  resetDemoState: () => void;
}

const CCIBContext = createContext<CCIBContextValue | null>(null);

export function CCIBProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("org-chart");
  const [currentRole, setCurrentRole] = useState<UserRole>("bureau_admin");

  const [productionSnapshot, setProductionSnapshot] = useState<OrgSnapshot>(() =>
    structuredClone(INITIAL_PRODUCTION_SNAPSHOT)
  );
  const [sandboxDrafts, setSandboxDrafts] = useState<SandboxDraft[]>(() =>
    structuredClone(INITIAL_SANDBOX_DRAFTS)
  );
  const [activeSandboxId, setActiveSandboxId] = useState<string | null>(null);

  const [selectedUnitId, setSelectedUnitId] = useState<string>("div-ccib1");
  const [taskForces, setTaskForces] = useState<TaskForce[]>(() =>
    structuredClone(INITIAL_TASK_FORCES)
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    structuredClone(INITIAL_AUDIT_LOGS)
  );

  const [pendingAssignment, setPendingAssignment] =
    useState<PendingAssignmentRequest | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const currentPersona = USER_PERSONAS[currentRole];

  const activeDraft = useMemo(
    () => sandboxDrafts.find((d) => d.id === activeSandboxId) ?? null,
    [sandboxDrafts, activeSandboxId]
  );

  const isSandboxMode = activeDraft !== null;

  const activeSnapshot = useMemo(
    () => (activeDraft ? activeDraft.workingSnapshot : productionSnapshot),
    [activeDraft, productionSnapshot]
  );

  const showToast = useCallback(
    (type: ToastNotice["type"], title: string, message: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToast({ id, type, title, message });
      window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 4600);
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const appendAudit = useCallback(
    (params: {
      actionType: AuditActionType;
      targetLabel: string;
      divisionId: string;
      beforeSummary: string;
      afterSummary: string;
      validationSeverity?: ValidationSeverity;
      overrideReason?: string;
      forceScope?: "PRODUCTION" | "SANDBOX";
      forceDraftName?: string;
    }) => {
      const now = new Date().toISOString();
      const scope = params.forceScope ?? (activeDraft ? "SANDBOX" : "PRODUCTION");
      const draftName = params.forceDraftName ?? activeDraft?.name;
      const id = `aud-${Date.now().toString(36).toUpperCase()}`;
      const payload = `${id}|${now}|${currentPersona.displayName}|${scope}|${params.actionType}|${params.targetLabel}|${params.afterSummary}`;

      const entry: AuditLogEntry = {
        id,
        timestamp: now,
        actorName: currentPersona.displayName,
        actorRole: currentPersona.role,
        scope,
        draftName,
        actionType: params.actionType,
        targetLabel: params.targetLabel,
        divisionId: params.divisionId,
        beforeSummary: params.beforeSummary,
        afterSummary: params.afterSummary,
        validationSeverity: params.validationSeverity ?? "valid",
        overrideReason: params.overrideReason,
        hash: computeAuditHash(payload),
      };

      setAuditLogs((prev) => [entry, ...prev]);
    },
    [activeDraft, currentPersona]
  );

  const mutateActiveSnapshot = useCallback(
    (mutator: (draftSnap: OrgSnapshot) => OrgSnapshot) => {
      if (activeDraft) {
        setSandboxDrafts((prev) =>
          prev.map((d) =>
            d.id === activeDraft.id
              ? {
                  ...d,
                  workingSnapshot: mutator(structuredClone(d.workingSnapshot)),
                  updatedAt: new Date().toISOString(),
                  mutationCount: d.mutationCount + 1,
                }
              : d
          )
        );
      } else {
        setProductionSnapshot((prev) => mutator(structuredClone(prev)));
      }
    },
    [activeDraft]
  );

  const executeAssignment = useCallback(
    (
      officerId: string,
      targetPositionId: string,
      validation: RankValidationResult,
      overrideReason?: string
    ) => {
      const snap = activeSnapshot;
      const officer = snap.officers.find((o) => o.id === officerId);
      const targetPos = snap.positions.find((p) => p.id === targetPositionId);
      if (!officer || !targetPos) return;

      const targetUnit = snap.units.find((u) => u.id === targetPos.unitId);
      const oldPos = officer.primaryPositionId
        ? snap.positions.find((p) => p.id === officer.primaryPositionId)
        : null;
      const displacedOfficer = targetPos.assignedOfficerId
        ? snap.officers.find((o) => o.id === targetPos.assignedOfficerId)
        : null;

      if (displacedOfficer?.id === officer.id) {
        showToast("info", "ไม่มีการเปลี่ยนแปลง", "กำลังพลรายนี้อยู่ในตำแหน่งนี้อยู่แล้ว");
        return;
      }

      const isSwap = Boolean(oldPos && displacedOfficer);

      mutateActiveSnapshot((next) => {
        const nextOfficer = next.officers.find((o) => o.id === officerId);
        const nextTargetPos = next.positions.find((p) => p.id === targetPositionId);
        if (!nextOfficer || !nextTargetPos) return next;

        const nextOldPos = nextOfficer.primaryPositionId
          ? next.positions.find((p) => p.id === nextOfficer.primaryPositionId)
          : null;
        const nextDisplaced = nextTargetPos.assignedOfficerId
          ? next.officers.find((o) => o.id === nextTargetPos.assignedOfficerId)
          : null;

        if (isSwap && nextOldPos && nextDisplaced) {
          // Swap two officers cleanly
          nextOldPos.assignedOfficerId = nextDisplaced.id;
          nextOldPos.detachedToUnitId = null;
          nextDisplaced.primaryPositionId = nextOldPos.id;
          nextDisplaced.dutyStatus = "active";
          nextDisplaced.detachedToUnitId = null;
        } else {
          if (nextOldPos) {
            nextOldPos.assignedOfficerId = null;
            nextOldPos.detachedToUnitId = null;
          }
          if (nextDisplaced) {
            nextDisplaced.primaryPositionId = null;
            nextDisplaced.dutyStatus = "unassigned";
            nextDisplaced.detachedToUnitId = null;
          }
        }

        nextTargetPos.assignedOfficerId = nextOfficer.id;
        nextTargetPos.detachedToUnitId = null;
        nextTargetPos.isActingRole = validation.rankDiff > 0;

        nextOfficer.primaryPositionId = nextTargetPos.id;
        nextOfficer.dutyStatus = "active";
        nextOfficer.detachedToUnitId = null;

        return next;
      });

      const officerLabel = `${officer.policeRankPrefix} ${officer.firstName} ${officer.lastName} (${officer.rank})`;
      const beforeSummary = displacedOfficer
        ? `เดิม: ${displacedOfficer.policeRankPrefix} ${displacedOfficer.firstName} ${displacedOfficer.lastName}`
        : `เดิม: ตำแหน่งว่าง (${targetPos.requiredRank})`;
      const afterSummary = isSwap
        ? `สับเปลี่ยนตำแหน่ง: ${officerLabel} → ${targetPos.title}${
            validation.rankDiff > 0 ? " (รักษาราชการแทน)" : ""
          }`
        : `บรรจุใหม่: ${officerLabel} → ${targetPos.title}${
            validation.rankDiff > 0 ? " (รักษาราชการแทน)" : ""
          }`;

      appendAudit({
        actionType: "ASSIGN_OFFICER",
        targetLabel: `${targetPos.title} (${targetPos.code})`,
        divisionId: targetUnit?.divisionId ?? "ccib-hq",
        beforeSummary,
        afterSummary,
        validationSeverity: validation.severity,
        overrideReason,
      });

      showToast(
        validation.severity === "valid" ? "success" : "warning",
        isSandboxMode ? "อัปเดตในโหมดจำลอง (Sandbox) สำเร็จ" : "ปรับย้ายกำลังพลสำเร็จ",
        `${officer.policeRankPrefix} ${officer.firstName} → ${targetPos.title}`
      );
    },
    [activeSnapshot, appendAudit, isSandboxMode, mutateActiveSnapshot, showToast]
  );

  const requestAssignOfficer = useCallback(
    (officerId: string, targetPositionId: string) => {
      const snap = activeSnapshot;
      const officer = snap.officers.find((o) => o.id === officerId);
      const targetPos = snap.positions.find((p) => p.id === targetPositionId);
      if (!officer || !targetPos) return;

      const targetUnit = snap.units.find((u) => u.id === targetPos.unitId);
      const targetDivId = targetUnit?.divisionId ?? "ccib-hq";

      const scopeMode = isSandboxMode ? "SANDBOX" : "PRODUCTION";
      const targetCheck = canUserMutateDivision(currentPersona, targetDivId, scopeMode);
      if (!targetCheck.allowed) {
        showToast("error", "สิทธิ์ RBAC ไม่อนุญาต", targetCheck.reason ?? "ไม่มีสิทธิ์แก้ไขหน่วยนี้");
        return;
      }

      if (officer.primaryPositionId) {
        const srcPos = snap.positions.find((p) => p.id === officer.primaryPositionId);
        const srcUnit = srcPos ? snap.units.find((u) => u.id === srcPos.unitId) : null;
        if (srcUnit) {
          const srcCheck = canUserMutateDivision(
            currentPersona,
            srcUnit.divisionId,
            scopeMode
          );
          if (!srcCheck.allowed) {
            showToast(
              "error",
              "ไม่สามารถโยกย้ายข้ามกองบังคับการได้",
              srcCheck.reason ?? "Division Admin ย้ายได้เฉพาะภายในหน่วยตนเอง"
            );
            return;
          }
        }
      }

      const validation = validateRankAssignment(officer.rank, targetPos.requiredRank);
      if (validation.severity === "error" && currentPersona.role === "division_admin") {
        showToast(
          "error",
          "ระบบตรวจสอบชั้นยศระงับการดำเนินการ",
          `${validation.titleThai}: เฉพาะ Bureau Admin เท่านั้นที่สามารถ Override กรณีชั้นยศต่างเกิน 1 ระดับ`
        );
        return;
      }

      if (validation.requiresOverrideReason) {
        setPendingAssignment({
          officerId,
          targetPositionId,
          validation,
          mode: officer.primaryPositionId && targetPos.assignedOfficerId ? "swap" : "assign",
        });
        return;
      }

      executeAssignment(officerId, targetPositionId, validation);
    },
    [activeSnapshot, currentPersona, executeAssignment, isSandboxMode, showToast]
  );

  const clearPendingAssignment = useCallback(() => setPendingAssignment(null), []);

  const confirmPendingAssignment = useCallback(
    (overrideReason: string) => {
      if (!pendingAssignment) return;
      executeAssignment(
        pendingAssignment.officerId,
        pendingAssignment.targetPositionId,
        pendingAssignment.validation,
        overrideReason.trim() || "ดำเนินการตามดุลยพินิจผู้บังคับบัญชา"
      );
      setPendingAssignment(null);
    },
    [executeAssignment, pendingAssignment]
  );

  const unassignOfficer = useCallback(
    (positionId: string) => {
      const pos = activeSnapshot.positions.find((p) => p.id === positionId);
      if (!pos || !pos.assignedOfficerId) return;
      const unit = activeSnapshot.units.find((u) => u.id === pos.unitId);
      const check = canUserMutateDivision(
        currentPersona,
        unit?.divisionId ?? "ccib-hq",
        isSandboxMode ? "SANDBOX" : "PRODUCTION"
      );
      if (!check.allowed) {
        showToast("error", "สิทธิ์ RBAC ไม่อนุญาต", check.reason ?? "");
        return;
      }

      const officer = activeSnapshot.officers.find(
        (o) => o.id === pos.assignedOfficerId
      );
      if (!officer) return;

      mutateActiveSnapshot((next) => {
        const nextPos = next.positions.find((p) => p.id === positionId);
        const nextOff = next.officers.find((o) => o.id === officer.id);
        if (nextPos && nextOff) {
          nextPos.assignedOfficerId = null;
          nextPos.detachedToUnitId = null;
          nextPos.isActingRole = false;
          nextOff.primaryPositionId = null;
          nextOff.dutyStatus = "unassigned";
          nextOff.detachedToUnitId = null;
        }
        return next;
      });

      appendAudit({
        actionType: "UNASSIGN_OFFICER",
        targetLabel: `${pos.title} (${pos.code})`,
        divisionId: unit?.divisionId ?? "ccib-hq",
        beforeSummary: `ครองตำแหน่ง: ${officer.policeRankPrefix} ${officer.firstName} ${officer.lastName}`,
        afterSummary: "ย้ายกำลังพลเข้าสู่คลังกำลังพลรอลงตำแหน่ง (ตำแหน่งเปิดว่าง)",
      });

      showToast(
        "info",
        "เปิดตำแหน่งว่างแล้ว",
        `ย้าย ${officer.policeRankPrefix} ${officer.firstName} ไปยังคลังกำลังพลรอลงตำแหน่ง`
      );
    },
    [activeSnapshot, appendAudit, currentPersona, isSandboxMode, mutateActiveSnapshot, showToast]
  );

  const reassignSubUnit = useCallback(
    (unitId: string, targetDivisionId: string) => {
      if (currentPersona.role !== "bureau_admin") {
        showToast(
          "error",
          "จำกัดสิทธิ์เฉพาะ Bureau Admin",
          "การโอนย้ายหน่วยงานระดับ กก./กลุ่มงาน ข้ามกองบังคับการ ต้องดำเนินการโดยผู้ดูแลระบบระดับ บช.สอท. เท่านั้น"
        );
        return;
      }

      const unit = activeSnapshot.units.find((u) => u.id === unitId);
      const targetDiv = activeSnapshot.units.find(
        (u) => u.id === targetDivisionId && u.level === "division"
      );
      if (!unit || !targetDiv || unit.level === "bureau" || unit.level === "division") {
        return;
      }
      if (unit.parentId === targetDiv.id) return;

      const oldDiv = activeSnapshot.units.find((u) => u.id === unit.divisionId);

      mutateActiveSnapshot((next) => {
        const target = next.units.find((u) => u.id === unitId);
        if (target) {
          target.parentId = targetDiv.id;
          target.divisionId = targetDiv.id;
        }
        return next;
      });

      appendAudit({
        actionType: "REASSIGN_UNIT",
        targetLabel: unit.shortName,
        divisionId: targetDiv.id,
        beforeSummary: `สังกัดเดิม: ${oldDiv?.shortName ?? "-"}`,
        afterSummary: `โอนย้ายสังกัดใหม่: ${targetDiv.shortName} (อัตราตำแหน่งและกำลังพลในสังกัดตามไปทั้งหมด)`,
      });

      showToast(
        "success",
        isSandboxMode ? "ย้ายหน่วยย่อยใน Sandbox สำเร็จ" : "ปรับสายการบังคับบัญชาสำเร็จ",
        `โอนย้าย "${unit.shortName}" ไปยังสังกัด ${targetDiv.shortName}`
      );
    },
    [activeSnapshot, appendAudit, currentPersona.role, isSandboxMode, mutateActiveSnapshot, showToast]
  );

  const toggleDetachedDuty = useCallback(
    (positionId: string, detachedToUnitId: string | null) => {
      const pos = activeSnapshot.positions.find((p) => p.id === positionId);
      if (!pos || !pos.assignedOfficerId) return;
      const unit = activeSnapshot.units.find((u) => u.id === pos.unitId);
      const check = canUserMutateDivision(
        currentPersona,
        unit?.divisionId ?? "ccib-hq",
        isSandboxMode ? "SANDBOX" : "PRODUCTION"
      );
      if (!check.allowed) {
        showToast("error", "สิทธิ์ RBAC ไม่อนุญาต", check.reason ?? "");
        return;
      }

      const officer = activeSnapshot.officers.find((o) => o.id === pos.assignedOfficerId);
      if (!officer) return;

      const hostUnit = detachedToUnitId
        ? activeSnapshot.units.find((u) => u.id === detachedToUnitId)
        : null;

      mutateActiveSnapshot((next) => {
        const nextPos = next.positions.find((p) => p.id === positionId);
        const nextOff = next.officers.find((o) => o.id === officer.id);
        if (nextPos && nextOff) {
          nextPos.detachedToUnitId = detachedToUnitId;
          nextOff.detachedToUnitId = detachedToUnitId;
          nextOff.dutyStatus = detachedToUnitId ? "detached" : "active";
        }
        return next;
      });

      appendAudit({
        actionType: "TOGGLE_DETACHED",
        targetLabel: `${pos.title} (${officer.policeRankPrefix} ${officer.firstName})`,
        divisionId: unit?.divisionId ?? "ccib-hq",
        beforeSummary: pos.detachedToUnitId
          ? `ช่วยราชการ ณ ${
              activeSnapshot.units.find((u) => u.id === pos.detachedToUnitId)?.shortName ??
              "-"
            }`
          : "ปฏิบัติหน้าที่ประจำต้นสังกัด (Active)",
        afterSummary: hostUnit
          ? `สั่งช่วยราชการ ณ ${hostUnit.shortName} (คงอัตราตำแหน่งต้นสังกัดเดิม)`
          : "ยกเลิกช่วยราชการ กลับปฏิบัติหน้าที่ประจำต้นสังกัด (Active)",
      });

      showToast(
        "info",
        hostUnit ? "บันทึกคำสั่งช่วยราชการแล้ว" : "กลับเข้าปฏิบัติหน้าที่ต้นสังกัด",
        hostUnit
          ? `${officer.policeRankPrefix} ${officer.firstName} ช่วยราชการ ณ ${hostUnit.shortName}`
          : `${officer.policeRankPrefix} ${officer.firstName} สถานะ Active`
      );
    },
    [activeSnapshot, appendAudit, currentPersona, isSandboxMode, mutateActiveSnapshot, showToast]
  );

  const createTaskForce = useCallback(
    (input: {
      name: string;
      mission: string;
      priority: TaskForce["priority"];
      requiredSkills: SkillTag[];
      memberOfficerIds: string[];
      targetCases: number;
    }) => {
      if (currentPersona.role === "viewer") {
        showToast("error", "สิทธิ์อ่านอย่างเดียว", "ผู้สังเกตการณ์ไม่สามารถจัดตั้งชุดเฉพาะกิจได้");
        return;
      }

      const id = `tf-${Date.now().toString(36)}`;
      const code = `TF-CCIB-2569-${String(taskForces.length + 1).padStart(2, "0")}`;
      const newTf: TaskForce = {
        id,
        code,
        name: input.name,
        mission: input.mission,
        priority: input.priority,
        status: "active",
        leadOfficerId: input.memberOfficerIds[0] ?? null,
        requiredSkills: input.requiredSkills,
        memberOfficerIds: input.memberOfficerIds,
        createdAt: new Date().toISOString(),
        targetCases: input.targetCases,
      };
      setTaskForces((prev) => [newTf, ...prev]);

      appendAudit({
        actionType: "TASKFORCE_CREATE",
        targetLabel: `${code} (${input.name})`,
        divisionId: currentPersona.scopedDivisionId ?? "ccib-hq",
        beforeSummary: "ยังไม่มีชุดปฏิบัติการ",
        afterSummary: `จัดตั้งชุดเฉพาะกิจข้าม บก. จำนวน ${input.memberOfficerIds.length} นาย (ไม่กระทบโครงสร้างหลัก)`,
        forceScope: "PRODUCTION",
      });

      showToast(
        "success",
        "จัดตั้งชุดเฉพาะกิจสำเร็จ",
        `${code}: ${input.name} (ไม่เปลี่ยนแปลงตำแหน่งต้นสังกัด)`
      );
    },
    [appendAudit, currentPersona, showToast, taskForces.length]
  );

  const toggleTaskForceMember = useCallback(
    (taskForceId: string, officerId: string) => {
      if (currentPersona.role === "viewer") {
        showToast("error", "สิทธิ์อ่านอย่างเดียว", "ผู้สังเกตการณ์ไม่สามารถแก้ไขสมาชิกชุดเฉพาะกิจได้");
        return;
      }

      const tf = taskForces.find((t) => t.id === taskForceId);
      const officer = productionSnapshot.officers.find((o) => o.id === officerId);
      if (!tf || !officer) return;

      const exists = tf.memberOfficerIds.includes(officerId);
      setTaskForces((prev) =>
        prev.map((item) => {
          if (item.id !== taskForceId) return item;
          const nextMembers = exists
            ? item.memberOfficerIds.filter((id) => id !== officerId)
            : [...item.memberOfficerIds, officerId];
          const nextLead =
            item.leadOfficerId === officerId && exists
              ? nextMembers[0] ?? null
              : item.leadOfficerId ?? officerId;
          return {
            ...item,
            memberOfficerIds: nextMembers,
            leadOfficerId: nextLead,
          };
        })
      );

      appendAudit({
        actionType: "TASKFORCE_UPDATE_MEMBERS",
        targetLabel: `${tf.code} (${tf.name})`,
        divisionId: currentPersona.scopedDivisionId ?? "ccib-hq",
        beforeSummary: `สมาชิกเดิม ${tf.memberOfficerIds.length} นาย`,
        afterSummary: exists
          ? `ถอด ${officer.policeRankPrefix} ${officer.firstName} ออกจากชุดเฉพาะกิจ (คงอัตราตำแหน่งหลักเดิม)`
          : `เพิ่ม ${officer.policeRankPrefix} ${officer.firstName} เข้าร่วมชุดเฉพาะกิจ (คงอัตราตำแหน่งหลักเดิม)`,
        forceScope: "PRODUCTION",
      });
    },
    [appendAudit, currentPersona, productionSnapshot.officers, showToast, taskForces]
  );

  const setTaskForceLead = useCallback(
    (taskForceId: string, officerId: string) => {
      if (currentPersona.role === "viewer") return;
      setTaskForces((prev) =>
        prev.map((item) =>
          item.id === taskForceId ? { ...item, leadOfficerId: officerId } : item
        )
      );
      showToast("info", "กำหนดหัวหน้าชุดเฉพาะกิจแล้ว", "อัปเดตผู้รับผิดชอบหลักเรียบร้อย");
    },
    [currentPersona.role, showToast]
  );

  const createSandboxDraft = useCallback(
    (name: string, description: string) => {
      if (currentPersona.role === "viewer") {
        showToast("error", "สิทธิ์อ่านอย่างเดียว", "ผู้สังเกตการณ์ไม่สามารถสร้าง Sandbox Draft ได้");
        return;
      }
      const now = new Date().toISOString();
      const id = `draft-${Date.now().toString(36)}`;
      const cloned = structuredClone(productionSnapshot);
      const newDraft: SandboxDraft = {
        id,
        name: name.trim() || `ร่างจำลองการโยกย้าย (${sandboxDrafts.length + 1})`,
        description:
          description.trim() ||
          "จำลองการปรับเกลี่ยอัตรากำลังและแต่งตั้งโยกย้ายก่อนอนุมัติขึ้นระบบจริง",
        createdAt: now,
        updatedAt: now,
        createdBy: currentPersona.displayName,
        baseSnapshot: structuredClone(cloned),
        workingSnapshot: cloned,
        mutationCount: 0,
      };
      setSandboxDrafts((prev) => [newDraft, ...prev]);
      setActiveSandboxId(id);

      appendAudit({
        actionType: "SANDBOX_CREATE",
        targetLabel: newDraft.name,
        divisionId: currentPersona.scopedDivisionId ?? "ccib-hq",
        beforeSummary: "Production Snapshot ปัจจุบัน",
        afterSummary: `สร้าง Sandbox Draft ใหม่และเปิดใช้งานโหมดจำลอง`,
        forceScope: "SANDBOX",
        forceDraftName: newDraft.name,
      });

      showToast(
        "warning",
        "เข้าสู่โหมด Sandbox Simulation แล้ว",
        `กำลังทำงานบน "${newDraft.name}" (ไม่กระทบข้อมูล Production)`
      );
    },
    [appendAudit, currentPersona, productionSnapshot, sandboxDrafts.length, showToast]
  );

  const commitSandboxDraft = useCallback(
    (draftId: string) => {
      if (currentPersona.role !== "bureau_admin") {
        showToast(
          "error",
          "จำกัดสิทธิ์เฉพาะ Bureau Admin",
          "การอนุมัติและบังคับใช้ร่าง Sandbox ขึ้น Production ต้องได้รับอนุมัติจากผู้ดูแลระบบระดับ บช.สอท."
        );
        return;
      }
      const draft = sandboxDrafts.find((d) => d.id === draftId);
      if (!draft) return;

      setProductionSnapshot(structuredClone(draft.workingSnapshot));
      setSandboxDrafts((prev) => prev.filter((d) => d.id !== draftId));
      if (activeSandboxId === draftId) {
        setActiveSandboxId(null);
      }

      appendAudit({
        actionType: "SANDBOX_COMMIT",
        targetLabel: draft.name,
        divisionId: "ccib-hq",
        beforeSummary: `ร่างจำลอง Sandbox (${draft.mutationCount} รายการเปลี่ยนแปลง)`,
        afterSummary: "อนุมัติและบังคับใช้ขึ้นฐานข้อมูล Production อย่างเป็นทางการแล้ว",
        forceScope: "PRODUCTION",
        forceDraftName: draft.name,
      });

      showToast(
        "success",
        "บังคับใช้คำสั่งขึ้น Production สำเร็จ",
        `อัปเดตโครงสร้างและกำลังพลจาก "${draft.name}" ลงระบบจริงเรียบร้อย`
      );
    },
    [activeSandboxId, appendAudit, currentPersona.role, sandboxDrafts, showToast]
  );

  const discardSandboxDraft = useCallback(
    (draftId: string) => {
      if (currentPersona.role === "viewer") return;
      const draft = sandboxDrafts.find((d) => d.id === draftId);
      if (!draft) return;

      setSandboxDrafts((prev) => prev.filter((d) => d.id !== draftId));
      if (activeSandboxId === draftId) {
        setActiveSandboxId(null);
      }

      appendAudit({
        actionType: "SANDBOX_DISCARD",
        targetLabel: draft.name,
        divisionId: currentPersona.scopedDivisionId ?? "ccib-hq",
        beforeSummary: `Sandbox Draft (${draft.mutationCount} รายการ)`,
        afterSummary: "ยกเลิกและลบร่างจำลองโดยไม่มีผลกระทบต่อ Production",
        forceScope: "SANDBOX",
        forceDraftName: draft.name,
      });

      showToast("info", "ลบร่างจำลอง Sandbox แล้ว", `ยกเลิก "${draft.name}" เรียบร้อย`);
    },
    [activeSandboxId, appendAudit, currentPersona, sandboxDrafts, showToast]
  );

  const resetDemoState = useCallback(() => {
    setProductionSnapshot(structuredClone(INITIAL_PRODUCTION_SNAPSHOT));
    setSandboxDrafts(structuredClone(INITIAL_SANDBOX_DRAFTS));
    setTaskForces(structuredClone(INITIAL_TASK_FORCES));
    setAuditLogs(structuredClone(INITIAL_AUDIT_LOGS));
    setActiveSandboxId(null);
    setPendingAssignment(null);
    showToast("info", "รีเซ็ตข้อมูล Prototype แล้ว", "คืนค่าโครงสร้างและกำลังพลเริ่มต้นทั้งหมด");
  }, [showToast]);

  const value = useMemo<CCIBContextValue>(
    () => ({
      activeTab,
      setActiveTab,
      currentRole,
      setCurrentRole,
      currentPersona,
      productionSnapshot,
      sandboxDrafts,
      activeSandboxId,
      activeDraft,
      activeSnapshot,
      isSandboxMode,
      setActiveSandboxId,
      selectedUnitId,
      setSelectedUnitId,
      taskForces,
      auditLogs,
      pendingAssignment,
      clearPendingAssignment,
      confirmPendingAssignment,
      toast,
      dismissToast,
      showToast,
      requestAssignOfficer,
      unassignOfficer,
      reassignSubUnit,
      toggleDetachedDuty,
      createTaskForce,
      toggleTaskForceMember,
      setTaskForceLead,
      createSandboxDraft,
      commitSandboxDraft,
      discardSandboxDraft,
      resetDemoState,
    }),
    [
      activeDraft,
      activeSandboxId,
      activeSnapshot,
      activeTab,
      auditLogs,
      clearPendingAssignment,
      commitSandboxDraft,
      confirmPendingAssignment,
      createSandboxDraft,
      createTaskForce,
      currentPersona,
      currentRole,
      discardSandboxDraft,
      dismissToast,
      isSandboxMode,
      pendingAssignment,
      productionSnapshot,
      reassignSubUnit,
      requestAssignOfficer,
      resetDemoState,
      sandboxDrafts,
      selectedUnitId,
      setTaskForceLead,
      showToast,
      taskForces,
      toast,
      toggleDetachedDuty,
      toggleTaskForceMember,
      unassignOfficer,
    ]
  );

  return <CCIBContext.Provider value={value}>{children}</CCIBContext.Provider>;
}

export function useCCIB(): CCIBContextValue {
  const ctx = useContext(CCIBContext);
  if (!ctx) {
    throw new Error("useCCIB must be used within CCIBProvider");
  }
  return ctx;
}
