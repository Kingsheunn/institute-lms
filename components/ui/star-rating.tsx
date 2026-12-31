"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
}

export function StarRating({
  rating,
  maxStars = 5,
  size = "md",
  interactive = false,
  onRatingChange,
}: StarRatingProps) {
  const sizeClasses = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-6 w-6",
  };

  const handleClick = (index: number) => {
    if (interactive && onRatingChange) {
      onRatingChange(index + 1);
    }
  };

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: maxStars }).map((_, index) => {
        const filled = index < Math.floor(rating);
        const partial = index < rating && index >= Math.floor(rating);
        const fillPercentage = partial ? (rating - index) * 100 : 0;

        return (
          <div
            key={index}
            className={cn(
              "relative",
              interactive && "cursor-pointer"
            )}
            onClick={() => handleClick(index)}
          >
            {partial ? (
              <div className="relative">
                <Star className={cn(sizeClasses[size], "text-muted-foreground")} />
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: `${fillPercentage}%` }}
                >
                  <Star
                    className={cn(sizeClasses[size], "text-amber-500 fill-amber-500")}
                  />
                </div>
              </div>
            ) : (
              <Star
                className={cn(
                  sizeClasses[size],
                  filled
                    ? "text-amber-500 fill-amber-500"
                    : "text-muted-foreground"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
