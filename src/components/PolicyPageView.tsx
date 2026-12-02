import { getContentBlock } from "@/lib/settings";

export async function PolicyPageView({
  contentKey,
  fallbackTitle,
}: {
  contentKey: string;
  fallbackTitle: string;
}) {
  const block = await getContentBlock(contentKey);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <p className="text-xs font-semibold tracking-[0.2em] text-[#E7AD4E] uppercase">
        ALZAIKA SAJJI POINT • Policies
      </p>
      <h1 className="font-display mt-2 text-4xl font-bold text-[#FFF7EC] sm:text-5xl">
        {block?.title ?? fallbackTitle}
      </h1>
      {block?.isEditablePlaceholder && (
        <p className="mt-3 inline-block rounded-lg border border-white/15 bg-white/5 px-3 py-1 text-xs text-[#FFF7EC]/70">
          Editable policy template — pending owner legal confirmation in Admin Content Manager.
        </p>
      )}
      <div className="mt-8 rounded-2xl border border-white/10 bg-[#181615] p-6 sm:p-8">
        <p className="whitespace-pre-line text-sm leading-relaxed text-[#FFF7EC]/85 sm:text-base">
          {block?.body ?? "Policy details pending owner configuration."}
        </p>
      </div>
    </div>
  );
}
