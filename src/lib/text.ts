/** Deixa só letras e números, sem acento e em maiúsculas: "Bianca + 27" vira "BIANCA27". */
export function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/gi, '')
    .toUpperCase();
}

const sortLetters = (value: string) => [...normalize(value)].sort().join('');

/** Separa "es[c]ondem" em trechos comuns e destacados. */
export function parseMarks(text: string): { text: string; marked: boolean }[] {
  return text
    .split(/(\[[^\]]+\])/)
    .filter(Boolean)
    .map((part) => (/^\[.+\]$/.test(part) ? { text: part.slice(1, -1), marked: true } : { text: part, marked: false }));
}

/** Letras destacadas no enigma, prontas para comparar com a letra-chave. */
export const markedLetters = (text: string) =>
  normalize(
    parseMarks(text)
      .filter((part) => part.marked)
      .map((part) => part.text)
      .join(''),
  );

/** Números da senha (o "27"), que não vêm das pistas. */
export const passwordDigits = (password: string) => [...password.replace(/\D/g, '')];

/** As letras das pistas conseguem formar a parte de letras da senha? */
export function lettersMatchPassword(letters: string[], password: string): boolean {
  return sortLetters(letters.join('')) === sortLetters(password.replace(/\d/g, ''));
}

/** Embaralha sem nunca devolver a resposta pronta (quando isso é possível). */
export function shuffleAvoiding(indexes: number[], letters: string[], answer: string): number[] {
  const target = normalize(answer);
  let result = indexes;
  for (let attempt = 0; attempt < 20; attempt++) {
    result = [...result];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    if (normalize(result.map((i) => letters[i]).join('')) !== target) break;
  }
  return result;
}