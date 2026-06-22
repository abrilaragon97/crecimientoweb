// ============================================================
//  Belgium Population Growth – population_data.js
// ============================================================

const BELGIUM_DATA = {
  national: {
    name: "Bélgica",
    region: "País",
    years: [1950,1960,1970,1980,1990,2000,2010,2020,2023,2030,2040,2050],
    population: [8639369,9153489,9650944,9846256,9969265,10335919,10920272,11589623,11754004,12050000,12450000,12800000],
    density: 284,
    area: 30528,
    birthRate: 10.1,
    deathRate: 10.2,
    growthRate: 0.58,
    capital: "Bruselas"
  },
  cities: {
    brussels: {
      name: "Bruselas",
      region: "Región de Bruselas-Capital",
      years: [1950,1960,1970,1980,1990,2000,2010,2020,2023],
      population: [995000,1062000,1073000,976000,951000,978000,1089000,1218000,1253000],
      density: 7632,
      area: 161.4,
      birthRate: 12.4,
      deathRate: 9.8,
      growthRate: 1.20,
      color: "#3d5af1",
      cx: 310, cy: 310  // SVG coordinates
    },
    antwerp: {
      name: "Amberes",
      region: "Flandes",
      years: [1950,1960,1970,1980,1990,2000,2010,2020,2023],
      population: [267000,257000,223000,192000,461000,448000,491000,529000,543000],
      density: 2662,
      area: 204.5,
      birthRate: 11.8,
      deathRate: 9.5,
      growthRate: 0.95,
      color: "#2ab7ca",
      cx: 335, cy: 190
    },
    ghent: {
      name: "Gante",
      region: "Flandes",
      years: [1950,1960,1970,1980,1990,2000,2010,2020,2023],
      population: [160000,155000,148000,232000,226000,224000,242000,264000,272000],
      density: 1520,
      area: 156.2,
      birthRate: 11.2,
      deathRate: 9.1,
      growthRate: 0.88,
      color: "#5b73f5",
      cx: 195, cy: 240
    },
    liege: {
      name: "Lieja",
      region: "Valonia",
      years: [1950,1960,1970,1980,1990,2000,2010,2020,2023],
      population: [160000,156000,145000,218000,195000,182000,187000,197000,201000],
      density: 2740,
      area: 69.4,
      birthRate: 11.5,
      deathRate: 10.8,
      growthRate: 0.65,
      color: "#e8a838",
      cx: 490, cy: 340
    },
    bruges: {
      name: "Brujas",
      region: "Flandes",
      years: [1950,1960,1970,1980,1990,2000,2010,2020,2023],
      population: [52000,51000,51000,118000,116000,116000,117000,119000,120000],
      density: 1130,
      area: 138.4,
      birthRate: 10.1,
      deathRate: 10.5,
      growthRate: 0.42,
      color: "#27ae60",
      cx: 140, cy: 175
    },
    namur: {
      name: "Namur",
      region: "Valonia",
      years: [1950,1960,1970,1980,1990,2000,2010,2020,2023],
      population: [32000,33000,31000,102000,103000,105000,107000,113000,115000],
      density: 290,
      area: 175.2,
      birthRate: 10.8,
      deathRate: 10.1,
      growthRate: 0.58,
      color: "#e84040",
      cx: 360, cy: 420
    }
  }
};

// ── Differential Equation Models ────────────────────────────

/**
 * Malthus / Exponential growth model
 * dP/dt = r * P
 * Solution: P(t) = P0 * e^(r*t)
 */
function malthusModel(P0, r, years) {
  return years.map(t => Math.round(P0 * Math.exp(r * t)));
}

/**
 * Logistic growth model
 * dP/dt = r * P * (1 - P/K)
 * Solution: P(t) = K / (1 + ((K - P0) / P0) * e^(-r*t))
 */
function logisticModel(P0, r, K, years) {
  return years.map(t => {
    const val = K / (1 + ((K - P0) / P0) * Math.exp(-r * t));
    return Math.round(val);
  });
}

/**
 * Numerical solution via Euler method (for visualization)
 * dP/dt = f(t, P)
 */
function eulerMethod(P0, r, K, tMax, dt, model) {
  const times = [], pops = [];
  let t = 0, P = P0;
  while (t <= tMax) {
    times.push(t);
    pops.push(Math.round(P));
    let dP;
    if (model === 'malthus') dP = r * P;
    else dP = r * P * (1 - P / K);
    P += dP * dt;
    t += dt;
  }
  return { times, pops };
}

/**
 * Growth rate (derivative) at a point
 */
function growthRate(P, r, K, model) {
  if (model === 'malthus') return r * P;
  return r * P * (1 - P / K);
}

/**
 * Format large numbers
 */
function formatPop(n) {
  if (n >= 1e6) return (n/1e6).toFixed(2) + 'M';
  if (n >= 1e3) return (n/1e3).toFixed(0) + 'K';
  return n.toString();
}
