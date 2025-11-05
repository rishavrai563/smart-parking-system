import { useState, useEffect, useCallback } from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { ParkingSlotData, ParkingStats, UserDetails } from "@/types/parking";
import { toast } from "sonner";

// Mock initial parking slots
const initialSlots: ParkingSlotData[] = Array.from({ length: 12 }, (_, i) => ({
  id: `slot-${i + 1}`,
  slotNumber: `${String.fromCharCode(65 + Math.floor(i / 4))}${(i % 4) + 1}`,
  status: "available" as const,
  qrCode: `QR-${String.fromCharCode(65 + Math.floor(i / 4))}${(i % 4) + 1}`,
}));

export const useParkingData = (user: User | null) => {
  const [slots, setSlots] = useState<ParkingSlotData[]>(initialSlots);
  const [queue, setQueue] = useState(0);
  const [loading, setLoading] = useState(true);

  // Load reservations from database (now works for both authenticated and non-authenticated users)
  const loadReservations = useCallback(async () => {
    try {
      const { data: reservations, error } = await supabase
        .from("reservations")
        .select("*");

      if (error) throw error;

      // Update slots with reservation data
      const updatedSlots = initialSlots.map((slot) => {
        const reservation = reservations?.find((r) => r.slot_id === slot.id);
        if (reservation) {
          // If user_id is null, it's a walk-in (occupied via QR scan)
          // If user_id exists, it's an online reservation
          const isWalkIn = !reservation.user_id;
          return {
            ...slot,
            status: isWalkIn ? ("occupied" as const) : ("reserved" as const),
            userDetails: {
              userId: reservation.user_id || "walk-in",
              name: reservation.name,
              vehicleNumber: reservation.vehicle_number,
              phoneNumber: reservation.phone_number,
              reservedAt: new Date(reservation.reserved_at),
            },
          };
        }
        return slot;
      });

      setSlots(updatedSlots);
      // Queue is managed separately, not based on reservations count
    } catch (error: any) {
      console.error("Error loading reservations:", error);
      toast.error("Failed to load reservations");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReservations();
  }, [loadReservations]);

  // Calculate statistics
  const stats: ParkingStats = {
    total: slots.length,
    available: slots.filter((s) => s.status === "available").length,
    occupied: slots.filter((s) => s.status === "occupied").length,
    reserved: slots.filter((s) => s.status === "reserved").length,
    queue,
  };

  // Simulate ESP32 IR sensor detecting a vehicle (adds to queue)
  const detectVehicle = useCallback(() => {
    const availableCount = slots.filter((s) => s.status === "available").length;
    if (availableCount > 0) {
      setQueue((prev) => prev + 1);
      console.log("🚗 Vehicle detected by IR sensor - added to queue");
    } else {
      console.log("⚠️ No available slots - vehicle not added to queue");
    }
  }, [slots]);

  // Reserve slot online with user details
  const reserveSlot = useCallback(
    async (slotId: string, userDetails: Omit<UserDetails, "userId" | "reservedAt">) => {
      if (!user) {
        toast.error("You must be logged in to reserve a slot");
        return;
      }

      const slot = slots.find((s) => s.id === slotId);
      if (!slot || slot.status !== "available") {
        toast.error("Slot is not available");
        return;
      }

      try {
        const { error } = await supabase.from("reservations").insert({
          user_id: user.id,
          slot_id: slotId,
          slot_number: slot.slotNumber,
          name: userDetails.name,
          vehicle_number: userDetails.vehicleNumber,
          phone_number: userDetails.phoneNumber,
        });

        if (error) throw error;

        toast.success(`Slot ${slot.slotNumber} reserved successfully!`);
        await loadReservations();
      } catch (error: any) {
        console.error("Error reserving slot:", error);
        toast.error("Failed to reserve slot");
      }
    },
    [user, slots, loadReservations]
  );

  // Cancel reservation (works for both authenticated users and walk-ins)
  const cancelReservation = useCallback(
    async (slotId: string) => {
      try {
        const slot = slots.find((s) => s.id === slotId);
        
        // Check if user owns this reservation
        if (user && slot?.userDetails?.userId === user.id) {
          // User's own reservation
          const { error } = await supabase
            .from("reservations")
            .delete()
            .eq("slot_id", slotId)
            .eq("user_id", user.id);

          if (error) throw error;
        } else if (slot?.userDetails?.userId === "walk-in") {
          // Walk-in reservation (no user_id)
          const { error } = await supabase
            .from("reservations")
            .delete()
            .eq("slot_id", slotId)
            .is("user_id", null);

          if (error) throw error;
        } else {
          toast.error("You can only cancel your own reservations");
          return;
        }

        toast.success("Reservation cancelled successfully!");
        await loadReservations();
      } catch (error: any) {
        console.error("Error cancelling reservation:", error);
        toast.error("Failed to cancel reservation");
      }
    },
    [user, slots, loadReservations]
  );

  // Simulate QR code scan (books a slot and decreases queue)
  const scanQRCode = useCallback(
    (slotId: string) => {
      setSlots((prevSlots) =>
        prevSlots.map((slot) =>
          slot.id === slotId && slot.status === "available"
            ? { ...slot, status: "reserved" as const }
            : slot
        )
      );
      setQueue((prev) => Math.max(0, prev - 1));
      console.log(`📱 QR Code scanned for slot ${slotId} - slot reserved, queue decreased`);
    },
    []
  );

  // Simulate vehicle leaving (frees up slot)
  const freeSlot = useCallback((slotId: string) => {
    setSlots((prevSlots) =>
      prevSlots.map((slot) =>
        slot.id === slotId ? { ...slot, status: "available" as const } : slot
      )
    );
    console.log(`🚗 Vehicle left slot ${slotId} - slot now available`);
  }, []);

  // Functions are ready for ESP32 integration - no auto demo

  return {
    slots,
    stats,
    queue,
    detectVehicle,
    scanQRCode,
    freeSlot,
    reserveSlot,
    cancelReservation,
    loading,
  };
};
