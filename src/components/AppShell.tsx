"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileClock,
  FlaskConical,
  Info,
  Menu,
  Network,
  RotateCcw,
  Shield,
  ShieldAlert,
  Target,
  X,
} from "lucide-react";
import { useCCIB } from "@/context/CCIBStore";
import { USER_PERSONAS } from "@/lib/rankValidation";
import type { ActiveTab, UserRole } from "@/types/ccib";
import { CcibEmblem } from "@/components/CcibEmblem";
import { OrgChartView } from "@/components/OrgChartView";
import { DashboardView } from "@/components/DashboardView";
import { TaskForceView } from "@/components/TaskForceView";
import { SandboxView } from "@/components/SandboxView";
import { AuditLogView } from "@/components/AuditLogView";
import { RankValidationModal } from "@/components/RankValidationModal";
import { cn } from "@/lib/utils";

const NAV_ITEMS: Array<{
  id: ActiveTab;
  label: string;
  shortLabel: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "org-chart",
    label: "ผังโครงสร้างและกำลังพล",
    shortLabel: "ผังองค์กร",
    subtitle: "Interactive Drag & Drop",
    icon: Network,
  },
  {
    id: "dashboard",
    label: "แดชบอร์ดอัตรากำลัง",
    shortLabel: "แดชบอร์ด",
    subtitle: "Quotas & Workload",
    icon: BarChart3,
  },
  {
    id: "task-force",
    label: "ชุดปฏิบัติการเฉพาะกิจ",
    shortLabel: "เฉพาะกิจ",
    subtitle: "Cross-Division Builder",
    icon: Target,
  },
  {
    id: "sandbox",
    label: "โหมดจำลองการโยกย้าย",
    shortLabel: "Sandbox",
    subtitle: "Draft & Before/After",
    icon: FlaskConical,
  },
  {
    id: "audit-log",
    label: "สิทธิ์และประวัติตรวจสอบ",
    shortLabel: "Audit Log",
    subtitle: "RBAC & Immutable Trail",
    icon: FileClock,
  },
];

