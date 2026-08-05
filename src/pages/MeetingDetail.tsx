import { useParams, Link, useNavigate } from "react-router-dom";
import { useStore } from "@/lib/store";
import { DEPT_LABELS, STATUS_COLORS, PRIORITY_COLORS, ACTION_STATUS_COLORS, ATTACHMENT_CATEGORIES } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft, Edit, FileDown, Calendar, Clock, MapPin, Users, Target, Paperclip, ListChecks,
  AlertTriangle, FileText, CheckCircle, Link as LinkIcon
} from "lucide-react";

export default function MeetingDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const store = useStore();
  const meeting = store.getMeeting(id || "");

  if (!meeting) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">Notulensi tidak ditemukan.</p>
        <Link to="/" className="text-primary hover:underline">← Kembali ke Dashboard</Link>
      </div>
    );
  }

  const participants = store.getParticipants(meeting.id);
  const agendas = store.getAgendas(meeting.id);
  const decisions = store.getDecisions(meeting.id);
  const actionItems = store.getActionItems(meeting.id);
  const risks = store.getRisks(meeting.id);
  const openIssues = store.getOpenIssues(meeting.id);
  const attachments = store.getAttachments(meeting.id);

  function formatDate(dateStr: string) {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }

  function formatFileSize(bytes: number) {
    if (bytes === 0) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function getCategoryIcon(cat: string) {
    if (cat.includes("Foto") || cat.includes("Screenshot")) return "📷";
    if (cat.includes("Recording")) return "🎥";
    if (cat.includes("Link")) return "🔗";
    if (cat.includes("Presentasi")) return "📊";
    if (cat.includes("Laporan")) return "📄";
    if (cat.includes("Surat")) return "✉️";
    return "📎";
  }

  function SectionTitle({ number, title }: { number: number; title: string }) {
    return (
      <div className="flex items-center gap-2 mt-8 mb-4 first:mt-0">
        <span className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shrink-0">
          {number}
        </span>
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/")} className="p-2 hover:bg-gray-200 rounded-md">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{meeting.title}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge className={STATUS_COLORS[meeting.status]}>{meeting.status.toUpperCase()}</Badge>
              <span className="text-sm text-gray-500">v{meeting.version}</span>
              <span className="text-sm text-gray-500">· Diperbarui {formatDate(meeting.updated_at)}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`/edit/${meeting.id}`}
            className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90"
          >
            <Edit className="w-4 h-4" /> Edit
          </Link>
          <button className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-200">
            <FileDown className="w-4 h-4" /> Download PDF
          </button>
        </div>
      </div>

      {/* 1. Informasi Meeting */}
      <Card>
        <CardContent className="p-6">
          <SectionTitle number={1} title="Informasi Meeting" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="flex items-start gap-2"><Calendar className="w-4 h-4 mt-0.5 text-gray-400 shrink-0" /><div><span className="text-gray-500">Tanggal:</span> <span className="font-medium">{formatDate(meeting.tanggal)}</span></div></div>
            <div className="flex items-start gap-2"><Clock className="w-4 h-4 mt-0.5 text-gray-400 shrink-0" /><div><span className="text-gray-500">Waktu:</span> <span className="font-medium">{meeting.waktu_mulai} - {meeting.waktu_selesai} WIB</span></div></div>
            <div className="flex items-start gap-2"><MapPin className="w-4 h-4 mt-0.5 text-gray-400 shrink-0" /><div><span className="text-gray-500">Lokasi:</span> <span className="font-medium">{meeting.lokasi || "-"}</span></div></div>
            <div className="flex items-start gap-2"><Target className="w-4 h-4 mt-0.5 text-gray-400 shrink-0" /><div><span className="text-gray-500">Tipe:</span> <span className="font-medium">{meeting.meeting_type || "-"}</span></div></div>
            <div><span className="text-gray-500">Department:</span> <span className="font-medium">{meeting.department} — {DEPT_LABELS[meeting.department as keyof typeof DEPT_LABELS] || meeting.department}</span></div>
            <div><span className="text-gray-500">Pimpinan:</span> <span className="font-medium">{meeting.leader || "-"}</span></div>
            <div><span className="text-gray-500">Notulis:</span> <span className="font-medium">{meeting.notulis || "-"}</span></div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Daftar Peserta */}
      <Card>
        <CardContent className="p-6">
          <SectionTitle number={2} title="Daftar Peserta" />
          {participants.length === 0 ? (
            <p className="text-gray-500 text-sm">Belum ada peserta.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-table-header text-white">
                    <th className="px-3 py-2 text-left font-medium w-10">#</th>
                    <th className="px-3 py-2 text-left font-medium">Nama</th>
                    <th className="px-3 py-2 text-left font-medium">Jabatan</th>
                    <th className="px-3 py-2 text-left font-medium">Kehadiran</th>
                    <th className="px-3 py-2 text-left font-medium">Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {participants.map((p, i) => (
                    <tr key={p.id} className={i % 2 === 0 ? "bg-table-alt" : "bg-white"}>
                      <td className="px-3 py-2 text-gray-500">{i + 1}</td>
                      <td className="px-3 py-2 font-medium">{p.name}</td>
                      <td className="px-3 py-2 text-gray-600">{p.position}</td>
                      <td className="px-3 py-2">
                        <Badge className={p.attendance === "Hadir" ? "bg-green-100 text-green-700" : p.attendance === "Apologize" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"}>
                          {p.attendance}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-gray-500">{p.notes || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 3. Tujuan Meeting */}
      <Card>
        <CardContent className="p-6">
          <SectionTitle number={3} title="Tujuan Meeting" />
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{meeting.purpose || "-"}</p>
        </CardContent>
      </Card>

      {/* 4. Agenda & 5. Pembahasan */}
      <Card>
        <CardContent className="p-6">
          <SectionTitle number={4} title="Agenda & Pembahasan" />
          {agendas.length === 0 ? (
            <p className="text-gray-500 text-sm">Belum ada agenda.</p>
          ) : (
            <div className="space-y-4">
              {agendas.map((a, i) => (
                <div key={a.id} className="border rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3">{i + 1}. {a.title}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div><span className="text-gray-500 font-medium">Kondisi Saat Ini:</span><p className="text-gray-700 mt-1">{a.current_condition || "-"}</p></div>
                    <div><span className="text-gray-500 font-medium">Permasalahan:</span><p className="text-gray-700 mt-1">{a.problems || "-"}</p></div>
                    <div><span className="text-gray-500 font-medium">Pembahasan:</span><p className="text-gray-700 mt-1">{a.discussion || "-"}</p></div>
                    <div><span className="text-gray-500 font-medium">Solusi yang Diusulkan:</span><p className="text-gray-700 mt-1">{a.proposed_solution || "-"}</p></div>
                    <div className="md:col-span-2 bg-green-50 rounded-md p-3"><span className="text-green-700 font-medium">Keputusan:</span><p className="text-green-800 mt-1">{a.decision || "-"}</p></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 6. Keputusan Meeting */}
      <Card>
        <CardContent className="p-6">
          <SectionTitle number={5} title="Keputusan Meeting" />
          {decisions.length === 0 ? (
            <p className="text-gray-500 text-sm">Belum ada keputusan.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-table-header text-white">
                    <th className="px-3 py-2 text-left font-medium w-10">#</th>
                    <th className="px-3 py-2 text-left font-medium">Keputusan</th>
                    <th className="px-3 py-2 text-left font-medium">PIC</th>
                    <th className="px-3 py-2 text-left font-medium">Deadline</th>
                  </tr>
                </thead>
                <tbody>
                  {decisions.map((d, i) => (
                    <tr key={d.id} className={i % 2 === 0 ? "bg-table-alt" : "bg-white"}>
                      <td className="px-3 py-2 text-gray-500">{i + 1}</td>
                      <td className="px-3 py-2">{d.description}</td>
                      <td className="px-3 py-2">{d.pic || "-"}</td>
                      <td className="px-3 py-2">{d.deadline ? formatDate(d.deadline) : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 7. Action Plan */}
      <Card>
        <CardContent className="p-6">
          <SectionTitle number={6} title="Action Plan" />
          {actionItems.length === 0 ? (
            <p className="text-gray-500 text-sm">Belum ada action item.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-table-header text-white">
                    <th className="px-3 py-2 text-left font-medium w-10">#</th>
                    <th className="px-3 py-2 text-left font-medium">Task</th>
                    <th className="px-3 py-2 text-left font-medium">PIC</th>
                    <th className="px-3 py-2 text-left font-medium">Deadline</th>
                    <th className="px-3 py-2 text-left font-medium">Prioritas</th>
                    <th className="px-3 py-2 text-left font-medium">Status</th>
                    <th className="px-3 py-2 text-left font-medium">Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {actionItems.map((ai, i) => (
                    <tr key={ai.id} className={i % 2 === 0 ? "bg-table-alt" : "bg-white"}>
                      <td className="px-3 py-2 text-gray-500">{i + 1}</td>
                      <td className="px-3 py-2">
                        <div className="font-medium">{ai.description}</div>
                        {ai.notes && <div className="text-xs text-gray-500 mt-1">{ai.notes}</div>}
                      </td>
                      <td className="px-3 py-2">{ai.pic}</td>
                      <td className="px-3 py-2">{ai.target_date ? formatDate(ai.target_date) : "-"}</td>
                      <td className="px-3 py-2"><Badge className={PRIORITY_COLORS[ai.priority]}>{ai.priority}</Badge></td>
                      <td className="px-3 py-2"><Badge className={ACTION_STATUS_COLORS[ai.status]}>{ai.status}</Badge></td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full bg-primary rounded-full" style={{ width: `${ai.progress}%` }} />
                          </div>
                          <span className="text-xs text-gray-500 w-8">{ai.progress}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 8. Risiko & Mitigasi */}
      {risks.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <SectionTitle number={7} title="Risiko & Mitigasi" />
            <div className="space-y-3">
              {risks.map((r, i) => (
                <div key={r.id} className="border rounded-lg p-4 flex gap-4">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-red-100 text-red-600 shrink-0">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                    <div><span className="text-gray-500 font-medium">Risiko:</span><p className="text-gray-700 mt-1">{r.risk}</p></div>
                    <div><span className="text-gray-500 font-medium">Dampak:</span><p className="text-gray-700 mt-1">{r.impact}</p></div>
                    <div><span className="text-gray-500 font-medium">Mitigasi:</span><p className="text-gray-700 mt-1">{r.mitigation}</p></div>
                    {r.pic && <div className="md:col-span-3"><span className="text-gray-500">PIC:</span> {r.pic}</div>}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 9. Isu Terbuka */}
      {openIssues.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <SectionTitle number={8} title="Isu Terbuka" />
            <div className="space-y-2">
              {openIssues.map((o) => (
                <div key={o.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={o.resolved} readOnly className="w-4 h-4" />
                  <span className={o.resolved ? "line-through text-gray-400" : "text-gray-700"}>{o.description}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 10. Lampiran */}
      <Card>
        <CardContent className="p-6">
          <SectionTitle number={9} title="Lampiran / Bukti Meeting" />
          {attachments.length === 0 ? (
            <p className="text-gray-500 text-sm">Belum ada lampiran.</p>
          ) : (
            <div className="space-y-3">
              {attachments.map((att) => (
                <div key={att.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <span className="text-2xl">{getCategoryIcon(att.category)}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{att.title || att.file_name || att.link_url}</div>
                    <div className="text-xs text-gray-500">
                      {att.category}
                      {att.file_size > 0 && ` · ${formatFileSize(att.file_size)}`}
                      {att.description && ` · ${att.description}`}
                    </div>
                  </div>
                  {att.link_url ? (
                    <a href={att.link_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-primary hover:underline">
                      <LinkIcon className="w-3 h-3" /> Buka
                    </a>
                  ) : (
                    <button className="flex items-center gap-1 text-sm text-primary hover:underline">
                      <FileDown className="w-3 h-3" /> Download
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 11. Jadwal Berikutnya */}
      {(meeting.next_meeting_date || meeting.next_meeting_agenda) && (
        <Card>
          <CardContent className="p-6">
            <SectionTitle number={10} title="Jadwal Meeting Berikutnya" />
            <div className="text-sm space-y-1">
              <div><span className="text-gray-500">Tanggal:</span> <span className="font-medium">{meeting.next_meeting_date ? formatDate(meeting.next_meeting_date) : "-"}</span></div>
              <div><span className="text-gray-500">Agenda Awal:</span> <span className="font-medium">{meeting.next_meeting_agenda || "-"}</span></div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 12. Persetujuan */}
      <Card>
        <CardContent className="p-6">
          <SectionTitle number={11} title="Persetujuan" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { label: "Disusun Oleh", value: meeting.prepared_by },
              { label: "Diperiksa Oleh", value: meeting.reviewed_by },
              { label: "Disetujui Oleh", value: meeting.approved_by },
            ].map((item) => (
              <div key={item.label} className="text-center">
                <div className="h-20 border-b-2 border-dashed border-gray-300 mb-2 flex items-end justify-center">
                  {item.value && <span className="text-sm font-medium text-gray-700 mb-2">{item.value}</span>}
                </div>
                <p className="text-sm text-gray-500">{item.label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
