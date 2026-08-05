import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Edit, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ViewMeeting() {
  const { id } = useParams();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-[#1a5276] text-white px-4 py-3 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-lg font-bold">Detail Notulensi</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link to={`/edit/${id}`}>
              <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>
            </Link>
            <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
              <FileDown className="h-4 w-4 mr-1" />
              PDF
            </Button>
          </div>
        </div>
      </header>
      <main className="max-w-4xl mx-auto p-4">
        <div className="bg-white rounded-lg shadow-sm p-6 text-center text-gray-500">
          Detail view akan dibangun di phase berikutnya.
        </div>
      </main>
    </div>
  );
}
