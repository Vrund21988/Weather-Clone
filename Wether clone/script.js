
// =====================================
// OPENWEATHER API CONFIGURATION
// =====================================

const API_KEY = "6b58c991264a6f7f9937f5c090d78c2a";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const unitBtn = document.getElementById("unitBtn");
const message = document.getElementById("message");

let currentUnit = "C";
let currentWeather = null;
let forecastData = null;

// =====================================
// API URL
// =====================================

const CURRENT_API =
    "https://api.openweathermap.org/data/2.5/weather";

const FORECAST_API =
    "https://api.openweathermap.org/data/2.5/forecast";

// =====================================
// TEMPERATURE CONVERSION
// =====================================

function formatTemp(temp) {
    if (currentUnit === "F") {
        return Math.round(temp * 9 / 5 + 32) + "°F";
    }

    return Math.round(temp) + "°C";
}

// =====================================
// WEATHER ICON
// =====================================

function getIcon(iconCode) {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}

// =====================================
// SHOW MESSAGE
// =====================================

function showMessage(text) {
    message.textContent = text;
}

// =====================================
// API REQUEST
// =====================================

async function fetchWeather(url) {
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Weather data unavailable.");
    }

    return data;
}

// =====================================
// SEARCH WEATHER BY CITY
// =====================================

async function searchWeather(city) {

    if (!city.trim()) {
        showMessage("Please enter a city name.");
        return;
    }

    if (API_KEY === "ENTER_YOUR_API_KEY_HERE" || !API_KEY.trim()) {
        showMessage("Please enter your API key in script.js");
        return;
    }

    showMessage("Loading weather...");

    try {

        const url =
            `${CURRENT_API}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const data = await fetchWeather(url);

        await loadWeather(data.coord.lat, data.coord.lon, data);

    } catch (error) {
        showMessage(error.message);
    }
}

// =====================================
// LOAD WEATHER USING COORDINATES
// =====================================

async function loadWeather(lat, lon, currentData = null) {

    try {

        showMessage("Getting weather information...");

        if (!currentData) {
            const currentUrl =
                `${CURRENT_API}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

            currentData = await fetchWeather(currentUrl);
        }

        const forecastUrl =
            `${FORECAST_API}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

        const forecast = await fetchWeather(forecastUrl);

        currentWeather = currentData;
        forecastData = forecast;

        displayCurrentWeather();
        displayHourlyForecast();
        displayWeeklyForecast();

        showMessage("");

    } catch (error) {
        showMessage(error.message);
    }
}

// =====================================
// DISPLAY CURRENT WEATHER
// =====================================

function displayCurrentWeather() {

    const data = currentWeather;

    document.getElementById("cityName").textContent =
        `${data.name}, ${data.sys.country}`;

    document.getElementById("date").textContent =
        new Date().toLocaleDateString("en-US", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    document.getElementById("weatherIcon").src =
        getIcon(data.weather[0].icon);

    document.getElementById("temperature").textContent =
        formatTemp(data.main.temp);

    document.getElementById("condition").textContent =
        data.weather[0].description;

    document.getElementById("feelsLike").textContent =
        formatTemp(data.main.feels_like);

    document.getElementById("humidity").textContent =
        data.main.humidity + "%";

    document.getElementById("wind").textContent =
        (data.wind.speed * 3.6).toFixed(1) + " km/h";

    document.getElementById("pressure").textContent =
        data.main.pressure + " hPa";

    document.getElementById("sunrise").textContent =
        formatLocalTime(data.sys.sunrise, data.timezone);

    document.getElementById("sunset").textContent =
        formatLocalTime(data.sys.sunset, data.timezone);

    document.getElementById("maxTemp").textContent =
        formatTemp(data.main.temp_max);

    document.getElementById("minTemp").textContent =
        formatTemp(data.main.temp_min);

    const rainChance =
        forecastData.list[0].pop * 100;

    document.getElementById("rain").textContent =
        Math.round(rainChance) + "%";
}

// =====================================
// CITY LOCAL TIME
// =====================================

function formatLocalTime(timestamp, timezone) {

    return new Date((timestamp + timezone) * 1000)
        .toISOString()
        .slice(11, 16);
}

// =====================================
// HOURLY FORECAST
// =====================================

function displayHourlyForecast() {

    const container =
        document.getElementById("hourlyForecast");

    let html = "";

    forecastData.list.slice(0, 8).forEach((item, index) => {

        const time = index === 0
            ? "Now"
            : new Date(item.dt * 1000).toLocaleTimeString([], {
                hour: "numeric",
                timeZone: "UTC"
            });

        html += `
            <div class="hour-card">
                <p>${time}</p>

                <img src="${getIcon(item.weather[0].icon)}"
                     alt="${item.weather[0].description}">

                <h3>${formatTemp(item.main.temp)}</h3>

                <p>💧 ${Math.round(item.pop * 100)}%</p>
            </div>
        `;
    });

    container.innerHTML = html;
}

// =====================================
// 5 DAY FORECAST
// =====================================

function displayWeeklyForecast() {

    const container =
        document.getElementById("weeklyForecast");

    const dailyData = {};

    forecastData.list.forEach(item => {

        // Use the forecast city's local date
        const date = new Date(
            (item.dt + forecastData.city.timezone) * 1000
        ).toISOString().slice(0, 10);

        if (!dailyData[date]) {
            dailyData[date] = {
                temps: [],
                icon: item.weather[0].icon,
                description: item.weather[0].description
            };
        }

        dailyData[date].temps.push(item.main.temp);
    });

    const days = Object.keys(dailyData).slice(0, 5);

    let html = "";

    days.forEach((date, index) => {

        const day = dailyData[date];

        const max = Math.max(...day.temps);
        const min = Math.min(...day.temps);

        const dayName = index === 0
            ? "Today"
            : new Date(date + "T12:00:00Z").toLocaleDateString(
                "en-US",
                { weekday: "short", timeZone: "UTC" }
            );

        html += `
            <div class="week-row">
                <strong>${dayName}</strong>

                <img src="${getIcon(day.icon)}"
                     alt="${day.description}">

                <strong>${formatTemp(max)}</strong>

                <p>${formatTemp(min)}</p>
            </div>
        `;
    });

    container.innerHTML = html;
}

// =====================================
// SEARCH BUTTON
// =====================================

searchBtn.addEventListener("click", () => {
    searchWeather(cityInput.value);
});

// =====================================
// ENTER KEY SEARCH
// =====================================

cityInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        searchWeather(cityInput.value);
    }

});

// =====================================
// CURRENT LOCATION
// =====================================

locationBtn.addEventListener("click", () => {

    if (!navigator.geolocation) {
        showMessage("Location is not supported by your browser.");
        return;
    }

    showMessage("Getting your location...");

    navigator.geolocation.getCurrentPosition(

        position => {

            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            loadWeather(lat, lon);

        },

        error => {

            if (error.code === 1) {
                showMessage("Please allow location permission.");
            } else {
                showMessage("Unable to detect your location.");
            }

        }

    );

});

// =====================================
// CELSIUS / FAHRENHEIT
// =====================================

unitBtn.addEventListener("click", () => {

    currentUnit = currentUnit === "C" ? "F" : "C";

    unitBtn.textContent =
        currentUnit === "C" ? "Switch to °F" : "Switch to °C";

    if (currentWeather && forecastData) {
        displayCurrentWeather();
        displayHourlyForecast();
        displayWeeklyForecast();
    }

});

// =====================================
// DEFAULT WEATHER
// =====================================

searchWeather("Vadodara");
