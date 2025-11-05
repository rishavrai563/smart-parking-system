import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";
import { cn } from "@/lib/utils";

interface QueueDisplayProps {
  count: number;
  className?: string;
}

export const QueueDisplay = ({ count, className }: QueueDisplayProps) => {
  return (
    <Card className={cn("border-2 bg-gradient-to-br from-primary/5 to-primary/10", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          Vehicles in Queue
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-5xl font-bold text-primary text-center py-4">{count}</div>
        <p className="text-center text-sm text-muted-foreground">
          {count === 0 ? "No vehicles waiting" : `${count} vehicle${count > 1 ? "s" : ""} waiting`}
        </p>
      </CardContent>
    </Card>
  );
};
