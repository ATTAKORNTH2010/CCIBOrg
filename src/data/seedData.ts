import type {
  AuditLogEntry,
  DivisionWorkload,
  Officer,
  OrgSnapshot,
  PoliceRankCode,
  Position,
  SandboxDraft,
  SkillTag,
  TaskForce,
  UnitNode,
} from "@/types/ccib";
import { computeAuditHash } from "@/lib/utils";

const FIRST_NAMES = [
  "ธนวัฒน์",
  "กิตติศักดิ์",
  "ณัฐพล",
  "ปิยะพงษ์",
  "ศุภชัย",
  "วรเมธ",
  "อธิป",
  "ชานนท์",
  "ภาคภูมิ",
  "ธีรภัทร",
  "สุรเชษฐ์",
  "พงศกร",
  "อภิสิทธิ์",
  "กมลวรรณ",
  "พิมพ์ชนก",
  "นภัสสร",
  "จิรวัฒน์",
  "วีรยุทธ",
  "รณกร",
  "พัชรพล",
  "ชนินทร์",
  "สิรภพ",
  "ทศพล",
  "ปรเมศวร์",
  "กฤตภาส",
  "ชญานิษฐ์",
  "นรินทร์",
  "อนุชา",
  "ภูมิพัฒน์",
  "สุทธิพงษ์",
  "วศิน",
  "ณัฐธิดา",
  "กรวิชญ์",
  "อัครเดช",
  "ธวัชชัย",
  "ปวริศ",
];

const LAST_NAMES = [
  "สุวรรณภูมิ",
  "วัฒนากูล",
  "ศรีสมบัติ",
  "พูลสวัสดิ์",
  "ชัยเจริญ",
  "รุ่งเรืองกิจ",
  "อินทรวิชิต",
  "ประเสริฐศักดิ์",
  "วงศ์สุวรรณ",
  "เกษมสันต์",
  "เจริญรัตน์",
  "ทิพย์สุคนธ์",
  "อัศวเมธี",
  "เลิศปัญญา",
  "ธนากิจ",
  "บุณยเกียรติ",
  "พิพัฒน์พงศ์",
  "ศิริวัฒนา",
  "อมรรัตนกุล",
  "จันทร์เพ็ญ",
  "นาคประเสริฐ",
  "แสงสว่าง",
  "มณีรัตน์",
  "กิตติธาดา",
  "ปิ่นทอง",
  "หงษ์สกุล",
  "ไตรรัตน์",
  "วิริยะกุล",
];

const PREFIX_BY_RANK: Record<PoliceRankCode, string[]> = {
  "ผบช.": ["พล.ต.ท."],
  "รอง ผบช.": ["พล.ต.ต."],
  "ผบก.": ["พล.ต.ต."],
  "รอง ผบก.": ["พ.ต.อ."],
  "ผกก.": ["พ.ต.อ."],
  "รอง ผกก.": ["พ.ต.ท."],
  "สว.": ["พ.ต.ต.", "พ.ต.ท."],
  "รอง สว.": ["ร.ต.อ.", "ร.ต.ท."],
  "ผบ.หมู่": ["ด.ต.", "จ.ส.ต.", "ส.ต.อ."],
};

