const apiKey = "d2b11d5b55d4b5fc484ecb78897b2308";

// ====================
// Elements
// ====================

const searchBtn = document.querySelector(".search-btn");
const searchInput = document.querySelector(".search-input");

const weatherBox = document.querySelector(".weather-box");
const loading = document.querySelector(".loading");
const error = document.querySelector(".error");

const icon = document.querySelector(".weather-icon");

const bgImage = document.querySelector(".bg-image");

const themeToggle = document.querySelector(".theme-toggle");
const themeIcon = document.querySelector(".theme-toggle i");

// ====================
// Default Background
// ====================

bgImage.style.backgroundImage =
    "url('./default.jpg')";

// ====================
// Dark Mode
// ====================

if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    themeIcon.className = "fa-solid fa-sun";
}

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {

        localStorage.setItem("theme", "dark");

        themeIcon.className = "fa-solid fa-sun";

    } else {

        localStorage.setItem("theme", "light");

        themeIcon.className = "fa-solid fa-moon";
    }
});

// ====================
// Search Button
// ====================

searchBtn.addEventListener("click", () => {

    const city = searchInput.value.trim();

    if (city !== "") {
        getWeather(city);
    }

});

// ====================
// Search By Enter
// ====================

searchInput.addEventListener("keypress", (e) => {

    if (e.key === "Enter") {

        const city = searchInput.value.trim();

        if (city !== "") {
            getWeather(city);
        }
    }

});

// ====================
// Get Weather
// ====================

async function getWeather(city) {

    try {

        loading.style.display = "block";
        weatherBox.style.display = "none";
        error.style.display = "none";

        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
        );

        if (!response.ok) {
            throw new Error("City not found");
        }

        const data = await response.json();

        loading.style.display = "none";
        weatherBox.style.display = "block";

        // ====================
        // Weather Details
        // ====================

        document.querySelector(".temp").innerHTML =
            `${Math.round(data.main.temp)}°C`;

        document.querySelector(".city").innerHTML =
            data.name;

        document.querySelector(".description").innerHTML =
            data.weather[0].description;

        document.querySelector(".humidity").innerHTML =
            `${data.main.humidity}%`;

        document.querySelector(".wind").innerHTML =
            `${Math.round(data.wind.speed * 3.6)} km/h`;

        document.querySelector(".visibility").innerHTML =
            `${(data.visibility / 1000).toFixed(1)} km`;

        // ====================
        // Weather Background
        // ====================

       const weatherMain = data.weather[0].main;

switch (weatherMain) {

    case "Clear":

        icon.src = "./clear-image.jpg";

        bgImage.style.backgroundImage =
            "url('./clear-image.jpg')";

        break;

    case "Clouds":

        icon.src = "./clouds.jpg";

        bgImage.style.backgroundImage =
            "url('./clouds.jpg')";

        break;

    case "Rain":

    case "Drizzle":

    case "Thunderstorm":

        icon.src = "./rain.jpg";

        bgImage.style.backgroundImage =
            "url('./rain.jpg')";

        break;

    case "Snow":

        icon.src = "./snow.jpg";

        bgImage.style.backgroundImage =
            "url('./snow.jpg')";

        break;

    case "Mist":

    case "Fog":

    case "Haze":

    case "Smoke":

    case "Dust":

        icon.src = "./fog.avif";

        bgImage.style.backgroundImage =
            "url('./fog.avif')";

        break;

    default:

        icon.src = "./default.jpg";

        bgImage.style.backgroundImage =
            "url('./default.jpg')";
}
    } catch (err) {

        console.error(err);

        loading.style.display = "none";

        weatherBox.style.display = "none";

        error.style.display = "block";
    }
}

// ====================
// Default City
// ====================

getWeather("Kolkata");