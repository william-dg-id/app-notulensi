import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  FileText,
  Eye,
  Edit,
  Trash2,
  Bot,
  Filter,
  ChevronLeft,
  ChevronRight,
  Paperclip,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  ListChecks,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Meeting = {
  id: string;
  title: string;
  tanggal: string;
  department: string;
  meeting_type: string;
  status: string;
  participant_count: number;
  attachment_count: number;
  action_items_done: number;
  action_items_total: number;
};

const mockMeetings: Meeting[] = [
  {
    id: "1",
    title: "Evaluasi Bulanan Marketing",
    tanggal: "2026-08-01",
    department: "MKT",
    meeting_type: "Evaluasi",
    status: "final",
    participant_count: 8,
    attachment_count: 3,
    action_items_done: 4,
    action_items_total: 5,
  },
  {
    id: "2",
    title: "Rakor Operasional",
    tanggal: "2026-08-03",
    department: "OPS",
    meeting_type: "Rakor",
    status: "draft",
    participant_count: 12,
    attachment_count: 1,
    action_items_done: 2,
    action_items_total: 6,
  },
  {
    id: "3",
    title: "Planning Q3",
    tanggal: "2026-08-05",
    department: "DIR",
    meeting_type: "Planning",
    status: "review",
    participant_count: 25,
    attachment_count: 5,
    action_items_done: 0,
    action_items_total: 8,
  },
  {
    id: "4",
    title: "Rapat Divisi HR",
    tanggal: "2026-08-04",
    department: "HR",
    meeting_type: "Rakor",
    status: "final",
    participant_count: 6,
    attachment_count: 2,
    action_items_done: 3,
    action_items_total: 3,
  },
  {
    id: "5",
    title: "Review SOP Warehouse",
    tanggal: "2026-07-30",
    department: "WH",
    meeting_type: "Evaluasi",
    status: "archived",
    participant_count: 5,
    attachment_count: 4,
    action_items_done: 5,
    action_items_total: 5,
  },
];

const statusColors: Record<string, string> = {
  draft: "bg-yellow-100 text-yellow-800",
  review: "bg-blue-100 text-blue-800",
  final: "bg-green-100 text-green-800",
  archived: "bg-gray-100 text-gray-800",
};

export default function Index() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deptFilter, setDeptFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const filtered = mockMeetings.filter((m) => {
    const matchSearch =
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.department.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === "all" || m.status === statusFilter;
    const matchDept = deptFilter === "all" || m.department === deptFilter;
    const matchType = typeFilter === "all" || m.meeting_type === typeFilter;
    return matchSearch && matchStatus && matchDept && matchType;
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginated = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const stats = {
    total: mockMeetings.length,
    draft: mockMeetings.filter((m) => m.status === "draft").length,
    review: mockMeetings.filter((m) => m.status === "review").length,
    final: mockMeetings.filter((m) => m.status === "final").length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-[#1a5276] text-white px-4 py-3 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="h-6 w-6" />
            <h1 className="text-lg font-bold">Notulen Meeting</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/action-items">
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                <ListChecks className="h-4 w-4 mr-1" />
                Action Items
              </Button>
            </Link>
            <Link to="/ai">
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                <Bot className="h-4 w-4 mr-1" />
                AI
              </Button>
            </Link>
            <Link to="/add">
              <Button size="sm" className="bg-white text-[#1a5276] hover:bg-gray-100">
                <Plus className="h-4 w-4 mr-1" />
                Baru
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Total", value: stats.total, color: "text-[#1a5276]" },
            { label: "Draft", value: stats.draft, color: "text-yellow-600" },
            { label: "Review", value: stats.review, color: "text-blue-600" },
            { label: "Final", value: stats.final, color: "text-green-600" },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-3 text-center">
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-3">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Cari judul, PIC, topik..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[130px]">
                    <Filter className="h-3 w-3 mr-1" />
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Status</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="review">Review</SelectItem>
                    <SelectItem value="final">Final</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={deptFilter} onValueChange={setDeptFilter}>
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="Departemen" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Dept</SelectItem>
                    <SelectItem value="DIR">Direksi</SelectItem>
                    <SelectItem value="FIN">Finance</SelectItem>
                    <SelectItem value="HR">HR</SelectItem>
                    <SelectItem value="MKT">Marketing</SelectItem>
                    <SelectItem value="OPS">Operasional</SelectItem>
                    <SelectItem value="IT">IT</SelectItem>
                    <SelectItem value="WH">Warehouse</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="Tipe" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Tipe</SelectItem>
                    <SelectItem value="Evaluasi">Evaluasi</SelectItem>
                    <SelectItem value="Rakor">Rakor</SelectItem>
                    <SelectItem value="Planning">Planning</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Meeting List */}
        <div className="space-y-3">
          {paginated.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-gray-500">
                <LayoutDashboard className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>Tidak ada notulen ditemukan</p>
              </CardContent>
            </Card>
          ) : (
            paginated.map((meeting) => (
              <Card key={meeting.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <FileText className="h-4 w-4 text-[#1a5276] shrink-0" />
                        <h3 className="font-semibold truncate">{meeting.title}</h3>
                        <Badge
                          className={`text-xs ${statusColors[meeting.status] || ""}`}
                          variant="outline"
                        >
                          {meeting.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-500">
                        {new Date(meeting.tanggal).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}{" "}
                        · {meeting.department} · {meeting.participant_count} peserta
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Paperclip className="h-3 w-3" />
                          {meeting.attachment_count} lampiran
                        </span>
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          {meeting.action_items_done}/{meeting.action_items_total} action items
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Link to={`/meeting/${meeting.id}`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link to={`/edit/${meeting.id}`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-700">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                variant={page === currentPage ? "default" : "outline"}
                size="sm"
                className={page === currentPage ? "bg-[#1a5276]" : ""}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