export function AppShell() {
  const {
    activeTab,
    setActiveTab,
    currentRole,
    setCurrentRole,
    currentPersona,
    isSandboxMode,
    activeDraft,
    setActiveSandboxId,
    sandboxDrafts,
    auditLogs,
    toast,
    dismissToast,
    resetDemoState,
  } = useCCIB();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-dvh flex flex-col bg-ccib-canvas text-ccib-charcoal">
      {/* Official CCIB Top Bar (#273880 Navy + #F1C232 Gold bottom rule matching ccib.go.th) */}
      <header className="sticky top-0 z-40 bg-ccib-navy text-white border-b-2 border-ccib-gold shadow-md no-print">
        <div className="px-3 sm:px-5 h-16 flex items-center justify-between gap-2">
          {/* Left: Hamburger (Mobile/Tablet) + CCIB Official Identity */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg hover:bg-white/10 transition-colors"
              aria-label="เปิดเมนูหลัก"
            >
              <Menu className="w-5 h-5" />
            </button>

            <CcibEmblem className="w-9 h-9 sm:w-10 sm:h-10 shrink-0" />

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold tracking-wide text-xs sm:text-sm text-ccib-gold truncate">
                  CYBER CRIME INVESTIGATION BUREAU
                </span>
                <span className="hidden md:inline-flex px-1.5 py-0.5 rounded bg-ccib-cyan/20 border border-ccib-cyan/40 text-[#80DEEA] text-[10px] font-semibold">
                  PROTOTYPE
                </span>
              </div>
              <h1 className="text-xs sm:text-sm font-semibold text-white truncate leading-tight">
                ระบบบริหารโครงสร้างและกำลังพล บช.สอท.
              </h1>
            </div>
          </div>

          {/* Right: Sandbox Pill + RBAC Role Switcher + Reset */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Production / Sandbox Quick Toggle */}
            <button
              type="button"
              onClick={() => {
                if (isSandboxMode) {
                  setActiveSandboxId(null);
                } else if (sandboxDrafts[0]) {
                  setActiveSandboxId(sandboxDrafts[0].id);
                } else {
                  setActiveTab("sandbox");
                }
              }}
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all border",
                isSandboxMode
                  ? "bg-ccib-gold text-[#1F2D66] border-amber-300 shadow-sm"
                  : "bg-white/10 hover:bg-white/20 text-white border-white/20"
              )}
              title="สลับระหว่างฐานข้อมูลจริง (Production) และโหมดจำลอง (Sandbox)"
            >
              <FlaskConical className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">
                {isSandboxMode ? "SANDBOX MODE" : "PRODUCTION"}
              </span>
              <span className="sm:hidden">{isSandboxMode ? "SIM" : "PROD"}</span>
            </button>

            {/* RBAC Role Selector (Desktop & Tablet) */}
            <div className="hidden md:flex items-center gap-1.5 bg-[#1F2D66] border border-white/15 rounded-lg px-2.5 py-1">
              <Shield className="w-3.5 h-3.5 text-ccib-gold shrink-0" />
              <select
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value as UserRole)}
                className="bg-transparent text-xs font-medium text-white focus:outline-none cursor-pointer pr-1"
                aria-label="สลับบทบาทผู้ใช้งาน (RBAC)"
              >
                <option value="bureau_admin" className="text-[#212121]">
                  Bureau Admin (บช.สอท.)
                </option>
                <option value="division_admin" className="text-[#212121]">
                  Division Admin (บก.สอท. 1)
                </option>
                <option value="viewer" className="text-[#212121]">
                  Viewer (ผู้บริหาร/อ่านเท่านั้น)
                </option>
              </select>
            </div>

            <button
              type="button"
              onClick={resetDemoState}
              className="hidden sm:inline-flex p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
              title="รีเซ็ตข้อมูล Prototype กลับค่าเริ่มต้น"
              aria-label="รีเซ็ตข้อมูล Prototype"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Active Sandbox Simulation Alert Banner */}
        {isSandboxMode && activeDraft && (
          <div className="bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#D97706] text-[#1F2D66] px-3 sm:px-5 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
            <div className="flex items-center gap-2 min-w-0">
              <FlaskConical className="w-4 h-4 shrink-0" />
              <span className="truncate">
                กำลังทำงานในโหมดจำลอง (Sandbox Draft): <strong>{activeDraft.name}</strong> — การลากวางทุกอย่างยังไม่กระทบฐานข้อมูลจริง
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab("sandbox")}
                className="px-2.5 py-0.5 rounded bg-[#1F2D66] text-white hover:bg-black text-[11px] font-semibold"
              >
                เทียบ Before/After
              </button>
              <button
                type="button"
                onClick={() => setActiveSandboxId(null)}
                className="px-2.5 py-0.5 rounded bg-white/85 hover:bg-white text-[#1F2D66] text-[11px] font-bold"
              >
                ออกโหมดจำลอง
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Body: Desktop Left Sidebar + Fluid Content Area */}
      <div className="flex-1 flex min-w-0">
        {/* Desktop Sidebar (#212121 charcoal matching ccib.go.th navigation drawer) */}
        <aside
          className={cn(
            "hidden lg:flex flex-col bg-[#1B2340] text-white border-r border-ccib-navy-dark transition-all duration-200 shrink-0 no-print",
            sidebarCollapsed ? "w-[74px]" : "w-64"
          )}
        >
          <div className="p-3 flex items-center justify-between border-b border-white/10">
            {!sidebarCollapsed && (
              <span className="text-[11px] font-display uppercase tracking-wider text-white/60 px-2">
                Command Modules
              </span>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/75 hover:text-white ml-auto"
              aria-label={sidebarCollapsed ? "ขยายแถบเมนู" : "ย่อแถบเมนู"}
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>

          <nav className="p-2.5 space-y-1 flex-1" aria-label="เมนูหลักระบบ">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={cn(
                    "w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all relative",
                    isActive
                      ? "bg-ccib-navy text-white shadow-sm ring-1 ring-ccib-gold/40"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  )}
                >
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-ccib-gold" />
                  )}
                  <Icon
                    className={cn(
                      "w-5 h-5 shrink-0",
                      isActive ? "text-ccib-cyan" : "text-white/70"
                    )}
                  />
                  {!sidebarCollapsed && (
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium leading-tight truncate">
                        {item.label}
                      </div>
                      <div className="text-[10px] text-white/55 truncate mt-0.5 font-display">
                        {item.subtitle}
                      </div>
                    </div>
                  )}
                  {!sidebarCollapsed && item.id === "audit-log" && (
                    <span className="px-1.5 py-0.5 rounded-full bg-white/15 text-[10px] font-mono tabular-nums">
                      {auditLogs.length}
                    </span>
                  )}
                  {!sidebarCollapsed && item.id === "sandbox" && sandboxDrafts.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-ccib-gold text-[#1F2D66] text-[10px] font-bold tabular-nums">
                      {sandboxDrafts.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Active Persona & Official Reference Card in Sidebar */}
          {!sidebarCollapsed && (
            <div className="p-3 border-t border-white/10 space-y-2.5">
              <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                <div className="text-[10px] text-ccib-gold uppercase font-display tracking-wider">
                  Active Session (RBAC)
                </div>
                <div className="text-xs font-semibold text-white mt-1 truncate">
                  {currentPersona.displayName}
                </div>
                <div className="text-[11px] text-white/70 truncate">
                  {currentPersona.titleThai}
                </div>
              </div>
              <a
                href="https://ccib.go.th"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] text-white/75 hover:text-ccib-gold transition-colors"
              >
                <span>เว็บไซต์หลัก บช.สอท. (ccib.go.th)</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0 p-3 sm:p-5 lg:p-6 pb-24 lg:pb-8 max-w-[1680px] mx-auto w-full">
          {activeTab === "org-chart" && <OrgChartView />}
          {activeTab === "dashboard" && <DashboardView />}
          {activeTab === "task-force" && <TaskForceView />}
          {activeTab === "sandbox" && <SandboxView />}
          {activeTab === "audit-log" && <AuditLogView />}

          {/* Official Footer */}
          <footer className="mt-8 pt-4 border-t border-ccib-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#64748B] no-print">
            <div>
              © กองบัญชาการตำรวจสืบสวนสอบสวนอาชญากรรมทางเทคโนโลยี (บช.สอท. / CCIB) — Org &amp; Manpower Command Prototype
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span>Theme &amp; Typography: ccib.go.th (#273880 • #F1C232 • #00BCD4 • Kanit / PT Sans)</span>
            </div>
          </footer>
        </main>
      </div>

      {/* Mobile & Tablet Fixed Bottom Navigation Bar */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-ccib-border shadow-[0_-4px_16px_rgba(39,56,128,0.08)] pb-safe no-print"
        aria-label="เมนูนำทางมือถือ"
      >
        <div className="grid grid-cols-5 h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 px-1 transition-colors relative",
                  isActive ? "text-ccib-navy font-semibold" : "text-[#64748B]"
                )}
              >
                {isActive && (
                  <span className="absolute top-0 inset-x-3 h-0.5 rounded-b bg-ccib-navy" />
                )}
                <Icon className={cn("w-5 h-5", isActive && "text-ccib-navy")} />
                <span className="text-[10px] leading-none truncate max-w-full">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile / Tablet Slide-over Menu Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-[85vw] max-w-xs bg-[#1B2340] text-white h-full flex flex-col shadow-2xl">
            <div className="p-4 bg-ccib-navy border-b-2 border-ccib-gold flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <CcibEmblem className="w-9 h-9" />
                <div>
                  <div className="text-xs font-bold text-ccib-gold font-display">
                    CCIB COMMAND
                  </div>
                  <div className="text-xs text-white">บช.สอท. • Org &amp; Manpower</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/15"
                aria-label="ปิดเมนู"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-4 overflow-y-auto flex-1">
              {/* Role Switcher on Mobile */}
              <div className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-2">
                <div className="text-[11px] font-bold text-ccib-gold uppercase flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" /> สลับบทบาทผู้ใช้งาน (RBAC)
                </div>
                {(["bureau_admin", "division_admin", "viewer"] as UserRole[]).map((role) => {
                  const p = USER_PERSONAS[role];
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => {
                        setCurrentRole(role);
                        setMobileMenuOpen(false);
                      }}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-lg text-xs transition-colors",
                        currentRole === role
                          ? "bg-ccib-navy text-white ring-1 ring-ccib-gold font-semibold"
                          : "bg-white/5 text-white/75 hover:bg-white/10"
                      )}
                    >
                      <div>{p.titleThai}</div>
                      <div className="text-[10px] text-white/60">{p.displayName}</div>
                    </button>
                  );
                })}
              </div>

              {/* Navigation Links */}
              <div className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors",
                        active
                          ? "bg-ccib-navy text-white font-semibold"
                          : "text-white/75 hover:bg-white/10"
                      )}
                    >
                      <Icon className="w-4 h-4 text-ccib-cyan" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Reset & Official Links */}
              <div className="pt-3 border-t border-white/10 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    resetDemoState();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> รีเซ็ตข้อมูล Prototype
                </button>
                <a
                  href="https://ccib.go.th"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-white/15 text-xs text-ccib-gold"
                >
                  เว็บไซต์ทางการ ccib.go.th <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Rank Validation Override Modal */}
      <RankValidationModal />

      {/* Floating Toast Notification */}
      {toast && (
        <div
          className="fixed bottom-20 lg:bottom-5 right-3 sm:right-5 z-50 max-w-sm w-[calc(100vw-1.5rem)] rounded-xl shadow-2xl border p-3.5 bg-white flex items-start gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200"
          role="status"
        >
          <div className="mt-0.5 shrink-0">
            {toast.type === "success" && (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            )}
            {toast.type === "warning" && (
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            )}
            {toast.type === "error" && (
              <ShieldAlert className="w-5 h-5 text-rose-600" />
            )}
            {toast.type === "info" && <Info className="w-5 h-5 text-ccib-navy" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-[#212121]">{toast.title}</div>
            <div className="text-xs text-[#475569] mt-0.5 leading-snug">
              {toast.message}
            </div>
          </div>
          <button
            type="button"
            onClick={dismissToast}
            className="p-1 rounded hover:bg-gray-100 text-[#94A3B8]"
            aria-label="ปิดการแจ้งเตือน"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
