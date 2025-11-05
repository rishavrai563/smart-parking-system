import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { UserDetails } from "@/types/parking";
import { User, Car, Phone, Clock } from "lucide-react";

interface UserDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slotNumber: string;
  userDetails: UserDetails | undefined;
  onCancel?: () => void;
}

export const UserDetailsDialog = ({
  open,
  onOpenChange,
  slotNumber,
  userDetails,
  onCancel,
}: UserDetailsDialogProps) => {
  if (!userDetails) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Slot {slotNumber} - Booking Details</DialogTitle>
          <DialogDescription>
            Information about the current reservation
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="flex items-center gap-3">
            <User className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="font-medium">{userDetails.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Car className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Vehicle Number</p>
              <p className="font-medium">{userDetails.vehicleNumber}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Phone Number</p>
              <p className="font-medium">{userDetails.phoneNumber}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Reserved At</p>
              <p className="font-medium">
                {new Date(userDetails.reservedAt).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
        {onCancel && (
          <DialogFooter>
            <Button variant="destructive" onClick={onCancel}>
              Cancel Reservation
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};
