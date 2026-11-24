
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  MapPin,
  Navigation,
  Clock,
  CalendarDays,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./where-and-when.css";

gsap.registerPlugin(ScrollTrigger);

const weddingLocation = {
  date: {
    day: "24",
    month: "OCTOBER",
    year: "2027",
    weekday: "SUNDAY",
  },
  ceremony: {
    time: "14:30",
    label: "Wedding Ceremony",
  },
  reception: {
    time: "17:30",
    label: "Dinner Reception",
  },
  venue: {
    name: "The Grand Villa",
    subtitle: "A DESTINATION OF LOVE",
    address: "No. 88, Wedding Road, Taipei, Taiwan",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=2400&q=90",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=The+Grand+Villa+Taipei",
  },
};

export default function WhereWhenSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Cinematic image reveal
      gsap.fromTo(
        ".venue-image-reveal",
        { clipPath: "inset(100% 0 0 0)" },
        {
          clipPath: "inset(0% 0 0 0)",
          duration: 2,
          ease: "power4.inOut",
          scrollTrigger: {
            trigger: ".venue-image-reveal",
            start: "top 85%",
          },
        }
      );

      // Slow cinematic camera movement
      gsap.fromTo(
        ".venue-image",
        { scale: 1.18, yPercent: 5 },
        {
          scale: 1,
          yPercent: -5,
          ease: "none",
          scrollTrigger: {
            trigger: ".venue-image-reveal",
            start: "top bottom",
            end: "bottom top",
            scrub: 1.5,
          },
        }
      );

      // Editorial text reveal
      gsap.utils.toArray<HTMLElement>(".venue-text-reveal").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 35, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
            },
          }
        );
      });

      // Date reveal
      gsap.fromTo(
        ".venue-date-number",
        { yPercent: 100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.3,
          ease: "power4.out",
          scrollTrigger: {
            trigger: ".venue-date-number",
            start: "top 85%",
          },
        }
      );

      // Floating location marker
      gsap.to(".venue-marker", {
        y: -10,
        duration: 2.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="where-when"
      className="relative overflow-hidden bg-[#F7F4EE] text-[#40372F]"
    >
      {/* Film grain */}
      <div className="pointer-events-none absolute inset-0 z-30 opacity-[0.035]">
        <div className="film-grain h-full w-full" />
      </div>

      {/* Intro */}
      <div className="px-6 pt-32 md:px-16 lg:px-24">
        <div className="venue-text-reveal flex items-center gap-4">
          <span className="h-px w-12 bg-[#A78C70]" />
          <span className="text-[10px] uppercase tracking-[0.35em] text-[#A78C70]">
            A Place to Remember
          </span>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <h2 className="venue-text-reveal font-serif text-5xl leading-[1.05] md:text-7xl lg:text-8xl">
            Where &amp;
            <br />
            <span className="italic text-[#A78C70]">When.</span>
          </h2>

          <p className="venue-text-reveal max-w-sm text-sm leading-8 text-[#8A7D70] md:pb-3">
            A beautiful place, a meaningful moment,
            and the beginning of our forever.
            We cannot wait to celebrate this day with you.
          </p>
        </div>
      </div>

      {/* Architectural Photography */}
      <div className="relative mt-20 px-4 md:px-12">
        <div className="venue-image-reveal relative h-[65vh] min-h-[460px] max-h-[900px] overflow-hidden md:h-[85vh]">
          <img
            src={weddingLocation.venue.image}
            alt="Wedding venue architecture"
            className="venue-image absolute inset-0 h-full w-full object-cover"
          />

          {/* Image overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10" />

          {/* Coordinates */}
          <div className="absolute left-6 top-6 flex items-center gap-3 text-white/80 md:left-12 md:top-12">
            <MapPin size={14} strokeWidth={1} />
            <span className="text-[9px] tracking-[0.3em]">
              TAIPEI · TAIWAN
            </span>
          </div>

          {/* Floating location marker */}
          <motion.div
            className="venue-marker absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-white/70 bg-white/10 backdrop-blur-sm md:h-20 md:w-20">
              <MapPin
                className="text-white"
                size={24}
                strokeWidth={1}
              />
              <span className="absolute inset-0 animate-ping rounded-full border border-white/40" />
            </div>
          </motion.div>

          {/* Bottom image caption */}
          <div className="absolute bottom-8 left-6 right-6 flex items-end justify-between text-white md:bottom-12 md:left-12 md:right-12">
            <div>
              <span className="mb-3 block text-[9px] tracking-[0.3em] text-white/70">
                OUR WEDDING VENUE
              </span>
              <h3 className="font-serif text-3xl italic md:text-5xl">
                {weddingLocation.venue.name}
              </h3>
            </div>

            <span className="hidden text-[9px] tracking-[0.25em] md:block">
              EST. 2027
            </span>
          </div>
        </div>
      </div>

      {/* Date & Location */}
      <div className="relative mx-auto max-w-[1440px] px-6 py-28 md:px-16 lg:px-24">
        <div className="grid grid-cols-1 gap-20 md:grid-cols-12 md:gap-8">
          {/* Wedding Date */}
          <div className="venue-text-reveal md:col-span-5">
            <div className="flex items-center gap-3">
              <CalendarDays size={14} strokeWidth={1} className="text-[#A78C70]" />
              <span className="text-[10px] tracking-[0.3em] text-[#A78C70]">
                SAVE THE DATE
              </span>
            </div>

            <div className="mt-8 flex items-end gap-5">
              <div className="overflow-hidden">
                <span className="venue-date-number block font-serif text-[120px] leading-[0.9] tracking-tight md:text-[160px]">
                  {weddingLocation.date.day}
                </span>
              </div>

              <div className="pb-3">
                <span className="block font-serif text-3xl italic text-[#A78C70]">
                  {weddingLocation.date.month}
                </span>
                <span className="mt-2 block text-xs tracking-[0.2em]">
                  {weddingLocation.date.year}
                </span>
              </div>
            </div>

            <div className="mt-8 flex items-center gap-4">
              <span className="h-px w-8 bg-[#C7B29A]" />
              <span className="text-[10px] tracking-[0.25em] text-[#8A7D70]">
                {weddingLocation.date.weekday}
              </span>
            </div>
          </div>

          {/* Ceremony & Reception */}
          <div className="venue-text-reveal space-y-10 md:col-span-3 md:col-start-7 md:pt-8">
            <div>
              <span className="text-[9px] tracking-[0.3em] text-[#A78C70]">
                THE CEREMONY
              </span>

              <div className="mt-4 flex items-center gap-3">
                <Clock size={15} strokeWidth={1} />
                <span className="font-serif text-3xl">
                  {weddingLocation.ceremony.time}
                </span>
              </div>

              <p className="mt-2 text-xs text-[#8A7D70]">
                {weddingLocation.ceremony.label}
              </p>
            </div>

            <div className="h-px w-full bg-[#DDD3C7]" />

            <div>
              <span className="text-[9px] tracking-[0.3em] text-[#A78C70]">
                THE CELEBRATION
              </span>

              <div className="mt-4 flex items-center gap-3">
                <Clock size={15} strokeWidth={1} />
                <span className="font-serif text-3xl">
                  {weddingLocation.reception.time}
                </span>
              </div>

              <p className="mt-2 text-xs text-[#8A7D70]">
                {weddingLocation.reception.label}
              </p>
            </div>
          </div>
        </div>

        {/* Venue Address */}
        <div className="venue-text-reveal mt-24 border-t border-[#DDD3C7] pt-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-5">
              <span className="text-[9px] tracking-[0.3em] text-[#A78C70]">
                THE DESTINATION
              </span>

              <h3 className="mt-5 font-serif text-3xl md:text-4xl">
                {weddingLocation.venue.name}
              </h3>

              <p className="mt-4 flex items-start gap-3 text-sm leading-7 text-[#8A7D70]">
                <MapPin
                  size={15}
                  strokeWidth={1}
                  className="mt-1 shrink-0 text-[#A78C70]"
                />
                {weddingLocation.venue.address}
              </p>
            </div>

            {/* Navigation button */}
            <div className="md:col-span-4 md:col-start-9 md:flex md:justify-end">
              <motion.a
                href={weddingLocation.venue.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-5 border border-[#C7B29A] px-7 py-5 transition-colors duration-500 hover:bg-[#40372F] hover:text-[#F7F4EE]"
                whileHover={{ x: 5 }}
                transition={{ duration: 0.4 }}
              >
                <Navigation size={16} strokeWidth={1} />

                <span className="text-[10px] tracking-[0.25em]">
                  GET DIRECTIONS
                </span>

                <ArrowUpRight
                  size={14}
                  className="transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </motion.a>
            </div>
          </div>
        </div>

        {/* Closing editorial note */}
        <div className="venue-text-reveal mt-32 text-center">
          <span className="font-serif text-6xl italic text-[#C7B29A]">
            See you there.
          </span>

          <p className="mt-6 text-[9px] tracking-[0.35em] text-[#A78C70]">
            WE LOOK FORWARD TO CELEBRATING WITH YOU
          </p>
        </div>
      </div>
    </section>
  );
}
