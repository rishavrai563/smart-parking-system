import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ParkingSlot } from "@/components/ParkingSlot";
import { StatCard } from "@/components/StatCard";
import { QueueDisplay } from "@/components/QueueDisplay";
import { ReservationDialog } from "@/components/ReservationDialog";
import { UserDetailsDialog } from "@/components/UserDetailsDialog";
import { useParkingData } from "@/hooks/useParkingData";
import { useAuth } from "@/hooks/useAuth";
import { Car, CheckCircle, XCircle, Clock, Info, LogOut } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ParkingSlotData } from "@/types/parking";

const Index = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, signOut } = useAuth();
  const { slots, stats, queue, reserveSlot, cancelReservation } = useParkingData(user);
  const [reservationDialog, setReservationDialog] = useState<{ open: boolean; slot: ParkingSlotData | null }>({
    open: false,
    slot: null,
  });
  const [detailsDialog, setDetailsDialog] = useState<{ open: boolean; slot: ParkingSlotData | null }>({
    open: false,
    slot: null,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const handleSlotClick = (slot: ParkingSlotData) => {
    if (!user) {
      navigate("/auth");
      return;
    }

    if (slot.status === "available") {
      setReservationDialog({ open: true, slot });
    } else if (slot.status === "occupied" || slot.status === "reserved") {
      setDetailsDialog({ open: true, slot });
    }
  };

  const handleCancelReservation = async (slotId: string) => {
    await cancelReservation(slotId);
    setDetailsDialog({ open: false, slot: null });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 flex items-center justify-center">
        <div className="text-center">
          <Car className="w-12 h-12 animate-pulse text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
                <Car className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Smart Parking System</h1>
                <p className="text-sm text-muted-foreground">Real-time IoT Parking Management</p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => signOut()}
              className="gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Demo Notice */}
        <Alert className="mb-6 border-primary/50 bg-primary/5">
          <Info className="h-4 w-4 text-primary" />
          <AlertDescription className="text-sm">
            🎯 <strong>Live Demo Mode:</strong> This dashboard simulates real-time updates from ESP32 + IR sensors.
            Watch as vehicles are detected, queue updates, and slots get booked!
          </AlertDescription>
        </Alert>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <StatCard title="Total Slots" value={stats.total} icon={Car} variant="default" />
          <StatCard title="Available" value={stats.available} icon={CheckCircle} variant="success" />
          <StatCard title="Occupied" value={stats.occupied} icon={XCircle} variant="danger" />
          <StatCard title="Reserved" value={stats.reserved} icon={Clock} variant="warning" />
          <QueueDisplay count={queue} className="md:col-span-2 lg:col-span-1" />
        </div>

        {/* Parking Slots Grid */}
        <div>
          <h2 className="text-xl font-semibold mb-4 text-foreground">Parking Slots</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {slots.map((slot) => (
              <ParkingSlot
                key={slot.id}
                slotNumber={slot.slotNumber}
                status={slot.status}
                qrCode={slot.qrCode}
                onClick={() => handleSlotClick(slot)}
              />
            ))}
          </div>
        </div>

        <ReservationDialog
          open={reservationDialog.open}
          onOpenChange={(open) => setReservationDialog({ open, slot: null })}
          slotNumber={reservationDialog.slot?.slotNumber || ""}
          onReserve={(userDetails) => {
            if (reservationDialog.slot) {
              reserveSlot(reservationDialog.slot.id, userDetails);
            }
          }}
        />

      <UserDetailsDialog
        open={detailsDialog.open}
        onOpenChange={(open) => setDetailsDialog({ open, slot: null })}
        slotNumber={detailsDialog.slot?.slotNumber || ""}
        userDetails={detailsDialog.slot?.userDetails}
        onCancel={
          detailsDialog.slot?.userDetails?.userId === user?.id
            ? () => handleCancelReservation(detailsDialog.slot!.id)
            : undefined
        }
      />

        {/* Integration Info */}
        <div className="mt-12 p-6 bg-card border-2 rounded-lg">
          <h3 className="text-lg font-semibold mb-4 text-foreground">🔌 ESP32 Integration</h3>
          <div className="space-y-3 text-sm text-muted-foreground">
            <div className="flex gap-2">
              <span className="font-semibold text-foreground min-w-[120px]">IR Sensor:</span>
              <span>Detects vehicles and increments queue counter via HTTP POST</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold text-foreground min-w-[120px]">QR Scanner:</span>
              <span>Books slot when scanned, decrements queue, sends data via HTTP POST</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold text-foreground min-w-[120px]">Backend:</span>
              <span>Node.js + Express.js receives POST requests from ESP32</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold text-foreground min-w-[120px]">Real-time:</span>
              <span>Socket.io broadcasts updates to all connected clients instantly</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
