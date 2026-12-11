var CONFIG = {
  NASA_API_KEY: "hwfWkSG213QK1ETeXCRpbQylnpqpocXwdvfhX9oQ",
  LL_API_URL: "https://lldev.thespacedevs.com/2.2.0/launch/upcoming/?limit=10",
  PLANETS_API_URL: "https://api.le-systeme-solaire.net/rest/bodies"
};

var planetsDataLocal = {
  mercury: { name: "Mercury", englishName: "Mercury", color: "#eab308", img: "photo/mercury.png", distance: "0.39 AU", diameter: "4,879 km", mass: "0.055", period: "88 days", moons: 0, type: "Terrestrial" },
  venus: { name: "Venus", englishName: "Venus", color: "#f97316", img: "photo/venus.png", distance: "0.72 AU", diameter: "12,104 km", mass: "0.815", period: "225 days", moons: 0, type: "Terrestrial" },
  earth: { name: "Earth", englishName: "Earth", color: "#3b82f6", img: "photo/earth.png", distance: "1.00 AU", diameter: "12,742 km", mass: "1.000", period: "365 days", moons: 1, type: "Terrestrial" },
  mars: { name: "Mars", englishName: "Mars", color: "#ef4444", img: "photo/mars.png", distance: "1.52 AU", diameter: "6,779 km", mass: "0.107", period: "687 days", moons: 2, type: "Terrestrial" },
  jupiter: { name: "Jupiter", englishName: "Jupiter", color: "#fb923c", img: "photo/jupiter.png", distance: "5.20 AU", diameter: "139,820 km", mass: "317.8", period: "12 years", moons: 95, type: "Gas Giant" },
  saturn: { name: "Saturn", englishName: "Saturn", color: "#facc15", img: "photo/saturn.png", distance: "9.58 AU", diameter: "116,460 km", mass: "95.2", period: "29 years", moons: 146, type: "Gas Giant" },
  uranus: { name: "Uranus", englishName: "Uranus", color: "#06b6d4", img: "photo/uranus.png", distance: "19.22 AU", diameter: "50,724 km", mass: "14.5", period: "84 years", moons: 28, type: "Ice Giant" },
  neptune: { name: "Neptune", englishName: "Neptune", color: "#2563eb", img: "photo/neptune.png", distance: "30.05 AU", diameter: "49,244 km", mass: "16", type: "Ice Giant" }
};

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initTodayInSpace();
  initLaunches();
  initPlanets();
});

function initNavigation() {
  var navLinks = document.querySelectorAll(".nav-link");
  var sections = document.querySelectorAll(".app-section");
  var sidebarToggle = document.getElementById("sidebar-toggle");
  var sidebar = document.getElementById("sidebar");

  var overlay = document.createElement("div");
  overlay.className = "sidebar-overlay hidden";
  document.body.appendChild(overlay);

  var toggleSidebar = () => {
    sidebar?.classList.toggle("sidebar-open");
    overlay.classList.toggle("hidden");
  };

  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      var targetSection = link.getAttribute("data-section");

      sections.forEach((sec) => {
        sec.classList.toggle("hidden", sec.getAttribute("data-section") !== targetSection);
      });

      navLinks.forEach((l) => {
        l.classList.remove("bg-blue-500/10", "text-blue-400");
        l.classList.add("text-slate-300");
      });

      link.classList.add("bg-blue-500/10", "text-blue-400");
      link.classList.remove("text-slate-300");

      if (sidebar?.classList.contains("sidebar-open")) {
        toggleSidebar();
      }
    });
  });

  if (sidebarToggle) {
    sidebarToggle.addEventListener("click", toggleSidebar);
    overlay.addEventListener("click", toggleSidebar);
  }
}

