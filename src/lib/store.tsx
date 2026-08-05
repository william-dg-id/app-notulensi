import React, { createContext, useContext, useState, useCallback } from "react";
import type {
  Meeting,
  Participant,
  Agenda,
  Decision,
  ActionItem,
  Risk,
  OpenIssue,
  Attachment,
} from "./types";

function uid(): string {
  return Math.random().toString(36).substring(2, 15);
}

interface StoreState {
  meetings: Meeting[];
  participants: Participant[];
  agendas: Agenda[];
  decisions: Decision[];
  actionItems: ActionItem[];
  risks: Risk[];
  openIssues: OpenIssue[];
  attachments: Attachment[];
}

interface StoreContextType {
  state: StoreState;
  addMeeting: (m: Omit<Meeting, "id" | "created_at" | "updated_at" | "version">) => string;
  updateMeeting: (id: string, data: Partial<Meeting>) => void;
  deleteMeeting: (id: string) => void;
  getMeeting: (id: string) => Meeting | undefined;
  getParticipants: (meetingId: string) => Participant[];
  setParticipants: (meetingId: string, items: any[]) => void;
  getAgendas: (meetingId: string) => Agenda[];
  setAgendas: (meetingId: string, items: any[]) => void;
  getDecisions: (meetingId: string) => Decision[];
  setDecisions: (meetingId: string, items: any[]) => void;
  getActionItems: (meetingId: string) => ActionItem[];
  setActionItems: (meetingId: string, items: any[]) => void;
  getAllActionItems: () => (ActionItem & { meeting_title: string; meeting_date: string })[];
  updateActionItem: (id: string, data: Partial<ActionItem>) => void;
  getRisks: (meetingId: string) => Risk[];
  setRisks: (meetingId: string, items: any[]) => void;
  getOpenIssues: (meetingId: string) => OpenIssue[];
  setOpenIssues: (meetingId: string, items: any[]) => void;
  getAttachments: (meetingId: string) => Attachment[];
  addAttachment: (a: Omit<Attachment, "id" | "created_at">) => void;
  deleteAttachment: (id: string) => void;
}

const initialMeetings: Meeting[] = [
  {
    id: "m1",
    title: "Evaluasi Bulanan Marketing",
    tanggal: "2026-08-01",
    waktu_mulai: "09:00",
    waktu_selesai: "11:00",
    lokasi: "Ruang Rapat Utama",
    meeting_type: "Evaluasi",
    department: "MKT",
    leader: "Pak Dendi",
    notulis: "Sintia",
    purpose: "Mengevaluasi kinerja marketing bulan Juli dan merencanakan strategi Agustus",
    next_meeting_date: "2026-09-01",
    next_meeting_agenda: "Review pencapaian target Agustus",
    prepared_by: "Sintia",
    reviewed_by: "Pak Dendi",
    approved_by: "Pak Dendi",
    full_transcript: "",
    status: "final",
    version: 3,
    created_by: "u1",
    created_at: "2026-08-01T09:00:00Z",
    updated_at: "2026-08-02T09:00:00Z",
  },
  {
    id: "m2",
    title: "Rakor Operasional",
    tanggal: "2026-08-03",
    waktu_mulai: "10:00",
    waktu_selesai: "12:00",
    lokasi: "Zoom Meeting",
    meeting_type: "Rakor",
    department: "OPS",
    leader: "Pak Yusuf",
    notulis: "Putriyanti",
    purpose: "Koordinasi operasional gudang dan logistik Q3",
    next_meeting_date: "2026-08-17",
    next_meeting_agenda: "Evaluasi stok bulanan",
    prepared_by: "Putriyanti",
    reviewed_by: "Pak Yusuf",
    approved_by: "",
    full_transcript: "",
    status: "review",
    version: 1,
    created_by: "u2",
    created_at: "2026-08-03T10:00:00Z",
    updated_at: "2026-08-03T12:00:00Z",
  },
  {
    id: "m3",
    title: "Planning Q3 2026",
    tanggal: "2026-08-05",
    waktu_mulai: "09:00",
    waktu_selesai: "12:00",
    lokasi: "Conference Room A",
    meeting_type: "Planning",
    department: "DIR",
    leader: "Pak Dendi",
    notulis: "Sintia",
    purpose: "Perencanaan strategis kuartal 3 untuk seluruh departemen",
    next_meeting_date: "2026-09-05",
    next_meeting_agenda: "Review pencapaian Q3 mid-quarter",
    prepared_by: "Sintia",
    reviewed_by: "",
    approved_by: "",
    full_transcript: "",
    status: "draft",
    version: 1,
    created_by: "u1",
    created_at: "2026-08-05T09:00:00Z",
    updated_at: "2026-08-05T12:00:00Z",
  },
];

