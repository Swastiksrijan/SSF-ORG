import { motion } from "framer-motion";
import OptimizedImage from "./OptimizedImage";
import pageHeader from "../assets/page-header.webp";

/**
 * PageHero Component
 * A reusable hero section for subpages to maintain consistency with the home page.
 *
 * @param {string} image - Path to the page-specific background image
 * @param {string} title - Main title of the page
 * @param {string} subtitle - English subtitle
 * @param {string} hindiSubtitle - Hindi translation of the subtitle
 * @param {string} height - Tailwind height class (default: min-h-[60vh])
 * @param {string} overlayOpacity - Tailwind background overlay class
 * @param {React.ReactNode} children - Additional content to be rendered in the hero
 */
export default function PageHero({
    image,
    title,
    altTitle,
    subtitle,
    hindiSubtitle,
    overlayOpacity = "bg-[#0B2740]/45",
    imageClass = "w-full h-full",
    objectFit = "cover",
    objectPosition = "center",
    brandBelowTitle = false,
    children,
    contentClassName = ""
}) {
    const fadeInUp = {
        hidden: { opacity: 0, y: 24 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } }
    };

    // Some legacy policy pages used one shared image. Give those pages
    // meaningful, page-specific visuals while keeping the caller API intact.
    const legacyHeroImages = {
        "Cookie Policy": "/images/real/awareness-poster-viewing.webp",
        "Donation & Refund Policy": "/images/real/online-food-support-clipping.webp",
        "Privacy Policy": "/images/uploads/integrity-pledge.webp",
        "Terms & Conditions": "/images/real/academy-board-compliance.webp",
        "Transparency & Reports": "/images/real/ncw_pledge_certificate.webp",
        "Registration Details": "/images/uploads/ngo-darpan.jpg",
        "Our Campaigns": "/images/real/community-rally-children.webp"
    };

    const heroImage = legacyHeroImages[title] || image || pageHeader;

    const brand = (
        <div className="mb-4 flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-[#F7A814]/70" />
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#F7A814] md:text-[11px]">
                Swastik Srijan Foundation
            </p>
            <span className="h-px w-8 bg-[#F7A814]/70" />
        </div>
    );

    return (
        <section className="relative isolate overflow-hidden bg-[#0B2740] text-white">
            <div className="absolute inset-0">
                <OptimizedImage
                    src={heroImage}
                    alt={altTitle || title || "Hero Image"}
                    className={imageClass}
                    objectFit={objectFit}
                    style={{ objectPosition, filter: "brightness(1.05) contrast(1.05) saturate(1.05)" }}
                />
                <div className={`absolute inset-0 ${overlayOpacity}`} />
                <div className="absolute inset-0 bg-gradient-to-b from-[#081F35]/85 via-[#0B2740]/55 to-[#081F35]/92" />
                <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#F7A814]/45 to-transparent" />
            </div>

            <div className={`ssf-hero-top relative mx-auto w-full max-w-5xl px-5 pb-14 text-center sm:px-8 sm:pb-16 lg:pb-20 ${contentClassName}`}>
                <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
                    {!title && altTitle && <h1 className="sr-only">{altTitle}</h1>}
                    {title && (
                        <>
                            {!brandBelowTitle && brand}
                            <h1 className="ssf-hero-title text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.35)]">{title}</h1>
                            {brandBelowTitle && <div className="mt-4">{brand}</div>}
                        </>
                    )}

                    {(subtitle || hindiSubtitle) && (
                        <div className="mt-5 space-y-2.5">
                            {subtitle && <p className="ssf-hero-sub mx-auto text-[#E7EFF7]">{subtitle}</p>}
                            {hindiSubtitle && (
                                <p className="ssf-hero-sub mx-auto font-hindi text-[#DCE7F1]/90">{hindiSubtitle}</p>
                            )}
                        </div>
                    )}

                    {children && <div className="mt-7 flex flex-wrap items-center justify-center gap-3">{children}</div>}
                </motion.div>
            </div>
        </section>
    );
}
