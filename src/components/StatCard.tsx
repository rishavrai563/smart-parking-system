import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  variant?: "default" | "success" | "warning" | "danger";
  className?: string;
}

const variantConfig = {
  default: "text-primary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-destructive",
};

export const StatCard = ({
  title,
  value,
  icon: Icon,
  variant = "default",
  className,
}: StatCardProps) => {
  return (
    <Card className={cn("border-2", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className={cn("text-3xl font-bold", variantConfig[variant])}>{value}</div>
          <Icon className={cn("w-8 h-8", variantConfig[variant])} />
        </div>
      </CardContent>
    </Card>
  );
};
