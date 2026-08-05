import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useStore } from "@/lib/store";
import { DEPT_LABELS, ATTACHMENT_CATEGORIES } from "@/lib/types";
import type { Department } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  ArrowLeft, Save, Plus, Trash2, GripVertical, Upload, Link as LinkIcon, X
} from "lucide-react";

const TABS = [
  "Informasi Meeting",
  "Daftar Peserta",
  "Tujuan Meeting",
  "Agenda",
  "Ringkasan",
  "Keputusan",
  "Action Plan",
  "Risiko & Mitigasi",
  "Isu Terbuka",
  "Lampiran",
  "Jadwal Berikutnya",
  "Persetujuan",
];

interface FormMeeting {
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
  status: string;
}

interface FormParticipant {
  name: string;
  position: string;
  attendance: string;
  notes: string;
}

interface FormAgenda {
  title: string;
  current_condition: string;
  problems: string;
  discussion: string;
  proposed_solution: string;
  decision: string;
}

interface FormDecision {
  description: string;
  pic: string;
  deadline: string;
}

interface FormActionItem {
  description: string;
  pic: string;
  target_date: string;
  priority: string;
  status: string;
  progress: number;
  notes: string;
}

interface FormRisk {
  risk: string;
  impact: string;
  mitigation: string;
  pic: string;
}

interface FormOpenIssue {
  description: string;
  resolved: boolean;
}

interface FormAttachment {
  category: string;
  title: string;
  description: string;
  link_url: string;
  file_name: string;
}

const emptyMeeting: FormMeeting = {
  title: "", tanggal: new Date().toISOString().split("T")[0], waktu_mulai: "09:00", waktu_selesai: "11:00",
  lokasi: "", meeting_type: "Evaluasi", department: "DIR", leader: "", notulis: "", purpose: "",
  next_meeting_date: "", next_meeting_agenda: "", prepared_by: "", reviewed_by: "", approved_by: "",
  full_transcript: "", status: "draft",
};

