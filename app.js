import { getJSON } from "https://cdn.jsdelivr.net/gh/crootjs/lib@0.0.16/api.js";

const GITHUB_OWNER = "KucingNanda";
const GITHUB_REPO = "GeoNanda";
const RELEASES_PAGE_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`;
const LATEST_RELEASE_API = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`;

const PREVIEW_MODES = {
  vmt: {
    subtitle: "Mode: VMT Gunung Sangar (z13–z18)",
    zoom: "z15.0",
    routePoints: "55,260 95,225 125,205 150,170 185,145 215,105 240,75",
    routeColor: "#ef4444",
    polyPoints: "60,250 120,190 190,150 245,80 265,130 215,240",
    poiTitle: "Pos 2 Gunung Sangar",
    poiDesc: "Elevasi: 1419.9 mdpl • Source: tiles/{z}/{x}/{y}.pbf",
  },
  rute: {
    subtitle: "Mode: Peta Rute Kost → Kampus ULBI",
    zoom: "z14.5",
    routePoints: "45,235 90,235 125,180 175,180 205,120 250,95",
    routeColor: "#0066ff",
    polyPoints: "215,65 275,65 275,125 215,125",
    poiTitle: "Kampus ULBI",
    poiDesc: "Fitur: 69 Objek Spasial • Source: Tugas3_NandaSR_2.geojson",
  },
};

function formatFileSize(bytes) {
  if (!bytes || Number.isNaN(Number(bytes))) {
    return "APK Universal";
  }
  const mb = Number(bytes) / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

function formatDateId(isoDate) {
  if (!isoDate) return "GitHub Releases";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "GitHub Releases";
  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function applyReleaseData(release) {
  const badgeEl = document.getElementById("release-badge");
  const dotEl = document.getElementById("release-dot");
  const btnDownload = document.getElementById("btn-download-apk");
  const versionEl = document.getElementById("meta-version");
  const sizeEl = document.getElementById("meta-size");
  const dateEl = document.getElementById("meta-date");
  const notesEl = document.getElementById("release-notes");

  if (!release || !release.tag_name) {
    if (badgeEl) {
      badgeEl.textContent = "CI/CD Auto-Release Siap • Cek Halaman Releases";
    }
    if (btnDownload) {
      btnDownload.href = RELEASES_PAGE_URL;
    }
    return;
  }

  const assets = Array.isArray(release.assets) ? release.assets : [];
  const apkAsset = assets.find(
    (item) => item && item.name && item.name.toLowerCase().endsWith(".apk")
  );

  if (dotEl) {
    dotEl.classList.add("online");
  }
  if (badgeEl) {
    badgeEl.textContent = `Rilis Terbaru Tersedia: ${release.tag_name}`;
  }
  if (versionEl) {
    versionEl.textContent = release.tag_name;
  }
  if (dateEl) {
    dateEl.textContent = formatDateId(release.published_at);
  }

  if (apkAsset && apkAsset.browser_download_url) {
    if (btnDownload) {
      btnDownload.href = apkAsset.browser_download_url;
      btnDownload.textContent = `Unduh APK (${release.tag_name})`;
    }
    if (sizeEl) {
      sizeEl.textContent = formatFileSize(apkAsset.size);
    }
  } else if (btnDownload) {
    btnDownload.href = release.html_url || RELEASES_PAGE_URL;
    btnDownload.textContent = `Lihat Rilis ${release.tag_name}`;
  }

  if (notesEl && release.body) {
    const cleanSummary = String(release.body).split(/\r?\n/).slice(0, 3).join(" ");
    notesEl.textContent = cleanSummary || `Rilis otomatis ${release.tag_name}`;
  }
}

function onReleaseResponse(result) {
  const payload = result && result.data ? result.data : result;
  applyReleaseData(payload);
}

function setupPhonePreviewSwitch() {
  const tabs = document.querySelectorAll(".phone-tab");
  const subtitleEl = document.getElementById("preview-subtitle");
  const zoomEl = document.getElementById("preview-zoom");
  const routeSvg = document.getElementById("svg-route");
  const polySvg = document.getElementById("svg-poly");
  const poiTitleEl = document.getElementById("preview-poi-title");
  const poiDescEl = document.getElementById("preview-poi-desc");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const modeKey = tab.getAttribute("data-mode");
      const config = PREVIEW_MODES[modeKey];
      if (!config) return;

      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      if (subtitleEl) subtitleEl.textContent = config.subtitle;
      if (zoomEl) zoomEl.textContent = config.zoom;
      if (routeSvg) {
        routeSvg.setAttribute("points", config.routePoints);
        routeSvg.setAttribute("stroke", config.routeColor);
      }
      if (polySvg) {
        polySvg.setAttribute("points", config.polyPoints);
      }
      if (poiTitleEl) poiTitleEl.textContent = config.poiTitle;
      if (poiDescEl) poiDescEl.textContent = config.poiDesc;
    });
  });
}

setupPhonePreviewSwitch();

try {
  getJSON(LATEST_RELEASE_API, onReleaseResponse);
} catch (_err) {
  applyReleaseData(null);
}
