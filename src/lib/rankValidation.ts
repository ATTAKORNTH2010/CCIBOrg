import type {
  PoliceRankCode,
  RankMetadata,
  RankValidationResult,
  SkillTag,
  UserPersona,
  UserRole,
} from "@/types/ccib";

export const THAI_POLICE_RANKS: readonly RankMetadata[] = [
  {
    code: "ผบช.",
    level: 1,
    fullNameThai: "ผู้บัญชาการ",
    englishTitle: "Commissioner",
    typicalPrefix: "พล.ต.ท.",
    badgeColor: "#273880",
  },
  {
    code: "รอง ผบช.",
    level: 2,
    fullNameThai: "รองผู้บัญชาการ",
    englishTitle: "Deputy Commissioner",
    typicalPrefix: "พล.ต.ต.",
    badgeColor: "#1F2D66",
  },
  {
    code: "ผบก.",
    level: 3,
    fullNameThai: "ผู้บังคับการ",
    englishTitle: "Commander",
    typicalPrefix: "พล.ต.ต.",
    badgeColor: "#1C4587",
  },
  {
    code: "รอง ผบก.",
    level: 4,
    fullNameThai: "รองผู้บังคับการ",
    englishTitle: "Deputy Commander",
    typicalPrefix: "พ.ต.อ.",
    badgeColor: "#31539A",
  },
  {
    code: "ผกก.",
    level: 5,
    fullNameThai: "ผู้กำกับการ",
    englishTitle: "Superintendent",
    typicalPrefix: "พ.ต.อ.",
    badgeColor: "#3D62AD",
  },
  {
    code: "รอง ผกก.",
    level: 6,
    fullNameThai: "รองผู้กำกับการ",
    englishTitle: "Deputy Superintendent",
    typicalPrefix: "พ.ต.ท.",
    badgeColor: "#526099",
  },
  {
    code: "สว.",
    level: 7,
    fullNameThai: "สารวัตร",
    englishTitle: "Inspector",
    typicalPrefix: "พ.ต.ต.",
    badgeColor: "#0284C7",
  },
  {
    code: "รอง สว.",
    level: 8,
    fullNameThai: "รองสารวัตร",
    englishTitle: "Deputy Inspector",
    typicalPrefix: "ร.ต.อ.",
    badgeColor: "#0E7490",
  },
  {
    code: "ผบ.หมู่",
    level: 9,
    fullNameThai: "ผู้บังคับหมู่",
    englishTitle: "Squad Leader",
    typicalPrefix: "ด.ต.",
    badgeColor: "#475569",
  },
] as const;

export const RANK_LEVEL_MAP: Readonly<Record<PoliceRankCode, number>> =
  THAI_POLICE_RANKS.reduce(
    (acc, item) => {
      acc[item.code] = item.level;
      return acc;
    },
    {} as Record<PoliceRankCode, number>
  );

export const RANK_META_MAP: Readonly<Record<PoliceRankCode, RankMetadata>> =
  THAI_POLICE_RANKS.reduce(
    (acc, item) => {
      acc[item.code] = item;
      return acc;
    },
    {} as Record<PoliceRankCode, RankMetadata>
  );

export const ALL_SKILL_TAGS: readonly {
  tag: SkillTag;
  labelThai: string;
  colorClass: string;
}[] = [
  {
    tag: "Digital Forensics",
    labelThai: "พิสูจน์หลักฐานดิจิทัล",
    colorClass: "bg-[#E8EEF9] text-[#273880] border-[#C5D2EE]",
  },
  {
    tag: "Crypto Tracing",
    labelThai: "แกะรอยคริปโตเคอร์เรนซี",
    colorClass: "bg-[#FEF7DC] text-[#926204] border-[#F1C232]",
  },
  {
    tag: "OSINT",
    labelThai: "ข่าวกรองเปิด (OSINT)",
    colorClass: "bg-[#E0F7FA] text-[#006978] border-[#80DEEA]",
  },
  {
    tag: "Malware Analysis",
    labelThai: "วิเคราะห์มัลแวร์",
    colorClass: "bg-[#FCE8EC] text-[#9F1239] border-[#F6B8C6]",
  },
  {
    tag: "Financial Crime",
    labelThai: "เส้นทางการเงิน / บัญชีม้า",
    colorClass: "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]",
  },
  {
    tag: "Network Security",
    labelThai: "ความมั่นคงปลอดภัยเครือข่าย",
    colorClass: "bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]",
  },
  {
    tag: "ICAC / Child Protection",
    labelThai: "ปราบปรามล่วงละเมิดเด็กออนไลน์",
    colorClass: "bg-[#FFF7ED] text-[#9A3412] border-[#FED7AA]",
  },
  {
    tag: "Cyber Law",
    labelThai: "กฎหมายและสำนวนคดีไซเบอร์",
    colorClass: "bg-[#F3F4F6] text-[#374151] border-[#D1D5DB]",
  },
] as const;

