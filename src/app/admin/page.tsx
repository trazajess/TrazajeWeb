import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { S3ImageManager } from "@/components/admin/s3-image-manager";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminPage() {
  const [
    categoriesCount,
    collectionsCount,
    productsCount,
    publishedProductsCount,
    draftProductsCount,
    variantsCount,
    pendingIntentsCount,
  ] = await Promise.all([
    prisma.categories.count(),
    prisma.collections.count(),
    prisma.products.count(),
    prisma.products.count({
      where: {
        status: "published",
      },
    }),
    prisma.products.count({
      where: {
        status: "draft",
      },
    }),
    prisma.product_variants.count(),
    prisma.whatsapp_checkout_intents.count({
      where: {
        status: "pending",
      },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Resumen administrativo"
        title="Centro de control del catalogo"
        description="Desde aqui puedes administrar categorias, colecciones, productos, variantes, assets en S3 e intents de compra por WhatsApp."
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-[1.5rem] border border-stone-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-stone-500">Categorias</p>
          <p className="mt-3 text-3xl font-semibold text-stone-900">
            {categoriesCount}
          </p>
          <Link href="/admin/categories" className="mt-4 inline-block text-sm font-medium text-amber-700 underline">
            Gestionar categorias
          </Link>
        </article>

        <article className="rounded-[1.5rem] border border-stone-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-stone-500">Colecciones</p>
          <p className="mt-3 text-3xl font-semibold text-stone-900">
            {collectionsCount}
          </p>
          <Link href="/admin/collections" className="mt-4 inline-block text-sm font-medium text-amber-700 underline">
            Gestionar colecciones
          </Link>
        </article>

        <article className="rounded-[1.5rem] border border-stone-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-stone-500">Productos</p>
          <p className="mt-3 text-3xl font-semibold text-stone-900">{productsCount}</p>
          <p className="mt-3 text-sm text-stone-600">
            {publishedProductsCount} publicados y {draftProductsCount} en borrador.
          </p>
          <Link href="/admin/products" className="mt-4 inline-block text-sm font-medium text-amber-700 underline">
            Gestionar productos
          </Link>
        </article>

        <article className="rounded-[1.5rem] border border-stone-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-stone-500">Intents pendientes</p>
          <p className="mt-3 text-3xl font-semibold text-stone-900">
            {pendingIntentsCount}
          </p>
          <p className="mt-3 text-sm text-stone-600">
            {variantsCount} variantes registradas actualmente.
          </p>
          <Link href="/admin/whatsapp-intents" className="mt-4 inline-block text-sm font-medium text-amber-700 underline">
            Revisar intents
          </Link>
        </article>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Link
          href="/admin/products/new"
          className="rounded-[1.5rem] border border-stone-200 bg-white p-6 shadow-sm transition hover:border-stone-300"
        >
          <p className="text-sm uppercase tracking-[0.2em] text-stone-500">
            Producto
          </p>
          <h2 className="mt-3 text-xl font-semibold text-stone-900">
            Crear nuevo producto
          </h2>
          <p className="mt-3 text-sm leading-7 text-stone-600">
            Registra la ficha base, sus variantes, assets visuales y documentos
            PDF asociados.
          </p>
        </Link>

        <Link
          href="/admin/categories"
          className="rounded-[1.5rem] border border-stone-200 bg-white p-6 shadow-sm transition hover:border-stone-300"
        >
          <p className="text-sm uppercase tracking-[0.2em] text-stone-500">
            Estructura
          </p>
          <h2 className="mt-3 text-xl font-semibold text-stone-900">
            Organizar categorias
          </h2>
          <p className="mt-3 text-sm leading-7 text-stone-600">
            Define el arbol principal del catalogo y el orden visible para tus
            productos.
          </p>
        </Link>

        <Link
          href="/admin/collections"
          className="rounded-[1.5rem] border border-stone-200 bg-white p-6 shadow-sm transition hover:border-stone-300"
        >
          <p className="text-sm uppercase tracking-[0.2em] text-stone-500">
            Curaduria
          </p>
          <h2 className="mt-3 text-xl font-semibold text-stone-900">
            Gestionar colecciones
          </h2>
          <p className="mt-3 text-sm leading-7 text-stone-600">
            Agrupa productos por temporada, campaña o edicion limitada del
            catalogo.
          </p>
        </Link>
      </section>

      <S3ImageManager />
    </div>
  );
}
