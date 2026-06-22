// ============================================================
//  Belgium Population Growth – charts.js
//  Uses Chart.js (loaded via CDN in index.html)
// ============================================================

let chartPopulation = null;
let chartGrowthRate = null;
let chartComparison = null;
let chartPhase     = null;

const CHART_COLORS = {
  historical: 'rgba(61,90,241,1)',
  malthus:    'rgba(232,168,56,1)',
  logistic:   'rgba(39,174,96,1)',
  rate:       'rgba(42,183,202,1)',
  fill_h:     'rgba(61,90,241,.12)',
  fill_m:     'rgba(232,168,56,.12)',
  fill_l:     'rgba(39,174,96,.12)',
};

const CHART_DEFAULTS = {
  responsive: true,
  maintainAspectRatio: true,
  animation: { duration: 900, easing: 'easeInOutQuart' },
  plugins: {
    legend: {
      position: 'top',
      labels: {
        font: { family: 'Inter', size: 12 },
        padding: 16,
        usePointStyle: true,
        pointStyleWidth: 10
      }
    },
    tooltip: {
      backgroundColor: '#1a2340',
      titleFont: { family: 'Inter', size: 12, weight: '600' },
      bodyFont:  { family: 'Inter', size: 12 },
      padding: 12,
      cornerRadius: 8,
      callbacks: {
        label: ctx => ` ${formatPop(ctx.parsed.y)} hab.`
      }
    }
  },
  scales: {
    x: {
      grid: { color: '#eef0f8' },
      ticks: { font: { family:'Inter', size:11 }, color:'#9099b5' }
    },
    y: {
      grid: { color: '#eef0f8' },
      ticks: {
        font: { family:'Inter', size:11 },
        color:'#9099b5',
        callback: v => formatPop(v)
      }
    }
  }
};

// ── Main Population Chart ────────────────────────────────────
function initPopulationChart(cityKey) {
  const data = cityKey ? BELGIUM_DATA.cities[cityKey] : BELGIUM_DATA.national;
  const baseYear = data.years[0];
  const P0 = data.population[0];
  const r  = data.growthRate / 100;
  const K  = data.population[data.population.length-1] * 1.4;

  const futureYears = [2023,2025,2030,2035,2040,2045,2050];
  const allYears = [...new Set([...data.years, ...futureYears])].sort((a,b)=>a-b);
  const tAll = allYears.map(y => y - baseYear);
  const tHist = data.years.map(y => y - baseYear);

  const malthProj  = malthusModel(P0, r, tAll);
  const logisProj  = logisticModel(P0, r, K, tAll);

  const ctx = document.getElementById('chartPopulation').getContext('2d');
  if (chartPopulation) chartPopulation.destroy();

  chartPopulation = new Chart(ctx, {
    type: 'line',
    data: {
      labels: allYears,
      datasets: [
        {
          label: 'Histórico',
          data: allYears.map(y => {
            const i = data.years.indexOf(y);
            return i >= 0 ? data.population[i] : null;
          }),
          borderColor: CHART_COLORS.historical,
          backgroundColor: CHART_COLORS.fill_h,
          borderWidth: 2.5,
          pointRadius: 5,
          pointHoverRadius: 7,
          pointBackgroundColor: '#fff',
          pointBorderColor: CHART_COLORS.historical,
          pointBorderWidth: 2,
          fill: true,
          tension: 0.4,
          spanGaps: false
        },
        {
          label: 'Modelo Malthus',
          data: malthProj,
          borderColor: CHART_COLORS.malthus,
          backgroundColor: CHART_COLORS.fill_m,
          borderWidth: 2,
          borderDash: [6,3],
          pointRadius: 3,
          fill: false,
          tension: 0.4
        },
        {
          label: 'Modelo Logístico',
          data: logisProj,
          borderColor: CHART_COLORS.logistic,
          backgroundColor: CHART_COLORS.fill_l,
          borderWidth: 2,
          borderDash: [3,3],
          pointRadius: 3,
          fill: false,
          tension: 0.4
        }
      ]
    },
    options: {
      ...CHART_DEFAULTS,
      plugins: {
        ...CHART_DEFAULTS.plugins,
        tooltip: {
          ...CHART_DEFAULTS.plugins.tooltip,
          callbacks: {
            title: items => `Año ${items[0].label}`,
            label: ctx  => ` ${ctx.dataset.label}: ${formatPop(ctx.parsed.y)}`
          }
        }
      }
    }
  });
}

