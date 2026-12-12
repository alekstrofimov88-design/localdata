"use strict";

const icons = {
  logo: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  pin: '<path d="M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m16 16 4 4"/>',
  tree: '<path d="M12 22v-5m0-14 4.5 6H14l4.7 6H5.3L10 9H7.5L12 3Z"/>',
  bike: '<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="m5.5 16.5 3-6h5l4 6m-9-6-1-2H5m8.5 2L15 7h3m-9 4 3 5.5"/>',
  shop: '<path d="M4.5 8h15l1 12h-17l1-12Zm4 2V6a3.5 3.5 0 0 1 7 0v4"/>',
  bus: '<rect x="5" y="3" width="14" height="16" rx="3"/><path d="M5 11h14M8 19v2m8-2v2m-8-6h.01M16 15h.01"/>',
  walk: '<circle cx="14" cy="4" r="2"/><path d="m6 11 4-4 3 .5 2.5 3 4 1.5m-6.5-4.5-2 6 4 3 1 4.5m-5-7.5-2 4.5L6 21"/>',
  chart: '<path d="M4 20h16M7 16v-4m5 4V5m5 11V8"/>',
  "arrow-right": '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  "arrow-up-right": '<path d="M7 17 17 7m-8 0h8v8"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  locate: '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  link: '<path d="m10 14 4-4m-6 6-1 1a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m2 6a3 3 0 0 0 4 0l4-4a3 3 0 0 0-4-4l-1 1"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
};

const categories = [
  { id: "parks", icon: "tree", title: "Парки и сады", tab: "Парки", legend: "Парк или сад", color: "#387b55", pale: "#e7f2e7" },
  { id: "bike", icon: "bike", title: "Велоинфраструктура", tab: "Велосеть", legend: "Велосеть и парковки", color: "#3d716b", pale: "#e7f0eb" },
  { id: "services", icon: "shop", title: "Магазины и сервисы", tab: "Магазины и сервисы", legend: "Магазин или сервис", color: "#93652f", pale: "#f6efe0" },
  { id: "transit", icon: "bus", title: "Общественный транспорт", tab: "Транспорт", legend: "Остановка или метро", color: "#4b688a", pale: "#e9eff6" },
  { id: "public", icon: "walk", title: "Общественные пространства", tab: "Общественные пространства", legend: "Общественное пространство", color: "#755d86", pale: "#f0ebf4" },
];

const kinds = {
  park: "Парк", garden: "Сад", parking: "Велопарковка", food: "Продуктовый магазин или пекарня",
  pharmacy: "Аптека", daily: "Бытовые услуги", metro: "Станция метро", bus: "Остановка наземного транспорта",
  tram: "Остановка трамвая", square: "Площадь", viewpoint: "Обзорная площадка",
};
const accessLabels = { yes: "Доступно для коляски", limited: "Частично доступно для коляски", no: "Недоступно для коляски", unknown: "Доступность для коляски не указана" };
const number = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat("ru-RU");
const get = (id) => document.getElementById(id);
const fmt = (value) => number.format(value);
const query = new URLSearchParams(location.search);
const isMoscow = query.get("city") === "moscow";
const city = isMoscow ? {
  key: "moscow", name: "Москва", genitive: "Москвы", hero: "Москва",
  data: "./data/moscow", defaultDistrict: "Тверской",
  bounds: [[55.12, 36.78], [56.02, 37.98]],
  maxBounds: [[54.95, 36.38], [56.2, 38.38]],
} : {
  key: "spb", name: "Санкт-Петербург", genitive: "Санкт-Петербурга", hero: "Петербург",
  data: "./data", defaultDistrict: "Центральный",
  bounds: [[59.707, 29.48], [60.255, 30.738]],
  maxBounds: [[59.5, 28.95], [60.52, 31.23]],
};
const districtNumber = new Intl.PluralRules("ru-RU");
const escapeHTML = (value) => value.replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);
const categoryFor = (id) => categories.find((category) => category.id === id);

let summary;
let districts = new Map();
let selected;
let active = "all";
let comparison = [];
let visibleOptions = [];
let activeOption = -1;
let map;
let featureLayers = new Map();
let labelLayer;
let markerLayer;
let objectRenderer;
let activeObjects;
let layerRevision = 0;
const objectCache = new Map();

function icon(name) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

function setIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach((item) => { item.innerHTML = icon(item.dataset.icon); });
}

