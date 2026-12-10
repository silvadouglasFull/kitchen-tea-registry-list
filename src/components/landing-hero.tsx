import { ArrowRight, Gift, Sparkles, Utensils } from "lucide-react";
import Link from "next/link";
import { inter, playfairDisplay } from '../app/r/[slug]/constants';
import { renderPlayfairWithItalicAmpersand } from "../app/r/[slug]/render-playfair-with-italic-ampersand";

export function LandingHero() {
    return (
        <section className="mx-auto flex w-full max-w-5xl flex-col items-center gap-12 px-4 pt-12 pb-16 lg:flex-row lg:items-center lg:justify-between lg:pt-20">
            {/* Left column: Value proposition */}
            <div className="flex max-w-xl flex-col items-center text-center lg:items-start lg:text-left">
                <span
                    className={`${inter.className} mb-4 inline-flex items-center gap-2 rounded-full border border-[#ff96aa]/25 bg-[#862638]/45 px-3.5 py-1 text-xs font-medium tracking-wide text-[#f4b8c1] backdrop-blur-xs`}
                >
                    <Sparkles className="h-3.5 w-3.5 text-[#ff96aa]" aria-hidden="true" />
                    Curated Kitchen Tea &amp; Home Wishlists
                </span>

                <h1
                    className={`${playfairDisplay.className} text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl`}
                >
                    {renderPlayfairWithItalicAmpersand(
                        "Celebrate Your New Home & Share Your Wishlist"
                    )}
                </h1>

                <p
                    className={`${inter.className} mt-5 text-base leading-relaxed text-[#f4b8c1]/90 sm:text-lg`}
                >
                    Create an elegant, personalized kitchen tea gift registry in minutes.
                    Add items from any store with photos and notes, and share a single
                    link with your guests — no sign-up required for them to browse.
                </p>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                    <Link
                        href="/auth/sign-in"
                        className={`${inter.className} inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#ff96aa] px-7 text-sm font-semibold text-[#39050f] shadow-md transition hover:bg-[#f4b8c1]`}
                    >
                        Create Your Registry
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    <a
                        href="#how-it-works"
                        className={`${inter.className} inline-flex h-11 items-center justify-center rounded-full border border-[#ff96aa]/30 bg-[#5f0919]/40 px-6 text-sm font-medium text-white backdrop-blur-xs transition hover:border-[#ff96aa]/60 hover:bg-[#750b20]/50`}
                    >
                        See How It Works
                    </a>
                </div>
            </div>

            {/* Right column: Live visual preview matching the Figma guest view */}
            <div className="w-full max-w-md shrink-0">
                <div className="rounded-3xl border border-[#ff96aa]/25 bg-[#480613]/75 p-5 shadow-2xl backdrop-blur-xs">
                    <div className="mb-4 flex items-center justify-between border-b border-[#ff96aa]/15 pb-3">
                        <span className="text-[11px] font-medium tracking-wider text-[#f4b8c1] uppercase">
                            Guest View Preview
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#ff96aa]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#ff96aa]">
                            <Gift className="h-3 w-3" aria-hidden="true" />
                            Public Link
                        </span>
                    </div>

                    <div className="mb-5 text-center">
                        <p
                            className={`${playfairDisplay.className} text-2xl font-semibold text-white`}
                        >
                            {renderPlayfairWithItalicAmpersand("Alex & Andrea")}
                        </p>
                        <p className="mt-1 text-[11px] tracking-wide text-[#f4b8c1]">
                            ~25 July {new Date().getFullYear()}~
                        </p>
                    </div>

                    <div className="mb-4 rounded-2xl border border-[#ff96aa]/20 bg-[#862638]/45 p-4">
                        <p className="text-xs italic leading-relaxed text-white/95">
                            &ldquo;We&apos;re so glad you&apos;re here! Here&apos;s how you
                            can make our day even more special 🥂&rdquo;
                        </p>
                        <div className="mt-3 flex items-center gap-2">
                            <div className="flex items-center -space-x-1.5">
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f4b8c1] text-[10px] font-bold text-[#39050f]">
                                    A
                                </span>
                                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#5f0919] bg-[#f4b8c1] text-[10px] font-bold text-[#39050f]">
                                    A
                                </span>
                            </div>
                            <span className="text-[11px] font-medium text-white/90">
                                Alex &amp; Andrea
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3.5 rounded-2xl border border-[#ff96aa]/25 bg-[#5f0919]/40 p-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#ff96aa]/20 bg-[#750b20]/60">
                            <Utensils className="h-5 w-5 text-white/90" aria-hidden="true" />
                        </div>
                        <div className="flex flex-1 flex-col items-start gap-1.5">
                            <p
                                className={`${playfairDisplay.className} text-sm font-medium text-white`}
                            >
                                KitchenAid Stand Mixer
                            </p>
                            <span className="inline-flex items-center justify-center rounded-full bg-[#ff96aa] px-3.5 py-1 text-[11px] font-semibold text-[#39050f]">
                                View in Store
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}