function buildUnits(): UnitNode[] {
  const units: UnitNode[] = [
    {
      id: "ccib-hq",
      parentId: null,
      divisionId: "ccib-hq",
      code: "CCIB-HQ",
      shortName: "บช.สอท.",
      fullName: "กองบัญชาการตำรวจสืบสวนสอบสวนอาชญากรรมทางเทคโนโลยี",
      level: "bureau",
      location: "อาคารเฉลิมพระเกียรติฯ เมืองทองธานี จ.นนทบุรี",
      jurisdiction: "ทั่วราชอาณาจักร (77 จังหวัด)",
      mission:
        "อำนวยการ ป้องกัน ปราบปราม สืบสวนสอบสวน และสนับสนุนงานนิติวิทยาศาสตร์ดิจิทัลสำหรับอาชญากรรมทางเทคโนโลยีทั่วประเทศ",
      accentColor: "#273880",
    },
    // Division 1: บก.อก.
    {
      id: "div-adm",
      parentId: "ccib-hq",
      divisionId: "div-adm",
      code: "CCIB-ADM",
      shortName: "บก.อก.",
      fullName: "กองบังคับการอำนวยการ บช.สอท.",
      level: "division",
      location: "เมืองทองธานี จ.นนทบุรี",
      jurisdiction: "สนับสนุนงานอำนวยการส่วนกลางทั้งกองบัญชาการ",
      mission:
        "บริหารงานธุรการ กำลังพล ยุทธศาสตร์ ส่งกำลังบำรุง งบประมาณ กฎหมาย กิจการต่างประเทศ และระบบสารสนเทศ",
      accentColor: "#1C4587",
    },
    // Division 2: บก.ตอท.
    {
      id: "div-hic",
      parentId: "ccib-hq",
      divisionId: "div-hic",
      code: "CCIB-HIC",
      shortName: "บก.ตอท.",
      fullName: "กองบังคับการตรวจสอบและวิเคราะห์อาชญากรรมทางเทคโนโลยี",
      level: "division",
      location: "ศูนย์ราชการฯ แจ้งวัฒนะ กรุงเทพฯ",
      jurisdiction: "สนับสนุนทางเทคนิคและนิติวิทยาศาสตร์ดิจิทัลทั่วประเทศ",
      mission:
        "ตรวจพิสูจน์พยานหลักฐานดิจิทัล วิเคราะห์มัลแวร์ สนับสนุนทางไซเบอร์ ความมั่นคงเครือข่าย และปราบปรามการล่วงละเมิดเด็กออนไลน์",
      accentColor: "#00838F",
    },
    // Division 3: บก.สอท. 1
    {
      id: "div-ccib1",
      parentId: "ccib-hq",
      divisionId: "div-ccib1",
      code: "CCIB-DIV1",
      shortName: "บก.สอท. 1",
      fullName: "กองบังคับการตำรวจสืบสวนสอบสวนอาชญากรรมทางเทคโนโลยี 1",
      level: "division",
      location: "ศูนย์ราชการฯ แจ้งวัฒนะ กรุงเทพฯ",
      jurisdiction: "เขตพื้นที่ บช.น. (กรุงเทพมหานคร)",
      jurisdictionRegions: ["บช.น."],
      mission:
        "สืบสวนสอบสวนและปราบปรามอาชญากรรมทางเทคโนโลยีในเขตพื้นที่กรุงเทพมหานคร (บช.น.)",
      accentColor: "#273880",
    },
    // Division 4: บก.สอท. 2
    {
      id: "div-ccib2",
      parentId: "ccib-hq",
      divisionId: "div-ccib2",
      code: "CCIB-DIV2",
      shortName: "บก.สอท. 2",
      fullName: "กองบังคับการตำรวจสืบสวนสอบสวนอาชญากรรมทางเทคโนโลยี 2",
      level: "division",
      location: "เมืองทองธานี จ.นนทบุรี",
      jurisdiction: "เขตพื้นที่ ภ.1, ภ.2 และ ภ.7 (กลางตอนล่าง-ตะวันออก-ตะวันตก)",
      jurisdictionRegions: ["ภ.1", "ภ.2", "ภ.7"],
      mission:
        "สืบสวนสอบสวนอาชญากรรมทางเทคโนโลยีครอบคลุมปริมณฑล ภาคกลางตอนล่าง ภาคตะวันออก และภาคตะวันตก",
      accentColor: "#273880",
    },
    // Division 5: บก.สอท. 3
    {
      id: "div-ccib3",
      parentId: "ccib-hq",
      divisionId: "div-ccib3",
      code: "CCIB-DIV3",
      shortName: "บก.สอท. 3",
      fullName: "กองบังคับการตำรวจสืบสวนสอบสวนอาชญากรรมทางเทคโนโลยี 3",
      level: "division",
      location: "อ.เมือง จ.ขอนแก่น",
      jurisdiction: "เขตพื้นที่ ภ.3 และ ภ.4 (ภาคตะวันออกเฉียงเหนือ)",
      jurisdictionRegions: ["ภ.3", "ภ.4"],
      mission:
        "สืบสวนสอบสวนอาชญากรรมทางเทคโนโลยีครอบคลุม 20 จังหวัดภาคตะวันออกเฉียงเหนือ",
      accentColor: "#273880",
    },
    // Division 6: บก.สอท. 4
    {
      id: "div-ccib4",
      parentId: "ccib-hq",
      divisionId: "div-ccib4",
      code: "CCIB-DIV4",
      shortName: "บก.สอท. 4",
      fullName: "กองบังคับการตำรวจสืบสวนสอบสวนอาชญากรรมทางเทคโนโลยี 4",
      level: "division",
      location: "อ.เมือง จ.เชียงใหม่",
      jurisdiction: "เขตพื้นที่ ภ.5 และ ภ.6 (ภาคเหนือ-กลางตอนบน)",
      jurisdictionRegions: ["ภ.5", "ภ.6"],
      mission:
        "สืบสวนสอบสวนอาชญากรรมทางเทคโนโลยีครอบคลุมภาคเหนือและภาคกลางตอนบน รวมถึงอาชญากรรมไซเบอร์ชายแดน",
      accentColor: "#273880",
    },
    // Division 7: บก.สอท. 5
    {
      id: "div-ccib5",
      parentId: "ccib-hq",
      divisionId: "div-ccib5",
      code: "CCIB-DIV5",
      shortName: "บก.สอท. 5",
      fullName: "กองบังคับการตำรวจสืบสวนสอบสวนอาชญากรรมทางเทคโนโลยี 5",
      level: "division",
      location: "อ.เมือง จ.สุราษฎร์ธานี / สงขลา",
      jurisdiction: "เขตพื้นที่ ภ.8 และ ภ.9 (ภาคใต้)",
      jurisdictionRegions: ["ภ.8", "ภ.9"],
      mission:
        "สืบสวนสอบสวนอาชญากรรมทางเทคโนโลยีครอบคลุม 14 จังหวัดภาคใต้",
      accentColor: "#273880",
    },
  ];

  // Official sub-units of บก.อก. (7 sections per Ministerial Regulation)
  const admSubs: Array<[string, string, string]> = [
    ["ฝอ.1 บก.อก.", "ฝ่ายธุรการและกำลังพล", "บริหารอัตรากำลัง แต่งตั้งโยกย้าย ทะเบียนพล และงานสารบรรณ"],
    ["ฝอ.2 บก.อก.", "ฝ่ายยุทธศาสตร์", "จัดทำแผนยุทธศาสตร์ ตัวชี้วัด แผนปฏิบัติราชการ และติดตามประเมินผล"],
    ["ฝอ.3 บก.อก.", "ฝ่ายส่งกำลังบำรุง", "จัดหาเครื่องมือพิเศษ ครุภัณฑ์ พัสดุ และบำรุงรักษายุทโธปกรณ์"],
    ["ฝอ.4 บก.อก.", "ฝ่ายงบประมาณและการเงิน", "จัดทำงบประมาณ ควบคุมเบิกจ่าย และตรวจสอบบัญชีการเงิน"],
    ["ฝอ.5 บก.อก.", "ฝ่ายกฎหมายและวินัย", "งานนิติการ ร่างระเบียบ วินัยข้าราชการตำรวจ และการดำเนินการทางกฎหมาย"],
    ["ฝอ.6 บก.อก.", "ฝ่ายกิจการต่างประเทศ", "ประสานงานตำรวจสากล (INTERPOL) และความร่วมมือระหว่างประเทศด้านไซเบอร์"],
    ["ฝอ.7 บก.อก.", "ฝ่ายเทคโนโลยีสารสนเทศ", "ดูแลโครงสร้างพื้นฐานไอที เครือข่ายสารสนเทศ และระบบงานดิจิทัลของ บช.สอท."],
  ];
  admSubs.forEach(([shortName, fullName, mission], idx) => {
    units.push({
      id: `sub-adm-${idx + 1}`,
      parentId: "div-adm",
      divisionId: "div-adm",
      code: `ADM-S${idx + 1}`,
      shortName,
      fullName: `${fullName} บก.อก. บช.สอท.`,
      level: "subdivision",
      location: "เมืองทองธานี จ.นนทบุรี",
      mission,
    });
  });

  // Official groups of บก.ตอท. (6 technical units per Ministerial Regulation)
  const hicSubs: Array<[string, string, string]> = [
    ["ฝอ. บก.ตอท.", "ฝ่ายอำนวยการ บก.ตอท.", "สนับสนุนงานธุรการ กำลังพล และประสานงานปฏิบัติการทางเทคนิค"],
    [
      "กลุ่มงานตรวจพิสูจน์ฯ",
      "กลุ่มงานตรวจพิสูจน์พยานหลักฐานดิจิทัล",
      "ตรวจพิสูจน์คอมพิวเตอร์ โทรศัพท์มือถือ อุปกรณ์จัดเก็บข้อมูล และจัดทำรายงานพยานหลักฐานดิจิทัล",
    ],
    [
      "กลุ่มงานสนับสนุนไซเบอร์",
      "กลุ่มงานสนับสนุนทางไซเบอร์",
      "สนับสนุนเครื่องมือวิเคราะห์ข้อมูล แกะรอยคริปโตเคอร์เรนซี และข่าวกรองทางไซเบอร์",
    ],
    [
      "กลุ่มงานป้องกันฯ",
      "กลุ่มงานป้องกันอาชญากรรมทางเทคโนโลยี",
      "วิเคราะห์รูปแบบกลโกง เผยแพร่เตือนภัยไซเบอร์ และสร้างภูมิคุ้มกันดิจิทัลให้ประชาชน",
    ],
    [
      "กลุ่มงานความมั่นคงไซเบอร์",
      "กลุ่มงานรักษาความมั่นคงปลอดภัยทางไซเบอร์",
      "เฝ้าระวังภัยคุกคาม วิเคราะห์มัลแวร์ และรับมือเหตุการณ์เจาะระบบ (CERT)",
    ],
    [
      "กลุ่มงานต่อต้านล่วงละเมิดเด็กฯ",
      "กลุ่มงานต่อต้านการล่วงละเมิดทางเพศต่อเด็กทางอินเทอร์เน็ต",
      "สืบสวนปราบปรามสื่อลามกอนาจารเด็กและการแสวงหาประโยชน์ทางเพศเด็กออนไลน์ (TICAC)",
    ],
  ];
  hicSubs.forEach(([shortName, fullName, mission], idx) => {
    units.push({
      id: `sub-hic-${idx + 1}`,
      parentId: "div-hic",
      divisionId: "div-hic",
      code: `HIC-G${idx + 1}`,
      shortName,
      fullName,
      level: idx === 0 ? "subdivision" : "group",
      location: "ศูนย์ราชการฯ แจ้งวัฒนะ กรุงเทพฯ",
      mission,
    });
  });

  // Official sub-units for บก.สอท. 1 - 5 (7 identical statutory units each)
  const opsDivisions = [
    { id: "div-ccib1", num: 1, loc: "กรุงเทพมหานคร" },
    { id: "div-ccib2", num: 2, loc: "จ.นนทบุรี / ปริมณฑล-ตะวันออก-ตะวันตก" },
    { id: "div-ccib3", num: 3, loc: "จ.ขอนแก่น / ภาคอีสาน" },
    { id: "div-ccib4", num: 4, loc: "จ.เชียงใหม่ / ภาคเหนือ" },
    { id: "div-ccib5", num: 5, loc: "จ.สุราษฎร์ธานี / ภาคใต้" },
  ];

  const opsTemplate: Array<{
    key: string;
    shortSuffix: string;
    fullPrefix: string;
    level: "subdivision" | "group";
    mission: string;
  }> = [
    {
      key: "adm",
      shortSuffix: "ฝอ.",
      fullPrefix: "ฝ่ายอำนวยการ",
      level: "subdivision",
      mission: "งานธุรการ กำลังพล สารบรรณ และประสานงานคดีในสังกัดกองบังคับการ",
    },
    {
      key: "sub1",
      shortSuffix: "กก.1",
      fullPrefix: "กองกำกับการ 1",
      level: "subdivision",
      mission: "สืบสวนสอบสวนคดีหลอกลวงซื้อขายออนไลน์และฉ้อโกงประชาชนทางอิเล็กทรอนิกส์",
    },
    {
      key: "sub2",
      shortSuffix: "กก.2",
      fullPrefix: "กองกำกับการ 2",
      level: "subdivision",
      mission: "สืบสวนสอบสวนแก๊งคอลเซ็นเตอร์ เครือข่ายบัญชีม้า และอาชญากรรมทางการเงิน",
    },
    {
      key: "sub3",
      shortSuffix: "กก.3",
      fullPrefix: "กองกำกับการ 3",
      level: "subdivision",
      mission: "สืบสวนสอบสวนคดีหลอกลงทุน สินทรัพย์ดิจิทัล และเว็บพนันออนไลน์",
    },
    {
      key: "sub4",
      shortSuffix: "กก.4",
      fullPrefix: "กองกำกับการ 4",
      level: "subdivision",
      mission: "สืบสวนสอบสวนความผิดตาม พ.ร.บ.คอมพิวเตอร์ การเจาะระบบ และมัลแวร์",
    },
    {
      key: "intel",
      shortSuffix: "กก.วิเคราะห์ข่าวฯ",
      fullPrefix: "กองกำกับการวิเคราะห์ข่าวและเครื่องมือพิเศษ",
      level: "subdivision",
      mission: "วิเคราะห์ข้อมูลข่าวกรองไซเบอร์ OSINT สะกดรอยดิจิทัล และสนับสนุนเครื่องมือพิเศษ",
    },
    {
      key: "inv",
      shortSuffix: "กลุ่มงานสอบสวน",
      fullPrefix: "กลุ่มงานสอบสวน",
      level: "group",
      mission: "รวบรวมพยานหลักฐาน ทำสำนวนคดีไซเบอร์ที่ซับซ้อน และประสานพนักงานอัยการ",
    },
  ];

  opsDivisions.forEach((div) => {
    opsTemplate.forEach((tpl, idx) => {
      units.push({
        id: `sub-d${div.num}-${tpl.key}`,
        parentId: div.id,
        divisionId: div.id,
        code: `D${div.num}-U${idx + 1}`,
        shortName: `${tpl.shortSuffix} บก.สอท.${div.num}`,
        fullName: `${tpl.fullPrefix} บก.สอท. ${div.num}`,
        level: tpl.level,
        location: div.loc,
        mission: tpl.mission,
      });
    });
  });

  return units;
}

