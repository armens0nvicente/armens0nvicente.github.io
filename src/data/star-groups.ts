// Conjuntos da estrela de 4 pontas (arquivo star.png), estrela a estrela, para a animação de bouncing em sequência.
// Posições e larguras em % da caixa do conjunto.
export const starGroups = {
  horizontal: {
    width: 274, height: 106,
    pieces: [
      { l: 0.4, t: 5, w: 31 }, { l: 38, t: 32, w: 12 },
      { l: 58, t: 32, w: 12 }, { l: 78, t: 32, w: 12 },
    ],
  },
} as const;
