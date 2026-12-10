import { inter, playfairDisplay } from "../app/r/[slug]/constants";
import { FEATURES } from "./constants/landing-features";

export function LandingFeatures() {
    return (
        <section className="mx-auto w-full max-w-5xl px-4 py-12">
            <div className="mb-10 text-center">
                <h2
                    className={`${playfairDisplay.className} text-2xl font-semibold text-white sm:text-3xl`}
                >
                    Designed for Hosts, Effortless for Guests
                </h2>
                <p className={`${inter.className} mt-2 text-sm text-[#f4b8c1]/90`}>
                    Everything you need to organize and share your kitchen tea list with
                    clarity and elegance.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {FEATURES.map((feature) => {
                    const Icon = feature.icon;
                    return (
                        <div
                            key={feature.title}
                            className="flex flex-col rounded-2xl border border-[#ff96aa]/20 bg-[#862638]/35 p-5 shadow-sm backdrop-blur-xs"
                        >
                            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-[#ff96aa]/20 bg-[#750b20]/60">
                                <Icon className="h-5 w-5 text-[#ff96aa]" aria-hidden="true" />
                            </div>
                            <h3
                                className={`${playfairDisplay.className} text-lg font-medium text-white`}
                            >
                                {feature.title}
                            </h3>
                            <p
                                className={`${inter.className} mt-2 text-xs leading-relaxed text-[#f4b8c1]/90`}
                            >
                                {feature.description}
                            </p>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}