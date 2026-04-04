import { notFound } from "next/navigation";
import { updateProductAction } from "@/app/admin/actions";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";
import { AdminNotice } from "@/components/admin/admin-notice";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function EditAdminProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: SearchParams;
}) {
  const routeParams = await params;
  const queryParams = (await searchParams) ?? {};
  const kind = typeof queryParams.kind === "string" ? queryParams.kind : null;
  const message =
    typeof queryParams.message === "string" ? queryParams.message : null;

  const [categories, collections, product] = await Promise.all([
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
    prisma.products.findUnique({
      where: {
        id: routeParams.id,
      },
      include: {
        product_variants: {
          orderBy: {
            created_at: "asc",
          },
        },
        product_images: {
          orderBy: {
            sort_order: "asc",
          },
        },
        product_documents: {
          orderBy: {
            created_at: "asc",
          },
        },
      },
    }),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminNotice kind={kind} message={message} />
      <ProductForm
        title={`Editar ${product.name}`}
        description="Actualiza la ficha principal, las variantes, la seleccion de imagenes y los documentos enlazados desde S3."
        submitLabel="Guardar producto"
        action={updateProductAction}
        categories={categories}
        collections={collections}
        initialProduct={{
          id: product.id,
          categoryId: product.category_id,
          collectionId: product.collection_id,
          name: product.name,
          slug: product.slug,
          shortDescription: product.short_description ?? "",
          fullDescription: product.full_description ?? "",
          brandName: product.brand_name,
          status: product.status,
          isFeatured: product.is_featured,
          basePrice: product.base_price.toString(),
          leadTimeDays: product.lead_time_days,
          allowCustomName: product.allow_custom_name,
          customNameExtraPrice: product.custom_name_extra_price.toString(),
          whatsappVisible: product.whatsapp_visible,
          seoTitle: product.seo_title ?? "",
          seoDescription: product.seo_description ?? "",
          variants: product.product_variants.map((variant) => ({
            id: variant.id,
            sku: variant.sku,
            size: variant.size ?? "",
            color: variant.color ?? "",
            material: variant.material ?? "",
            price: variant.price.toString(),
            stock: variant.stock,
            isActive: variant.is_active,
          })),
          images: product.product_images.map((image) => ({
            s3Key: image.s3_key,
            imageUrl: image.image_url,
            altText: image.alt_text ?? "",
            isPrimary: image.is_primary,
            sortOrder: image.sort_order,
          })),
          documents: product.product_documents.map((document) => ({
            s3Key: document.s3_key,
            fileUrl: document.file_url,
            title: document.title,
            documentType: document.document_type,
            mimeType: document.mime_type ?? "application/pdf",
          })),
        }}
      />
    </div>
  );
}
