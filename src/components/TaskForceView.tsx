"use client";

import React, { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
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
  CheckCircle2,
  Crown,
  GripVertical,
  Lock,
  Plus,
  Search,
  Shield,
  Sparkles,
  Target,
  UserMinus,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useCCIB } from "@/context/CCIBStore";
import { ALL_SKILL_TAGS, RANK_META_MAP } from "@/lib/rankValidation";
import type { Officer, SkillTag, TaskForce } from "@/types/ccib";
import { cn } from "@/lib/utils";

function DraggableTalentCard({
  officer,
  homeDivisionName,
  homeUnitName,
  isMember,
  canEdit,
  onToggle,
}: {
  officer: Officer;
  homeDivisionName: string;
  homeUnitName: string;
  isMember: boolean;
  canEdit: boolean;
  onToggle: () => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `tf-drag-${officer.id}`,
    disabled: !canEdit || isMember,
    data: { officer },
  });

  const rankMeta = RANK_META_MAP[officer.rank];

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "rounded-xl border p-3 bg-white transition-all",
        isDragging
          ? "opacity-40 ring-2 ring-ccib-cyan"
          : isMember
          ? "border-emerald-300 bg-emerald-50/40"
          : "border-ccib-border hover:border-ccib-navy/50 hover:shadow-xs"
      )}
    >
      <div className="flex items-start gap-2">
        {canEdit && !isMember && (
          <button
            type="button"
            {...listeners}
            {...attributes}
            className="mt-0.5 p-1 -ml-1 rounded text-[#94A3B8] hover:text-ccib-navy cursor-grab active:cursor-grabbing touch-none shrink-0"
            title="ลากเข้าสู่ชุดเฉพาะกิจ"
          >
            <GripVertical className="w-4 h-4" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="px-1.5 py-0.5 rounded text-[10px] font-semibold text-white shrink-0"
                style={{ backgroundColor: rankMeta.badgeColor }}
              >
                {officer.rank}
              </span>
              <span className="font-semibold text-sm text-[#212121] truncate">
                {officer.policeRankPrefix} {officer.firstName} {officer.lastName}
              </span>
            </div>
            <button
              type="button"
              disabled={!canEdit}
              onClick={onToggle}
              className={cn(
                "shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors disabled:opacity-45",
                isMember
                  ? "bg-rose-50 text-rose-700 hover:bg-rose-100"
                  : "bg-ccib-navy text-white hover:bg-ccib-navy-dark"
              )}
            >
              {isMember ? (
                <>
                  <UserMinus className="w-3.5 h-3.5" /> ถอดออก
                </>
              ) : (
                <>
                  <UserPlus className="w-3.5 h-3.5" /> เพิ่ม
                </>
              )}
            </button>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-[#64748B]">
            <span className="font-medium text-ccib-navy">
              {homeDivisionName} › {homeUnitName}
            </span>
            <span>ภาระคดี: {officer.activeCaseLoad} คดี</span>
          </div>

          <div className="mt-2 flex flex-wrap gap-1">
            {officer.skills.map((sk) => {
              const meta = ALL_SKILL_TAGS.find((t) => t.tag === sk);
              return (
                <span
                  key={sk}
                  className={cn(
                    "px-2 py-0.5 rounded-full text-[10px] font-medium border",
                    meta?.colorClass ?? "bg-gray-100 text-gray-700 border-gray-200"
                  )}
                >
                  {sk}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function DroppableRosterPanel({
  taskForce,
  members,
  getHomeDivision,
  getHomeUnit,
  canEdit,
  onRemove,
  onSetLead,
}: {
  taskForce: TaskForce;
  members: Officer[];
  getHomeDivision: (o: Officer) => string;
  getHomeUnit: (o: Officer) => string;
  canEdit: boolean;
  onRemove: (officerId: string) => void;
  onSetLead: (officerId: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `tf-roster-${taskForce.id}`,
    disabled: !canEdit,
  });

  // Compute division diversity
  const divisionBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of members) {
      const div = getHomeDivision(m);
      counts.set(div, (counts.get(div) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [getHomeDivision, members]);

  // Skill coverage
  const coveredSkills = useMemo(() => {
    const set = new Set<SkillTag>();
    for (const m of members) {
      for (const s of m.skills) set.add(s);
    }
    return set;
  }, [members]);

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "rounded-xl border bg-white shadow-xs overflow-hidden transition-all",
        isOver
          ? "border-ccib-cyan ring-2 ring-ccib-cyan/50 bg-[#F0FAFC]"
          : "border-ccib-border"
      )}
    >
      {/* Header */}
      <div className="p-4 bg-gradient-to-r from-[#273880] to-[#1C4587] text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-ccib-gold text-[#1F2D66] text-[10px] font-bold font-mono">
              {taskForce.code}
            </span>
            <span
              className={cn(
                "px-2 py-0.5 rounded text-[10px] font-semibold uppercase",
                taskForce.priority === "critical"
                  ? "bg-rose-500 text-white"
                  : taskForce.priority === "high"
                  ? "bg-amber-400 text-[#1F2D66]"
                  : "bg-white/20 text-white"
              )}
            >
              {taskForce.priority === "critical"
                ? "เร่งด่วนสูงสุด"
                : taskForce.priority === "high"
                ? "ภารกิจสำคัญ"
                : "มาตรฐาน"}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-100 text-[11px] font-medium">
            <Shield className="w-3 h-3" />
            ไม่กระทบโครงสร้างหลัก (Non-destructive)
          </span>
        </div>

        <h3 className="text-base sm:text-lg font-bold mt-2">{taskForce.name}</h3>
        <p className="text-xs text-white/85 mt-1 leading-relaxed">
          {taskForce.mission}
        </p>

        {/* Cross-division composition & Target cases */}
        <div className="mt-3 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-white/75">บูรณาการข้าม บก.:</span>
            {divisionBreakdown.length === 0 ? (
              <span className="text-white/60">ยังไม่มีสมาชิก</span>
            ) : (
              divisionBreakdown.map(([divName, count]) => (
                <span
                  key={divName}
                  className="px-2 py-0.5 rounded bg-white/15 text-white font-medium text-[11px]"
                >
                  {divName} ({count})
                </span>
              ))
            )}
          </div>
          <span className="font-semibold text-ccib-gold tabular-nums">
            เป้าหมาย {taskForce.targetCases} คดี • สมาชิก {members.length} นาย
          </span>
        </div>
      </div>

      {/* Required Skills Coverage */}
      <div className="px-4 py-3 bg-[#F8FAFD] border-b border-ccib-border">
        <div className="text-xs font-semibold text-ccib-navy mb-1.5">
          ความครอบคลุมทักษะเฉพาะทางที่ภารกิจต้องการ:
        </div>
        <div className="flex flex-wrap gap-1.5">
          {taskForce.requiredSkills.map((sk) => {
            const covered = coveredSkills.has(sk);
            return (
              <span
                key={sk}
                className={cn(
                  "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border",
                  covered
                    ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                    : "bg-amber-50 text-amber-800 border-amber-300"
                )}
              >
                <CheckCircle2
                  className={cn(
                    "w-3.5 h-3.5",
                    covered ? "text-emerald-600" : "text-amber-500 opacity-40"
                  )}
                />
                {sk} {covered ? "✓" : "(ยังขาดทักษะนี้)"}
              </span>
            );
          })}
        </div>
      </div>

      {/* Drop Zone Indicator */}
      {isOver && (
        <div className="mx-4 mt-3 px-3 py-2 rounded-lg bg-ccib-cyan/15 border border-ccib-cyan text-[#006064] text-xs font-semibold text-center">
          ปล่อยเพื่อเพิ่มกำลังพลเข้าสู่ชุดเฉพาะกิจ (โดยคงอัตราตำแหน่งต้นสังกัดเดิม)
        </div>
      )}

      {/* Member Cards */}
      <div className="p-4 space-y-2.5">
        {members.length === 0 ? (
          <div className="py-8 text-center rounded-xl border-2 border-dashed border-ccib-border text-xs text-[#64748B]">
            ลากกำลังพลจากด้านขวามาวางที่นี่ หรือกดปุ่ม &quot;+ เพิ่ม&quot; เพื่อจัดตั้งทีม
          </div>
        ) : (
          members.map((member) => {
            const isLead = taskForce.leadOfficerId === member.id;
            return (
              <div
                key={member.id}
                className={cn(
                  "rounded-lg border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5",
                  isLead
                    ? "border-ccib-gold bg-[#FEF7DC]/45"
                    : "border-ccib-border bg-[#FAFBFD]"
                )}
              >
                <div className="min-w-0">
                  <div className="flex items-center flex-wrap gap-1.5">
                    {isLead && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-ccib-gold text-[#1F2D66] text-[10px] font-bold">
                        <Crown className="w-3 h-3" /> หัวหน้าชุด
                      </span>
                    )}
                    <span
                      className="px-1.5 py-0.5 rounded text-[10px] font-semibold text-white"
                      style={{ backgroundColor: RANK_META_MAP[member.rank].badgeColor }}
                    >
                      {member.rank}
                    </span>
                    <span className="font-semibold text-sm text-[#212121]">
                      {member.policeRankPrefix} {member.firstName} {member.lastName}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#64748B] mt-0.5">
                    ต้นสังกัดหลัก:{" "}
                    <strong className="text-ccib-navy">
                      {getHomeDivision(member)} › {getHomeUnit(member)}
                    </strong>{" "}
                    • {member.skills.join(", ")}
                  </div>
                </div>

                {canEdit && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    {!isLead && (
                      <button
                        type="button"
                        onClick={() => onSetLead(member.id)}
                        className="px-2 py-1 rounded text-[11px] font-medium bg-[#FEF7DC] text-[#926204] hover:bg-ccib-gold transition-colors"
                      >
                        ตั้งเป็นหัวหน้าชุด
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onRemove(member.id)}
                      className="p-1.5 rounded text-rose-600 hover:bg-rose-50 transition-colors"
                      title="ถอดออกจากชุดเฉพาะกิจ"
                      aria-label="ถอดออกจากชุดเฉพาะกิจ"
                    >
                      <UserMinus className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function TaskForceView() {
  const {
    productionSnapshot,
    taskForces,
    currentPersona,
    createTaskForce,
    toggleTaskForceMember,
    setTaskForceLead,
  } = useCCIB();

  const [selectedTfId, setSelectedTfId] = useState<string>(taskForces[0]?.id ?? "");
  const [selectedSkills, setSelectedSkills] = useState<SkillTag[]>([]);
  const [divFilter, setDivFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [draggingOfficer, setDraggingOfficer] = useState<Officer | null>(null);

  // New Task Force form state
  const [newName, setNewName] = useState("");
  const [newMission, setNewMission] = useState("");
  const [newPriority, setNewPriority] = useState<TaskForce["priority"]>("high");
  const [newTargetCases, setNewTargetCases] = useState(100);
  const [newSkills, setNewSkills] = useState<SkillTag[]>([
    "Digital Forensics",
    "Crypto Tracing",
  ]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } })
  );

  const canEdit = currentPersona.role !== "viewer";
  const selectedTf =
    taskForces.find((t) => t.id === selectedTfId) ?? taskForces[0] ?? null;

  const divisions = useMemo(
    () => productionSnapshot.units.filter((u) => u.level === "division"),
    [productionSnapshot.units]
  );

  const unitMap = useMemo(() => {
    const map = new Map<string, (typeof productionSnapshot.units)[number]>();
    for (const u of productionSnapshot.units) map.set(u.id, u);
    return map;
  }, [productionSnapshot.units]);

  const posMap = useMemo(() => {
    const map = new Map<string, (typeof productionSnapshot.positions)[number]>();
    for (const p of productionSnapshot.positions) map.set(p.id, p);
    return map;
  }, [productionSnapshot.positions]);

  const getHomeUnitObj = (officer: Officer) => {
    if (!officer.primaryPositionId) return null;
    const pos = posMap.get(officer.primaryPositionId);
    if (!pos) return null;
    return unitMap.get(pos.unitId) ?? null;
  };

  const getHomeDivision = (officer: Officer) => {
    const unit = getHomeUnitObj(officer);
    if (!unit) return "คลังกำลังพล";
    return unitMap.get(unit.divisionId)?.shortName ?? unit.shortName;
  };

  const getHomeUnit = (officer: Officer) => {
    const unit = getHomeUnitObj(officer);
    return unit?.shortName ?? "รอลงตำแหน่ง";
  };

  const filteredOfficers = useMemo(() => {
    return productionSnapshot.officers.filter((o) => {
      if (selectedSkills.length > 0) {
        const hasAll = selectedSkills.every((sk) => o.skills.includes(sk));
        if (!hasAll) return false;
      }
      if (divFilter !== "all") {
        const unit = getHomeUnitObj(o);
        if (!unit || unit.divisionId !== divFilter) return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay =
          `${o.policeRankPrefix} ${o.firstName} ${o.lastName} ${o.rank} ${o.badgeNumber} ${o.skills.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [divFilter, productionSnapshot.officers, search, selectedSkills]);

  const members = useMemo(() => {
    if (!selectedTf) return [];
    const officerMap = new Map(productionSnapshot.officers.map((o) => [o.id, o]));
    return selectedTf.memberOfficerIds
      .map((id) => officerMap.get(id))
      .filter((o): o is Officer => Boolean(o));
  }, [productionSnapshot.officers, selectedTf]);

  const handleDragStart = (event: DragStartEvent) => {
    const off = (event.active.data.current as { officer?: Officer } | undefined)?.officer;
    if (off) setDraggingOfficer(off);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setDraggingOfficer(null);
    if (!event.over || !selectedTf) return;
    const off = (event.active.data.current as { officer?: Officer } | undefined)?.officer;
    if (off && !selectedTf.memberOfficerIds.includes(off.id)) {
      toggleTaskForceMember(selectedTf.id, off.id);
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createTaskForce({
      name: newName.trim(),
      mission:
        newMission.trim() ||
        "ชุดปฏิบัติการเฉพาะกิจบูรณาการสืบสวนสอบสวนอาชญากรรมทางเทคโนโลยีข้ามกองบังคับการ",
      priority: newPriority,
      requiredSkills: newSkills.length > 0 ? newSkills : ["OSINT"],
      memberOfficerIds: [],
      targetCases: Number(newTargetCases) || 50,
    });
    setNewName("");
    setNewMission("");
    setShowCreateModal(false);
  };

  const toggleFilterSkill = (tag: SkillTag) => {
    setSelectedSkills((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="space-y-4">
        {/* Header Bar */}
        <div className="rounded-xl bg-white border border-ccib-border p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-ccib-navy flex items-center gap-2">
              <Target className="w-5 h-5 text-ccib-cyan" />
              จัดตั้งชุดปฏิบัติการเฉพาะกิจข้ามกองบังคับการ (Task Force Builder)
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              คัดกรองกำลังพลผู้เชี่ยวชาญด้วย Skill Tags จากทั้ง 7 กองบังคับการ เพื่อจัดทีมเฉพาะกิจโดย{" "}
              <strong className="text-ccib-navy">ไม่เปลี่ยนแปลงอัตราตำแหน่งต้นสังกัดหลัก</strong>
            </p>
          </div>
          <button
            type="button"
            disabled={!canEdit}
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-ccib-navy hover:bg-ccib-navy-dark text-white text-xs font-semibold transition-colors disabled:opacity-45 shrink-0"
          >
            {canEdit ? <Plus className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
            สร้างชุดเฉพาะกิจใหม่
          </button>
        </div>

        {/* Task Force Selector Pills */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {taskForces.map((tf) => {
            const active = selectedTf?.id === tf.id;
            return (
              <button
                key={tf.id}
                type="button"
                onClick={() => setSelectedTfId(tf.id)}
                className={cn(
                  "text-left rounded-xl border p-3.5 transition-all",
                  active
                    ? "border-ccib-navy bg-[#EEF2FA] ring-2 ring-ccib-navy/20 shadow-xs"
                    : "border-ccib-border bg-white hover:border-ccib-navy/40"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-ccib-navy text-ccib-gold">
                    {tf.code}
                  </span>
                  <span className="text-xs font-semibold text-ccib-navy tabular-nums flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {tf.memberOfficerIds.length} นาย
                  </span>
                </div>
                <div className="font-bold text-sm text-[#212121] mt-2 line-clamp-1">
                  {tf.name}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {tf.requiredSkills.map((sk) => (
                    <span
                      key={sk}
                      className="px-1.5 py-0.5 rounded bg-white border border-ccib-border text-[10px] text-[#475569]"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Split Workspace: Roster (Left) + Cross-Division Talent Finder (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-6">
            {selectedTf && (
              <DroppableRosterPanel
                taskForce={selectedTf}
                members={members}
                getHomeDivision={getHomeDivision}
                getHomeUnit={getHomeUnit}
                canEdit={canEdit}
                onRemove={(offId) => toggleTaskForceMember(selectedTf.id, offId)}
                onSetLead={(offId) => setTaskForceLead(selectedTf.id, offId)}
              />
            )}
          </div>

          {/* Right: Skill-Filtered Cross-Division Officer Pool */}
          <div className="lg:col-span-6 rounded-xl border border-ccib-border bg-white shadow-xs overflow-hidden">
            <div className="p-4 border-b border-ccib-border space-y-3 bg-[#F8FAFD]">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-sm text-ccib-navy flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-ccib-cyan" />
                  คัดกรองกำลังพลผู้เชี่ยวชาญข้าม บก. ({filteredOfficers.length} นาย)
                </h3>
                {selectedSkills.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedSkills([])}
                    className="text-xs text-ccib-blue hover:underline font-medium"
                  >
                    ล้างตัวกรองทักษะ
                  </button>
                )}
              </div>

              {/* Skill Tag Chips */}
              <div className="flex flex-wrap gap-1.5">
                {ALL_SKILL_TAGS.map(({ tag, labelThai }) => {
                  const active = selectedSkills.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleFilterSkill(tag)}
                      className={cn(
                        "px-2.5 py-1 rounded-full text-xs font-medium border transition-colors",
                        active
                          ? "bg-ccib-navy text-white border-ccib-navy shadow-xs"
                          : "bg-white text-[#334155] border-ccib-border hover:border-ccib-navy/50"
                      )}
                      title={labelThai}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>

              {/* Search + Division Select */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="ค้นหาชื่อ, ชั้นยศ, รหัส..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-ccib-border bg-white text-xs focus:outline-none focus:ring-2 focus:ring-ccib-navy/25"
                  />
                </div>
                <select
                  value={divFilter}
                  onChange={(e) => setDivFilter(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-ccib-border bg-white text-xs text-[#212121] focus:outline-none focus:ring-2 focus:ring-ccib-navy/25"
                  aria-label="กรองตามกองบังคับการ"
                >
                  <option value="all">ทุกกองบังคับการ (บก.อก., บก.ตอท., บก.สอท. 1–5)</option>
                  {divisions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.shortName} — {d.jurisdiction ?? d.location}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-3 space-y-2.5 max-h-[60vh] overflow-y-auto">
              {filteredOfficers.slice(0, 35).map((off) => (
                <DraggableTalentCard
                  key={off.id}
                  officer={off}
                  homeDivisionName={getHomeDivision(off)}
                  homeUnitName={getHomeUnit(off)}
                  isMember={Boolean(selectedTf?.memberOfficerIds.includes(off.id))}
                  canEdit={canEdit}
                  onToggle={() => {
                    if (selectedTf) toggleTaskForceMember(selectedTf.id, off.id);
                  }}
                />
              ))}
              {filteredOfficers.length === 0 && (
                <div className="py-10 text-center text-xs text-[#64748B]">
                  ไม่พบกำลังพลที่ตรงกับชุด Skill Tags ที่เลือก
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <DragOverlay>
        {draggingOfficer && (
          <div className="w-[250px] rounded-xl border-2 border-ccib-navy bg-white p-3 shadow-xl">
            <div className="font-bold text-sm text-ccib-navy">
              {draggingOfficer.policeRankPrefix} {draggingOfficer.firstName}{" "}
              {draggingOfficer.lastName}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">
              วางลงในกล่องชุดเฉพาะกิจด้านซ้าย
            </div>
          </div>
        )}
      </DragOverlay>

      {/* Create Task Force Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-2xl border border-ccib-border overflow-hidden">
            <div className="px-5 py-3.5 bg-ccib-navy text-white flex items-center justify-between">
              <h4 className="font-bold text-sm">จัดตั้งชุดปฏิบัติการเฉพาะกิจใหม่</h4>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#212121] mb-1">
                  ชื่อชุดปฏิบัติการเฉพาะกิจ *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="เช่น ชุดเฉพาะกิจสืบสวนขบวนการหลอกลงทุน AI Deepfake"
                  className="w-full rounded-lg border border-ccib-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ccib-navy/25"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#212121] mb-1">
                  ภารกิจและเป้าหมายหลัก
                </label>
                <textarea
                  rows={2}
                  value={newMission}
                  onChange={(e) => setNewMission(e.target.value)}
                  placeholder="อธิบายขอบเขตภารกิจและผลลัพธ์ที่ต้องการ..."
                  className="w-full rounded-lg border border-ccib-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ccib-navy/25"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#212121] mb-1">
                    ระดับความเร่งด่วน
                  </label>
                  <select
                    value={newPriority}
                    onChange={(e) =>
                      setNewPriority(e.target.value as TaskForce["priority"])
                    }
                    className="w-full rounded-lg border border-ccib-border px-3 py-2 text-sm"
                  >
                    <option value="critical">เร่งด่วนสูงสุด (Critical)</option>
                    <option value="high">ภารกิจสำคัญ (High)</option>
                    <option value="standard">มาตรฐาน (Standard)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#212121] mb-1">
                    จำนวนคดีเป้าหมาย
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={9999}
                    value={newTargetCases}
                    onChange={(e) => setNewTargetCases(Number(e.target.value))}
                    className="w-full rounded-lg border border-ccib-border px-3 py-2 text-sm tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#212121] mb-1.5">
                  ทักษะเฉพาะทางที่ต้องการ (Skill Tags)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_SKILL_TAGS.map(({ tag }) => {
                    const checked = newSkills.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          setNewSkills((prev) =>
                            checked ? prev.filter((x) => x !== tag) : [...prev, tag]
                          )
                        }
                        className={cn(
                          "px-2.5 py-1 rounded-full text-xs font-medium border",
                          checked
                            ? "bg-ccib-navy text-white border-ccib-navy"
                            : "bg-white text-[#475569] border-ccib-border"
                        )}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-ccib-border">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg border border-ccib-border text-xs font-medium text-[#374151] hover:bg-gray-50"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-ccib-navy hover:bg-ccib-navy-dark text-white text-xs font-semibold"
                >
                  จัดตั้งชุดเฉพาะกิจ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DndContext>
  );
}
