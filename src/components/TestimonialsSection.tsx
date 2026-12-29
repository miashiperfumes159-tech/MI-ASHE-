import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';

const TESTIMONIALS = [
  {
    id: 't1',
    name: 'Aarav M.',
    initials: 'AM',
    city: 'Mumbai',
    quote: 'Absolutely love the collection! Oudraven lasts all day on skin and silk, and the bottle looks genuinely regal.',
  },
  {
    id: 't2',
    name: 'Priya S.',
    initials: 'PS',
    city: 'New Delhi',
    quote: 'Elegant packaging and unforgettable fragrances. Divera has quickly become my everyday signature scent.',
  },
  {
    id: 't3',
    name: 'Rohan M.',
    initials: 'RM',
    city: 'Bengaluru',
    quote: 'Truly luxurious scents with real depth. Ambravex feels effortless from morning coffee straight to dinner.',
  },
  {
    id: 't4',
    name: 'Ananya D.',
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

  const prev = () => setStartIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  const next = () => setStartIdx((i) => (i + 1) % TESTIMONIALS.length);

  return (
    <section
      className="bg-[#FAF8F5] py-14 pb-20 md:py-16 md:pb-20"
      aria-label="What Our Customers Say"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="text-center">
          <h2 className="text-[12px] font-semibold tracking-[0.22em] text-[#1C1814] uppercase">
            What Our Customers Say
          </h2>
          <div className="mx-auto mt-2.5 flex max-w-[160px] items-center justify-center gap-2" aria-hidden="true">
            <span className="h-px flex-1 bg-[#D8C59B]" />
            <span className="h-1.5 w-1.5 rotate-45 border border-[#B48C3C]" />
            <span className="h-px flex-1 bg-[#D8C59B]" />
          </div>
        </div>

        <div className="relative mt-8 flex items-center gap-3">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous reviews"
            className="hidden md:inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#DCD4C8] bg-white text-[#1C1814] transition-colors hover:border-[#B48C3C] hover:text-[#9E792C] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex flex-1 gap-4 overflow-x-auto snap-x snap-mandatory pb-2 no-scrollbar -mx-5 px-5 md:mx-0 md:px-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible">
            {visible.map((t) => (
              <blockquote
                key={t.id}
                className="flex min-w-[82vw] shrink-0 snap-start flex-col justify-between rounded-xl border border-[#EAE3D8] bg-white p-5 sm:min-w-[60vw] md:min-w-0 md:p-6"
              >
                <p className="text-[13px] leading-relaxed text-[#4B443D]">
                  <span className="mr-1 font-serif text-lg leading-none text-[#B48C3C]">“</span>
                  {t.quote}
                </p>
                <div className="mt-5 flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1C1611] text-xs font-semibold text-[#D9B66B]">
                    {t.initials}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#1C1814]">{t.name}</p>
                    <div className="mt-0.5 flex items-center gap-0.5 text-[#D99B26]" aria-label="5 out of 5 stars">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-current" />
                      ))}
                    </div>
                  </div>
                </div>
              </blockquote>
            ))}
          </div>

          <button
            type="button"
            onClick={next}
            aria-label="Next reviews"
            className="hidden md:inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#DCD4C8] bg-white text-[#1C1814] transition-colors hover:border-[#B48C3C] hover:text-[#9E792C] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Pagination Dots */}
        <div className="mt-5 flex items-center justify-center gap-2" aria-hidden="true">
          {TESTIMONIALS.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setStartIdx(i)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                startIdx === i ? 'w-5 bg-[#B48C3C]' : 'w-1.5 bg-[#D8D0C5]'
              }`}
              aria-label={`View review ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
