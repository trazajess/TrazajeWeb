import { createProductAction } from "@/app/admin/actions";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";
import { AdminNotice } from "@/components/admin/admin-notice";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function NewAdminProductPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const params = (await searchParams) ?? {};
  const kind = typeof params.kind === "string" ? params.kind : null;
  const message = typeof params.message === "string" ? params.message : null;

  const [categories, collections] = await Promise.all([
    prisma.categories.findMany({
      where: {
        is_active: true,
      },
      orderBy: {
        sort_order: "asc",
      },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    }),
    prisma.collections.findMany({
      where: {
        is_active: true,
      },
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <AdminNotice kind={kind} message={message} />
      <ProductForm
        title="Crear producto"
        description="Construye la ficha base del producto, define sus variantes y enlaza assets ya existentes en S3."
        submitLabel="Crear producto"
        action={createProductAction}
        categories={categories}
        collections={collections}
      />
    </div>
  );
}
