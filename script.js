/* ==========================================================================
   AIR TRAVEL — Vanilla JS Flight Search, Filtering, Sorting & Demo Booking
   Note: All flights, prices, and schedules are MOCK/DEMO data for display.
   Includes a ready-to-connect FlightApiService layer for real flight APIs.
   ========================================================================== */

const STORAGE_KEY = "air_travel_state_v1";

// Valyuta kurslari (demo nisbatlar)
const CURRENCY_RATES = {
  UZS: { symbol: "so‘m", rate: 1, decimals: 0 },
  USD: { symbol: "$", rate: 1 / 12800, decimals: 0 },
  EUR: { symbol: "€", rate: 1 / 13850, decimals: 0 },
};

// Klass koeffitsientlari
const CABIN_MULTIPLIERS = {
  Ekonom: 1,
  Biznes: 2.1,
  "Birinchi klass": 3.4,
};

// Shaharlar va aeroportlar ro'yxati (Autocomplete uchun)
const AIRPORTS = [
  { city: "Toshkent", country: "O‘zbekiston", code: "TAS", airport: "Islom Karimov xalqaro aeroporti" },
  { city: "Samarqand", country: "O‘zbekiston", code: "SKD", airport: "Samarqand xalqaro aeroporti" },
  { city: "Buxoro", country: "O‘zbekiston", code: "BHK", airport: "Buxoro xalqaro aeroporti" },
  { city: "Istanbul", country: "Turkiya", code: "IST", airport: "Istanbul Airport" },
  { city: "Antalya", country: "Turkiya", code: "AYT", airport: "Antalya Airport" },
  { city: "Dubai", country: "BAA", code: "DXB", airport: "Dubai International" },
  { city: "Moskva", country: "Rossiya", code: "SVO", airport: "Sheremetyevo International" },
  { city: "London", country: "Buyuk Britaniya", code: "LHR", airport: "London Heathrow" },
  { city: "Seul", country: "Janubiy Koreya", code: "ICN", airport: "Incheon International" },
  { city: "Bangkok", country: "Tailand", code: "BKK", airport: "Suvarnabhumi Airport" },
  { city: "Boku", country: "Ozarbayjon", code: "GYD", airport: "Heydar Aliyev International" },
];

// Mashhur yo'nalishlar (rasmlar bilan)
const POPULAR_ROUTES = [
  {
    from: "Toshkent",
    to: "Istanbul",
    fromCode: "TAS",
    toCode: "IST",
    basePrice: 2450000,
    image: "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcShMSeKJf8Su_JwuWovElgjAZbYYXNGHhOmhqT2f-2V9a0BprHVEAydb2wnCoMaeldo_M4f3D8QzndvJpw",
  },
  {
    from: "Toshkent",
    to: "Dubai",
    fromCode: "TAS",
    toCode: "DXB",
    basePrice: 2680000,
    image: "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcRy5gKtSLDY2SjUaIUmTkByVmdj5GA44qR5TMGSBQmpBAanOo3EJDXUdo0g_F-gFDyZMf1Ht1huNxP_qWg",
  },
  {
    from: "Toshkent",
    to: "Moskva",
    fromCode: "TAS",
    toCode: "SVO",
    basePrice: 1950000,
    image: "https://images.unsplash.com/photo-1513326738677-b964603b136d?auto=format&fit=crop&w=600&q=80",
  },
  {
    from: "Toshkent",
    to: "London",
    fromCode: "TAS",
    toCode: "LHR",
    basePrice: 4100000,
    image: "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcSL68NAIP8omol0Pd_xXdvUUhPzuxCmJ_gTLj5nBz4i4DTY8p2vu1bfar1RP8xuhSZ3WbA4W_Esi-yUQ-0",
  },
  {
    from: "Toshkent",
    to: "Seul",
    fromCode: "TAS",
    toCode: "ICN",
    basePrice: 3650000,
    image: "https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcTGpbvCxZGK8IVsfjqVhDjiuENPzpFh2EQfjDy3FS9okMA0UrUt_uZ8HmNmoDmlOsZhm8_jKVmEeRakQsg",
  },
  {
    from: "Toshkent",
    to: "Bangkok",
    fromCode: "TAS",
    toCode: "BKK",
    basePrice: 3350000,
    image: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=600&q=80",
  },
  {
    from: "Toshkent",
    to: "Antalya",
    fromCode: "TAS",
    toCode: "AYT",
    basePrice: 2320000,
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=600&q=80",
  },
  {
    from: "Toshkent",
    to: "Boku",
    fromCode: "TAS",
    toCode: "GYD",
    basePrice: 1780000,
    image: "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=600&q=80",
  },
];

// Aviakompaniyalar ro'yxati
const AIRLINES = [
  { name: "Uzbekistan Airways", code: "HY", color: "#0b6efd", rating: "4.7" },
  { name: "Turkish Airlines", code: "TK", color: "#c8102e", rating: "4.8" },
  { name: "flydubai", code: "FZ", color: "#0055a5", rating: "4.6" },
  { name: "Centrum Air", code: "C6", color: "#0284c7", rating: "4.5" },
];