function statInfo(district, id) {
  const s = district.stats;
  switch (id) {
    case "parks": return [integer.format(s.parks), "Парки и общественные сады"];
    case "bike": return [fmt(s.bikeKm), `Велодорожки и полосы · ${integer.format(s.parking)} велопарковок`, "км"];
    case "services": return [integer.format(s.services), "Продуктовые, аптеки, бытовые услуги"];
    case "transit": return [integer.format(s.bus + s.tram), `Точек посадки · ${integer.format(s.metro)} станций метро`];
    case "public": return [integer.format(s.public), s.wheelchairKnown
      ? `${integer.format(s.wheelchair)} доступны для коляски из ${integer.format(s.wheelchairKnown)} с данными`
      : "Нет сведений о доступности для коляски"];
  }
}

function valueMarkup(value, unit) {
  return unit ? `${value} <small>${unit}</small>` : value;
}

function renderLayers() {
  const all = { id: "all", icon: "map", tab: "Все районы" };
  get("layers").innerHTML = [all, ...categories].map((c) =>
    `<button type="button" class="layer" data-layer="${c.id}" aria-pressed="${c.id === active}">
      ${icon(c.icon)}${c.tab}
    </button>`
  ).join("");
}

function renderLegend() {
  const category = categoryFor(active);
  get("legend").innerHTML = `
    <span class="legend-item"><i class="legend-swatch"></i> Районы</span>
    <span class="legend-item"><i class="legend-swatch selected"></i> Выбранный район</span>
    ${category ? `<span class="legend-item" style="--layer-color:${category.color}"><i class="legend-swatch object"></i> ${category.legend}</span>` : ""}
  `;
}

function renderDistrict() {
  if (!selected) return;
  const district = districts.get(selected);
  get("district-title").textContent = district.name;
  get("district-meta").textContent = `${city.name} · ${fmt(district.area)} км² в границах района`;
  get("district-stats").innerHTML = categories.map((c) => {
    const [value, detail, unit] = statInfo(district, c.id);
    return `<button type="button" class="stat${active === c.id ? " is-active" : ""}" data-layer="${c.id}" aria-pressed="${active === c.id}">
      <span class="stat-icon" style="color:${c.color};background:${c.pale}" aria-hidden="true" data-icon="${c.icon}">${icon(c.icon)}</span>
      <span class="stat-labels"><span class="stat-title">${c.title}</span><span class="stat-detail">${detail}</span></span>
      <span class="stat-value">${valueMarkup(value, unit)}</span>
    </button>`;
  }).join("");
  renderCompareButton();
}

function districtStyle(feature) {
  const isSelected = feature.properties.id === selected;
  return {
    color: isSelected ? "#33724e" : "#6f9b78",
    weight: isSelected ? 2.5 : 1.1,
    fillColor: isSelected ? "#54966a" : "#b7d5ad",
    fillOpacity: isSelected ? .60 : .31,
    opacity: .94,
    bubblingMouseEvents: false,
  };
}

function addLabel(latlng, text, labelClass) {
  const span = document.createElement("span");
  span.textContent = text;
  labelLayer.addLayer(L.marker(latlng, {
    icon: L.divIcon({ className: `map-label ${labelClass}`, html: span, iconSize: [0, 0], iconAnchor: [0, 0] }),
    interactive: false,
    keyboard: false,
    zIndexOffset: labelClass === "is-selected" ? 800 : 0,
  }));
}

function drawLabels() {
  if (!map || !labelLayer) return;
  labelLayer.clearLayers();
  const placed = [];
  const viewport = map.getSize();
  const wide = viewport.x >= 570;
  const visibleDistricts = [districts.get(selected), ...summary.districts.filter((d) => d.id !== selected)];
  for (const district of visibleDistricts) {
    const latlng = [district.label[1], district.label[0]];
    const p = map.latLngToContainerPoint(latlng);
    const isSelected = district.id === selected;
    const labelWidth = district.name.length * (wide ? 5.9 : 5.0) + (isSelected ? 21 : 8);
    if (p.x < labelWidth / 2 || p.x > viewport.x - labelWidth / 2 || p.y < 44 || p.y > viewport.y - 35) continue;
    if (placed.some((q) => Math.abs(q.x - p.x) < (q.width + labelWidth) / 2 + 5 && Math.abs(q.y - p.y) < 17)) continue;
    placed.push({ x: p.x, y: p.y, width: labelWidth });
    addLabel(latlng, district.name, isSelected ? "is-selected" : wide ? "" : "is-small");
  }
  if (!isMoscow && map.getZoom() < 12.2 && map.getBounds().contains([59.9635, 29.913])) {
    addLabel([59.9635, 29.913], "Финский залив", "geo-label");
  }
}

