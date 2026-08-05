import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { meetingStore, actionItemStore, seedDemoData } from "@/store/useStore";
import { Meeting, ActionItem } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Search,
  FileText,
  Edit,
  Trash2,
  Eye,
  Paperclip,
  CheckSquare,
  FileDown,
  LayoutDashboard,
  ListChecks,
  Bot,
} from "lucide-react";

const DEPARTMENTS = ["DIR", "FIN", "HR", "MKT", "OPS", "IT", "TC", "WH", "BISDEV", "LEGAL", "QA"];
const MEETING_TYPES = ["Evaluasi", "Planning", "Rakor", "Emergency"];
const STATUSES = ["draft", "review", "final", "archived"] as const;

const statusColors: Record<string, "default" | "secondary" | "success" | "warning" | "danger"> = {
  draft: "warning",
  review: "secondary",
  final: "success",
  archived: "danger",
};

const statusLabels: Record<string, string> = {
  draft: "Draft",
  review: "Review",
  final: "Final",
  archived: "Archived",
};

const ITEMS_PER_PAGE = 10;

export default function Dashboard() {
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [allActionItems, setAllActionItems] = useState<ActionItem[]>([]);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    seedDemoData();
    setMeetings(meetingStore.getAll());
    setAllActionItems(actionItemStore.getAll());
  }, []);

  const stats = useMemo(() => {
    const total = meetings.length;
    const draft = meetings.filter((m) => m.status === "draft").length;
    const review = meetings.filter((m) => m.status === "review").length;
    const finalCount = meetings.filter((m) => m.status === "final").length;
    return { total, draft, review, final: finalCount };
  }, [meetings]);

  const filtered = useMemo(() => {
    return meetings.filter((m) => {
      if (search) {
        const q = search.toLowerCase();
        const match = m.title.toLowerCase().includes(q) || m.notulis.toLowerCase().includes(q) || m.leader.toLowerCase().includes(q) || m.department.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (filterDept && m.department !== filterDept) return false;
      if (filterType && m.meeting_type !== filterType) return false;
      if (filterStatus && m.status !== filterStatus) return false;
      return true;
    });
  }, [meetings, search, filterDept, filterType, filterStatus]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  function getMeetingStats(meetingId: string) {
    const items = allActionItems.filter((a) => a.meeting_id === meetingId);
    const total = items.length;
    const done = items.filter((a) => a.status === "Selesai").length;
    return { total, done };
  }

  function getAttachmentCount(_meetingId: string) {
    // Simple count from localStorage
    try {
      const raw = localStorage.getItem("notulensi_attachments");
      if (!raw) return 0;
      return JSON.parse(raw).filter((a: { meeting_id: string }) => a.meeting_id === _meetingId).length;
    } catch {
      return 0;
    }
  }

  function handleDelete(id: string) {
    if (!confirm("Hapus notulensi ini?")) return;
    meetingStore.delete(id);
    setMeetings(meetingStore.getAll());
    setAllActionItems(actionItemStore.getAll());
  }

  function formatDate(dateStr: string) {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="h-7 w-7 text-primary" />
            <h1 className="text-xl font-bold text-primary">Notulen Meeting — Doyan Group</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/action-items">
              <Button variant="outline" size="sm">
                <ListChecks className="h-4 w-4 mr-1" /> Action Items
              </Button>
            </Link>
            <Link to="/ai">
              <Button variant="outline" size="sm">
                <Bot className="h-4 w-4 mr-1" /> AI
              </Button>
            </Link>
            <Link to="/add">
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1" /> Baru
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total", value: stats.total, color: "bg-primary text-white" },
            { label: "Draft", value: stats.draft, color: "bg-yellow-500 text-white" },
            { label: "Review", value: stats.review, color: "bg-gray-500 text-white" },
            { label: "Final", value: stats.final, color: "bg-green-600 text-white" },
          ].map((s) => (
            <Card key={s.label} className={s.color}>
              <CardContent className="p-4 text-center">
                <div className="text-3xl font-bold">{s.value}</div>
                <div className="text-sm opacity-90">{s.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Cari judul, PIC, topik..."
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  className="pl-9"
                />
              </div>
              <Select value={filterDept} onChange={(e) => { setFilterDept(e.target.value); setPage(1); }}>
                <option value="">Semua Dept</option>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </Select>
              <Select value={filterType} onChange={(e) => { setFilterType(e.target.value); setPage(1); }}>
                <option value="">Semua Tipe</option>
                {MEETING_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </Select>
              <Select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}>
                <option value="">Semua Status</option>
                {STATUSES.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Meeting List */}
        <div className="space-y-3">
          {paginated.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-gray-400">
                <LayoutDashboard className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Belum ada notulensi ditemukan</p>
              </CardContent>
            </Card>
          ) : (
            paginated.map((m) => {
              const aiStats = getMeetingStats(m.id);
              const attachCount = getAttachmentCount(m.id);
              return (
                <Card key={m.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate(`/meeting/${m.id}`)}>
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <FileText className="h-4 w-4 text-primary flex-shrink-0" />
                          <h3 className="font-semibold text-gray-900 truncate">{m.title}</h3>
                          <Badge variant={statusColors[m.status]}>{statusLabels[m.status]}</Badge>
                        </div>
                        <p className="text-sm text-gray-500">
                          {formatDate(m.tanggal)} · {m.department || "-"} · {m.notulis || "-"}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Paperclip className="h-3.5 w-3.5" /> {attachCount} lampiran
                        </span>
                        <span className="flex items-center gap-1">
                          <CheckSquare className="h-3.5 w-3.5" /> {aiStats.done}/{aiStats.total} action items
                        </span>
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <Link to={`/edit/${m.id}`}>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDelete(m.id)}>
                            <Trash2 className="h-4 w-4 text-danger" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              &laquo;
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Button
                key={p}
                variant={p === page ? "default" : "outline"}
                size="sm"
                onClick={() => setPage(p)}
              >
                {p}
              </Button>
            ))}
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              &raquo;
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