const initialParticipants: Participant[] = [
  { id: "p1", meeting_id: "m1", name: "Pak Dendi", position: "CEO", attendance: "Hadir", notes: "", sort_order: 0 },
  { id: "p2", meeting_id: "m1", name: "Sintia", position: "Admin", attendance: "Hadir", notes: "Notulis", sort_order: 1 },
  { id: "p3", meeting_id: "m1", name: "Putriyanti", position: "Finance Manager", attendance: "Hadir", notes: "", sort_order: 2 },
  { id: "p4", meeting_id: "m1", name: "Yusuf", position: "Marketing Head", attendance: "Hadir", notes: "", sort_order: 3 },
  { id: "p5", meeting_id: "m1", name: "Andi", position: "Creative Lead", attendance: "Apologize", notes: "Sakit", sort_order: 4 },
  { id: "p6", meeting_id: "m1", name: "Rina", position: "Digital Marketing", attendance: "Hadir", notes: "", sort_order: 5 },
  { id: "p7", meeting_id: "m1", name: "Budi", position: "Sales Manager", attendance: "Hadir", notes: "", sort_order: 6 },
  { id: "p8", meeting_id: "m1", name: "Lestari", position: "Brand Manager", attendance: "Hadir", notes: "", sort_order: 7 },
  { id: "p9", meeting_id: "m2", name: "Pak Yusuf", position: "Ops Manager", attendance: "Hadir", notes: "Pimpinan", sort_order: 0 },
  { id: "p10", meeting_id: "m2", name: "Putriyanti", position: "Finance Manager", attendance: "Hadir", notes: "", sort_order: 1 },
  { id: "p11", meeting_id: "m2", name: "Hendra", position: "Warehouse Head", attendance: "Hadir", notes: "", sort_order: 2 },
  { id: "p12", meeting_id: "m2", name: "Dewi", position: "Logistik", attendance: "Hadir", notes: "", sort_order: 3 },
];

const initialActionItems: ActionItem[] = [
  { id: "a1", meeting_id: "m1", description: "Audit supplier bahan baku lokal", pic: "Yusuf", target_date: "2026-08-10", priority: "Tinggi", status: "On Progress", progress: 50, notes: "Sudah hubungi 3 dari 5 supplier", sort_order: 0 },
  { id: "a2", meeting_id: "m1", description: "Update HPP menu bulan Agustus", pic: "Putriyanti", target_date: "2026-08-15", priority: "Sedang", status: "Belum Mulai", progress: 0, notes: "", sort_order: 1 },
  { id: "a3", meeting_id: "m1", description: "Buat kampanye digital Q3", pic: "Rina", target_date: "2026-08-20", priority: "Tinggi", status: "On Progress", progress: 30, notes: "Draft konten sudah 30%", sort_order: 2 },
  { id: "a4", meeting_id: "m1", description: "Riset kompetitor 3 brand utama", pic: "Lestari", target_date: "2026-08-25", priority: "Rendah", status: "Selesai", progress: 100, notes: "Laporan sudah di-submit", sort_order: 3 },
  { id: "a5", meeting_id: "m1", description: "Koordinasi promo 17 Agustus", pic: "Budi", target_date: "2026-08-12", priority: "Tinggi", status: "Selesai", progress: 100, notes: "Promo sudah live", sort_order: 4 },
  { id: "a6", meeting_id: "m2", description: "Perbaiki sistem inventory gudang A", pic: "Hendra", target_date: "2026-08-17", priority: "Tinggi", status: "On Progress", progress: 40, notes: "Menunggu spare part", sort_order: 0 },
  { id: "a7", meeting_id: "m2", description: "Optimalkan rute pengiriman Jakarta", pic: "Dewi", target_date: "2026-08-20", priority: "Sedang", status: "Belum Mulai", progress: 0, notes: "", sort_order: 1 },
  { id: "a8", meeting_id: "m2", description: "Review SOP penerimaan barang", pic: "Hendra", target_date: "2026-08-24", priority: "Sedang", status: "Waiting", progress: 0, notes: "Menunggu approval dari Pak Yusuf", sort_order: 2 },
  { id: "a9", meeting_id: "m3", description: "Siapkan budget plan Q3 per dept", pic: "Putriyanti", target_date: "2026-08-12", priority: "Tinggi", status: "Belum Mulai", progress: 0, notes: "", sort_order: 0 },
  { id: "a10", meeting_id: "m3", description: "Buat timeline proyek baru", pic: "Sintia", target_date: "2026-08-15", priority: "Sedang", status: "Belum Mulai", progress: 0, notes: "", sort_order: 1 },
];