function initTodayInSpace() {
  const dateInputWrapper = document.querySelector(".date-input-wrapper");
  const dateInput = document.getElementById("apod-date-input");
  const loadBtn = document.getElementById("load-date-btn");
  const todayBtn = document.getElementById("today-apod-btn");

  const todayStr = new Date().toISOString().split("T")[0];

  if (dateInput) {
    dateInput.max = todayStr;
    dateInput.value = todayStr;
    updateDateDisplay(todayStr);
  }

  function updateDateDisplay(val) {
    if (!val || !dateInputWrapper) return;
    const dateObj = new Date(val);
    const formatted = dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    dateInputWrapper.setAttribute("data-date", formatted);
  }

  if (dateInput) {
    dateInput.addEventListener("change", (e) => updateDateDisplay(e.target.value));
  }

  async function fetchAPOD(date = "") {
    let url = `https://api.nasa.gov/planetary/apod?api_key=${CONFIG.NASA_API_KEY}&thumbs=true`;
    if (date) url += `&date=${date}`;

    var loadingElem = document.getElementById("apod-loading");
    var imgElem = document.getElementById("apod-image");
    var container = imgElem ? imgElem.parentElement : null;

    if (loadingElem) loadingElem.classList.remove("hidden");

    try {
      var res = await fetch(url);
      var data = await res.json();

      if (!res.ok || data.error || !data.date) {
        var msg = res.status === 429 
          ? "Rate limit reached for NASA API. Try updating the API key in config."
          : data.error?.message || "Failed to retrieve APOD payload.";
        
        showApodError(msg, container);
        return;
      }

      document.getElementById("apod-title").textContent = data.title || "APOD";
      document.getElementById("apod-explanation").textContent = data.explanation || "";
      document.getElementById("apod-date").textContent = `Astronomy Picture of the Day - ${data.date}`;
      document.getElementById("apod-date-detail").innerHTML = `<i class="far fa-calendar mr-2"></i>${data.date}`;
      document.getElementById("apod-date-info").textContent = data.date;
      document.getElementById("apod-media-type").textContent = data.media_type || "image";
      document.getElementById("apod-copyright").textContent = data.copyright ? `© ${data.copyright}` : "Public Domain";

      if (container) {
        container.innerHTML = data.media_type === "video"
          ? `<iframe src="${data.url}" class="w-full h-full min-h-[400px] rounded-2xl" allowfullscreen frameborder="0"></iframe>`
          : `<img id="apod-image" src="${data.url}" alt="${data.title || "APOD"}" class="w-full h-full object-cover rounded-2xl opacity-100 transition-opacity duration-300" />`;
      }
    } catch (err) {
      console.error("APOD Request Failed:", err);
      showApodError("Network error occurred fetching image data.", container);
    } finally {
      if (loadingElem) loadingElem.classList.add("hidden");
    }
  }

  function showApodError(msg, container) {
    document.getElementById("apod-title").textContent = "Error Loading Content";
    document.getElementById("apod-explanation").textContent = msg;
    if (container) {
      container.innerHTML = `
        <div class="w-full h-full flex flex-col items-center justify-center text-center p-6">
          <i class="fas fa-exclamation-circle text-4xl text-yellow-500 mb-3"></i>
          <p class="text-slate-300 text-sm">${msg}</p>
        </div>`;
    }
  }

  loadBtn?.addEventListener("click", () => dateInput?.value && fetchAPOD(dateInput.value));
  todayBtn?.addEventListener("click", () => {
    if (dateInput) {
      dateInput.value = todayStr;
      updateDateDisplay(todayStr);
    }
    fetchAPOD(todayStr);
  });

  fetchAPOD();
}

async function initLaunches() {
  const launchesCount = document.getElementById("launches-count");
  const launchesCountMobile = document.getElementById("launches-count-mobile");

  try {
    const res = await fetch(CONFIG.LL_API_URL);
    const data = await res.json();
    const launches = data.results || [];

    if (launchesCount) launchesCount.textContent = `${launches.length} Launches`;
    if (launchesCountMobile) launchesCountMobile.textContent = `${launches.length}`;

    if (launches.length > 0) {
      renderFeaturedLaunch(launches[0]);
      renderLaunchesGrid(launches.slice(1));
    }
  } catch (err) {
    console.error("Failed to load launch data:", err);
  }
}

function formatLaunchDate(date) {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatLaunchTime(date) {
  const time = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  });
  return `${time} UTC`;
}

function renderFeaturedLaunch(launch) {
  const container = document.getElementById("featured-launch");
  if (!container) return;

  const launchDate = new Date(launch.net);

  container.innerHTML = `
    <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
      <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
        <div class="flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-3 mb-4">
              <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">
                <i class="fas fa-star"></i> Featured Launch
              </span>
              <span class="px-4 py-1.5 bg-green-500/20 text-green-400 rounded-full text-sm font-semibold">
                ${launch.status?.abbrev || "GO"}
              </span>
            </div>
            <h3 class="text-3xl font-bold mb-3 leading-tight">${launch.name}</h3>
            <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">
              <div class="flex items-center gap-2"><i class="fas fa-building"></i><span>${launch.launch_service_provider?.name || "N/A"}</span></div>
              <div class="flex items-center gap-2"><i class="fas fa-rocket"></i><span>${launch.rocket?.configuration?.name || "N/A"}</span></div>
            </div>
            <div class="grid xl:grid-cols-2 gap-4 mb-6">
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-calendar"></i>Launch Date</p>
                <p class="font-semibold">${formatLaunchDate(launchDate)}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-clock"></i>Launch Time</p>
                <p class="font-semibold">${formatLaunchTime(launchDate)}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-map-marker-alt"></i>Location</p>
                <p class="font-semibold">${launch.pad?.location?.name || "N/A"}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-globe"></i>Country</p>
                <p class="font-semibold">${launch.pad?.location?.country_code || "Global"}</p>
              </div>
            </div>
            <p class="text-slate-300 leading-relaxed mb-6">${launch.mission?.description || "No mission description available."}</p>
          </div>
          <div class="flex flex-col md:flex-row gap-3">
            <button class="flex-1 px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2">
              <i class="fas fa-info-circle"></i> View Details
            </button>
          </div>
        </div>
        <div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50 flex items-center justify-center">
          ${launch.image
            ? `<img src="${launch.image}" alt="${launch.name}" class="w-full h-full object-cover"/>`
            : `<i class="fas fa-rocket text-8xl text-slate-700"></i>`
          }
        </div>
      </div>
    </div>
  `;
}

