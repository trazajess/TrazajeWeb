"use client";

import { useEffect, useState } from "react";

type CatalogOption = {
  id: string;
  name: string;
  slug: string;
};

type VariantInput = {
  id?: string;
  sku: string;
  size: string;
  color: string;
  material: string;
  price: string;
  stock: number;
  isActive: boolean;
};

type SelectedImage = {
  s3Key: string;
  imageUrl: string;
  altText: string;
  isPrimary: boolean;
  sortOrder: number;
};

type SelectedDocument = {
  s3Key: string;
  fileUrl: string;
  title: string;
  documentType: string;
  mimeType: string;
};

type AssetFile = {
  key: string;
  size: number;
  lastModified: string | null;
  previewUrl: string;
  publicUrl: string;
  isPdf: boolean;
};

type AssetResponse = {
  configured?: boolean;
  folders?: {
    siteImages: AssetFile[];
    catalogImages: AssetFile[];
    pdfs: AssetFile[];
  };
  error?: string;
};

type ProductFormProps = {
  title: string;
  description: string;
  submitLabel: string;
  action: (formData: FormData) => void | Promise<void>;
  categories: CatalogOption[];
  collections: CatalogOption[];
  initialProduct?: {
    id: string;
    categoryId: string;
    collectionId: string | null;
    name: string;
    slug: string;
    shortDescription: string;
    fullDescription: string;
    brandName: string;
    status: string;
    isFeatured: boolean;
    basePrice: string;
    leadTimeDays: number;
    allowCustomName: boolean;
    customNameExtraPrice: string;
    whatsappVisible: boolean;
    seoTitle: string;
    seoDescription: string;
    variants: VariantInput[];
    images: SelectedImage[];
    documents: SelectedDocument[];
  };
};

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

function getDefaultVariant(): VariantInput {
  return {
    sku: "",
    size: "",
    color: "",
    material: "",
    price: "0",
    stock: 0,
    isActive: true,
  };
}

function getFileNameFromKey(key: string) {
  const value = key.split("/").pop() ?? key;
  return value.replace(/\.[^.]+$/, "");
}

