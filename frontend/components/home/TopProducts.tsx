import { getPublishedCatalogue } from "@/lib/product-catalogue";
import ProductCarousel from "@/components/home/ProductCarousel";
import SeimShowcase from "@/components/home/SeimShowcase";

const MANUFACTURED_PRODUCT_ORDER = [
  "internal-gear-pumps",
  "external-gear-pumps",
  "twin-screw-pumps",
  "triple-screw-pumps",
  "progressive-cavity-pumps",
  "shuttle-block-pumps",
  "external-lobe-pumps",
  "trochoidal-gear-pumps",
] as const;

export default async function TopProducts() {
  const products = await getPublishedCatalogue();
  const manufacturedProducts = MANUFACTURED_PRODUCT_ORDER.map((slug) =>
    products.find((product) => product.slug === slug),
  ).filter((product): product is NonNullable<typeof product> => Boolean(product));

  return (
    <>
      {manufacturedProducts.length > 0 ? <ProductCarousel products={manufacturedProducts} /> : null}
      <SeimShowcase products={products} />
    </>
  );
}
