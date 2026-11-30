export function formatClp(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? '-' : '';
  const amount = Math.abs(rounded).toLocaleString('es-CL');
  return `${sign}$${amount}`;
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('es-CL', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function formatWhen(iso: string): string {
  return new Intl.DateTimeFormat('es-CL', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function formatDay(date = new Date()): string {
  const label = new Intl.DateTimeFormat('es-CL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function isSameDay(iso: string, now = new Date()): boolean {
  const date = new Date(iso);
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

export function ticketLabel(number: number): string {
  return String(number).padStart(4, '0');
}

export function digitsOnly(value: string, max = 9): string {
  return value.replace(/\D/g, '').slice(0, max);
}

export function payLabel(method: string): string {
  switch (method) {
    case 'efectivo':
      return 'Efectivo';
    case 'debito':
      return 'Débito';
    case 'mercadopago':
      return 'Mercado Pago';
    case 'bancochile':
      return 'Banco de Chile';
    case 'getnet':
      return 'Getnet';
    case 'transferencia':
      return 'Transferencia';
    case 'fiado':
      return 'Fiado';
    default:
      return method;
  }
}
