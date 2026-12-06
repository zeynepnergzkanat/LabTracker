import type { ApplicationStatus, SampleType } from "@/types";

export const statusLabels: Record<ApplicationStatus, string> = {
  Received: "Başvuru Alındı",
  Processing: "İşleme Alındı",
  InfoRequested: "Bilgi Bekleniyor",
  SampleExpected: "Numune Bekleniyor",
  SampleReceived: "Numune Teslim Alındı",
  InAnalysis: "Analizde",
  ResultReady: "Sonuç Hazır",
  Closed: "Başvuru Kapatıldı",
};

export const statusColors: Record<ApplicationStatus, string> = {
  Received: "bg-slate-100 text-slate-700",
  Processing: "bg-sky-100 text-sky-800",
  InfoRequested: "bg-amber-100 text-amber-800",
  SampleExpected: "bg-orange-100 text-orange-800",
  SampleReceived: "bg-indigo-100 text-indigo-800",
  InAnalysis: "bg-violet-100 text-violet-800",
  ResultReady: "bg-emerald-100 text-emerald-800",
  Closed: "bg-red-100 text-red-700",
};

export const sampleTypeLabels: Record<SampleType, string> = {
  Water: "Su",
  Soil: "Toprak",
  Food: "Gıda",
};

// Liste filtresindeki seçenek sırası
export const allStatuses: ApplicationStatus[] = [
  "Received",
  "Processing",
  "InfoRequested",
  "SampleExpected",
  "SampleReceived",
  "InAnalysis",
  "ResultReady",
  "Closed",
];

// Sunucudaki StatusRules ile aynı geçişler (sunucu yine de denetler).
export const allowedTransitions: Record<ApplicationStatus, ApplicationStatus[]> = {
  Received: ["SampleExpected", "Closed"],
  Processing: ["SampleExpected", "Closed"],
  InfoRequested: ["Closed"],
  SampleExpected: ["SampleReceived", "Closed"],
  SampleReceived: ["InAnalysis", "Closed"],
  InAnalysis: ["Closed"],
  ResultReady: [],
  Closed: [],
};

// "Bilgi iste" yalnızca bu durumlarda yapılabilir.
export const canRequestInfoFrom: ApplicationStatus[] = [
  "Received",
  "Processing",
  "SampleExpected",
];

export function formatDate(value: string | null | undefined): string {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("tr-TR");
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "-";
  return new Date(value).toLocaleString("tr-TR");
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
