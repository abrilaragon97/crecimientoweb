// ============================================================
//  Belgium Population Growth – map.js  (Leaflet real map)
// ============================================================

let leafletMap   = null;
let selectedCity = null;
let cityMarkers  = {};
let peopleMarkers = [];
let belgiumLayer = null;

// ── City coordinates (WGS84) ────────────────────────────────
const CITY_MAP_DATA = [
  { key:'brussels', name:'Bruselas', lat:50.8503, lng:4.3517,  importance:5 },
  { key:'antwerp',  name:'Amberes',  lat:51.2194, lng:4.4025,  importance:4 },
  { key:'ghent',    name:'Gante',    lat:51.0543, lng:3.7174,  importance:3 },
  { key:'liege',    name:'Lieja',    lat:50.6292, lng:5.5797,  importance:3 },
  { key:'bruges',   name:'Brujas',   lat:51.2093, lng:3.2240,  importance:2 },
  { key:'namur',    name:'Namur',    lat:50.4669, lng:4.8675,  importance:2 }
];

// ── Belgium GeoJSON boundary (simplified polygon) ───────────
const BELGIUM_GEOJSON = {
  type: "Feature",
  properties: { name: "Belgium" },
  geometry: {
    type: "Polygon",
    coordinates: [[
      [2.549, 51.068],[2.657, 51.070],[2.878, 50.702],[3.017, 50.766],
      [3.110, 50.790],[3.315, 50.510],[3.371, 50.346],[3.448, 50.321],
      [3.596, 50.380],[3.674, 50.347],[3.709, 50.340],[3.790, 50.351],
      [3.889, 50.320],[3.951, 50.341],[4.025, 50.358],[4.146, 50.284],
      [4.232, 50.254],[4.349, 50.001],[4.452, 49.946],[4.535, 49.965],
      [4.617, 49.985],[4.700, 50.001],[4.798, 49.960],[4.880, 49.924],
      [4.976, 49.913],[5.071, 49.872],[5.145, 49.840],[5.243, 49.820],
      [5.314, 49.836],[5.415, 49.810],[5.491, 49.814],[5.571, 49.838],
      [5.628, 49.873],[5.693, 49.889],[5.734, 49.879],[5.797, 49.873],
      [5.854, 49.883],[5.903, 49.924],[5.963, 49.965],[6.021, 50.003],
      [6.067, 50.036],[6.129, 50.073],[6.194, 50.124],[6.261, 50.161],
      [6.319, 50.183],[6.358, 50.210],[6.388, 50.231],[6.402, 50.260],
      [6.408, 50.322],[6.358, 50.378],[6.312, 50.410],[6.283, 50.456],
      [6.226, 50.493],[6.175, 50.533],[6.125, 50.575],[6.075, 50.622],
      [6.023, 50.657],[5.970, 50.715],[5.913, 50.757],[5.854, 50.797],
      [5.801, 50.836],[5.748, 50.877],[5.694, 50.914],[5.641, 50.955],
      [5.581, 50.987],[5.519, 51.021],[5.454, 51.060],[5.387, 51.094],
      [5.313, 51.132],[5.236, 51.167],[5.156, 51.197],[5.070, 51.227],
      [4.982, 51.253],[4.882, 51.267],[4.789, 51.266],[4.695, 51.247],
      [4.620, 51.255],[4.540, 51.283],[4.461, 51.326],[4.375, 51.367],
      [4.286, 51.390],[4.192, 51.390],[4.097, 51.398],[3.998, 51.423],
      [3.897, 51.447],[3.781, 51.451],[3.684, 51.462],[3.568, 51.469],
      [3.440, 51.442],[3.326, 51.379],[3.219, 51.309],[3.121, 51.244],
      [3.002, 51.199],[2.878, 51.157],[2.754, 51.109],[2.639, 51.083],
      [2.549, 51.068]
    ]]
  }
};

