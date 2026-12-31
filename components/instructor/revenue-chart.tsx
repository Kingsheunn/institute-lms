"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface RevenueChartProps {
  data: {
    name: string;
    total: number;
  }[];
}

export function RevenueChart({ data }: RevenueChartProps) {
  const maxRevenue = Math.max(...data.map((item) => item.total), 1); // Avoid division by zero

  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Revenue Overview</CardTitle>
      </CardHeader>
      <CardContent className="pl-2">
        <div className="h-[200px] w-full flex items-end justify-between gap-2 px-4">
          {data.map((item) => {
            const heightPercentage = (item.total / maxRevenue) * 100;
            return (
              <div key={item.name} className="w-full bg-primary/20 hover:bg-primary/40 rounded-t-sm transition-all relative group flex flex-col justify-end h-full">
                <div 
                  className="w-full bg-primary rounded-t-sm transition-all duration-500"
                  style={{ height: `${heightPercentage}%` }}
                />
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-xs px-2 py-1 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                  ${item.total}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex justify-between mt-4 text-xs text-muted-foreground px-4">
          {data.map((item) => (
            <span key={item.name}>{item.name}</span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