function selectDistrict(id, focusMap = false) {
  if (!districts.has(id)) return;
  const old = selected;
  selected = id;
  for (const key of [old, id]) {
    const shape = featureLayers.get(key);
    if (shape) shape.setStyle(districtStyle(shape.feature));
  }
  featureLayers.get(id)?.bringToFront();
  map?.closePopup();
  renderDistrict();
  if (focusMap || active !== "all") fitDistrict();
  drawLabels();
  if (active !== "all") loadObjects();
  const url = new URL(location.href);
  url.searchParams.set("district", id);
  history.replaceState(null, "", url);
}

function fitDistrict() {
  const shape = featureLayers.get(selected);
  if (!shape) return;
  map.fitBounds(shape.getBounds(), { padding: [47, 42], maxZoom: 13.25, animate: false });
}

function setMapMessage(text = "") {
  const message = get("map-message");
  message.textContent = text;
  message.hidden = !text;
}

async function startMap() {
  map = L.map("map", {
    preferCanvas: true, zoomControl: false, scrollWheelZoom: false,
    zoomSnap: .25, zoomDelta: .75, minZoom: 8.5, maxZoom: 17, maxBoundsViscosity: .7,
    maxBounds: city.maxBounds, attributionControl: false,
  });
  const attribution = L.control.attribution({ prefix: false }).addTo(map);
  attribution.addAttribution('&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>');
  if (!isMoscow) {
    const pane = map.createPane("atlas-basemap");
    pane.style.zIndex = "175";
    pane.style.pointerEvents = "none";
    L.imageOverlay("./assets/atlas.webp", [[59.65, 28.61], [60.35, 31.48]], { pane: "atlas-basemap", alt: "" }).addTo(map);
  }
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    minZoom: isMoscow ? 8 : 12.5, maxZoom: 17, keepBuffer: 1, updateWhenIdle: true, maxNativeZoom: 17,
  }).addTo(map);
  markerLayer = L.layerGroup().addTo(map);
  labelLayer = L.layerGroup().addTo(map);
  const objectPane = map.createPane("atlas-objects");
  objectPane.style.zIndex = "450";
  objectRenderer = L.canvas({ pane: "atlas-objects", padding: .2 });
  map.fitBounds(city.bounds, { padding: [15, 20], animate: false });
  map.on("moveend resize", () => { drawLabels(); drawObjects(); });
  get("zoom-in").addEventListener("click", () => map.zoomIn());
  get("zoom-out").addEventListener("click", () => map.zoomOut());
  get("reset-map").addEventListener("click", () => {
    if (active !== "all") changeLayer("all");
    map.fitBounds(city.bounds, { padding: [15, 20], animate: false });
    drawLabels();
  });
  setMapMessage("Загружаем границы районов…");
  try {
    const geometry = await readData("districts.geojson");
    L.geoJSON(geometry, {
      style: districtStyle,
      onEachFeature(feature, shape) {
        const id = feature.properties.id;
        featureLayers.set(id, shape);
        shape.on("click", () => selectDistrict(id));
        shape.on("mouseover", () => {
          if (id !== selected) shape.setStyle({ fillOpacity: .48 });
        });
        shape.on("mouseout", () => shape.setStyle(districtStyle(feature)));
      },
    }).addTo(map);
    featureLayers.get(selected)?.bringToFront();
    if (active !== "all" || (query.has("district") && districts.has(query.get("district")))) fitDistrict();
    setMapMessage();
    drawLabels();
  } catch (error) {
    console.error(error);
    setMapMessage("Границы районов не загрузились. Список и сравнение доступны.");
  }
}

async function readData(file) {
  const response = await fetch(`${city.data}/${file}`);
  if (!response.ok) throw new Error(`${file}: ${response.status}`);
  return response.json();
}

