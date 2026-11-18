
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./timeline.css";

gsap.registerPlugin(ScrollTrigger);

type WeddingEvent = {
  time: string;
  period: string;
  title: string;
  subtitle: string;
  description: string;
  image?: string;
  imageAlt?: string;
};

const weddingEvents: WeddingEvent[] = [
  {
    time: "13:30",
    period: "01",
    title: "The Arrival",
    subtitle: "GUEST ARRIVAL",
    description:
      "As the afternoon light falls softly across the garden, we welcome our favorite people to gather for the beginning of our forever.",
    image:
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=90",
    imageAlt: "Elegant wedding reception setting",
  },
  {
    time: "14:30",
    period: "02",
    title: "The Ceremony",
    subtitle: "WEDDING CEREMONY",
    description:
      "Surrounded by the people we love, we exchange our vows and promise to choose each other, every single day.",
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=90",
    imageAlt: "Romantic wedding ceremony",
  },
  {
    time: "15:30",
    period: "03",
    title: "Golden Hour",
    subtitle: "COCKTAIL RECEPTION",
    description:
      "A little champagne, a little laughter, and a moment to celebrate beneath the warm afternoon sun.",
    image:
      "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=90",
    imageAlt: "Outdoor wedding cocktail reception",
  },
  {
    time: "17:30",
    period: "04",
    title: "The Feast",
    subtitle: "DINNER RECEPTION",
    description:
      "An evening of beautiful conversations, heartfelt toasts, and a table filled with the people who mean the most to us.",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=90",
    imageAlt: "Elegant wedding dinner tables",
  },
  {
    time: "19:30",
    period: "05",
    title: "Our First Dance",
    subtitle: "FIRST DANCE",
    description:
      "One song, two hearts, and a dance that marks the beginning of a lifetime together.",
    image:
      "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1200&q=90",
    imageAlt: "Bride and groom dancing",
  },
  {
    time: "20:30",
    period: "06",
    title: "Into the Night",
    subtitle: "AFTER PARTY",
    description:
      "The music gets louder, the night gets longer, and the celebration continues with everyone we love.",
    image:
      "https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=1200&q=90",
    imageAlt: "Wedding celebration at night",
  },
];

