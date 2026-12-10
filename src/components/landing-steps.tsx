import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { inter, playfairDisplay } from "../app/r/[slug]/constants";

const STEPS = [
    {
        step: "01",
        title: "Set Up Your Registry",
        description:
            "Sign in with Google, personalize your title, write a warm welcome message, and set an optional event date.",
    },
    {
        step: "02",
        title: "Add Your Favorite Items",
        description:
            "Build your list with product photos, store links, and personal notes so every gift feels thoughtful.",
    },
    {
        step: "03",
        title: "Share One Clean Link",
        description:
            "Reveal your unique shareable link and send it to friends and family on WhatsApp, email, or invitations.",
    },
];

export function LandingSteps() {
    return (
        <section id="how-it-works" className="mx-auto w-full max-w-5xl px-4 py-12">
            <div className="rounded-3xl border border-[#ff96aa]/20 bg-[#5f0919]/45 p-6 shadow-md backdrop-blur-xs sm:p-10">
                <div className="mb-8 text-center">
                    <h2
                        className={`${playfairDisplay.className} text-2xl font-semibold text-white sm:text-3xl`}
                    >
                        Ready to Share in Three Simple Steps
                    </h2>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                    {STEPS.map((item) => (
                        <div
                            key={item.step}
                            className="flex flex-col rounded-2xl border border-[#ff96aa]/15 bg-[#480613]/60 p-5"
                        >
                            <span
                                className={`${playfairDisplay.className} text-2xl font-semibold italic text-[#ff96aa]`}
                            >
                                {item.step}
                            </span>
                            <h3
                                className={`${playfairDisplay.className} mt-2 text-lg font-medium text-white`}
                            >
                                {item.title}
                            </h3>
                            <p
                                className={`${inter.className} mt-2 text-xs leading-relaxed text-[#f4b8c1]/90`}
                            >
                                {item.description}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="mt-8 flex justify-center">
                    <Link
                        href="/auth/sign-in"
                        className={`${inter.className} inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#ff96aa] px-8 text-sm font-semibold text-[#39050f] transition hover:bg-[#f4b8c1]`}
                    >
                        Get Started Now
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                </div>
            </div>
        </section>
    );
}