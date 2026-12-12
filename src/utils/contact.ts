import { Alert, Linking, Share } from 'react-native';
import type { Course, Institute } from '../types';

const withProtocol = (url: string) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

/** Sri Lankan local numbers (0771234567) -> international digits for wa.me (94771234567). */
export const whatsappDigits = (phone: string): string => {
  const digits = phone.replace(/\D/g, '');
  return digits.startsWith('0') ? `94${digits.slice(1)}` : digits;
};

async function open(url: string, failTitle: string) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert(failTitle, 'Could not open this on your device.');
  }
}

export const callInstitute = (i: Institute) => i.phone && open(`tel:${i.phone}`, 'Call');
export const whatsappInstitute = (i: Institute) => i.phone && open(`https://wa.me/${whatsappDigits(i.phone)}`, 'WhatsApp');
export const emailInstitute = (i: Institute) => i.email && open(`mailto:${i.email}`, 'Email');
export const websiteInstitute = (i: Institute) => i.website && open(withProtocol(i.website), 'Website');
export const directionsToInstitute = (i: Institute) =>
  open(
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${i.name} ${i.address || i.district}`)}`,
    'Directions'
  );

export const shareCourse = (c: Course) =>
  Share.share({
    message:
      `${c.name} (NVQ Level ${c.nvqLevel})\n` +
      `${c.institute.name}, ${c.institute.district}\n` +
      `${c.durationMonths} months · LKR ${Number(c.feeLkr).toLocaleString('en-US')}\n` +
      `Found on NVQ Course Finder`,
  });
