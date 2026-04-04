"use server";

import { Prisma } from "@prisma/client";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";

const CATEGORY_BASE_SCHEMA = z.object({
  name: z.string().trim().min(2, "El nombre es obligatorio."),
  slug: z.string().trim().min(2, "El slug es obligatorio."),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  coverImageUrl: z.string().trim().optional().or(z.literal("")),
  sortOrder: z.number().int().min(0).max(9999),
  isActive: z.boolean(),
});

const COLLECTION_BASE_SCHEMA = z.object({
  name: z.string().trim().min(2, "El nombre es obligatorio."),
  slug: z.string().trim().min(2, "El slug es obligatorio."),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  season: z.string().trim().max(80).optional().or(z.literal("")),
  startDate: z.string().trim().optional().or(z.literal("")),
  endDate: z.string().trim().optional().or(z.literal("")),
  isLimited: z.boolean(),
  isActive: z.boolean(),
});

const PRODUCT_STATUS_VALUES = ["draft", "published", "archived"] as const;

const PRODUCT_BASE_SCHEMA = z.object({
  categoryId: z.string().uuid("La categoria es obligatoria."),
  collectionId: z.string().uuid().optional().nullable(),
  name: z.string().trim().min(2, "El nombre es obligatorio."),
  slug: z.string().trim().min(2, "El slug es obligatorio."),
  shortDescription: z.string().trim().max(255).optional().or(z.literal("")),
  fullDescription: z.string().trim().max(5000).optional().or(z.literal("")),
  brandName: z.string().trim().min(2).max(80),
  status: z.enum(PRODUCT_STATUS_VALUES),
  isFeatured: z.boolean(),
  basePrice: z.string().trim().min(1),
  leadTimeDays: z.number().int().min(0).max(365),
  allowCustomName: z.boolean(),
  customNameExtraPrice: z.string().trim().min(1),
  whatsappVisible: z.boolean(),
  seoTitle: z.string().trim().max(160).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(255).optional().or(z.literal("")),
});

const PRODUCT_VARIANT_SCHEMA = z.object({
  id: z.string().uuid().optional(),
  sku: z.string().trim().min(2, "El SKU es obligatorio."),
  size: z.string().trim().max(30).optional().or(z.literal("")),
  color: z.string().trim().max(50).optional().or(z.literal("")),
  material: z.string().trim().max(80).optional().or(z.literal("")),
  price: z.string().trim().min(1, "El precio es obligatorio."),
  stock: z.number().int().min(0),
  isActive: z.boolean(),
});

const PRODUCT_IMAGE_SCHEMA = z.object({
  s3Key: z.string().trim().min(1),
  imageUrl: z.string().trim().url(),
  altText: z.string().trim().max(255).optional().or(z.literal("")),
  isPrimary: z.boolean(),
  sortOrder: z.number().int().min(0),
});

const PRODUCT_DOCUMENT_SCHEMA = z.object({
  s3Key: z.string().trim().min(1),
  fileUrl: z.string().trim().url(),
  title: z.string().trim().min(2).max(120),
  documentType: z.string().trim().min(2).max(40),
  mimeType: z.string().trim().max(100).optional().or(z.literal("")),
});

const VARIANTS_SCHEMA = z
  .array(PRODUCT_VARIANT_SCHEMA)
  .min(1, "Debes registrar al menos una variante.");

const IMAGES_SCHEMA = z
  .array(PRODUCT_IMAGE_SCHEMA)
  .refine(
    (images) => images.filter((image) => image.isPrimary).length <= 1,
    "Solo puede existir una imagen primaria.",
  );

const DOCUMENTS_SCHEMA = z.array(PRODUCT_DOCUMENT_SCHEMA);

function redirectWithMessage(
  path: string,
  kind: "success" | "error",
  message: string,
) {
  redirect(`${path}?kind=${kind}&message=${encodeURIComponent(message)}`);
}

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function parseBoolean(formData: FormData, key: string) {
  return formData.get(key) === "on";
}

