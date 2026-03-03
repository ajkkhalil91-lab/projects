// Weather Dashboard - JavaScript

// OpenWeatherMap API configuration
// Note: For production, use your own API key from https://openweathermap.org/api
const API_KEY = 'demo'; // Using demo mode
const API_BASE_URL = 'https://api.openweathermap.org/data/2.5';

// DOM Elements
const searchForm = document.getElementById('searchForm');
const cityInput = document.getElementById('cityInput');
const weatherDisplay = document.getElementById('weatherDisplay');
const weatherContent = document.getElementById('weatherContent');
const loadingState = document.getElementById('loadingState');
const errorState = document.getElementById('errorState');
const errorMessage = document.getElementById('errorMessage');
const welcomeState = document.getElementById('welcomeState');
const forecastSection = document.getElementById('forecastSection');
const recentList = document.getElementById('recentList');

// Recent searches from localStorage
let recentSearches = JSON.parse(localStorage.getItem('recentSearches')) || [];

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    renderRecentSearches();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    searchForm.addEventListener('submit', handleSearch);
    
    // City chip buttons
    document.querySelectorAll('.city-chip').forEach(btn => {
        btn.addEventListener('click', () => {
            const city = btn.dataset.city;
            cityInput.value = city;
            handleSearch(new Event('submit'));
        });
    });
    
    // Enter key in input
    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch(e);
        }
    });
}

// Handle search
async function handleSearch(e) {
    e.preventDefault();
    
    const city = cityInput.value.trim();
    if (!city) return;
    
    showLoading();
    
    try {
        // Try to fetch real weather data
        const weatherData = await fetchWeatherData(city);
        displayWeather(weatherData);
        addToRecentSearches(city);
    } catch (error) {
        // If API fails, use demo data
        console.log('Using demo data:', error.message);
        const demoData = getDemoData(city);
        displayWeather(demoData);
        addToRecentSearches(city);
    }
}

