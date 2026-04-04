import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/app/admin/actions";
import { prisma } from "@/lib/prisma";
import { AdminNotice } from "@/components/admin/admin-notice";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const params = (await searchParams) ?? {};
  const kind = typeof params.kind === "string" ? params.kind : null;
  const message = typeof params.message === "string" ? params.message : null;

  const categories = await prisma.categories.findMany({
    orderBy: [{ sort_order: "asc" }, { name: "asc" }],
    include: {
      _count: {
        select: {
          products: true,
        },
      },
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Catalogo"
        title="Categorias"
        description="Crea y organiza las categorias principales del catalogo. Cada categoria puede reutilizar una portada desde S3 pegando su URL publica."
      />

      <AdminNotice kind={kind} message={message} />

      <section className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-stone-900">Nueva categoria</h2>
        <form action={createCategoryAction} className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm text-stone-700">
            Nombre
            <input
              name="name"
              required
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-stone-700">
            Slug
            <input
              name="slug"
              placeholder="se-autocompleta-si-lo-dejas-vacio"
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-stone-700 md:col-span-2">
            Descripcion
            <textarea
              name="description"
              rows={3}
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-stone-700">
            URL publica de portada
            <input
              name="coverImageUrl"
              placeholder="https://.../public/images/catalog/..."
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-stone-700">
            Orden
            <input
              name="sortOrder"
              type="number"
              min={0}
              defaultValue={0}
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>

          <label className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700 md:col-span-2">
            <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4" />
            Categoria activa
          </label>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="rounded-full bg-stone-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-stone-700"
            >
              Crear categoria
            </button>
          </div>
        </form>
      </section>

      <section className="grid gap-4">
        {categories.map((category) => (
          <article
            key={category.id}
            className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <h3 className="text-xl font-semibold text-stone-900">{category.name}</h3>
                <p className="mt-1 text-sm text-stone-500">
                  {category._count.products} productos asociados
                </p>
              </div>
              <form action={deleteCategoryAction}>
                <input type="hidden" name="id" value={category.id} />
                <button
                  type="submit"
                  className="rounded-full border border-red-200 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
                >
                  Eliminar
                </button>
              </form>
            </div>

            <form action={updateCategoryAction} className="mt-5 grid gap-4 md:grid-cols-2">
              <input type="hidden" name="id" value={category.id} />

              <label className="flex flex-col gap-2 text-sm text-stone-700">
                Nombre
                <input
                  name="name"
                  defaultValue={category.name}
                  required
                  className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-stone-700">
                Slug
                <input
                  name="slug"
                  defaultValue={category.slug}
                  required
                  className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-stone-700 md:col-span-2">
                Descripcion
                <textarea
                  name="description"
                  rows={3}
                  defaultValue={category.description ?? ""}
                  className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-stone-700">
                URL publica de portada
                <input
                  name="coverImageUrl"
                  defaultValue={category.cover_image_url ?? ""}
                  className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-stone-700">
                Orden
                <input
                  name="sortOrder"
                  type="number"
                  min={0}
                  defaultValue={category.sort_order}
                  className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                />
              </label>

              <label className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700 md:col-span-2">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={category.is_active}
                  className="h-4 w-4"
                />
                Categoria activa
              </label>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="rounded-full bg-stone-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-stone-700"
                >
                  Guardar cambios
                </button>
              </div>
            </form>
          </article>
        ))}
      </section>
    </div>
  );
}
