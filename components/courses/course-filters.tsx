"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import qs from "query-string";

interface CourseFiltersProps {
  categories: {
    id: string;
    name: string;
  }[];
}

export function CourseFilters({ categories }: CourseFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const currentCategoryId = searchParams.get("categoryId");

  const onClick = (categoryId: string) => {
    const current = qs.parse(searchParams.toString());

    const query = {
      ...current,
      categoryId: currentCategoryId === categoryId ? null : categoryId,
    };

    const url = qs.stringifyUrl(
      {
        url: pathname,
        query,
      },
      { skipNull: true, skipEmptyString: true }
    );

    router.push(url);
  };

  const onReset = () => {
    router.push(pathname);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold mb-4">Filters</h3>
        <Accordion type="single" collapsible defaultValue="categories" className="w-full">
          <AccordionItem value="categories">
            <AccordionTrigger>Categories</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2">
                {categories.map((category) => (
                  <div key={category.id} className="flex items-center space-x-2">
                    <Checkbox 
                      id={category.id} 
                      checked={currentCategoryId === category.id}
                      onCheckedChange={() => onClick(category.id)}
                    />
                    <Label htmlFor={category.id} className="text-sm font-normal cursor-pointer">
                      {category.name}
                    </Label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
          {/* Level and Price filters can be implemented similarly later */}
        </Accordion>
      </div>
      <Button variant="outline" className="w-full" onClick={onReset}>Reset Filters</Button>
    </div>
  );
}