function getSkillsForUnit(unit: UnitNode, rank: PoliceRankCode, idx: number): SkillTag[] {
  const pool: SkillTag[] = [];
  if (unit.id === "sub-hic-2") {
    pool.push("Digital Forensics", "Malware Analysis", "Network Security");
  } else if (unit.id === "sub-hic-3") {
    pool.push("Crypto Tracing", "OSINT", "Financial Crime");
  } else if (unit.id === "sub-hic-5") {
    pool.push("Network Security", "Malware Analysis", "Digital Forensics");
  } else if (unit.id === "sub-hic-6") {
    pool.push("ICAC / Child Protection", "OSINT", "Digital Forensics");
  } else if (unit.id.includes("intel")) {
    pool.push("OSINT", "Crypto Tracing", "Digital Forensics");
  } else if (unit.id.includes("inv")) {
    pool.push("Cyber Law", "Financial Crime", "Digital Forensics");
  } else if (unit.id.includes("sub2")) {
    pool.push("Financial Crime", "OSINT", "Cyber Law");
  } else if (unit.id.includes("sub3")) {
    pool.push("Crypto Tracing", "Financial Crime", "OSINT");
  } else if (unit.id.includes("sub4")) {
    pool.push("Malware Analysis", "Network Security", "Digital Forensics");
  } else if (unit.divisionId === "div-adm") {
    pool.push("Cyber Law", "Network Security");
  } else {
    pool.push("OSINT", "Financial Crime", "Cyber Law");
  }

  // Deterministically select 2-3 skills
  const result = new Set<SkillTag>();
  result.add(pool[idx % pool.length]);
  if (pool.length > 1) {
    result.add(pool[(idx + 1) % pool.length]);
  }
  if (rank === "ผกก." || rank === "รอง ผกก." || idx % 3 === 0) {
    if (pool.length > 2) result.add(pool[2]);
  }
  return Array.from(result);
}

