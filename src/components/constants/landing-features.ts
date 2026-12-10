import { ExternalLink, ImagePlus, LockOpen, ShieldCheck } from "lucide-react";
import { LandingFeaturesType } from "../landing-features.types";

export const FEATURES: LandingFeaturesType[] = [
    {
        icon: ShieldCheck,
        title: "Instant Google Sign-In",
        description:
            "Start organizing right away with secure one-click Google authentication and your own organizer profile.",
    },
    {
        icon: ImagePlus,
        title: "Visual Gift Curation",
        description:
            "Upload product photos, add helpful notes on colors or preferences, and keep every detail organized in one place.",
    },
    {
        icon: ExternalLink,
        title: "Freedom to Choose Any Store",
        description:
            "Link directly to your favorite online stores so guests know exactly where to find each item.",
    },
    {
        icon: LockOpen,
        title: "Frictionless Guest Experience",
        description:
            "Share a clean, unique link that opens beautifully on mobile and desktop — guests never need to create an account.",
    },
];