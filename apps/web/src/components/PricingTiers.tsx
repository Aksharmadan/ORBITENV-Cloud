'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { PRICING } from '@/lib/orbit-data';

export default function PricingTiers() {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {PRICING.map((tier, i) => (
        <motion.div
          key={tier.name}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.08 }}
          className={`relative rounded-2xl p-7 ${tier.highlight ? 'grad-rotate' : 'glass'}`}
        >
          {tier.highlight && (
            <span className="absolute -top-3 left-7 rounded-full bg-orbit px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              Most popular
            </span>
          )}
          <h3 className="font-display text-lg text-ink">{tier.name}</h3>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="font-display text-4xl text-ink">{tier.price}</span>
            <span className="text-sm text-muted">/ {tier.cadence}</span>
          </div>
          <ul className="mt-6 space-y-3">
            {tier.features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-ink/90">
                <Check size={15} className="mt-0.5 shrink-0 text-pulse" /> {f}
              </li>
            ))}
          </ul>
          <Link
            href="/auth"
            className={`mt-7 block rounded-xl py-3 text-center text-sm font-medium transition-all ${
              tier.highlight ? 'cta-glow bg-orbit text-white' : 'border border-hairline text-ink hover:border-active hover:bg-white/5'
            }`}
          >
            {tier.cta}
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
