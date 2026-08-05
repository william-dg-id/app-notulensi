export interface Profile {
  id: string;
  full_name: string;
  role: 'admin' | 'notulis' | 'reader';
  department: string;
  position: string;
  avatar_url: string;
  created_at: string;
}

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
  status: 'draft' | 'review' | 'final' | 'archived';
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
  attendance: 'Hadir' | 'Apologize' | 'Alpha';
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
  priority: 'Tinggi' | 'Sedang' | 'Rendah';
  status: 'Belum Mulai' | 'On Progress' | 'Waiting' | 'Selesai' | 'Ditunda';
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

export interface MeetingTemplate {
  id: string;
  name: string;
  department: string;
  meeting_type: string;
  template_data: Record<string, unknown>;
  created_by: string;
  created_at: string;
}

export interface MeetingWithRelations extends Meeting {
  participants: Participant[];
  agendas: Agenda[];
  decisions: Decision[];
  action_items: ActionItem[];
  risks: Risk[];
  open_issues: OpenIssue[];
  attachments: Attachment[];
}