function changeLayer(id) {
  if (id !== "all" && !categoryFor(id)) return;
  active = id === active ? "all" : id;
  get("layers").querySelectorAll("[data-layer]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.layer === active));
  });
  get("district-stats").querySelectorAll("[data-layer]").forEach((button) => {
    const chosen = button.dataset.layer === active;
    button.classList.toggle("is-active", chosen);
    button.setAttribute("aria-pressed", String(chosen));
  });
  renderLegend();
  if (active === "all") {
    layerRevision++;
    activeObjects = null;
    markerLayer?.clearLayers();
    map?.closePopup();
    setMapMessage();
    return;
  }
  if (map && (map.getZoom() < 11.5 || !map.getBounds().contains([...districts.get(selected).label].reverse()))) fitDistrict();
  loadObjects();
}

async function loadObjects() {
  if (!markerLayer || !selected) return;
  const revision = ++layerRevision;
  const key = `${selected}-${active}`;
  activeObjects = null;
  markerLayer.clearLayers();
  map.closePopup();
  setMapMessage("Загружаем объекты…");
  try {
    if (!objectCache.has(key)) {
      const request = readData(`${key}.json`).catch((error) => {
        objectCache.delete(key);
        throw error;
      });
      objectCache.set(key, request);
    }
    const data = await objectCache.get(key);
    if (revision !== layerRevision) return;
    if (!data.points.length && !data.lines?.length) {
      setMapMessage("В этом районе в источнике нет объектов для слоя.");
      return;
    }
    activeObjects = data;
    setMapMessage();
    drawObjects();
  } catch (error) {
    console.error(error);
    if (revision === layerRevision) setMapMessage("Слой не загрузился. Переключите его и попробуйте ещё раз.");
  }
}

function popup(point) {
  const [, , name, kind, access] = point;
  const content = document.createElement("div");
  const heading = document.createElement("strong");
  heading.className = "popup-title";
  heading.textContent = name || kinds[kind];
  content.append(heading);
  const detail = document.createElement("span");
  detail.className = "popup-detail";
  detail.textContent = active === "public" ? `${kinds[kind]} · ${accessLabels[access]}` : kinds[kind];
  content.append(detail);
  return content;
}

function drawObjects() {
  if (!activeObjects || !markerLayer) return;
  markerLayer.clearLayers();
  const category = categoryFor(active);
  const { points, lines } = activeObjects;
  const view = map.getBounds().pad(.1);
  if (lines?.length) {
    markerLayer.addLayer(L.geoJSON({
      type: "Feature", properties: {}, geometry: { type: "MultiLineString", coordinates: lines },
    }, { style: { color: category.color, weight: 3, opacity: .85, renderer: objectRenderer, interactive: false } }));
  }
  const cells = new Map();
  const cellSize = map.getZoom() < 13 ? 31 : map.getZoom() < 15 ? 22 : 0;
  let next = 0;
  for (const point of points) {
    const [lat, lng] = point;
    if (!view.contains([lat, lng])) continue;
    const pixel = map.project([lat, lng]);
    const key = cellSize ? `${Math.floor(pixel.x / cellSize)}:${Math.floor(pixel.y / cellSize)}` : next++;
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(point);
  }
  for (const cluster of cells.values()) {
    const point = cluster[0];
    const radius = cluster.length > 1 ? Math.min(12, 6 + Math.log2(cluster.length) * 1.25) : 5;
    const marker = L.circleMarker([point[0], point[1]], {
      radius, renderer: objectRenderer, weight: 1.5, color: "#fff", fillColor: category.color,
      fillOpacity: .91, bubblingMouseEvents: false,
    });
    if (cluster.length === 1) marker.bindPopup(() => popup(point));
    else {
      marker.bindTooltip(`${cluster.length} объектов · приблизить`);
      marker.on("click", () => map.setView(marker.getLatLng(), map.getZoom() + 1.5, { animate: false }));
    }
    markerLayer.addLayer(marker);
  }
}

function normalize(text) {
  return text.toLowerCase().replaceAll("ё", "е").trim();
}

function updateSearch() {
  if (!summary) return;
  const input = get("search-input");
  const text = normalize(input.value);
  const results = get("search-results");
  visibleOptions = summary.districts.filter(({ name }) => normalize(`${name} район`).includes(text));
  activeOption = -1;
  input.removeAttribute("aria-activedescendant");
  results.innerHTML = visibleOptions.length
    ? visibleOptions.map((d) => `<button type="button" class="search-option" id="option-${d.id}" data-option="${d.id}" role="option" aria-selected="false" tabindex="-1">${escapeHTML(d.name)}</button>`).join("")
    : '<p class="empty-result">Район не найден</p>';
  results.hidden = false;
  input.setAttribute("aria-expanded", "true");
}

