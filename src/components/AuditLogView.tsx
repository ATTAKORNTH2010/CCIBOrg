"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Download,
  FileClock,
  Fingerprint,
  Lock,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import { useCCIB } from "@/context/CCIBStore";
import { USER_PERSONAS } from "@/lib/rankValidation";
import type { AuditActionType, UserRole } from "@/types/ccib";
import { cn, formatThaiDateTime } from "@/lib/utils";

const ACTION_LABELS: Record<AuditActionType, string> = {
  ASSIGN_OFFICER: "บรรจุ/ย้ายกำลังพล",
  UNASSIGN_OFFICER: "ถอดลงคลัง/เปิดตำแหน่งว่าง",
  REASSIGN_UNIT: "โอนย้ายสังกัดหน่วยงาน",
  TOGGLE_DETACHED: "ปรับสถานะช่วยราชการ",
  TASKFORCE_CREATE: "จัดตั้งชุดเฉพาะกิจ",
  TASKFORCE_UPDATE_MEMBERS: "ปรับสมาชิกชุดเฉพาะกิจ",
  SANDBOX_CREATE: "สร้างร่าง Sandbox",
  SANDBOX_COMMIT: "อนุมัติขึ้น Production",
  SANDBOX_DISCARD: "ยกเลิกร่าง Sandbox",
};

const RBAC_MATRIX: Array<{
  capability: string;
  bureau_admin: boolean | string;
  division_admin: boolean | string;
  viewer: boolean | string;
}> = [
  {
    capability: "ดูผังองค์กร, แดชบอร์ดอัตรากำลัง และ Audit Log",
    bureau_admin: true,
    division_admin: true,
    viewer: true,
  },
  {
    capability: "ลากวางบรรจุ/ย้ายกำลังพลภายใน บก.สอท. 1",
    bureau_admin: true,
    division_admin: true,
    viewer: false,
  },
  {
    capability: "โยกย้ายกำลังพลข้าม บก. และโอนย้าย กก./กลุ่มงาน",
    bureau_admin: true,
    division_admin: false,
    viewer: false,
  },
  {
    capability: "Override กรณีชั้นยศต่างเกิน 1 ระดับ (ต้องระบุเหตุผล)",
    bureau_admin: true,
    division_admin: false,
    viewer: false,
  },
  {
    capability: "จัดตั้งและปรับสมาชิกชุดปฏิบัติการเฉพาะกิจ",
    bureau_admin: true,
    division_admin: true,
    viewer: false,
  },
  {
    capability: "สร้างร่างจำลอง Sandbox Simulation",
    bureau_admin: true,
    division_admin: "เฉพาะ บก.สอท. 1",
    viewer: false,
  },
  {
    capability: "อนุมัติ Commit ร่าง Sandbox ขึ้นฐานข้อมูล Production",
    bureau_admin: true,
    division_admin: false,
    viewer: false,
  },
];