function buildInitialSnapshot(): OrgSnapshot {
  const units = buildUnits();
  const positions: Position[] = [];
  const officers: Officer[] = [];

  let officerCounter = 1;
  let posCounter = 1;

  const createOfficer = (
    rank: PoliceRankCode,
    unit: UnitNode,
    primaryPositionId: string | null,
    detachedToUnitId: string | null = null,
    customSkills?: SkillTag[]
  ): Officer => {
    const idx = officerCounter++;
    const firstName = FIRST_NAMES[(idx * 7) % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(idx * 11 + 3) % LAST_NAMES.length];
    const prefixes = PREFIX_BY_RANK[rank];
    const policeRankPrefix = prefixes[idx % prefixes.length];
    const badgeNumber = `CCIB-${String(1000 + idx * 7).slice(0, 4)}`;

    const baseCaseLoad =
      unit.divisionId === "div-adm"
        ? 4 + (idx % 6)
        : unit.divisionId === "div-ccib2" || unit.divisionId === "div-ccib3"
        ? 22 + (idx % 18)
        : unit.divisionId === "div-ccib1"
        ? 18 + (idx % 16)
        : 12 + (idx % 14);

    return {
      id: `off-${String(idx).padStart(3, "0")}`,
      badgeNumber,
      policeRankPrefix,
      rank,
      firstName,
      lastName,
      primaryPositionId,
      dutyStatus:
        primaryPositionId === null
          ? "unassigned"
          : detachedToUnitId
          ? "detached"
          : "active",
      detachedToUnitId,
      skills: customSkills ?? getSkillsForUnit(unit, rank, idx),
      activeCaseLoad: primaryPositionId === null ? 0 : baseCaseLoad,
      yearsOfService: Math.max(2, 28 - (idx % 19)),
      clearanceLevel:
        rank === "ผบช." || rank === "รอง ผบช." || rank === "ผบก."
          ? "TOP SECRET"
          : rank === "รอง ผบก." || rank === "ผกก." || unit.divisionId === "div-hic"
          ? "SECRET"
          : "CONFIDENTIAL",
    };
  };

  const addPositionSlot = (
    unit: UnitNode,
    title: string,
    requiredRank: PoliceRankCode,
    mode: "filled" | "vacant" | "detached",
    detachedToUnitId: string | null = null
  ) => {
    const pIdx = posCounter++;
    const posId = `pos-${String(pIdx).padStart(3, "0")}`;
    const posCode = `${unit.code}-${String(pIdx).padStart(3, "0")}`;

    if (mode === "vacant") {
      positions.push({
        id: posId,
        code: posCode,
        unitId: unit.id,
        title,
        requiredRank,
        assignedOfficerId: null,
        detachedToUnitId: null,
      });
      return;
    }

    const officer = createOfficer(
      requiredRank,
      unit,
      posId,
      mode === "detached" ? detachedToUnitId : null
    );
    officers.push(officer);
    positions.push({
      id: posId,
      code: posCode,
      unitId: unit.id,
      title,
      requiredRank,
      assignedOfficerId: officer.id,
      detachedToUnitId: mode === "detached" ? detachedToUnitId : null,
    });
  };

  // Seed positions for every unit with realistic vacancy & detached distribution
  // Note: บก.สอท. 2 & บก.สอท. 3 intentionally have higher vacancy rates to highlight manpower-workload pressure on Dashboard!
  units.forEach((unit, uIdx) => {
    if (unit.level === "bureau") {
      addPositionSlot(unit, "ผู้บัญชาการ บช.สอท.", "ผบช.", "filled");
      addPositionSlot(unit, "รอง ผบช.สอท. (งานสืบสวน)", "รอง ผบช.", "filled");
      addPositionSlot(unit, "รอง ผบช.สอท. (งานสอบสวน)", "รอง ผบช.", "filled");
      addPositionSlot(unit, "รอง ผบช.สอท. (งานเทคนิคและป้องกัน)", "รอง ผบช.", "filled");
      return;
    }

    if (unit.level === "division") {
      addPositionSlot(unit, `ผู้บังคับการ ${unit.shortName}`, "ผบก.", "filled");
      addPositionSlot(unit, `รอง ผบก. ${unit.shortName} (1)`, "รอง ผบก.", "filled");
      const secondDeputyVacant = unit.id === "div-ccib3";
      addPositionSlot(
        unit,
        `รอง ผบก. ${unit.shortName} (2)`,
        "รอง ผบก.",
        secondDeputyVacant ? "vacant" : "filled"
      );
      return;
    }

    // Sub-divisions and technical groups
    const isHighPressureDiv =
      unit.divisionId === "div-ccib2" || unit.divisionId === "div-ccib3";
    const isHic = unit.divisionId === "div-hic";
    const isAdm = unit.divisionId === "div-adm";

    // Head of sub-division / group (ผกก.)
    const headVacant =
      unit.id === "sub-d1-sub3" ||
      unit.id === "sub-d2-intel" ||
      unit.id === "sub-d3-sub2" ||
      unit.id === "sub-hic-5";
    addPositionSlot(
      unit,
      unit.level === "group"
        ? `ผกก.(กลุ่มงาน) ${unit.shortName}`
        : `ผู้กำกับการ ${unit.shortName}`,
      "ผกก.",
      headVacant ? "vacant" : "filled"
    );

    // รอง ผกก.
    const depStatus: "filled" | "vacant" | "detached" =
      unit.id === "sub-d4-intel"
        ? "detached"
        : unit.id === "sub-d2-sub2" || unit.id === "sub-d3-sub3" || unit.id === "sub-d5-sub4"
        ? "vacant"
        : "filled";
    addPositionSlot(
      unit,
      `รอง ผกก. ${unit.shortName}`,
      "รอง ผกก.",
      depStatus,
      depStatus === "detached" ? "sub-hic-3" : null
    );

    // สว. (Inspector)
    const inspVacant =
      (isHighPressureDiv && uIdx % 3 === 0) ||
      unit.id === "sub-d1-intel" ||
      unit.id === "sub-hic-2" ||
      unit.id === "sub-adm-7";
    const inspDetached =
      !inspVacant &&
      (unit.id === "sub-d5-intel" ||
        unit.id === "sub-d4-sub3" ||
        unit.id === "sub-adm-6");
    addPositionSlot(
      unit,
      `สารวัตร ${unit.shortName}`,
      "สว.",
      inspVacant ? "vacant" : inspDetached ? "detached" : "filled",
      inspDetached ? (unit.id === "sub-adm-6" ? "div-ccib1" : "sub-hic-2") : null
    );

    // รอง สว. (Deputy Inspector)
    const subInspVacant =
      (isHighPressureDiv && uIdx % 2 === 1) ||
      (isHic && uIdx % 3 === 1) ||
      unit.id === "sub-d1-sub2" ||
      unit.id === "sub-d4-sub4";
    const subInspDetached =
      !subInspVacant &&
      (unit.id === "sub-d1-sub4" ||
        unit.id === "sub-d2-sub1" ||
        unit.id === "sub-d3-sub4");
    addPositionSlot(
      unit,
      `รอง สว. ${unit.shortName}`,
      "รอง สว.",
      subInspVacant ? "vacant" : subInspDetached ? "detached" : "filled",
      subInspDetached ? "sub-hic-3" : null
    );

    // ผบ.หมู่ (Squad Leader) — add 1 for บก.อก./บก.ตอท. or 2 for operational investigative units
    const squadCount = isAdm ? 1 : 2;
    for (let s = 1; s <= squadCount; s++) {
      const sqVacant =
        (s === 2 && isHighPressureDiv && uIdx % 2 === 0) ||
        (s === 2 && unit.id === "sub-d1-inv") ||
        (s === 2 && unit.id === "sub-d5-sub2") ||
        (s === 1 && unit.id === "sub-hic-6");
      const sqDetached =
        !sqVacant &&
        s === 1 &&
        (unit.id === "sub-d3-sub1" || unit.id === "sub-d5-sub3");

      addPositionSlot(
        unit,
        `ผบ.หมู่ ${unit.shortName} (${s})`,
        "ผบ.หมู่",
        sqVacant ? "vacant" : sqDetached ? "detached" : "filled",
        sqDetached ? "div-adm" : null
      );
    }
  });

  // 10 Unassigned / Incoming Transfer Officers in the Personnel Pool for instant Drag & Drop testing!
  const hqUnit = units[0];
  const poolSpecs: Array<{
    rank: PoliceRankCode;
    prefix: string;
    firstName: string;
    lastName: string;
    skills: SkillTag[];
    years: number;
  }> = [
    {
      rank: "ผกก.",
      prefix: "พ.ต.อ.",
      firstName: "ภูมิรพี",
      lastName: "โชติวัฒน์",
      skills: ["Crypto Tracing", "OSINT", "Financial Crime"],
      years: 19,
    },
    {
      rank: "ผกก.",
      prefix: "พ.ต.อ.",
      firstName: "เอกลักษณ์",
      lastName: "ศิริเจริญ",
      skills: ["Network Security", "Malware Analysis", "Digital Forensics"],
      years: 18,
    },
    {
      rank: "รอง ผกก.",
      prefix: "พ.ต.ท.",
      firstName: "ธีรยุทธ",
      lastName: "กิตติคุณ",
      skills: ["Financial Crime", "Cyber Law", "OSINT"],
      years: 14,
    },
    {
      rank: "รอง ผกก.",
      prefix: "พ.ต.ท.",
      firstName: "ณัฐกฤตา",
      lastName: "อัครพงศ์",
      skills: ["Digital Forensics", "ICAC / Child Protection"],
      years: 13,
    },
    {
      rank: "สว.",
      prefix: "พ.ต.ต.",
      firstName: "ปฏิภาณ",
      lastName: "รัตนโกสินทร์",
      skills: ["Malware Analysis", "Digital Forensics", "Network Security"],
      years: 10,
    },
    {
      rank: "สว.",
      prefix: "พ.ต.ต.",
      firstName: "ชญานิน",
      lastName: "วงศ์วานิช",
      skills: ["Crypto Tracing", "OSINT"],
      years: 9,
    },
    {
      rank: "รอง สว.",
      prefix: "ร.ต.อ.",
      firstName: "กฤติน",
      lastName: "แสงจันทร์",
      skills: ["OSINT", "Financial Crime"],
      years: 7,
    },
    {
      rank: "รอง สว.",
      prefix: "ร.ต.ท.",
      firstName: "พัชราภรณ์",
      lastName: "สุทธินันท์",
      skills: ["Cyber Law", "ICAC / Child Protection"],
      years: 6,
    },
    {
      rank: "ผบ.หมู่",
      prefix: "ส.ต.อ.",
      firstName: "ธนกฤต",
      lastName: "ใจดี",
      skills: ["Digital Forensics", "Network Security"],
      years: 5,
    },
    {
      rank: "ผบ.หมู่",
      prefix: "ด.ต.",
      firstName: "สมชาย",
      lastName: "พิทักษ์ไทย",
      skills: ["OSINT", "Financial Crime"],
      years: 11,
    },
  ];

  poolSpecs.forEach((spec) => {
    const base = createOfficer(spec.rank, hqUnit, null, null, spec.skills);
    officers.push({
      ...base,
      policeRankPrefix: spec.prefix,
      firstName: spec.firstName,
      lastName: spec.lastName,
      yearsOfService: spec.years,
      dutyStatus: "unassigned",
      primaryPositionId: null,
      detachedToUnitId: null,
      activeCaseLoad: 0,
    });
  });

  return { units, positions, officers };
}