function closeSearch() {
  get("search-results").hidden = true;
  get("search-input").setAttribute("aria-expanded", "false");
  get("search-input").removeAttribute("aria-activedescendant");
}

function pickSearch(id) {
  if (!districts.has(id)) return;
  const input = get("search-input");
  input.value = "";
  input.focus();
  closeSearch();
  selectDistrict(id, true);
}

function setupSearch() {
  const input = get("search-input");
  const form = get("district-search");
  input.addEventListener("input", updateSearch);
  input.addEventListener("focus", updateSearch);
  form.addEventListener("focusout", ({ relatedTarget }) => { if (!form.contains(relatedTarget)) closeSearch(); });
  get("search-results").addEventListener("click", ({ target }) => {
    const option = target.closest("[data-option]");
    if (option) pickSearch(option.dataset.option);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const option = visibleOptions[activeOption] || visibleOptions[0];
    if (option && !get("search-results").hidden) pickSearch(option.id);
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") { closeSearch(); return; }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    if (get("search-results").hidden) updateSearch();
    if (!visibleOptions.length) return;
    if (activeOption !== -1) get(`option-${visibleOptions[activeOption].id}`).setAttribute("aria-selected", "false");
    const direction = event.key === "ArrowUp" ? -1 : 1;
    activeOption = direction < 0 && activeOption < 0
      ? visibleOptions.length - 1
      : (activeOption + direction + visibleOptions.length) % visibleOptions.length;
    const option = get(`option-${visibleOptions[activeOption].id}`);
    option.setAttribute("aria-selected", "true");
    input.setAttribute("aria-activedescendant", option.id);
    option.scrollIntoView({ block: "nearest" });
  });
}

function renderCompareButton() {
  const isAdded = comparison.includes(selected);
  get("compare-button-label").textContent = isAdded ? "В сравнении · открыть" : "Добавить к сравнению";
  get("add-compare").disabled = !summary;
}

function renderCompare() {
  const select = get("compare-select");
  const existing = select.value;
  const remaining = summary ? summary.districts.filter(({ id }) => !comparison.includes(id)) : [];
  select.innerHTML = '<option value="">Выбрать район</option>' + remaining.map((d) =>
    `<option value="${d.id}">${escapeHTML(d.name)}</option>`
  ).join("");
  if (remaining.some((d) => d.id === existing)) select.value = existing;
  select.disabled = !summary || comparison.length >= 3;
  get("compare-add").disabled = select.disabled || !select.value;
  get("share-compare").disabled = comparison.length === 0;
  get("share-link").hidden = true;
  get("compare-feedback").textContent = comparison.length >= 3 ? "Выбрано три района." : "";
  if (!comparison.length) {
    get("compare-result").innerHTML = '<p class="compare-empty">Добавленные районы появятся в таблице сравнения.</p>';
    return;
  }
  const items = comparison.map((id) => districts.get(id));
  const headings = items.map((d) => {
    const name = escapeHTML(d.name);
    return `<th scope="col"><div class="remove-district">${name}<button type="button" data-remove="${d.id}" aria-label="Убрать район ${name}">${icon("close")}</button></div></th>`;
  }).join("");
  const dataRows = [
    ["Площадь", ...items.map((d) => `${fmt(d.area)} км²`)],
    ...categories.map((c) => [c.title, ...items.map((d) => {
      const [value, detail, unit] = statInfo(d, c.id);
      return `${value}${unit ? ` ${unit}` : ""}<small>${detail}</small>`;
    })]),
  ];
  get("compare-result").innerHTML = `<div class="table-wrap" tabindex="0" role="region" aria-label="Таблица сравнения районов"><table class="compare-table">
      <thead><tr><th scope="col">Показатель</th>${headings}</tr></thead>
      <tbody>${dataRows.map(([name, ...values]) => `<tr><th scope="row">${name}</th>${values.map((v) => `<td>${v}</td>`).join("")}</tr>`).join("")}</tbody>
    </table></div>`;
}

function updateCompare() {
  const url = new URL(location.href);
  if (comparison.length) url.searchParams.set("compare", comparison.join(","));
  else { url.searchParams.delete("compare"); url.searchParams.delete("view"); }
  history.replaceState(null, "", url);
  renderCompare();
  renderCompareButton();
}

function addComparison(id) {
  if (!districts.has(id) || comparison.includes(id) || comparison.length >= 3) return;
  comparison.push(id);
  updateCompare();
}

