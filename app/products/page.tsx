import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProductIndex } from "@/components/product/ProductIndex";

export const metadata: Metadata = {
  title: "Fans · GMS Fans",
  description: "Ceiling, pedestal, bracket, table, exhaust, box, false-ceiling and circomatic fans with copper motors wound in Gujrat.",
};

export default function ProductsPage() {
  return (
    <div data-theme="ink">
      <PageHeader label="Fans" title={["Every fan we make."]} intro="Eight families, one standard: copper motors wound by hand in Gujrat, balanced and tested before they leave." />
      <Suspense>
        <ProductIndex />
      </Suspense>
    </div>
  );
}
