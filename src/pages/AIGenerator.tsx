import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "@/lib/store";
import { DEPT_LABELS } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Bot, Upload, Sparkles, ArrowLeft, FileText, ChevronRight } from "lucide-react";

export default function AIGenerator() {
  const navigate = useNavigate();
  const store = useStore();
  const [step, setStep] = useState<"info" | "transcript" | "result">("info");

  // Step 1
  const [title, setTitle] = useState("");
  const [tanggal, setTanggal] = useState(new Date().toISOString().split("T")[0]);
  const [waktuMulai, setWaktuMulai] = useState("09:00");
  const [waktuSelesai, setWaktuSelesai] = useState("11:00");
  const [lokasi, setLokasi] = useState("");
  const [meetingType, setMeetingType] = useState("Evaluasi");
  const [department, setDepartment] = useState("DIR");
  const [leader, setLeader] = useState("");
  const [notulis, setNotulis] = useState("");
  const [pesertaHint, setPesertaHint] = useState("");

  // Step 2
  const [transcript, setTranscript] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Step 3
  const [generatedData, setGeneratedData] = useState<any>(null);

  function handleGenerate() {
    if (!title.trim()) { alert("Judul wajib diisi."); return; }
    if (!transcript.trim() || transcript.trim().length < 30) { alert("Transkrip minimal 30 karakter."); return; }
    setIsGenerating(true);
    setTimeout(() => {
      const names = pesertaHint.split(",").map(s => s.trim()).filter(Boolean);
      const result = {
        title, tanggal, waktu_mulai: waktuMulai, waktu_selesai: waktuSelesai,
        lokasi, meeting_type: meetingType, department, leader, notulis,
        purpose: `Membahas dan mengkoordinasikan ${title.toLowerCase()} berdasarkan pembahasan dalam rapat.`,
        participants: names.map((name, i) => ({
          name, position: i === 0 ? "Pimpinan" : `Peserta ${i + 1}`,
          attendance: "Hadir", notes: i === 0 ? "Pimpinan meeting" : "",
        })),
        agendas: (() => {
          const sentences = transcript.split(/[.!?]+/).filter(s => s.trim().length > 20);
          const count = Math.min(Math.max(1, Math.ceil(sentences.length / 3)), 5);
          return Array.from({ length: count }, (_, i) => {
            const chunk = sentences.slice(i * 3, (i + 1) * 3);
            return {
              title: `Pembahasan ${i + 1}`,
              current_condition: chunk[0]?.trim() || "Dari transkrip",
              problems: chunk[1]?.trim() || "Analisis lanjutan",
              discussion: chunk.join(". ").trim() || "Diskusi aktif",
              proposed_solution: "Sesuai keputusan rapat",
              decision: chunk[2]?.trim() || "Ditindaklanjuti",
            };
          });
        })(),
        decisions: (() => {
          const keywords = ["keputusan", "setuju", "akan", "harus", "perlu"];
          const found = transcript.split(/[.!?]+/).filter(s => keywords.some(k => s.toLowerCase().includes(k))).slice(0, 5);
          return found.length
            ? found.map(s => ({ description: s.trim().slice(0, 100), pic: leader, deadline: new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0] }))
            : [{ description: "Ditinjau kembali dalam rapat berikutnya", pic: leader, deadline: "" }];
        })(),
        actionItems: (() => {
          const keywords = ["harus", "perlu", "tindak", "lakukan", "selesaikan", "buat", "kirim", "hubungi"];
          const found = transcript.split(/[.!?]+/).filter(s => keywords.some(k => s.toLowerCase().includes(k))).slice(0, 6);
          return found.length
            ? found.map((s, i) => ({
                description: s.trim().slice(0, 120), pic: leader,
                target_date: new Date(Date.now() + (i + 1) * 3 * 86400000).toISOString().split("T")[0],
                priority: i < 2 ? "Tinggi" : "Sedang", status: "Belum Mulai", progress: 0, notes: "",
              }))
            : [{ description: "Follow up hasil rapat", pic: leader, target_date: "", priority: "Sedang", status: "Belum Mulai", progress: 0, notes: "" }];
        })(),
        risks: [{ risk: "Keterlambatan implementasi", impact: "Target Q3 terganggu", mitigation: "Weekly check-in", pic: leader }],
        openIssues: [{ description: "Menunggu konfirmasi vendor", resolved: false }],
        status: "draft",
      };
      setGeneratedData(result);
      setIsGenerating(false);
      setStep("result");
    }, 2000);
  }

  function handleSave() {
    if (!generatedData) return;
    const meetingId = store.addMeeting({
      title: generatedData.title, tanggal: generatedData.tanggal,
      waktu_mulai: generatedData.waktu_mulai, waktu_selesai: generatedData.waktu_selesai,
      lokasi: generatedData.lokasi, meeting_type: generatedData.meeting_type,
      department: generatedData.department, leader: generatedData.leader,
      notulis: generatedData.notulis, purpose: generatedData.purpose,
      next_meeting_date: "", next_meeting_agenda: "",
      prepared_by: generatedData.notulis, reviewed_by: "", approved_by: "",
      full_transcript: transcript, status: generatedData.status, created_by: "u1",
    });
    store.setParticipants(meetingId, generatedData.participants);
    store.setAgendas(meetingId, generatedData.agendas);
    store.setDecisions(meetingId, generatedData.decisions);
    store.setActionItems(meetingId, generatedData.actionItems);
    store.setRisks(meetingId, generatedData.risks);
    store.setOpenIssues(meetingId, generatedData.openIssues);
    navigate(`/meeting/${meetingId}`);
  }

  function L({ label, req }: { label: string; req?: boolean }) {
    return <label className="block text-sm font-medium text-gray-700 mb-1">{label} {req && <span className="text-red-500">*</span>}</label>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate("/")} className="p-2 hover:bg-gray-200 rounded-md"><ArrowLeft className="w-5 h-5" /></button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Bot className="w-6 h-6 text-primary" /> AI Generator Notulensi</h1>
          <p className="text-sm text-gray-500 mt-1">Generate notulensi otomatis dari transkrip meeting</p>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 py-4">
        {(["info", "transcript", "result"] as const).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step === s ? "bg-primary text-white" : "bg-gray-200 text-gray-500"}`}>{i + 1}</div>
            <span className={`text-sm font-medium hidden sm:inline ${step === s ? "text-primary" : "text-gray-500"}`}>{["Informasi", "Transkrip", "Hasil"][i]}</span>
            {i < 2 && <ChevronRight className="w-4 h-4 text-gray-300 mx-1" />}
          </div>
        ))}
      </div>

      {step === "info" && (
        <Card>
          <CardHeader><CardTitle className="text-lg">Step 1: Informasi Meeting</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><L label="Judul / Topik" req /><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Contoh: Evaluasi Penjualan Q2" /></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><L label="Tanggal" /><Input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><L label="Mulai" /><Input type="time" value={waktuMulai} onChange={(e) => setWaktuMulai(e.target.value)} /></div>
                <div><L label="Selesai" /><Input type="time" value={waktuSelesai} onChange={(e) => setWaktuSelesai(e.target.value)} /></div>
              </div>
              <div><L label="Lokasi" /><Input value={lokasi} onChange={(e) => setLokasi(e.target.value)} placeholder="Zoom / Ruang Rapat" /></div>
              <div><L label="Tipe" /><select value={meetingType} onChange={(e) => setMeetingType(e.target.value)} className="w-full px-3 py-2 border rounded-md text-sm bg-white">{["Evaluasi", "Planning", "Rakor", "Emergency"].map(t => <option key={t}>{t}</option>)}</select></div>
              <div><L label="Department" /><select value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full px-3 py-2 border rounded-md text-sm bg-white">{Object.entries(DEPT_LABELS).map(([k, v]) => <option key={k} value={k}>{k} — {v}</option>)}</select></div>
              <div><L label="Pimpinan" /><Input value={leader} onChange={(e) => setLeader(e.target.value)} placeholder="Nama pimpinan" /></div>
              <div><L label="Notulis" /><Input value={notulis} onChange={(e) => setNotulis(e.target.value)} placeholder="Nama notulis" /></div>
              <div className="md:col-span-2"><L label="Peserta" req /><Input value={pesertaHint} onChange={(e) => setPesertaHint(e.target.value)} placeholder="Pisah koma: Pak Dendi, Putriyanti, Yusuf" /><p className="text-xs text-gray-400 mt-1">Masukkan nama peserta, dipisah koma</p></div>
            </div>
            <div className="flex justify-end pt-2">
              <button onClick={() => setStep("transcript")} className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90">Selanjutnya →</button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === "transcript" && (
        <Card>
          <CardHeader><CardTitle className="text-lg">Step 2: Sumber Transkrip</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">Drag & drop audio atau klik untuk browse</p>
              <p className="text-xs text-gray-400 mt-1">MP3, M4A, WAV — Max 100MB</p>
              <p className="text-xs text-yellow-600 mt-2">Transkripsi audio perlu Whisper API (coming soon)</p>
            </div>
            <div className="text-center text-sm text-gray-400">— ATAU —</div>
            <div>
              <L label="Paste Transkrip" req />
              <Textarea rows={10} value={transcript} onChange={(e) => setTranscript(e.target.value)} placeholder={"Speaker 1 (Pak Dendi): Oke kita mulai rapat hari ini.\n\nSpeaker 2 (Putriyanti): Penjualan bulan lalu naik 12%...\n\nSpeaker 1: Keputusan: audit supplier, Pak Yusuf tolong handle ya.\n\nSpeaker 3 (Yusuf): Siap, Pak."} />
              <p className="text-xs text-gray-400 mt-1">{transcript.length} karakter {transcript.length > 0 && transcript.length < 30 && <span className="text-red-500">(min. 30)</span>}</p>
            </div>
            <div className="flex justify-between pt-2">
              <button onClick={() => setStep("info")} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded-md">← Kembali</button>
              <button onClick={handleGenerate} disabled={isGenerating || transcript.length < 30} className="flex items-center gap-1.5 px-6 py-2.5 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90 disabled:opacity-50">
                {isGenerating ? <><span className="animate-spin">⏳</span> Generating...</> : <><Sparkles className="w-4 h-4" /> Generate Notulensi</>}
              </button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === "result" && generatedData && (
        <div className="space-y-4">
          <Card className="border-green-200 bg-green-50/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-green-700">
                <Sparkles className="w-5 h-5" />
                <span className="font-medium">Notulensi berhasil di-generate! Review lalu simpan.</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 space-y-6">
              <div>
                <h3 className="font-semibold text-primary text-sm mb-2">§1 Informasi Meeting</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div><span className="text-gray-500">Judul:</span> <span className="font-medium">{generatedData.title}</span></div>
                  <div><span className="text-gray-500">Tanggal:</span> {generatedData.tanggal}</div>
                  <div><span className="text-gray-500">Waktu:</span> {generatedData.waktu_mulai} - {generatedData.waktu_selesai}</div>
                  <div><span className="text-gray-500">Lokasi:</span> {generatedData.lokasi || "-"}</div>
                  <div><span className="text-gray-500">Tipe:</span> {generatedData.meeting_type}</div>
                  <div><span className="text-gray-500">Dept:</span> {generatedData.department}</div>
                  <div><span className="text-gray-500">Pimpinan:</span> {generatedData.leader || "-"}</div>
                  <div><span className="text-gray-500">Notulis:</span> {generatedData.notulis || "-"}</div>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-primary text-sm mb-2">§2 Peserta ({generatedData.participants.length} orang)</h3>
                <div className="flex flex-wrap gap-2">
                  {generatedData.participants.map((p: any, i: number) => (
                    <span key={i} className="px-3 py-1 bg-gray-100 rounded-full text-sm">{p.name} <span className="text-gray-400">· {p.position}</span></span>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-primary text-sm mb-2">§4-5 Agenda ({generatedData.agendas.length})</h3>
                <div className="space-y-2">
                  {generatedData.agendas.map((a: any, i: number) => (
                    <div key={i} className="border rounded-lg p-3 text-sm">
                      <div className="font-medium mb-1">{i + 1}. {a.title}</div>
                      <div className="text-gray-600 text-xs">{a.current_condition}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-primary text-sm mb-2">§7 Action Items ({generatedData.actionItems.length})</h3>
                <div className="space-y-2">
                  {generatedData.actionItems.map((ai: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg text-sm">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${ai.priority === "Tinggi" ? "bg-red-500" : "bg-yellow-500"}`} />
                      <div className="flex-1 truncate">{ai.description}</div>
                      <span className="text-xs text-gray-500">PIC: {ai.pic}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
          <div className="flex justify-between">
            <button onClick={() => setStep("transcript")} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded-md">← Edit Transkrip</button>
            <div className="flex gap-2">
              <button onClick={handleSave} className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-200">
                <FileText className="w-4 h-4" /> Simpan Draft
              </button>
              <button onClick={() => { generatedData.status = "final"; handleSave(); }} className="flex items-center gap-1.5 px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700">
                <Sparkles className="w-4 h-4" /> Simpan & Finalisasi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