function openDialog(kind) {
  const dialog = get(`${kind}-dialog`);
  if (kind === "compare") renderCompare();
  if (!dialog.open) dialog.showModal();
}

function setupActions() {
  document.addEventListener("click", ({ target }) => {
    const layer = target.closest("[data-layer]");
    const open = target.closest("[data-open]");
    const close = target.closest("[data-close]");
    const remove = target.closest("[data-remove]");
    if (layer && selected) changeLayer(layer.dataset.layer);
    if (open) openDialog(open.dataset.open);
    if (close) close.closest("dialog").close();
    if (remove) {
      comparison = comparison.filter((id) => id !== remove.dataset.remove);
      updateCompare();
      get("compare-select").focus();
    }
  });
  get("add-compare").addEventListener("click", () => { addComparison(selected); openDialog("compare"); });
  get("compare-add").addEventListener("click", () => addComparison(get("compare-select").value));
  get("compare-select").addEventListener("change", ({ target }) => { get("compare-add").disabled = !target.value; });
  get("share-compare").addEventListener("click", async () => {
    const url = new URL(location.href);
    url.searchParams.set("view", "compare");
    url.hash = "";
    try {
      await navigator.clipboard.writeText(url.href);
      get("compare-feedback").textContent = "Ссылка скопирована.";
    } catch {
      const link = get("share-link");
      link.value = url.href;
      link.hidden = false;
      link.focus();
      link.select();
      get("compare-feedback").textContent = "Скопируйте выделенную ссылку.";
    }
  });
}

async function init() {
  const citySelect = get("city-select");
  citySelect.value = city.key;
  if (isMoscow) get("brand-home").href = "./?city=moscow";
  citySelect.addEventListener("change", () => {
    const url = new URL(location.href);
    ["district", "compare", "view", "city"].forEach((key) => url.searchParams.delete(key));
    if (citySelect.value === "moscow") url.searchParams.set("city", "moscow");
    location.assign(url.href);
  });
  document.documentElement.dataset.city = city.key;
  document.title = `LocalData — районы ${city.genitive}`;
  document.querySelector('meta[name="description"]').content =
    `Интерактивная карта районов ${city.genitive}. Сравните парки, велоинфраструктуру, транспорт и другие городские объекты.`;
  get("hero-city").textContent = city.hero;
  get("map-city").textContent = city.name;
  get("map").setAttribute("aria-label", `Интерактивная карта ${city.genitive}`);
  get("district-title").textContent = city.defaultDistrict;
  get("district-meta").textContent = city.name;
  get("footer-city").textContent = `Городские данные ${city.genitive}`;
  get("compare-intro").textContent = `Выберите до трёх районов ${city.genitive}.`;
  get("about-intro").textContent = `LocalData собирает сведения о городской среде в границах районов ${city.genitive}.`;
  get("map-count").textContent = "";
  setIcons();
  renderLayers();
  renderLegend();
  renderCompareButton();
  setupSearch();
  setupActions();
  try {
    summary = await readData("summary.json");
    summary.districts.sort((a, b) => a.name.localeCompare(b.name, "ru"));
    districts = new Map(summary.districts.map((district) => [district.id, district]));
    selected = districts.has(query.get("district"))
      ? query.get("district")
      : (summary.districts.find((district) => district.name === city.defaultDistrict) ?? summary.districts[0]).id;
    const count = districts.size;
    const suffix = { one: "район", few: "района", many: "районов" }[districtNumber.select(count)];
    get("map-count").textContent = `${count} ${suffix}`;
    comparison = [...new Set((query.get("compare") || "").split(",").filter((id) => districts.has(id)))].slice(0, 3);
    const date = new Intl.DateTimeFormat("ru-RU", { dateStyle: "long", timeZone: "UTC" }).format(new Date(summary.date));
    get("data-source").innerHTML = `Снимок данных от ${date} Данные и геометрия <a href="https://www.openstreetmap.org/copyright">© участники OpenStreetMap</a>, лицензия <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a>.`;
    renderDistrict();
    if (comparison.length && query.get("view") === "compare") openDialog("compare");
    await startMap();
  } catch (error) {
    console.error(error);
    get("district-stats").innerHTML = '<p class="fallback">Данные не загрузились. Обновите страницу.</p>';
    setMapMessage("Карта недоступна. Обновите страницу.");
  }
}

init();
