import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Car, QrCode } from "lucide-react";
import { cn } from "@/lib/utils";

export type SlotStatus = "available" | "occupied" | "reserved";

interface ParkingSlotProps {
  slotNumber: string;
  status: SlotStatus;
  qrCode?: string;
  className?: string;
  onClick?: () => void;
}

const statusConfig = {
  available: {
    bg: "bg-success/10 hover:bg-success/20 border-success/30",
    text: "text-success",
    badge: "Available",
    badgeVariant: "default" as const,
  },
  occupied: {
    bg: "bg-destructive/10 hover:bg-destructive/15 border-destructive/30",
    text: "text-destructive",
    badge: "Occupied",
    badgeVariant: "destructive" as const,
  },
  reserved: {
    bg: "bg-warning/10 hover:bg-warning/20 border-warning/30",
    text: "text-warning",
    badge: "Reserved",
    badgeVariant: "secondary" as const,
  },
};

export const ParkingSlot = ({ slotNumber, status, qrCode, className, onClick }: ParkingSlotProps) => {
  const config = statusConfig[status];

  return (
    <Card
      className={cn(
        "relative overflow-hidden transition-all duration-300 border-2 cursor-pointer",
        config.bg,
        className
      )}
      onClick={onClick}
    >
      <div className="p-4 flex flex-col items-center justify-center min-h-[140px] gap-3">
        <div className="flex items-center justify-between w-full">
          <span className="text-sm font-semibold text-foreground">Slot {slotNumber}</span>
          <Badge variant={config.badgeVariant} className="text-xs">
            {config.badge}
          </Badge>
        </div>

        <Car className={cn("w-12 h-12", config.text)} />

        {qrCode && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <QrCode className="w-3 h-3" />
            <span>{qrCode}</span>
          </div>
        )}
      </div>
    </Card>
  );
};
