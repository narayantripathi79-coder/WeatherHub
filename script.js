const url =
	'https://api.openweathermap.org/data/2.5/weather';
const forecastUrl =
	'https://api.openweathermap.org/data/2.5/forecast';
const apiKey =
	'f00c38e0279b7bc85480c3fe775d518c';

$(document).ready(function () {
	weatherFn('Pune');

	$('#city-input-btn').on('click', function() {
		let cityName = $('#city-input').val();
		if (cityName) weatherFn(cityName);
	});

	$('#city-input').on('keypress', function(e) {
		if (e.key === 'Enter') $('#city-input-btn').click();
	});
});

async function weatherFn(cName) {
	const weatherUrl =
		`${url}?q=${cName}&appid=${apiKey}&units=metric`;
	const fUrl =
		`${forecastUrl}?q=${cName}&appid=${apiKey}&units=metric`;
	try {
		const [weatherRes, forecastRes] = await Promise.all([
			fetch(weatherUrl),
			fetch(fUrl)
		]);
		const weatherData = await weatherRes.json();
		const forecastData = await forecastRes.json();
		if (weatherRes.ok && forecastRes.ok) {
			weatherShowFn(weatherData, forecastData);
		} else {
			alert('City not found. Please try again.');
		}
	} catch (error) {
		console.error('Error fetching weather data:', error);
	}
}

function weatherShowFn(data, forecastData) {
	$('#city-name').text(data.name);
	$('#date-time').text(moment().
		format('ddd MM/DD/YYYY, h:mm A'));
	$('#temperature').
		html(`${Math.round(data.main.temp)}°C`);
	$('#description').
		text(data.weather[0].main);
	$('#humidity').
		html(`Humidity: ${data.main.humidity}%`);
	$('#max-min').
		html(`Max: ${Math.round(data.main.temp_max)}°C, Min: ${Math.round(data.main.temp_min)}°C`);
	$('#wind-info').
		html(`Wind Direction: ${getWindDirection(data.wind.deg)}<br>Wind Speed: ${data.wind.speed} m/s`);
	$('#weather-icon').
		attr('src',
			`https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`);
	
	displayHourlyForecast(forecastData);
	displayWeeklyForecast(forecastData);
	
	$('#weather-info').fadeIn();
}

function getWindDirection(degree) {
	const directions = ['North', 'NE', 'East', 'SE', 'South', 'SW', 'West', 'NW'];
	const index = Math.round(degree / 45) % 8;
	return directions[index];
}

function displayHourlyForecast(forecastData) {
	const hourly = forecastData.list.slice(0, 8);
	let html = '';
	hourly.forEach(item => {
		const time = moment(item.dt * 1000).format('h A');
		const temp = Math.round(item.main.temp);
		const icon = item.weather[0].icon;
		html += `<div class="hourly-item">
					<div>${time}</div>
					<img src="https://openweathermap.org/img/wn/${icon}.png" alt="">
					<div>${temp}°</div>
				</div>`;
	});
	$('#hourly-container').html(html);
}

function displayWeeklyForecast(forecastData) {
	const daily = {};
	forecastData.list.forEach(item => {
		const date = moment(item.dt * 1000).format('MMM DD');
		if (!daily[date]) {
			daily[date] = {
				temps: [],
				day: moment(item.dt * 1000).format('ddd')
			};
		}
		daily[date].temps.push(item.main.temp);
	});
	
	let html = '';
	Object.entries(daily).slice(0, 7).forEach(([date, data]) => {
		const maxTemp = Math.round(Math.max(...data.temps));
		const minTemp = Math.round(Math.min(...data.temps));
		const height = Math.max(30, maxTemp - minTemp + 20);
		html += `<div class="weekly-item">
					<div class="day">${data.day}</div>
					<div class="weekly-bar" style="height: ${height}px;"></div>
					<div class="temp">${maxTemp}° / ${minTemp}°</div>
				</div>`;
	});
	$('#weekly-container').html(html);
}