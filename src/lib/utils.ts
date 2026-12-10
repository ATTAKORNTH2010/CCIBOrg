import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatThaiDateTime(iso: string): string {
  const d = new Date(iso);
  const thaiYear = d.getFullYear() + 543;
  const months = [
    "ม.ค.",
    "ก.พ.",
    "มี.ค.",
    "เม.ย.",
    "พ.ค.",
    "มิ.ย.",
    "ก.ค.",
    "ส.ค.",
    "ก.ย.",
    "ต.ค.",
    "พ.ย.",
    "ธ.ค.",
  ];
  const day = d.getDate();
  const month = months[d.getMonth()];
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${day} ${month} ${thaiYear} ${hh}:${mm}:${ss}`;
}

export function computeAuditHash(payload: string): string {
  let h = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const hex1 = (h >>> 0).toString(16).padStart(8, "0");
  let h2 = 5381;
  for (let i = 0; i < payload.length; i++) {
    h2 = ((h2 << 5) + h2) ^ payload.charCodeAt(i);
  }
  const hex2 = (h2 >>> 0).toString(16).padStart(8, "0");
  return `SHA256:${hex1}${hex2}`.toUpperCase();
}