export function ProductForm(props: ProductFormProps) {
  const [variants, setVariants] = useState<VariantInput[]>(
    props.initialProduct?.variants.length
      ? props.initialProduct.variants
      : [getDefaultVariant()],
  );
  const [selectedImages, setSelectedImages] = useState<SelectedImage[]>(
    props.initialProduct?.images ?? [],
  );
  const [selectedDocuments, setSelectedDocuments] = useState<SelectedDocument[]>(
    props.initialProduct?.documents ?? [],
  );
  const [slug, setSlug] = useState(props.initialProduct?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(props.initialProduct?.slug));
  const [assets, setAssets] = useState<AssetResponse["folders"]>({
    siteImages: [],
    catalogImages: [],
    pdfs: [],
  });
  const [assetError, setAssetError] = useState<string | null>(null);

  useEffect(() => {
    async function loadAssets() {
      const response = await fetch("/api/admin/s3-images", {
        cache: "no-store",
      });

      const payload = (await response.json()) as AssetResponse;

      if (!response.ok) {
        setAssetError(payload.error ?? "No fue posible cargar los assets de S3.");
        return;
      }

      setAssets(
        payload.folders ?? {
          siteImages: [],
          catalogImages: [],
          pdfs: [],
        },
      );
    }

    void loadAssets();
  }, []);

  function handleNameChange(value: string) {
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  }

  function updateVariant(index: number, patch: Partial<VariantInput>) {
    setVariants((current) =>
      current.map((variant, variantIndex) =>
        variantIndex === index ? { ...variant, ...patch } : variant,
      ),
    );
  }

  function removeVariant(index: number) {
    setVariants((current) =>
      current.length === 1 ? current : current.filter((_, currentIndex) => currentIndex !== index),
    );
  }

  function toggleImage(file: AssetFile, productName: string) {
    setSelectedImages((current) => {
      const exists = current.some((image) => image.s3Key === file.key);

      if (exists) {
        const next = current.filter((image) => image.s3Key !== file.key);
        if (next.length > 0 && !next.some((image) => image.isPrimary)) {
          next[0] = { ...next[0], isPrimary: true };
        }

        return next.map((image, index) => ({
          ...image,
          sortOrder: index,
        }));
      }

      const nextImage: SelectedImage = {
        s3Key: file.key,
        imageUrl: file.publicUrl,
        altText: productName ? `${productName}` : getFileNameFromKey(file.key),
        isPrimary: current.length === 0,
        sortOrder: current.length,
      };

      return [...current, nextImage];
    });
  }

  function setPrimaryImage(s3Key: string) {
    setSelectedImages((current) =>
      current.map((image) => ({
        ...image,
        isPrimary: image.s3Key === s3Key,
      })),
    );
  }

  function updateImageAltText(s3Key: string, altText: string) {
    setSelectedImages((current) =>
      current.map((image) =>
        image.s3Key === s3Key ? { ...image, altText } : image,
      ),
    );
  }

  function toggleDocument(file: AssetFile) {
    setSelectedDocuments((current) => {
      const exists = current.some((document) => document.s3Key === file.key);

      if (exists) {
        return current.filter((document) => document.s3Key !== file.key);
      }

      return [
        ...current,
        {
          s3Key: file.key,
          fileUrl: file.publicUrl,
          title: getFileNameFromKey(file.key),
          documentType: "catalog",
          mimeType: "application/pdf",
        },
      ];
    });
  }

  function updateDocument(
    s3Key: string,
    patch: Partial<SelectedDocument>,
  ) {
    setSelectedDocuments((current) =>
      current.map((document) =>
        document.s3Key === s3Key ? { ...document, ...patch } : document,
      ),
    );
  }

  const selectedImageMap = new Set(selectedImages.map((image) => image.s3Key));
  const selectedDocumentMap = new Set(selectedDocuments.map((document) => document.s3Key));
  const productName = props.initialProduct?.name ?? "";

  return (
    <form action={props.action} className="flex flex-col gap-6">
      {props.initialProduct?.id ? (
        <input type="hidden" name="id" value={props.initialProduct.id} />
      ) : null}

      <input
        type="hidden"
        name="variantsJson"
        value={JSON.stringify(variants)}
        readOnly
      />
      <input
        type="hidden"
        name="imagesJson"
        value={JSON.stringify(selectedImages)}
        readOnly
      />
      <input
        type="hidden"
        name="documentsJson"
        value={JSON.stringify(selectedDocuments)}
        readOnly
      />

      <section className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm">
        <p className="text-sm uppercase tracking-[0.2em] text-amber-700">
          Producto
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-stone-900">
          {props.title}
        </h1>
        <p className="mt-3 text-sm leading-7 text-stone-600">{props.description}</p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm text-stone-700">
            Nombre
            <input
              name="name"
              defaultValue={props.initialProduct?.name ?? ""}
              required
              onChange={(event) => handleNameChange(event.target.value)}
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-stone-700">
            Slug
            <input
              name="slug"
              value={slug}
              onChange={(event) => {
                setSlugTouched(true);
                setSlug(event.target.value);
              }}
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-stone-700">
            Categoria
            <select
              name="categoryId"
              defaultValue={props.initialProduct?.categoryId ?? props.categories[0]?.id}
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            >
              {props.categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm text-stone-700">
            Coleccion
            <select
              name="collectionId"
              defaultValue={props.initialProduct?.collectionId ?? ""}
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            >
              <option value="">Sin coleccion</option>
              {props.collections.map((collection) => (
                <option key={collection.id} value={collection.id}>
                  {collection.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm text-stone-700">
            Marca
            <input
              name="brandName"
              defaultValue={props.initialProduct?.brandName ?? "Trazaje"}
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-stone-700">
            Estado
            <select
              name="status"
              defaultValue={props.initialProduct?.status ?? "draft"}
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            >
              <option value="draft">draft</option>
              <option value="published">published</option>
              <option value="archived">archived</option>
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm text-stone-700">
            Precio base
            <input
              name="basePrice"
              type="number"
              step="0.01"
              min="0"
              defaultValue={props.initialProduct?.basePrice ?? "0"}
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-stone-700">
            Dias de entrega
            <input
              name="leadTimeDays"
              type="number"
              min={0}
              defaultValue={props.initialProduct?.leadTimeDays ?? 0}
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-stone-700">
            Extra por nombre personalizado
            <input
              name="customNameExtraPrice"
              type="number"
              step="0.01"
              min="0"
              defaultValue={props.initialProduct?.customNameExtraPrice ?? "0"}
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>

          <div className="grid gap-3 md:col-span-2 md:grid-cols-3">
            <label className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700">
              <input
                type="checkbox"
                name="isFeatured"
                defaultChecked={props.initialProduct?.isFeatured ?? false}
                className="h-4 w-4"
              />
              Producto destacado
            </label>

            <label className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700">
              <input
                type="checkbox"
                name="allowCustomName"
                defaultChecked={props.initialProduct?.allowCustomName ?? false}
                className="h-4 w-4"
              />
              Permite nombre personalizado
            </label>

            <label className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700">
              <input
                type="checkbox"
                name="whatsappVisible"
                defaultChecked={props.initialProduct?.whatsappVisible ?? true}
                className="h-4 w-4"
              />
              Visible en WhatsApp
            </label>
          </div>

          <label className="flex flex-col gap-2 text-sm text-stone-700 md:col-span-2">
            Descripcion corta
            <textarea
              name="shortDescription"
              rows={2}
              defaultValue={props.initialProduct?.shortDescription ?? ""}
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-stone-700 md:col-span-2">
            Descripcion completa
            <textarea
              name="fullDescription"
              rows={5}
              defaultValue={props.initialProduct?.fullDescription ?? ""}
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-stone-700">
            SEO title
            <input
              name="seoTitle"
              defaultValue={props.initialProduct?.seoTitle ?? ""}
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-stone-700">
            SEO description
            <input
              name="seoDescription"
              defaultValue={props.initialProduct?.seoDescription ?? ""}
              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
            />
          </label>
        </div>
      </section>

      <section className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-stone-900">Variantes e inventario</h2>
            <p className="mt-2 text-sm leading-7 text-stone-600">
              Define SKU, tallas, colores, material, precio y stock por variante.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setVariants((current) => [...current, getDefaultVariant()])}
            className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
          >
            Agregar variante
          </button>
        </div>

        <div className="mt-5 grid gap-4">
          {variants.map((variant, index) => (
            <article
              key={variant.id ?? `variant-${index}`}
              className="rounded-[1.5rem] border border-stone-200 bg-stone-50 p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-stone-900">
                  Variante {index + 1}
                </h3>
                <button
                  type="button"
                  onClick={() => removeVariant(index)}
                  className="rounded-full border border-red-200 px-3 py-2 text-xs font-medium text-red-700 transition hover:bg-red-50"
                >
                  Eliminar
                </button>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <label className="flex flex-col gap-2 text-sm text-stone-700">
                  SKU
                  <input
                    value={variant.sku}
                    onChange={(event) => updateVariant(index, { sku: event.target.value })}
                    className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                  />
                </label>

                <label className="flex flex-col gap-2 text-sm text-stone-700">
                  Talla
                  <input
                    value={variant.size}
                    onChange={(event) => updateVariant(index, { size: event.target.value })}
                    className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                  />
                </label>

                <label className="flex flex-col gap-2 text-sm text-stone-700">
                  Color
                  <input
                    value={variant.color}
                    onChange={(event) => updateVariant(index, { color: event.target.value })}
                    className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                  />
                </label>

                <label className="flex flex-col gap-2 text-sm text-stone-700">
                  Material
                  <input
                    value={variant.material}
                    onChange={(event) => updateVariant(index, { material: event.target.value })}
                    className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                  />
                </label>

                <label className="flex flex-col gap-2 text-sm text-stone-700">
                  Precio
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={variant.price}
                    onChange={(event) => updateVariant(index, { price: event.target.value })}
                    className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                  />
                </label>

                <label className="flex flex-col gap-2 text-sm text-stone-700">
                  Stock
                  <input
                    type="number"
                    min={0}
                    value={variant.stock}
                    onChange={(event) =>
                      updateVariant(index, { stock: Number.parseInt(event.target.value || "0", 10) || 0 })
                    }
                    className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                  />
                </label>

                <label className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 xl:col-span-3">
                  <input
                    type="checkbox"
                    checked={variant.isActive}
                    onChange={(event) => updateVariant(index, { isActive: event.target.checked })}
                    className="h-4 w-4"
                  />
                  Variante activa
                </label>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-stone-900">Assets desde S3</h2>
        <p className="mt-2 text-sm leading-7 text-stone-600">
          Selecciona solo archivos ya cargados en `public/images/catalog/` y `public/pdfs/`.
        </p>

        {assetError ? (
          <p className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {assetError}
          </p>
        ) : null}

        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <div className="rounded-[1.5rem] border border-stone-200 bg-stone-50 p-5">
            <h3 className="text-lg font-semibold text-stone-900">Imagenes del catalogo</h3>
            <p className="mt-2 text-sm leading-7 text-stone-600">
              Marca las imagenes que quieres asociar al producto y define una como
              principal.
            </p>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {assets?.catalogImages.map((file) => {
                const checked = selectedImageMap.has(file.key);
                const selected = selectedImages.find((image) => image.s3Key === file.key);

                return (
                  <article
                    key={file.key}
                    className={`overflow-hidden rounded-[1.4rem] border ${
                      checked ? "border-stone-900" : "border-stone-200"
                    } bg-white`}
                  >
                    <img
                      src={file.previewUrl}
                      alt={file.key}
                      className="h-40 w-full object-cover"
                    />
                    <div className="space-y-3 p-4">
                      <label className="flex items-center gap-3 text-sm text-stone-700">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            toggleImage(
                              file,
                              props.initialProduct?.name ?? productName,
                            )
                          }
                          className="h-4 w-4"
                        />
                        Seleccionar
                      </label>
                      <p className="break-all text-xs text-stone-500">{file.key}</p>

                      {selected ? (
                        <>
                          <label className="flex items-center gap-3 text-sm text-stone-700">
                            <input
                              type="radio"
                              name="primaryImage"
                              checked={selected.isPrimary}
                              onChange={() => setPrimaryImage(file.key)}
                              className="h-4 w-4"
                            />
                            Imagen primaria
                          </label>
                          <label className="flex flex-col gap-2 text-sm text-stone-700">
                            Alt text
                            <input
                              value={selected.altText}
                              onChange={(event) =>
                                updateImageAltText(file.key, event.target.value)
                              }
                              className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                            />
                          </label>
                        </>
                      ) : null}
                    </div>
                  </article>
                );
              })}

              {assets?.catalogImages.length === 0 ? (
                <div className="rounded-[1.4rem] border border-dashed border-stone-300 bg-white p-6 text-sm leading-7 text-stone-600">
                  Aun no hay imagenes disponibles en `public/images/catalog/`.
                </div>
              ) : null}
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-stone-200 bg-stone-50 p-5">
            <h3 className="text-lg font-semibold text-stone-900">PDFs publicos</h3>
            <p className="mt-2 text-sm leading-7 text-stone-600">
              Asocia documentos visibles en linea como catalogos, guias o fichas
              tecnicas.
            </p>

            <div className="mt-4 grid gap-4">
              {assets?.pdfs.map((file) => {
                const checked = selectedDocumentMap.has(file.key);
                const selected = selectedDocuments.find((document) => document.s3Key === file.key);

                return (
                  <article
                    key={file.key}
                    className={`rounded-[1.4rem] border ${
                      checked ? "border-stone-900" : "border-stone-200"
                    } bg-white p-4`}
                  >
                    <label className="flex items-center gap-3 text-sm text-stone-700">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleDocument(file)}
                        className="h-4 w-4"
                      />
                      Seleccionar documento
                    </label>
                    <p className="mt-3 break-all text-xs text-stone-500">{file.key}</p>

                    {selected ? (
                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        <label className="flex flex-col gap-2 text-sm text-stone-700">
                          Titulo
                          <input
                            value={selected.title}
                            onChange={(event) =>
                              updateDocument(file.key, { title: event.target.value })
                            }
                            className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                          />
                        </label>
                        <label className="flex flex-col gap-2 text-sm text-stone-700">
                          Tipo de documento
                          <input
                            value={selected.documentType}
                            onChange={(event) =>
                              updateDocument(file.key, {
                                documentType: event.target.value,
                              })
                            }
                            className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                          />
                        </label>
                      </div>
                    ) : null}
                  </article>
                );
              })}

              {assets?.pdfs.length === 0 ? (
                <div className="rounded-[1.4rem] border border-dashed border-stone-300 bg-white p-6 text-sm leading-7 text-stone-600">
                  Aun no hay PDFs disponibles en `public/pdfs/`.
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          className="rounded-full bg-stone-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-stone-700"
        >
          {props.submitLabel}
        </button>
      </div>
    </form>
  );
}
