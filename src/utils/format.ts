import { Currency } from '../types';

export function formatPrice(price: number, currency: Currency = 'FC'): string {
  if (currency === 'FC') {
    // Congolese Franc: formatted with spaces, no decimal needed if integer
    const formatted = new Intl.NumberFormat('fr-CD', {
      maximumFractionDigits: 0,
    }).format(price);
    return `${formatted} FC`;
  }

  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(price);
  }

  if (currency === 'EUR') {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 2,
    }).format(price);
  }

  if (currency === 'CNY' || currency === 'RMB') {
    return `¥ ${new Intl.NumberFormat('zh-CN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(price)}`;
  }

  return `${price} ${currency}`;
}

export function formatDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoString;
  }
}

export function truncate(text: string, maxLength: number): string {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '…';
}