function parseInteger(value: FormDataEntryValue | null, fallback = 0) {
  if (typeof value !== "string" || !value.trim()) {
    return fallback;
  }

  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeOptionalText(value: FormDataEntryValue | null) {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim();
  return normalized ? normalized : null;
}

function parseMoney(value: string) {
  return new Prisma.Decimal(value || "0");
}

function parseDateField(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  return new Date(`${value}T00:00:00.000Z`);
}

function getActionErrorMessage(error: unknown, fallback: string) {
  if (error instanceof z.ZodError) {
    return error.issues[0]?.message ?? fallback;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return "Ya existe un registro con uno de los valores unicos ingresados.";
    }

    if (error.code === "P2003") {
      return "No se puede eliminar este registro porque esta siendo usado por otros datos.";
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

async function ensureAdmin() {
  return requireRole("admin");
}

function parseJsonField<T>(value: FormDataEntryValue | null, schema: z.ZodSchema<T>): T {
  if (typeof value !== "string" || !value.trim()) {
    return schema.parse([]);
  }

  const parsed = JSON.parse(value);
  return schema.parse(parsed);
}

function buildCategoryInput(formData: FormData) {
  return CATEGORY_BASE_SCHEMA.parse({
    name: String(formData.get("name") ?? ""),
    slug: slugify(String(formData.get("slug") ?? formData.get("name") ?? "")),
    description: String(formData.get("description") ?? ""),
    coverImageUrl: String(formData.get("coverImageUrl") ?? ""),
    sortOrder: parseInteger(formData.get("sortOrder"), 0),
    isActive: parseBoolean(formData, "isActive"),
  });
}

function buildCollectionInput(formData: FormData) {
  return COLLECTION_BASE_SCHEMA.parse({
    name: String(formData.get("name") ?? ""),
    slug: slugify(String(formData.get("slug") ?? formData.get("name") ?? "")),
    description: String(formData.get("description") ?? ""),
    season: String(formData.get("season") ?? ""),
    startDate: String(formData.get("startDate") ?? ""),
    endDate: String(formData.get("endDate") ?? ""),
    isLimited: parseBoolean(formData, "isLimited"),
    isActive: parseBoolean(formData, "isActive"),
  });
}

function buildProductInput(formData: FormData) {
  return PRODUCT_BASE_SCHEMA.parse({
    categoryId: String(formData.get("categoryId") ?? ""),
    collectionId: normalizeOptionalText(formData.get("collectionId")),
    name: String(formData.get("name") ?? ""),
    slug: slugify(String(formData.get("slug") ?? formData.get("name") ?? "")),
    shortDescription: String(formData.get("shortDescription") ?? ""),
    fullDescription: String(formData.get("fullDescription") ?? ""),
    brandName: String(formData.get("brandName") ?? "Trazaje"),
    status: String(formData.get("status") ?? "draft") as (typeof PRODUCT_STATUS_VALUES)[number],
    isFeatured: parseBoolean(formData, "isFeatured"),
    basePrice: String(formData.get("basePrice") ?? "0"),
    leadTimeDays: parseInteger(formData.get("leadTimeDays"), 0),
    allowCustomName: parseBoolean(formData, "allowCustomName"),
    customNameExtraPrice: String(formData.get("customNameExtraPrice") ?? "0"),
    whatsappVisible: parseBoolean(formData, "whatsappVisible"),
    seoTitle: String(formData.get("seoTitle") ?? ""),
    seoDescription: String(formData.get("seoDescription") ?? ""),
  });
}

function buildProductRelationPayload(productName: string, formData: FormData) {
  const variants = parseJsonField(formData.get("variantsJson"), VARIANTS_SCHEMA);
  const images = parseJsonField(formData.get("imagesJson"), IMAGES_SCHEMA);
  const documents = parseJsonField(formData.get("documentsJson"), DOCUMENTS_SCHEMA);

  const normalizedImages = images.map((image, index) => ({
    image_url: image.imageUrl,
    s3_key: image.s3Key,
    alt_text: image.altText || `${productName} ${index + 1}`,
    is_primary: image.isPrimary,
    sort_order: image.sortOrder,
  }));

  const normalizedDocuments = documents.map((document) => ({
    document_type: document.documentType,
    title: document.title,
    file_url: document.fileUrl,
    s3_key: document.s3Key,
    mime_type: document.mimeType || "application/pdf",
  }));

  return {
    variants,
    images: normalizedImages,
    documents: normalizedDocuments,
  };
}

function revalidateAdminCatalogPaths() {
  revalidatePath("/admin");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/collections");
  revalidatePath("/admin/products");
  revalidatePath("/admin/whatsapp-intents");
}

export async function createCategoryAction(formData: FormData) {
  await ensureAdmin();

  try {
    const input = buildCategoryInput(formData);

    await prisma.categories.create({
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description || null,
        cover_image_url: input.coverImageUrl || null,
        sort_order: input.sortOrder,
        is_active: input.isActive,
      },
    });

    revalidateAdminCatalogPaths();
    redirectWithMessage("/admin/categories", "success", "Categoria creada correctamente.");
  } catch (error) {
    redirectWithMessage(
      "/admin/categories",
      "error",
      getActionErrorMessage(error, "No fue posible crear la categoria."),
    );
  }
}

export async function updateCategoryAction(formData: FormData) {
  await ensureAdmin();

  try {
    const categoryId = z.string().uuid().parse(String(formData.get("id") ?? ""));
    const input = buildCategoryInput(formData);

    await prisma.categories.update({
      where: {
        id: categoryId,
      },
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description || null,
        cover_image_url: input.coverImageUrl || null,
        sort_order: input.sortOrder,
        is_active: input.isActive,
      },
    });

    revalidateAdminCatalogPaths();
    redirectWithMessage("/admin/categories", "success", "Categoria actualizada correctamente.");
  } catch (error) {
    redirectWithMessage(
      "/admin/categories",
      "error",
      getActionErrorMessage(error, "No fue posible actualizar la categoria."),
    );
  }
}

export async function deleteCategoryAction(formData: FormData) {
  await ensureAdmin();

  try {
    const categoryId = z.string().uuid().parse(String(formData.get("id") ?? ""));

    await prisma.categories.delete({
      where: {
        id: categoryId,
      },
    });

    revalidateAdminCatalogPaths();
    redirectWithMessage("/admin/categories", "success", "Categoria eliminada correctamente.");
  } catch (error) {
    redirectWithMessage(
      "/admin/categories",
      "error",
      getActionErrorMessage(error, "No fue posible eliminar la categoria."),
    );
  }
}

export async function createCollectionAction(formData: FormData) {
  await ensureAdmin();

  try {
    const input = buildCollectionInput(formData);

    await prisma.collections.create({
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description || null,
        season: input.season || null,
        start_date: parseDateField(input.startDate),
        end_date: parseDateField(input.endDate),
        is_limited: input.isLimited,
        is_active: input.isActive,
      },
    });

    revalidateAdminCatalogPaths();
    redirectWithMessage("/admin/collections", "success", "Coleccion creada correctamente.");
  } catch (error) {
    redirectWithMessage(
      "/admin/collections",
      "error",
      getActionErrorMessage(error, "No fue posible crear la coleccion."),
    );
  }
}

