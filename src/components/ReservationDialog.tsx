import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { UserDetails } from "@/types/parking";

interface ReservationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slotNumber: string;
  onReserve: (userDetails: Omit<UserDetails, "userId" | "reservedAt">) => void;
}

export const ReservationDialog = ({
  open,
  onOpenChange,
  slotNumber,
  onReserve,
}: ReservationDialogProps) => {
  const [name, setName] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const handleReserve = () => {
    if (name && vehicleNumber && phoneNumber) {
      onReserve({
        name,
        vehicleNumber,
        phoneNumber,
      });
      setName("");
      setVehicleNumber("");
      setPhoneNumber("");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reserve Slot {slotNumber}</DialogTitle>
          <DialogDescription>
            Fill in your details to reserve this parking slot
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="vehicle">Vehicle Number</Label>
            <Input
              id="vehicle"
              placeholder="Enter vehicle number"
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              placeholder="Enter phone number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleReserve}
            disabled={!name || !vehicleNumber || !phoneNumber}
          >
            Reserve
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
