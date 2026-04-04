import { updateWhatsappIntentAction } from "@/app/admin/actions";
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

export default async function AdminWhatsappIntentsPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const params = (await searchParams) ?? {};
  const kind = typeof params.kind === "string" ? params.kind : null;
  const message = typeof params.message === "string" ? params.message : null;

  const intents = await prisma.whatsapp_checkout_intents.findMany({
    orderBy: {
      created_at: "desc",
    },
    include: {
      users: true,
      carts: true,
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow="Operaciones"
        title="WhatsApp checkout intents"
        description="Revisa las intenciones de compra enviadas por WhatsApp y actualiza manualmente su estado cuando se confirme o cancele el pedido."
      />

      <AdminNotice kind={kind} message={message} />

      <section className="grid gap-4">
        {intents.map((intent) => (
          <article
            key={intent.id}
            className="rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium uppercase text-stone-700">
                    {intent.status}
                  </span>
                  <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700">
                    {formatMoney(intent.total_amount)}
                  </span>
                </div>

                <h2 className="mt-3 text-2xl font-semibold text-stone-900">
                  {intent.customer_name}
                </h2>
                <p className="mt-2 text-sm text-stone-600">
                  Telefono: {intent.customer_phone}
                </p>
                <p className="mt-1 text-sm text-stone-600">
                  Ciudad: {intent.customer_city ?? "No registrada"}
                </p>
                <p className="mt-1 text-sm text-stone-600">
                  Instagram: {intent.instagram_username ?? "No registrado"}
                </p>
                <p className="mt-1 text-sm text-stone-600">
                  Usuario autenticado: {intent.users?.email ?? "Compra como invitado"}
                </p>
                <p className="mt-1 text-sm text-stone-600">
                  Numero destino: {intent.whatsapp_number_target}
                </p>
                <p className="mt-3 text-sm leading-7 text-stone-600">
                  {intent.message_text}
                </p>
              </div>

              <div className="w-full max-w-xl rounded-[1.5rem] border border-stone-200 bg-stone-50 p-5">
                <p className="text-sm text-stone-500">
                  Cart ID: <span className="font-medium text-stone-700">{intent.cart_id}</span>
                </p>
                <p className="mt-1 text-sm text-stone-500">
                  Creado:{" "}
                  <span className="font-medium text-stone-700">
                    {new Date(intent.created_at).toLocaleString("es-CO")}
                  </span>
                </p>
                <p className="mt-1 text-sm text-stone-500">
                  Enviado:{" "}
                  <span className="font-medium text-stone-700">
                    {intent.sent_at
                      ? new Date(intent.sent_at).toLocaleString("es-CO")
                      : "No marcado"}
                  </span>
                </p>

                <form action={updateWhatsappIntentAction} className="mt-5 grid gap-4">
                  <input type="hidden" name="id" value={intent.id} />

                  <label className="flex flex-col gap-2 text-sm text-stone-700">
                    Estado
                    <select
                      name="status"
                      defaultValue={intent.status}
                      className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                    >
                      <option value="pending">pending</option>
                      <option value="sent">sent</option>
                      <option value="completed">completed</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-2 text-sm text-stone-700">
                    Notas internas
                    <textarea
                      name="notes"
                      rows={4}
                      defaultValue={intent.notes ?? ""}
                      className="rounded-2xl border border-stone-300 px-4 py-3 text-stone-900"
                    />
                  </label>

                  <button
                    type="submit"
                    className="rounded-full bg-stone-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-stone-700"
                  >
                    Guardar intent
                  </button>
                </form>
              </div>
            </div>
          </article>
        ))}

        {intents.length === 0 ? (
          <div className="rounded-[1.8rem] border border-dashed border-stone-300 bg-white p-8 text-sm leading-7 text-stone-600 shadow-sm">
            Aun no hay intents de checkout por WhatsApp registrados.
          </div>
        ) : null}
      </section>
    </div>
  );
}
