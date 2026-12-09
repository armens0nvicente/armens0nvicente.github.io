// Conjuntos de estrelas separados em peças (mesma arte original, recortada estrela a estrela)
// para a animação de bouncing em sequência. Posições em % do arquivo original.
export const starGroups = {
  vertical: {
    src: 'star-group', width: 104, height: 273,
    pieces: [
      { l: 0, t: 0, w: 100 }, { l: 13.462, t: 32.234, w: 73.077 },
      { l: 12.5, t: 53.846, w: 75 }, { l: 13.462, t: 76.557, w: 73.077 },
    ],
  },
  horizontal: {
    src: 'star-group-h', width: 274, height: 106,
    pieces: [
      { l: 0.365, t: 0, w: 31.022 }, { l: 31.387, t: 12.264, w: 22.628 },
      { l: 54.015, t: 12.264, w: 22.628 }, { l: 76.642, t: 12.264, w: 22.628 },
    ],
  },
} as const;
