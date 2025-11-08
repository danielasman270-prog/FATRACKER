export function calculateDepreciation(cost, life) {
  const price = Number(cost) || 0;
  const years = Number(life) || 1;
  // Straight-line commercial per year
  const commercial = Math.round(((price) / years));
  // For fiscal, we leave flexibility: simple example: same as commercial
  const fiscal = Math.round(((price) / years));
  return { commercial, fiscal };
}