export const USER_PERSONAS: Record<UserRole, UserPersona> = {
  bureau_admin: {
    role: "bureau_admin",
    displayName: "พ.ต.อ. กิตติพงศ์ วัฒนากูล",
    titleThai: "ผู้ดูแลระบบระดับ บช.สอท. (Bureau Admin)",
    badgeNumber: "CCIB-ADM-001",
    scopedDivisionId: null,
    permissionsSummary:
      "สิทธิ์เต็มรูปแบบ: โยกย้ายข้าม บก., ย้ายโครงสร้าง กก., อนุมัติ Sandbox ขึ้น Production และ Override คำเตือนชั้นยศพร้อมบันทึกเหตุผล",
  },
  division_admin: {
    role: "division_admin",
    displayName: "พ.ต.ท. ธนกร สิทธิเดช",
    titleThai: "ผู้ดูแลกำลังพล บก.สอท. 1 (Division Admin)",
    badgeNumber: "CCIB-D1-014",
    scopedDivisionId: "div-ccib1",
    permissionsSummary:
      "สิทธิ์เฉพาะหน่วย บก.สอท. 1: บรรจุ/ย้ายกำลังพลภายใน บก.สอท. 1 และสร้าง Sandbox ได้ แต่ไม่สามารถย้ายข้าม บก. หรืออนุมัติขึ้น Production",
  },
  viewer: {
    role: "viewer",
    displayName: "พล.ต.ต. วรพล เจริญสุข",
    titleThai: "ผู้บริหาร / ผู้สังเกตการณ์ (Viewer)",
    badgeNumber: "CCIB-EXEC-004",
    scopedDivisionId: null,
    permissionsSummary:
      "สิทธิ์อ่านอย่างเดียว (Read-Only): ตรวจสอบผังองค์กร, แดชบอร์ดอัตรากำลัง, ชุดเฉพาะกิจ และประวัติ Audit Log ไม่สามารถแก้ไขโครงสร้าง",
  },
};

/**
 * Validates Thai Police Rank Hierarchy (ผบช. > รอง ผบช. > ผบก. > รอง ผบก. > ผกก. > รอง ผกก. > สว. > รอง สว. > ผบ.หมู่)
 * according to Royal Thai Police personnel rules (สกพ. ตร.).
 */
export function validateRankAssignment(
  officerRank: PoliceRankCode,
  requiredRank: PoliceRankCode
): RankValidationResult {
  const officerLevel = RANK_LEVEL_MAP[officerRank];
  const requiredLevel = RANK_LEVEL_MAP[requiredRank];
  const rankDiff = officerLevel - requiredLevel; // > 0 means officer rank is lower than position requires
  const absDiff = Math.abs(rankDiff);

  if (absDiff === 0) {
    return {
      severity: "valid",
      officerRank,
      requiredRank,
      rankDiff: 0,
      titleThai: "ชั้นยศตรงตามกรอบอัตราตำแหน่ง",
      detailThai: `ข้าราชการตำรวจระดับ "${officerRank}" ตรงตามเกณฑ์อัตราตำแหน่ง "${requiredRank}" ตามระเบียบ สกพ. ตร.`,
      requiresOverrideReason: false,
      blockedForDivisionAdmin: false,
    };
  }

  if (absDiff === 1) {
    const direction =
      rankDiff > 0
        ? `ต่ำกว่ากรอบอัตรา 1 ระดับ (สามารถแต่งตั้งเป็น "รักษาราชการแทน" ได้)`
        : `สูงกว่ากรอบอัตรา 1 ระดับ (การลงตำแหน่งต่ำกว่าชั้นยศเดิมต้องมีเหตุผลประกอบ)`;
    return {
      severity: "warning",
      officerRank,
      requiredRank,
      rankDiff,
      titleThai: `แจ้งเตือนชั้นยศต่าง 1 ระดับ (${officerRank} → ${requiredRank})`,
      detailThai: `ชั้นยศปัจจุบัน "${officerRank}" ${direction} กรุณาระบุเหตุผลหรือคำสั่งประกอบเพื่อบันทึกลง Audit Log`,
      requiresOverrideReason: true,
      blockedForDivisionAdmin: false,
    };
  }

  const direction =
    rankDiff > 0
      ? `ต่ำกว่ากรอบอัตราถึง ${absDiff} ระดับ (ขัดต่อหลักเกณฑ์ ก.ตร. เรื่องการครองตำแหน่ง)`
      : `สูงกว่ากรอบอัตราถึง ${absDiff} ระดับ (ไม่สอดคล้องกับสายบังคับบัญชา)`;
  return {
    severity: "error",
    officerRank,
    requiredRank,
    rankDiff,
    titleThai: `เตือนรุนแรง: ชั้นยศไม่สอดคล้องอย่างมีนัยสำคัญ (${officerRank} → ${requiredRank})`,
    detailThai: `ชั้นยศปัจจุบัน "${officerRank}" ${direction} — Division Admin ไม่ได้รับอนุญาตให้ดำเนินการ (เฉพาะ Bureau Admin สามารถ Override พร้อมระบุเหตุผลพิเศษได้)`,
    requiresOverrideReason: true,
    blockedForDivisionAdmin: true,
  };
}

export function canUserMutateDivision(
  persona: UserPersona,
  divisionId: string,
  mode: "PRODUCTION" | "SANDBOX"
): { allowed: boolean; reason?: string } {
  if (persona.role === "viewer") {
    return {
      allowed: false,
      reason:
        "บัญชีผู้สังเกตการณ์ (Viewer) มีสิทธิ์อ่านอย่างเดียว ไม่สามารถปรับเปลี่ยนโครงสร้างหรือกำลังพลได้",
    };
  }
  if (persona.role === "bureau_admin") {
    return { allowed: true };
  }
  // division_admin
  if (persona.scopedDivisionId && divisionId !== persona.scopedDivisionId) {
    return {
      allowed: false,
      reason: `สิทธิ์ Division Admin จำกัดเฉพาะหน่วยงานในสังกัด บก.สอท. 1 เท่านั้น (ไม่สามารถแก้ไขหน่วยอื่น${
        mode === "SANDBOX" ? "แม้ในโหมด Sandbox" : ""
      })`,
    };
  }
  return { allowed: true };
}