export default function MeetingForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const store = useStore();

  const [activeTab, setActiveTab] = useState(0);
  const [meeting, setMeeting] = useState<FormMeeting>(emptyMeeting);
  const [participants, setParticipants] = useState<FormParticipant[]>([{ name: "", position: "", attendance: "Hadir", notes: "" }]);
  const [agendas, setAgendas] = useState<FormAgenda[]>([{ title: "", current_condition: "", problems: "", discussion: "", proposed_solution: "", decision: "" }]);
  const [decisions, setDecisions] = useState<FormDecision[]>([{ description: "", pic: "", deadline: "" }]);
  const [actionItems, setActionItems] = useState<FormActionItem[]>([{ description: "", pic: "", target_date: "", priority: "Sedang", status: "Belum Mulai", progress: 0, notes: "" }]);
  const [risks, setRisks] = useState<FormRisk[]>([{ risk: "", impact: "", mitigation: "", pic: "" }]);
  const [openIssues, setOpenIssues] = useState<FormOpenIssue[]>([{ description: "", resolved: false }]);
  const [attachments, setAttachments] = useState<FormAttachment[]>([{ category: "Lainnya", title: "", description: "", link_url: "", file_name: "" }]);

  useEffect(() => {
    if (isEdit && id) {
      const m = store.getMeeting(id);
      if (m) {
        setMeeting({
          title: m.title, tanggal: m.tanggal, waktu_mulai: m.waktu_mulai, waktu_selesai: m.waktu_selesai,
          lokasi: m.lokasi, meeting_type: m.meeting_type, department: m.department, leader: m.leader,
          notulis: m.notulis, purpose: m.purpose, next_meeting_date: m.next_meeting_date,
          next_meeting_agenda: m.next_meeting_agenda, prepared_by: m.prepared_by, reviewed_by: m.reviewed_by,
          approved_by: m.approved_by, full_transcript: m.full_transcript, status: m.status,
        });
        const p = store.getParticipants(id);
        if (p.length) setParticipants(p.map(({ name, position, attendance, notes }) => ({ name, position, attendance, notes })));
        const a = store.getAgendas(id);
        if (a.length) setAgendas(a.map(({ title, current_condition, problems, discussion, proposed_solution, decision }) => ({ title, current_condition, problems, discussion, proposed_solution, decision })));
        const d = store.getDecisions(id);
        if (d.length) setDecisions(d.map(({ description, pic, deadline }) => ({ description, pic, deadline })));
        const ai = store.getActionItems(id);
        if (ai.length) setActionItems(ai.map(({ description, pic, target_date, priority, status, progress, notes }) => ({ description, pic, target_date, priority, status, progress, notes })));
        const r = store.getRisks(id);
        if (r.length) setRisks(r.map(({ risk, impact, mitigation, pic }) => ({ risk, impact, mitigation, pic })));
        const oi = store.getOpenIssues(id);
        if (oi.length) setOpenIssues(oi.map(({ description, resolved }) => ({ description, resolved })));
        const att = store.getAttachments(id);
        if (att.length) setAttachments(att.map(({ category, title, description, link_url, file_name }) => ({ category, title, description, link_url, file_name })));
      }
    }
  }, [id, isEdit]);

  function handleSave() {
    if (!meeting.title.trim()) { alert("Judul wajib diisi."); setActiveTab(0); return; }
    const now = new Date().toISOString();
    if (isEdit && id) {
      store.updateMeeting(id, { ...meeting, status: meeting.status as any });
    } else {
      const meetingId = store.addMeeting({
        ...meeting,
        status: meeting.status as any,
        created_by: "u1",
      });
      const meetingIdActual = isEdit ? id! : meetingId;
      store.setParticipants(meetingIdActual, participants.filter(p => p.name.trim()));
      store.setAgendas(meetingIdActual, agendas.filter(a => a.title.trim()));
      store.setDecisions(meetingIdActual, decisions.filter(d => d.description.trim()));
      store.setActionItems(meetingIdActual, actionItems.filter(a => a.description.trim()));
      store.setRisks(meetingIdActual, risks.filter(r => r.risk.trim()));
      store.setOpenIssues(meetingIdActual, openIssues.filter(o => o.description.trim()));
      // save attachments
      attachments.filter(a => a.title.trim() || a.link_url.trim() || a.file_name.trim()).forEach(a => {
        store.addAttachment({
          meeting_id: meetingIdActual,
          category: a.category,
          title: a.title,
          description: a.description,
          file_url: "",
          file_name: a.file_name,
          file_type: "",
          file_size: 0,
          link_url: a.link_url,
          thumbnail_url: "",
          uploaded_by: "u1",
        });
      });
      navigate(`/meeting/${meetingIdActual}`);
      return;
    }
    store.setParticipants(id!, participants.filter(p => p.name.trim()));
    store.setAgendas(id!, agendas.filter(a => a.title.trim()));
    store.setDecisions(id!, decisions.filter(d => d.description.trim()));
    store.setActionItems(id!, actionItems.filter(a => a.description.trim()));
    store.setRisks(id!, risks.filter(r => r.risk.trim()));
    store.setOpenIssues(id!, openIssues.filter(o => o.description.trim()));
    navigate(`/meeting/${id}`);
  }

  function updateField<K extends keyof FormMeeting>(key: K, val: FormMeeting[K]) {
    setMeeting((prev) => ({ ...prev, [key]: val }));
  }

  function RenderLabel({ label, required }: { label: string; required?: boolean }) {
    return (
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
    );
  }

  function renderTab() {
    switch (activeTab) {
      case 0: return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <RenderLabel label="Judul / Topik Meeting" required />
            <Input value={meeting.title} onChange={(e) => updateField("title", e.target.value)} placeholder="Contoh: Evaluasi Bulanan Marketing" />
          </div>
          <div>
            <RenderLabel label="Tanggal" required />
            <Input type="date" value={meeting.tanggal} onChange={(e) => updateField("tanggal", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><RenderLabel label="Waktu Mulai" /><Input type="time" value={meeting.waktu_mulai} onChange={(e) => updateField("waktu_mulai", e.target.value)} /></div>
            <div><RenderLabel label="Waktu Selesai" /><Input type="time" value={meeting.waktu_selesai} onChange={(e) => updateField("waktu_selesai", e.target.value)} /></div>
          </div>
          <div><RenderLabel label="Lokasi" /><Input value={meeting.lokasi} onChange={(e) => updateField("lokasi", e.target.value)} placeholder="Ruang Rapat / Zoom / dll" /></div>
          <div>
            <RenderLabel label="Tipe Meeting" />
            <select value={meeting.meeting_type} onChange={(e) => updateField("meeting_type", e.target.value)} className="w-full px-3 py-2 border rounded-md text-sm bg-white">
              {["Evaluasi", "Planning", "Rakor", "Emergency"].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <RenderLabel label="Department" />
            <select value={meeting.department} onChange={(e) => updateField("department", e.target.value)} className="w-full px-3 py-2 border rounded-md text-sm bg-white">
              {Object.entries(DEPT_LABELS).map(([k, v]) => <option key={k} value={k}>{k} — {v}</option>)}
            </select>
          </div>
          <div>
            <RenderLabel label="Status" />
            <select value={meeting.status} onChange={(e) => updateField("status", e.target.value)} className="w-full px-3 py-2 border rounded-md text-sm bg-white">
              {["draft", "review", "final", "archived"].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>
          <div><RenderLabel label="Pimpinan" /><Input value={meeting.leader} onChange={(e) => updateField("leader", e.target.value)} placeholder="Nama pimpinan meeting" /></div>
          <div><RenderLabel label="Notulis" /><Input value={meeting.notulis} onChange={(e) => updateField("notulis", e.target.value)} placeholder="Nama notulis" /></div>
        </div>
      );

      case 1: return (
        <div className="space-y-3">
          {participants.map((p, i) => (
            <div key={i} className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
              <GripVertical className="w-4 h-4 mt-2 text-gray-400 shrink-0" />
              <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-2">
                <Input placeholder="Nama *" value={p.name} onChange={(e) => { const copy = [...participants]; copy[i].name = e.target.value; setParticipants(copy); }} />
                <Input placeholder="Jabatan" value={p.position} onChange={(e) => { const copy = [...participants]; copy[i].position = e.target.value; setParticipants(copy); }} />
                <select value={p.attendance} onChange={(e) => { const copy = [...participants]; copy[i].attendance = e.target.value; setParticipants(copy); }} className="px-3 py-2 border rounded-md text-sm bg-white">
                  {["Hadir", "Apologize", "Alpha"].map(a => <option key={a} value={a}>{a}</option>)}
                </select>
                <Input placeholder="Keterangan" value={p.notes} onChange={(e) => { const copy = [...participants]; copy[i].notes = e.target.value; setParticipants(copy); }} />
              </div>
              <button onClick={() => setParticipants(participants.filter((_, j) => j !== i))} className="p-2 text-red-400 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button onClick={() => setParticipants([...participants, { name: "", position: "", attendance: "Hadir", notes: "" }])} className="flex items-center gap-1.5 text-sm text-primary hover:underline">
            <Plus className="w-4 h-4" /> Tambah Peserta
          </button>
        </div>
      );

      case 2: return (
        <div>
          <RenderLabel label="Tujuan Meeting" />
          <Textarea rows={6} value={meeting.purpose} onChange={(e) => updateField("purpose", e.target.value)} placeholder="Jelaskan tujuan meeting..." />
        </div>
      );

      case 3: return (
        <div className="space-y-4">
          {agendas.map((a, i) => (
            <Card key={i} className="border">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm">Agenda {i + 1}</span>
                  <button onClick={() => setAgendas(agendas.filter((_, j) => j !== i))} className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </div>
                <Input placeholder="Judul Agenda *" value={a.title} onChange={(e) => { const copy = [...agendas]; copy[i].title = e.target.value; setAgendas(copy); }} />
              </CardContent>
            </Card>
          ))}
          <button onClick={() => setAgendas([...agendas, { title: "", current_condition: "", problems: "", discussion: "", proposed_solution: "", decision: "" }])} className="flex items-center gap-1.5 text-sm text-primary hover:underline">
            <Plus className="w-4 h-4" /> Tambah Agenda
          </button>
        </div>
      );

      case 4: return (
        <div className="space-y-6">
          {agendas.map((a, i) => (
            <div key={i} className="border rounded-lg p-4 space-y-3">
              <h4 className="font-semibold text-sm">{i + 1}. {a.title || "(Tanpa judul)"}</h4>
              <div><RenderLabel label="Kondisi Saat Ini" /><Textarea rows={2} value={a.current_condition} onChange={(e) => { const copy = [...agendas]; copy[i].current_condition = e.target.value; setAgendas(copy); }} placeholder="Kondisi saat ini..." /></div>
              <div><RenderLabel label="Permasalahan" /><Textarea rows={2} value={a.problems} onChange={(e) => { const copy = [...agendas]; copy[i].problems = e.target.value; setAgendas(copy); }} placeholder="Permasalahan..." /></div>
              <div><RenderLabel label="Pembahasan" /><Textarea rows={3} value={a.discussion} onChange={(e) => { const copy = [...agendas]; copy[i].discussion = e.target.value; setAgendas(copy); }} placeholder="Ringkasan pembahasan..." /></div>
              <div><RenderLabel label="Solusi yang Diusulkan" /><Textarea rows={2} value={a.proposed_solution} onChange={(e) => { const copy = [...agendas]; copy[i].proposed_solution = e.target.value; setAgendas(copy); }} placeholder="Solusi..." /></div>
              <div><RenderLabel label="Keputusan" /><Textarea rows={2} value={a.decision} onChange={(e) => { const copy = [...agendas]; copy[i].decision = e.target.value; setAgendas(copy); }} placeholder="Keputusan..." /></div>
            </div>
          ))}
        </div>
      );

      case 5: return (
        <div className="space-y-3">
          {decisions.map((d, i) => (
            <div key={i} className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
              <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="md:col-span-2"><Input placeholder="Keputusan *" value={d.description} onChange={(e) => { const copy = [...decisions]; copy[i].description = e.target.value; setDecisions(copy); }} /></div>
                <Input placeholder="PIC" value={d.pic} onChange={(e) => { const copy = [...decisions]; copy[i].pic = e.target.value; setDecisions(copy); }} />
                <Input type="date" value={d.deadline} onChange={(e) => { const copy = [...decisions]; copy[i].deadline = e.target.value; setDecisions(copy); }} />
              </div>
              <button onClick={() => setDecisions(decisions.filter((_, j) => j !== i))} className="p-2 text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
          <button onClick={() => setDecisions([...decisions, { description: "", pic: "", deadline: "" }])} className="flex items-center gap-1.5 text-sm text-primary hover:underline">
            <Plus className="w-4 h-4" /> Tambah Keputusan
          </button>
        </div>
      );

      case 6: return (
        <div className="space-y-3">
          {actionItems.map((ai, i) => (
            <Card key={i} className="border">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <span className="font-medium text-sm">Task {i + 1}</span>
                  <button onClick={() => setActionItems(actionItems.filter((_, j) => j !== i))} className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="md:col-span-2"><Input placeholder="Deskripsi Task *" value={ai.description} onChange={(e) => { const copy = [...actionItems]; copy[i].description = e.target.value; setActionItems(copy); }} /></div>
                  <div><RenderLabel label="PIC" /><Input value={ai.pic} onChange={(e) => { const copy = [...actionItems]; copy[i].pic = e.target.value; setActionItems(copy); }} /></div>
                  <div><RenderLabel label="Deadline" /><Input type="date" value={ai.target_date} onChange={(e) => { const copy = [...actionItems]; copy[i].target_date = e.target.value; setActionItems(copy); }} /></div>
                  <div>
                    <RenderLabel label="Prioritas" />
                    <select value={ai.priority} onChange={(e) => { const copy = [...actionItems]; copy[i].priority = e.target.value; setActionItems(copy); }} className="w-full px-3 py-2 border rounded-md text-sm bg-white">
                      {["Tinggi", "Sedang", "Rendah"].map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <RenderLabel label="Status" />
                    <select value={ai.status} onChange={(e) => { const copy = [...actionItems]; copy[i].status = e.target.value; setActionItems(copy); }} className="w-full px-3 py-2 border rounded-md text-sm bg-white">
                      {["Belum Mulai", "On Progress", "Waiting", "Selesai", "Ditunda"].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <RenderLabel label={`Progress (${ai.progress}%)`} />
                    <input type="range" min={0} max={100} step={5} value={ai.progress} onChange={(e) => { const copy = [...actionItems]; copy[i].progress = +e.target.value; setActionItems(copy); }} className="w-full mt-2" />
                  </div>
                  <div className="md:col-span-2"><Input placeholder="Catatan" value={ai.notes} onChange={(e) => { const copy = [...actionItems]; copy[i].notes = e.target.value; setActionItems(copy); }} /></div>
                </div>
              </CardContent>
            </Card>
          ))}
          <button onClick={() => setActionItems([...actionItems, { description: "", pic: "", target_date: "", priority: "Sedang", status: "Belum Mulai", progress: 0, notes: "" }])} className="flex items-center gap-1.5 text-sm text-primary hover:underline">
            <Plus className="w-4 h-4" /> Tambah Action Item
          </button>
        </div>
      );

      case 7: return (
        <div className="space-y-3">
          {risks.map((r, i) => (
            <div key={i} className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2">
                <Input placeholder="Risiko" value={r.risk} onChange={(e) => { const copy = [...risks]; copy[i].risk = e.target.value; setRisks(copy); }} />
                <Input placeholder="Dampak" value={r.impact} onChange={(e) => { const copy = [...risks]; copy[i].impact = e.target.value; setRisks(copy); }} />
                <Input placeholder="Mitigasi" value={r.mitigation} onChange={(e) => { const copy = [...risks]; copy[i].mitigation = e.target.value; setRisks(copy); }} />
                <Input placeholder="PIC" value={r.pic} onChange={(e) => { const copy = [...risks]; copy[i].pic = e.target.value; setRisks(copy); }} />
              </div>
              <button onClick={() => setRisks(risks.filter((_, j) => j !== i))} className="p-2 text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
          <button onClick={() => setRisks([...risks, { risk: "", impact: "", mitigation: "", pic: "" }])} className="flex items-center gap-1.5 text-sm text-primary hover:underline">
            <Plus className="w-4 h-4" /> Tambah Risiko
          </button>
        </div>
      );

      case 8: return (
        <div className="space-y-3">
          {openIssues.map((o, i) => (
            <div key={i} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
              <input type="checkbox" checked={o.resolved} onChange={(e) => { const copy = [...openIssues]; copy[i].resolved = e.target.checked; setOpenIssues(copy); }} className="w-4 h-4" />
              <Input placeholder="Deskripsi isu" value={o.description} onChange={(e) => { const copy = [...openIssues]; copy[i].description = e.target.value; setOpenIssues(copy); }} />
              <button onClick={() => setOpenIssues(openIssues.filter((_, j) => j !== i))} className="p-2 text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
          <button onClick={() => setOpenIssues([...openIssues, { description: "", resolved: false }])} className="flex items-center gap-1.5 text-sm text-primary hover:underline">
            <Plus className="w-4 h-4" /> Tambah Isu
          </button>
        </div>
      );

      case 9: return (
        <div className="space-y-4">
          {/* Link Input */}
          <div className="border rounded-lg p-4 space-y-3">
            <h4 className="font-medium text-sm text-gray-700">🔗 Tambah Link</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <Input placeholder="Judul" value={attachments[attachments.length - 1]?.title || ""} onChange={(e) => {
                const copy = [...attachments];
                copy[copy.length - 1] = { ...copy[copy.length - 1], title: e.target.value };
                setAttachments(copy);
              }} />
              <Input placeholder="URL (https://...)" value={attachments[attachments.length - 1]?.link_url || ""} onChange={(e) => {
                const copy = [...attachments];
                copy[copy.length - 1] = { ...copy[copy.length - 1], link_url: e.target.value };
                setAttachments(copy);
              }} />
              <select value={attachments[attachments.length - 1]?.category || "Lainnya"} onChange={(e) => {
                const copy = [...attachments];
                copy[copy.length - 1] = { ...copy[copy.length - 1], category: e.target.value };
                setAttachments(copy);
              }} className="px-3 py-2 border rounded-md text-sm bg-white">
                {ATTACHMENT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <button onClick={() => {
              const last = attachments[attachments.length - 1];
              if (last && (last.title || last.link_url)) {
                setAttachments([...attachments, { category: "Lainnya", title: "", description: "", link_url: "", file_name: "" }]);
              }
            }} className="flex items-center gap-1.5 text-sm text-primary hover:underline">
              <Plus className="w-4 h-4" /> Tambah Link
            </button>
          </div>

          {/* File Upload Placeholder */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-500">Drag & drop file atau klik untuk browse</p>
            <p className="text-xs text-gray-400 mt-1">PDF, PNG, JPG, DOCX, XLSX — Max 25MB</p>
          </div>

          {/* List Attachments */}
          {attachments.filter(a => a.title || a.link_url || a.file_name).length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium text-sm text-gray-700">📎 Lampiran yang ditambahkan:</h4>
              {attachments.map((att, i) => (!att.title && !att.link_url && !att.file_name) ? null : (
                <div key={i} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                  <select value={att.category} onChange={(e) => { const copy = [...attachments]; copy[i].category = e.target.value; setAttachments(copy); }} className="px-2 py-1 border rounded text-xs bg-white">
                    {ATTACHMENT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <Input placeholder="Judul" value={att.title} onChange={(e) => { const copy = [...attachments]; copy[i].title = e.target.value; setAttachments(copy); }} className="text-sm" />
                  {att.link_url && (
                    <a href={att.link_url} target="_blank" rel="noopener noreferrer" className="text-primary text-sm hover:underline shrink-0">
                      <LinkIcon className="w-3 h-3 inline" /> Buka
                    </a>
                  )}
                  <button onClick={() => setAttachments(attachments.filter((_, j) => j !== i))} className="text-red-400 hover:text-red-600 shrink-0">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      );

      case 10: return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><RenderLabel label="Tanggal Meeting Berikutnya" /><Input type="date" value={meeting.next_meeting_date} onChange={(e) => updateField("next_meeting_date", e.target.value)} /></div>
          <div><RenderLabel label="Agenda Awal" /><Input value={meeting.next_meeting_agenda} onChange={(e) => updateField("next_meeting_agenda", e.target.value)} placeholder="Topik utama meeting berikutnya" /></div>
        </div>
      );

      case 11: return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div><RenderLabel label="Disusun Oleh" /><Input value={meeting.prepared_by} onChange={(e) => updateField("prepared_by", e.target.value)} placeholder="Nama" /></div>
          <div><RenderLabel label="Diperiksa Oleh" /><Input value={meeting.reviewed_by} onChange={(e) => updateField("reviewed_by", e.target.value)} placeholder="Nama" /></div>
          <div><RenderLabel label="Disetujui Oleh" /><Input value={meeting.approved_by} onChange={(e) => updateField("approved_by", e.target.value)} placeholder="Nama" /></div>
        </div>
      );

      default: return null;
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-200 rounded-md">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">{isEdit ? "Edit Notulensi" : "Notulensi Baru"}</h1>
        </div>
        <button onClick={handleSave} className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90">
          <Save className="w-4 h-4" /> Simpan
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="border-b mb-6 overflow-x-auto">
        <nav className="flex gap-0 min-w-max">
          {TABS.map((tab, i) => (
            <button
              key={i}
              onClick={() => setActiveTab(i)}
              className={cn(
                "px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                activeTab === i
                  ? "border-primary text-primary"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              )}
            >
              <span className="mr-1.5 text-xs font-bold">{i + 1}.</span>
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <Card>
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            <span className="text-primary mr-2">§{activeTab + 1}</span>
            {TABS[activeTab]}
          </h2>
          {renderTab()}
        </CardContent>
      </Card>

      {/* Bottom Navigation */}
      <div className="flex items-center justify-between mt-6">
        <button
          onClick={() => setActiveTab(Math.max(0, activeTab - 1))}
          disabled={activeTab === 0}
          className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded-md disabled:opacity-40"
        >
          ← Sebelumnya
        </button>
        <span className="text-sm text-gray-400">{activeTab + 1} / {TABS.length}</span>
        <button
          onClick={() => setActiveTab(Math.min(TABS.length - 1, activeTab + 1))}
          disabled={activeTab === TABS.length - 1}
          className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded-md disabled:opacity-40"
        >
          Selanjutnya →
        </button>
      </div>
    </div>
  );
}
