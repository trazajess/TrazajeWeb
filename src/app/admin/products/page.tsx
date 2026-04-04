import Link from "next/link";
import { deleteProductAction } from "@/app/admin/actions";
import { prisma } from "@/lib/prisma";
import { AdminNotice } from "@/components/admin/admin-notice";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function formatMoney(value: { toString(): string }) {
  const amount = Number.parseFloat(value.toString() || "0");

  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const params = (await searchParams) ?? {};
  const kind = typeof params.kind === "string" ? params.kind : null;
  const message = typeof params.message === "string" ? params.message : null;

  const products = await prisma.products.findMany({
    orderBy: {
      updated_at: "desc",
    },
    include: {
      categories: true,
      collections: true,
      product_images: true,
      product_documents: true,
      product_variants: true,
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Catalogo"
        title="Productos"
        description="Administra la ficha central del catalogo: datos base, precios, estado, variantes, imagenes y documentos."
        actionHref="/admin/products/new"
        actionLabel="Nuevo producto"
      />

      <AdminNotice kind={kind} message={message} />

      <section className="grid gap-4">
        {products.map((product) => (
          <article
            key={product.id}
            className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium uppercase text-stone-700">
                    {product.status}
                  </span>
                  {product.is_featured ? (
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
                      Destacado
                    </span>
                  ) : null}
                </div>
                <h2 className="mt-3 text-2xl font-semibold text-stone-900">
                  {product.name}
                </h2>
                <p className="mt-2 text-sm leading-7 text-stone-600">
                  {product.short_description ?? "Sin descripcion corta registrada."}
                </p>
                <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                  <p className="text-sm text-stone-700">
                    <span className="font-medium">Categoria:</span>{" "}
                    {product.categories.name}
                  </p>
                  <p className="text-sm text-stone-700">
                    <span className="font-medium">Coleccion:</span>{" "}
                    {product.collections?.name ?? "Sin coleccion"}
                  </p>
                  <p className="text-sm text-stone-700">
                    <span className="font-medium">Precio base:</span>{" "}
                    {formatMoney(product.base_price)}
                  </p>
                  <p className="text-sm text-stone-700">
                    <span className="font-medium">Slug:</span> {product.slug}
                  </p>
                  <p className="text-sm text-stone-700">
                    <span className="font-medium">Variantes:</span>{" "}
                    {product.product_variants.length}
                  </p>
                  <p className="text-sm text-stone-700">
                    <span className="font-medium">Imagenes:</span>{" "}
                    {product.product_images.length}
                  </p>
                  <p className="text-sm text-stone-700">
                    <span className="font-medium">Documentos:</span>{" "}
                    {product.product_documents.length}
                  </p>
                  <p className="text-sm text-stone-700">
                    <span className="font-medium">WhatsApp:</span>{" "}
                    {product.whatsapp_visible ? "Visible" : "Oculto"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/admin/products/${product.id}/edit`}
                  className="rounded-full bg-stone-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-stone-700"
                >
                  Editar producto
                </Link>
                <form action={deleteProductAction}>
                  <input type="hidden" name="id" value={product.id} />
                  <button
                    type="submit"
                    className="rounded-full border border-red-200 px-4 py-3 text-sm font-medium text-red-700 transition hover:bg-red-50"
                  >
                    Eliminar
                  </button>
                </form>
              </div>
            </div>
          </article>
        ))}

        {products.length === 0 ? (
          <div className="rounded-[1.8rem] border border-dashed border-stone-300 bg-white p-8 text-sm leading-7 text-stone-600 shadow-sm">
            Aun no hay productos registrados. Crea el primero para comenzar el
            catalogo administrativo.
          </div>
        ) : null}
      </section>
    </div>
  );
}
