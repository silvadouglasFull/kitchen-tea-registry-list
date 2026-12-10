import { Utensils } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  findPublicRegistry,
  listPublicByRegistryId,
  publicRegistryIdFromSlug,
} from "./actions";
import { PageProps } from './page-props.types';
import { renderPlayfairWithItalicAmpersand } from "./render-playfair-with-italic-ampersand";

import { inter, playfairDisplay } from './constants';
import { getTheFirstLetterOfTheOrganizersName } from "./utils";
export const dynamic = "force-dynamic";

export default async function PublicRegistryPage({ params }: PageProps) {
  const { slug } = await params;
  const registry = await findPublicRegistry(slug);
  if (!registry) notFound();
  const publicRegistryId = await publicRegistryIdFromSlug(slug);
  const items = publicRegistryId.id
    ? await listPublicByRegistryId(publicRegistryId.id)
    : [];
  const createdAt = new Date(registry.createdAt).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const organizerInitial = getTheFirstLetterOfTheOrganizersName(registry.organizerName)

  return (
    <div
      className={`${inter.className} relative min-h-screen overflow-hidden bg-gradient-to-b from-[#6b1826] via-[#480613] to-[#39050f] text-white`}
    >
      {/* Decorative concentric rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -right-20 -top-20 h-64 w-64 rounded-full border border-[#ff96aa]/15"
      >
        <div className="m-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] rounded-full border border-[#ff96aa]/15" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed -right-24 top-1/2 h-60 w-60 -translate-y-1/4 rounded-full border border-[#ff96aa]/15"
      >
        <div className="m-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] rounded-full border border-[#ff96aa]/15" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-20 -left-20 h-56 w-56 rounded-full border border-[#ff96aa]/15"
      >
        <div className="m-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] rounded-full border border-[#ff96aa]/15" />
      </div>

      <main className="relative z-10 mx-auto w-full max-w-xl px-4 py-12">
        {/* Registry header */}
        <header className="mb-8 flex flex-col items-center gap-2 text-center">
          <h1
            className={`${playfairDisplay.className} text-3xl font-semibold tracking-tight text-white sm:text-4xl`}
          >
            {renderPlayfairWithItalicAmpersand(registry.title)}
          </h1>
          <p className={`${inter.className} text-xs tracking-wide text-[#f4b8c1]`}>
            ~{createdAt}~
          </p>
        </header>

        {/* Welcome / description card */}
        <section className="mb-8 rounded-2xl border border-[#ff96aa]/20 bg-[#862638]/45 p-5 shadow-md backdrop-blur-xs">
          {registry.description && (
            <p
              className={`${inter.className} text-sm italic leading-relaxed text-white/95`}
            >
              &ldquo;{registry.description}&rdquo;
            </p>
          )}
          <div className="mt-4 flex items-center gap-2.5">
            <div className="flex items-center-space-x-1.5">
              {organizerInitial.map((initial, i) => (
                <span className={`${inter.className} ${i % 2 === 0 ?
                  'mr-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#f4b8c1] text-[11px] font-bold text-[#39050f]'
                  :
                  ' flex h-6 w-6 items-center justify-center rounded-full border border-[#5f0919] bg-[#f4b8c1] text-[11px] font-bold text-[#39050f]'
                  }`} key={i}>
                  {initial}
                </span>
              ))}
            </div>
            <span className={`${inter.className} text-xs font-medium text-white/90`}>
              {registry.organizerName}
            </span>
          </div>
        </section>

        {/* Items list */}
        {items.length === 0 ? (
          <p
            className={`${inter.className} rounded-2xl border border-[#ff96aa]/20 bg-[#5f0919]/40 p-6 text-center text-sm text-[#c2949d]`}
          >
            No gifts have been added to this registry yet.
          </p>
        ) : (
          <ul className="flex flex-col gap-4">
            {items.map((item, i) => (
              <li
                key={i}
                className="flex items-center gap-4 rounded-2xl border border-[#ff96aa]/25 bg-[#5f0919]/35 p-4 shadow-sm backdrop-blur-xs"
              >
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#ff96aa]/20 bg-[#750b20]/60">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <Utensils className="h-6 w-6 text-white/90" aria-hidden="true" />
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
                  <h2
                    className={`${playfairDisplay.className} text-base font-medium leading-snug text-white sm:text-lg`}
                  >
                    {renderPlayfairWithItalicAmpersand(item.name)}
                  </h2>

                  {item.notes && (
                    <p
                      className={`${inter.className} text-xs leading-relaxed text-[#f4b8c1]/90`}
                    >
                      {item.notes}
                    </p>
                  )}

                  {item.shopUrl && (
                    <a
                      href={item.shopUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${inter.className} mt-1 inline-flex items-center justify-center rounded-full bg-[#ff96aa] px-4 py-1.5 text-xs font-semibold text-[#39050f] transition hover:bg-[#f4b8c1]`}
                    >
                      View in Store
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        <footer
          className={`${inter.className} mt-12 text-center text-xs text-[#c2949d]`}
        >
          <Link href="/" className="hover:text-white hover:underline">
            Kitchen Tea Registry
          </Link>
        </footer>
      </main>
    </div>
  );
}