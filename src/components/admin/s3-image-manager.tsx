"use client";

import { useEffect, useState, useTransition } from "react";

type S3AssetFile = {
  key: string;
  size: number;
  lastModified: string | null;
  previewUrl: string;
  publicUrl: string;
  isPdf: boolean;
};

type FolderState = {
  siteImages: S3AssetFile[];
  catalogImages: S3AssetFile[];
  pdfs: S3AssetFile[];
};

type LoadState = {
  configured: boolean;
  folders: FolderState;
  message?: string;
};

const EMPTY_FOLDERS: FolderState = {
  siteImages: [],
  catalogImages: [],
  pdfs: [],
};

function FolderSection(props: {
  title: string;
  description: string;
  emptyMessage: string;
  files: S3AssetFile[];
}) {
  return (
    <section className="rounded-[1.5rem] border border-stone-200 bg-stone-50 p-5">
      <div className="flex flex-col gap-2">
        <h3 className="text-lg font-semibold text-stone-900">{props.title}</h3>
        <p className="text-sm leading-7 text-stone-600">{props.description}</p>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {props.files.map((file) => (
          <article
            key={file.key}
            className="overflow-hidden rounded-[1.4rem] border border-stone-200 bg-white"
          >
            {file.isPdf ? (
              <div className="flex h-48 items-center justify-center bg-stone-100 px-4 text-center text-sm font-medium text-stone-600">
                Vista previa de PDF
              </div>
            ) : (
              <img
                src={file.previewUrl}
                alt={file.key}
                className="h-48 w-full object-cover"
              />
            )}

            <div className="space-y-2 p-4 text-sm text-stone-700">
              <p className="break-all font-medium text-stone-900">{file.key}</p>
              <p>Tamano: {(file.size / 1024 / 1024).toFixed(2)} MB</p>
              <p>
                Subida:{" "}
                {file.lastModified
                  ? new Date(file.lastModified).toLocaleString("es-CO")
                  : "No disponible"}
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <a
                  href={file.publicUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full bg-stone-900 px-3 py-2 text-xs font-medium text-white transition hover:bg-stone-700"
                >
                  Abrir URL publica
                </a>
                <a
                  href={file.previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-stone-300 px-3 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50"
                >
                  Abrir vista previa
                </a>
              </div>
            </div>
          </article>
        ))}

        {props.files.length === 0 && (
          <div className="rounded-[1.4rem] border border-dashed border-stone-300 bg-white p-6 text-sm leading-7 text-stone-600">
            {props.emptyMessage}
          </div>
        )}
      </div>
    </section>
  );
}

export function S3ImageManager() {
  const [loadState, setLoadState] = useState<LoadState>({
    configured: false,
    folders: EMPTY_FOLDERS,
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function loadAssets() {
    const response = await fetch("/api/admin/s3-images", {
      method: "GET",
      cache: "no-store",
    });

    const payload = (await response.json()) as {
      configured?: boolean;
      folders?: FolderState;
      message?: string;
      error?: string;
    };

    if (!response.ok) {
      setErrorMessage(payload.error ?? "No fue posible cargar el modulo S3.");
      return;
    }

    setErrorMessage(null);
    setLoadState({
      configured: Boolean(payload.configured),
      folders: payload.folders ?? EMPTY_FOLDERS,
      message: payload.message,
    });
  }

  useEffect(() => {
    startTransition(() => {
      void loadAssets();
    });
  }, []);

  return (
    <section className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-stone-500">
            S3 admin
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-stone-900">
            Assets publicos del sitio en Amazon S3
          </h2>
        </div>
        <span className="rounded-full bg-stone-100 px-4 py-2 text-sm text-stone-700">
          {loadState.configured ? "S3 configurado" : "S3 pendiente"}
        </span>
      </div>

      <p className="mt-4 text-sm leading-7 text-stone-600">
        Este panel ya no sube archivos. Ahora funciona como visor de las carpetas
        publicas definidas en AWS para catalogo, imagenes del sitio y PDFs.
      </p>

      <div className="mt-4 rounded-[1.4rem] border border-stone-200 bg-stone-50 p-5 text-sm leading-7 text-stone-700">
        <p>Rutas observadas por este panel:</p>
        <ul className="mt-2 list-disc pl-5">
          <li>`public/images/site/`</li>
          <li>`public/images/catalog/`</li>
          <li>`public/pdfs/`</li>
        </ul>
        <p className="mt-3">
          Si subes archivos manualmente fuera de esas rutas, no apareceran aqui.
        </p>
        <p className="mt-2">
          Recomendacion: mantener las imagenes en 12 MB o menos para un flujo web
          razonable. Si pesan mas, conviene comprimirlas antes de publicarlas.
        </p>
      </div>

      {errorMessage && (
        <p className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      {!loadState.configured && (
        <div className="mt-6 rounded-[1.4rem] border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-900">
          {loadState.message ??
            "Completa AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION y AWS_BUCKET para activar este modulo."}
        </div>
      )}

      <div className="mt-6">
        <button
          type="button"
          onClick={() => startTransition(() => void loadAssets())}
          className="rounded-full border border-stone-300 px-5 py-3 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
        >
          {isPending ? "Recargando..." : "Recargar listado"}
        </button>
      </div>

      <div className="mt-8 grid gap-5">
        <FolderSection
          title="Imagenes del sitio"
          description="Assets visuales generales del frontend como banners, hero images y recursos publicos."
          emptyMessage="Aun no hay imagenes en `public/images/site/`."
          files={loadState.folders.siteImages}
        />

        <FolderSection
          title="Imagenes del catalogo"
          description="Imagenes que luego vincularemos a productos, variantes y colecciones del catalogo."
          emptyMessage="Aun no hay imagenes en `public/images/catalog/`."
          files={loadState.folders.catalogImages}
        />

        <FolderSection
          title="PDFs publicos"
          description="Documentos publicos visibles en linea desde la web, como catalogos o guias."
          emptyMessage="Aun no hay archivos en `public/pdfs/`."
          files={loadState.folders.pdfs}
        />
      </div>
    </section>
  );
}
