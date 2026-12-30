/** Remove acentos e espaços e passa para maiúsculas, para comparar respostas. */
export function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '')
    .toUpperCase();
}

const sortLetters = (value: string) => [...normalize(value)].sort().join('');

/** As letras das pistas conseguem formar a senha? */
export function lettersMatchPassword(letters: string[], password: string): boolean {
  return sortLetters(letters.join('')) === sortLetters(password);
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