export function AuditLogView() {
  const { auditLogs, currentRole, setCurrentRole, showToast } = useCCIB();
  const [scopeFilter, setScopeFilter] = useState<"ALL" | "PRODUCTION" | "SANDBOX">("ALL");
  const [search, setSearch] = useState("");

  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      if (scopeFilter !== "ALL" && log.scope !== scopeFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay =
          `${log.actorName} ${log.targetLabel} ${log.beforeSummary} ${log.afterSummary} ${log.overrideReason ?? ""} ${log.hash} ${ACTION_LABELS[log.actionType]}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [auditLogs, scopeFilter, search]);

  const handleExportAuditCsv = () => {
    const headers = [
      "AuditID",
      "Timestamp",
      "Scope",
      "Actor",
      "Role",
      "Action",
      "Target",
      "Before",
      "After",
      "Validation",
      "OverrideReason",
      "ImmutableHash",
    ];
    const rows = filteredLogs.map((l) =>
      [
        l.id,
        l.timestamp,
        l.scope,
        l.actorName,
        l.actorRole,
        ACTION_LABELS[l.actionType],
        l.targetLabel,
        l.beforeSummary,
        l.afterSummary,
        l.validationSeverity,
        l.overrideReason ?? "",
        l.hash,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "CCIB_Immutable_Audit_Log.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("success", "ส่งออก Audit Log สำเร็จ", "ดาวน์โหลดไฟล์ประวัติการเปลี่ยนแปลง CSV แล้ว");
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="rounded-xl bg-white border border-ccib-border p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ccib-navy flex items-center gap-2">
            <FileClock className="w-5 h-5 text-ccib-cyan" />
            สิทธิ์ผู้ใช้งานตามบทบาท และบันทึกประวัติตรวจสอบ (RBAC & Immutable Audit Log)
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            ควบคุมสิทธิ์ระดับ บช. / บก. / ผู้สังเกตการณ์ พร้อมบันทึกทุกการลากวาง การย้ายตำแหน่ง และการ Override ชั้นยศแบบแก้ไขย้อนหลังไม่ได้
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportAuditCsv}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-ccib-border bg-white hover:bg-[#EEF2FA] text-ccib-navy text-xs font-semibold transition-colors shrink-0"
        >
          <Download className="w-4 h-4" />
          ส่งออก Audit Log (CSV)
        </button>
      </div>

      {/* RBAC Role Switcher & Permission Matrix */}
      <div className="rounded-xl bg-white border border-ccib-border shadow-xs overflow-hidden">
        <div className="p-4 bg-[#F8FAFD] border-b border-ccib-border">
          <h3 className="font-bold text-sm text-ccib-navy flex items-center gap-2">
            <Shield className="w-4 h-4 text-ccib-navy" />
            สลับบทบาทเพื่อทดสอบสิทธิ์ (Interactive RBAC Simulation)
          </h3>
          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
            {(["bureau_admin", "division_admin", "viewer"] as UserRole[]).map((roleKey) => {
              const persona = USER_PERSONAS[roleKey];
              const isSelected = currentRole === roleKey;
              return (
                <button
                  key={roleKey}
                  type="button"
                  onClick={() => {
                    setCurrentRole(roleKey);
                    showToast("info", "สลับบทบาทผู้ใช้งานแล้ว", persona.titleThai);
                  }}
                  className={cn(
                    "text-left rounded-xl border p-3.5 transition-all",
                    isSelected
                      ? "border-ccib-navy bg-[#EEF2FA] ring-2 ring-ccib-navy/20"
                      : "border-ccib-border bg-white hover:border-ccib-navy/50"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                        roleKey === "bureau_admin"
                          ? "bg-ccib-navy text-ccib-gold"
                          : roleKey === "division_admin"
                          ? "bg-[#00838F] text-white"
                          : "bg-gray-200 text-[#374151]"
                      )}
                    >
                      {roleKey.replace("_", " ")}
                    </span>
                    {isSelected && (
                      <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> ใช้งานอยู่
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-sm text-[#212121] mt-2">
                    {persona.displayName}
                  </div>
                  <div className="text-xs font-medium text-ccib-navy">
                    {persona.titleThai}
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-1.5 leading-relaxed">
                    {persona.permissionsSummary}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Permission Matrix Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-ccib-border bg-white text-[#475569]">
                <th className="py-2.5 px-4 font-semibold">สิทธิ์การดำเนินการในระบบ</th>
                <th className="py-2.5 px-3 font-semibold text-center">Bureau Admin</th>
                <th className="py-2.5 px-3 font-semibold text-center">Division Admin (บก.1)</th>
                <th className="py-2.5 px-3 font-semibold text-center">Viewer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {RBAC_MATRIX.map((row) => (
                <tr key={row.capability} className="hover:bg-[#FAFBFD]">
                  <td className="py-2.5 px-4 font-medium text-[#212121]">
                    {row.capability}
                  </td>
                  {(["bureau_admin", "division_admin", "viewer"] as const).map((col) => {
                    const val = row[col];
                    return (
                      <td key={col} className="py-2.5 px-3 text-center">
                        {val === true ? (
                          <Check className="w-4 h-4 text-emerald-600 mx-auto" />
                        ) : val === false ? (
                          <X className="w-4 h-4 text-gray-300 mx-auto" />
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-semibold">
                            {val}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Immutable Audit Log Stream */}
      <div className="rounded-xl bg-white border border-ccib-border shadow-xs overflow-hidden">
        <div className="p-4 border-b border-ccib-border bg-[#F8FAFD] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-ccib-navy" />
            <h3 className="font-bold text-sm text-ccib-navy">
              บันทึกประวัติการเปลี่ยนแปลง (Immutable Audit Trail • {filteredLogs.length} รายการ)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-ccib-border bg-white p-0.5">
              {(["ALL", "PRODUCTION", "SANDBOX"] as const).map((sc) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => setScopeFilter(sc)}
                  className={cn(
                    "px-2.5 py-1 rounded text-[11px] font-semibold transition-colors",
                    scopeFilter === sc
                      ? "bg-ccib-navy text-white"
                      : "text-[#475569] hover:text-ccib-navy"
                  )}
                >
                  {sc === "ALL" ? "ทั้งหมด" : sc}
                </button>
              ))}
            </div>

            <div className="relative flex-1 sm:w-60">
              <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหาชื่อผู้ทำรายการ, Hash, หน่วย..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-ccib-border bg-white text-xs focus:outline-none focus:ring-2 focus:ring-ccib-navy/25"
              />
            </div>
          </div>
        </div>

        {/* Log Entries */}
        <div className="divide-y divide-gray-100">
          {filteredLogs.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#64748B]">
              ไม่พบบันทึกประวัติที่ตรงกับเงื่อนไขการค้นหา
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div key={log.id} className="p-4 hover:bg-[#FAFBFD] transition-colors space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                        log.scope === "PRODUCTION"
                          ? "bg-ccib-navy text-white"
                          : "bg-amber-100 text-amber-900 border border-amber-300"
                      )}
                    >
                      {log.scope}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#EEF2FA] text-ccib-navy text-[11px] font-semibold">
                      {ACTION_LABELS[log.actionType]}
                    </span>
                    {log.validationSeverity !== "valid" && (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold",
                          log.validationSeverity === "error"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-amber-100 text-amber-800"
                        )}
                      >
                        <ShieldAlert className="w-3 h-3" />
                        Rank Override
                      </span>
                    )}
                    <span className="text-xs font-bold text-[#212121]">
                      {log.targetLabel}
                    </span>
                  </div>

                  <span className="text-[11px] text-[#64748B] tabular-nums">
                    {formatThaiDateTime(log.timestamp)}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-[#F8FAFC] border border-gray-200 px-3 py-1.5 text-[#64748B]">
                    <span className="font-semibold text-[#475569]">ก่อนหน้า: </span>
                    {log.beforeSummary}
                  </div>
                  <div className="rounded-lg bg-[#F0F7FF] border border-[#D4E4FA] px-3 py-1.5 text-[#1F2D66]">
                    <span className="font-semibold">หลังดำเนินการ: </span>
                    {log.afterSummary}
                  </div>
                </div>

                {log.overrideReason && (
                  <div className="text-xs px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
                    <strong>เหตุผลประกอบการ Override ชั้นยศ:</strong> {log.overrideReason}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
                  <div>
                    ผู้ดำเนินการ: <strong className="text-[#212121]">{log.actorName}</strong>{" "}
                    <span className="uppercase font-mono text-[10px]">
                      ({log.actorRole})
                    </span>
                    {log.draftName && (
                      <span className="ml-2 text-amber-800">• Draft: {log.draftName}</span>
                    )}
                  </div>
                  <span
                    className="inline-flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded bg-gray-100 text-[#475569]"
                    title="แฮชยืนยันความถูกต้องของรายการบันทึก"
                  >
                    <Fingerprint className="w-3 h-3 text-ccib-navy" />
                    {log.hash}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
