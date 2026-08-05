import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useStore } from "@/lib/store";
import { DEPT_LABELS, STATUS_COLORS } from "@/lib/types";
import type { Department } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, FileText, Clock, CheckCircle, Eye, Edit, Trash2, ChevronLeft, ChevronRight } from "lucide-react";

const ITEMS_PER_PAGE = 5;

export default function Dashboard() {
  const { state, deleteMeeting } = useStore();
  const { meetings, participants, actionItems, attachments } = state;
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterDept, setFilterDept] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [page, setPage] = useState(1);

  const stats = useMemo(() => ({
    total: meetings.length,
    draft: meetings.filter((m) => m.status === "draft").length,
    review: meetings.filter((m) => m.status === "review").length,
    final: meetings.filter((m) => m.status === "final").length,
  }), [meetings]);

  const filtered = useMemo(() => {
    return meetings.filter((m) => {
      if (filterStatus !== "all" && m.status !== filterStatus) return false;
      if (filterDept !== "all" && m.department !== filterDept) return false;
      if (filterType !== "all" && m.meeting_type !== filterType) return false;
      if (search) {
        const q = search.toLowerCase();
        const participantNames = participants.filter(p => p.meeting_id === m.id).map(p => p.name.toLowerCase());
        if (
          !m.title.toLowerCase().includes(q) &&
          !m.department.toLowerCase().includes(q) &&
          !m.leader.toLowerCase().includes(q) &&
          !participantNames.some(n => n.includes(q))
        ) return false;
      }
      return true;
    }).sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime());
  }, [meetings, filterStatus, filterDept, filterType, search, participants]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  function formatDate(dateStr: string) {
    const d = new Date(dateStr);
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  }

  function getDeptCode(dept: string): Department {
    return (Object.keys(DEPT_LABELS).find(k => k === dept) || "DIR") as Department;
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-primary">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total</p>
                <p className="text-3xl font-bold text-primary">{stats.total}</p>
              </div>
              <FileText className="w-8 h-8 text-gray-300" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-yellow-400">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Draft</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.draft}</p>
              </div>
              <Edit className="w-8 h-8 text-gray-300" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-400">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Review</p>
                <p className="text-3xl font-bold text-blue-600">{stats.review}</p>
              </div>
              <Clock className="w-8 h-8 text-gray-300" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Final</p>
                <p className="text-3xl font-bold text-green-600">{stats.final}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-gray-300" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Cari judul, PIC, topik..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-9"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
              className="px-3 py-2 border rounded-md text-sm bg-white"
            >
              <option value="all">Semua Status</option>
              <option value="draft">Draft</option>
              <option value="review">Review</option>
              <option value="final">Final</option>
            </select>
            <select
              value={filterDept}
              onChange={(e) => { setFilterDept(e.target.value); setPage(1); }}
              className="px-3 py-2 border rounded-md text-sm bg-white"
            >
              <option value="all">Semua Dept</option>
              {Object.entries(DEPT_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{k} — {v}</option>
              ))}
            </select>
            <select
              value={filterType}
              onChange={(e) => { setFilterType(e.target.value); setPage(1); }}
              className="px-3 py-2 border rounded-md text-sm bg-white"
            >
              <option value="all">Semua Tipe</option>
              <option value="Evaluasi">Evaluasi</option>
              <option value="Planning">Planning</option>
              <option value="Rakor">Rakor</option>
              <option value="Emergency">Emergency</option>
            </select>
            <Link
              to="/add"
              className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Baru
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Meeting List */}
      <div className="space-y-3">
        {paginated.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center text-gray-500">
              Tidak ada notulensi ditemukan.
            </CardContent>
          </Card>
        )}
        {paginated.map((m) => {
          const pCount = participants.filter((p) => p.meeting_id === m.id).length;
          const aItems = actionItems.filter((a) => a.meeting_id === m.id);
          const doneCount = aItems.filter((a) => a.status === "Selesai").length;
          const attCount = attachments.filter((a) => a.meeting_id === m.id).length;
          return (
            <Card key={m.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-lg font-semibold text-gray-900 truncate">{m.title}</span>
                      <Badge className={STATUS_COLORS[m.status]}>{m.status.toUpperCase()}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-gray-500">
                      <span>{formatDate(m.tanggal)} · {m.waktu_mulai} - {m.waktu_selesai}</span>
                      <span>{m.department} · {m.meeting_type}</span>
                      <span>{m.lokasi}</span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-gray-500">
                      <span>👤 {pCount} peserta</span>
                      <span>📎 {attCount} lampiran</span>
                      <span>✅ {doneCount}/{aItems.length} action items</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to={`/meeting/${m.id}`}
                      className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-md text-sm transition-colors"
                    >
                      <Eye className="w-4 h-4" /> Lihat
                    </Link>
                    <Link
                      to={`/edit/${m.id}`}
                      className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-md text-sm transition-colors"
                    >
                      <Edit className="w-4 h-4" /> Edit
                    </Link>
                    <button
                      onClick={() => {
                        if (confirm(`Hapus "${m.title}"?`)) deleteMeeting(m.id);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-md text-sm transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-md hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-md text-sm font-medium ${
                p === page ? "bg-primary text-white" : "hover:bg-gray-200 text-gray-700"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-md hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