// ── Custom city marker icon ──────────────────────────────────
function createCityIcon(cityKey, isSelected) {
  const city = BELGIUM_DATA.cities[cityKey];
  const color   = isSelected ? '#e8a838' : (city?.color || '#3d5af1');
  const size    = isSelected ? 40 : 32;
  const pop     = city ? formatPop(city.population[city.population.length-1]) : '';

  const html = `
    <div style="
      width:${size}px; height:${size}px;
      background:${color};
      border:3px solid #fff;
      border-radius:50% 50% 50% 0;
      transform: rotate(-45deg);
      box-shadow:0 3px 14px rgba(0,0,0,.3);
      transition: all .25s cubic-bezier(.4,0,.2,1);
    ">
      <div style="
        transform:rotate(45deg);
        width:100%; height:100%;
        display:flex; align-items:center; justify-content:center;
        font-size:${isSelected?'1rem':'0.85rem'};
      ">🏙️</div>
    </div>
    ${isSelected ? `<div style="
      position:absolute; top:-28px; left:50%; transform:translateX(-50%);
      background:#1a2340; color:#fff;
      padding:3px 10px; border-radius:20px;
      font-family:Inter,sans-serif; font-size:.7rem; font-weight:700;
      white-space:nowrap; box-shadow:0 2px 8px rgba(0,0,0,.2);
    ">${pop}</div>` : ''}
  `;

  return L.divIcon({
    html,
    className: '',
    iconSize:    [size, size],
    iconAnchor:  [size/2, size],
    popupAnchor: [0, -size]
  });
}

// ── Person marker icon (animated) ───────────────────────────
function createPersonIcon(color, delay) {
  const html = `
    <div class="person-marker" style="animation-delay:${delay}s;">
      <svg width="22" height="32" viewBox="0 0 22 32" xmlns="http://www.w3.org/2000/svg">
        <circle cx="11" cy="7" r="5.5" fill="${color}" stroke="white" stroke-width="1.5"/>
        <path d="M4 13 Q3 22 3 28 L8 28 L8 20 L14 20 L14 28 L19 28 Q19 22 18 13 Z"
              fill="${color}" stroke="white" stroke-width="1"/>
        <line x1="8" y1="28" x2="6"  y2="32" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="14" y1="28" x2="16" y2="32" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>
      </svg>
    </div>`;
  return L.divIcon({ html, className:'', iconSize:[22,32], iconAnchor:[11,32] });
}

// ── Build the Leaflet map ────────────────────────────────────
function buildBelgiumMap() {
  // Init Leaflet map centered on Belgium
  leafletMap = L.map('leaflet-map', {
    center:  [50.5, 4.5],
    zoom:    8,
    minZoom: 7,
    maxZoom: 13,
    zoomControl: true,
    attributionControl: true
  });

  // ── Tile layer: CartoDB Positron (clean, light, Google Maps-like) ──
  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 19
  }).addTo(leafletMap);

  // ── Belgium boundary overlay ──
  belgiumLayer = L.geoJSON(BELGIUM_GEOJSON, {
    style: {
      fillColor:   '#3d5af1',
      fillOpacity: 0.10,
      color:       '#3d5af1',
      weight:      2.5,
      dashArray:   '6 3'
    }
  }).addTo(leafletMap);

  // ── City markers ──
  CITY_MAP_DATA.forEach(city => {
    const marker = L.marker([city.lat, city.lng], {
      icon:  createCityIcon(city.key, false),
      title: city.name
    });

    const cityData = BELGIUM_DATA.cities[city.key];
    const latest   = cityData.population[cityData.population.length-1];
    const r        = cityData.growthRate;

    marker.bindPopup(`
      <div style="font-family:Inter,sans-serif; min-width:180px;">
        <div style="font-weight:800; font-size:1rem; color:#1a2340; margin-bottom:4px;">${city.name}</div>
        <div style="font-size:.72rem; color:#3d5af1; font-weight:700; text-transform:uppercase;
                    letter-spacing:.06em; margin-bottom:10px;">${cityData.region}</div>
        <div style="display:flex; justify-content:space-between; font-size:.82rem; margin-bottom:4px;">
          <span style="color:#9099b5;">Población 2023</span>
          <strong>${formatPop(latest)}</strong>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:.82rem; margin-bottom:4px;">
          <span style="color:#9099b5;">Densidad</span>
          <strong>${cityData.density.toLocaleString()} hab/km²</strong>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:.82rem;">
          <span style="color:#9099b5;">Tasa crec.</span>
          <strong style="color:#27ae60;">+${r}%/año</strong>
        </div>
        <button onclick="selectCity('${city.key}')"
          style="margin-top:12px; width:100%; background:#3d5af1; color:#fff;
                 border:none; border-radius:8px; padding:8px; font-family:Inter,sans-serif;
                 font-size:.82rem; font-weight:700; cursor:pointer;">
          Ver gráficas →
        </button>
      </div>
    `, { maxWidth: 220 });

    marker.on('click', () => {
      selectCity(city.key);
      leafletMap.setView([city.lat, city.lng], 10, { animate: true });
    });

    marker.addTo(leafletMap);
    cityMarkers[city.key] = marker;
  });

  // ── Initial people scatter ──
  renderPeople(null);
}

// ── Render animated person markers ─────────────────────────
function renderPeople(cityKey) {
  // Remove old people
  peopleMarkers.forEach(m => leafletMap.removeLayer(m));
  peopleMarkers = [];

  const colors = ['#3d5af1','#2ab7ca','#e8a838','#27ae60','#5b73f5'];

  if (cityKey) {
    const city = CITY_MAP_DATA.find(c => c.key === cityKey);
    if (!city) return;
    const count = Math.min(18, Math.max(5, Math.round(BELGIUM_DATA.cities[cityKey].population.slice(-1)[0] / 35000)));
    for (let i = 0; i < count; i++) {
      const angle  = (i / count) * 2 * Math.PI;
      const radius = 0.02 + (i % 3) * 0.015;
      const lat    = city.lat + Math.sin(angle) * radius;
      const lng    = city.lng + Math.cos(angle) * radius;
      const color  = colors[i % colors.length];
      const delay  = (i * 0.2) % 3;
      const m = L.marker([lat, lng], {
        icon:            createPersonIcon(color, delay),
        interactive:     false,
        zIndexOffset:   -100
      }).addTo(leafletMap);
      peopleMarkers.push(m);
    }
  } else {
    // Scatter across Belgium
    const scatter = [
      [51.05, 3.72],[51.22, 4.40],[50.85, 4.35],[50.63, 5.58],[51.21, 3.22],
      [50.47, 4.87],[50.68, 4.12],[50.92, 3.92],[51.10, 4.95],[50.75, 5.10],
      [50.40, 4.50],[51.15, 4.60],[50.55, 3.95],[50.80, 5.45],[50.30, 5.20]
    ];
    scatter.forEach(([lat,lng], i) => {
      const color = colors[i % colors.length];
      const delay = (i * 0.22) % 3;
      const m = L.marker([lat, lng], {
        icon:            createPersonIcon(color, delay),
        interactive:     false,
        zIndexOffset:   -100
      }).addTo(leafletMap);
      peopleMarkers.push(m);
    });
  }
}

// ── City selection ───────────────────────────────────────────
function selectCity(cityKey) {
  // Reset all markers
  Object.keys(cityMarkers).forEach(key => {
    cityMarkers[key].setIcon(createCityIcon(key, false));
  });

  if (selectedCity === cityKey) {
    selectedCity = null;
    updateCityPanel(null);
    renderPeople(null);
    initAllCharts(null);
    leafletMap.setView([50.5, 4.5], 8, { animate: true });
    return;
  }

  selectedCity = cityKey;
  cityMarkers[cityKey].setIcon(createCityIcon(cityKey, true));
  updateCityPanel(cityKey);
  renderPeople(cityKey);
  initAllCharts(cityKey);
}

// ── Update city info panel ───────────────────────────────────
function updateCityPanel(cityKey) {
  const panel = document.getElementById('city-info-panel');
  if (!panel) return;

  if (!cityKey) {
    panel.innerHTML = `
      <div class="select-prompt">
        <span class="icon">🗺️</span>
        <p>Haz clic en un <strong>marcador</strong> del mapa para ver el crecimiento poblacional de esa ciudad.</p>
      </div>`;
    return;
  }

  const city   = BELGIUM_DATA.cities[cityKey];
  const latest = city.population[city.population.length-1];
  const prev   = city.population[city.population.length-2];
  const growth = (((latest-prev)/prev)*100).toFixed(2);
  const P0     = city.population[0];
  const r      = city.growthRate/100;
  const K      = latest * 1.4;
  const proj2030 = Math.round(K / (1 + ((K-P0)/P0) * Math.exp(-r * (2030-city.years[0]))));

  panel.innerHTML = `
    <div class="city-info-card">
      <div class="city-region-tag">${city.region}</div>
      <h3>${city.name}</h3>
      <div class="city-stats-grid">
        <div class="city-stat">
          <div class="v">${formatPop(latest)}</div>
          <div class="l">Población 2023</div>
        </div>
        <div class="city-stat">
          <div class="v" style="color:${parseFloat(growth)>=0?'#27ae60':'#e84040'}">${growth>0?'+':''}${growth}%</div>
          <div class="l">Crecimiento reciente</div>
        </div>
        <div class="city-stat">
          <div class="v">${city.density.toLocaleString()}</div>
          <div class="l">Hab/km²</div>
        </div>
        <div class="city-stat">
          <div class="v">${formatPop(proj2030)}</div>
          <div class="l">Proyección 2030</div>
        </div>
      </div>
      <div style="margin-top:14px; padding-top:14px; border-top:1px solid var(--border);">
        <div style="font-size:.75rem; color:var(--text-muted); margin-bottom:6px; text-transform:uppercase; letter-spacing:.06em;">Parámetros del modelo logístico</div>
        <div style="font-family:monospace; font-size:.82rem; color:var(--text-light); line-height:1.8;">
          r = ${r.toFixed(4)}/año<br>
          K = ${formatPop(Math.round(K))}<br>
          P₀ = ${formatPop(P0)} (${city.years[0]})
        </div>
      </div>
    </div>
    <div class="city-info-card">
      <div style="font-size:.78rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; letter-spacing:.06em; margin-bottom:10px;">Evolución histórica</div>
      <div style="display:flex; flex-direction:column; gap:6px;">
        ${city.years.map((y,i) => {
          const pop = city.population[i];
          const max = Math.max(...city.population);
          const pct = (pop/max*100).toFixed(1);
          return `
            <div style="display:flex; align-items:center; gap:8px; font-size:.78rem;">
              <span style="color:var(--text-muted); width:36px; flex-shrink:0;">${y}</span>
              <div style="flex:1; background:var(--surface2); border-radius:99px; height:6px; overflow:hidden;">
                <div style="width:${pct}%; height:100%; background:var(--accent); border-radius:99px; transition:.6s ease;"></div>
              </div>
              <span style="color:var(--text); font-weight:600; width:52px; text-align:right; flex-shrink:0;">${formatPop(pop)}</span>
            </div>`;
        }).join('')}
      </div>
    </div>`;
}