export async function updateCollectionAction(formData: FormData) {
  await ensureAdmin();

  try {
    const collectionId = z.string().uuid().parse(String(formData.get("id") ?? ""));
    const input = buildCollectionInput(formData);

    await prisma.collections.update({
      where: {
        id: collectionId,
      },
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description || null,
        season: input.season || null,
        start_date: parseDateField(input.startDate),
        end_date: parseDateField(input.endDate),
        is_limited: input.isLimited,
        is_active: input.isActive,
      },
    });

    revalidateAdminCatalogPaths();
    redirectWithMessage("/admin/collections", "success", "Coleccion actualizada correctamente.");
  } catch (error) {
    redirectWithMessage(
      "/admin/collections",
      "error",
      getActionErrorMessage(error, "No fue posible actualizar la coleccion."),
    );
  }
}

export async function deleteCollectionAction(formData: FormData) {
  await ensureAdmin();

  try {
    const collectionId = z.string().uuid().parse(String(formData.get("id") ?? ""));

    await prisma.collections.delete({
      where: {
        id: collectionId,
      },
    });

    revalidateAdminCatalogPaths();
    redirectWithMessage("/admin/collections", "success", "Coleccion eliminada correctamente.");
  } catch (error) {
    redirectWithMessage(
      "/admin/collections",
      "error",
      getActionErrorMessage(error, "No fue posible eliminar la coleccion."),
    );
  }
}