function renderLaunchesGrid(launches) {
  const container = document.getElementById("launches-grid");
  if (!container) return;

  container.innerHTML = launches
    .map((launch) => {
      const launchDate = new Date(launch.net);
      return `
        <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">
          <div class="relative h-48 bg-slate-900/50 flex items-center justify-center overflow-hidden">
            ${launch.image
              ? `<img src="${launch.image}" class="w-full h-full object-cover group-hover:scale-105 transition-transform" />`
              : `<i class="fas fa-rocket text-4xl text-slate-700"></i>`
            }
            <div class="absolute top-3 right-3">
              <span class="px-3 py-1 bg-green-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold">
                ${launch.status?.abbrev || "GO"}
              </span>
            </div>
          </div>
          <div class="p-5">
            <div class="mb-3">
              <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">${launch.name}</h4>
              <p class="text-sm text-slate-400 flex items-center gap-2">
                <i class="fas fa-building text-xs"></i> ${launch.launch_service_provider?.name || "N/A"}
              </p>
            </div>
            <div class="space-y-2 mb-4">
              <div class="flex items-center gap-2 text-sm"><i class="fas fa-calendar text-slate-500 w-4"></i><span class="text-slate-300">${formatLaunchDate(launchDate)}</span></div>
              <div class="flex items-center gap-2 text-sm"><i class="fas fa-clock text-slate-500 w-4"></i><span class="text-slate-300">${formatLaunchTime(launchDate)}</span></div>
              <div class="flex items-center gap-2 text-sm"><i class="fas fa-map-marker-alt text-slate-500 w-4"></i><span class="text-slate-300 line-clamp-1">${launch.pad?.name || "N/A"}</span></div>
            </div>
            <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
              <button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">Details</button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

function initPlanets() {
  const planetCards = document.querySelectorAll(".planet-card");

  planetCards.forEach((card) => {
    card.addEventListener("click", () => {
      const planetId = card.getAttribute("data-planet-id");
      if (planetId) fetchPlanetDetails(planetId);
    });
  });

  fetchPlanetDetails("earth");
}

async function fetchPlanetDetails(planetId) {
  const localInfo = planetsDataLocal[planetId] || planetsDataLocal["earth"];

  document.getElementById("planet-detail-image").src = localInfo.img;
  document.getElementById("planet-detail-name").textContent = localInfo.name;
 

                                               // I used AI for this part               
  try {
    const res = await fetch(`${CONFIG.PLANETS_API_URL}/${planetId}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const data = await res.json();

    document.getElementById("planet-distance").textContent = data.semimajorAxis ? `${(data.semimajorAxis / 1e6).toFixed(1)}M km` : localInfo.distance;
    document.getElementById("planet-radius").textContent = data.meanRadius ? `${Math.round(data.meanRadius)} km` : localInfo.diameter;
    document.getElementById("planet-mass").textContent = data.mass ? `${data.mass.massValue} × 10^${data.mass.massExponent} kg` : "N/A";
    document.getElementById("planet-density").textContent = data.density ? `${data.density.toFixed(2)} g/cm³` : "N/A";
    document.getElementById("planet-orbital-period").textContent = data.sideralOrbit ? `${data.sideralOrbit.toFixed(1)} days` : localInfo.period;
    document.getElementById("planet-rotation").textContent = data.sideralRotation ? `${Math.abs(data.sideralRotation).toFixed(1)} hrs` : "N/A";
    document.getElementById("planet-moons").textContent = data.moons ? data.moons.length : 0;
    document.getElementById("planet-gravity").textContent = data.gravity ? `${data.gravity} m/s²` : "N/A";

    document.getElementById("planet-discoverer").textContent = data.discoveredBy || "Known since antiquity";
    document.getElementById("planet-discovery-date").textContent = data.discoveryDate || "Known since antiquity";
    document.getElementById("planet-body-type").textContent = data.bodyType || "Planet";

    document.getElementById("planet-perihelion").textContent = data.perihelion ? `${(data.perihelion / 1e6).toFixed(1)}M km` : "N/A";
    document.getElementById("planet-aphelion").textContent = data.aphelion ? `${(data.aphelion / 1e6).toFixed(1)}M km` : "N/A";
    document.getElementById("planet-eccentricity").textContent = data.eccentricity ?? "N/A";
    document.getElementById("planet-inclination").textContent = data.inclination ? `${data.inclination}` : "N/A";

    document.getElementById("planet-detail-description").textContent = `${data.englishName} is a ${data.bodyType?.toLowerCase() || "celestial body"} with a mean radius of ${Math.round(data.meanRadius || 0)} km and gravity of ${data.gravity || 0} m/s².`;
  } catch (err) {
    console.warn("Falling back to local planet data:", err);
    document.getElementById("planet-distance").textContent = localInfo.distance;
    document.getElementById("planet-radius").textContent = localInfo.diameter;
    document.getElementById("planet-moons").textContent = localInfo.moons;
  }
}