// 26 ta DEMO aviaqatnov (haqiqiy jadval emas, namoyish ma'lumotlari)
const DEMO_FLIGHTS = [
  { id: "AT-101", airline: "Uzbekistan Airways", code: "HY-271", from: "Toshkent", fromCode: "TAS", to: "Istanbul", toCode: "IST", departTime: "07:15", arriveTime: "10:50", durationMinutes: 335, stops: 0, stopCity: null, carryOnKg: 8, baggageKg: 23, basePrice: 2450000 },
  { id: "AT-102", airline: "Turkish Airlines", code: "TK-369", from: "Toshkent", fromCode: "TAS", to: "Istanbul", toCode: "IST", departTime: "09:40", arriveTime: "13:10", durationMinutes: 330, stops: 0, stopCity: null, carryOnKg: 8, baggageKg: 30, basePrice: 2890000 },
  { id: "AT-103", airline: "Centrum Air", code: "C6-501", from: "Toshkent", fromCode: "TAS", to: "Istanbul", toCode: "IST", departTime: "18:20", arriveTime: "23:45", durationMinutes: 445, stops: 1, stopCity: "Boku", carryOnKg: 7, baggageKg: 0, basePrice: 1890000 },
  { id: "AT-104", airline: "Uzbekistan Airways", code: "HY-333", from: "Toshkent", fromCode: "TAS", to: "Dubai", toCode: "DXB", departTime: "08:05", arriveTime: "11:25", durationMinutes: 260, stops: 0, stopCity: null, carryOnKg: 8, baggageKg: 23, basePrice: 2680000 },
  { id: "AT-105", airline: "flydubai", code: "FZ-1942", from: "Toshkent", fromCode: "TAS", to: "Dubai", toCode: "DXB", departTime: "14:50", arriveTime: "18:05", durationMinutes: 255, stops: 0, stopCity: null, carryOnKg: 7, baggageKg: 20, basePrice: 2540000 },
  { id: "AT-106", airline: "Centrum Air", code: "C6-309", from: "Toshkent", fromCode: "TAS", to: "Dubai", toCode: "DXB", departTime: "21:15", arriveTime: "02:30", durationMinutes: 375, stops: 1, stopCity: "Samarqand", carryOnKg: 7, baggageKg: 0, basePrice: 1990000 },
  { id: "AT-107", airline: "Uzbekistan Airways", code: "HY-603", from: "Toshkent", fromCode: "TAS", to: "Moskva", toCode: "SVO", departTime: "06:30", arriveTime: "08:55", durationMinutes: 265, stops: 0, stopCity: null, carryOnKg: 8, baggageKg: 23, basePrice: 1950000 },
  { id: "AT-108", airline: "Centrum Air", code: "C6-112", from: "Toshkent", fromCode: "TAS", to: "Moskva", toCode: "SVO", departTime: "13:15", arriveTime: "15:45", durationMinutes: 270, stops: 0, stopCity: null, carryOnKg: 7, baggageKg: 20, basePrice: 1720000 },
  { id: "AT-109", airline: "Uzbekistan Airways", code: "HY-201", from: "Toshkent", fromCode: "TAS", to: "London", toCode: "LHR", departTime: "11:10", arriveTime: "15:20", durationMinutes: 490, stops: 0, stopCity: null, carryOnKg: 8, baggageKg: 23, basePrice: 4100000 },
  { id: "AT-110", airline: "Turkish Airlines", code: "TK-1985", from: "Toshkent", fromCode: "TAS", to: "London", toCode: "LHR", departTime: "08:45", arriveTime: "16:30", durationMinutes: 585, stops: 1, stopCity: "Istanbul", carryOnKg: 8, baggageKg: 30, basePrice: 3790000 },
  { id: "AT-111", airline: "Uzbekistan Airways", code: "HY-513", from: "Toshkent", fromCode: "TAS", to: "Seul", toCode: "ICN", departTime: "22:30", arriveTime: "08:40", durationMinutes: 430, stops: 0, stopCity: null, carryOnKg: 8, baggageKg: 23, basePrice: 3650000 },
  { id: "AT-112", airline: "Turkish Airlines", code: "TK-90", from: "Toshkent", fromCode: "TAS", to: "Seul", toCode: "ICN", departTime: "10:20", arriveTime: "22:15", durationMinutes: 715, stops: 1, stopCity: "Istanbul", carryOnKg: 8, baggageKg: 30, basePrice: 3420000 },
  { id: "AT-113", airline: "Uzbekistan Airways", code: "HY-531", from: "Toshkent", fromCode: "TAS", to: "Bangkok", toCode: "BKK", departTime: "23:10", arriveTime: "07:35", durationMinutes: 385, stops: 0, stopCity: null, carryOnKg: 8, baggageKg: 23, basePrice: 3350000 },
  { id: "AT-114", airline: "flydubai", code: "FZ-1481", from: "Toshkent", fromCode: "TAS", to: "Bangkok", toCode: "BKK", departTime: "07:50", arriveTime: "19:40", durationMinutes: 710, stops: 1, stopCity: "Dubai", carryOnKg: 7, baggageKg: 20, basePrice: 2980000 },
  { id: "AT-115", airline: "Turkish Airlines", code: "TK-2412", from: "Toshkent", fromCode: "TAS", to: "Antalya", toCode: "AYT", departTime: "06:00", arriveTime: "11:20", durationMinutes: 440, stops: 1, stopCity: "Istanbul", carryOnKg: 8, baggageKg: 23, basePrice: 2320000 },
  { id: "AT-116", airline: "Centrum Air", code: "C6-540", from: "Toshkent", fromCode: "TAS", to: "Antalya", toCode: "AYT", departTime: "15:30", arriveTime: "19:15", durationMinutes: 345, stops: 0, stopCity: null, carryOnKg: 7, baggageKg: 20, basePrice: 2190000 },
  { id: "AT-117", airline: "Uzbekistan Airways", code: "HY-741", from: "Toshkent", fromCode: "TAS", to: "Boku", toCode: "GYD", departTime: "10:00", arriveTime: "12:35", durationMinutes: 195, stops: 0, stopCity: null, carryOnKg: 8, baggageKg: 23, basePrice: 1780000 },
  { id: "AT-118", airline: "Centrum Air", code: "C6-210", from: "Toshkent", fromCode: "TAS", to: "Boku", toCode: "GYD", departTime: "17:40", arriveTime: "20:15", durationMinutes: 195, stops: 0, stopCity: null, carryOnKg: 7, baggageKg: 0, basePrice: 1490000 },
  { id: "AT-119", airline: "Turkish Airlines", code: "TK-375", from: "Samarqand", fromCode: "SKD", to: "Istanbul", toCode: "IST", departTime: "05:45", arriveTime: "09:05", durationMinutes: 320, stops: 0, stopCity: null, carryOnKg: 8, baggageKg: 30, basePrice: 2590000 },
  { id: "AT-120", airline: "flydubai", code: "FZ-1954", from: "Samarqand", fromCode: "SKD", to: "Dubai", toCode: "DXB", departTime: "12:20", arriveTime: "15:25", durationMinutes: 245, stops: 0, stopCity: null, carryOnKg: 7, baggageKg: 20, basePrice: 2410000 },
  { id: "AT-121", airline: "Uzbekistan Airways", code: "HY-615", from: "Samarqand", fromCode: "SKD", to: "Moskva", toCode: "SVO", departTime: "16:10", arriveTime: "18:35", durationMinutes: 265, stops: 0, stopCity: null, carryOnKg: 8, baggageKg: 23, basePrice: 1860000 },
  { id: "AT-122", airline: "Turkish Airlines", code: "TK-379", from: "Buxoro", fromCode: "BHK", to: "Istanbul", toCode: "IST", departTime: "08:15", arriveTime: "11:40", durationMinutes: 325, stops: 0, stopCity: null, carryOnKg: 8, baggageKg: 30, basePrice: 2640000 },
  { id: "AT-123", airline: "flydubai", code: "FZ-1960", from: "Buxoro", fromCode: "BHK", to: "Dubai", toCode: "DXB", departTime: "20:05", arriveTime: "01:40", durationMinutes: 395, stops: 1, stopCity: "Toshkent", carryOnKg: 7, baggageKg: 20, basePrice: 2150000 },
  { id: "AT-124", airline: "Turkish Airlines", code: "TK-370", from: "Istanbul", fromCode: "IST", to: "Toshkent", toCode: "TAS", departTime: "14:25", arriveTime: "21:15", durationMinutes: 290, stops: 0, stopCity: null, carryOnKg: 8, baggageKg: 30, basePrice: 2790000 },
  { id: "AT-125", airline: "flydubai", code: "FZ-1941", from: "Dubai", fromCode: "DXB", to: "Toshkent", toCode: "TAS", departTime: "02:10", arriveTime: "06:35", durationMinutes: 205, stops: 0, stopCity: null, carryOnKg: 7, baggageKg: 20, basePrice: 2480000 },
  { id: "AT-126", airline: "Uzbekistan Airways", code: "HY-604", from: "Moskva", fromCode: "SVO", to: "Toshkent", toCode: "TAS", departTime: "11:30", arriveTime: "17:45", durationMinutes: 255, stops: 0, stopCity: null, carryOnKg: 8, baggageKg: 23, basePrice: 1920000 },
];

