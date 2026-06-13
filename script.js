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

let currentLat, currentLon;
let forecastDataGlobal = [];

// BG
bgImage.style.backgroundImage = "url('./default.jpg')";

// DARK MODE
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    themeIcon.className = "fa-solid fa-sun";
}

themeToggle.onclick = () => {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
        localStorage.setItem("theme","dark");
        themeIcon.className = "fa-solid fa-sun";
    } else {
        localStorage.setItem("theme","light");
        themeIcon.className = "fa-solid fa-moon";
    }
};

// SEARCH
searchBtn.onclick = () => {
    const city = searchInput.value.trim();
    if (city) getWeather(city);
};

searchInput.addEventListener("keypress",(e)=>{
    if(e.key==="Enter"){
        getWeather(searchInput.value.trim());
    }
});

// WEATHER
async function getWeather(city){

    try{
        loading.style.display="block";
        weatherBox.style.display="none";
        errorBox.style.display="none";

        // GEO
        let geo = await fetch(
            `https://api.openweathermap.org/geo/1.0/direct?q=${city},IN&limit=1&appid=${apiKey}`
        );

        let geoData = await geo.json();

        if(!geoData.length){
            geo = await fetch(
                `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${apiKey}`
            );
            geoData = await geo.json();
        }

        if(!geoData.length) throw new Error();

        currentLat = geoData[0].lat;
        currentLon = geoData[0].lon;

        // WEATHER
        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${currentLat}&lon=${currentLon}&appid=${apiKey}&units=metric`
        );

        const data = await res.json();

        loading.style.display="none";
        weatherBox.style.display="block";

        document.querySelector(".temp").innerHTML =
        Math.round(data.main.temp) + "°C";

        document.querySelector(".city").innerHTML = data.name;

        document.querySelector(".description").innerHTML =
        data.weather[0].description;

        document.querySelector(".humidity").innerHTML =
        "Humidity " + data.main.humidity + "%";

        document.querySelector(".wind").innerHTML =
        "Wind " + Math.round(data.wind.speed*3.6) + " km/h";

        document.querySelector(".visibility").innerHTML =
        "Visibility " + (data.visibility/1000).toFixed(1) + " km";

        const w = data.weather[0].main;

        const map = {
            Clear:"clear-image.jpg",
            Clouds:"clouds.jpg",
            Rain:"rain.jpg",
            Drizzle:"rain.jpg",
            Thunderstorm:"rain.jpg",
            Snow:"snow.jpg",
            Mist:"fog.avif",
            Haze:"fog.avif",
            Fog:"fog.avif"
        };

        icon.src = map[w] || "default.jpg";
        bgImage.style.backgroundImage =
        `url('./${map[w] || "default.jpg"}')`;

    } catch(err){
        loading.style.display="none";
        weatherBox.style.display="none";
        errorBox.style.display="block";
    }
}

// FORECAST OPEN
forecastBtn.onclick = async () => {

    weatherBox.style.display="none";
    forecastBox.style.display="block";

    const res = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${currentLat}&lon=${currentLon}&appid=${apiKey}&units=metric`
    );

    const data = await res.json();

    forecastDataGlobal = data.list;

    renderDays(data.list);
};

// DAYS
function renderDays(list){

    forecastContainer.innerHTML = "";

    const map = {};

    list.forEach(item=>{
        const date = item.dt_txt.split(" ")[0];
        if(!map[date]) map[date]=[];
        map[date].push(item);
    });

    Object.keys(map).forEach(date=>{

        const day = new Date(date).toDateString().slice(0,3);

        forecastContainer.innerHTML += `
            <div class="card day-card" data-date="${date}">
                <h4>${day}</h4>
                <p>${date}</p>
            </div>
        `;
    });

    document.querySelectorAll(".day-card").forEach(card=>{
        card.onclick = ()=>{
            renderHourly(card.dataset.date);
        };
    });
}

// HOURLY (24H + SCROLL)
function renderHourly(date){

    hourlyContainer.innerHTML = "";

    const list = forecastDataGlobal.filter(i =>
        i.dt_txt.includes(date)
    );

    list.slice(0,24).forEach(item=>{

        const time = new Date(item.dt_txt);

        hourlyContainer.innerHTML += `
            <div class="card hourly-card">
                <p>${time.getHours()}:00</p>
                <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png"/>
                <h4>${Math.round(item.main.temp)}°C</h4>
            </div>
        `;
    });
}

// BACK
backBtn.onclick = () => {
    forecastBox.style.display="none";
    weatherBox.style.display="block";
};

// DEFAULT
getWeather("Kolkata");