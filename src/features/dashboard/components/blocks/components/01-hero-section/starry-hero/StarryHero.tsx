"use client";

import { Suspense, useEffect, useRef } from "react";
import gsap from "gsap";
import "./starry-hero.css";
import StarryScene from "./StarryScene";

const HeroContent=()=> {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
      });

      tl.from(".hero-eyebrow", {
        y: 20,
        opacity: 0,
        duration: 0.8,
      })
        .from(
          ".hero-title",
          {
            y: 80,
            opacity: 0,
            duration: 1.2,
            stagger: 0.15,
          },
          "-=0.4"
        )
        .from(
          ".hero-date",
          {
            y: 20,
            opacity: 0,
            duration: 0.8,
          },
          "-=0.5"
        )
        .from(
          ".hero-button",
          {
            y: 20,
            opacity: 0,
            duration: 0.8,
          },
          "-=0.4"
        )
        .from(
          ".hero-scroll",
          {
            opacity: 0,
            duration: 1,
          },
          "-=0.3"
        );

      gsap.to(".hero-title", {
        y: -12,
        duration: 4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, contentRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="hero-content" ref={contentRef}>
      <div className="hero-eyebrow">
        OUR WEDDING INVITATION
      </div>

      <h1 className="hero-title">
        <span>David</span>
        <span className="ampersand">&</span>
        <span>Emily</span>
      </h1>

      <p className="hero-date">
        OCTOBER 25, 2026
        <span> · </span>
        TAIPEI
      </p>

      <p className="hero-description">
        Two souls, one beautiful journey.
        <br />
        We would love you to be part of our story.
      </p>

      <a href="#rsvp" className="hero-button">
        JOIN OUR CELEBRATION
        <span>↗</span>
      </a>

      <div className="hero-scroll">
        <span className="scroll-line" />
        SCROLL TO DISCOVER
      </div>
    </div>
  );
}

export default function StarryHero({ type }: { type: number }) {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const handleMouseMove = (event: MouseEvent) => {
      const rect = hero.getBoundingClientRect();

      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      gsap.to(".hero-content", {
        x: x * 18,
        y: y * 12,
        duration: 1,
        ease: "power2.out",
      });

      gsap.to(".hero-background", {
        x: x * -20,
        y: y * -15,
        duration: 1.5,
        ease: "power2.out",
      });
    };

    hero.addEventListener("mousemove", handleMouseMove);

    return () => {
      hero.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <section className="wedding-hero" ref={heroRef}>
      <div className="hero-background" />

      <nav className="hero-nav">
        <a href="#" className="nav-logo">
          D <span>&</span> E
        </a>

        <div className="nav-links">
          <a href="#story">OUR STORY</a>
          <a href="#details">DETAILS</a>
          <a href="#rsvp">RSVP</a>
        </div>
      </nav>

      <div className="hero-scene">
        <Suspense fallback={null}>
          <StarryScene type={type}/>
        </Suspense>
      </div>

      <HeroContent />

      <div className="hero-bottom">
        <span>TAIPEI, TAIWAN</span>
        <span>MADE WITH LOVE ♡</span>
      </div>
    </section>
  );
}
