export function formatDateToBrazilian(date: Date): string {
  return date.toLocaleDateString("pt-BR");
}

export function formatDateForInput(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function formatTimeFromDate(date: Date): string {
  return date.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function isToday(date: Date): boolean {
  const today = new Date();
  return date.toDateString() === today.toDateString();
}

export function isYesterday(date: Date): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return date.toDateString() === yesterday.toDateString();
}

export function formatDateHeader(date: Date): string {
  if (isToday(date)) {
    return `Hoje - ${formatDateToBrazilian(date)}`;
  }
  
  if (isYesterday(date)) {
    return `Ontem - ${formatDateToBrazilian(date)}`;
  }

  const now = new Date();
  const timeDiff = now.getTime() - date.getTime();
  const daysDiff = Math.floor(timeDiff / (1000 * 3600 * 24));

  if (daysDiff >= 2 && daysDiff <= 7) {
    return `${daysDiff} dias atrás - ${formatDateToBrazilian(date)}`;
  }

  if (daysDiff > 7 && daysDiff <= 14) {
    return `Semana Passada - ${formatDateToBrazilian(date)}`;
  }

  if (daysDiff > 14 && daysDiff <= 30) {
    const weeksDiff = Math.floor(daysDiff / 7);
    return `${weeksDiff} semanas atrás - ${formatDateToBrazilian(date)}`;
  }

  return formatDateToBrazilian(date);
}
