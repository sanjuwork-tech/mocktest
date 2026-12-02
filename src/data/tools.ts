/** The rank and college predictors, shared by the header menu and the home page. Paths match src/app/tools/*. */
export const PREDICTORS = [
  { href: "/tools/jee-main-rank-predictor", title: "JEE Main rank predictor", subtitle: "Percentile to All-India rank" },
  { href: "/tools/jee-main-college-predictor", title: "JEE Main college predictor", subtitle: "NITs, IIITs and GFTIs near your rank" },
  { href: "/tools/neet-rank-predictor", title: "NEET rank predictor", subtitle: "Marks to All India Rank" },
  { href: "/tools/neet-college-predictor", title: "NEET college predictor", subtitle: "Government MBBS and BDS seats near your rank" },
] as const;