export const INITIAL_PRODUCTION_SNAPSHOT: OrgSnapshot = buildInitialSnapshot();

export const DIVISION_WORKLOADS: DivisionWorkload[] = [
  {
    divisionId: "div-ccib1",
    jurisdictionCode: "บช.น.",
    jurisdictionName: "กรุงเทพมหานคร (บช.น.)",
    provincesCount: 1,
    monthlyCyberCases: 4820,
    pendingCases: 1340,
    clearanceRate: 72.2,
    categories: {
      onlineShoppingFraud: 1620,
      callCenterMule: 1380,
      cryptoInvestmentScam: 980,
      gamblingMalware: 520,
      otherCyber: 320,
    },
  },
  {
    divisionId: "div-ccib2",
    jurisdictionCode: "ภ.1 / ภ.2 / ภ.7",
    jurisdictionName: "ภาคกลางตอนล่าง ตะวันออก และตะวันตก",
    provincesCount: 25,
    monthlyCyberCases: 6150,
    pendingCases: 2290,
    clearanceRate: 62.8,
    categories: {
      onlineShoppingFraud: 2150,
      callCenterMule: 1920,
      cryptoInvestmentScam: 1090,
      gamblingMalware: 640,
      otherCyber: 350,
    },
  },
  {
    divisionId: "div-ccib3",
    jurisdictionCode: "ภ.3 / ภ.4",
    jurisdictionName: "ภาคตะวันออกเฉียงเหนือ (อีสาน)",
    provincesCount: 20,
    monthlyCyberCases: 5280,
    pendingCases: 2040,
    clearanceRate: 61.4,
    categories: {
      onlineShoppingFraud: 2010,
      callCenterMule: 1690,
      cryptoInvestmentScam: 680,
      gamblingMalware: 610,
      otherCyber: 290,
    },
  },
  {
    divisionId: "div-ccib4",
    jurisdictionCode: "ภ.5 / ภ.6",
    jurisdictionName: "ภาคเหนือ และภาคกลางตอนบน",
    provincesCount: 17,
    monthlyCyberCases: 3420,
    pendingCases: 980,
    clearanceRate: 71.3,
    categories: {
      onlineShoppingFraud: 1210,
      callCenterMule: 1090,
      cryptoInvestmentScam: 510,
      gamblingMalware: 390,
      otherCyber: 220,
    },
  },
  {
    divisionId: "div-ccib5",
    jurisdictionCode: "ภ.8 / ภ.9",
    jurisdictionName: "ภาคใต้ (14 จังหวัด)",
    provincesCount: 14,
    monthlyCyberCases: 2960,
    pendingCases: 820,
    clearanceRate: 72.3,
    categories: {
      onlineShoppingFraud: 1120,
      callCenterMule: 870,
      cryptoInvestmentScam: 420,
      gamblingMalware: 360,
      otherCyber: 190,
    },
  },
];