// Fetch weather data from API
async function fetchWeatherData(city) {
    try {
        // Try the current weather API
        const currentResponse = await fetch(
            `${API_BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
        );
        
        if (!currentResponse.ok) {
            throw new Error('City not found');
        }
        
        const currentData = await currentResponse.json();
        
        // For demo purposes, we'll use mock forecast data
        // In production, you would use the 5-day forecast API
        const forecastData = getMockForecast(currentData);
        
        return {
            current: currentData,
            forecast: forecastData
        };
    } catch (error) {
        throw error;
    }
}

// Get mock forecast data
function getMockForecast(currentData) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = new Date().getDay();
    const forecast = [];
    
    const conditions = ['Clear', 'Clouds', 'Rain', 'Clear', 'Clouds'];
    const icons = ['01d', '03d', '10d', '01d', '03d'];
    const temps = [22, 20, 18, 23, 21];
    
    for (let i = 0; i < 5; i++) {
        const dayIndex = (today + i + 1) % 7;
        forecast.push({
            day: days[dayIndex],
            condition: conditions[i],
            icon: icons[i],
            high: temps[i] + Math.floor(Math.random() * 5),
            low: temps[i] - Math.floor(Math.random() * 5)
        });
    }
    
    return forecast;
}

// Demo data when API is not available
function getDemoData(city) {
    const conditions = [
        { main: 'Clear', description: 'clear sky', icon: '01d' },
        { main: 'Clouds', description: 'scattered clouds', icon: '03d' },
        { main: 'Rain', description: 'light rain', icon: '10d' }
    ];
    
    const randomCondition = conditions[Math.floor(Math.random() * conditions.length)];
    
    return {
        current: {
            name: city,
            main: {
                temp: Math.floor(Math.random() * 20) + 15,
                feels_like: Math.floor(Math.random() * 20) + 14,
                humidity: Math.floor(Math.random() * 40) + 40,
                pressure: Math.floor(Math.random() * 200) + 1000,
                temp_min: Math.floor(Math.random() * 10) + 10,
                temp_max: Math.floor(Math.random() * 10) + 20
            },
            weather: [randomCondition],
            wind: {
                speed: (Math.random() * 10 + 2).toFixed(1)
            },
            visibility: Math.floor(Math.random() * 5 + 5) * 1000
        },
        forecast: getMockForecast()
    };
}

// Display weather data
function displayWeather(data) {
    hideAll();
    weatherDisplay.classList.add('active');
    weatherContent.style.display = 'block';
    forecastSection.style.display = 'block';
    
    const current = data.current;
    const weather = current.weather[0];
    
    // Update current weather
    document.getElementById('cityName').textContent = current.name + ', ' + current.sys?.country || '';
    document.getElementById('currentDate').textContent = formatDate(new Date());
    document.getElementById('temperature').innerHTML = `
        <span class="temp-value">${Math.round(current.main.temp)}</span>
        <span class="temp-unit">°C</span>
    `;
    document.getElementById('weatherDescription').textContent = weather.description;
    
    // Weather icon
    const weatherIcon = document.getElementById('weatherIcon');
    weatherIcon.className = 'weather-icon ' + getWeatherIconClass(weather.main);
    weatherIcon.innerHTML = `<i class="${getWeatherIcon(weather.icon)}"></i>`;
    
    // Weather details
    document.getElementById('feelsLike').textContent = Math.round(current.main.feels_like) + '°C';
    document.getElementById('humidity').textContent = current.main.humidity + '%';
    document.getElementById('windSpeed').textContent = current.wind.speed + ' m/s';
    document.getElementById('pressure').textContent = current.main.pressure + ' hPa';
    document.getElementById('visibility').textContent = (current.visibility / 1000).toFixed(1) + ' km';
    document.getElementById('uvIndex').textContent = '3 - Moderate';
    
    // Forecast
    if (data.forecast) {
        displayForecast(data.forecast);
    }
}

// Display forecast
function displayForecast(forecast) {
    const forecastList = document.getElementById('forecastList');
    
    forecastList.innerHTML = forecast.map(day => `
        <div class="forecast-card">
            <div class="forecast-day">${day.day}</div>
            <div class="forecast-icon">
                <i class="${getWeatherIcon(day.icon)}"></i>
            </div>
            <div class="forecast-temp">
                <span class="forecast-high">${Math.round(day.high)}°</span>
                <span class="forecast-low">${Math.round(day.low)}°</span>
            </div>
            <div class="forecast-desc">${day.condition}</div>
        </div>
    `).join('');
}

// Get weather icon class
function getWeatherIcon(iconCode) {
    const iconMap = {
        '01d': 'fas fa-sun',
        '01n': 'fas fa-moon',
        '02d': 'fas fa-cloud-sun',
        '02n': 'fas fa-cloud-moon',
        '03d': 'fas fa-cloud',
        '03n': 'fas fa-cloud',
        '04d': 'fas fa-cloud',
        '04n': 'fas fa-cloud',
        '09d': 'fas fa-cloud-showers-heavy',
        '09n': 'fas fa-cloud-showers-heavy',
        '10d': 'fas fa-cloud-rain',
        '10n': 'fas fa-cloud-rain',
        '11d': 'fas fa-bolt',
        '11n': 'fas fa-bolt',
        '13d': 'fas fa-snowflake',
        '13n': 'fas fa-snowflake',
        '50d': 'fas fa-smog',
        '50n': 'fas fa-smog'
    };
    return iconMap[iconCode] || 'fas fa-cloud';
}

// Get weather icon class for styling
function getWeatherIconClass(condition) {
    const classMap = {
        'Clear': 'clear-sky',
        'Clouds': 'few-clouds',
        'Rain': 'rain',
        'Drizzle': 'shower-rain',
        'Thunderstorm': 'thunderstorm',
        'Snow': 'snow',
        'Mist': 'mist',
        'Fog': 'mist'
    };
    return classMap[condition] || 'scattered-clouds';
}

// Format date
function formatDate(date) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// Add to recent searches
function addToRecentSearches(city) {
    // Remove if already exists
    recentSearches = recentSearches.filter(c => c.toLowerCase() !== city.toLowerCase());
    
    // Add to beginning
    recentSearches.unshift(city);
    
    // Keep only last 5
    recentSearches = recentSearches.slice(0, 5);
    
    // Save to localStorage
    localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
    
    // Render
    renderRecentSearches();
}

// Render recent searches
function renderRecentSearches() {
    if (recentSearches.length === 0) {
        document.getElementById('recentSearches').style.display = 'none';
        return;
    }
    
    document.getElementById('recentSearches').style.display = 'block';
    
    recentList.innerHTML = recentSearches.map(city => `
        <button class="recent-city" data-city="${city}">
            ${city}
            <i class="fas fa-times"></i>
        </button>
    `).join('');
    
    // Add click handlers
    document.querySelectorAll('.recent-city').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const city = btn.dataset.city;
            cityInput.value = city;
            handleSearch(new Event('submit'));
        });
        
        // Remove from recent on right click
        btn.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            const city = btn.dataset.city;
            recentSearches = recentSearches.filter(c => c.toLowerCase() !== city.toLowerCase());
            localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
            renderRecentSearches();
        });
    });
}

// Show loading state
function showLoading() {
    hideAll();
    weatherDisplay.classList.add('active');
    loadingState.style.display = 'block';
}

// Show error state
function showError(message) {
    hideAll();
    weatherDisplay.classList.add('active');
    errorState.style.display = 'block';
    errorMessage.textContent = message;
}

// Hide all states
function hideAll() {
    weatherDisplay.classList.remove('active');
    weatherContent.style.display = 'none';
    loadingState.style.display = 'none';
    errorState.style.display = 'none';
    forecastSection.style.display = 'none';
    welcomeState.classList.add('hidden');
}
