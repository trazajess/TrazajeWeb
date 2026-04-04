import {
  createCollectionAction,
  deleteCollectionAction,
  updateCollectionAction,
} from "@/app/admin/actions";
import { prisma } from "@/lib/prisma";
import { AdminNotice } from "@/components/admin/admin-notice";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function toDateInputValue(value: Date | null) {
  if (!value) {
    return "";
  }

  return value.toISOString().slice(0, 10);
}

export default async function AdminCollectionsPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const params = (await searchParams) ?? {};
  const kind = typeof params.kind === "string" ? params.kind : null;
  const message = typeof params.message === "string" ? params.message : null;

  const collections = await prisma.collections.findMany({
    orderBy: [{ created_at: "desc" }],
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
        eyebrow="Curaduria"
        title="Colecciones"
        description="Organiza campañas, temporadas y ediciones especiales. Cada coleccion puede agrupar multiples productos del catalogo."
      />

      <AdminNotice kind={kind} message={message} />

      <section className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-stone-900">Nueva coleccion</h2>
        <form action={createCollectionAction} className="mt-5 grid gap-4 md:grid-cols-2">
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
            Temporada
            <input
              name="season"
              placeholder="SS26, FW26, lanzamiento especial..."
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-stone-700">
            Fecha de inicio
            <input
              name="startDate"
              type="date"
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-stone-700">
            Fecha de cierre
            <input
              name="endDate"
              type="date"
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>

          <div className="flex flex-col gap-3 md:col-span-2 md:flex-row">
            <label className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700">
              <input type="checkbox" name="isLimited" className="h-4 w-4" />
              Edicion limitada
            </label>

            <label className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700">
              <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4" />
              Coleccion activa
            </label>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="rounded-full bg-stone-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-stone-700"
            >
              Crear coleccion
            </button>
          </div>
        </form>
      </section>

      <section className="grid gap-4">
        {collections.map((collection) => (
          <article
            key={collection.id}
            className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <h3 className="text-xl font-semibold text-stone-900">{collection.name}</h3>
                <p className="mt-1 text-sm text-stone-500">
                  {collection._count.products} productos asociados
                </p>
              </div>
              <form action={deleteCollectionAction}>
                <input type="hidden" name="id" value={collection.id} />
                <button
                  type="submit"
                  className="rounded-full border border-red-200 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
                >
                  Eliminar
                </button>
              </form>
            </div>

            <form action={updateCollectionAction} className="mt-5 grid gap-4 md:grid-cols-2">
              <input type="hidden" name="id" value={collection.id} />

              <label className="flex flex-col gap-2 text-sm text-stone-700">
                Nombre
                <input
                  name="name"
                  defaultValue={collection.name}
                  required
                  className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-stone-700">
                Slug
                <input
                  name="slug"
                  defaultValue={collection.slug}
                  required
                  className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-stone-700 md:col-span-2">
                Descripcion
                <textarea
                  name="description"
                  rows={3}
                  defaultValue={collection.description ?? ""}
                  className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-stone-700">
                Temporada
                <input
                  name="season"
                  defaultValue={collection.season ?? ""}
                  className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-stone-700">
                Fecha de inicio
                <input
                  name="startDate"
                  type="date"
                  defaultValue={toDateInputValue(collection.start_date)}
                  className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-stone-700">
                Fecha de cierre
                <input
                  name="endDate"
                  type="date"
                  defaultValue={toDateInputValue(collection.end_date)}
                  className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                />
              </label>

              <div className="flex flex-col gap-3 md:col-span-2 md:flex-row">
                <label className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700">
                  <input
                    type="checkbox"
                    name="isLimited"
                    defaultChecked={collection.is_limited}
                    className="h-4 w-4"
                  />
                  Edicion limitada
                </label>

                <label className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700">
                  <input
                    type="checkbox"
                    name="isActive"
                    defaultChecked={collection.is_active}
                    className="h-4 w-4"
                  />
                  Coleccion activa
                </label>
              </div>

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
