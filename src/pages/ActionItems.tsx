import { Link } from "react-router-dom";
import { ArrowLeft, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ActionItems() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-[#1a5276] text-white px-4 py-3 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <Link to="/">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <ListChecks className="h-5 w-5" />
          <h1 className="text-lg font-bold">Action Items Dashboard</h1>
        </div>
      </header>
      <main className="max-w-4xl mx-auto p-4">
        <div className="bg-white rounded-lg shadow-sm p-6 text-center text-gray-500">
          Action Items Dashboard akan dibangun di phase berikutnya.
        </div>
      </main>
    </div>
  );
}
