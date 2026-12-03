const fs = require("fs");
const path = require("path");
const geojsonvtModule = require("geojson-vt");
const geojsonvt = geojsonvtModule.default || geojsonvtModule;
const vtPbf = require("vt-pbf");

const INPUT_FILE = process.argv[2] || "Pendakian_Nanda.csv";
const OUTPUT_DIR = process.argv[3] || "tiles";
const MIN_ZOOM = parseInt(process.argv[4] ?? "13", 10);
const MAX_ZOOM = parseInt(process.argv[5] ?? "18", 10);
const LAYER_NAME = process.argv[6] || "geojson_layer";

/**
 * Parse satu baris CSV dengan dukungan tanda kutip ganda.
 */
function parseCsvLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

/**
 * Konversi file CSV pendakian menjadi GeoJSON FeatureCollection
 * (track -> LineString, waypoint -> Point).
 */
function csvToGeoJson(csvText) {
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    return { type: "FeatureCollection", features: [] };
  }

  const headers = parseCsvLine(lines[0]);
  const idx = Object.fromEntries(headers.map((h, i) => [h.trim(), i]));

  const trackCoords = [];
  const features = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const lat = parseFloat(cols[idx.latitude]);
    const lng = parseFloat(cols[idx.longitude]);
    if (Number.isNaN(lat) || Number.isNaN(lng)) continue;

    const recordType = (cols[idx.record_type] || "").trim().toLowerCase();
    const label = (cols[idx.label] || "").trim();
    const elevation = parseFloat(cols[idx.elevation_m]);
    const timeIso = (cols[idx.time_iso] || "").trim();

    if (recordType === "waypoint") {
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [lng, lat] },
        properties: {
          record_type: "waypoint",
          label: label || "Waypoint",
          elevation_m: Number.isNaN(elevation) ? null : elevation,
          time_iso: timeIso,
        },
      });
    } else {
      trackCoords.push([lng, lat]);
    }
  }

  if (trackCoords.length >= 2) {
    features.unshift({
      type: "Feature",
      geometry: { type: "LineString", coordinates: trackCoords },
      properties: {
        record_type: "track",
        label: "Jalur Pendakian",
      },
    });
  }

  return { type: "FeatureCollection", features };
}

/**
 * Hitung bounding box [minLng, minLat, maxLng, maxLat] dari seluruh fitur GeoJSON.
 */
function getBoundingBox(geojson) {
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;

  function scanCoords(coords) {
    if (typeof coords[0] === "number") {
      const [lng, lat] = coords;
      if (lng < minLng) minLng = lng;
      if (lat < minLat) minLat = lat;
      if (lng > maxLng) maxLng = lng;
      if (lat > maxLat) maxLat = lat;
    } else {
      for (const item of coords) {
        scanCoords(item);
      }
    }
  }

  for (const feature of geojson.features || []) {
    if (feature.geometry && feature.geometry.coordinates) {
      scanCoords(feature.geometry.coordinates);
    }
  }

  return [minLng, minLat, maxLng, maxLat];
}

/**
 * Konversi koordinat geografis (lng, lat) ke nomor tile Slippy Map (x, y) pada zoom z.
 */
function lngLatToTile(lng, lat, z) {
  const n = Math.pow(2, z);
  const x = Math.floor(((lng + 180) / 360) * n);
  const latRad = (lat * Math.PI) / 180;
  const y = Math.floor(
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n
  );
  return { x, y };
}

function main() {
  if (!fs.existsSync(INPUT_FILE)) {
    console.error(`File tidak ditemukan: ${INPUT_FILE}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(INPUT_FILE, "utf8");
  const geojson = INPUT_FILE.toLowerCase().endsWith(".csv")
    ? csvToGeoJson(raw)
    : JSON.parse(raw);

  if (fs.existsSync(OUTPUT_DIR)) {
    fs.rmSync(OUTPUT_DIR, { recursive: true, force: true });
  }

  const [minLng, minLat, maxLng, maxLat] = getBoundingBox(geojson);
  console.log(`Input      : ${INPUT_FILE}`);
  console.log(`BoundingBox: [${minLng.toFixed(6)}, ${minLat.toFixed(6)}, ${maxLng.toFixed(6)}, ${maxLat.toFixed(6)}]`);
  console.log(`Zoom range : ${MIN_ZOOM} - ${MAX_ZOOM}`);
  console.log(`Output dir : ${OUTPUT_DIR}\n`);

  const tileIndex = new geojsonvt(geojson, {
    maxZoom: MAX_ZOOM,
    indexMaxZoom: MAX_ZOOM,
    tolerance: 3,
    extent: 4096,
    buffer: 64,
  });

  let totalTiles = 0;
  const sampleTiles = [];

  for (let z = MIN_ZOOM; z <= MAX_ZOOM; z++) {
    const topLeft = lngLatToTile(minLng, maxLat, z);
    const bottomRight = lngLatToTile(maxLng, minLat, z);

    let zoomCount = 0;

    for (let x = topLeft.x; x <= bottomRight.x; x++) {
      for (let y = topLeft.y; y <= bottomRight.y; y++) {
        const tile = tileIndex.getTile(z, x, y);
        if (!tile || !tile.features || tile.features.length === 0) {
          continue;
        }

        const pbfBuffer = vtPbf.fromGeojsonVt({ [LAYER_NAME]: tile });
        const tileDir = path.join(OUTPUT_DIR, String(z), String(x));
        fs.mkdirSync(tileDir, { recursive: true });

        const tilePath = path.join(tileDir, `${y}.pbf`);
        fs.writeFileSync(tilePath, Buffer.from(pbfBuffer));

        zoomCount++;
        totalTiles++;
        if (sampleTiles.length < 5) {
          sampleTiles.push(`${z}/${x}/${y}.pbf`);
        }
      }
    }

    console.log(`Zoom ${z}: ${zoomCount} tile dibuat`);
  }

  console.log(`\nSelesai! Total tile dibuat: ${totalTiles}`);
  if (sampleTiles.length > 0) {
    console.log("Contoh path tile:");
    for (const sample of sampleTiles) {
      console.log(`  ${OUTPUT_DIR}/${sample}`);
    }
  }
}

main();