/* ==========================================================================
   API Integration Architecture (Ready for Real Backend / GDS API)
   When apiBaseUrl is null, falls back smoothly to DEMO_FLIGHTS.
   ========================================================================== */
const FlightApiService = {
  config: {
    apiBaseUrl: null, // Masalan: "https://api.example-flights.com/v1"
    apiKey: null,
  },

  async searchFlights(searchParams) {
    if (!this.config.apiBaseUrl) {
      return DEMO_FLIGHTS;
    }

    const query = new URLSearchParams({
      origin: searchParams.origin,
      destination: searchParams.destination,
      departDate: searchParams.departDate,
      cabin: searchParams.cabin,
    });

    const res = await fetch(`${this.config.apiBaseUrl}/flights/search?${query.toString()}`, {
      headers: this.config.apiKey ? { Authorization: `Bearer ${this.config.apiKey}` } : {},
    });

    if (!res.ok) {
      throw new Error("Tashqi API dan javob olishda xatolik yuz berdi");
    }

    const data = await res.json();
    return Array.isArray(data.flights) ? data.flights : DEMO_FLIGHTS;
  },

  async createDemoBooking(payload) {
    // Haqiqiy to'lov provayderi ulanmagan holatda demo bron yaratadi
    return {
      bookingId: `AT-DEMO-${Math.floor(100000 + Math.random() * 900000)}`,
      status: "DEMO_RESERVED",
      createdAt: new Date().toISOString(),
      ...payload,
    };
  },
};

/* ==========================================================================
   Application State & LocalStorage
   ========================================================================== */

function getOffsetDate(daysFromToday) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().split("T")[0];
}

const defaultState = {
  lang: "uz",
  currency: "UZS",
  tripType: "roundtrip",
  origin: "Toshkent",
  destination: "Istanbul",
  departDate: getOffsetDate(3),
  returnDate: getOffsetDate(10),
  adults: 1,
  children: 0,
  infants: 0,
  cabin: "Ekonom",
  sortBy: "cheapest",
  filters: {
    maxPrice: 4500000,
    direct: true,
    transit: true,
    airlines: AIRLINES.map((a) => a.name),
    times: ["morning", "afternoon", "evening"],
    carryOnOnly: false,
    baggageOnly: false,
    maxDurationHours: 18,
  },
  searchSubmitted: false,
  bookings: [],
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      filters: {
        ...structuredClone(defaultState.filters),
        ...(parsed.filters || {}),
      },
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch {
    // Ignore storage quota issues
  }
}

const appState = loadState();

/* ==========================================================================
   Formatting & Helper Functions
   ========================================================================== */

function calculateTicketPrice(flight, cabin = appState.cabin) {
  const mult = CABIN_MULTIPLIERS[cabin] || 1;
  return Math.round((flight.basePrice * mult) / 1000) * 1000;
}

function formatMoney(amountInUzs, currency = appState.currency) {
  const cfg = CURRENCY_RATES[currency] || CURRENCY_RATES.UZS;
  const converted = amountInUzs * cfg.rate;
  const rounded = currency === "UZS" ? Math.round(converted) : Math.round(converted * 10) / 10;
  const formattedNum = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return currency === "UZS" ? `${formattedNum} ${cfg.symbol}` : `${cfg.symbol}${formattedNum}`;
}

