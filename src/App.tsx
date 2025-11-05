import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import ScanSlot from "./pages/ScanSlot";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <Routes>
        <Route path="/" element={<ProtectedRoute element={<Index />} />} />
        <Route path="/auth" element={<Auth />} />
        {/* Explicit QR-accessible slot routes */}
        <Route path="/scan/slot-1" element={<ScanSlot forcedSlotId="slot-1" />} />
        <Route path="/scan/slot-2" element={<ScanSlot forcedSlotId="slot-2" />} />
        <Route path="/scan/slot-3" element={<ScanSlot forcedSlotId="slot-3" />} />
        <Route path="/scan/slot-4" element={<ScanSlot forcedSlotId="slot-4" />} />
        <Route path="/scan/slot-5" element={<ScanSlot forcedSlotId="slot-5" />} />
        <Route path="/scan/slot-6" element={<ScanSlot forcedSlotId="slot-6" />} />
        <Route path="/scan/slot-7" element={<ScanSlot forcedSlotId="slot-7" />} />
        <Route path="/scan/slot-8" element={<ScanSlot forcedSlotId="slot-8" />} />
        <Route path="/scan/slot-9" element={<ScanSlot forcedSlotId="slot-9" />} />
        <Route path="/scan/slot-10" element={<ScanSlot forcedSlotId="slot-10" />} />
        <Route path="/scan/slot-11" element={<ScanSlot forcedSlotId="slot-11" />} />
        <Route path="/scan/slot-12" element={<ScanSlot forcedSlotId="slot-12" />} />
        {/* Dynamic fallback */}
        <Route path="/scan/slot-:slotId" element={<ScanSlot />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
