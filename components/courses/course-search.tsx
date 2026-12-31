"use client";

import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import qs from "query-string";

export function CourseSearch({ title = "", sort = "newest" }: { title?: string; sort?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const onSortChange = (value: string) => {
    const url = qs.stringifyUrl(
      {
        url: pathname,
        query: {
          ...qs.parse(searchParams.toString()),
          sort: value,
        },
      },
      { skipNull: true, skipEmptyString: true }
    );

    router.push(url);
  };

  return (
    <form className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
      <div className="relative w-full sm:w-[300px]">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input name="title" defaultValue={title} placeholder="Search courses..." className="pl-9" />
      </div>
      <input type="hidden" name="sort" value={sort} />
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
        <Button type="submit" variant="outline" className="sm:hidden">
          Search
        </Button>
        <span className="text-sm text-muted-foreground whitespace-nowrap">Sort by:</span>
        <Select value={sort} onValueChange={onSortChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="popular">Most Popular</SelectItem>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="price-low">Price: Low to High</SelectItem>
            <SelectItem value="price-high">Price: High to Low</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </form>
  );
}