function formatDuration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h} soat ${m} daq` : `${h} soat`;
}

function getTimeBucket(hhmm) {
  const hour = Number(hhmm.split(":")[0]);
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  return "evening";
}

function getAirlineMeta(name) {
  return AIRLINES.find((a) => a.name === name) || { name, code: "AV", color: "#0b6efd", rating: "4.5" };
}

function showToast(msg) {
  const stack = document.getElementById("toastStack");
  if (!stack) return;
  const el = document.createElement("div");
  el.className = "toast-msg";
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

/* ==========================================================================
   Search Form & Autocomplete
   ========================================================================== */

function syncFormFromState() {
  document.getElementById("langSelect").value = appState.lang;
  document.getElementById("currencySelect").value = appState.currency;
  document.getElementById("originInput").value = appState.origin;
  document.getElementById("destinationInput").value = appState.destination;

  const todayStr = getOffsetDate(0);
  const departEl = document.getElementById("departDate");
  const returnEl = document.getElementById("returnDate");
  departEl.min = todayStr;
  returnEl.min = appState.departDate || todayStr;
  departEl.value = appState.departDate;
  returnEl.value = appState.returnDate;

  setTripTypeUI(appState.tripType);
  updatePassengersUI();
  document.getElementById("sortSelect").value = appState.sortBy;
}

function setTripTypeUI(type) {
  appState.tripType = type;
  document.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tripType === type);
  });
  const returnBox = document.getElementById("returnDateBox");
  returnBox.style.opacity = type === "oneway" ? "0.45" : "1";
  document.getElementById("returnDate").disabled = type === "oneway";
  saveState();
}

function updatePassengersUI() {
  document.getElementById("adultsCount").textContent = String(appState.adults);
  document.getElementById("childrenCount").textContent = String(appState.children);
  document.getElementById("infantsCount").textContent = String(appState.infants);
  document.getElementById("cabinSelect").value = appState.cabin;

  const total = appState.adults + appState.children + appState.infants;
  const word = total === 1 ? "yo‘lovchi" : "yo‘lovchi";
  document.getElementById("passengersSummaryText").textContent = `${total} ${word}, ${appState.cabin}`;
  saveState();
}

function renderAutocomplete(inputEl, listEl, query) {
  const q = query.trim().toLowerCase();
  const matches = AIRPORTS.filter(
    (a) =>
      !q ||
      a.city.toLowerCase().includes(q) ||
      a.country.toLowerCase().includes(q) ||
      a.code.toLowerCase().includes(q) ||
      a.airport.toLowerCase().includes(q)
  );

  if (matches.length === 0) {
    listEl.classList.add("hidden");
    return;
  }

  listEl.innerHTML = matches
    .map(
      (item) => `
      <li class="autocomplete-item" data-city="${item.city}" role="option">
        <div>
          <strong>${item.city}, ${item.country}</strong>
          <small>${item.airport}</small>
        </div>
        <span class="iata-pill">${item.code}</span>
      </li>
    `
    )
    .join("");

  listEl.classList.remove("hidden");
}

function validateSearchForm() {
  const originEl = document.getElementById("originInput");
  const destEl = document.getElementById("destinationInput");
  const departEl = document.getElementById("departDate");
  const returnEl = document.getElementById("returnDate");

  const originErr = document.getElementById("originError");
  const destErr = document.getElementById("destinationError");
  const departErr = document.getElementById("departError");
  const returnErr = document.getElementById("returnError");

  originErr.textContent = "";
  destErr.textContent = "";
  departErr.textContent = "";
  returnErr.textContent = "";

  let valid = true;
  const originVal = originEl.value.trim();
  const destVal = destEl.value.trim();

  if (!originVal) {
    originErr.textContent = "Jo‘nash shahrini kiriting";
    valid = false;
  }

  if (!destVal) {
    destErr.textContent = "Borish shahrini kiriting";
    valid = false;
  }

  if (originVal && destVal && originVal.toLowerCase() === destVal.toLowerCase()) {
    destErr.textContent = "Boshqa shahar tanlang";
    valid = false;
  }

  if (!departEl.value) {
    departErr.textContent = "Uchish sanasini tanlang";
    valid = false;
  }

  if (appState.tripType === "roundtrip") {
    if (!returnEl.value) {
      returnErr.textContent = "Qaytish sanasini tanlang";
      valid = false;
    } else if (departEl.value && returnEl.value < departEl.value) {
      returnErr.textContent = "Qaytish sanasi uchishdan keyin bo‘lsin";
      valid = false;
    }
  }

  if (valid) {
    appState.origin = originVal;
    appState.destination = destVal;
    appState.departDate = departEl.value;
    appState.returnDate = returnEl.value;
    appState.searchSubmitted = true;
    saveState();
  }

  return valid;
}

/* ==========================================================================
   Filters & Sorting Logic
   ========================================================================== */

function renderAirlineCheckboxes() {
  const wrap = document.getElementById("airlinesFilterList");
  if (!wrap) return;

  wrap.innerHTML = AIRLINES.map((airline) => {
    const checked = appState.filters.airlines.includes(airline.name) ? "checked" : "";
    return `
      <label class="check-item">
        <input type="checkbox" class="airline-filter-cb" value="${airline.name}" ${checked} />
        <span>${airline.name}</span>
      </label>
    `;
  }).join("");
}

function syncFiltersToUI() {
  document.getElementById("maxPriceRange").value = String(appState.filters.maxPrice);
  document.getElementById("maxPriceLabel").textContent = formatMoney(appState.filters.maxPrice);

  document.getElementById("filterDirect").checked = appState.filters.direct;
  document.getElementById("filterTransit").checked = appState.filters.transit;

  document.querySelectorAll(".airline-filter-cb").forEach((cb) => {
    cb.checked = appState.filters.airlines.includes(cb.value);
  });

  document.querySelectorAll(".time-filter").forEach((cb) => {
    cb.checked = appState.filters.times.includes(cb.value);
  });

  document.getElementById("filterCarryOn").checked = appState.filters.carryOnOnly;
  document.getElementById("filterBaggage").checked = appState.filters.baggageOnly;

  document.getElementById("maxDurationRange").value = String(appState.filters.maxDurationHours);
  document.getElementById("maxDurationLabel").textContent = `${appState.filters.maxDurationHours} soat`;

  updateActiveFilterBadge();
}

function updateActiveFilterBadge() {
  let count = 0;
  if (appState.filters.maxPrice < 4500000) count++;
  if (!appState.filters.direct || !appState.filters.transit) count++;
  if (appState.filters.airlines.length < AIRLINES.length) count++;
  if (appState.filters.times.length < 3) count++;
  if (appState.filters.carryOnOnly) count++;
  if (appState.filters.baggageOnly) count++;
  if (appState.filters.maxDurationHours < 18) count++;

  const badge = document.getElementById("activeFilterBadge");
  if (badge) badge.textContent = String(count);
}

function getFilteredAndSortedFlights() {
  const f = appState.filters;
  const maxDurMinutes = f.maxDurationHours * 60;

  let list = DEMO_FLIGHTS.filter((flight) => {
    // Agar foydalanuvchi aniq qidiruv yuborgan bo'lsa, mos yo'nalishlarni ustuvor ko'rsatamiz;
    // agar mos reys bo'lmasa yoki boshlang'ich holatda bo'lsa, barcha demo reyslar filtrlanadi.
    const price = calculateTicketPrice(flight);
    if (price > f.maxPrice) return false;
    if (flight.stops === 0 && !f.direct) return false;
    if (flight.stops > 0 && !f.transit) return false;
    if (!f.airlines.includes(flight.airline)) return false;

    const bucket = getTimeBucket(flight.departTime);
    if (!f.times.includes(bucket)) return false;

    if (f.carryOnOnly && flight.carryOnKg <= 0) return false;
    if (f.baggageOnly && flight.baggageKg <= 0) return false;
    if (flight.durationMinutes > maxDurMinutes) return false;

    return true;
  });

  if (appState.searchSubmitted) {
    const o = appState.origin.toLowerCase();
    const d = appState.destination.toLowerCase();
    const exactRoute = list.filter(
      (fl) => fl.from.toLowerCase().includes(o) && fl.to.toLowerCase().includes(d)
    );
    if (exactRoute.length > 0) {
      list = exactRoute;
    }
  }

  const sorted = [...list];
  switch (appState.sortBy) {
    case "fastest":
      sorted.sort((a, b) => a.durationMinutes - b.durationMinutes);
      break;
    case "convenient":
      sorted.sort((a, b) => a.stops - b.stops || a.durationMinutes - b.durationMinutes);
      break;
    case "earliest":
      sorted.sort((a, b) => a.departTime.localeCompare(b.departTime));
      break;
    case "cheapest":
    default:
      sorted.sort((a, b) => calculateTicketPrice(a) - calculateTicketPrice(b));
      break;
  }

  return sorted;
}

/* ==========================================================================
   Render Flight Cards & Sections
   ========================================================================== */

function renderFlightsList() {
  const listEl = document.getElementById("flightsList");
  const emptyEl = document.getElementById("emptyFlightsState");
  const headingEl = document.getElementById("resultsHeading");
  const metaEl = document.getElementById("resultsMeta");

  const flights = getFilteredAndSortedFlights();
  const paxCount = Math.max(1, appState.adults + appState.children);

  if (appState.searchSubmitted) {
    headingEl.textContent = `${appState.origin} → ${appState.destination}`;
  } else {
    headingEl.textContent = "Mavjud demo reyslar";
  }

  metaEl.textContent = `${flights.length} ta reys topildi • ${appState.cabin} klass`;

  if (flights.length === 0) {
    listEl.innerHTML = "";
    emptyEl.classList.remove("hidden");
    return;
  }

  emptyEl.classList.add("hidden");

  listEl.innerHTML = flights
    .map((flight) => {
      const meta = getAirlineMeta(flight.airline);
      const unitPrice = calculateTicketPrice(flight);
      const totalPrice = unitPrice * paxCount;
      const stopsText =
        flight.stops === 0
          ? `<span class="stops-direct">To‘g‘ridan-to‘g‘ri</span>`
          : `<span class="stops-transit">${flight.stops} tranzit (${flight.stopCity})</span>`;

      return `
        <article class="flight-card" data-flight-id="${flight.id}">
          <div class="airline-cell">
            <div class="airline-logo" style="background:${meta.color};">${meta.code}</div>
            <div>
              <span class="airline-name">${flight.airline}</span>
              <span class="flight-code">${flight.code} • ★ ${meta.rating}</span>
            </div>
          </div>

          <div class="route-cell">
            <div class="time-point">
              <strong>${flight.departTime}</strong>
              <span>${flight.from} (${flight.fromCode})</span>
              <small>${appState.departDate}</small>
            </div>

            <div class="flight-path">
              <div class="path-duration">${formatDuration(flight.durationMinutes)}</div>
              <div class="path-line"></div>
              <div class="path-stops">${stopsText}</div>
              <div class="baggage-tags">
                <span class="bag-tag">Qo‘l yuki: ${flight.carryOnKg} kg</span>
                <span class="bag-tag">${
                  flight.baggageKg > 0 ? `Bagaj: ${flight.baggageKg} kg` : "Bagaj qo‘shimcha"
                }</span>
              </div>
            </div>

            <div class="time-point" style="text-align:right;">
              <strong>${flight.arriveTime}</strong>
              <span>${flight.to} (${flight.toCode})</span>
              <small>${appState.cabin}</small>
            </div>
          </div>

          <div class="price-cell">
            <div class="flight-price">${formatMoney(totalPrice)}</div>
            <div class="price-caption">
              ${paxCount > 1 ? `${paxCount} yo‘lovchi uchun` : "1 yo‘lovchi (demo)"}
            </div>
            <button type="button" class="btn-select-flight" data-select-flight="${flight.id}">
              Tanlash
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderPopularRoutes() {
  const grid = document.getElementById("popularRoutesGrid");
  if (!grid) return;

  grid.innerHTML = POPULAR_ROUTES.map(
    (r) => `
      <button type="button" class="route-card" data-route-from="${r.from}" data-route-to="${r.to}">
        <img src="${r.image}" alt="${r.from} — ${r.to}" loading="lazy" />
        <div class="route-card-body">
          <div class="route-card-title">${r.from} – ${r.to}</div>
          <div class="route-card-meta">
            <span>${r.fromCode} → ${r.toCode}</span>
            <span class="route-card-price">dan ${formatMoney(r.basePrice)}</span>
          </div>
        </div>
      </button>
    `
  ).join("");
}

