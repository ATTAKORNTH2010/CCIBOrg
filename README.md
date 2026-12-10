# CCIB Org & Manpower Management Web App (Prototype)

ระบบต้นแบบ (Prototype) สำหรับบริหารจัดการโครงสร้างหน่วยงานและกำลังพล **กองบัญชาการตำรวจสืบสวนสอบสวนอาชญากรรมทางเทคโนโลยี (บช.สอท. / CCIB)** ออกแบบให้รองรับการใช้งานเต็มรูปแบบทั้งบน **Desktop, Tablet และ Mobile**

**Live prototype:** https://ccib-org.vercel.app

> ใช้เป็นต้นแบบ (Prototype) เท่านั้น: หน่วยงาน อัตราตำแหน่ง กำลังพล และ Audit Log ทั้งหมดเป็นข้อมูลจำลอง (Mock Data) ที่เก็บไว้ในหน่วยความจำของเบราว์เซอร์ จะรีเซ็ตเมื่อโหลดหน้าใหม่ และไม่มีการส่งข้อมูลไปยังเซิร์ฟเวอร์

## อัตลักษณ์สีและตัวอักษร (อ้างอิงเว็บไซต์ทางการ `https://ccib.go.th`)
- **Primary Navy (`#273880`)** / **Deep Navy (`#1F2D66`)** / **Institutional Blue (`#1C4587`)**
- **Official Police Gold (`#F1C232`)** — แถบขอบบนและสัญลักษณ์ผู้บังคับบัญชา/สถานะสำคัญ
- **Cyber Cyan (`#00BCD4`)** — สีเน้นเทคโนโลยีและสถานะช่วยราชการ
- **Neutral Canvas (`#F4F6FA`)** / **Surface (`#FFFFFF`)** / **Charcoal (`#212121`)**
- **Typography**: `Kanit` (ภาษาไทยและ UI หลัก), `PT Sans` (หัวข้อภาษาอังกฤษ), `Source Code Pro` (รหัสตำแหน่งและ Audit Hash)

## ความสามารถหลักตาม Requirement (`Prototype.txt`)
1. **Decoupled 3-Layer Data Architecture**: แยก `Unit Nodes` (หน่วยงาน 7 บก. + หน่วยย่อย 56 หน่วย), `Positions` (อัตราตำแหน่ง) และ `Personnel` (ตัวบุคคล) ออกจากกันอย่างสมบูรณ์ เพื่อติดตามสถานะ บรรจุจริง (Active), ตำแหน่งว่าง (Vacant) และช่วยราชการ (Detached) ได้แม่นยำ
2. **Thai Police Rank Hierarchy Validation**: ตรวจสอบลำดับชั้นยศ 9 ระดับ (`ผบช. > รอง ผบช. > ผบก. > รอง ผบก. > ผกก. > รอง ผกก. > สว. > รอง สว. > ผบ.หมู่`) แบบ Real-time พร้อมหน้าต่างยืนยันและบังคับระบุเหตุผลเมื่อชั้นยศไม่ตรงกรอบอัตรา
3. **Interactive Drag & Drop Org Chart**: ลากกำลังพลลงตำแหน่งว่าง ลาก กก./กลุ่มงานข้าม บก. ย่อ-ขยายผังองค์กร สลับมุมมองรายการต้นไม้สำหรับมือถือ/แท็บเล็ต และส่งออก CSV
4. **Task Force Builder**: จัดตั้งชุดปฏิบัติการเฉพาะกิจข้าม บก. ด้วยตัวกรอง Skill Tags (`Digital Forensics`, `Crypto Tracing`, `OSINT`, `Malware Analysis`, ฯลฯ) โดยไม่เปลี่ยนแปลงโครงสร้างหลัก
5. **Sandbox / Simulation Mode**: สร้าง Draft Snapshot ทดลองโยกย้ายกำลังพล เปรียบเทียบอัตรากำลัง Before vs. After ทั้ง 7 บก. และอนุมัติ Commit ขึ้น Production
6. **Manpower & Workload Dashboard**: เปรียบเทียบอัตราอนุญาต/บรรจุ/ว่าง/ช่วยราชการ ควบคู่ปริมาณคดีไซเบอร์รายเขตพื้นที่ (บก.สอท. 1–5)
7. **RBAC & Immutable Audit Log**: สลับสิทธิ์ผู้ใช้งานแบบ Real-time (`Bureau Admin`, `Division Admin บก.สอท. 1`, `Viewer`) พร้อมบันทึกประวัติการเปลี่ยนแปลงที่มี Hash ยืนยันทุกครั้ง

## การเริ่มต้นใช้งาน (Local Development)
```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build แบบ production (ตรวจ type ไปพร้อมกัน)
npm run typecheck  # ตรวจ TypeScript อย่างเดียว
```
เปิดเบราว์เซอร์ที่ `http://localhost:3000` (รองรับ Responsive ตั้งแต่หน้าจอมือถือ 360px, Tablet 768px จนถึง Desktop 1440px+)

## การ Deploy (Vercel)
- Vercel project `ccib-org` เชื่อมต่อกับ repository นี้แล้ว
- Push หรือ Merge เข้า `main` จะ Deploy ขึ้น Production: https://ccib-org.vercel.app
- Push ไป branch อื่นหรือเปิด Pull Request จะได้ Preview Deployment (ต้องเข้าสู่ระบบ Vercel ก่อนเปิดดู)
- ค่า Build กำหนดไว้ใน `vercel.json`: Framework *Next.js*, install `npm ci`, build `npm run build`
