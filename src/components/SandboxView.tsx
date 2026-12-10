"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  GitCompareArrows,
  Lock,
  Network,
  Plus,
  Rocket,
  Trash2,
  X,
} from "lucide-react";
import { useCCIB } from "@/context/CCIBStore";
import { computeSandboxDiff } from "@/lib/analytics";
import { cn, formatThaiDateTime } from "@/lib/utils";

export function SandboxView() {
  const {
    sandboxDrafts,
    activeSandboxId,
    setActiveSandboxId,
    setActiveTab,
    currentPersona,
    createSandboxDraft,
    commitSandboxDraft,
    discardSandboxDraft,
  } = useCCIB();

  const [selectedDraftId, setSelectedDraftId] = useState<string>(
    activeSandboxId ?? sandboxDrafts[0]?.id ?? ""
  );
  const [showNewModal, setShowNewModal] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftDesc, setDraftDesc] = useState("");
  const [confirmCommitId, setConfirmCommitId] = useState<string | null>(null);

  const inspectedDraft = useMemo(
    () =>
      sandboxDrafts.find((d) => d.id === selectedDraftId) ??
      sandboxDrafts[0] ??
      null,
    [sandboxDrafts, selectedDraftId]
  );

  const diff = useMemo(() => {
    if (!inspectedDraft) return null;
    return computeSandboxDiff(
      inspectedDraft.baseSnapshot,
      inspectedDraft.workingSnapshot
    );
  }, [inspectedDraft]);

  const canCreate = currentPersona.role !== "viewer";
  const canCommit = currentPersona.role === "bureau_admin";

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createSandboxDraft(draftName, draftDesc);
    setDraftName("");
    setDraftDesc("");
    setShowNewModal(false);
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="rounded-xl bg-white border border-ccib-border p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ccib-navy flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-[#D97706]" />
            โหมดจำลองการแต่งตั้งโยกย้าย (Sandbox / Simulation Mode)
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            สร้าง Draft Snapshot เพื่อทดลองโยกย้ายกำลังพลและปรับโครงสร้างหน่วย เปรียบเทียบอัตรากำลัง{" "}
            <strong className="text-[#212121]">ก่อน–หลัง (Before vs. After)</strong>{" "}
            ก่อนอนุมัติบังคับใช้ขึ้น Production
          </p>
        </div>

        <button
          type="button"
          disabled={!canCreate}
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-ccib-navy hover:bg-ccib-navy-dark text-white text-xs font-semibold transition-colors disabled:opacity-45 shrink-0"
        >
          {canCreate ? <Plus className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
          สร้างร่างจำลองใหม่ (New Draft)
        </button>
      </div>

      {/* Draft Cards List */}
      {sandboxDrafts.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-ccib-border bg-white p-10 text-center space-y-3">
          <FlaskConical className="w-10 h-10 text-ccib-navy/40 mx-auto" />
          <div className="font-semibold text-ccib-navy">ยังไม่มีร่างจำลอง Sandbox</div>
          <p className="text-xs text-[#64748B] max-w-md mx-auto">
            กดปุ่ม &quot;สร้างร่างจำลองใหม่&quot; เพื่อคัดลอกสถานะ Production ปัจจุบันมาจำลองการโยกย้ายประจำปีได้อย่างปลอดภัย
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left: Draft Selector List */}
          <div className="lg:col-span-4 space-y-3">
            {sandboxDrafts.map((draft) => {
              const isSelected = inspectedDraft?.id === draft.id;
              const isActiveEditing = activeSandboxId === draft.id;
              return (
                <div
                  key={draft.id}
                  onClick={() => setSelectedDraftId(draft.id)}
                  className={cn(
                    "rounded-xl border p-4 cursor-pointer transition-all bg-white",
                    isSelected
                      ? "border-ccib-navy ring-2 ring-ccib-navy/20 shadow-sm"
                      : "border-ccib-border hover:border-ccib-navy/45"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
                        isActiveEditing
                          ? "bg-amber-100 text-amber-900 border border-amber-300"
                          : "bg-[#EEF2FA] text-ccib-navy"
                      )}
                    >
                      {isActiveEditing ? "กำลังจำลองอยู่ (Active)" : "Draft Snapshot"}
                    </span>
                    <span className="text-[11px] font-semibold text-ccib-navy tabular-nums">
                      {draft.mutationCount} รายการปรับปรุง
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-[#212121] mt-2 leading-snug">
                    {draft.name}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1 line-clamp-2">
                    {draft.description}
                  </p>
                  <div className="mt-2.5 pt-2.5 border-t border-gray-100 text-[11px] text-[#64748B] space-y-0.5">
                    <div>สร้างโดย: {draft.createdBy}</div>
                    <div>อัปเดตล่าสุด: {formatThaiDateTime(draft.updatedAt)}</div>
                  </div>

                  {/* Quick Actions */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveSandboxId(draft.id);
                        setActiveTab("org-chart");
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-ccib-navy hover:bg-ccib-navy-dark text-white text-xs font-medium transition-colors"
                    >
                      <Network className="w-3.5 h-3.5" />
                      แก้ไขในผังองค์กร
                    </button>
                    {canCreate && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          discardSandboxDraft(draft.id);
                        }}
                        className="p-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 transition-colors"
                        title="ยกเลิกร่างจำลองนี้"
                        aria-label="ยกเลิกร่างจำลองนี้"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Before vs. After Comparison & Commit Workflow */}
          {inspectedDraft && diff && (
            <div className="lg:col-span-8 space-y-4">
              {/* Comparison Card */}
              <div className="rounded-xl border border-ccib-border bg-white shadow-xs overflow-hidden">
                <div className="p-4 bg-gradient-to-r from-[#273880] to-[#1F2D66] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-ccib-gold font-display uppercase tracking-wider flex items-center gap-1.5">
                      <GitCompareArrows className="w-3.5 h-3.5" />
                      Before vs. After Manpower Quota Comparison
                    </div>
                    <h3 className="text-base font-bold mt-0.5">{inspectedDraft.name}</h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {activeSandboxId === inspectedDraft.id ? (
                      <button
                        type="button"
                        onClick={() => setActiveSandboxId(null)}
                        className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-medium transition-colors"
                      >
                        สลับกลับ Production
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveSandboxId(inspectedDraft.id)}
                        className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#1F2D66] text-xs font-bold transition-colors"
                      >
                        เปิดใช้งาน Sandbox นี้
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={!canCommit}
                      onClick={() => setConfirmCommitId(inspectedDraft.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-colors disabled:opacity-45"
                      title={
                        canCommit
                          ? "อนุมัติและบังคับใช้ขึ้นระบบจริง"
                          : "เฉพาะ Bureau Admin เท่านั้นที่อนุมัติขึ้น Production ได้"
                      }
                    >
                      {canCommit ? (
                        <Rocket className="w-3.5 h-3.5" />
                      ) : (
                        <Lock className="w-3.5 h-3.5" />
                      )}
                      Commit ขึ้น Production
                    </button>
                  </div>
                </div>

                {/* Comparison Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F8FAFD] border-b border-ccib-border text-[#475569]">
                        <th className="py-3 px-4 font-semibold">กองบังคับการ</th>
                        <th className="py-3 px-3 font-semibold text-center">อัตราอนุญาต</th>
                        <th className="py-3 px-3 font-semibold text-center">บรรจุ (ก่อน → หลัง)</th>
                        <th className="py-3 px-3 font-semibold text-center">ตำแหน่งว่าง (ก่อน → หลัง)</th>
                        <th className="py-3 px-4 font-semibold">อัตราการครองตำแหน่ง</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 tabular-nums">
                      {diff.divisionComparisons.map((row) => {
                        const changed =
                          row.deltaFilled !== 0 ||
                          row.deltaVacant !== 0 ||
                          row.deltaAuthorized !== 0;
                        return (
                          <tr
                            key={row.divisionId}
                            className={cn(
                              "transition-colors",
                              changed ? "bg-[#FEF7DC]/35" : "hover:bg-[#FAFBFD]"
                            )}
                          >
                            <td className="py-3 px-4 font-bold text-ccib-navy">
                              {row.shortName}
                            </td>
                            <td className="py-3 px-3 text-center font-medium">
                              {row.before.authorized}
                              {row.deltaAuthorized !== 0 && (
                                <span className="ml-1 font-bold text-ccib-blue">
                                  → {row.after.authorized}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-3 text-center">
                              <span className="text-[#64748B]">{row.before.filled}</span>
                              <ArrowRight className="w-3 h-3 inline mx-1 text-[#94A3B8]" />
                              <span className="font-bold text-[#212121]">
                                {row.after.filled}
                              </span>
                              {row.deltaFilled !== 0 && (
                                <span
                                  className={cn(
                                    "ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold",
                                    row.deltaFilled > 0
                                      ? "bg-emerald-100 text-emerald-800"
                                      : "bg-rose-100 text-rose-800"
                                  )}
                                >
                                  {row.deltaFilled > 0
                                    ? `+${row.deltaFilled}`
                                    : row.deltaFilled}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-3 text-center">
                              <span className="text-[#64748B]">{row.before.vacant}</span>
                              <ArrowRight className="w-3 h-3 inline mx-1 text-[#94A3B8]" />
                              <span className="font-bold text-amber-800">
                                {row.after.vacant}
                              </span>
                              {row.deltaVacant !== 0 && (
                                <span
                                  className={cn(
                                    "ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold",
                                    row.deltaVacant < 0
                                      ? "bg-emerald-100 text-emerald-800"
                                      : "bg-amber-100 text-amber-800"
                                  )}
                                >
                                  {row.deltaVacant > 0
                                    ? `+${row.deltaVacant}`
                                    : row.deltaVacant}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-2 rounded-full bg-gray-200 overflow-hidden relative">
                                  <div
                                    className="absolute inset-y-0 left-0 bg-ccib-navy/35 rounded-full"
                                    style={{ width: `${row.before.fillRate}%` }}
                                  />
                                  <div
                                    className="absolute inset-y-0 left-0 bg-ccib-navy rounded-full transition-all"
                                    style={{ width: `${row.after.fillRate}%` }}
                                  />
                                </div>
                                <span className="font-bold text-ccib-navy w-24 text-right">
                                  {row.before.fillRate}% → {row.after.fillRate}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Detailed Mutation Diff List */}
              <div className="rounded-xl border border-ccib-border bg-white shadow-xs overflow-hidden">
                <div className="px-4 py-3 bg-[#F8FAFD] border-b border-ccib-border flex items-center justify-between">
                  <h4 className="font-bold text-sm text-ccib-navy">
                    รายการเปลี่ยนแปลงใน Draft นี้ ({diff.changes.length} รายการ)
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSandboxId(inspectedDraft.id);
                      setActiveTab("org-chart");
                    }}
                    className="text-xs font-semibold text-ccib-blue hover:underline"
                  >
                    + ทดลองลากวางเพิ่มบนผังองค์กร
                  </button>
                </div>

                <div className="p-4 space-y-2.5 max-h-[380px] overflow-y-auto">
                  {diff.changes.length === 0 ? (
                    <div className="py-8 text-center text-xs text-[#64748B]">
                      ยังไม่มีการปรับเปลี่ยนข้อมูลใน Draft นี้ — กด &quot;แก้ไขในผังองค์กร&quot; เพื่อจำลองการลากวางกำลังพล
                    </div>
                  ) : (
                    diff.changes.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg border border-ccib-border p-3 bg-[#FAFBFD] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded bg-[#EEF2FA] text-ccib-navy text-[10px] font-bold">
                              {item.divisionName}
                            </span>
                            <span className="font-semibold text-xs text-[#212121]">
                              {item.label}
                            </span>
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
                            <span className="px-2 py-0.5 rounded bg-gray-100 text-[#64748B] line-through">
                              {item.beforeText}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-ccib-navy shrink-0" />
                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-semibold">
                              {item.afterText}
                            </span>
                          </div>
                        </div>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create New Draft Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-2xl border border-ccib-border overflow-hidden">
            <div className="px-5 py-3.5 bg-ccib-navy text-white flex items-center justify-between">
              <h4 className="font-bold text-sm">สร้างร่างจำลอง Sandbox ใหม่</h4>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="p-1 rounded hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#212121] mb-1">
                  ชื่อร่างคำสั่ง / แผนจำลอง *
                </label>
                <input
                  type="text"
                  required
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="เช่น แผนเกลี่ยกำลังพล บก.สอท. 1–5 วาระกลางปี 2569"
                  className="w-full rounded-lg border border-ccib-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ccib-navy/25"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#212121] mb-1">
                  วัตถุประสงค์ของร่างจำลอง
                </label>
                <textarea
                  rows={3}
                  value={draftDesc}
                  onChange={(e) => setDraftDesc(e.target.value)}
                  placeholder="อธิบายเป้าหมายการปรับย้ายกำลังพลใน Draft นี้..."
                  className="w-full rounded-lg border border-ccib-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ccib-navy/25"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-ccib-border">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 rounded-lg border border-ccib-border text-xs font-medium"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-ccib-navy hover:bg-ccib-navy-dark text-white text-xs font-semibold"
                >
                  สร้างและเปิดโหมด Sandbox
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Commit Confirmation Modal */}
      {confirmCommitId && inspectedDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-2xl border border-ccib-border overflow-hidden">
            <div className="px-5 py-4 bg-emerald-700 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Rocket className="w-5 h-5" />
                <h4 className="font-bold text-sm">ยืนยันการบังคับใช้ขึ้น Production</h4>
              </div>
              <button
                type="button"
                onClick={() => setConfirmCommitId(null)}
                className="p-1 rounded hover:bg-white/15"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-[#374151] leading-relaxed">
                คุณกำลังจะอนุมัติและนำการเปลี่ยนแปลงทั้งหมดจาก{" "}
                <strong className="text-ccib-navy">&quot;{inspectedDraft.name}&quot;</strong>{" "}
                ({diff?.changes.length ?? 0} รายการ) บังคับใช้ลงฐานข้อมูล Production และบันทึกลง Immutable Audit Log
              </p>
              <div className="flex justify-end gap-2 pt-2 border-t border-ccib-border">
                <button
                  type="button"
                  onClick={() => setConfirmCommitId(null)}
                  className="px-4 py-2 rounded-lg border border-ccib-border text-xs font-medium"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={() => {
                    commitSandboxDraft(confirmCommitId);
                    setConfirmCommitId(null);
                  }}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  อนุมัติและ Commit ทันที
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