function renderCheapestDeals() {
  const grid = document.getElementById("cheapestDealsGrid");
  if (!grid) return;

  const cheapestFour = [...DEMO_FLIGHTS]
    .sort((a, b) => calculateTicketPrice(a) - calculateTicketPrice(b))
    .slice(0, 4);

  grid.innerHTML = cheapestFour
    .map(
      (f) => `
      <div class="deal-card">
        <div>
          <div class="deal-route">${f.from} → ${f.to}</div>
          <div class="deal-airline">${f.airline} (${f.code}) • ${
        f.stops === 0 ? "To‘g‘ridan-to‘g‘ri" : "Tranzit"
      }</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="deal-price">${formatMoney(calculateTicketPrice(f))}</span>
          <button type="button" class="btn-primary-sm" style="margin-top:0;padding:7px 12px;" data-select-flight="${f.id}">
            Bron
          </button>
        </div>
      </div>
    `
    )
    .join("");
}

function renderAirlinesShowcase() {
  const grid = document.getElementById("airlinesShowcaseGrid");
  if (!grid) return;

  grid.innerHTML = AIRLINES.map(
    (a) => `
      <button type="button" class="airline-box" data-filter-airline="${a.name}">
        <span class="airline-logo" style="background:${a.color};width:38px;height:38px;font-size:0.8rem;">${a.code}</span>
        <div>
          <strong style="display:block;font-size:0.9rem;">${a.name}</strong>
          <small style="color:var(--text-muted);font-size:0.78rem;">Reyting ★ ${a.rating} • Filtrlash</small>
        </div>
      </button>
    `
  ).join("");
}

