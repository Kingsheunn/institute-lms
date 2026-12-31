"use client";

import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface EnrollButtonProps {
  courseId: string;
  price: number | null;
}

export function EnrollButton({ courseId, price }: EnrollButtonProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleEnroll = async () => {
    setLoading(true);
    try {
      if (price && price > 0) {
        // Paid course - Stripe Checkout
        const response = await fetch("/api/stripe/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courseId }),
        });
        
        if (!response.ok) throw new Error("Failed to create checkout session");
        
        const data = await response.json();
        window.location.href = data.url;
      } else {
        // Free course - Direct Enrollment
        const response = await fetch(`/api/courses/${courseId}/enroll`, {
          method: "POST",
        });

        if (!response.ok) {
            if (response.status === 401) {
                router.push("/sign-in");
                return;
            }
            throw new Error("Failed to enroll");
        }

        toast.success("Enrolled successfully!");
        router.refresh();
      }
    } catch (error) {
      toast.error("Something went wrong");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button size="lg" onClick={handleEnroll} disabled={loading}>
      {loading ? "Processing..." : price ? `Enroll for $${price}` : "Enroll for Free"}
    </Button>
  );
}
