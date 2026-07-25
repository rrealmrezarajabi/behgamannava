import { Hero } from "@/components/layout/hero";
import { getProducts, PublicProductGrid } from "@/features/product";
import { getServices, PublicServiceGrid } from "@/features/service";

export default async function HomePage() {
  const [products, services] = await Promise.all([getProducts(), getServices()]);

  return (
    <>
      <Hero />
      {services.length > 0 ? (
        <PublicServiceGrid services={services} limit={3} showViewAll />
      ) : null}
      {products.length > 0 ? (
        <PublicProductGrid products={products} limit={6} showViewAll />
      ) : null}
    </>
  );
}
