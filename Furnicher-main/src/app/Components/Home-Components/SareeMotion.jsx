"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

export function Reveal({ children, className }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={false}
      whileInView={reduced ? undefined : { y: [14, 0], opacity: [0.65, 1] }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55 }}
    >
      {children}
    </motion.div>
  );
}

export function SareeHero({ children }) {
  const section = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "13%"]);

  return (
    <section ref={section} className="saree-hero" aria-labelledby="saree-hero-title">
      <motion.div className="saree-hero-media" style={reduced ? undefined : { y }}>
        <img src="/images/saree/hero.jpg" alt="" fetchPriority="high" />
      </motion.div>
      <div className="saree-shell saree-hero-inner">{children}</div>
    </section>
  );
}
