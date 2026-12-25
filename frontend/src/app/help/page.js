import { Suspense } from "react";
import StatusMessage from "@/components/ui/StatusMessage";
import { getPolicies } from "@/lib/serverApi";
import { slugify } from "@/lib/format";

export const metadata = { title: "Help and policies" };

async function Policies() {
  const policies = await getPolicies();
  return policies.map(({ title, text }) => (
    <section key={title} id={slugify(title)} className="scroll-mt-6 border-t border-line py-6">
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed">{text}</p>
    </section>
  ));
}

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-xl font-semibold">Help and policies</h1>
      <Suspense fallback={<StatusMessage>Loading</StatusMessage>}>
        <Policies />
      </Suspense>
    </div>
  );
}
