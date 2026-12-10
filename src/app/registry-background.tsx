import { INNER_RING_CLASSES, OUTER_RING_CLASSES } from "./constants/registry-background";
import { RegistryBackgroundProps } from "./registry-background.types";

export function RegistryBackground({
    children,
    className = "",
}: RegistryBackgroundProps) {
    return (
        <div
            className={`relative min-h-screen overflow-hidden bg-gradient-to-b from-[#6b1826] via-[#480613] to-[#39050f] text-white ${className}`}
        >
            {/* Decorative concentric rings */}
            <div
                aria-hidden="true"
                className={`${OUTER_RING_CLASSES} -right-20 -top-20 h-64 w-64`}
            >
                <div className={INNER_RING_CLASSES} />
            </div>

            <div
                aria-hidden="true"
                className={`${OUTER_RING_CLASSES} -right-24 top-1/2 h-60 w-60 -translate-y-1/4`}
            >
                <div className={INNER_RING_CLASSES} />
            </div>

            <div
                aria-hidden="true"
                className={`${OUTER_RING_CLASSES} -bottom-20 -left-20 h-56 w-56`}
            >
                <div className={INNER_RING_CLASSES} />
            </div>

            <div className="relative z-10">{children}</div>
        </div>
    );
}