function buildInitialTaskForces(snapshot: OrgSnapshot): TaskForce[] {
  const bySkill = (skill: SkillTag, limit: number): string[] =>
    snapshot.officers
      .filter((o) => o.primaryPositionId !== null && o.skills.includes(skill))
      .slice(0, limit)
      .map((o) => o.id);

  const cryptoTeam = Array.from(
    new Set([...bySkill("Crypto Tracing", 4), ...bySkill("Financial Crime", 3)])
  ).slice(0, 6);

  const callCenterTeam = Array.from(
    new Set([...bySkill("Financial Crime", 4), ...bySkill("OSINT", 4)])
  ).slice(0, 7);

  const forensicTeam = Array.from(
    new Set([
      ...bySkill("Digital Forensics", 3),
      ...bySkill("Malware Analysis", 3),
      ...bySkill("Network Security", 2),
    ])
  ).slice(0, 5);

  return [
    {
      id: "tf-001",
      code: "TF-CCIB-2569-01",
      name: "ชุดปฏิบัติการปราบปรามบัญชีม้าและ Call Center ข้ามชาติ",
      mission:
        "บูรณาการกำลังพลข้าม บก.สอท. 1–5 เพื่อตัดวงจรซิมบ็อกซ์ บัญชีม้าองค์กร และอายัดทรัพย์สินจากคดีแจ้งความออนไลน์เร่งด่วน",
      priority: "critical",
      status: "active",
      leadOfficerId: callCenterTeam[0] ?? null,
      requiredSkills: ["Financial Crime", "OSINT", "Cyber Law"],
      memberOfficerIds: callCenterTeam,
      createdAt: "2026-11-18T09:30:00+07:00",
      targetCases: 342,
    },
    {
      id: "tf-002",
      code: "TF-CCIB-2569-02",
      name: "ชุดสืบสวนแกะรอยคริปโตเคอร์เรนซีและ Hybrid Scam",
      mission:
        "ติดตามเส้นทางสินทรัพย์ดิจิทัลบน Blockchain ประสาน Exchange ต่างประเทศ และยึดอายัดเหรียญดิจิทัลคืนผู้เสียหาย",
      priority: "high",
      status: "active",
      leadOfficerId: cryptoTeam[0] ?? null,
      requiredSkills: ["Crypto Tracing", "Financial Crime", "OSINT"],
      memberOfficerIds: cryptoTeam,
      createdAt: "2026-11-24T13:15:00+07:00",
      targetCases: 128,
    },
    {
      id: "tf-003",
      code: "TF-CCIB-2569-03",
      name: "ชุดตรวจพิสูจน์หลักฐานดิจิทัลและวิเคราะห์มัลแวร์ดูดเงิน",
      mission:
        "Reverse Engineering แอปพลิเคชันดูดเงิน (APK Malware) ตรวจพิสูจน์เซิร์ฟเวอร์ C2 และสนับสนุนข้อมูลทางเทคนิคให้พนักงานสอบสวน",
      priority: "high",
      status: "active",
      leadOfficerId: forensicTeam[0] ?? null,
      requiredSkills: ["Malware Analysis", "Digital Forensics", "Network Security"],
      memberOfficerIds: forensicTeam,
      createdAt: "2026-12-01T10:00:00+07:00",
      targetCases: 89,
    },
  ];
}

