import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import NotFound from "./NotFound";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Car, QrCode, CheckCircle, LogOut } from "lucide-react";
import { z } from "zod";
import bcrypt from "bcryptjs";

const userDetailsSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  vehicleNumber: z.string().trim().min(1, "Vehicle number is required").max(50, "Vehicle number must be less than 50 characters"),
  phoneNumber: z.string().trim().min(10, "Phone number must be at least 10 digits").max(15, "Phone number must be less than 15 characters"),
  password: z.string().trim().min(4, "Password must be at least 4 characters").max(50, "Password must be less than 50 characters"),
});

export default function ScanSlot({ forcedSlotId }: { forcedSlotId?: string } = {}) {
  const params = useParams();
  const navigate = useNavigate();
  const slotId = (params.slotId ?? forcedSlotId ?? null) as string | null;
  
  console.log("ScanSlot component mounted");
  console.log("Full params:", params);
  console.log("URL slotId parameter:", slotId);
  
  if (!slotId) {
    console.error("No slot ID provided in URL or props");
    return <NotFound />;
  }
  const [loading, setLoading] = useState(false);
  const [slotInfo, setSlotInfo] = useState<{ slotNumber: string; isAvailable: boolean; isReserved: boolean; reservationId?: string; passwordHash?: string } | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    vehicleNumber: "",
    phoneNumber: "",
    password: "",
  });
  const [leavePassword, setLeavePassword] = useState("");

  useEffect(() => {
    checkSlotAvailability();
  }, [slotId]);

  const checkSlotAvailability = async () => {
    if (!slotId) {
      console.log("No slotId provided");
      return;
    }

    console.log("Received slotId:", slotId);

    // Extract the number from the slot ID
    const slotNum = parseInt(slotId.replace(/[^\d]/g, ''));
    if (isNaN(slotNum)) {
      console.log("Invalid slot number");
      return;
    }

    const slotIndex = slotNum - 1;
    const slotNumber = `${String.fromCharCode(65 + Math.floor(slotIndex / 4))}${(slotIndex % 4) + 1}`;
    const normalizedSlotId = `slot-${slotNum}`;

    try {
      const { data, error } = await supabase
        .from("reservations")
        .select("*")
        .eq("slot_id", normalizedSlotId)
        .maybeSingle();

      if (error) throw error;

      setSlotInfo({
        slotNumber,
        isAvailable: !data,
        isReserved: data ? !!data.user_id : false, // Reserved if user_id exists
        reservationId: data?.id,
        passwordHash: data?.password_hash,
      });
    } catch (error: any) {
      console.error("Error checking slot:", error);
      toast.error("Failed to check slot availability");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!slotId || !slotInfo) return;

    // Validate form data
    try {
      userDetailsSchema.parse(formData);
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
        return;
      }
    }

    if (!slotInfo.isAvailable) {
      toast.error("This slot is already occupied");
      return;
    }

    setLoading(true);

    try {
      // Normalize slot id (ensure format: slot-<number>)
      const slotNum = parseInt(String(slotId).replace(/[^\d]/g, ''));
      const normalizedSlotId = `slot-${slotNum}`;

      // Hash the password before storing
      const passwordHash = await bcrypt.hash(formData.password.trim(), 10);

      const { error } = await supabase.from("reservations").insert({
        slot_id: normalizedSlotId,
        slot_number: slotInfo.slotNumber,
        name: formData.name.trim(),
        vehicle_number: formData.vehicleNumber.trim(),
        phone_number: formData.phoneNumber.trim(),
        password_hash: passwordHash,
        user_id: null, // Walk-in reservation (occupied via QR)
      });

      if (error) throw error;

      toast.success(`Slot ${slotInfo.slotNumber} occupied successfully!`);
      
      // Show success state briefly then navigate
      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (error: any) {
      console.error("Error occupying slot:", error);
      toast.error("Failed to occupy slot");
    } finally {
      setLoading(false);
    }
  };

  const handleLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!slotId || !slotInfo || !slotInfo.passwordHash) return;

    if (!leavePassword.trim()) {
      toast.error("Please enter your password");
      return;
    }

    setLoading(true);

    try {
      // Verify password
      const isValid = await bcrypt.compare(leavePassword.trim(), slotInfo.passwordHash);

      if (!isValid) {
        toast.error("Incorrect password");
        setLoading(false);
        return;
      }

      // Delete reservation
      const { error } = await supabase
        .from("reservations")
        .delete()
        .eq("id", slotInfo.reservationId);

      if (error) throw error;

      toast.success(`Slot ${slotInfo.slotNumber} is now available!`);
      
      // Navigate back after brief delay
      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (error: any) {
      console.error("Error freeing slot:", error);
      toast.error("Failed to free slot");
    } finally {
      setLoading(false);
    }
  };

  if (!slotInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
        <Card className="p-8 max-w-md w-full">
          <div className="text-center">Loading...</div>
        </Card>
      </div>
    );
  }

  // If slot is reserved (online booking), show reserved message
  if (!slotInfo.isAvailable && slotInfo.isReserved) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
        <Card className="p-8 max-w-md w-full space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <div className="bg-yellow-500/10 p-4 rounded-full">
                <Car className="w-12 h-12 text-yellow-500" />
              </div>
            </div>
            <h1 className="text-2xl font-bold">Slot {slotInfo.slotNumber} Reserved</h1>
            <p className="text-muted-foreground">This slot has been reserved online and cannot be occupied via QR scan</p>
          </div>

          <div className="text-center">
            <Button onClick={() => navigate("/")} className="w-full">
              Back to Dashboard
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // If slot is occupied (walk-in), show leave interface
  if (!slotInfo.isAvailable && !slotInfo.isReserved) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
        <Card className="p-8 max-w-md w-full space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <div className="bg-destructive/10 p-4 rounded-full">
                <LogOut className="w-12 h-12 text-destructive" />
              </div>
            </div>
            <h1 className="text-2xl font-bold">Leave Slot {slotInfo.slotNumber}</h1>
            <p className="text-muted-foreground">Enter your password to free this parking slot</p>
          </div>

          <form onSubmit={handleLeave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="leavePassword">Password</Label>
              <Input
                id="leavePassword"
                type="password"
                placeholder="Enter your password"
                value={leavePassword}
                onChange={(e) => setLeavePassword(e.target.value)}
                required
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Freeing Slot..." : "Free Slot & Leave"}
            </Button>
          </form>

          <div className="text-center">
            <Button variant="ghost" onClick={() => navigate("/")} className="text-sm">
              Cancel and go back
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
      <Card className="p-8 max-w-md w-full space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="bg-primary/10 p-4 rounded-full">
              <QrCode className="w-12 h-12 text-primary" />
            </div>
          </div>
          <h1 className="text-2xl font-bold">Park at Slot {slotInfo.slotNumber}</h1>
          <p className="text-muted-foreground">Fill in your details to occupy this parking slot</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              maxLength={100}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="vehicleNumber">Vehicle Number</Label>
            <Input
              id="vehicleNumber"
              placeholder="e.g., ABC-1234"
              value={formData.vehicleNumber}
              onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
              required
              maxLength={50}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phoneNumber">Phone Number</Label>
            <Input
              id="phoneNumber"
              type="tel"
              placeholder="e.g., +1234567890"
              value={formData.phoneNumber}
              onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
              required
              maxLength={15}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Create a password to secure your slot"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              maxLength={50}
            />
            <p className="text-xs text-muted-foreground">You'll need this password when leaving</p>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Occupying Slot..." : "Occupy Slot"}
          </Button>
        </form>

        <div className="text-center">
          <Button variant="ghost" onClick={() => navigate("/")} className="text-sm">
            Cancel and go back
          </Button>
        </div>
      </Card>
    </div>
  );
}
