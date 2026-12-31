"use client";

import { useCallback, useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface WishlistButtonProps {
  courseId: string;
  className?: string;
}

export function WishlistButton({ courseId, className }: WishlistButtonProps) {
  const [inWishlist, setInWishlist] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchWishlistStatus = useCallback(async () => {
    try {
      const res = await fetch(`/api/courses/${courseId}/wishlist`);
      const data = await res.json();
      setInWishlist(data.inWishlist);
    } catch {
      setInWishlist(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchWishlistStatus();
  }, [fetchWishlistStatus]);

  const toggleWishlist = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/courses/${courseId}/wishlist`, {
        method: "POST",
      });

      if (!res.ok) {
        throw new Error("Failed to update wishlist");
      }

      const data = await res.json();
      setInWishlist(data.inWishlist);

      toast.success(
        data.inWishlist
          ? "Added to wishlist"
          : "Removed from wishlist"
      );
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn("hover:bg-transparent", className)}
      onClick={toggleWishlist}
      disabled={loading}
    >
      <Heart
        className={cn(
          "h-5 w-5 transition-all",
          inWishlist ? "fill-red-500 text-red-500" : "text-muted-foreground"
        )}
      />
    </Button>
  );
}
