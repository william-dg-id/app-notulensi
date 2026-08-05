import {
  Meeting,
  Participant,
  Agenda,
  Decision,
  ActionItem,
  Risk,
  OpenIssue,
  Attachment,
  MeetingWithRelations,
} from '@/types';

const STORAGE_KEYS = {
  meetings: 'notulensi_meetings',
  participants: 'notulensi_participants',
  agendas: 'notulensi_agendas',
  decisions: 'notulensi_decisions',
  action_items: 'notulensi_action_items',
  risks: 'notulensi_risks',
  open_issues: 'notulensi_open_issues',
  attachments: 'notulensi_attachments',
} as const;

function load<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function save<T>(key: string, data: T[]) {
  localStorage.setItem(key, JSON.stringify(data));
}

function generateId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
}

const now = () => new Date().toISOString();

export const meetingStore = {
  getAll(): Meeting[] {
    return load<Meeting>(STORAGE_KEYS.meetings).sort(
      (a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime()
    );
  },
  getById(id: string): Meeting | undefined {
    return load<Meeting>(STORAGE_KEYS.meetings).find((m) => m.id === id);
  },
  create(data: Partial<Meeting>): Meeting {
    const meetings = load<Meeting>(STORAGE_KEYS.meetings);
    const meeting: Meeting = {
      id: generateId(),
      title: '',
      tanggal: new Date().toISOString().split('T')[0],
      waktu_mulai: '09:00',
      waktu_selesai: '11:00',
      lokasi: '',
      meeting_type: '',
      department: '',
      leader: '',
      notulis: '',
      purpose: '',
      next_meeting_date: '',
      next_meeting_agenda: '',
      prepared_by: '',
      reviewed_by: '',
      approved_by: '',
      full_transcript: '',
      status: 'draft',
      version: 1,
      created_by: 'user-1',
      created_at: now(),
      updated_at: now(),
      ...data,
    };
    meetings.push(meeting);
    save(STORAGE_KEYS.meetings, meetings);
    return meeting;
  },
  update(id: string, data: Partial<Meeting>): Meeting | undefined {
    const meetings = load<Meeting>(STORAGE_KEYS.meetings);
    const idx = meetings.findIndex((m) => m.id === id);
    if (idx === -1) return undefined;
    meetings[idx] = { ...meetings[idx], ...data, updated_at: now(), version: meetings[idx].version + 1 };
    save(STORAGE_KEYS.meetings, meetings);
    return meetings[idx];
  },
  delete(id: string): boolean {
    const meetings = load<Meeting>(STORAGE_KEYS.meetings);
    const filtered = meetings.filter((m) => m.id !== id);
    if (filtered.length === meetings.length) return false;
    save(STORAGE_KEYS.meetings, filtered);
    participantStore.deleteByMeeting(id);
    agendaStore.deleteByMeeting(id);
    decisionStore.deleteByMeeting(id);
    actionItemStore.deleteByMeeting(id);
    riskStore.deleteByMeeting(id);
    openIssueStore.deleteByMeeting(id);
    attachmentStore.deleteByMeeting(id);
    return true;
  },
  getFull(id: string): MeetingWithRelations | undefined {
    const meeting = this.getById(id);
    if (!meeting) return undefined;
    return {
      ...meeting,
      participants: participantStore.getByMeeting(id),
      agendas: agendaStore.getByMeeting(id),
      decisions: decisionStore.getByMeeting(id),
      action_items: actionItemStore.getByMeeting(id),
      risks: riskStore.getByMeeting(id),
      open_issues: openIssueStore.getByMeeting(id),
      attachments: attachmentStore.getByMeeting(id),
    };
  },
};

export const participantStore = {
  getByMeeting(meetingId: string): Participant[] {
    return load<Participant>(STORAGE_KEYS.participants)
      .filter((p) => p.meeting_id === meetingId)
      .sort((a, b) => a.sort_order - b.sort_order);
  },
  upsertMany(meetingId: string, items: Omit<Participant, 'id' | 'meeting_id'>[]) {
    const all = load<Participant>(STORAGE_KEYS.participants).filter((p) => p.meeting_id !== meetingId);
    const newItems = items.map((item, i) => ({ ...item, id: generateId(), meeting_id: meetingId, sort_order: i }));
    save(STORAGE_KEYS.participants, [...all, ...newItems]);
  },
  deleteByMeeting(meetingId: string) {
    save(STORAGE_KEYS.participants, load<Participant>(STORAGE_KEYS.participants).filter((p) => p.meeting_id !== meetingId));
  },
};

export const agendaStore = {
  getByMeeting(meetingId: string): Agenda[] {
    return load<Agenda>(STORAGE_KEYS.agendas).filter((a) => a.meeting_id === meetingId).sort((a, b) => a.sort_order - b.sort_order);
  },
  upsertMany(meetingId: string, items: Omit<Agenda, 'id' | 'meeting_id'>[]) {
    const all = load<Agenda>(STORAGE_KEYS.agendas).filter((a) => a.meeting_id !== meetingId);
    const newItems = items.map((item, i) => ({ ...item, id: generateId(), meeting_id: meetingId, sort_order: i }));
    save(STORAGE_KEYS.agendas, [...all, ...newItems]);
  },
  deleteByMeeting(meetingId: string) {
    save(STORAGE_KEYS.agendas, load<Agenda>(STORAGE_KEYS.agendas).filter((a) => a.meeting_id !== meetingId));
  },
};

export const decisionStore = {
  getByMeeting(meetingId: string): Decision[] {
    return load<Decision>(STORAGE_KEYS.decisions).filter((d) => d.meeting_id === meetingId).sort((a, b) => a.sort_order - b.sort_order);
  },
  upsertMany(meetingId: string, items: Omit<Decision, 'id' | 'meeting_id'>[]) {
    const all = load<Decision>(STORAGE_KEYS.decisions).filter((d) => d.meeting_id !== meetingId);
    const newItems = items.map((item, i) => ({ ...item, id: generateId(), meeting_id: meetingId, sort_order: i }));
    save(STORAGE_KEYS.decisions, [...all, ...newItems]);
  },
  deleteByMeeting(meetingId: string) {
    save(STORAGE_KEYS.decisions, load<Decision>(STORAGE_KEYS.decisions).filter((d) => d.meeting_id !== meetingId));
  },
};

export const actionItemStore = {
  getByMeeting(meetingId: string): ActionItem[] {
    return load<ActionItem>(STORAGE_KEYS.action_items).filter((a) => a.meeting_id === meetingId).sort((a, b) => a.sort_order - b.sort_order);
  },
  getAll(): ActionItem[] {
    return load<ActionItem>(STORAGE_KEYS.action_items);
  },
  upsertMany(meetingId: string, items: Omit<ActionItem, 'id' | 'meeting_id'>[]) {
    const all = load<ActionItem>(STORAGE_KEYS.action_items).filter((a) => a.meeting_id !== meetingId);
    const newItems = items.map((item, i) => ({ ...item, id: generateId(), meeting_id: meetingId, sort_order: i }));
    save(STORAGE_KEYS.action_items, [...all, ...newItems]);
  },
  deleteByMeeting(meetingId: string) {
    save(STORAGE_KEYS.action_items, load<ActionItem>(STORAGE_KEYS.action_items).filter((a) => a.meeting_id !== meetingId));
  },
};

export const riskStore = {
  getByMeeting(meetingId: string): Risk[] {
    return load<Risk>(STORAGE_KEYS.risks).filter((r) => r.meeting_id === meetingId);
  },
  upsertMany(meetingId: string, items: Omit<Risk, 'id' | 'meeting_id'>[]) {
    const all = load<Risk>(STORAGE_KEYS.risks).filter((r) => r.meeting_id !== meetingId);
    const newItems = items.map((item) => ({ ...item, id: generateId(), meeting_id: meetingId }));
    save(STORAGE_KEYS.risks, [...all, ...newItems]);
  },
  deleteByMeeting(meetingId: string) {
    save(STORAGE_KEYS.risks, load<Risk>(STORAGE_KEYS.risks).filter((r) => r.meeting_id !== meetingId));
  },
};

export const openIssueStore = {
  getByMeeting(meetingId: string): OpenIssue[] {
    return load<OpenIssue>(STORAGE_KEYS.open_issues).filter((o) => o.meeting_id === meetingId);
  },
  upsertMany(meetingId: string, items: Omit<OpenIssue, 'id' | 'meeting_id'>[]) {
    const all = load<OpenIssue>(STORAGE_KEYS.open_issues).filter((o) => o.meeting_id !== meetingId);
    const newItems = items.map((item) => ({ ...item, id: generateId(), meeting_id: meetingId }));
    save(STORAGE_KEYS.open_issues, [...all, ...newItems]);
  },
  deleteByMeeting(meetingId: string) {
    save(STORAGE_KEYS.open_issues, load<OpenIssue>(STORAGE_KEYS.open_issues).filter((o) => o.meeting_id !== meetingId));
  },
};

export const attachmentStore = {
  getByMeeting(meetingId: string): Attachment[] {
    return load<Attachment>(STORAGE_KEYS.attachments).filter((a) => a.meeting_id === meetingId);
  },
  add(meetingId: string, data: Omit<Attachment, 'id' | 'meeting_id' | 'created_at'>): Attachment {
    const all = load<Attachment>(STORAGE_KEYS.attachments);
    const attachment: Attachment = { ...data, id: generateId(), meeting_id: meetingId, created_at: now() };
    all.push(attachment);
    save(STORAGE_KEYS.attachments, all);
    return attachment;
  },
  delete(id: string) {
    save(STORAGE_KEYS.attachments, load<Attachment>(STORAGE_KEYS.attachments).filter((a) => a.id !== id));
  },
  deleteByMeeting(meetingId: string) {
    save(STORAGE_KEYS.attachments, load<Attachment>(STORAGE_KEYS.attachments).filter((a) => a.meeting_id !== meetingId));
  },
};

export function seedDemoData() {
  if (load<Meeting>(STORAGE_KEYS.meetings).length > 0) return;

  const m1 = meetingStore.create({
    title: 'Evaluasi Bulanan Marketing',
    tanggal: '2026-08-01',
    waktu_mulai: '09:00', waktu_selesai: '11:00',
    lokasi: 'Ruang Rapat Utama',
    meeting_type: 'Evaluasi', department: 'MKT',
    leader: 'Pak Dendi', notulis: 'Sintia',
    purpose: 'Evaluasi kinerja marketing bulan Juli 2026 dan rencana promosi Agustus',
    status: 'final',
    prepared_by: 'Sintia', reviewed_by: 'Putriyanti', approved_by: 'Pak Dendi',
  });

  participantStore.upsertMany(m1.id, [
    { name: 'Pak Dendi', position: 'CEO', attendance: 'Hadir', notes: '', sort_order: 0 },
    { name: 'Putriyanti', position: 'Finance Manager', attendance: 'Hadir', notes: '', sort_order: 1 },
    { name: 'Yusuf', position: 'Marketing Lead', attendance: 'Hadir', notes: '', sort_order: 2 },
    { name: 'Rina', position: 'Marketing Staff', attendance: 'Hadir', notes: '', sort_order: 3 },
    { name: 'Budi', position: 'Digital Marketing', attendance: 'Hadir', notes: '', sort_order: 4 },
  ]);

  agendaStore.upsertMany(m1.id, [
    { title: 'Review KPI Marketing Juli', current_condition: 'KPI pencapaian 78%', problems: 'Lead generation di bawah target 20%', discussion: 'Tim membahas strategi digital marketing yang perlu diperkuat', proposed_solution: 'Tambah budget iklan digital 30%', decision: 'Setuju tambah budget iklan digital', sort_order: 0 },
    { title: 'Rencana Promosi Agustus', current_condition: 'Belum ada rencana', problems: 'Deadline promosi HUT RI sudah dekat', discussion: 'Usulan beberapa tema promosi', proposed_solution: 'Gunakan tema "Merdeka Hemat"', decision: 'Tema promosi Agustus: Merdeka Hemat', sort_order: 1 },
  ]);

  decisionStore.upsertMany(m1.id, [
    { description: 'Tambah budget iklan digital 30%', pic: 'Yusuf', deadline: '2026-08-05', sort_order: 0 },
    { description: 'Tema promosi Agustus: Merdeka Hemat', pic: 'Rina', deadline: '2026-08-03', sort_order: 1 },
  ]);

  actionItemStore.upsertMany(m1.id, [
    { description: 'Audit semua supplier dan negosiasi ulang harga', pic: 'Yusuf', target_date: '2026-08-10', priority: 'Tinggi', status: 'On Progress', progress: 50, notes: 'Sudah hubungi 3 dari 7 supplier', sort_order: 0 },
    { description: 'Update HPP menu berdasarkan harga bahan baru', pic: 'Putriyanti', target_date: '2026-08-15', priority: 'Sedang', status: 'Belum Mulai', progress: 0, notes: '', sort_order: 1 },
    { description: 'Buat desain banner promosi Merdeka Hemat', pic: 'Rina', target_date: '2026-08-03', priority: 'Tinggi', status: 'Selesai', progress: 100, notes: 'Desain sudah approved', sort_order: 2 },
    { description: 'Setup kampanye Google Ads bulan Agustus', pic: 'Budi', target_date: '2026-08-05', priority: 'Sedang', status: 'On Progress', progress: 70, notes: 'Copywriting selesai, tinggal review', sort_order: 3 },
    { description: 'Kirim laporan marketing mingguan ke CEO', pic: 'Yusuf', target_date: '2026-08-08', priority: 'Rendah', status: 'Belum Mulai', progress: 0, notes: '', sort_order: 4 },
  ]);

  riskStore.upsertMany(m1.id, [
    { risk: 'Harga bahan baku naik', impact: 'Margin turun 5%', mitigation: 'Audit supplier & negosiasi', pic: 'Yusuf' },
    { risk: 'Keterlambatan desain', impact: 'Promosi Agustus terlambat', mitigation: 'Brief desain H-10', pic: 'Rina' },
  ]);

  attachmentStore.add(m1.id, { category: 'Foto Meeting', title: 'Foto sesi diskusi', description: 'Dokumentasi rapat evaluasi', file_url: '', file_name: 'foto_meeting_1.jpg', file_type: 'image/jpeg', file_size: 245000, link_url: '', thumbnail_url: '', uploaded_by: 'user-1' });
  attachmentStore.add(m1.id, { category: 'Link Recording', title: 'Zoom Meeting Record', description: 'Rekaman rapat evaluasi', file_url: '', file_name: '', file_type: '', file_size: 0, link_url: 'https://zoom.us/rec/example123', thumbnail_url: '', uploaded_by: 'user-1' });
  attachmentStore.add(m1.id, { category: 'Presentasi', title: 'Presentasi KPI Juli', description: 'Deck presentasi evaluasi KPI', file_url: '', file_name: 'presentasi_kpi_juli.pptx', file_type: 'application/pdf', file_size: 1500000, link_url: '', thumbnail_url: '', uploaded_by: 'user-1' });

  const m2 = meetingStore.create({
    title: 'Rakor Operasional',
    tanggal: '2026-08-03',
    waktu_mulai: '14:00', waktu_selesai: '16:00',
    lokasi: 'Zoom Meeting',
    meeting_type: 'Rakor', department: 'OPS',
    leader: 'Pak Dendi', notulis: 'Putriyanti',
    purpose: 'Sinkronisasi operasional dan review supply chain',
    status: 'draft', prepared_by: 'Putriyanti',
  });

  participantStore.upsertMany(m2.id, [
    { name: 'Pak Dendi', position: 'CEO', attendance: 'Hadir', notes: '', sort_order: 0 },
    { name: 'Putriyanti', position: 'Finance Manager', attendance: 'Hadir', notes: '', sort_order: 1 },
    { name: 'Andi', position: 'Ops Manager', attendance: 'Hadir', notes: '', sort_order: 2 },
    { name: 'Sari', position: 'Warehouse Lead', attendance: 'Hadir', notes: '', sort_order: 3 },
    { name: 'Rudi', position: 'QC Lead', attendance: 'Apologize', notes: 'Sakit', sort_order: 4 },
    { name: 'Lina', position: 'Procurement', attendance: 'Hadir', notes: '', sort_order: 5 },
  ]);

  actionItemStore.upsertMany(m2.id, [
    { description: 'Audit stok gudang Q3', pic: 'Sari', target_date: '2026-08-20', priority: 'Tinggi', status: 'Belum Mulai', progress: 0, notes: '', sort_order: 0 },
    { description: 'Negosiasi ulang kontrak supplier baru', pic: 'Lina', target_date: '2026-08-15', priority: 'Sedang', status: 'On Progress', progress: 30, notes: 'Sudah meeting dengan 2 supplier', sort_order: 1 },
    { description: 'Review SOP warehouse', pic: 'Andi', target_date: '2026-08-25', priority: 'Rendah', status: 'Belum Mulai', progress: 0, notes: '', sort_order: 2 },
    { description: 'Setup sistem tracking barang masuk', pic: 'Andi', target_date: '2026-08-30', priority: 'Sedang', status: 'Waiting', progress: 10, notes: 'Menunggu IT setup', sort_order: 3 },
    { description: 'Pelatihan tim gudang SOP baru', pic: 'Sari', target_date: '2026-08-28', priority: 'Rendah', status: 'Belum Mulai', progress: 0, notes: '', sort_order: 4 },
    { description: 'Kirim laporan operasional mingguan', pic: 'Andi', target_date: '2026-08-08', priority: 'Sedang', status: 'Belum Mulai', progress: 0, notes: '', sort_order: 5 },
  ]);

  attachmentStore.add(m2.id, { category: 'Link Meeting', title: 'Zoom Meeting Link', description: 'Link rakor', file_url: '', file_name: '', file_type: '', file_size: 0, link_url: 'https://zoom.us/j/example', thumbnail_url: '', uploaded_by: 'user-1' });

  const m3 = meetingStore.create({
    title: 'Planning Q3 — Seluruh Departemen',
    tanggal: '2026-08-05',
    waktu_mulai: '09:00', waktu_selesai: '12:00',
    lokasi: 'Gedung Utama, Lt. 3',
    meeting_type: 'Planning', department: 'DIR',
    leader: 'Pak Dendi', notulis: 'Sintia',
    purpose: 'Rencana kerja Q3 untuk seluruh departemen',
    status: 'draft', prepared_by: 'Sintia',
  });

  participantStore.upsertMany(m3.id, [
    { name: 'Pak Dendi', position: 'CEO', attendance: 'Hadir', notes: '', sort_order: 0 },
    { name: 'Putriyanti', position: 'Finance Manager', attendance: 'Hadir', notes: '', sort_order: 1 },
    { name: 'Yusuf', position: 'Marketing Lead', attendance: 'Hadir', notes: '', sort_order: 2 },
    { name: 'Andi', position: 'Ops Manager', attendance: 'Hadir', notes: '', sort_order: 3 },
    { name: 'Sinta', position: 'HR Manager', attendance: 'Hadir', notes: '', sort_order: 4 },
    { name: 'Heri', position: 'IT Manager', attendance: 'Hadir', notes: '', sort_order: 5 },
    { name: 'Diana', position: 'Legal Manager', attendance: 'Apologize', notes: 'Ada kunjungan client', sort_order: 6 },
  ]);

  actionItemStore.upsertMany(m3.id, [
    { description: 'Siapkan draft budget Q3 per departemen', pic: 'Putriyanti', target_date: '2026-08-10', priority: 'Tinggi', status: 'Belum Mulai', progress: 0, notes: '', sort_order: 0 },
    { description: 'Rencana hiring Q3', pic: 'Sinta', target_date: '2026-08-12', priority: 'Sedang', status: 'Belum Mulai', progress: 0, notes: '', sort_order: 1 },
    { description: 'Roadmap IT Q3', pic: 'Heri', target_date: '2026-08-15', priority: 'Tinggi', status: 'Belum Mulai', progress: 0, notes: '', sort_order: 2 },
    { description: 'Target revenue Q3', pic: 'Yusuf', target_date: '2026-08-10', priority: 'Tinggi', status: 'Belum Mulai', progress: 0, notes: '', sort_order: 3 },
    { description: 'Review kontrak expired Q3', pic: 'Diana', target_date: '2026-08-20', priority: 'Sedang', status: 'Waiting', progress: 0, notes: 'Menunggu Diana balik', sort_order: 4 },
    { description: 'Setup infrastruktur baru', pic: 'Heri', target_date: '2026-08-25', priority: 'Sedang', status: 'Belum Mulai', progress: 0, notes: '', sort_order: 5 },
    { description: 'Peta kebutuhan training Q3', pic: 'Sinta', target_date: '2026-08-18', priority: 'Rendah', status: 'Belum Mulai', progress: 0, notes: '', sort_order: 6 },
    { description: 'Analisis kompetitor Q3', pic: 'Yusuf', target_date: '2026-08-14', priority: 'Sedang', status: 'Belum Mulai', progress: 0, notes: '', sort_order: 7 },
  ]);

  attachmentStore.add(m3.id, { category: 'Presentasi', title: 'Deck Planning Q3', description: 'Slide presentasi planning', file_url: '', file_name: 'planning_q3.pptx', file_type: 'application/pdf', file_size: 2000000, link_url: '', thumbnail_url: '', uploaded_by: 'user-1' });
  attachmentStore.add(m3.id, { category: 'Foto Meeting', title: 'Foto bersama', description: 'Dokumentasi planning', file_url: '', file_name: 'foto_planning.jpg', file_type: 'image/jpeg', file_size: 350000, link_url: '', thumbnail_url: '', uploaded_by: 'user-1' });
  attachmentStore.add(m3.id, { category: 'Laporan', title: 'Laporan Keuangan Q2', description: 'Dasar pembahasan Q3', file_url: '', file_name: 'lapkeu_q2.pdf', file_type: 'application/pdf', file_size: 800000, link_url: '', thumbnail_url: '', uploaded_by: 'user-1' });
  attachmentStore.add(m3.id, { category: 'Link Recording', title: 'Recording GMeet', description: 'Rekaman meeting', file_url: '', file_name: '', file_type: '', file_size: 0, link_url: 'https://meet.google.com/abc-defg-hij', thumbnail_url: '', uploaded_by: 'user-1' });
  attachmentStore.add(m3.id, { category: 'Bukti Pendukung', title: 'Data kompetitor', description: 'Excel analisis kompetitor', file_url: '', file_name: 'kompetitor_q3.xlsx', file_type: 'application/vnd.ms-excel', file_size: 450000, link_url: '', thumbnail_url: '', uploaded_by: 'user-1' });
}
