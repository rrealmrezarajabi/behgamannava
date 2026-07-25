import { Hero } from "@/components/layout/hero";
import { getProducts, PublicProductGrid } from "@/features/product";

export default async function HomePage() {
  const products = await getProducts();

  return (
    <>
      <Hero />
      {products.length > 0 ? (
        <PublicProductGrid products={products} limit={6} showViewAll />
      ) : null}
    </>
  );
}
