import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useStore } from "@/lib/store";
import { PRIORITY_COLORS, ACTION_STATUS_COLORS } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, AlertTriangle, Clock, CheckCircle, ExternalLink } from "lucide-react";

export default function ActionItemsDashboard() {
  const { getAllActionItems, updateActionItem } = useStore();
  const allItems = getAllActionItems();

  const [filterPIC, setFilterPIC] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [search, setSearch] = useState("");

  const picList = useMemo(() => [...new Set(allItems.map((i) => i.pic))].sort(), [allItems]);

  const filtered = useMemo(() => {
    return allItems
      .filter((item) => {
        if (filterPIC !== "all" && item.pic !== filterPIC) return false;
        if (filterStatus !== "all" && item.status !== filterStatus) return false;
        if (filterPriority !== "all" && item.priority !== filterPriority) return false;
        if (search) {
          const q = search.toLowerCase();
          if (
            !item.description.toLowerCase().includes(q) &&
            !item.pic.toLowerCase().includes(q) &&
            !item.meeting_title.toLowerCase().includes(q)
          ) return false;
        }
        return true;
      })
      .sort((a, b) => {
        // Overdue first, then by deadline
        const now = new Date();
        const aDate = a.target_date ? new Date(a.target_date) : new Date("9999-12-31");
        const bDate = b.target_date ? new Date(b.target_date) : new Date("9999-12-31");
        if (a.status === "Selesai" && b.status !== "Selesai") return 1;
        if (a.status !== "Selesai" && b.status === "Selesai") return -1;
        return aDate.getTime() - bDate.getTime();
      });
  }, [allItems, filterPIC, filterStatus, filterPriority, search]);

  const stats = useMemo(() => ({
    total: allItems.length,
    belum: allItems.filter((i) => i.status === "Belum Mulai").length,
    onProgress: allItems.filter((i) => i.status === "On Progress").length,
    selesai: allItems.filter((i) => i.status === "Selesai").length,
    overdue: allItems.filter((i) => {
      if (i.status === "Selesai" || !i.target_date) return false;
      return new Date(i.target_date) < new Date();
    }).length,
    dueSoon: allItems.filter((i) => {
      if (i.status === "Selesai" || !i.target_date) return false;
      const diff = new Date(i.target_date).getTime() - Date.now();
      return diff > 0 && diff <= 3 * 86400000;
    }).length,
  }), [allItems]);

  function getDaysInfo(dateStr: string) {
    if (!dateStr) return null;
    const diff = Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);
    if (diff < 0) return { label: `${Math.abs(diff)} hari lewat`, color: "text-red-600 font-semibold" };
    if (diff === 0) return { label: "Hari ini", color: "text-orange-600 font-semibold" };
    if (diff <= 3) return { label: `H-${diff}`, color: "text-yellow-600 font-semibold" };
    return { label: `${diff} hari lagi`, color: "text-gray-500" };
  }

  function formatDate(dateStr: string) {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  }

  function isOverdue(item: any) {
    if (item.status === "Selesai" || !item.target_date) return false;
    return new Date(item.target_date) < new Date();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
        📋 Action Items Dashboard
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card className="border-l-4 border-l-primary">
          <CardContent className="p-3">
            <p className="text-xs text-gray-500">Total</p>
            <p className="text-2xl font-bold text-primary">{stats.total}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-gray-400">
          <CardContent className="p-3">
            <p className="text-xs text-gray-500">Belum Mulai</p>
            <p className="text-2xl font-bold text-gray-600">{stats.belum}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-400">
          <CardContent className="p-3">
            <p className="text-xs text-gray-500">On Progress</p>
            <p className="text-2xl font-bold text-blue-600">{stats.onProgress}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-3">
            <p className="text-xs text-gray-500">Selesai</p>
            <p className="text-2xl font-bold text-green-600">{stats.selesai}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-3">
            <p className="text-xs text-gray-500">Overdue / Due Soon</p>
            <p className="text-2xl font-bold text-red-600">{stats.overdue}<span className="text-sm font-normal text-yellow-600"> / {stats.dueSoon}</span></p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Cari task, PIC, meeting..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border rounded-md text-sm"
              />
            </div>
            <select value={filterPIC} onChange={(e) => setFilterPIC(e.target.value)} className="px-3 py-2 border rounded-md text-sm bg-white">
              <option value="all">Semua PIC</option>
              {picList.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 border rounded-md text-sm bg-white">
              <option value="all">Semua Status</option>
              {["Belum Mulai", "On Progress", "Waiting", "Selesai", "Ditunda"].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="px-3 py-2 border rounded-md text-sm bg-white">
              <option value="all">Semua Prioritas</option>
              {["Tinggi", "Sedang", "Rendah"].map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Items */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center text-gray-500">Tidak ada action item ditemukan.</CardContent>
          </Card>
        )}
        {filtered.map((item) => {
          const daysInfo = getDaysInfo(item.target_date);
          const overdue = isOverdue(item);
          return (
            <Card key={item.id} className={`hover:shadow-md transition-shadow ${overdue ? "border-red-300 bg-red-50/30" : ""}`}>
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  {/* Priority indicator */}
                  <div className={`w-3 h-3 rounded-full shrink-0 ${
                    item.priority === "Tinggi" ? "bg-red-500" : item.priority === "Sedang" ? "bg-yellow-500" : "bg-green-500"
                  }`} />

                  {/* Main info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {overdue && <AlertTriangle className="w-4 h-4 text-red-500" />}
                      <span className="font-medium text-gray-900">{item.description}</span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-gray-500">
                      <span>👤 {item.pic}</span>
                      <span>📅 {formatDate(item.target_date)}</span>
                      {daysInfo && <span className={daysInfo.color}>({daysInfo.label})</span>}
                      <span>📋 {item.meeting_title}</span>
                      <span className="text-gray-400">{formatDate(item.meeting_date)}</span>
                    </div>
                  </div>

                  {/* Status + Progress */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="w-24">
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                        <span>{item.progress}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            item.progress === 100 ? "bg-green-500" : item.progress > 50 ? "bg-blue-500" : "bg-primary"
                          }`}
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    </div>
                    <Badge className={ACTION_STATUS_COLORS[item.status]}>{item.status}</Badge>
                    <Link to={`/meeting/${item.meeting_id}`} className="text-gray-400 hover:text-primary" title="Lihat Notulensi">
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