const initialAgendas: Agenda[] = [
  { id: "ag1", meeting_id: "m1", title: "Review KPI Marketing Juli", current_condition: "Target 150 leads, realisasi 132 leads (88%)", problems: "Cost per lead naik 12% dibanding Juni", discussion: "Dibahas channel yang underperform: Facebook Ads. Rekomendasi shift budget ke Google Ads", proposed_solution: "Alokasi ulang budget 60% Google, 40% Facebook", decision: "Setuju shift budget, evaluasi 2 minggu lagi", sort_order: 0 },
  { id: "ag2", meeting_id: "m1", title: "Strategi Promo 17 Agustus", current_condition: "Promo sebelumnya konversi 3.2%", problems: "Budget terbatas, kompetitor mulai aggressive", discussion: "Opsi: flash sale vs bundle deal. Bundle deal lebih sustainable", proposed_solution: "Bundle deal 3+1 dengan bundling local product", decision: "Pilih bundle deal, koordinasi dengan tim sales", sort_order: 1 },
];

const initialDecisions: Decision[] = [
  { id: "d1", meeting_id: "m1", description: "Shift budget marketing dari Facebook ke Google Ads 60:40", pic: "Yusuf", deadline: "2026-08-05", sort_order: 0 },
  { id: "d2", meeting_id: "m1", description: "Pakai bundle deal 3+1 untuk promo 17 Agustus", pic: "Budi", deadline: "2026-08-10", sort_order: 1 },
];

const initialAttachments: Attachment[] = [
  { id: "att1", meeting_id: "m1", category: "Foto Meeting", title: "Foto sesi diskusi", description: "Foto bersama tim marketing", file_url: "", file_name: "foto_meeting_1.jpg", file_type: "image/jpeg", file_size: 2500000, link_url: "", thumbnail_url: "", uploaded_by: "u1", created_at: "2026-08-01T11:00:00Z" },
  { id: "att2", meeting_id: "m1", category: "Link Recording", title: "Zoom Meeting Record 01 Agu", description: "Recording full meeting", file_url: "", file_name: "", file_type: "", file_size: 0, link_url: "https://zoom.us/rec/example123", thumbnail_url: "", uploaded_by: "u1", created_at: "2026-08-01T12:00:00Z" },
  { id: "att3", meeting_id: "m1", category: "Presentasi", title: "Deck presentasi evaluasi marketing", description: "Slide KPI dan strategi", file_url: "", file_name: "presentasi_evaluasi_mkt.pdf", file_type: "application/pdf", file_size: 5200000, link_url: "", thumbnail_url: "", uploaded_by: "u1", created_at: "2026-08-01T11:30:00Z" },
];