export const INITIAL_TASK_FORCES: TaskForce[] = buildInitialTaskForces(
  INITIAL_PRODUCTION_SNAPSHOT
);

function buildSampleSandboxDraft(base: OrgSnapshot): SandboxDraft {
  // Clone snapshot and pre-apply 3 realistic simulated transfers so users can immediately inspect Before vs After Diff!
  const working: OrgSnapshot = structuredClone(base);

  const fillVacancy = (officerRank: PoliceRankCode, targetUnitPrefix: string) => {
    const vacantPos = working.positions.find(
      (p) =>
        p.assignedOfficerId === null &&
        p.requiredRank === officerRank &&
        p.unitId.startsWith(targetUnitPrefix)
    );
    const poolOfficer = working.officers.find(
      (o) => o.primaryPositionId === null && o.rank === officerRank
    );
    if (vacantPos && poolOfficer) {
      vacantPos.assignedOfficerId = poolOfficer.id;
      poolOfficer.primaryPositionId = vacantPos.id;
      poolOfficer.dutyStatus = "active";
    }
  };

  fillVacancy("ผกก.", "sub-d2-");
  fillVacancy("ผกก.", "sub-d3-");
  fillVacancy("รอง ผกก.", "sub-d2-");
  fillVacancy("สว.", "sub-hic-");

  return {
    id: "draft-2569-rot-01",
    name: "ร่างคำสั่งแต่งตั้งโยกย้ายวาระประจำปี 2569 (ฉบับที่ 1)",
    description:
      "แผนเสริมกำลังพลระดับ ผกก.–สว. ให้ บก.สอท. 2, บก.สอท. 3 และ บก.ตอท. เพื่อลดภาระคดีค้างสะสมและเติมเต็มตำแหน่งว่างหลัก",
    createdAt: "2026-12-08T14:20:00+07:00",
    updatedAt: "2026-12-10T11:05:00+07:00",
    createdBy: "พ.ต.อ. กิตติพงศ์ วัฒนากูล",
    baseSnapshot: structuredClone(base),
    workingSnapshot: working,
    mutationCount: 4,
  };
}

