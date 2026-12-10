import type {
  Officer,
  OrgSnapshot,
  PoliceRankCode,
  Position,
  UnitNode,
} from "@/types/ccib";
import { THAI_POLICE_RANKS } from "@/lib/rankValidation";

export interface UnitManpowerStats {
  unitId: string;
  authorized: number;
  filled: number;
  active: number;
  detached: number;
  vacant: number;
  fillRate: number;
}

export interface BureauSummaryStats {
  authorized: number;
  filled: number;
  active: number;
  detached: number;
  vacant: number;
  unassignedPool: number;
  fillRate: number;
}

export interface RankDistributionStat {
  rank: PoliceRankCode;
  authorized: number;
  filled: number;
  vacant: number;
  detached: number;
  fillRate: number;
}

export interface SnapshotDiffItem {
  id: string;
  kind: "position_change" | "unit_move" | "detached_change";
  label: string;
  divisionName: string;
  beforeText: string;
  afterText: string;
}

export interface DivisionQuotaComparison {
  divisionId: string;
  shortName: string;
  before: UnitManpowerStats;
  after: UnitManpowerStats;
  deltaFilled: number;
  deltaVacant: number;
  deltaAuthorized: number;
}

export function buildUnitMap(units: UnitNode[]): Map<string, UnitNode> {
  const map = new Map<string, UnitNode>();
  for (const u of units) {
    map.set(u.id, u);
  }
  return map;
}

export function buildOfficerMap(officers: Officer[]): Map<string, Officer> {
  const map = new Map<string, Officer>();
  for (const o of officers) {
    map.set(o.id, o);
  }
  return map;
}

export function getDescendantUnitIds(
  rootUnitId: string,
  units: UnitNode[]
): Set<string> {
  const result = new Set<string>([rootUnitId]);
  let added = true;
  while (added) {
    added = false;
    for (const u of units) {
      if (u.parentId && result.has(u.parentId) && !result.has(u.id)) {
        result.add(u.id);
        added = true;
      }
    }
  }
  return result;
}

export function computeUnitStats(
  unitId: string,
  snapshot: OrgSnapshot,
  includeDescendants = true
): UnitManpowerStats {
  const targetIds = includeDescendants
    ? getDescendantUnitIds(unitId, snapshot.units)
    : new Set<string>([unitId]);

  let authorized = 0;
  let active = 0;
  let detached = 0;
  let vacant = 0;

  for (const p of snapshot.positions) {
    if (!targetIds.has(p.unitId)) continue;
    authorized++;
    if (p.assignedOfficerId === null) {
      vacant++;
    } else if (p.detachedToUnitId) {
      detached++;
    } else {
      active++;
    }
  }

  const filled = active + detached;
  const fillRate = authorized === 0 ? 0 : Math.round((filled / authorized) * 1000) / 10;

  return {
    unitId,
    authorized,
    filled,
    active,
    detached,
    vacant,
    fillRate,
  };
}

export function computeBureauSummary(snapshot: OrgSnapshot): BureauSummaryStats {
  let authorized = 0;
  let active = 0;
  let detached = 0;
  let vacant = 0;

  for (const p of snapshot.positions) {
    authorized++;
    if (p.assignedOfficerId === null) {
      vacant++;
    } else if (p.detachedToUnitId) {
      detached++;
    } else {
      active++;
    }
  }

  const filled = active + detached;
  const unassignedPool = snapshot.officers.filter(
    (o) => o.primaryPositionId === null
  ).length;

  return {
    authorized,
    filled,
    active,
    detached,
    vacant,
    unassignedPool,
    fillRate: authorized === 0 ? 0 : Math.round((filled / authorized) * 1000) / 10,
  };
}

export function computeRankDistribution(
  snapshot: OrgSnapshot
): RankDistributionStat[] {
  return THAI_POLICE_RANKS.map((meta) => {
    let authorized = 0;
    let filled = 0;
    let vacant = 0;
    let detached = 0;

    for (const p of snapshot.positions) {
      if (p.requiredRank !== meta.code) continue;
      authorized++;
      if (p.assignedOfficerId === null) {
        vacant++;
      } else {
        filled++;
        if (p.detachedToUnitId) detached++;
      }
    }

    return {
      rank: meta.code,
      authorized,
      filled,
      vacant,
      detached,
      fillRate: authorized === 0 ? 0 : Math.round((filled / authorized) * 1000) / 10,
    };
  });
}

