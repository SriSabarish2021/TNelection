export const PARTIES_DATA = [
  { name:"DMK",    full:"Dravida Munnetra Kazhagam",              pct:49.48, vote:34.0, alliance:0.82, anti:0.62, social:0.75, media:0.60, caste:0.60, welfare:16, cand:7.0, spend:0.78, color:"#E84B3A", founded:1949, seats: 159 },
  { name:"AIADMK", full:"All India Anna Dravida Munnetra Kazhagam", pct:34.18, vote:30.0, alliance:0.65, anti:0.35, social:0.55, media:0.50, caste:0.68, welfare:10, cand:6.5, spend:0.65, color:"#2563EB", founded:1972, seats: 75 },
  { name:"TVK",    full:"Tamilaga Vettri Kazhagam",               pct:9.14,  vote:8.0,  alliance:0.30, anti:0.10, social:0.85, media:0.70, caste:0.50, welfare:0,  cand:6.8, spend:0.55, color:"#7C3AED", founded:2024, seats: 2 },
  { name:"MNM",    full:"Makkal Needhi Maiam",                    pct:3.07,  vote:2.5,  alliance:0.15, anti:0.10, social:0.55, media:0.40, caste:0.30, welfare:0,  cand:5.8, spend:0.25, color:"#DB2777", founded:2018, seats: 0 },
  { name:"BJP",    full:"Bharatiya Janata Party",                 pct:1.69,  vote:5.0,  alliance:0.35, anti:0.20, social:0.65, media:0.45, caste:0.28, welfare:8,  cand:5.5, spend:0.60, color:"#EA580C", founded:1980, seats: 0 },
  { name:"PMK",    full:"Pattali Makkal Katchi",                  pct:0.81,  vote:6.0,  alliance:0.55, anti:0.25, social:0.40, media:0.40, caste:0.80, welfare:4,  cand:6.0, spend:0.45, color:"#059669", founded:1989, seats: 0 },
  { name:"AMMK",   full:"Amma Makkal Munnetra Kazhagam",          pct:0.81,  vote:4.5,  alliance:0.25, anti:0.30, social:0.30, media:0.30, caste:0.55, welfare:2,  cand:5.0, spend:0.35, color:"#D97706", founded:2018, seats: 0 },
  { name:"DMDK",   full:"Desiya Murpokku Dravida Kazhagam",       pct:0.81,  vote:3.5,  alliance:0.30, anti:0.20, social:0.25, media:0.28, caste:0.45, welfare:2,  cand:5.2, spend:0.30, color:"#6B7280", founded:2005, seats: 0 },
];

export const MODELS = [
  { name:"Logistic Regression", cv:"1.0000 ± 0.0000", testAuc:"1.0000", testAcc:"1.0000", best:true },
  { name:"Random Forest",       cv:"1.0000 ± 0.0000", testAuc:"1.0000", testAcc:"1.0000", best:false },
  { name:"XGBoost",             cv:"1.0000 ± 0.0000", testAuc:"1.0000", testAcc:"1.0000", best:false },
  { name:"Gradient Boosting",   cv:"1.0000 ± 0.0000", testAuc:"1.0000", testAcc:"1.0000", best:false },
  { name:"SVM",                 cv:"1.0000 ± 0.0000", testAuc:"1.0000", testAcc:"1.0000", best:false },
  { name:"Ensemble (Voting)",   cv:"—",               testAuc:"1.0000", testAcc:"1.0000", best:false },
];

export const FEATURES = [
  { name:"vote × alliance interaction", score:0.1487 },
  { name:"welfare scheme count",        score:0.1382 },
  { name:"vote share",                  score:0.1156 },
  { name:"welfare × candidate score",   score:0.1100 },
  { name:"seat share",                  score:0.1068 },
  { name:"campaign spend",              score:0.1018 },
  { name:"media coverage",              score:0.0863 },
  { name:"alliance bonus",              score:0.0845 },
  { name:"net favorability",            score:0.0442 },
  { name:"candidate reputation",        score:0.0416 },
];

export const CORR = [
  { name:"welfare scheme",   r:0.8436 },
  { name:"media coverage",   r:0.8432 },
  { name:"vote share",       r:0.7872 },
  { name:"seat share",       r:0.7651 },
  { name:"campaign spend",   r:0.7571 },
  { name:"alliance bonus",   r:0.7135 },
  { name:"candidate rep",    r:0.7009 },
  { name:"caste factor",     r:0.3495 },
  { name:"social media",     r:0.1123 },
  { name:"anti-incumbency",  r:-0.0118 },
];

export const HISTORY_YEARS = [1977,1980,1984,1989,1991,1996,2001,2006,2011,2016,2021];
export const WINNERS_MAP = {
  1977:"AIADMK", 1980:"DMK", 1984:"AIADMK", 1989:"DMK", 1991:"AIADMK",
  1996:"DMK", 2001:"AIADMK", 2006:"DMK", 2011:"AIADMK", 2016:"AIADMK", 2021:"DMK"
};
export const DMK_VOTES   = [30,37,34,32,37,35,31,36,35,33,38];
export const AIADMK_VOTES = [40,28,40,36,32,30,38,30,40,40,30];

export const WIN_RATES = [
  { name:"AIADMK", rate:0.545 },
  { name:"DMK",    rate:0.455 },
  { name:"Congress", rate:0 },
  { name:"BJP",    rate:0 },
  { name:"PMK",    rate:0 },
  { name:"MDMK",   rate:0 },
  { name:"VCK",    rate:0 },
  { name:"CPI",    rate:0 },
  { name:"CPM",    rate:0 },
  { name:"DMDK",   rate:0 },
  { name:"AMMK",   rate:0 },
  { name:"TVK",    rate:0 },
  { name:"NTK",    rate:0 },
  { name:"MNM",    rate:0 },
];