async function upsertProductRelations(args: {
  db: Prisma.TransactionClient;
  productId: string;
  variants: z.infer<typeof VARIANTS_SCHEMA>;
  images: Array<{
    image_url: string;
    s3_key: string;
    alt_text: string;
    is_primary: boolean;
    sort_order: number;
  }>;
  documents: Array<{
    document_type: string;
    title: string;
    file_url: string;
    s3_key: string;
    mime_type: string;
  }>;
}) {
  const existingVariantIds = args.variants
    .map((variant) => variant.id)
    .filter((value): value is string => Boolean(value));

  await args.db.product_images.deleteMany({
    where: {
      product_id: args.productId,
    },
  });

  await args.db.product_documents.deleteMany({
    where: {
      product_id: args.productId,
    },
  });

  await args.db.product_variants.deleteMany({
    where: {
      product_id: args.productId,
      ...(existingVariantIds.length > 0
        ? {
            id: {
              notIn: existingVariantIds,
            },
          }
        : {}),
    },
  });

  for (const variant of args.variants) {
    const variantData = {
      sku: variant.sku,
      size: variant.size || null,
      color: variant.color || null,
      material: variant.material || null,
      price: parseMoney(variant.price),
      stock: variant.stock,
      is_active: variant.isActive,
      };

    if (variant.id) {
      await args.db.product_variants.update({
        where: {
          id: variant.id,
        },
        data: variantData,
      });
    } else {
      await args.db.product_variants.create({
        data: {
          product_id: args.productId,
          ...variantData,
        },
      });
    }
  }

  if (args.images.length > 0) {
    await args.db.product_images.createMany({
      data: args.images.map((image) => ({
        product_id: args.productId,
        ...image,
      })),
    });
  }

  if (args.documents.length > 0) {
    await args.db.product_documents.createMany({
      data: args.documents.map((document) => ({
        product_id: args.productId,
        ...document,
      })),
    });
  }
}

export async function createProductAction(formData: FormData) {
  const session = await ensureAdmin();

  try {
    const input = buildProductInput(formData);
    const relations = buildProductRelationPayload(input.name, formData);

    const createdProduct = await prisma.$transaction(async (tx) => {
      const product = await tx.products.create({
        data: {
          category_id: input.categoryId,
          collection_id: input.collectionId,
          created_by: session.user.id,
          name: input.name,
          slug: input.slug,
          short_description: input.shortDescription || null,
          full_description: input.fullDescription || null,
          brand_name: input.brandName,
          status: input.status,
          is_featured: input.isFeatured,
          base_price: parseMoney(input.basePrice),
          lead_time_days: input.leadTimeDays,
          allow_custom_name: input.allowCustomName,
          custom_name_extra_price: parseMoney(input.customNameExtraPrice),
          whatsapp_visible: input.whatsappVisible,
          seo_title: input.seoTitle || null,
          seo_description: input.seoDescription || null,
        },
      });

      await upsertProductRelations({
        db: tx,
        productId: product.id,
        variants: relations.variants,
        images: relations.images,
        documents: relations.documents,
      });

      return product;
    });

    revalidateAdminCatalogPaths();
    revalidatePath(`/admin/products/${createdProduct.id}/edit`);
    redirectWithMessage(
      `/admin/products/${createdProduct.id}/edit`,
      "success",
      "Producto creado correctamente.",
    );
  } catch (error) {
    redirectWithMessage(
      "/admin/products/new",
      "error",
      getActionErrorMessage(error, "No fue posible crear el producto."),
    );
  }
}

