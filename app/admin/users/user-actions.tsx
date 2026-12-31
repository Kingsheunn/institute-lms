"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Check, X, Shield, Trash } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface UserActionsProps {
  user: {
    id: string;
    role: "ADMIN" | "INSTRUCTOR" | "STUDENT";
    isApproved: boolean;
  };
}

type UserRole = UserActionsProps["user"]["role"];

export function UserActions({ user }: UserActionsProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const onUpdate = async (data: Partial<typeof user>) => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Something went wrong");
      }

      toast.success("User updated");
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const onDelete = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Something went wrong");
      }

      toast.success("User deleted");
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const role = user.role || "STUDENT";
  const isApproved = user.isApproved ?? false;

  return (
    <div className="flex items-center gap-2">
      {/* Inline Approval Button for Instructors */}
      {role === "INSTRUCTOR" && (
        <Button
          variant={isApproved ? "outline" : "default"}
          size="sm"
          onClick={() => onUpdate({ isApproved: !isApproved })}
          disabled={isLoading}
        >
          {isApproved ? (
            <>
              <X className="mr-2 h-4 w-4" />
              Revoke
            </>
          ) : (
            <>
              <Check className="mr-2 h-4 w-4" />
              Approve
            </>
          )}
        </Button>
      )}
      
      {/* Dropdown Menu for Other Actions */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuSeparator />
          
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Shield className="mr-2 h-4 w-4" />
              Change Role
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuRadioGroup value={role} onValueChange={(value) => onUpdate({ role: value as UserRole })}>
                <DropdownMenuRadioItem value="STUDENT">Student</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="INSTRUCTOR">Instructor</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="ADMIN">Admin</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>

          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onDelete} className="text-red-600">
            <Trash className="mr-2 h-4 w-4" />
            Delete User
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
