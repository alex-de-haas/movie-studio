export const estimateScriptSalePrice = (boxOfficePotentialForecast: number, artisticValueForecast: number) => {
  const normalizedBoxOffice = Math.max(0, Math.min(100, boxOfficePotentialForecast));
  const normalizedArtistic = Math.max(0, Math.min(100, artisticValueForecast));
  return 5_500 + Math.round(normalizedBoxOffice * 210 + normalizedArtistic * 70);
};

/** Use the same canonical quote for the completion button and the sale transaction. */
export const scriptSalePrice = (project: { boxOfficePotentialForecast?: number; artisticValueForecast?: number; boxOfficePotentialLevel: number; artisticValueLevel: number }) => {
  const quality = (level: number) => Math.round(Math.max(0, Math.min(10, level)) * 10);
  return estimateScriptSalePrice(project.boxOfficePotentialForecast ?? quality(project.boxOfficePotentialLevel), project.artisticValueForecast ?? quality(project.artisticValueLevel));
};