/* ==========================================================================
   Booking Modal & Demo Reservation
   ========================================================================== */

function openBookingModal(flightId) {
  const flight = DEMO_FLIGHTS.find((f) => f.id === flightId);
  const backdrop = document.getElementById("bookingModalBackdrop");
  const container = document.getElementById("bookingModalContent");
  if (!flight || !backdrop || !container) return;

  const unitPrice = calculateTicketPrice(flight);
  const payingPax = Math.max(1, appState.adults + appState.children);
  const totalAmount = unitPrice * payingPax;

  container.innerHTML = `
    <h2 id="bookingModalTitle" style="font-family:var(--font-display);font-size:1.35rem;margin-bottom:4px;">
      Chipta tafsilotlari va bron qilish
    </h2>
    <p style="font-size:0.84rem;color:var(--text-muted);">
      Reys: <strong>${flight.airline} (${flight.code})</strong> • Demo bron formasi
    </p>

    <div class="booking-summary-box">
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;">
        <div>
          <strong style="font-size:1.05rem;">${flight.from} (${flight.fromCode}) → ${flight.to} (${flight.toCode})</strong>
          <div style="font-size:0.84rem;color:var(--text-muted);">
            Uchish: <strong>${flight.departTime}</strong> • Qo‘nish: <strong>${flight.arriveTime}</strong> • Davomiyligi: <strong>${formatDuration(flight.durationMinutes)}</strong>
          </div>
        </div>
        <div style="text-align:right;">
          <span class="bag-tag">Klass: ${appState.cabin}</span>
          <span class="bag-tag">Bagaj: ${flight.baggageKg > 0 ? `${flight.baggageKg} kg` : "Yo‘q"}</span>
        </div>
      </div>
    </div>

    <form id="demoBookingForm" novalidate>
      <div class="booking-grid">
        <div class="form-field">
          <label for="paxFullName">Ism va familiya *</label>
          <input type="text" id="paxFullName" placeholder="Masalan: Azizbek Rasulov" />
          <small class="field-error" id="errFullName"></small>
        </div>

        <div class="form-field">
          <label for="paxBirthDate">Tug‘ilgan sana *</label>
          <input type="date" id="paxBirthDate" />
          <small class="field-error" id="errBirthDate"></small>
        </div>

        <div class="form-field">
          <label for="paxPhone">Telefon raqami *</label>
          <input type="tel" id="paxPhone" placeholder="+998 90 123 45 67" />
          <small class="field-error" id="errPhone"></small>
        </div>

        <div class="form-field">
          <label for="paxEmail">Email manzil *</label>
          <input type="email" id="paxEmail" placeholder="name@example.com" />
          <small class="field-error" id="errEmail"></small>
        </div>

        <div class="form-field full-span">
          <label for="paxPassport">Pasport seriya va raqami *</label>
          <input type="text" id="paxPassport" placeholder="Masalan: AA1234567" />
          <small class="field-error" id="errPassport"></small>
        </div>
      </div>

      <div class="demo-payment-banner">
        ℹ️ <strong>Demo to‘lov rejimi:</strong> Tashqi to‘lov provayderi ulanmagan. Tugmani bosganingizda haqiqiy karta yechilmaydi va demo bron raqami yaratiladi.
      </div>

      <div class="booking-total-bar">
        <span>Umumiy narx (${payingPax} yo‘lovchi):</span>
        <span style="color:var(--blue-primary);">${formatMoney(totalAmount)}</span>
      </div>

      <button type="submit" class="btn-confirm-booking">Demo bronni tasdiqlash</button>
    </form>
  `;

  backdrop.classList.remove("hidden");

  document.getElementById("demoBookingForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validateBookingForm()) return;

    const record = await FlightApiService.createDemoBooking({
      flightId: flight.id,
      route: `${flight.from} → ${flight.to}`,
      cabin: appState.cabin,
      totalUzs: totalAmount,
      passenger: document.getElementById("paxFullName").value.trim(),
      phone: document.getElementById("paxPhone").value.trim(),
      email: document.getElementById("paxEmail").value.trim(),
      passport: document.getElementById("paxPassport").value.trim().toUpperCase(),
    });

    appState.bookings.push(record);
    saveState();

    container.innerHTML = `
      <div style="text-align:center;padding:18px 8px;">
        <div style="font-size:2.6rem;margin-bottom:10px;">✅</div>
        <h3 style="font-family:var(--font-display);font-size:1.35rem;margin-bottom:8px;">
          Demo bron qayd etildi!
        </h3>
        <p style="color:var(--text-muted);font-size:0.92rem;margin-bottom:16px;">
          Bron kodi: <strong>${record.bookingId}</strong> • Yo‘lovchi: <strong>${record.passenger}</strong>
        </p>
        <div class="booking-summary-box" style="text-align:left;font-size:0.86rem;">
          <div><strong>Yo‘nalish:</strong> ${record.route} (${record.cabin})</div>
          <div><strong>Hisoblangan summa:</strong> ${formatMoney(record.totalUzs)}</div>
          <div><strong>Holat:</strong> Demo rejim (to‘lov provayderi ulanmagan)</div>
        </div>
        <button type="button" class="btn-primary-sm" id="doneBookingBtn">Yopish</button>
      </div>
    `;

    document.getElementById("doneBookingBtn")?.addEventListener("click", closeBookingModal);
    showToast(`Demo bron yaratildi: ${record.bookingId}`);
  });
}

