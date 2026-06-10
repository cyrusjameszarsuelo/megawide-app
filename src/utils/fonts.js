export const Gotham = {
  light: 'Gotham-Light',
  medium: 'Gotham-Medium',
  bold: 'Gotham-Bold',
  black: 'Gotham-Black',
};

export function gothamForWeight(fontWeight) {
  if (!fontWeight) return { fontFamily: Gotham.medium, fontWeight: 'normal' };

  const weightStr = String(fontWeight);
  if (weightStr === 'bold') return { fontFamily: Gotham.bold, fontWeight: 'normal' };
  if (weightStr === 'normal') return { fontFamily: Gotham.medium, fontWeight: 'normal' };

  const weightNum = Number.parseInt(weightStr, 10);
  if (Number.isNaN(weightNum)) return { fontFamily: Gotham.medium, fontWeight: 'normal' };

  if (weightNum >= 800) return { fontFamily: Gotham.black, fontWeight: 'normal' };
  if (weightNum >= 600) return { fontFamily: Gotham.bold, fontWeight: 'normal' };
  if (weightNum <= 300) return { fontFamily: Gotham.light, fontWeight: 'normal' };
  return { fontFamily: Gotham.medium, fontWeight: 'normal' };
}