const initialState: StoreState = {
  meetings: initialMeetings,
  participants: initialParticipants,
  agendas: initialAgendas,
  decisions: initialDecisions,
  actionItems: initialActionItems,
  risks: [],
  openIssues: [],
  attachments: initialAttachments,
};

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(initialState);

  const addMeeting = useCallback((m: Omit<Meeting, "id" | "created_at" | "updated_at" | "version">) => {
    const id = uid();
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      meetings: [...prev.meetings, { ...m, id, version: 1, created_at: now, updated_at: now }],
    }));
    return id;
  }, []);

  const updateMeeting = useCallback((id: string, data: Partial<Meeting>) => {
    setState((prev) => ({
      ...prev,
      meetings: prev.meetings.map((m) =>
        m.id === id ? { ...m, ...data, updated_at: new Date().toISOString(), version: m.version + 1 } : m
      ),
    }));
  }, []);

  const deleteMeeting = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      meetings: prev.meetings.filter((m) => m.id !== id),
      participants: prev.participants.filter((p) => p.meeting_id !== id),
      agendas: prev.agendas.filter((a) => a.meeting_id !== id),
      decisions: prev.decisions.filter((d) => d.meeting_id !== id),
      actionItems: prev.actionItems.filter((a) => a.meeting_id !== id),
      risks: prev.risks.filter((r) => r.meeting_id !== id),
      openIssues: prev.openIssues.filter((o) => o.meeting_id !== id),
      attachments: prev.attachments.filter((a) => a.meeting_id !== id),
    }));
  }, []);

  const getMeeting = useCallback((id: string) => state.meetings.find((m) => m.id === id), [state.meetings]);

  const getByMeeting = <T extends { meeting_id: string }>(arr: T[], meetingId: string) =>
    arr.filter((item) => item.meeting_id === meetingId).sort((a, b) => ((a as any).sort_order ?? 0) - ((b as any).sort_order ?? 0));

  const setItems = (
    key: keyof StoreState,
    meetingId: string,
    items: any[]
  ) => {
    const mapped = items.map((item, i) => ({ ...item, id: uid(), meeting_id: meetingId, sort_order: i }));
    setState((prev) => ({
      ...prev,
      [key]: [...(prev[key] as any[]).filter((i: any) => i.meeting_id !== meetingId), ...mapped],
    }));
  };

  const getParticipants = useCallback((meetingId: string) => getByMeeting(state.participants, meetingId), [state.participants]);
  const setParticipants = useCallback((meetingId: string, items: any[]) => setItems("participants", meetingId, items), []);
  const getAgendas = useCallback((meetingId: string) => getByMeeting(state.agendas, meetingId), [state.agendas]);
  const setAgendas = useCallback((meetingId: string, items: any[]) => setItems("agendas", meetingId, items), []);
  const getDecisions = useCallback((meetingId: string) => getByMeeting(state.decisions, meetingId), [state.decisions]);
  const setDecisions = useCallback((meetingId: string, items: any[]) => setItems("decisions", meetingId, items), []);
  const getActionItems = useCallback((meetingId: string) => getByMeeting(state.actionItems, meetingId), [state.actionItems]);
  const setActionItems = useCallback((meetingId: string, items: any[]) => setItems("actionItems", meetingId, items), []);
  const getRisks = useCallback((meetingId: string) => getByMeeting(state.risks, meetingId), [state.risks]);
  const setRisks = useCallback((meetingId: string, items: any[]) => setItems("risks", meetingId, items), []);
  const getOpenIssues = useCallback((meetingId: string) => getByMeeting(state.openIssues, meetingId), [state.openIssues]);
  const setOpenIssues = useCallback((meetingId: string, items: any[]) => setItems("openIssues", meetingId, items), []);
  const getAttachments = useCallback((meetingId: string) => state.attachments.filter((a) => a.meeting_id === meetingId), [state.attachments]);

  const addAttachment = useCallback((a: Omit<Attachment, "id" | "created_at">) => {
    setState((prev) => ({
      ...prev,
      attachments: [...prev.attachments, { ...a, id: uid(), created_at: new Date().toISOString() }],
    }));
  }, []);

  const deleteAttachment = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((a) => a.id !== id),
    }));
  }, []);

  const getAllActionItems = useCallback(() => {
    return state.actionItems.map((ai) => {
      const meeting = state.meetings.find((m) => m.id === ai.meeting_id);
      return { ...ai, meeting_title: meeting?.title || "", meeting_date: meeting?.tanggal || "" };
    });
  }, [state.actionItems, state.meetings]);

  const updateActionItem = useCallback((id: string, data: Partial<ActionItem>) => {
    setState((prev) => ({
      ...prev,
      actionItems: prev.actionItems.map((ai) => (ai.id === id ? { ...ai, ...data } : ai)),
    }));
  }, []);

  return (
    <StoreContext.Provider
      value={{
        state,
        addMeeting,
        updateMeeting,
        deleteMeeting,
        getMeeting,
        getParticipants,
        setParticipants,
        getAgendas,
        setAgendas,
        getDecisions,
        setDecisions,
        getActionItems,
        setActionItems,
        getAllActionItems,
        updateActionItem,
        getRisks,
        setRisks,
        getOpenIssues,
        setOpenIssues,
        getAttachments,
        addAttachment,
        deleteAttachment,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
