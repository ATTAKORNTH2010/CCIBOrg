"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Building2,
  ExternalLink,
  FlaskConical,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useCCIB } from "@/context/CCIBStore";
import {
  computeBureauSummary,
  computeRankDistribution,
  computeUnitStats,
} from "@/lib/analytics";
import { DIVISION_WORKLOADS } from "@/data/seedData";
import { RANK_META_MAP } from "@/lib/rankValidation";
import { cn } from "@/lib/utils";

export function DashboardView() {
  const {
    activeSnapshot,
    isSandboxMode,
    setActiveTab,
    setSelectedUnitId,
  } = useCCIB();

  const [hoveredDivId, setHoveredDivId] = useState<string | null>(null);

  const summary = useMemo(
    () => computeBureauSummary(activeSnapshot),
    [activeSnapshot]
  );

  const divisions = useMemo(
    () => activeSnapshot.units.filter((u) => u.level === "division"),
    [activeSnapshot.units]
  );

  const divisionStats = useMemo(
    () =>
      divisions.map((div) => ({
        unit: div,
        stats: computeUnitStats(div.id, activeSnapshot, true),
        workload: DIVISION_WORKLOADS.find((w) => w.divisionId === div.id) ?? null,
      })),
    [activeSnapshot, divisions]
  );

  const rankDistribution = useMemo(
    () => computeRankDistribution(activeSnapshot),
    [activeSnapshot]
  );

  const totalMonthlyCases = useMemo(
    () => DIVISION_WORKLOADS.reduce((sum, w) => sum + w.monthlyCyberCases, 0),
    []
  );
  const totalPendingCases = useMemo(
    () => DIVISION_WORKLOADS.reduce((sum, w) => sum + w.pendingCases, 0),
    []
  );

  const maxAuthorized = Math.max(
    1,
    ...divisionStats.map((d) => d.stats.authorized)
  );

  const handleDrillDownDivision = (divisionId: string) => {
    setSelectedUnitId(divisionId);
    setActiveTab("org-chart");
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="rounded-xl bg-white border border-ccib-border p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ccib-navy flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-ccib-cyan" />
            แดชบอร์ดอัตรากำลังและปริมาณงานคดีไซเบอร์ (Manpower & Workload Dashboard)
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            วิเคราะห์สัดส่วน <strong className="text-[#212121]">อัตราอนุญาต • บรรจุจริง • ตำแหน่งว่าง • ช่วยราชการ</strong>{" "}
            เทียบกับปริมาณคดีแจ้งความออนไลน์รายพื้นที่รับผิดชอบ (บก.สอท. 1–5)
          </p>
        </div>
        <span
          className={cn(
            "self-start sm:self-auto px-3 py-1.5 rounded-lg text-xs font-semibold border",
            isSandboxMode
              ? "bg-amber-50 border-amber-300 text-amber-900"
              : "bg-[#EEF2FA] border-ccib-border text-ccib-navy"
          )}
        >
          แหล่งข้อมูล: {isSandboxMode ? "โหมดจำลอง (Sandbox Draft)" : "ฐานข้อมูลจริง (Production)"}
        </span>
      </div>

      {/* Executive KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        <div className="rounded-xl bg-white border border-ccib-border p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>กรอบอัตราอนุญาต</span>
            <Building2 className="w-4 h-4 text-ccib-navy" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-bold text-ccib-navy tabular-nums">
            {summary.authorized}
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">
            ครอบคลุม 7 บก. • {activeSnapshot.units.length} หน่วย
          </div>
        </div>

        <div className="rounded-xl bg-white border border-ccib-border p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>บรรจุครองตำแหน่ง</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl sm:text-3xl font-bold text-emerald-700">
              {summary.filled}
            </span>
            <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
              {summary.fillRate}%
            </span>
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">
            ปฏิบัติงานต้นสังกัด {summary.active} นาย
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab("org-chart")}
          className="text-left rounded-xl bg-white border border-amber-300 p-4 shadow-xs hover:bg-amber-50/40 transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-amber-800 font-medium">
            <span>ตำแหน่งว่าง (Vacant)</span>
            <AlertCircle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-bold text-amber-700 tabular-nums">
            {summary.vacant}
          </div>
          <div className="mt-1 text-[11px] text-amber-800 flex items-center gap-1">
            คลังรอลง {summary.unassignedPool} นาย <ArrowUpRight className="w-3 h-3" />
          </div>
        </button>

        <div className="rounded-xl bg-white border border-ccib-border p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>ช่วยราชการ (Detached)</span>
            <ExternalLink className="w-4 h-4 text-[#00838F]" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-bold text-[#006978] tabular-nums">
            {summary.detached}
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">
            แยกติดตามจากอัตราต้นสังกัด
          </div>
        </div>

        <div className="col-span-2 md:col-span-1 rounded-xl bg-gradient-to-br from-[#273880] to-[#1F2D66] text-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-white/80">
            <span>คดีไซเบอร์/เดือน</span>
            <Activity className="w-4 h-4 text-ccib-gold" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-bold text-ccib-gold tabular-nums">
            {totalMonthlyCases.toLocaleString()}
          </div>
          <div className="mt-1 text-[11px] text-white/80 tabular-nums">
            ค้างดำเนินการ {totalPendingCases.toLocaleString()} คดี (thaipoliceonline)
          </div>
        </div>
      </div>

      {/* Main Analytics Row: 7-Division Quota Bar Chart + Rank Tier Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Chart 1: Authorized vs Filled vs Vacant across all 7 Divisions */}
        <div className="lg:col-span-7 rounded-xl bg-white border border-ccib-border p-4 sm:p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-bold text-sm sm:text-base text-ccib-navy">
                เปรียบเทียบอัตรากำลังทั้ง 7 กองบังคับการ (Authorized vs. Filled vs. Vacant)
              </h3>
              <p className="text-xs text-[#64748B]">
                คลิกแท่งกราฟเพื่อเปิดดูโครงสร้างและตำแหน่งว่างของกองบังคับการนั้นทันที
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-ccib-navy" /> บรรจุจริง
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#00BCD4]" /> ช่วยราชการ
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#F1C232]" /> ตำแหน่งว่าง
              </span>
            </div>
          </div>

          {/* Responsive Stacked Horizontal/Vertical Interactive Chart */}
          <div className="space-y-3">
            {divisionStats.map(({ unit, stats }) => {
              const activePct = (stats.active / maxAuthorized) * 100;
              const detachedPct = (stats.detached / maxAuthorized) * 100;
              const vacantPct = (stats.vacant / maxAuthorized) * 100;
              const isHovered = hoveredDivId === unit.id;

              return (
                <div
                  key={unit.id}
                  onMouseEnter={() => setHoveredDivId(unit.id)}
                  onMouseLeave={() => setHoveredDivId(null)}
                  onClick={() => handleDrillDownDivision(unit.id)}
                  className={cn(
                    "p-2.5 rounded-xl border transition-all cursor-pointer",
                    isHovered
                      ? "border-ccib-navy bg-[#F8FAFD] shadow-xs"
                      : "border-transparent hover:border-ccib-border"
                  )}
                >
                  <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-bold text-ccib-navy shrink-0">
                        {unit.shortName}
                      </span>
                      <span className="text-[11px] text-[#64748B] truncate hidden sm:inline">
                        {unit.jurisdiction}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 tabular-nums">
                      <span className="font-semibold text-[#212121]">
                        {stats.filled}/{stats.authorized}
                      </span>
                      <span
                        className={cn(
                          "px-1.5 py-0.5 rounded text-[10px] font-bold",
                          stats.fillRate >= 80
                            ? "bg-emerald-100 text-emerald-800"
                            : stats.fillRate >= 70
                            ? "bg-amber-100 text-amber-800"
                            : "bg-rose-100 text-rose-800"
                        )}
                      >
                        {stats.fillRate}%
                      </span>
                    </div>
                  </div>

                  {/* Stacked Bar */}
                  <div className="h-5 w-full rounded-lg bg-[#EEF2F7] overflow-hidden flex">
                    <div
                      className="h-full bg-ccib-navy transition-all duration-300 flex items-center justify-center text-[10px] font-semibold text-white tabular-nums"
                      style={{ width: `${activePct}%` }}
                      title={`ปฏิบัติงานจริง: ${stats.active}`}
                    >
                      {stats.active >= 4 ? stats.active : ""}
                    </div>
                    <div
                      className="h-full bg-[#00BCD4] transition-all duration-300 flex items-center justify-center text-[10px] font-semibold text-[#1F2D66] tabular-nums"
                      style={{ width: `${detachedPct}%` }}
                      title={`ช่วยราชการ: ${stats.detached}`}
                    >
                      {stats.detached >= 2 ? stats.detached : ""}
                    </div>
                    <div
                      className="h-full bg-[#F1C232] transition-all duration-300 flex items-center justify-center text-[10px] font-bold text-[#1F2D66] tabular-nums"
                      style={{ width: `${vacantPct}%` }}
                      title={`ตำแหน่งว่าง: ${stats.vacant}`}
                    >
                      {stats.vacant >= 2 ? stats.vacant : ""}
                    </div>
                  </div>

                  <div className="mt-1 flex items-center justify-between text-[10px] text-[#64748B] tabular-nums">
                    <span>
                      ปฏิบัติจริง {stats.active} • ช่วยราชการ {stats.detached} • ว่าง{" "}
                      <strong className="text-amber-700">{stats.vacant}</strong>
                    </span>
                    <span className="text-ccib-blue font-medium">
                      เปิดดูผังหน่วย →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: 9-Tier Thai Police Rank Breakdown */}
        <div className="lg:col-span-5 rounded-xl bg-white border border-ccib-border p-4 sm:p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="font-bold text-sm sm:text-base text-ccib-navy flex items-center gap-2">
              <Users className="w-4 h-4 text-ccib-cyan" />
              โครงสร้างกำลังพลแยกตามชั้นยศ (9 ลำดับชั้น)
            </h3>
            <p className="text-xs text-[#64748B]">
              ติดตามช่องว่างตำแหน่งตั้งแต่ ผบช. ถึง ผบ.หมู่ เพื่อวางแผนแต่งตั้งโยกย้าย
            </p>
          </div>

          <div className="space-y-2.5">
            {rankDistribution.map((row) => {
              const meta = RANK_META_MAP[row.rank];
              return (
                <div key={row.rank} className="space-y-1">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <div className="flex items-center gap-2">
                      <span
                        className="px-1.5 py-0.5 rounded text-[10px] font-bold text-white w-16 text-center"
                        style={{ backgroundColor: meta.badgeColor }}
                      >
                        {row.rank}
                      </span>
                      <span className="text-[#475569] hidden sm:inline">
                        {meta.fullNameThai}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[#212121] font-semibold">
                        {row.filled}/{row.authorized}
                      </span>
                      {row.vacant > 0 ? (
                        <span className="text-[11px] font-semibold text-amber-700">
                          (ว่าง {row.vacant})
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-emerald-700">
                          (เต็ม)
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#EEF2F7] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${row.fillRate}%`,
                        backgroundColor: meta.badgeColor,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Regional Jurisdiction Workload vs. Manpower Pressure (บก.สอท. 1 - 5) */}
      <div className="rounded-xl bg-white border border-ccib-border p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-ccib-navy flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-ccib-cyan" />
              ภาระงานคดีไซเบอร์รายเขตพื้นที่รับผิดชอบ (บก.สอท. 1–5 • อ้างอิง thaipoliceonline.go.th)
            </h3>
            <p className="text-xs text-[#64748B]">
              เปรียบเทียบปริมาณคดีรับแจ้งออนไลน์และคดีค้างดำเนินการกับกำลังพลที่ปฏิบัติหน้าที่จริงในแต่ละภาค
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("sandbox")}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FEF7DC] hover:bg-ccib-gold text-[#1F2D66] text-xs font-bold border border-[#F1C232] transition-colors"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            จำลองเกลี่ยกำลังพลใน Sandbox
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
          {divisionStats
            .filter((d) => d.workload !== null)
            .map(({ unit, stats, workload }) => {
              if (!workload) return null;
              const casesPerActive =
                stats.active > 0
                  ? Math.round(workload.pendingCases / stats.active)
                  : workload.pendingCases;
              const isHighPressure = casesPerActive >= 70 || stats.fillRate < 75;
              const catTotal =
                workload.categories.onlineShoppingFraud +
                workload.categories.callCenterMule +
                workload.categories.cryptoInvestmentScam +
                workload.categories.gamblingMalware +
                workload.categories.otherCyber;

              return (
                <div
                  key={unit.id}
                  className={cn(
                    "rounded-xl border p-3.5 flex flex-col justify-between transition-all",
                    isHighPressure
                      ? "border-rose-300 bg-rose-50/30"
                      : "border-ccib-border bg-[#FAFBFD]"
                  )}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-ccib-navy text-ccib-gold">
                          {workload.jurisdictionCode}
                        </span>
                        <h4 className="font-bold text-sm text-ccib-navy mt-1.5">
                          {unit.shortName}
                        </h4>
                        <div className="text-[11px] text-[#64748B] flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">{workload.jurisdictionName}</span>
                        </div>
                      </div>
                      {isHighPressure && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold shrink-0">
                          ภาระสูง
                        </span>
                      )}
                    </div>

                    {/* Key Metrics */}
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs tabular-nums">
                      <div className="rounded-lg bg-white border border-ccib-border p-2">
                        <div className="text-[10px] text-[#64748B]">คดี/เดือน</div>
                        <div className="font-bold text-ccib-navy">
                          {workload.monthlyCyberCases.toLocaleString()}
                        </div>
                      </div>
                      <div className="rounded-lg bg-white border border-ccib-border p-2">
                        <div className="text-[10px] text-[#64748B]">คดีค้าง/นาย</div>
                        <div
                          className={cn(
                            "font-bold",
                            isHighPressure ? "text-rose-700" : "text-emerald-700"
                          )}
                        >
                          {casesPerActive} คดี
                        </div>
                      </div>
                    </div>

                    {/* Crime Type Breakdown Mini Bar */}
                    <div className="mt-3">
                      <div className="text-[10px] text-[#64748B] mb-1 flex justify-between">
                        <span>สัดส่วนประเภทคดีไซเบอร์</span>
                        <span className="font-semibold text-ccib-navy">
                          ปิดคดี {workload.clearanceRate}%
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-gray-200">
                        <div
                          style={{
                            width: `${(workload.categories.onlineShoppingFraud / catTotal) * 100}%`,
                          }}
                          className="bg-ccib-navy"
                          title={`ซื้อขายออนไลน์: ${workload.categories.onlineShoppingFraud}`}
                        />
                        <div
                          style={{
                            width: `${(workload.categories.callCenterMule / catTotal) * 100}%`,
                          }}
                          className="bg-[#00BCD4]"
                          title={`Call Center/บัญชีม้า: ${workload.categories.callCenterMule}`}
                        />
                        <div
                          style={{
                            width: `${(workload.categories.cryptoInvestmentScam / catTotal) * 100}%`,
                          }}
                          className="bg-[#F1C232]"
                          title={`หลอกลงทุน/คริปโต: ${workload.categories.cryptoInvestmentScam}`}
                        />
                        <div
                          style={{
                            width: `${((workload.categories.gamblingMalware + workload.categories.otherCyber) / catTotal) * 100}%`,
                          }}
                          className="bg-[#94A3B8]"
                          title="พนัน/มัลแวร์/อื่นๆ"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Footer Action */}
                  <div className="mt-3 pt-2.5 border-t border-gray-200/80 flex items-center justify-between text-[11px] tabular-nums">
                    <span className="text-[#475569]">
                      ว่าง <strong className="text-amber-700">{stats.vacant}</strong> อัตรา
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDrillDownDivision(unit.id)}
                      className="text-ccib-blue font-semibold hover:underline"
                    >
                      เติมกำลังพล →
                    </button>
                  </div>
                </div>
              );
            })}
        </div>

        {/* Crime Category Legend */}
        <div className="mt-3 pt-3 border-t border-ccib-border flex flex-wrap items-center gap-4 text-[11px] text-[#64748B]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-ccib-navy" /> หลอกซื้อขายออนไลน์
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#00BCD4]" /> Call Center / บัญชีม้า
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#F1C232]" /> หลอกลงทุน / คริปโต
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#94A3B8]" /> เว็บพนัน / มัลแวร์ / อื่นๆ
          </span>
        </div>
      </div>
    </div>
  );
}
