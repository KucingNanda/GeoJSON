const maplibregl = window.maplibregl;
const baseUrl = window.location.href.replace(/\/[^/]*$/, "");

const map = new maplibregl.Map({
  container: "map",
  center: [107.63695, -7.10189],
  zoom: 15,
  pitch: 60,
  bearing: -20,
  minZoom: 12,
  maxZoom: 19,
  maxPitch: 85,
  style: {
    version: 8,
    sources: {
      osm: {
        type: "raster",
        tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
        tileSize: 256,
        attribution: "&copy; OpenStreetMap contributors",
      },
      terrain_dem: {
        type: "raster-dem",
        tiles: [
          "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
        ],
        encoding: "terrarium",
        tileSize: 256,
        maxzoom: 15,
      },
      vmt_pendakian: {
        type: "vector",
        tiles: [`${baseUrl}/tiles/{z}/{x}/{y}.pbf`],
        minzoom: 13,
        maxzoom: 18,
      },
    },
    terrain: {
      source: "terrain_dem",
      exaggeration: 1.5,
    },
    layers: [
      {
        id: "osm-base",
        type: "raster",
        source: "osm",
      },
      {
        id: "pendakian-track",
        type: "line",
        source: "vmt_pendakian",
        "source-layer": "geojson_layer",
        filter: ["==", ["geometry-type"], "LineString"],
        paint: {
          "line-color": "#ef4444",
          "line-width": 4,
          "line-opacity": 0.9,
        },
      },
      {
        id: "pendakian-waypoint",
        type: "circle",
        source: "vmt_pendakian",
        "source-layer": "geojson_layer",
        filter: ["==", ["geometry-type"], "Point"],
        paint: {
          "circle-radius": 6,
          "circle-color": "#facc15",
          "circle-stroke-width": 2,
          "circle-stroke-color": "#0f172a",
        },
      },
    ],
  },
});

map.addControl(new maplibregl.NavigationControl(), "top-right");

map.on("zoom", () => {
  const zoomEl = document.getElementById("zoom-info");
  if (zoomEl) {
    zoomEl.textContent = `Zoom: ${map.getZoom().toFixed(2)}`;
  }
});

map.on("click", "pendakian-waypoint", (e) => {
  const props = (e.features && e.features[0] && e.features[0].properties) || {};
  const hasElev =
    props.elevation_m !== undefined &&
    props.elevation_m !== null &&
    props.elevation_m !== "";
  const elev = hasElev ? `${Number(props.elevation_m).toFixed(1)} mdpl` : "-";

  const container = document.createElement("div");
  container.className = "waypoint-popup";

  const titleEl = document.createElement("strong");
  titleEl.textContent = props.label || "Waypoint";

  container.append(
    titleEl,
    document.createElement("br"),
    document.createTextNode(`Elevasi: ${elev}`)
  );

  new maplibregl.Popup()
    .setLngLat(e.lngLat)
    .setDOMContent(container)
    .addTo(map);
});

map.on("mouseenter", "pendakian-waypoint", () => {
  map.getCanvas().style.cursor = "pointer";
});

map.on("mouseleave", "pendakian-waypoint", () => {
  map.getCanvas().style.cursor = "";
});
