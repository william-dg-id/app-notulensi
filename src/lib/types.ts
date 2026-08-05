export interface Meeting {
  id: string;
  title: string;
  tanggal: string;
  waktu_mulai: string;
  waktu_selesai: string;
  lokasi: string;
  meeting_type: string;
  department: string;
  leader: string;
  notulis: string;
  purpose: string;
  next_meeting_date: string;
  next_meeting_agenda: string;
  prepared_by: string;
  reviewed_by: string;
  approved_by: string;
  full_transcript: string;
  status: "draft" | "review" | "final" | "archived";
  version: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Participant {
  id: string;
  meeting_id: string;
  name: string;
  position: string;
  attendance: "Hadir" | "Apologize" | "Alpha";
  notes: string;
  sort_order: number;
}

export interface Agenda {
  id: string;
  meeting_id: string;
  title: string;
  current_condition: string;
  problems: string;
  discussion: string;
  proposed_solution: string;
  decision: string;
  sort_order: number;
}

export interface Decision {
  id: string;
  meeting_id: string;
  description: string;
  pic: string;
  deadline: string;
  sort_order: number;
}

export interface ActionItem {
  id: string;
  meeting_id: string;
  description: string;
  pic: string;
  target_date: string;
  priority: "Tinggi" | "Sedang" | "Rendah";
  status: "Belum Mulai" | "On Progress" | "Waiting" | "Selesai" | "Ditunda";
  progress: number;
  notes: string;
  sort_order: number;
}

export interface Risk {
  id: string;
  meeting_id: string;
  risk: string;
  impact: string;
  mitigation: string;
  pic: string;
}

export interface OpenIssue {
  id: string;
  meeting_id: string;
  description: string;
  resolved: boolean;
}

export interface Attachment {
  id: string;
  meeting_id: string;
  category: string;
  title: string;
  description: string;
  file_url: string;
  file_name: string;
  file_type: string;
  file_size: number;
  link_url: string;
  thumbnail_url: string;
  uploaded_by: string;
  created_at: string;
}

export type MeetingType = "Evaluasi" | "Planning" | "Rakor" | "Emergency";
export type Department = "DIR" | "FIN" | "HR" | "MKT" | "OPS" | "IT" | "TC" | "WH" | "BISDEV" | "LEGAL" | "QA";

export const DEPT_LABELS: Record<Department, string> = {
  DIR: "Direksi",
  FIN: "Finance & Accounting",
  HR: "Human Resource",
  MKT: "Marketing",
  OPS: "Operasional",
  IT: "IT & Sistem",
  TC: "Training Center",
  WH: "Warehouse & Logistik",
  BISDEV: "Business Development",
  LEGAL: "Legal",
  QA: "Quality Assurance",
};

export const STATUS_COLORS: Record<string, string> = {
  draft: "bg-yellow-100 text-yellow-800",
  review: "bg-blue-100 text-blue-800",
  final: "bg-green-100 text-green-800",
  archived: "bg-gray-100 text-gray-600",
};

export const PRIORITY_COLORS: Record<string, string> = {
  Tinggi: "bg-red-100 text-red-700",
  Sedang: "bg-yellow-100 text-yellow-700",
  Rendah: "bg-green-100 text-green-700",
};

export const ACTION_STATUS_COLORS: Record<string, string> = {
  "Belum Mulai": "bg-gray-100 text-gray-700",
  "On Progress": "bg-blue-100 text-blue-700",
  "Waiting": "bg-yellow-100 text-yellow-700",
  "Selesai": "bg-green-100 text-green-700",
  "Ditunda": "bg-orange-100 text-orange-700",
};

export const ATTACHMENT_CATEGORIES = [
  "Foto Meeting",
  "Screenshot",
  "Link Recording",
  "Link Meeting",
  "Presentasi",
  "Laporan",
  "Surat",
  "Bukti Pendukung",
  "Lainnya",
];
