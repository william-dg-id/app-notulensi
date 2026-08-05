import { BrowserRouter, Routes, Route } from "react-router-dom";
import { StoreProvider } from "@/lib/store";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Index";
import MeetingDetail from "@/pages/MeetingDetail";
import MeetingForm from "@/pages/MeetingForm";
import AIGenerator from "@/pages/AIGenerator";
import ActionItemsDashboard from "@/pages/ActionItems";

function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/add" element={<MeetingForm />} />
            <Route path="/edit/:id" element={<MeetingForm />} />
            <Route path="/meeting/:id" element={<MeetingDetail />} />
            <Route path="/ai" element={<AIGenerator />} />
            <Route path="/action-items" element={<ActionItemsDashboard />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </StoreProvider>
  );
}

export default App;