function validateBookingForm() {
  const nameEl = document.getElementById("paxFullName");
  const birthEl = document.getElementById("paxBirthDate");
  const phoneEl = document.getElementById("paxPhone");
  const emailEl = document.getElementById("paxEmail");
  const passEl = document.getElementById("paxPassport");

  const errName = document.getElementById("errFullName");
  const errBirth = document.getElementById("errBirthDate");
  const errPhone = document.getElementById("errPhone");
  const errEmail = document.getElementById("errEmail");
  const errPass = document.getElementById("errPassport");

  [errName, errBirth, errPhone, errEmail, errPass].forEach((el) => (el.textContent = ""));
  [nameEl, birthEl, phoneEl, emailEl, passEl].forEach((el) => el.classList.remove("err"));

  let ok = true;

  if (nameEl.value.trim().length < 3) {
    errName.textContent = "Ism va familiyani kiriting";
    nameEl.classList.add("err");
    ok = false;
  }

  if (!birthEl.value) {
    errBirth.textContent = "Tug‘ilgan sanani kiriting";
    birthEl.classList.add("err");
    ok = false;
  }

  if (phoneEl.value.trim().length < 7) {
    errPhone.textContent = "Telefon raqamini kiriting";
    phoneEl.classList.add("err");
    ok = false;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim())) {
    errEmail.textContent = "To‘g‘ri email kiriting";
    emailEl.classList.add("err");
    ok = false;
  }

  if (passEl.value.trim().length < 5) {
    errPass.textContent = "Pasport ma’lumotini kiriting";
    passEl.classList.add("err");
    ok = false;
  }

  return ok;
}

function closeBookingModal() {
  document.getElementById("bookingModalBackdrop")?.classList.add("hidden");
}

function openInfoModal(type) {
  const backdrop = document.getElementById("infoModalBackdrop");
  const content = document.getElementById("infoModalContent");
  if (!backdrop || !content) return;

  const infoMap = {
    auth: {
      title: "Kirish (Demo kabinet)",
      body: `<p style="font-size:0.9rem;color:var(--text-muted);margin:10px 0 16px;">Saqlangan demo bronlaringiz soni: <strong>${appState.bookings.length} ta</strong>. Ma’lumotlar brauzer LocalStorage xotirasida saqlanadi.</p>`,
    },
    privacy: {
      title: "Maxfiylik siyosati",
      body: `<p style="font-size:0.9rem;color:var(--text-muted);margin-top:10px;">Ushbu demo ilovada kiritilgan yo‘lovchi ma’lumotlari tashqi serverga yuborilmaydi va faqat joriy brauzer sessiyasi/LocalStorage uchun ishlatiladi.</p>`,
    },
    terms: {
      title: "Foydalanish shartlari",
      body: `<p style="font-size:0.9rem;color:var(--text-muted);margin-top:10px;">AIR TRAVEL interfeysi qidiruv, filtrlash va bron oqimini namoyish etish uchun yaratilgan. Haqiqiy chipta rasmiylashtirish uchun litsenziyalangan API provayder ulanishi lozim.</p>`,
    },
    demo: {
      title: "Demo ma’lumotlar sharti",
      body: `<p style="font-size:0.9rem;color:var(--text-muted);margin-top:10px;">Barcha reyslar, vaqtlar, tariflar va to‘lov tasdiqlari namoyish (mock) ma’lumotlardir.</p>`,
    },
  };

  const item = infoMap[type] || infoMap.demo;
  content.innerHTML = `<h3 id="infoModalTitle" style="font-family:var(--font-display);font-size:1.2rem;">${item.title}</h3>${item.body}`;
  backdrop.classList.remove("hidden");
}

function closeInfoModal() {
  document.getElementById("infoModalBackdrop")?.classList.add("hidden");
}

/* ==========================================================================
   Event Bindings & Initialization
   ========================================================================== */

