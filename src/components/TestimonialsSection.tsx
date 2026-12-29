import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';

const TESTIMONIALS = [
  {
    id: 't1',
    name: 'Aarav Malhotra',
    initials: 'AM',
    city: 'Mumbai',
    quote: 'Absolutely love the collection! Oudraven lasts all day on skin and silk, and the flacon looks genuinely regal.',
  },
  {
    id: 't2',
    name: 'Priya Sharma',
    initials: 'PS',
    city: 'New Delhi',
    quote: 'Elegant packaging and unforgettable fragrances. Divera has quickly become my everyday signature.',
  },
  {
    id: 't3',
    name: 'Rohan Mehta',
    initials: 'RM',
    city: 'Bengaluru',
    quote: 'Truly luxurious scents with real depth. Ambravex feels effortless from morning coffee straight to dinner.',
  },
  {
    id: 't4',
    name: 'Ananya Deshmukh',
    initials: 'AD',
    city: 'Pune',
    quote: 'Majestor and Royal Dominion exceeded every expectation. The amber-oud drydown is simply iconic.',
  },
];

export const TestimonialsSection: React.FC = () => {
  const [startIdx, setStartIdx] = useState(0);

  const visible = [
    TESTIMONIALS[startIdx % TESTIMONIALS.length],
    TESTIMONIALS[(startIdx + 1) % TESTIMONIALS.length],
    TESTIMONIALS[(startIdx + 2) % TESTIMONIALS.length],
  ];

  return (
    <section
      className="bg-[#FAF8F5] py-14 pb-20 md:py-16 md:pb-24"
      aria-label="What Our Customers Say"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium tracking-[0.18em] text-[#7D7265] uppercase">
              What Our Customers Say
            </p>
            <h2 className="mt-1 font-serif text-3xl font-medium text-[#1C1814] md:text-4xl">
              Real People. Lasting Impressions.
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setStartIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
              aria-label="Previous reviews"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DDD4C7] bg-white text-[#1C1814] transition-colors hover:border-[#17120E] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setStartIdx((i) => (i + 1) % TESTIMONIALS.length)}
              aria-label="Next reviews"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DDD4C7] bg-white text-[#1C1814] transition-colors hover:border-[#17120E] cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-8 flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 no-scrollbar -mx-5 px-5 md:mx-0 md:px-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible">
          {visible.map((t) => (
            <blockquote
              key={t.id}
              className="flex min-w-[82vw] shrink-0 snap-start flex-col justify-between rounded-2xl border border-[#EAE3D8] bg-white p-5 sm:min-w-[60vw] md:min-w-0 md:p-6"
            >
              <p className="text-sm leading-relaxed text-[#4B443D]">
                “{t.quote}”
              </p>
              <div className="mt-6 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#241911] text-xs font-semibold text-[#E5C878]">
                    {t.initials}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#1C1814]">{t.name}</p>
                    <p className="text-[11px] text-[#7D7265]">{t.city}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-0.5 text-[#D99B26]" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </span>
              </div>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
};
