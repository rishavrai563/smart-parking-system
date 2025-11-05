export type SlotStatus = "available" | "occupied" | "reserved";

export interface UserDetails {
  userId: string;
  name: string;
  vehicleNumber: string;
  phoneNumber: string;
  reservedAt: Date;
}

export interface ParkingSlotData {
  id: string;
  slotNumber: string;
  status: SlotStatus;
  qrCode: string;
  userDetails?: UserDetails;
}

export interface ParkingStats {
  total: number;
  available: number;
  occupied: number;
  reserved: number;
  queue: number;
}
