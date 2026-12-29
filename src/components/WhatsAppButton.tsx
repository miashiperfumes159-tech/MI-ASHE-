import React from 'react';
import { WHATSAPP_DISPLAY, getWhatsAppUrl } from '../data/perfumes';

/**
 * Floating WhatsApp Concierge button styled in Mia She's espresso-and-gold palette.
 * Positioned above the mobile Android bottom nav bar so it never overlaps navigation tabs.
 */
export const WhatsAppButton: React.FC = () => {
  const href = getWhatsAppUrl(
    'Hello Mia She Luxury Perfumes, I would like assistance choosing a fragrance or placing an order.'
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat with Mia She on WhatsApp at ${WHATSAPP_DISPLAY}`}
      className="group fixed bottom-[76px] right-4 z-40 inline-flex h-12 items-center gap-2 rounded-full border border-[#C9A45C]/60 bg-[#17120E] px-3.5 text-[#FAF8F5] shadow-xl shadow-black/25 transition-all hover:border-[#E5C878] hover:bg-[#2A1E15] active:scale-95 md:bottom-6 md:right-6 md:h-12 md:px-4"
    >
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.22 8.22 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23-1.48 0-2.93-.39-4.19-1.15l-.3-.17-3.12.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24m4.52 11.65c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.66.31-.23.25-.87.85-.87 2.07s.89 2.4 1.01 2.57c.13.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.07-.1-.23-.17-.48-.29" />
        </svg>
      </span>
      <span className="hidden text-xs font-medium tracking-[0.03em] text-[#FAF8F5] sm:inline whitespace-nowrap">
        WhatsApp
      </span>
    </a>
  );
};
