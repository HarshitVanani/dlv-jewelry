// Business settings. The admin panel will manage these later.

/** WhatsApp number for orders and custom requests, with country code, no "+". Set before going live. */
export const WHATSAPP = '910000000000';

export const whatsappLink = (text: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
