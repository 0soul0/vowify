
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowDown, Heart } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const wedding = {
  groom: {
    name: "Alexander",
    chineseName: "亞歷山大",
    role: "THE GROOM",
    description:
      "A quiet soul with a curious mind. He finds beauty in the smallest moments and believes that love is built in the everyday.",
    signature: "Alexander",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=90",
  },
  bride: {
    name: "Isabella",
    chineseName: "伊莎貝拉",
    role: "THE BRIDE",
    description:
      "A heart full of warmth and a spirit that dreams endlessly. She turns ordinary days into something extraordinary.",
    signature: "Isabella",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=90",
  },
};

export default function BrideGroomCI() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Reveal portraits
      gsap.utils.toArray<HTMLElement>(".portrait-reveal").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(100% 0 0 0)" },
          {
            clipPath: "inset(0% 0 0 0)",
            duration: 1.8,
            ease: "power4.inOut",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      // Character title animation
      gsap.utils.toArray<HTMLElement>(".char-title").forEach((el) => {
        const text = el.textContent || "";
        el.innerHTML = text
          .split("")
          .map(
            (char) =>
              `<span class="inline-block overflow-hidden"><span class="char-inner inline-block">${
                char === " " ? "&nbsp;" : char
              }</span></span>`
          )
          .join("");

        gsap.fromTo(
          el.querySelectorAll(".char-inner"),
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.045,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
            },
          }
        );
      });

      // Parallax
      gsap.utils.toArray<HTMLElement>(".portrait-parallax").forEach((el) => {
        gsap.to(el, {
          yPercent: -12,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.2,
          },
        });
      });

      // Editorial quote reveal
      gsap.from(".quote-reveal", {
        y: 50,
        opacity: 0,
        duration: 1.4,
        stagger: 0.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".quote-reveal",
          start: "top 85%",
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="couple"
      className="relative overflow-hidden bg-[#F7F4EE] text-[#40372F]"
    >
      {/* Film grain */}
      <div className="pointer-events-none absolute inset-0 z-20 opacity-[0.035] mix-blend-multiply">
        <div className="film-grain h-full w-full" />
      </div>

      {/* Section heading */}
      <div className="relative z-10 px-6 pt-32 md:px-16 lg:px-24">
        <div className="flex items-center gap-4">
          <span className="h-px w-12 bg-[#A78C70]" />
          <span className="text-[10px] tracking-[0.35em] uppercase text-[#8A7664]">
            The Story of Two Souls
          </span>
        </div>

        <div className="mt-8 flex flex-col md:flex-row md:items-end md:justify-between">
          <h2 className="font-serif text-5xl leading-[1.05] tracking-tight md:text-7xl lg:text-8xl">
            Two Hearts,
            <br />
            <span className="italic text-[#A78C70]">One Story.</span>
          </h2>

          <p className="mt-8 max-w-xs text-sm leading-7 text-[#8A7D70] md:mb-2">
            Two different worlds, one unexpected meeting,
            and a lifetime of beautiful moments yet to come.
          </p>
        </div>
      </div>

      {/* Couple portraits */}
      <div className="relative mx-auto mt-24 max-w-[1440px] px-6 md:px-16 lg:px-24">
        <div className="relative grid grid-cols-12 gap-4 md:gap-8">
          {/* Groom */}
          <motion.div
            className="col-span-8 col-start-1 md:col-span-5 md:col-start-2"
            whileHover={{ y: -8 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div className="portrait-reveal relative overflow-hidden">
              <div className="portrait-parallax">
                <img
                  src={wedding.groom.image}
                  alt="The Groom"
                  className="h-[420px] w-full object-cover object-center grayscale-[15%] md:h-[620px]"
                />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-[9px] tracking-[0.3em] text-[#A78C70]">
                01 / THE GROOM
              </span>
              <span className="font-serif italic text-sm">A quiet kind of love.</span>
            </div>
          </motion.div>

          {/* Bride */}
          <motion.div
            className="col-span-7 col-start-6 -mt-24 md:col-span-5 md:col-start-7 md:-mt-40"
            whileHover={{ y: -8 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div className="portrait-reveal relative overflow-hidden">
              <div className="portrait-parallax">
                <img
                  src={wedding.bride.image}
                  alt="The Bride"
                  className="h-[360px] w-full object-cover object-center grayscale-[10%] md:h-[580px]"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
              <span className="text-[9px] tracking-[0.3em] text-[#A78C70]">
                02 / THE BRIDE
              </span>
              <span className="font-serif italic text-sm">A heart full of wonder.</span>
            </div>
          </motion.div>

          {/* Floating editorial label */}
          <div className="absolute left-[38%] top-[40%] z-10 flex h-20 w-20 items-center justify-center rounded-full border border-[#C7B29A] bg-[#F7F4EE]/80 backdrop-blur-sm md:left-[43%] md:h-28 md:w-28">
            <div className="text-center">
              <Heart size={15} strokeWidth={1} className="mx-auto mb-2" />
              <span className="font-serif text-xs italic">Together</span>
            </div>
          </div>
        </div>
      </div>

      {/* Individual introductions */}
      <div className="relative mx-auto mt-32 max-w-[1440px] px-6 pb-32 md:px-16 lg:px-24">
        <div className="grid grid-cols-1 gap-20 md:grid-cols-2 md:gap-32">
          {/* Groom introduction */}
          <article className="quote-reveal relative md:pt-12">
            <span className="mb-5 block text-[10px] tracking-[0.35em] text-[#A78C70]">
              HIS STORY
            </span>

            <h3 className="char-title font-serif text-5xl md:text-6xl">
              {wedding.groom.name}
            </h3>

            <p className="mt-2 text-xs tracking-[0.2em] text-[#A78C70]">
              {wedding.groom.chineseName}
            </p>

            <p className="mt-8 max-w-md text-sm leading-8 text-[#7D7064]">
              {wedding.groom.description}
            </p>

            <div className="mt-10">
              <span className="block text-[9px] tracking-[0.25em] text-[#A78C70]">
                HIS SIGNATURE
              </span>
              <span className="mt-3 block font-serif text-3xl italic text-[#9B826B]">
                {wedding.groom.signature}
              </span>
            </div>
          </article>

          {/* Bride introduction */}
          <article className="quote-reveal relative md:pt-40">
            <span className="mb-5 block text-[10px] tracking-[0.35em] text-[#A78C70]">
              HER STORY
            </span>

            <h3 className="char-title font-serif text-5xl md:text-6xl">
              {wedding.bride.name}
            </h3>

            <p className="mt-2 text-xs tracking-[0.2em] text-[#A78C70]">
              {wedding.bride.chineseName}
            </p>

            <p className="mt-8 max-w-md text-sm leading-8 text-[#7D7064]">
              {wedding.bride.description}
            </p>

            <div className="mt-10">
              <span className="block text-[9px] tracking-[0.25em] text-[#A78C70]">
                HER SIGNATURE
              </span>
              <span className="mt-3 block font-serif text-3xl italic text-[#9B826B]">
                {wedding.bride.signature}
              </span>
            </div>
          </article>
        </div>

        {/* Love quote */}
        <div className="quote-reveal relative mt-40 text-center">
          <span className="font-serif text-7xl text-[#D7C7B5]">“</span>

          <blockquote className="mx-auto max-w-3xl font-serif text-3xl italic leading-relaxed md:text-5xl">
            I found my home
            <br />
            in the heart of you.
          </blockquote>

          <div className="mx-auto mt-10 h-px w-12 bg-[#A78C70]" />

          <p className="mt-6 text-[10px] tracking-[0.35em] text-[#A78C70]">
            OUR LOVE, OUR FOREVER
          </p>
        </div>

        {/* Scroll indicator */}
        <div className="mt-32 flex flex-col items-center gap-4">
          <span className="text-[9px] tracking-[0.35em] text-[#A78C70]">
            THE BEGINNING OF FOREVER
          </span>
          <ArrowDown size={16} strokeWidth={1} className="animate-bounce text-[#A78C70]" />
        </div>
      </div>
    </section>
  );
}
