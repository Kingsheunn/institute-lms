import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatPrice } from "@/lib/format";

interface RecentActivityProps {
  data: {
    id: string;
    user: {
      name: string | null;
      email: string;
    };
    course: {
      price: number | null;
      salePrice: number | null;
    };
    paidAt: Date;
  }[];
}

export function RecentActivity({ data }: RecentActivityProps) {
  return (
    <div className="col-span-3 bg-card rounded-xl border shadow-sm p-6">
      <h3 className="font-semibold mb-4">Recent Activity</h3>
      <div className="space-y-4">
        {data.length === 0 && (
          <p className="text-sm text-muted-foreground">No recent activity</p>
        )}
        {data.map((item) => (
          <div key={item.id} className="flex items-center gap-4">
            <Avatar className="h-9 w-9">
              <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${item.user.name || item.user.email}`} />
              <AvatarFallback>{item.user.name?.[0] || item.user.email[0]}</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <p className="text-sm font-medium leading-none">
                {item.user.name || item.user.email} enrolled
              </p>
              <p className="text-xs text-muted-foreground">
                {new Intl.DateTimeFormat("en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(item.paidAt))}
              </p>
            </div>
            <div className="ml-auto font-medium text-sm">
              +{formatPrice(item.course.salePrice || item.course.price || 0)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