function bindAllEvents() {
  // Trip type buttons
  document.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => setTripTypeUI(btn.dataset.tripType));
  });

  // Autocomplete inputs
  const originInput = document.getElementById("originInput");
  const originList = document.getElementById("originList");
  const destInput = document.getElementById("destinationInput");
  const destList = document.getElementById("destinationList");

  originInput.addEventListener("focus", () => renderAutocomplete(originInput, originList, originInput.value));
  originInput.addEventListener("input", () => renderAutocomplete(originInput, originList, originInput.value));

  destInput.addEventListener("focus", () => renderAutocomplete(destInput, destList, destInput.value));
  destInput.addEventListener("input", () => renderAutocomplete(destInput, destList, destInput.value));

  originList.addEventListener("click", (e) => {
    const li = e.target.closest(".autocomplete-item");
    if (!li) return;
    originInput.value = li.dataset.city;
    originList.classList.add("hidden");
  });

  destList.addEventListener("click", (e) => {
    const li = e.target.closest(".autocomplete-item");
    if (!li) return;
    destInput.value = li.dataset.city;
    destList.classList.add("hidden");
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest("#originBox")) originList.classList.add("hidden");
    if (!e.target.closest("#destinationBox")) destList.classList.add("hidden");
    if (!e.target.closest("#passengersBox")) {
      document.getElementById("passengersPopover")?.classList.add("hidden");
    }
  });

  // Swap cities
  document.getElementById("swapCitiesBtn").addEventListener("click", () => {
    const temp = originInput.value;
    originInput.value = destInput.value;
    destInput.value = temp;
  });

  // Date constraints
  document.getElementById("departDate").addEventListener("change", (e) => {
    const returnEl = document.getElementById("returnDate");
    returnEl.min = e.target.value;
    if (returnEl.value && returnEl.value < e.target.value) {
      returnEl.value = e.target.value;
    }
    appState.departDate = e.target.value;
    appState.returnDate = returnEl.value;
    saveState();
  });

  document.getElementById("returnDate").addEventListener("change", (e) => {
    appState.returnDate = e.target.value;
    saveState();
  });

  // Passengers popover
  const paxTrigger = document.getElementById("passengersTriggerBtn");
  const paxPopover = document.getElementById("passengersPopover");

  paxTrigger.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = !paxPopover.classList.toggle("hidden");
    paxTrigger.setAttribute("aria-expanded", String(isOpen));
  });

  paxPopover.addEventListener("click", (e) => {
    e.stopPropagation();
    const stepBtn = e.target.closest(".step-btn");
    if (!stepBtn) return;

    const type = stepBtn.dataset.pax;
    const delta = Number(stepBtn.dataset.delta);

    if (type === "adults") {
      appState.adults = Math.min(9, Math.max(1, appState.adults + delta));
      if (appState.infants > appState.adults) appState.infants = appState.adults;
    } else if (type === "children") {
      appState.children = Math.min(8, Math.max(0, appState.children + delta));
    } else if (type === "infants") {
      appState.infants = Math.min(appState.adults, Math.max(0, appState.infants + delta));
    }

    updatePassengersUI();
    renderFlightsList();
    renderCheapestDeals();
  });

  document.getElementById("cabinSelect").addEventListener("change", (e) => {
    appState.cabin = e.target.value;
    updatePassengersUI();
    renderFlightsList();
    renderCheapestDeals();
  });

  document.getElementById("applyPaxBtn").addEventListener("click", () => {
    paxPopover.classList.add("hidden");
  });

  // Search form submit
  document.getElementById("flightSearchForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validateSearchForm()) return;

    await FlightApiService.searchFlights(appState);
    renderFlightsList();
    document.getElementById("results-section").scrollIntoView({ behavior: "smooth" });
    showToast(`${appState.origin} → ${appState.destination} bo‘yicha demo natijalar yangilandi`);
  });

  // Sort select
  document.getElementById("sortSelect").addEventListener("change", (e) => {
    appState.sortBy = e.target.value;
    saveState();
    renderFlightsList();
  });

  // Filters change
  const readFiltersFromDOM = () => {
    appState.filters.maxPrice = Number(document.getElementById("maxPriceRange").value);
    document.getElementById("maxPriceLabel").textContent = formatMoney(appState.filters.maxPrice);

    appState.filters.direct = document.getElementById("filterDirect").checked;
    appState.filters.transit = document.getElementById("filterTransit").checked;

    appState.filters.airlines = Array.from(document.querySelectorAll(".airline-filter-cb:checked")).map(
      (cb) => cb.value
    );

    appState.filters.times = Array.from(document.querySelectorAll(".time-filter:checked")).map(
      (cb) => cb.value
    );

    appState.filters.carryOnOnly = document.getElementById("filterCarryOn").checked;
    appState.filters.baggageOnly = document.getElementById("filterBaggage").checked;

    appState.filters.maxDurationHours = Number(document.getElementById("maxDurationRange").value);
    document.getElementById("maxDurationLabel").textContent = `${appState.filters.maxDurationHours} soat`;

    updateActiveFilterBadge();
    saveState();
    renderFlightsList();
  };

  document.getElementById("filtersSidebar").addEventListener("input", readFiltersFromDOM);
  document.getElementById("filtersSidebar").addEventListener("change", readFiltersFromDOM);

  const resetFilters = () => {
    appState.filters = structuredClone(defaultState.filters);
    appState.searchSubmitted = false;
    syncFiltersToUI();
    saveState();
    renderFlightsList();
    showToast("Filtrlar tozalandi");
  };

  document.getElementById("resetFiltersBtn").addEventListener("click", resetFilters);
  document.getElementById("emptyResetFiltersBtn").addEventListener("click", resetFilters);

  // Mobile filter drawer
  const sidebar = document.getElementById("filtersSidebar");
  document.getElementById("openMobileFiltersBtn").addEventListener("click", () => {
    sidebar.classList.add("mobile-open");
  });
  document.getElementById("applyMobileFiltersBtn").addEventListener("click", () => {
    sidebar.classList.remove("mobile-open");
  });

  // Delegated clicks for route cards, airline boxes, and select flight buttons
  document.addEventListener("click", (e) => {
    const routeCard = e.target.closest("[data-route-from]");
    if (routeCard) {
      appState.origin = routeCard.dataset.routeFrom;
      appState.destination = routeCard.dataset.routeTo;
      appState.searchSubmitted = true;
      syncFormFromState();
      renderFlightsList();
      document.getElementById("results-section").scrollIntoView({ behavior: "smooth" });
      return;
    }

    const airlineBox = e.target.closest("[data-filter-airline]");
    if (airlineBox) {
      appState.filters.airlines = [airlineBox.dataset.filterAirline];
      syncFiltersToUI();
      saveState();
      renderFlightsList();
      document.getElementById("results-section").scrollIntoView({ behavior: "smooth" });
      return;
    }

    const selectFlightBtn = e.target.closest("[data-select-flight]");
    if (selectFlightBtn) {
      openBookingModal(selectFlightBtn.dataset.selectFlight);
      return;
    }

    const infoLink = e.target.closest("[data-info-modal]");
    if (infoLink) {
      e.preventDefault();
      openInfoModal(infoLink.dataset.infoModal);
    }
  });

  // Language & Currency
  document.getElementById("langSelect").addEventListener("change", (e) => {
    appState.lang = e.target.value;
    saveState();
    showToast(`Til tanlandi: ${appState.lang.toUpperCase()}`);
  });

  document.getElementById("currencySelect").addEventListener("change", (e) => {
    appState.currency = e.target.value;
    saveState();
    syncFiltersToUI();
    renderFlightsList();
    renderPopularRoutes();
    renderCheapestDeals();
  });

  // Modals & Auth
  document.getElementById("closeBookingModalBtn").addEventListener("click", closeBookingModal);
  document.getElementById("bookingModalBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "bookingModalBackdrop") closeBookingModal();
  });

  document.getElementById("openAuthBtn").addEventListener("click", () => openInfoModal("auth"));
  document.getElementById("closeInfoModalBtn").addEventListener("click", closeInfoModal);
  document.getElementById("infoModalBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "infoModalBackdrop") closeInfoModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeBookingModal();
      closeInfoModal();
      sidebar.classList.remove("mobile-open");
    }
  });

  // Mobile Burger Menu
  const burger = document.getElementById("burgerBtn");
  const navMenu = document.getElementById("navMenu");
  burger.addEventListener("click", () => {
    const open = navMenu.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
  });

  navMenu.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      navMenu.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("footerYear");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  renderAirlineCheckboxes();
  syncFormFromState();
  syncFiltersToUI();
  renderFlightsList();
  renderPopularRoutes();
  renderCheapestDeals();
  renderAirlinesShowcase();
  bindAllEvents();
});