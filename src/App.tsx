import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "@/pages/Index";
import AddMeeting from "@/pages/AddMeeting";
import ViewMeeting from "@/pages/ViewMeeting";
import EditMeeting from "@/pages/EditMeeting";
import AIGenerator from "@/pages/AIGenerator";
import ActionItems from "@/pages/ActionItems";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/add" element={<AddMeeting />} />
        <Route path="/meeting/:id" element={<ViewMeeting />} />
        <Route path="/edit/:id" element={<EditMeeting />} />
        <Route path="/ai" element={<AIGenerator />} />
        <Route path="/action-items" element={<ActionItems />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
