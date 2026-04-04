import Link from "next/link";

type AdminPageHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
};

export function AdminPageHeader(props: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="text-sm uppercase tracking-[0.2em] text-amber-700">
          {props.eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-stone-900">
          {props.title}
        </h1>
        <p className="mt-3 text-sm leading-7 text-stone-600">{props.description}</p>
      </div>

      {props.actionHref && props.actionLabel ? (
        <Link
          href={props.actionHref}
          className="rounded-full bg-stone-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-stone-700"
        >
          {props.actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
