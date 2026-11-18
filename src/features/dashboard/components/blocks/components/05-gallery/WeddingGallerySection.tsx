
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import "./gallery.css";


gsap.registerPlugin(ScrollTrigger);

type GalleryImage = {
  src: string;
  alt: string;
  category: string;
  title: string;
  description: string;
  year?: string;
};

const galleryImages: GalleryImage[] = [
  {
    src: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1800&q=85",
    alt: "A romantic wedding ceremony",
    category: "THE BEGINNING",
    title: "A promise",
    description: "The beginning of forever.",
    year: "2024",
  },
  {
    src: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1200&q=85",
    alt: "Bride and groom embracing",
    category: "PORTRAITS",
    title: "Just us",
    description: "Somewhere between the laughter and the silence.",
    year: "2024",
  },
  {
    src: "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1600&q=85",
    alt: "Wedding editorial portrait",
    category: "BEFORE THE DAY",
    title: "In between",
    description: "The moments we never planned.",
    year: "2024",
  },
  {
    src: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1400&q=85",
    alt: "Wedding celebration",
    category: "THE CELEBRATION",
    title: "A day to remember",
    description: "Surrounded by the people we love.",
    year: "2024",
  },
  {
    src: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1800&q=85",
    alt: "Wedding reception details",
    category: "LITTLE DETAILS",
    title: "Every little thing",
    description: "The details that made it ours.",
    year: "2024",
  },
  {
    src: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1400&q=85",
    alt: "Wedding flowers and romantic details",
    category: "AFTER THE VOWS",
    title: "Still becoming",
    description: "And the story goes on.",
    year: "2024",
  },
];