export const INITIAL_SANDBOX_DRAFTS: SandboxDraft[] = [
  buildSampleSandboxDraft(INITIAL_PRODUCTION_SNAPSHOT),
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "aud-001",
    timestamp: "2026-12-08T14:20:00+07:00",
    actorName: "พ.ต.อ. กิตติพงศ์ วัฒนากูล",
    actorRole: "bureau_admin",
    scope: "SANDBOX",
    draftName: "ร่างคำสั่งแต่งตั้งโยกย้ายวาระประจำปี 2569 (ฉบับที่ 1)",
    actionType: "SANDBOX_CREATE",
    targetLabel: "draft-2569-rot-01",
    divisionId: "ccib-hq",
    beforeSummary: "Production Snapshot (240+ ตำแหน่ง)",
    afterSummary: "สร้าง Draft จำลองการแต่งตั้งโยกย้ายประจำปี 2569 พร้อมแผนเสริมกำลัง 4 อัตรา",
    validationSeverity: "valid",
    hash: computeAuditHash("aud-001|SANDBOX_CREATE|draft-2569-rot-01"),
  },
  {
    id: "aud-002",
    timestamp: "2026-12-09T09:45:12+07:00",
    actorName: "พ.ต.อ. กิตติพงศ์ วัฒนากูล",
    actorRole: "bureau_admin",
    scope: "PRODUCTION",
    actionType: "TOGGLE_DETACHED",
    targetLabel: "รอง ผกก. กก.วิเคราะห์ข่าวฯ บก.สอท.4",
    divisionId: "div-ccib4",
    beforeSummary: "ปฏิบัติหน้าที่ประจำ (Active) ณ กก.วิเคราะห์ข่าวฯ บก.สอท.4",
    afterSummary: "ช่วยราชการ (Detached) ณ กลุ่มงานสนับสนุนทางไซเบอร์ บก.ตอท. (ยังคงอัตราต้นสังกัดเดิม)",
    validationSeverity: "valid",
    hash: computeAuditHash("aud-002|TOGGLE_DETACHED|sub-d4-intel"),
  },
  {
    id: "aud-003",
    timestamp: "2026-12-09T15:18:30+07:00",
    actorName: "พ.ต.อ. กิตติพงศ์ วัฒนากูล",
    actorRole: "bureau_admin",
    scope: "PRODUCTION",
    actionType: "TASKFORCE_CREATE",
    targetLabel: "TF-CCIB-2569-01 (ชุดปราบปรามบัญชีม้าและ Call Center)",
    divisionId: "ccib-hq",
    beforeSummary: "ยังไม่มีชุดปฏิบัติการ",
    afterSummary: "จัดตั้งชุดเฉพาะกิจข้าม บก. จำนวน 7 นาย โดยไม่เปลี่ยนแปลงอัตราตำแหน่งหลัก",
    validationSeverity: "valid",
    hash: computeAuditHash("aud-003|TASKFORCE_CREATE|TF-CCIB-2569-01"),
  },
  {
    id: "aud-004",
    timestamp: "2026-12-10T10:12:04+07:00",
    actorName: "พ.ต.ท. ธนกร สิทธิเดช",
    actorRole: "division_admin",
    scope: "PRODUCTION",
    actionType: "ASSIGN_OFFICER",
    targetLabel: "สว. กก.2 บก.สอท.1",
    divisionId: "div-ccib1",
    beforeSummary: "ตำแหน่งว่าง (Vacant) — กรอบอัตรา สว.",
    afterSummary: "บรรจุกำลังพลระดับ สว. ตรงตามชั้นยศ (ผ่านการตรวจสอบเกณฑ์ สกพ. ตร.)",
    validationSeverity: "valid",
    hash: computeAuditHash("aud-004|ASSIGN_OFFICER|sub-d1-sub2"),
  },
];
