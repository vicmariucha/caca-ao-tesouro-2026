/** Brasília não tem horário de verão desde 2019: UTC-3 o ano inteiro. */
const OFFSET = '-03:00';
const OFFSET_MS = 3 * 60 * 60 * 1000;

/** Timestamp -> "2027-01-01T00:00:00" no relógio de Brasília (para datetime-local). */
export function toBrasiliaInput(ms: number): string {
  return new Date(ms - OFFSET_MS).toISOString().slice(0, 19);
}

/** Timestamp -> ISO com o fuso de Brasília, ex.: 2027-01-01T00:00:00-03:00 */
export function toBrasiliaIso(ms: number): string {
  return toBrasiliaInput(ms) + OFFSET;
}

/** Valor de um datetime-local, lido como horário de Brasília. NaN se inválido. */
export function fromBrasiliaInput(value: string): number {
  const withSeconds = value.length === 16 ? `${value}:00` : value;
  return Date.parse(withSeconds + OFFSET);
}

export function formatBrasilia(ms: number): string {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
    .format(ms)
    .replace(',', ' //');
}

/** Duração em HH:MM:SS. As horas passam de 24 quando faltam dias. */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const pad = (n: number) => String(n).padStart(2, '0');
  return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60].map(pad).join(':');
}
