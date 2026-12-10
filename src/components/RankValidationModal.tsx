"use client";

import React, { useState } from "react";
import { AlertTriangle, ShieldAlert, ShieldCheck, X } from "lucide-react";
import { useCCIB } from "@/context/CCIBStore";
import { THAI_POLICE_RANKS } from "@/lib/rankValidation";
import { cn } from "@/lib/utils";

export function RankValidationModal() {
  const {
    pendingAssignment,
    clearPendingAssignment,
    confirmPendingAssignment,
    activeSnapshot,
    isSandboxMode,
  } = useCCIB();

  const [reason, setReason] = useState("");

  if (!pendingAssignment) return null;

  const officer = activeSnapshot.officers.find(
    (o) => o.id === pendingAssignment.officerId
  );
  const position = activeSnapshot.positions.find(
    (p) => p.id === pendingAssignment.targetPositionId
  );
  if (!officer || !position) return null;

  const unit = activeSnapshot.units.find((u) => u.id === position.unitId);
  const { validation } = pendingAssignment;
  const isError = validation.severity === "error";

  const quickReasons =
    validation.rankDiff > 0
      ? [
          "แต่งตั้งให้รักษาราชการแทน (รรท.) เนื่องจากตำแหน่งว่างและมีภารกิจเร่งด่วน",
          "มีความเชี่ยวชาญเฉพาะทางด้านไซเบอร์สูงตามบันทึกอนุมัติ ผบช.สอท.",
        ]
      : [
          "ปรับเกลี่ยกำลังพลระดับอาวุโสเพื่อควบคุมงานสืบสวนคดีสำคัญเฉพาะพื้นที่",
          "คำสั่งปฏิบัติราชการพิเศษตามแผนบริหารกำลังพลประจำปีงบประมาณ",
        ];

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    confirmPendingAssignment(reason.trim());
    setReason("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rank-validation-title"
    >
      <div className="w-full max-w-xl rounded-xl bg-white shadow-2xl border border-ccib-border overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div
          className={cn(
            "px-5 py-4 flex items-start justify-between gap-3 text-white",
            isError ? "bg-[#991B1B]" : "bg-[#B45309]"
          )}
        >
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-white/15 shrink-0 mt-0.5">
              {isError ? (
                <ShieldAlert className="w-5 h-5 text-white" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-white" />
              )}
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider font-display text-white/80">
                Thai Police Rank Hierarchy Validation • สกพ. ตร.
              </div>
              <h3 id="rank-validation-title" className="text-base sm:text-lg font-semibold leading-snug mt-0.5">
                {validation.titleThai}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setReason("");
              clearPendingAssignment();
            }}
            className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleConfirm} className="p-5 space-y-4">
          <p className="text-sm text-[#374151] leading-relaxed bg-[#F8FAFC] p-3 rounded-lg border border-ccib-border">
            {validation.detailThai}
          </p>

          {/* Summary Comparison */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border border-ccib-border p-3 bg-white">
              <div className="text-xs text-[#64748B] mb-1">กำลังพลที่ย้าย (ตัวบุคคล)</div>
              <div className="font-semibold text-ccib-navy">
                {officer.policeRankPrefix} {officer.firstName} {officer.lastName}
              </div>
              <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#E8EEF9] text-ccib-navy text-xs font-medium">
                ชั้นยศปัจจุบัน: {officer.rank}
              </div>
            </div>

            <div className="rounded-lg border border-ccib-border p-3 bg-white">
              <div className="text-xs text-[#64748B] mb-1">ตำแหน่งปลายทาง ({unit?.shortName})</div>
              <div className="font-semibold text-[#212121]">{position.title}</div>
              <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#FEF7DC] text-[#926204] text-xs font-medium">
                กรอบอัตราที่กำหนด: {position.requiredRank}
              </div>
            </div>
          </div>

          {/* Visual 9-Tier Rank Scale */}
          <div className="rounded-lg border border-ccib-border p-3 bg-[#F9FAFB]">
            <div className="text-xs font-medium text-[#475569] mb-2">
              ลำดับชั้นยศตำรวจไทย (ผบช. → ผบ.หมู่)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {THAI_POLICE_RANKS.map((r) => {
                const isOfficerRank = r.code === officer.rank;
                const isReqRank = r.code === position.requiredRank;
                return (
                  <span
                    key={r.code}
                    className={cn(
                      "px-2 py-0.5 rounded text-[11px] font-medium border",
                      isOfficerRank && isReqRank
                        ? "bg-emerald-600 text-white border-emerald-700"
                        : isOfficerRank
                        ? "bg-ccib-navy text-white border-ccib-navy ring-2 ring-ccib-cyan/50"
                        : isReqRank
                        ? "bg-ccib-gold text-[#212121] border-[#D97706] font-semibold"
                        : "bg-white text-[#64748B] border-gray-200"
                    )}
                  >
                    {r.code}
                    {isOfficerRank ? " (ตัวบุคคล)" : ""}
                    {isReqRank ? " (อัตรา)" : ""}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Mandatory Justification */}
          <div>
            <label
              htmlFor="override-reason"
              className="block text-sm font-medium text-[#212121] mb-1.5"
            >
              เหตุผลประกอบการยืนยัน / เลขที่คำสั่ง (บันทึกลง Immutable Audit Log) *
            </label>
            <textarea
              id="override-reason"
              rows={2}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="ระบุเหตุผล เช่น รักษาราชการแทนตามคำสั่ง บช.สอท. ที่ .../2569..."
              className="w-full rounded-lg border border-ccib-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ccib-navy/30 focus:border-ccib-navy"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {quickReasons.map((qr) => (
                <button
                  key={qr}
                  type="button"
                  onClick={() => setReason(qr)}
                  className="text-xs px-2.5 py-1 rounded-full bg-[#EEF2FA] hover:bg-[#DCE6F7] text-ccib-navy transition-colors text-left"
                >
                  + {qr}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 pt-2 border-t border-ccib-border">
            <span className="text-xs text-[#64748B] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-ccib-navy" />
              ขอบเขต:{" "}
              <strong className={isSandboxMode ? "text-amber-700" : "text-ccib-navy"}>
                {isSandboxMode ? "โหมดจำลอง (SANDBOX)" : "ฐานข้อมูลจริง (PRODUCTION)"}
              </strong>
            </span>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setReason("");
                  clearPendingAssignment();
                }}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-ccib-border text-[#374151] hover:bg-gray-100 transition-colors"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={!reason.trim()}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-semibold text-white transition-colors disabled:opacity-45 disabled:cursor-not-allowed",
                  isError
                    ? "bg-[#991B1B] hover:bg-[#7F1D1D]"
                    : "bg-[#B45309] hover:bg-[#92400E]"
                )}
              >
                ยืนยันการดำเนินการ (Override)
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
