const apiKey = "d2b11d5b55d4b5fc484ecb78897b2308";

// ELEMENTS
const searchBtn = document.querySelector(".search-btn");
const searchInput = document.querySelector(".search-input");

const weatherBox = document.querySelector(".weather-box");
const loading = document.querySelector(".loading");
const errorBox = document.querySelector(".error");

const icon = document.querySelector(".weather-icon");
const bgImage = document.querySelector(".bg-image");

const forecastBtn = document.querySelector(".forecast-btn");
const forecastBox = document.querySelector(".forecast-box");
const backBtn = document.querySelector(".back-btn");

const hourlyContainer = document.querySelector(".hourly-container");
const forecastContainer = document.querySelector(".forecast-container");

const themeToggle = document.querySelector(".theme-toggle");
const themeIcon = document.querySelector(".theme-toggle i");

const tempEl = document.querySelector(".temp");
const cityEl = document.querySelector(".city");
const descriptionEl = document.querySelector(".description");
const humidityEl = document.querySelector(".humidity");
const windEl = document.querySelector(".wind");
const visibilityEl = document.querySelector(".visibility");

let currentLat, currentLon;
let forecastDataGlobal = [];

const weatherImages = {
    Clear: "clear-image.jpg",
    Clouds: "clouds.jpg",
    Rain: "rain.jpg",
    Drizzle: "rain.jpg",
    Thunderstorm: "rain.jpg",
    Snow: "snow.jpg",
    Mist: "fog.avif",
    Haze: "fog.avif",
    Fog: "fog.avif"
};

// DEFAULT BG
bgImage.style.backgroundImage = "url('./default.jpg')";


// ================= THEME =================

if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    themeIcon.className = "fa-solid fa-sun";
}

themeToggle.onclick = () => {
    const isDark = document.body.classList.toggle("dark");

    localStorage.setItem("theme", isDark ? "dark" : "light");

    themeIcon.className = isDark
        ? "fa-solid fa-sun"
        : "fa-solid fa-moon";
};


// ================= UI =================

function showLoading() {
    loading.style.display = "block";
    weatherBox.style.display = "none";
    errorBox.style.display = "none";
}

function showWeather() {
    loading.style.display = "none";
    weatherBox.style.display = "block";
}

function showError() {
    loading.style.display = "none";
    weatherBox.style.display = "none";
    errorBox.style.display = "block";
}

function updateWeatherVisual(weatherType) {
    const image = weatherImages[weatherType] || "default.jpg";

    icon.src = image;
    bgImage.style.backgroundImage = `url('./${image}')`;
}


// ================= SEARCH =================

searchBtn.onclick = () => {
    const city = searchInput.value.trim();

    if (city) {
        getWeather(city);
    }
};

searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        const city = searchInput.value.trim();

        if (city) {
            getWeather(city);
        }
    }
});


// ================= WEATHER =================

async function getWeather(city) {

    try {

        showLoading();

        let geo = await fetch(
            `https://api.openweathermap.org/geo/1.0/direct?q=${city},IN&limit=1&appid=${apiKey}`
        );

        let geoData = await geo.json();

        if (!geoData.length) {
            geo = await fetch(
                `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${apiKey}`
            );

            geoData = await geo.json();
        }

        if (!geoData.length) throw new Error("City not found");

        currentLat = geoData[0].lat;
        currentLon = geoData[0].lon;

        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${currentLat}&lon=${currentLon}&appid=${apiKey}&units=metric`
        );

        if (!res.ok) throw new Error();

        const data = await res.json();

        tempEl.textContent = `${Math.round(data.main.temp)}°C`;
        cityEl.textContent = data.name;
        descriptionEl.textContent = data.weather[0].description;

        humidityEl.textContent = `Humidity ${data.main.humidity}%`;

        windEl.textContent =
            `Wind ${Math.round(data.wind.speed * 3.6)} km/h`;

        visibilityEl.textContent =
            `Visibility ${(data.visibility / 1000).toFixed(1)} km`;

        updateWeatherVisual(data.weather[0].main);

        showWeather();

    } catch (error) {
        showError();
    }
}


// ================= FORECAST =================

forecastBtn.onclick = async () => {

    if (!currentLat || !currentLon) return;

    weatherBox.style.display = "none";
    forecastBox.style.display = "block";

    try {

        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?lat=${currentLat}&lon=${currentLon}&appid=${apiKey}&units=metric`
        );

        if (!res.ok) throw new Error();

        const data = await res.json();

        forecastDataGlobal = data.list;

        renderDays(data.list);

    } catch (error) {
        forecastContainer.innerHTML =
            "<p>Unable to load forecast.</p>";
    }
};


// ================= DAYS =================

function renderDays(list) {

    const groupedDays = {};

    list.forEach(item => {

        const date = item.dt_txt.split(" ")[0];

        if (!groupedDays[date]) {
            groupedDays[date] = [];
        }

        groupedDays[date].push(item);
    });

    forecastContainer.innerHTML = Object.keys(groupedDays)
        .map(date => {

            const day = new Date(date)
                .toDateString()
                .slice(0, 3);

            return `
                <div class="card day-card" data-date="${date}">
                    <h4>${day}</h4>
                    <p>${date}</p>
                </div>
            `;
        })
        .join("");

    document.querySelectorAll(".day-card").forEach(card => {
        card.onclick = () => {
            renderHourly(card.dataset.date);
        };
    });
}


// ================= HOURLY =================

function renderHourly(date) {

    const hourlyData = forecastDataGlobal.filter(item =>
        item.dt_txt.includes(date)
    );

    hourlyContainer.innerHTML = hourlyData
        .slice(0, 24)
        .map(item => {

            const hour = new Date(item.dt_txt).getHours();

            return `
                <div class="card hourly-card">
                    <p>${hour}:00</p>

                    <img
                        src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png"
                    />

                    <h4>${Math.round(item.main.temp)}°C</h4>
                </div>
            `;
        })
        .join("");
}


// ================= BACK =================

backBtn.onclick = () => {
    forecastBox.style.display = "none";
    weatherBox.style.display = "block";
};


// ================= DEFAULT =================

getWeather("Kolkata");

// ================= DRAG SCROLL (DESKTOP) =================

let isDragging = false;
let startX;
let scrollLeft;

hourlyContainer.addEventListener("mousedown", (e) => {
    isDragging = true;

    hourlyContainer.classList.add("dragging");

    startX = e.pageX - hourlyContainer.offsetLeft;
    scrollLeft = hourlyContainer.scrollLeft;
});

hourlyContainer.addEventListener("mouseleave", () => {
    isDragging = false;
    hourlyContainer.classList.remove("dragging");
});

hourlyContainer.addEventListener("mouseup", () => {
    isDragging = false;
    hourlyContainer.classList.remove("dragging");
});

hourlyContainer.addEventListener("mousemove", (e) => {
    if (!isDragging) return;

    e.preventDefault();

    const x = e.pageX - hourlyContainer.offsetLeft;
    const walk = (x - startX) * 0.8; // Drag speed

    hourlyContainer.scrollLeft = scrollLeft - walk;
});