export function computeSandboxDiff(
  beforeSnap: OrgSnapshot,
  afterSnap: OrgSnapshot
): {
  divisionComparisons: DivisionQuotaComparison[];
  changes: SnapshotDiffItem[];
} {
  const beforeUnits = buildUnitMap(beforeSnap.units);
  const afterUnits = buildUnitMap(afterSnap.units);
  const beforeOfficers = buildOfficerMap(beforeSnap.officers);
  const afterOfficers = buildOfficerMap(afterSnap.officers);

  const divisions = afterSnap.units.filter((u) => u.level === "division");
  const divisionComparisons: DivisionQuotaComparison[] = divisions.map((div) => {
    const before = computeUnitStats(div.id, beforeSnap, true);
    const after = computeUnitStats(div.id, afterSnap, true);
    return {
      divisionId: div.id,
      shortName: div.shortName,
      before,
      after,
      deltaFilled: after.filled - before.filled,
      deltaVacant: after.vacant - before.vacant,
      deltaAuthorized: after.authorized - before.authorized,
    };
  });

  const changes: SnapshotDiffItem[] = [];

  // 1. Check sub-unit reassignments
  for (const afterUnit of afterSnap.units) {
    const beforeUnit = beforeUnits.get(afterUnit.id);
    if (beforeUnit && beforeUnit.parentId !== afterUnit.parentId) {
      const oldParent = beforeUnit.parentId
        ? beforeUnits.get(beforeUnit.parentId)?.shortName ?? "-"
        : "-";
      const newParent = afterUnit.parentId
        ? afterUnits.get(afterUnit.parentId)?.shortName ?? "-"
        : "-";
      changes.push({
        id: `diff-unit-${afterUnit.id}`,
        kind: "unit_move",
        label: afterUnit.shortName,
        divisionName: newParent,
        beforeText: `สังกัดเดิม: ${oldParent}`,
        afterText: `ย้ายสังกัดใหม่: ${newParent}`,
      });
    }
  }

  // 2. Check position assignments & detachment changes
  const beforePosMap = new Map<string, Position>();
  for (const p of beforeSnap.positions) beforePosMap.set(p.id, p);

  for (const afterPos of afterSnap.positions) {
    const beforePos = beforePosMap.get(afterPos.id);
    if (!beforePos) continue;
    const unit = afterUnits.get(afterPos.unitId);
    const divName = unit
      ? afterUnits.get(unit.divisionId)?.shortName ?? unit.shortName
      : "-";

    if (beforePos.assignedOfficerId !== afterPos.assignedOfficerId) {
      const oldOff = beforePos.assignedOfficerId
        ? beforeOfficers.get(beforePos.assignedOfficerId)
        : null;
      const newOff = afterPos.assignedOfficerId
        ? afterOfficers.get(afterPos.assignedOfficerId)
        : null;

      changes.push({
        id: `diff-pos-${afterPos.id}`,
        kind: "position_change",
        label: `${afterPos.title} (${afterPos.code})`,
        divisionName: divName,
        beforeText: oldOff
          ? `${oldOff.policeRankPrefix} ${oldOff.firstName} ${oldOff.lastName} (${oldOff.rank})`
          : "ตำแหน่งว่าง (Vacant)",
        afterText: newOff
          ? `${newOff.policeRankPrefix} ${newOff.firstName} ${newOff.lastName} (${newOff.rank})`
          : "ตำแหน่งว่าง (Vacant)",
      });
    } else if (beforePos.detachedToUnitId !== afterPos.detachedToUnitId) {
      const oldDest = beforePos.detachedToUnitId
        ? beforeUnits.get(beforePos.detachedToUnitId)?.shortName ?? "-"
        : "ประจำต้นสังกัด (Active)";
      const newDest = afterPos.detachedToUnitId
        ? `ช่วยราชการ ณ ${afterUnits.get(afterPos.detachedToUnitId)?.shortName ?? "-"}`
        : "กลับประจำต้นสังกัด (Active)";
      changes.push({
        id: `diff-det-${afterPos.id}`,
        kind: "detached_change",
        label: `${afterPos.title} (${afterPos.code})`,
        divisionName: divName,
        beforeText: oldDest,
        afterText: newDest,
      });
    }
  }

  return { divisionComparisons, changes };
}
