const apiKeyWeather = 'fc4414245ba2345ff9734380aefbe63b';
const aqiToken = '7675eacc287064282414c8a5da63d4bd536d5e2c';

let chartInstance = null;

async function fetchWeather(city) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKeyWeather}&units=metric`
    );
    const data = await res.json();
    if (data.cod !== 200) {
      throw new Error(data.message);
    }
    // Update DOM elements
    document.getElementById("location").innerText = data.name;
    document.getElementById("temp").innerText = data.main.temp;
    document.getElementById("humidity").innerText = data.main.humidity;
    document.getElementById("pressure").innerText = data.main.pressure;
    document.getElementById("windSpeed").innerText = data.wind.speed;
    document.getElementById("windDeg").innerText = data.wind.deg;
    document.getElementById("clouds").innerText = data.clouds.all;
    document.getElementById("visibility").innerText = data.visibility;
    document.getElementById("weatherDesc").innerText = data.weather[0].description;

    const sunriseTime = new Date(data.sys.sunrise * 1000).toLocaleTimeString();
    const sunsetTime = new Date(data.sys.sunset * 1000).toLocaleTimeString();
    document.getElementById("sunrise").innerText = sunriseTime;
    document.getElementById("sunset").innerText = sunsetTime;

    // Set background image based on weather condition
    setBackgroundImage(data.weather[0].main);

    return [data.main.temp, data.main.humidity];
  } catch (err) {
    alert("Error fetching weather data: " + err.message);
    return [null, null];
  }
}

async function fetchAQI(city) {
  try {
    const res = await fetch(
      `https://api.waqi.info/feed/${encodeURIComponent(city)}/?token=${aqiToken}`
    );
    const data = await res.json();
    if (data.status !== "ok") {
      throw new Error(data.data);
    }

    document.getElementById("aqi").innerText = data.data.aqi;
    return data.data.aqi;
  } catch (err) {
    alert("Error fetching AQI data: " + err.message);
    return null;
  }
}

function setBackgroundImage(weatherCondition) {
  let imageUrl = '';

  switch (weatherCondition.toLowerCase()) {
    case 'clear':
      imageUrl = 'clear.jpg';
      break;
    case 'clouds':
      imageUrl = 'cloud.jpg';
      break;
    case 'rain':
      imageUrl = 'rain.jpg';
      break;
    case 'snow':
      imageUrl = 'snow.jpg';
      break;
    case 'thunderstorm':
      imageUrl = 'thunderstorm.jpg';
      break;
    default:
      imageUrl = 'https://source.unsplash.com/1600x900/?weather';
      break;
  }
  document.body.style.backgroundImage = `url('${imageUrl}')`; 
}

async function renderChart() {
  const cityInput = document.getElementById("cityInput");
  const city = cityInput ? cityInput.value.trim() : '';

  if (!city) {
    // Clear previous data
    document.getElementById("location").innerText = '--';
    document.getElementById("temp").innerText = '--';
    document.getElementById("humidity").innerText = '--';
    document.getElementById("pressure").innerText = '--';
    document.getElementById("windSpeed").innerText = '--';
    document.getElementById("windDeg").innerText = '--';
    document.getElementById("clouds").innerText = '--';
    document.getElementById("visibility").innerText = '--';
    document.getElementById("weatherDesc").innerText = '--';
    document.getElementById("sunrise").innerText = '--';
    document.getElementById("sunset").innerText = '--';
    document.getElementById("aqi").innerText = '--';
    document.body.style.backgroundImage = ''; // Remove background image
    if (chartInstance) chartInstance.destroy(); // Remove existing chart
    return;
  }
  const [temp, humidity] = await fetchWeather(city);
  const aqi = await fetchAQI(city);

  if (temp === null || humidity === null || aqi === null) return;

  const ctx = document.getElementById('chart').getContext('2d');

  if (chartInstance) chartInstance.destroy();

  chartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Temperature (°C)', 'Humidity (%)', 'AQI'],
      datasets: [{
        label: 'Environmental Data',
        data: [temp, humidity, aqi],
        backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56']
      }]
    }
  });
}

document.getElementById("getDataBtn").addEventListener("click", renderChart);