export async function updateProductAction(formData: FormData) {
  await ensureAdmin();

  try {
    const productId = z.string().uuid().parse(String(formData.get("id") ?? ""));
    const input = buildProductInput(formData);
    const relations = buildProductRelationPayload(input.name, formData);

    await prisma.$transaction(async (tx) => {
      await tx.products.update({
        where: {
          id: productId,
        },
        data: {
          category_id: input.categoryId,
          collection_id: input.collectionId,
          name: input.name,
          slug: input.slug,
          short_description: input.shortDescription || null,
          full_description: input.fullDescription || null,
          brand_name: input.brandName,
          status: input.status,
          is_featured: input.isFeatured,
          base_price: parseMoney(input.basePrice),
          lead_time_days: input.leadTimeDays,
          allow_custom_name: input.allowCustomName,
          custom_name_extra_price: parseMoney(input.customNameExtraPrice),
          whatsapp_visible: input.whatsappVisible,
          seo_title: input.seoTitle || null,
          seo_description: input.seoDescription || null,
        },
      });

      await upsertProductRelations({
        db: tx,
        productId,
        variants: relations.variants,
        images: relations.images,
        documents: relations.documents,
      });
    });

    revalidateAdminCatalogPaths();
    revalidatePath(`/admin/products/${productId}/edit`);
    redirectWithMessage(
      `/admin/products/${productId}/edit`,
      "success",
      "Producto actualizado correctamente.",
    );
  } catch (error) {
    const productId = String(formData.get("id") ?? "");
    const fallbackPath = productId ? `/admin/products/${productId}/edit` : "/admin/products";
    redirectWithMessage(
      fallbackPath,
      "error",
      getActionErrorMessage(error, "No fue posible actualizar el producto."),
    );
  }
}

export async function deleteProductAction(formData: FormData) {
  await ensureAdmin();

  try {
    const productId = z.string().uuid().parse(String(formData.get("id") ?? ""));

    await prisma.products.delete({
      where: {
        id: productId,
      },
    });

    revalidateAdminCatalogPaths();
    redirectWithMessage("/admin/products", "success", "Producto eliminado correctamente.");
  } catch (error) {
    redirectWithMessage(
      "/admin/products",
      "error",
      getActionErrorMessage(error, "No fue posible eliminar el producto."),
    );
  }
}

export async function updateWhatsappIntentAction(formData: FormData) {
  await ensureAdmin();

  try {
    const intentId = z.string().uuid().parse(String(formData.get("id") ?? ""));
    const status = z
      .enum(["pending", "sent", "completed", "cancelled"])
      .parse(String(formData.get("status") ?? "pending"));
    const notes = normalizeOptionalText(formData.get("notes"));

    await prisma.whatsapp_checkout_intents.update({
      where: {
        id: intentId,
      },
      data: {
        status,
        notes,
        sent_at: status === "sent" || status === "completed" ? new Date() : null,
      },
    });

    revalidatePath("/admin/whatsapp-intents");
    revalidatePath("/admin");
    redirectWithMessage(
      "/admin/whatsapp-intents",
      "success",
      "Intent de WhatsApp actualizado correctamente.",
    );
  } catch (error) {
    redirectWithMessage(
      "/admin/whatsapp-intents",
      "error",
      getActionErrorMessage(error, "No fue posible actualizar el intent."),
    );
  }
}