export default function WeddingTimelineSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Header reveal
      gsap.from(".timeline-header-reveal", {
        y: 50,
        opacity: 0,
        duration: 1.4,
        stagger: 0.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".timeline-header",
          start: "top 85%",
        },
      });

      // Draw the timeline progressively
      gsap.fromTo(
        ".timeline-progress",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: timelineRef.current,
            start: "top 65%",
            end: "bottom 75%",
            scrub: 1,
          },
        }
      );

      // Reveal each timeline item
      gsap.utils.toArray<HTMLElement>(".timeline-item").forEach((item) => {
        const content = item.querySelector(".timeline-content");
        const image = item.querySelector(".timeline-image-reveal");
        const dot = item.querySelector(".timeline-dot");

        gsap.from(content, {
          y: 60,
          opacity: 0,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: item,
            start: "top 82%",
          },
        });

        if (image) {
          gsap.fromTo(
            image,
            { clipPath: "inset(100% 0 0 0)" },
            {
              clipPath: "inset(0% 0 0 0)",
              duration: 1.6,
              ease: "power4.inOut",
              scrollTrigger: {
                trigger: image,
                start: "top 85%",
              },
            }
          );
        }

        if (dot) {
          gsap.fromTo(
            dot,
            { scale: 0, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.6,
              ease: "back.out(1.7)",
              scrollTrigger: {
                trigger: item,
                start: "top 80%",
              },
            }
          );
        }
      });

      // Image parallax
      gsap.utils.toArray<HTMLElement>(".timeline-image-inner").forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: img,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.2,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="wedding-timeline"
      className="relative overflow-hidden bg-[#F7F4EE] text-[#40372F]"
    >
      {/* Film grain */}
      <div className="pointer-events-none absolute inset-0 z-30 opacity-[0.035]">
        <div className="film-grain h-full w-full" />
      </div>

      {/* Header */}
      <header className="timeline-header relative px-6 pb-20 pt-32 md:px-16 lg:px-24">
        <div className="timeline-header-reveal flex items-center gap-4">
          <span className="h-px w-12 bg-[#A78C70]" />
          <span className="text-[10px] uppercase tracking-[0.35em] text-[#A78C70]">
            The Wedding Day
          </span>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <h2 className="timeline-header-reveal font-serif text-5xl leading-[1.05] md:text-7xl lg:text-8xl">
            A Day to
            <br />
            <span className="italic text-[#A78C70]">Remember.</span>
          </h2>

          <div className="timeline-header-reveal max-w-sm md:pb-3">
            <p className="text-sm leading-8 text-[#8A7D70]">
              From the first hello to the last dance,
              every moment brings us closer to a memory
              we will hold forever.
            </p>

            <div className="mt-6 flex items-center gap-3 text-[#A78C70]">
              <ArrowDown size={13} strokeWidth={1} />
              <span className="text-[9px] tracking-[0.3em]">
                FOLLOW THE MOMENTS
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Timeline */}
      <div
        ref={timelineRef}
        className="relative mx-auto max-w-[1440px] px-6 pb-32 md:px-16 lg:px-24"
      >
        {/* Timeline rail */}
        <div className="absolute bottom-32 left-[34px] top-0 w-px bg-[#DED4C8] md:left-1/2 md:-translate-x-1/2">
          <div className="timeline-progress absolute left-0 top-0 h-full w-full origin-top bg-[#A78C70]" />
        </div>

        <div className="space-y-28 md:space-y-40">
          {weddingEvents.map((event, index) => {
            const isLeft = index % 2 === 0;

            return (
              <article
                key={event.period}
                className="timeline-item relative grid grid-cols-1 gap-8 pl-10 md:grid-cols-2 md:gap-20 md:pl-0"
              >
                {/* Timeline dot */}
                <div className="timeline-dot absolute left-[3px] top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#C7B29A] bg-[#F7F4EE] md:left-1/2 md:-translate-x-1/2">
                  <span className="h-2 w-2 rounded-full bg-[#A78C70]" />
                </div>

                {/* Event content */}
                <div
                  className={`timeline-content relative flex flex-col justify-center ${
                    isLeft
                      ? "md:col-start-1 md:pr-16"
                      : "md:col-start-2 md:row-start-1 md:pl-16"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="font-serif text-3xl italic text-[#A78C70]">
                      {event.time}
                    </span>

                    <span className="h-px w-8 bg-[#D8C7B4]" />

                    <span className="text-[9px] tracking-[0.3em] text-[#9A8977]">
                      {event.period}
                    </span>
                  </div>

                  <p className="mt-6 text-[9px] tracking-[0.35em] text-[#A78C70]">
                    {event.subtitle}
                  </p>

                  <motion.h3
                    className="mt-3 font-serif text-4xl leading-tight md:text-5xl lg:text-6xl"
                    whileHover={{ x: 8 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  >
                    {event.title}
                  </motion.h3>

                  <p className="mt-6 max-w-md text-sm leading-8 text-[#8A7D70]">
                    {event.description}
                  </p>

                  <motion.div
                    className="mt-8 flex w-fit items-center gap-3 text-[#A78C70]"
                    whileHover={{ x: 5 }}
                    transition={{ duration: 0.4 }}
                  >
                    <span className="text-[9px] tracking-[0.25em]">
                      {event.period} / THE MOMENT
                    </span>
                    <ArrowUpRight size={13} strokeWidth={1} />
                  </motion.div>
                </div>

                {/* Event photography */}
                {event.image && (
                  <motion.div
                    className={`timeline-image-reveal relative overflow-hidden ${
                      isLeft
                        ? "md:col-start-2 md:row-start-1"
                        : "md:col-start-1 md:row-start-1"
                    }`}
                    whileHover={{ scale: 0.985 }}
                    transition={{ duration: 0.7 }}
                  >
                    <div className="timeline-image-inner">
                      <img
                        src={event.image}
                        alt={event.imageAlt || event.title}
                        className="h-[320px] w-full object-cover md:h-[460px]"
                        loading="lazy"
                      />
                    </div>

                    <div className="pointer-events-none absolute inset-0 border border-white/20" />

                    <div className="absolute bottom-5 left-5 text-white">
                      <span className="text-[9px] tracking-[0.3em]">
                        {event.period} — {event.subtitle}
                      </span>
                    </div>
                  </motion.div>
                )}
              </article>
            );
          })}
        </div>

        {/* Closing */}
        <div className="relative mt-40 pl-10 text-left md:pl-0 md:text-center">
          <div className="timeline-content">
            <span className="font-serif text-6xl italic text-[#C7B29A]">
              And the night is young.
            </span>

            <p className="mt-8 text-[9px] tracking-[0.35em] text-[#A78C70]">
              OUR STORY CONTINUES
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