// ── Growth Rate Chart ────────────────────────────────────────
function initGrowthRateChart(cityKey) {
  const data = cityKey ? BELGIUM_DATA.cities[cityKey] : BELGIUM_DATA.national;
  const baseYear = data.years[0];
  const P0 = data.population[0];
  const r  = data.growthRate / 100;
  const K  = data.population[data.population.length-1] * 1.4;

  // Calculate annual growth rates from historical data
  const growthRates = [];
  for (let i = 1; i < data.years.length; i++) {
    const pPrev = data.population[i-1];
    const pCurr = data.population[i];
    const dt    = data.years[i] - data.years[i-1];
    const rate  = ((pCurr - pPrev) / pPrev) * 100 / dt;
    growthRates.push(rate.toFixed(3));
  }
  const rateYears = data.years.slice(1);

  const ctx = document.getElementById('chartGrowthRate').getContext('2d');
  if (chartGrowthRate) chartGrowthRate.destroy();

  chartGrowthRate = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: rateYears,
      datasets: [{
        label: 'Tasa de crecimiento anual (%)',
        data: growthRates,
        backgroundColor: growthRates.map(v =>
          parseFloat(v) >= 0 ? 'rgba(39,174,96,.7)' : 'rgba(232,64,64,.7)'
        ),
        borderColor: growthRates.map(v =>
          parseFloat(v) >= 0 ? 'rgba(39,174,96,1)' : 'rgba(232,64,64,1)'
        ),
        borderWidth: 1.5,
        borderRadius: 6
      }]
    },
    options: {
      ...CHART_DEFAULTS,
      plugins: {
        ...CHART_DEFAULTS.plugins,
        tooltip: {
          ...CHART_DEFAULTS.plugins.tooltip,
          callbacks: {
            title: i => `Período hasta ${i[0].label}`,
            label: ctx => ` Tasa: ${parseFloat(ctx.parsed.y).toFixed(3)}% / año`
          }
        }
      },
      scales: {
        ...CHART_DEFAULTS.scales,
        y: {
          ...CHART_DEFAULTS.scales.y,
          ticks: {
            font:{ family:'Inter', size:11 },
            color:'#9099b5',
            callback: v => v + '%'
          }
        }
      }
    }
  });
}

// ── Comparison Chart (all cities) ───────────────────────────
function initComparisonChart() {
  const cities = Object.values(BELGIUM_DATA.cities);
  const labels = cities.map(c => c.name);
  const latestPop = cities.map(c => c.population[c.population.length-1]);
  const colors = cities.map(c => c.color);

  const ctx = document.getElementById('chartComparison').getContext('2d');
  if (chartComparison) chartComparison.destroy();

  chartComparison = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data: latestPop,
        backgroundColor: colors.map(c => c + 'cc'),
        borderColor: colors,
        borderWidth: 2.5,
        hoverOffset: 12
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      animation: { duration: 1000, easing: 'easeInOutBack' },
      plugins: {
        legend: {
          position: 'right',
          labels: {
            font:{ family:'Inter', size:12 },
            padding:14,
            usePointStyle:true
          }
        },
        tooltip: {
          backgroundColor:'#1a2340',
          titleFont:{ family:'Inter', size:12, weight:'600' },
          bodyFont:{ family:'Inter', size:12 },
          padding:12,
          cornerRadius:8,
          callbacks: {
            label: ctx => ` ${formatPop(ctx.parsed)}`
          }
        }
      },
      cutout: '60%'
    }
  });
}

// ── Phase Portrait (dP/dt vs P) ─────────────────────────────
function initPhaseChart(cityKey, model='logistic') {
  const data = cityKey ? BELGIUM_DATA.cities[cityKey] : BELGIUM_DATA.national;
  const P0 = data.population[0];
  const r  = data.growthRate / 100;
  const K  = data.population[data.population.length-1] * 1.4;

  const pVals = [];
  const dpVals = [];
  const pMax = cityKey ? K * 1.1 : K * 1.1;
  const steps = 80;
  for (let i = 0; i <= steps; i++) {
    const P = (pMax / steps) * i;
    pVals.push(Math.round(P));
    dpVals.push(growthRate(P, r, K, model));
  }

  const ctx = document.getElementById('chartPhase').getContext('2d');
  if (chartPhase) chartPhase.destroy();

  chartPhase = new Chart(ctx, {
    type: 'line',
    data: {
      labels: pVals.map(p => formatPop(p)),
      datasets: [{
        label: 'dP/dt (tasa de cambio)',
        data: dpVals,
        borderColor: model === 'malthus' ? CHART_COLORS.malthus : CHART_COLORS.logistic,
        backgroundColor: model === 'malthus' ? CHART_COLORS.fill_m : CHART_COLORS.fill_l,
        borderWidth: 2.5,
        fill: true,
        tension: 0.4,
        pointRadius: 0
      }]
    },
    options: {
      ...CHART_DEFAULTS,
      plugins: {
        ...CHART_DEFAULTS.plugins,
        tooltip: {
          ...CHART_DEFAULTS.plugins.tooltip,
          callbacks: {
            title: i => `P = ${i[0].label}`,
            label: ctx => ` dP/dt = ${ctx.parsed.y.toFixed(0)} hab/año`
          }
        }
      },
      scales: {
        x: {
          ...CHART_DEFAULTS.scales.x,
          title: { display:true, text:'Población P', font:{family:'Inter',size:12}, color:'#5a6280' }
        },
        y: {
          ...CHART_DEFAULTS.scales.y,
          title: { display:true, text:'dP/dt', font:{family:'Inter',size:12}, color:'#5a6280' },
          ticks: {
            font:{ family:'Inter', size:11 },
            color:'#9099b5',
            callback: v => formatPop(v)
          }
        }
      }
    }
  });
}

// ── Initialize all charts ────────────────────────────────────
function initAllCharts(cityKey) {
  initPopulationChart(cityKey);
  initGrowthRateChart(cityKey);
  initComparisonChart();
  initPhaseChart(cityKey, window.currentPhaseModel || 'logistic');
}
