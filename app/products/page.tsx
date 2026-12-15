import { ProductIndex } from "@/components/product/ProductIndex";
export const metadata = { title: "2027 Product Catalogue" };
export default async function Products({ searchParams }: { searchParams: Promise<{ family?: string }> }) {
  return <ProductIndex param={(await searchParams).family} />;
}
