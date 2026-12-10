"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  AlertTriangle,
  ArrowRightLeft,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  Filter,
  GripVertical,
  Layers,
  ListTree,
  Lock,
  MapPin,
  Network,
  RotateCcw,
  Search,
  Shield,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useCCIB } from "@/context/CCIBStore";
import { computeUnitStats } from "@/lib/analytics";
import {
  canUserMutateDivision,
  RANK_META_MAP,
  THAI_POLICE_RANKS,
  validateRankAssignment,
} from "@/lib/rankValidation";
import type { Officer, PoliceRankCode, Position, UnitNode } from "@/types/ccib";
import { cn } from "@/lib/utils";

type DragPayload =
  | { kind: "officer"; officer: Officer }
  | { kind: "unit"; unit: UnitNode };

/* ---------- Draggable Officer Card ---------- */
function DraggableOfficerCard({
  officer,
  position,
  canEdit,
  onQuickAssign,
  onUnassign,
  onOpenDetach,
  compact = false,
}: {
  officer: Officer;
  position?: Position;
  canEdit: boolean;
  onQuickAssign?: (officer: Officer) => void;
  onUnassign?: (positionId: string) => void;
  onOpenDetach?: (position: Position) => void;
  compact?: boolean;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `drag-officer-${officer.id}`,
    disabled: !canEdit,
    data: { kind: "officer", officer } satisfies DragPayload,
  });

  const rankMeta = RANK_META_MAP[officer.rank];

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "group relative rounded-lg border bg-white transition-all",
        isDragging
          ? "opacity-40 ring-2 ring-ccib-cyan border-ccib-cyan"
          : "border-ccib-border hover:border-ccib-navy/50 hover:shadow-sm",
        compact ? "p-2.5" : "p-3"
      )}
    >
      <div className="flex items-start gap-2">
        {canEdit ? (
          <button
            type="button"
            {...listeners}
            {...attributes}
            className="mt-0.5 p-1 -ml-1 rounded text-[#64748B] hover:text-ccib-navy hover:bg-[#EEF2FA] cursor-grab active:cursor-grabbing touch-none shrink-0"
            title="ลากเพื่อย้ายกำลังพลลงตำแหน่ง"
            aria-label={`ลาก ${officer.firstName}`}
          >
            <GripVertical className="w-4 h-4" />
          </button>
        ) : (
          <div className="mt-1 text-gray-300 shrink-0" title="โหมดอ่านอย่างเดียว / นอกขอบเขตสิทธิ์">
            <Lock className="w-3.5 h-3.5" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center flex-wrap gap-1.5">
            <span
              className="px-1.5 py-0.5 rounded text-[11px] font-semibold text-white shrink-0"
              style={{ backgroundColor: rankMeta.badgeColor }}
            >
              {officer.rank}
            </span>
            <span className="font-semibold text-sm text-[#212121] truncate">
              {officer.policeRankPrefix} {officer.firstName} {officer.lastName}
            </span>
          </div>

          <div className="mt-1 flex items-center flex-wrap gap-x-2.5 gap-y-1 text-[11px] text-[#64748B]">
            <span className="font-mono">{officer.badgeNumber}</span>
            <span>อายุราชการ {officer.yearsOfService} ปี</span>
            {officer.dutyStatus === "detached" && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#E0F7FA] text-[#006978] font-medium">
                <ExternalLink className="w-3 h-3" />
                ช่วยราชการ
              </span>
            )}
            {position?.isActingRole && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-medium">
                รรท.
              </span>
            )}
          </div>

          {/* Skill pills */}
          <div className="mt-1.5 flex flex-wrap gap-1">
            {officer.skills.slice(0, 3).map((sk) => (
              <span
                key={sk}
                className="px-1.5 py-0.5 rounded bg-[#F1F5F9] text-[#334155] text-[10px] font-medium"
              >
                {sk}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Action buttons (touch-friendly fallback for mobile/tablet + quick desktop actions) */}
      {canEdit && (
        <div className="mt-2 pt-2 border-t border-gray-100 flex flex-wrap items-center gap-1.5">
          {onQuickAssign && (
            <button
              type="button"
              onClick={() => onQuickAssign(officer)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-[#EEF2FA] text-ccib-navy hover:bg-ccib-navy hover:text-white transition-colors"
            >
              <ArrowRightLeft className="w-3 h-3" />
              {officer.primaryPositionId ? "ย้ายตำแหน่ง" : "บรรจุลงตำแหน่ง"}
            </button>
          )}
          {position && onOpenDetach && (
            <button
              type="button"
              onClick={() => onOpenDetach(position)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-[#E0F7FA] text-[#006978] hover:bg-[#00BCD4] hover:text-white transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              {position.detachedToUnitId ? "แก้ไขช่วยราชการ" : "สั่งช่วยราชการ"}
            </button>
          )}
          {position && onUnassign && (
            <button
              type="button"
              onClick={() => onUnassign(position.id)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium text-rose-700 hover:bg-rose-50 transition-colors ml-auto"
              title="ย้ายกำลังพลกลับเข้าคลังและเปิดตำแหน่งว่าง"
            >
              <UserMinus className="w-3 h-3" />
              ถอดลงคลัง
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Droppable Position Slot ---------- */
function DroppablePositionSlot({
  position,
  officer,
  detachedHostName,
  activeDragOfficer,
  canEdit,
  onQuickFillVacant,
  onQuickAssignOfficer,
  onUnassign,
  onOpenDetach,
}: {
  position: Position;
  officer: Officer | null;
  detachedHostName: string | null;
  activeDragOfficer: Officer | null;
  canEdit: boolean;
  onQuickFillVacant: (pos: Position) => void;
  onQuickAssignOfficer: (officer: Officer) => void;
  onUnassign: (positionId: string) => void;
  onOpenDetach: (pos: Position) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `drop-pos-${position.id}`,
    disabled: !canEdit,
    data: { kind: "position", position },
  });

  const liveValidation =
    activeDragOfficer && isOver
      ? validateRankAssignment(activeDragOfficer.rank, position.requiredRank)
      : null;

  const isVacant = officer === null;
  const isDetached = Boolean(officer && position.detachedToUnitId);

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "rounded-xl border p-3 transition-all",
        isOver && liveValidation?.severity === "valid"
          ? "border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-400/50"
          : isOver && liveValidation?.severity === "warning"
          ? "border-amber-500 bg-amber-50/70 ring-2 ring-amber-400/50"
          : isOver && liveValidation?.severity === "error"
          ? "border-rose-500 bg-rose-50/70 ring-2 ring-rose-400/50"
          : isVacant
          ? "border-dashed border-amber-400 bg-amber-50/35"
          : isDetached
          ? "border-[#00BCD4]/60 bg-[#F0FAFC]"
          : "border-ccib-border bg-[#FAFBFD]"
      )}
    >
      {/* Position Header (Decoupled Slot Metadata) */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <div className="flex items-center flex-wrap gap-1.5">
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-ccib-navy/10 text-ccib-navy font-semibold">
              {position.code}
            </span>
            <span className="text-[11px] px-1.5 py-0.5 rounded bg-white border border-ccib-border text-[#334155] font-medium">
              กรอบอัตรา: {position.requiredRank}
            </span>
          </div>
          <div className="text-sm font-semibold text-[#212121] mt-1 leading-snug">
            {position.title}
          </div>
        </div>

        {/* Status Pill */}
        {isVacant ? (
          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-300">
            ตำแหน่งว่าง
          </span>
        ) : isDetached ? (
          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E0F7FA] text-[#006978] border border-[#80DEEA]">
            ช่วยราชการ
          </span>
        ) : (
          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
            บรรจุจริง
          </span>
        )}
      </div>

      {/* Live Drag Validation Hint */}
      {isOver && liveValidation && (
        <div
          className={cn(
            "mb-2 px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5",
            liveValidation.severity === "valid"
              ? "bg-emerald-100 text-emerald-900"
              : liveValidation.severity === "warning"
              ? "bg-amber-100 text-amber-900"
              : "bg-rose-100 text-rose-900"
          )}
        >
          {liveValidation.severity === "valid" ? (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>{liveValidation.titleThai}</span>
        </div>
      )}

      {/* Detached Host Banner */}
      {isDetached && detachedHostName && (
        <div className="mb-2 px-2.5 py-1.5 rounded-lg bg-[#E0F7FA] border border-[#B2EBF2] text-[11px] text-[#006064] flex items-center gap-1.5">
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          <span>
            ตัวบุคคลช่วยราชการ ณ <strong>{detachedHostName}</strong> (คงอัตราต้นสังกัดนี้)
          </span>
        </div>
      )}

      {/* Officer Card or Empty Drop Target */}
      {officer ? (
        <DraggableOfficerCard
          officer={officer}
          position={position}
          canEdit={canEdit}
          onQuickAssign={onQuickAssignOfficer}
          onUnassign={onUnassign}
          onOpenDetach={onOpenDetach}
          compact
        />
      ) : (
        <div className="rounded-lg border border-dashed border-amber-300 bg-white/85 px-3 py-3 text-center">
          <p className="text-xs text-[#64748B]">
            {canEdit
              ? "ลากกำลังพลมาวางที่นี่ เพื่อบรรจุลงตำแหน่งว่าง"
              : "ตำแหน่งว่าง (ไม่มีสิทธิ์แก้ไข)"}
          </p>
          {canEdit && (
            <button
              type="button"
              onClick={() => onQuickFillVacant(position)}
              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ccib-navy text-white text-xs font-medium hover:bg-ccib-navy-dark transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              เลือกกำลังพลบรรจุ
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Droppable Division Card (accepts dragged sub-units) ---------- */
function DivisionOrgCard({
  division,
  subUnits,
  selectedUnitId,
  expanded,
  onToggleExpand,
  onSelectUnit,
  canReassignSubUnits,
  canEditDivision,
  activeDragUnit,
}: {
  division: UnitNode;
  subUnits: UnitNode[];
  selectedUnitId: string;
  expanded: boolean;
  onToggleExpand: (id: string) => void;
  onSelectUnit: (id: string) => void;
  canReassignSubUnits: boolean;
  canEditDivision: boolean;
  activeDragUnit: UnitNode | null;
}) {
  const { activeSnapshot } = useCCIB();
  const stats = computeUnitStats(division.id, activeSnapshot, true);
  const { setNodeRef, isOver } = useDroppable({
    id: `drop-div-${division.id}`,
    disabled: !canReassignSubUnits,
    data: { kind: "division", divisionId: division.id },
  });

  const isSelected = selectedUnitId === division.id;
  const isDropHighlight =
    isOver && activeDragUnit && activeDragUnit.divisionId !== division.id;

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex flex-col rounded-xl border bg-white shadow-sm transition-all w-[268px] shrink-0",
        isDropHighlight
          ? "border-ccib-cyan ring-2 ring-ccib-cyan bg-[#F0FAFC] scale-[1.01]"
          : isSelected
          ? "border-ccib-navy ring-2 ring-ccib-navy/25 shadow-md"
          : "border-ccib-border hover:border-ccib-navy/50"
      )}
    >
      {/* Division Card Header */}
      <div
        onClick={() => onSelectUnit(division.id)}
        className={cn(
          "p-3.5 rounded-t-xl cursor-pointer transition-colors",
          isSelected
            ? "bg-ccib-navy text-white"
            : "bg-gradient-to-r from-[#273880] to-[#1C4587] text-white"
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/15 text-ccib-gold font-semibold">
                {division.code}
              </span>
              {!canEditDivision && (
                <span title="สิทธิ์อ่านอย่างเดียวสำหรับ บก. นี้">
                  <Lock className="w-3 h-3 text-white/70" />
                </span>
              )}
            </div>
            <h4 className="text-base font-bold mt-1 leading-tight">
              {division.shortName}
            </h4>
            <p className="text-[11px] text-white/80 line-clamp-1 mt-0.5">
              {division.jurisdiction ?? division.location}
            </p>
          </div>

          <div className="text-right shrink-0">
            <div className="text-lg font-bold tabular-nums text-ccib-gold leading-none">
              {stats.fillRate}%
            </div>
            <div className="text-[10px] text-white/75 mt-0.5">ครองอัตรา</div>
          </div>
        </div>

        {/* Mini quota bar */}
        <div className="mt-2.5 h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
          <div
            className="h-full rounded-full bg-ccib-gold transition-all duration-300"
            style={{ width: `${Math.min(100, stats.fillRate)}%` }}
          />
        </div>

        {/* Stats Row */}
        <div className="mt-2.5 grid grid-cols-3 gap-1 text-center text-[11px] tabular-nums">
          <div className="rounded bg-white/10 py-1">
            <span className="font-semibold">{stats.filled}</span>
            <span className="text-white/70">/{stats.authorized}</span>
            <div className="text-[9px] text-white/75">บรรจุ</div>
          </div>
          <div className="rounded bg-amber-400/20 py-1">
            <span className="font-semibold text-ccib-gold">{stats.vacant}</span>
            <div className="text-[9px] text-white/80">ว่าง</div>
          </div>
          <div className="rounded bg-cyan-400/20 py-1">
            <span className="font-semibold text-[#80DEEA]">{stats.detached}</span>
            <div className="text-[9px] text-white/80">ช่วยราชการ</div>
          </div>
        </div>
      </div>

      {/* Drop cue when dragging a sub-unit */}
      {isDropHighlight && (
        <div className="px-3 py-1.5 bg-ccib-cyan/15 text-[#006064] text-xs font-semibold text-center border-b border-ccib-cyan/40">
          วางเพื่อย้าย &quot;{activeDragUnit.shortName}&quot; เข้าสังกัด {division.shortName}
        </div>
      )}

      {/* Expand/Collapse Toggle */}
      <button
        type="button"
        onClick={() => onToggleExpand(division.id)}
        className="flex items-center justify-between px-3.5 py-2 text-xs font-medium text-ccib-navy bg-[#F8FAFD] hover:bg-[#EEF2FA] border-b border-ccib-border transition-colors"
      >
        <span className="flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5" />
          หน่วยในสังกัด ({subUnits.length} หน่วย)
        </span>
        {expanded ? (
          <ChevronDown className="w-4 h-4" />
        ) : (
          <ChevronRight className="w-4 h-4" />
        )}
      </button>

      {/* Sub-Units List */}
      {expanded && (
        <div className="p-2.5 space-y-1.5 max-h-[420px] overflow-y-auto">
          {subUnits.map((sub) => (
            <DraggableSubUnitRow
              key={sub.id}
              unit={sub}
              isSelected={selectedUnitId === sub.id}
              canDrag={canReassignSubUnits}
              onSelect={() => onSelectUnit(sub.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Draggable Sub-Unit Node ---------- */
function DraggableSubUnitRow({
  unit,
  isSelected,
  canDrag,
  onSelect,
}: {
  unit: UnitNode;
  isSelected: boolean;
  canDrag: boolean;
  onSelect: () => void;
}) {
  const { activeSnapshot } = useCCIB();
  const stats = computeUnitStats(unit.id, activeSnapshot, false);
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `drag-unit-${unit.id}`,
    disabled: !canDrag,
    data: { kind: "unit", unit } satisfies DragPayload,
  });

  return (
    <div
      ref={setNodeRef}
      onClick={onSelect}
      className={cn(
        "flex items-center gap-2 rounded-lg border px-2.5 py-2 cursor-pointer transition-all",
        isDragging
          ? "opacity-40 border-ccib-cyan"
          : isSelected
          ? "border-ccib-navy bg-[#EEF2FA] shadow-xs"
          : "border-gray-200 bg-white hover:border-ccib-navy/40 hover:bg-[#F8FAFD]"
      )}
    >
      {canDrag && (
        <button
          type="button"
          {...listeners}
          {...attributes}
          onClick={(e) => e.stopPropagation()}
          className="p-0.5 text-[#94A3B8] hover:text-ccib-navy cursor-grab active:cursor-grabbing touch-none shrink-0"
          title="ลากหน่วยย่อยเพื่อเปลี่ยนสังกัดกองบังคับการ (Bureau Admin)"
        >
          <GripVertical className="w-3.5 h-3.5" />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <div className="text-xs font-semibold text-[#212121] truncate">
          {unit.shortName}
        </div>
        <div className="text-[10px] text-[#64748B] truncate">{unit.fullName}</div>
      </div>
      <div className="flex items-center gap-1 shrink-0 tabular-nums">
        <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
          {stats.filled}/{stats.authorized}
        </span>
        {stats.vacant > 0 && (
          <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-semibold">
            ว่าง {stats.vacant}
          </span>
        )}
      </div>
    </div>
  );
}

/* ---------- Main OrgChartView ---------- */
export function OrgChartView() {
  const {
    activeSnapshot,
    selectedUnitId,
    setSelectedUnitId,
    currentPersona,
    isSandboxMode,
    requestAssignOfficer,
    unassignOfficer,
    reassignSubUnit,
    toggleDetachedDuty,
    showToast,
  } = useCCIB();

  const [viewMode, setViewMode] = useState<"canvas" | "list">("canvas");
  const [zoom, setZoom] = useState<number>(1);
  const [divisionFilter, setDivisionFilter] = useState<string>("all");
  const [expandedDivs, setExpandedDivs] = useState<Record<string, boolean>>({
    "div-adm": true,
    "div-hic": true,
    "div-ccib1": true,
    "div-ccib2": true,
    "div-ccib3": true,
    "div-ccib4": false,
    "div-ccib5": false,
  });

  // Inspector & Pool state
  const inspectorRef = useRef<HTMLDivElement | null>(null);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  const [inspectorTab, setInspectorTab] = useState<"positions" | "pool">("positions");
  const [positionFilter, setPositionFilter] = useState<"all" | "vacant" | "filled" | "detached">("all");
  const [poolSearch, setPoolSearch] = useState("");
  const [poolRankFilter, setPoolRankFilter] = useState<PoliceRankCode | "all">("all");

  // Quick Modals (for Mobile/Tablet tap-to-assign & Detached Duty & Sub-unit move)
  const [quickFillPosition, setQuickFillPosition] = useState<Position | null>(null);
  const [quickMoveOfficer, setQuickMoveOfficer] = useState<Officer | null>(null);
  const [detachModalPos, setDetachModalPos] = useState<Position | null>(null);
  const [moveUnitModal, setMoveUnitModal] = useState<UnitNode | null>(null);

  // Active DnD overlay state
  const [activeDrag, setActiveDrag] = useState<DragPayload | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor)
  );

  const bureauUnit = useMemo(
    () => activeSnapshot.units.find((u) => u.level === "bureau") ?? activeSnapshot.units[0],
    [activeSnapshot.units]
  );

  const divisions = useMemo(
    () => activeSnapshot.units.filter((u) => u.level === "division"),
    [activeSnapshot.units]
  );

  const visibleDivisions = useMemo(
    () =>
      divisionFilter === "all"
        ? divisions
        : divisions.filter((d) => d.id === divisionFilter),
    [divisions, divisionFilter]
  );

  const selectedUnit = useMemo(
    () =>
      activeSnapshot.units.find((u) => u.id === selectedUnitId) ??
      divisions[0] ??
      bureauUnit,
    [activeSnapshot.units, bureauUnit, divisions, selectedUnitId]
  );

  const officerMap = useMemo(() => {
    const map = new Map<string, Officer>();
    for (const o of activeSnapshot.officers) map.set(o.id, o);
    return map;
  }, [activeSnapshot.officers]);

  const unitMap = useMemo(() => {
    const map = new Map<string, UnitNode>();
    for (const u of activeSnapshot.units) map.set(u.id, u);
    return map;
  }, [activeSnapshot.units]);

  const bureauStats = useMemo(
    () => computeUnitStats(bureauUnit.id, activeSnapshot, true),
    [activeSnapshot, bureauUnit.id]
  );

  const selectedUnitPositions = useMemo(() => {
    const list = activeSnapshot.positions.filter((p) => p.unitId === selectedUnit.id);
    if (positionFilter === "vacant") return list.filter((p) => p.assignedOfficerId === null);
    if (positionFilter === "detached") return list.filter((p) => Boolean(p.detachedToUnitId));
    if (positionFilter === "filled")
      return list.filter((p) => p.assignedOfficerId !== null && !p.detachedToUnitId);
    return list;
  }, [activeSnapshot.positions, positionFilter, selectedUnit.id]);

  const unassignedPool = useMemo(() => {
    return activeSnapshot.officers.filter((o) => {
      if (o.primaryPositionId !== null) return false;
      if (poolRankFilter !== "all" && o.rank !== poolRankFilter) return false;
      if (poolSearch.trim()) {
        const q = poolSearch.toLowerCase();
        const hay =
          `${o.policeRankPrefix} ${o.firstName} ${o.lastName} ${o.badgeNumber} ${o.rank} ${o.skills.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeSnapshot.officers, poolRankFilter, poolSearch]);

  const selectedDivPermission = canUserMutateDivision(
    currentPersona,
    selectedUnit.divisionId,
    isSandboxMode ? "SANDBOX" : "PRODUCTION"
  );

  const handleSelectUnit = (unitId: string) => {
    setSelectedUnitId(unitId);
    setInspectorTab("positions");
    setMobileInspectorOpen(true);
    if (typeof window !== "undefined" && window.innerWidth < 1280) {
      window.setTimeout(() => {
        inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as DragPayload | undefined;
    if (data) setActiveDrag(data);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDrag(null);
    if (!over) return;

    const activeData = active.data.current as DragPayload | undefined;
    const overData = over.data.current as
      | { kind: "position"; position: Position }
      | { kind: "division"; divisionId: string }
      | undefined;

    if (!activeData || !overData) return;

    if (activeData.kind === "officer" && overData.kind === "position") {
      requestAssignOfficer(activeData.officer.id, overData.position.id);
    } else if (activeData.kind === "unit" && overData.kind === "division") {
      reassignSubUnit(activeData.unit.id, overData.divisionId);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "UnitCode",
      "UnitName",
      "PositionCode",
      "PositionTitle",
      "RequiredRank",
      "Status",
      "OfficerBadge",
      "OfficerName",
      "OfficerRank",
      "DetachedToUnit",
    ];
    const rows = activeSnapshot.positions.map((pos) => {
      const unit = unitMap.get(pos.unitId);
      const off = pos.assignedOfficerId ? officerMap.get(pos.assignedOfficerId) : null;
      const host = pos.detachedToUnitId ? unitMap.get(pos.detachedToUnitId) : null;
      const status = !off ? "VACANT" : pos.detachedToUnitId ? "DETACHED" : "ACTIVE";
      return [
        unit?.code ?? "",
        unit?.shortName ?? "",
        pos.code,
        pos.title,
        pos.requiredRank,
        status,
        off?.badgeNumber ?? "",
        off ? `${off.policeRankPrefix} ${off.firstName} ${off.lastName}` : "",
        off?.rank ?? "",
        host?.shortName ?? "",
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",");
    });

    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CCIB_Org_Manpower_${isSandboxMode ? "SANDBOX" : "PROD"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("success", "ส่งออกข้อมูลสำเร็จ", "ดาวน์โหลดไฟล์ตารางอัตรากำลัง CSV เรียบร้อย");
  };

  const activeDragOfficer =
    activeDrag?.kind === "officer" ? activeDrag.officer : null;
  const activeDragUnit = activeDrag?.kind === "unit" ? activeDrag.unit : null;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="space-y-4">
        {/* Top Control Toolbar */}
        <div className="rounded-xl bg-white border border-ccib-border p-3.5 shadow-xs flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <h2 className="text-lg font-bold text-ccib-navy flex items-center gap-2">
                <Network className="w-5 h-5 text-ccib-cyan" />
                ผังโครงสร้างและบริหารตำแหน่งกำลังพล (Interactive Org Chart)
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                แยกข้อมูล <strong className="text-[#212121]">หน่วยงาน</strong> •{" "}
                <strong className="text-[#212121]">อัตราตำแหน่ง</strong> •{" "}
                <strong className="text-[#212121]">ตัวบุคคล</strong> อย่างอิสระ — ลากกำลังพลลงตำแหน่งว่างหรือลาก กก. ข้าม บก. เพื่อทดสอบระบบตรวจสอบชั้นยศ
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* View mode switch */}
              <div className="inline-flex rounded-lg border border-ccib-border bg-[#F8FAFD] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("canvas")}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors",
                    viewMode === "canvas"
                      ? "bg-ccib-navy text-white shadow-xs"
                      : "text-[#475569] hover:text-ccib-navy"
                  )}
                >
                  <Network className="w-3.5 h-3.5" />
                  ผังองค์กร
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors",
                    viewMode === "list"
                      ? "bg-ccib-navy text-white shadow-xs"
                      : "text-[#475569] hover:text-ccib-navy"
                  )}
                >
                  <ListTree className="w-3.5 h-3.5" />
                  รายการต้นไม้
                </button>
              </div>

              {viewMode === "canvas" && (
                <div className="inline-flex items-center rounded-lg border border-ccib-border bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.6, Math.round((z - 0.1) * 10) / 10))}
                    className="p-1.5 hover:bg-gray-100 text-[#475569]"
                    title="ย่อผัง"
                    aria-label="ย่อผัง"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="px-2 text-xs font-mono font-semibold text-ccib-navy tabular-nums">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(1.2, Math.round((z + 0.1) * 10) / 10))}
                    className="p-1.5 hover:bg-gray-100 text-[#475569]"
                    title="ขยายผัง"
                    aria-label="ขยายผัง"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom(1)}
                    className="p-1.5 hover:bg-gray-100 text-[#475569] border-l border-ccib-border"
                    title="รีเซ็ตขนาด 100%"
                    aria-label="รีเซ็ตขนาด"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-ccib-border bg-white hover:bg-[#EEF2FA] text-ccib-navy text-xs font-medium transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                ส่งออก CSV
              </button>
            </div>
          </div>

          {/* Division Quick Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="text-xs text-[#64748B] flex items-center gap-1 shrink-0 mr-1">
              <Filter className="w-3.5 h-3.5" /> กรอง บก.:
            </span>
            <button
              type="button"
              onClick={() => setDivisionFilter("all")}
              className={cn(
                "px-2.5 py-1 rounded-full text-xs font-medium shrink-0 transition-colors",
                divisionFilter === "all"
                  ? "bg-ccib-navy text-white"
                  : "bg-[#EEF2FA] text-ccib-navy hover:bg-[#DCE6F7]"
              )}
            >
              ทุกกองบังคับการ (7 บก.)
            </button>
            {divisions.map((div) => (
              <button
                key={div.id}
                type="button"
                onClick={() => {
                  setDivisionFilter(div.id);
                  setExpandedDivs((prev) => ({ ...prev, [div.id]: true }));
                  setSelectedUnitId(div.id);
                }}
                className={cn(
                  "px-2.5 py-1 rounded-full text-xs font-medium shrink-0 transition-colors",
                  divisionFilter === div.id
                    ? "bg-ccib-navy text-white"
                    : "bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]"
                )}
              >
                {div.shortName}
              </button>
            ))}
          </div>
        </div>

        {/* Main Responsive Split Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* LEFT: Interactive Org Canvas OR Responsive Tree List */}
          <div className="xl:col-span-7 2xl:col-span-8 rounded-xl border border-ccib-border bg-white shadow-xs overflow-hidden">
            {viewMode === "canvas" ? (
              <div className="ccib-canvas-grid overflow-auto max-h-[72vh] lg:max-h-[78vh] p-4 sm:p-6">
                <div
                  className="origin-top-left transition-transform duration-150 min-w-max"
                  style={{ transform: `scale(${zoom})` }}
                >
                  {/* Root Bureau Command Card */}
                  <div className="flex flex-col items-center">
                    <div
                      onClick={() => handleSelectUnit(bureauUnit.id)}
                      className={cn(
                        "w-[340px] sm:w-[420px] rounded-xl border-2 bg-gradient-to-br from-[#1F2D66] via-[#273880] to-[#1C4587] text-white p-4 shadow-lg cursor-pointer transition-all",
                        selectedUnitId === bureauUnit.id
                          ? "border-ccib-gold ring-4 ring-ccib-gold/30"
                          : "border-ccib-gold/60 hover:border-ccib-gold"
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-ccib-gold text-[#1F2D66] text-[10px] font-bold tracking-wide">
                            <Shield className="w-3 h-3" />
                            HEADQUARTERS • บช.สอท.
                          </span>
                          <h3 className="text-base sm:text-lg font-bold mt-1.5 leading-snug">
                            {bureauUnit.shortName} — กองบัญชาการตำรวจสืบสวนสอบสวนอาชญากรรมทางเทคโนโลยี
                          </h3>
                          <p className="text-[11px] text-white/80 mt-0.5 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-ccib-gold shrink-0" />
                            {bureauUnit.location}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t border-white/15 grid grid-cols-4 gap-2 text-center text-xs tabular-nums">
                        <div className="rounded-lg bg-white/10 py-1.5">
                          <div className="font-bold text-sm">{bureauStats.authorized}</div>
                          <div className="text-[10px] text-white/75">อัตราอนุญาต</div>
                        </div>
                        <div className="rounded-lg bg-emerald-400/20 py-1.5">
                          <div className="font-bold text-sm text-emerald-200">{bureauStats.filled}</div>
                          <div className="text-[10px] text-white/80">บรรจุ ({bureauStats.fillRate}%)</div>
                        </div>
                        <div className="rounded-lg bg-amber-400/20 py-1.5">
                          <div className="font-bold text-sm text-ccib-gold">{bureauStats.vacant}</div>
                          <div className="text-[10px] text-white/80">ตำแหน่งว่าง</div>
                        </div>
                        <div className="rounded-lg bg-cyan-400/20 py-1.5">
                          <div className="font-bold text-sm text-[#80DEEA]">{bureauStats.detached}</div>
                          <div className="text-[10px] text-white/80">ช่วยราชการ</div>
                        </div>
                      </div>
                    </div>

                    {/* Vertical Stem */}
                    <div className="w-0.5 h-6 bg-ccib-navy/40" />
                    {/* Horizontal Bus Bar */}
                    <div className="h-0.5 bg-ccib-navy/40 w-[92%] max-w-full" />
                  </div>

                  {/* 7 Divisions Row */}
                  <div className="flex items-start gap-4 pt-5 pb-2">
                    {visibleDivisions.map((div) => {
                      const subUnits = activeSnapshot.units.filter(
                        (u) => u.parentId === div.id
                      );
                      const divCanEdit = canUserMutateDivision(
                        currentPersona,
                        div.id,
                        isSandboxMode ? "SANDBOX" : "PRODUCTION"
                      ).allowed;

                      return (
                        <div key={div.id} className="flex flex-col items-center">
                          <div className="w-0.5 h-4 -mt-5 bg-ccib-navy/40" />
                          <DivisionOrgCard
                            division={div}
                            subUnits={subUnits}
                            selectedUnitId={selectedUnitId}
                            expanded={Boolean(expandedDivs[div.id])}
                            onToggleExpand={(id) =>
                              setExpandedDivs((prev) => ({ ...prev, [id]: !prev[id] }))
                            }
                            onSelectUnit={handleSelectUnit}
                            canReassignSubUnits={currentPersona.role === "bureau_admin"}
                            canEditDivision={divCanEdit}
                            activeDragUnit={activeDragUnit}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* Responsive Compact Tree List (especially sleek on Mobile & Tablet!) */
              <div className="p-3 sm:p-4 space-y-3 max-h-[75vh] overflow-y-auto">
                {/* Bureau row */}
                <button
                  type="button"
                  onClick={() => handleSelectUnit(bureauUnit.id)}
                  className={cn(
                    "w-full text-left rounded-xl p-3.5 border transition-all flex items-center justify-between gap-3",
                    selectedUnitId === bureauUnit.id
                      ? "bg-ccib-navy text-white border-ccib-navy shadow-md"
                      : "bg-[#EEF2FA] text-ccib-navy border-ccib-border hover:border-ccib-navy"
                  )}
                >
                  <div>
                    <div className="font-bold text-sm">{bureauUnit.shortName} — ส่วนบังคับบัญชากองบัญชาการ</div>
                    <div className={cn("text-xs mt-0.5", selectedUnitId === bureauUnit.id ? "text-white/80" : "text-[#475569]")}>
                      {bureauUnit.fullName}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-ccib-gold text-[#1F2D66] text-xs font-bold tabular-nums shrink-0">
                    {bureauStats.filled}/{bureauStats.authorized} ({bureauStats.fillRate}%)
                  </span>
                </button>

                {visibleDivisions.map((div) => {
                  const subUnits = activeSnapshot.units.filter((u) => u.parentId === div.id);
                  const stats = computeUnitStats(div.id, activeSnapshot, true);
                  const isOpen = Boolean(expandedDivs[div.id]);

                  return (
                    <div
                      key={div.id}
                      className="rounded-xl border border-ccib-border bg-white overflow-hidden"
                    >
                      <div className="flex items-center justify-between gap-2 p-3 bg-[#F8FAFD] border-b border-ccib-border">
                        <button
                          type="button"
                          onClick={() => handleSelectUnit(div.id)}
                          className="text-left flex-1 min-w-0"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-ccib-navy">
                              {div.shortName}
                            </span>
                            <span className="text-[11px] text-[#64748B] truncate">
                              {div.jurisdiction}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-[11px] tabular-nums">
                            <span className="text-emerald-700 font-medium">บรรจุ {stats.filled}/{stats.authorized}</span>
                            <span className="text-amber-700 font-medium">ว่าง {stats.vacant}</span>
                            <span className="text-[#006978] font-medium">ช่วยราชการ {stats.detached}</span>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedDivs((prev) => ({ ...prev, [div.id]: !prev[div.id] }))
                          }
                          className="p-2 rounded-lg hover:bg-[#E2E8F0] text-ccib-navy"
                          aria-label="เปิด/ปิดหน่วยย่อย"
                        >
                          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                        </button>
                      </div>

                      {isOpen && (
                        <div className="p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {subUnits.map((sub) => (
                            <DraggableSubUnitRow
                              key={sub.id}
                              unit={sub}
                              isSelected={selectedUnitId === sub.id}
                              canDrag={currentPersona.role === "bureau_admin"}
                              onSelect={() => handleSelectUnit(sub.id)}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Footer Legend */}
            <div className="px-4 py-2.5 bg-[#F8FAFD] border-t border-ccib-border flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> บรรจุจริง (Active)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> ตำแหน่งว่าง (Vacant)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#00BCD4]" /> ช่วยราชการ (Detached)
                </span>
              </div>
              <span className="text-ccib-navy font-medium">
                คลิกหน่วยเพื่อเปิดแผงตำแหน่ง • ลาก กก. วางบน บก. เพื่อย้ายสังกัด
              </span>
            </div>
          </div>

          {/* RIGHT: Unit Inspector + Decoupled Positions + Draggable Transfer Pool */}
          <div
            ref={inspectorRef}
            className={cn(
              "xl:col-span-5 2xl:col-span-4 rounded-xl border border-ccib-border bg-white shadow-xs flex flex-col overflow-hidden scroll-mt-20",
              "xl:sticky xl:top-20 xl:max-h-[82vh]"
            )}
          >
            {/* Selected Unit Header */}
            <div className="p-4 bg-gradient-to-r from-[#273880] to-[#1F2D66] text-white">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded bg-ccib-gold text-[#1F2D66] text-[10px] font-bold font-mono">
                      {selectedUnit.code}
                    </span>
                    <span className="text-[11px] text-white/80">
                      {selectedUnit.level === "bureau"
                        ? "ระดับกองบัญชาการ"
                        : selectedUnit.level === "division"
                        ? "ระดับกองบังคับการ"
                        : selectedUnit.level === "group"
                        ? "ระดับกลุ่มงาน"
                        : "ระดับกองกำกับการ/ฝ่าย"}
                    </span>
                  </div>
                  <h3 className="text-base font-bold mt-1 leading-snug">
                    {selectedUnit.fullName}
                  </h3>
                  <p className="text-xs text-white/80 mt-1 leading-relaxed">
                    {selectedUnit.mission}
                  </p>
                </div>
                {mobileInspectorOpen && (
                  <button
                    type="button"
                    onClick={() => setMobileInspectorOpen(false)}
                    className="xl:hidden p-1.5 rounded-lg bg-white/15 hover:bg-white/25"
                    aria-label="ซ่อนแผงรายละเอียด"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Sub-unit Reassign quick button (for Bureau Admin & Touch devices) */}
              {(selectedUnit.level === "subdivision" || selectedUnit.level === "group") &&
                currentPersona.role === "bureau_admin" && (
                  <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-white/80 flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-ccib-gold" />
                      สังกัด: {unitMap.get(selectedUnit.divisionId)?.shortName}
                    </span>
                    <button
                      type="button"
                      onClick={() => setMoveUnitModal(selectedUnit)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/15 hover:bg-ccib-gold hover:text-[#1F2D66] text-[11px] font-medium transition-colors"
                    >
                      <ArrowRightLeft className="w-3 h-3" />
                      ย้ายสังกัด บก.
                    </button>
                  </div>
                )}

              {!selectedDivPermission.allowed && (
                <div className="mt-2.5 px-2.5 py-1.5 rounded-lg bg-black/25 text-ccib-gold text-[11px] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>{selectedDivPermission.reason}</span>
                </div>
              )}
            </div>

            {/* Tabs inside Inspector: Unit Positions vs Transfer Pool */}
            <div className="grid grid-cols-2 border-b border-ccib-border bg-[#F8FAFD]">
              <button
                type="button"
                onClick={() => setInspectorTab("positions")}
                className={cn(
                  "py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors",
                  inspectorTab === "positions"
                    ? "border-ccib-navy text-ccib-navy bg-white"
                    : "border-transparent text-[#64748B] hover:text-ccib-navy"
                )}
              >
                <UserCheck className="w-3.5 h-3.5" />
                อัตราตำแหน่งหน่วยนี้ ({activeSnapshot.positions.filter((p) => p.unitId === selectedUnit.id).length})
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab("pool")}
                className={cn(
                  "py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors",
                  inspectorTab === "pool"
                    ? "border-ccib-navy text-ccib-navy bg-white"
                    : "border-transparent text-[#64748B] hover:text-ccib-navy"
                )}
              >
                <Users className="w-3.5 h-3.5" />
                คลังกำลังพลรอลง ({activeSnapshot.officers.filter((o) => o.primaryPositionId === null).length})
              </button>
            </div>

            {inspectorTab === "positions" ? (
              <div className="flex-1 flex flex-col min-h-0">
                {/* Status Filter Bar */}
                <div className="p-2.5 border-b border-ccib-border flex flex-wrap items-center gap-1.5 bg-white">
                  {(
                    [
                      ["all", "ทั้งหมด"],
                      ["vacant", "ตำแหน่งว่าง"],
                      ["filled", "บรรจุจริง"],
                      ["detached", "ช่วยราชการ"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPositionFilter(key)}
                      className={cn(
                        "px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors",
                        positionFilter === key
                          ? "bg-ccib-navy text-white"
                          : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]"
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Positions List */}
                <div className="p-3 space-y-2.5 overflow-y-auto flex-1 max-h-[46vh] xl:max-h-none">
                  {selectedUnitPositions.length === 0 ? (
                    <div className="py-8 text-center text-xs text-[#64748B]">
                      ไม่พบอัตราตำแหน่งตามเงื่อนไขที่เลือก
                    </div>
                  ) : (
                    selectedUnitPositions.map((pos) => {
                      const officer = pos.assignedOfficerId
                        ? officerMap.get(pos.assignedOfficerId) ?? null
                        : null;
                      const hostName = pos.detachedToUnitId
                        ? unitMap.get(pos.detachedToUnitId)?.shortName ?? null
                        : null;
                      return (
                        <DroppablePositionSlot
                          key={pos.id}
                          position={pos}
                          officer={officer}
                          detachedHostName={hostName}
                          activeDragOfficer={activeDragOfficer}
                          canEdit={selectedDivPermission.allowed}
                          onQuickFillVacant={(p) => setQuickFillPosition(p)}
                          onQuickAssignOfficer={(o) => setQuickMoveOfficer(o)}
                          onUnassign={unassignOfficer}
                          onOpenDetach={(p) => setDetachModalPos(p)}
                        />
                      );
                    })
                  )}
                </div>

                {/* Persistent Quick Drag Strip for Unassigned Pool on Desktop/Tablet */}
                {unassignedPool.length > 0 && selectedDivPermission.allowed && (
                  <div className="p-3 bg-[#F8FAFD] border-t border-ccib-border">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-semibold text-ccib-navy">
                        ลากกำลังพลจากคลังวางลงตำแหน่งว่างด้านบน ({unassignedPool.length} นาย)
                      </span>
                      <button
                        type="button"
                        onClick={() => setInspectorTab("pool")}
                        className="text-[11px] text-ccib-blue hover:underline font-medium"
                      >
                        ดูทั้งหมด →
                      </button>
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {unassignedPool.slice(0, 6).map((off) => (
                        <div key={off.id} className="w-[215px] shrink-0">
                          <DraggableOfficerCard
                            officer={off}
                            canEdit={selectedDivPermission.allowed}
                            onQuickAssign={(o) => setQuickMoveOfficer(o)}
                            compact
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Transfer Pool Tab */
              <div className="flex-1 flex flex-col min-h-0">
                <div className="p-3 border-b border-ccib-border space-y-2 bg-white">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={poolSearch}
                      onChange={(e) => setPoolSearch(e.target.value)}
                      placeholder="ค้นหาชื่อ, รหัสประจำตัว, ทักษะ..."
                      className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-ccib-border text-xs focus:outline-none focus:ring-2 focus:ring-ccib-navy/25"
                    />
                  </div>
                  <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                    <button
                      type="button"
                      onClick={() => setPoolRankFilter("all")}
                      className={cn(
                        "px-2 py-0.5 rounded text-[11px] font-medium shrink-0",
                        poolRankFilter === "all"
                          ? "bg-ccib-navy text-white"
                          : "bg-[#F1F5F9] text-[#475569]"
                      )}
                    >
                      ทุกชั้นยศ
                    </button>
                    {THAI_POLICE_RANKS.slice(4).map((r) => (
                      <button
                        key={r.code}
                        type="button"
                        onClick={() => setPoolRankFilter(r.code)}
                        className={cn(
                          "px-2 py-0.5 rounded text-[11px] font-medium shrink-0",
                          poolRankFilter === r.code
                            ? "bg-ccib-navy text-white"
                            : "bg-[#F1F5F9] text-[#475569]"
                        )}
                      >
                        {r.code}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 space-y-2.5 overflow-y-auto flex-1 max-h-[54vh] xl:max-h-none">
                  {unassignedPool.length === 0 ? (
                    <div className="py-10 text-center text-xs text-[#64748B]">
                      ไม่พบกำลังพลในคลังตามตัวกรอง
                    </div>
                  ) : (
                    unassignedPool.map((officer) => (
                      <DraggableOfficerCard
                        key={officer.id}
                        officer={officer}
                        canEdit={currentPersona.role !== "viewer"}
                        onQuickAssign={(o) => setQuickMoveOfficer(o)}
                      />
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DragOverlay for crisp floating card during Drag & Drop */}
      <DragOverlay>
        {activeDrag?.kind === "officer" && (
          <div className="w-[260px] rounded-xl border-2 border-ccib-navy bg-white p-3 shadow-2xl">
            <div className="flex items-center gap-2">
              <span
                className="px-1.5 py-0.5 rounded text-[11px] font-semibold text-white"
                style={{ backgroundColor: RANK_META_MAP[activeDrag.officer.rank].badgeColor }}
              >
                {activeDrag.officer.rank}
              </span>
              <span className="font-bold text-sm text-ccib-navy">
                {activeDrag.officer.policeRankPrefix} {activeDrag.officer.firstName}{" "}
                {activeDrag.officer.lastName}
              </span>
            </div>
            <div className="text-[11px] text-[#64748B] mt-1">
              ปล่อยลงในช่องตำแหน่งเพื่อดำเนินการและตรวจสอบชั้นยศ
            </div>
          </div>
        )}
        {activeDrag?.kind === "unit" && (
          <div className="w-[240px] rounded-xl border-2 border-ccib-cyan bg-ccib-navy text-white p-3 shadow-2xl">
            <div className="text-[10px] text-ccib-gold font-mono">{activeDrag.unit.code}</div>
            <div className="font-bold text-sm mt-0.5">{activeDrag.unit.shortName}</div>
            <div className="text-[11px] text-white/80 mt-0.5">
              วางบนกองบังคับการ (บก.) ปลายทางเพื่อย้ายสังกัด
            </div>
          </div>
        )}
      </DragOverlay>

      {/* Modal 1: Quick Fill Vacant Position (Tap-friendly Mobile/Tablet + Desktop) */}
      {quickFillPosition && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-2xl border border-ccib-border overflow-hidden max-h-[85vh] flex flex-col">
            <div className="px-4 py-3.5 bg-ccib-navy text-white flex items-center justify-between">
              <div>
                <div className="text-[11px] text-ccib-gold font-mono">{quickFillPosition.code}</div>
                <h4 className="font-bold text-sm">
                  บรรจุกำลังพล: {quickFillPosition.title} (กรอบอัตรา {quickFillPosition.requiredRank})
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setQuickFillPosition(null)}
                className="p-1 rounded hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-2">
              <p className="text-xs text-[#64748B] mb-2">
                เลือกกำลังพลจากคลังรอลงตำแหน่ง — ระบบจะแสดงผลการตรวจสอบชั้นยศตำรวจไทยอัตโนมัติ
              </p>
              {activeSnapshot.officers
                .filter((o) => o.primaryPositionId === null)
                .map((off) => {
                  const val = validateRankAssignment(off.rank, quickFillPosition.requiredRank);
                  return (
                    <button
                      key={off.id}
                      type="button"
                      onClick={() => {
                        const targetId = quickFillPosition.id;
                        setQuickFillPosition(null);
                        requestAssignOfficer(off.id, targetId);
                      }}
                      className="w-full text-left p-3 rounded-lg border border-ccib-border hover:border-ccib-navy hover:bg-[#F8FAFD] transition-all flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-[#212121]">
                          {off.policeRankPrefix} {off.firstName} {off.lastName}
                        </div>
                        <div className="text-xs text-[#64748B] mt-0.5">
                          ชั้นยศ: <strong>{off.rank}</strong> • {off.skills.join(", ")}
                        </div>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 px-2 py-1 rounded-full text-[11px] font-semibold",
                          val.severity === "valid"
                            ? "bg-emerald-100 text-emerald-800"
                            : val.severity === "warning"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-rose-100 text-rose-800"
                        )}
                      >
                        {val.severity === "valid"
                          ? "ตรงชั้นยศ"
                          : val.severity === "warning"
                          ? "ต่าง 1 ระดับ"
                          : "ไม่ตรงชั้นยศ"}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Quick Assign / Move Officer to any Vacant Position */}
      {quickMoveOfficer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-2xl border border-ccib-border overflow-hidden max-h-[85vh] flex flex-col">
            <div className="px-4 py-3.5 bg-ccib-navy text-white flex items-center justify-between">
              <div>
                <div className="text-[11px] text-ccib-gold">ย้าย / บรรจุกำลังพล (Touch & Quick Transfer)</div>
                <h4 className="font-bold text-sm">
                  {quickMoveOfficer.policeRankPrefix} {quickMoveOfficer.firstName}{" "}
                  {quickMoveOfficer.lastName} ({quickMoveOfficer.rank})
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setQuickMoveOfficer(null)}
                className="p-1 rounded hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-2">
              <p className="text-xs text-[#64748B]">
                เลือกตำแหน่งว่างปลายทางทั่ว บช.สอท. (เรียงตำแหน่งที่ตรงชั้นยศ {quickMoveOfficer.rank} ไว้ด้านบน)
              </p>
              {activeSnapshot.positions
                .filter((p) => p.assignedOfficerId === null)
                .sort((a, b) => {
                  const va = Math.abs(
                    validateRankAssignment(quickMoveOfficer.rank, a.requiredRank).rankDiff
                  );
                  const vb = Math.abs(
                    validateRankAssignment(quickMoveOfficer.rank, b.requiredRank).rankDiff
                  );
                  return va - vb;
                })
                .map((pos) => {
                  const unit = unitMap.get(pos.unitId);
                  const div = unit ? unitMap.get(unit.divisionId) : null;
                  const val = validateRankAssignment(quickMoveOfficer.rank, pos.requiredRank);
                  return (
                    <button
                      key={pos.id}
                      type="button"
                      onClick={() => {
                        const offId = quickMoveOfficer.id;
                        setQuickMoveOfficer(null);
                        requestAssignOfficer(offId, pos.id);
                      }}
                      className="w-full text-left p-3 rounded-lg border border-ccib-border hover:border-ccib-navy hover:bg-[#F8FAFD] transition-all flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs text-ccib-navy font-semibold">
                          {div?.shortName} › {unit?.shortName}
                        </div>
                        <div className="font-semibold text-sm text-[#212121] mt-0.5">
                          {pos.title}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          รหัส {pos.code} • กรอบอัตรา {pos.requiredRank}
                        </div>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 px-2 py-1 rounded-full text-[11px] font-semibold",
                          val.severity === "valid"
                            ? "bg-emerald-100 text-emerald-800"
                            : val.severity === "warning"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-rose-100 text-rose-800"
                        )}
                      >
                        {val.severity === "valid"
                          ? "ตรงชั้นยศ"
                          : val.severity === "warning"
                          ? "ต่าง 1 ระดับ"
                          : "เตือนชั้นยศ"}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: Detached Duty (ช่วยราชการ) */}
      {detachModalPos && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-2xl border border-ccib-border overflow-hidden">
            <div className="px-4 py-3.5 bg-[#006978] text-white flex items-center justify-between">
              <div>
                <div className="text-[11px] text-[#B2EBF2]">จัดการสถานะช่วยราชการ (Detached Duty)</div>
                <h4 className="font-bold text-sm">{detachModalPos.title}</h4>
              </div>
              <button
                type="button"
                onClick={() => setDetachModalPos(null)}
                className="p-1 rounded hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <p className="text-xs text-[#475569] leading-relaxed">
                การสั่งช่วยราชการจะยังคง <strong>อัตราตำแหน่งต้นสังกัดเดิม</strong> ไว้อย่างครบถ้วน (Decoupled Position vs Personnel) แต่ระบุหน่วยปฏิบัติราชการชั่วคราวให้ระบบนับกำลังพลปฏิบัติจริงได้แม่นยำ
              </p>
              {detachModalPos.detachedToUnitId && (
                <button
                  type="button"
                  onClick={() => {
                    toggleDetachedDuty(detachModalPos.id, null);
                    setDetachModalPos(null);
                  }}
                  className="w-full py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                >
                  ยกเลิกคำสั่งช่วยราชการ — กลับประจำต้นสังกัด (Active)
                </button>
              )}
              <div className="text-xs font-semibold text-ccib-navy">
                เลือกหน่วยปลายทางที่ให้ไปช่วยราชการ:
              </div>
              <div className="max-h-56 overflow-y-auto space-y-1.5">
                {activeSnapshot.units
                  .filter((u) => u.id !== detachModalPos.unitId && u.level !== "bureau")
                  .map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        toggleDetachedDuty(detachModalPos.id, u.id);
                        setDetachModalPos(null);
                      }}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors flex items-center justify-between",
                        detachModalPos.detachedToUnitId === u.id
                          ? "border-ccib-cyan bg-[#E0F7FA] text-[#006064] font-semibold"
                          : "border-gray-200 hover:border-ccib-navy hover:bg-[#F8FAFD]"
                      )}
                    >
                      <span>{u.fullName}</span>
                      <span className="text-[10px] font-mono text-[#64748B]">{u.code}</span>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal 4: Reassign Sub-unit to another Division */}
      {moveUnitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-2xl border border-ccib-border overflow-hidden">
            <div className="px-4 py-3.5 bg-ccib-navy text-white flex items-center justify-between">
              <div>
                <div className="text-[11px] text-ccib-gold">ปรับสายการบังคับบัญชา (Reassign Sub-unit)</div>
                <h4 className="font-bold text-sm">{moveUnitModal.fullName}</h4>
              </div>
              <button
                type="button"
                onClick={() => setMoveUnitModal(null)}
                className="p-1 rounded hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-2">
              <p className="text-xs text-[#475569] mb-2">
                เลือกกองบังคับการ (บก.) ปลายทางที่ต้องการโอนย้ายหน่วยงานนี้เข้าสังกัด:
              </p>
              {divisions
                .filter((d) => d.id !== moveUnitModal.divisionId)
                .map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      reassignSubUnit(moveUnitModal.id, d.id);
                      setExpandedDivs((prev) => ({ ...prev, [d.id]: true }));
                      setMoveUnitModal(null);
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-lg border border-ccib-border hover:border-ccib-navy hover:bg-[#EEF2FA] transition-colors flex items-center justify-between"
                  >
                    <div>
                      <div className="font-semibold text-sm text-ccib-navy">{d.shortName}</div>
                      <div className="text-[11px] text-[#64748B]">{d.jurisdiction}</div>
                    </div>
                    <ArrowRightLeft className="w-4 h-4 text-ccib-navy" />
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </DndContext>
  );
}