export default function WeddingGallerySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const selectedImage =
    selectedIndex !== null ? galleryImages[selectedIndex] : null;

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;

    if (!section || !track) return;

    const media = gsap.matchMedia();

    media.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const getDistance = () =>
        Math.max(0, track.scrollWidth - window.innerWidth);

      const horizontalTween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${getDistance()}`,
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      track.querySelectorAll<HTMLElement>(".gallery-card").forEach((card) => {
        const image = card.querySelector<HTMLElement>(".gallery-card__image");

        if (!image) return;

        gsap.fromTo(
          card,
          {
            clipPath: "inset(12% 0 12% 0)",
          },
          {
            clipPath: "inset(0% 0 0% 0)",
            ease: "none",
            scrollTrigger: {
              trigger: card,
              containerAnimation: horizontalTween,
              start: "left 90%",
              end: "left 35%",
              scrub: true,
            },
          },
        );

        gsap.fromTo(
          image,
          { scale: 1.12, x: -24 },
          {
            scale: 1,
            x: 24,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              containerAnimation: horizontalTween,
              start: "left right",
              end: "right left",
              scrub: true,
            },
          },
        );
      });

      return () => {
        horizontalTween.scrollTrigger?.kill();
        horizontalTween.kill();
      };
    });

    return () => media.revert();
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedIndex(null);

      if (event.key === "ArrowRight") {
        setSelectedIndex((current) =>
          current === null ? 0 : (current + 1) % galleryImages.length,
        );
      }

      if (event.key === "ArrowLeft") {
        setSelectedIndex((current) =>
          current === null
            ? 0
            : (current - 1 + galleryImages.length) % galleryImages.length,
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedIndex]);

  const goToImage = (direction: number) => {
    setSelectedIndex((current) => {
      if (current === null) return 0;

      return (
        (current + direction + galleryImages.length) %
        galleryImages.length
      );
    });
  };

  return (
    <>
      <section
        ref={sectionRef}
        className="wedding-gallery"
        id="gallery"
        aria-label="Wedding photo gallery"
      >
        {/* Intro */}
        <div className="gallery-intro">
          <div className="gallery-intro__top">
            <span className="gallery-eyebrow">
              THE WEDDING JOURNAL
            </span>

            <span className="gallery-intro__index">
              VOL. 01 — OUR STORY
            </span>
          </div>

          <div className="gallery-intro__content">
            <div>
              <span className="gallery-intro__overline">
                A COLLECTION OF MOMENTS
              </span>

              <h2>
                The way
                <br />
                <em>we remember.</em>
              </h2>
            </div>

            <div className="gallery-intro__aside">
              <p>
                Not just the day we said yes,
                but everything that led us here.
                Little moments, fleeting glances,
                and a love that keeps unfolding.
              </p>

              <div className="gallery-intro__scroll">
                <span>SCROLL TO EXPLORE</span>
                <ArrowDown size={14} strokeWidth={1.2} />
              </div>
            </div>
          </div>

          <div className="gallery-intro__bottom">
            <span>EST. IN LOVE</span>
            <span>01 / 06</span>
          </div>
        </div>

        {/* Horizontal gallery */}
        <div className="gallery-track" ref={trackRef}>
          {galleryImages.map((image, index) => (
            <article
              key={image.src}
              className={`gallery-card gallery-card--${index + 1}`}
            >
              <button
                className="gallery-card__button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`Open photo: ${image.alt}`}
              >
                <div className="gallery-card__image-wrap">
                  <img
                    className="gallery-card__image"
                    src={image.src}
                    alt={image.alt}
                    loading="lazy"
                    draggable={false}
                  />

                  <span className="gallery-card__open">
                    <ArrowUpRight size={18} strokeWidth={1.2} />
                  </span>
                </div>
              </button>

              <div className="gallery-card__caption">
                <div>
                  <span className="gallery-card__category">
                    {image.category}
                  </span>
                  <h3>{image.title}</h3>
                </div>

                <span className="gallery-card__number">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              {index === 1 && (
                <span className="gallery-card__side-note">
                  IN EVERY LITTLE MOMENT
                </span>
              )}
            </article>
          ))}

          {/* Closing panel */}
          <div className="gallery-ending">
            <span className="gallery-ending__eyebrow">
              AND THIS IS ONLY THE BEGINNING
            </span>

            <h3>
              Forever
              <br />
              <em>starts here.</em>
            </h3>

            <span className="gallery-ending__signature">
              WITH LOVE, ALWAYS.
            </span>
          </div>
        </div>

        {/* Bottom controls */}
        <div className="gallery-bottom">
          <span>OUR STORY, FRAME BY FRAME</span>

          <div className="gallery-bottom__center">
            <span>DRAG YOUR EYES TO THE RIGHT</span>
            <ArrowRight size={14} strokeWidth={1.2} />
          </div>

          <span>© THE WEDDING JOURNAL</span>
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedImage && selectedIndex !== null && (
          <motion.div
            className="gallery-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={() => setSelectedIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Photo lightbox"
          >
            <motion.div
              className="gallery-lightbox__top"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              onClick={(event) => event.stopPropagation()}
            >
              <span>THE WEDDING JOURNAL</span>

              <button
                className="gallery-lightbox__close"
                onClick={() => setSelectedIndex(null)}
                aria-label="Close lightbox"
              >
                <X size={22} strokeWidth={1.2} />
              </button>
            </motion.div>

            <div
              className="gallery-lightbox__content"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                className="gallery-lightbox__arrow gallery-lightbox__arrow--left"
                onClick={() => goToImage(-1)}
                aria-label="Previous image"
              >
                <ArrowLeft size={20} strokeWidth={1.2} />
              </button>

              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedImage.src}
                  className="gallery-lightbox__image-wrap"
                  initial={{ opacity: 0, clipPath: "inset(8% 0 8% 0)" }}
                  animate={{ opacity: 1, clipPath: "inset(0% 0 0% 0)" }}
                  exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <img
                    src={selectedImage.src}
                    alt={selectedImage.alt}
                    className="gallery-lightbox__image"
                  />
                </motion.div>
              </AnimatePresence>

              <button
                className="gallery-lightbox__arrow gallery-lightbox__arrow--right"
                onClick={() => goToImage(1)}
                aria-label="Next image"
              >
                <ArrowRight size={20} strokeWidth={1.2} />
              </button>
            </div>

            <motion.div
              className="gallery-lightbox__bottom"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              onClick={(event) => event.stopPropagation()}
            >
              <div>
                <span>{selectedImage.category}</span>
                <h3>{selectedImage.title}</h3>
                <p>{selectedImage.description}</p>
              </div>

              <span className="gallery-lightbox__count">
                {String(selectedIndex + 1).padStart(2, "0")}
                <span> / </span>
                {String(galleryImages.length).padStart(2, "0")}
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
