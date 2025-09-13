// ---------------- CONFIG ----------------
const OWM_KEY = '825f63a896895cf455b858a417c8150d'; // TU API KEY proporcionada
const OWM_BASE = 'https://api.openweathermap.org/data/2.5/weather';

// ---------------- SELECTORES ----------------
const loader = document.getElementById('loader');
const weatherCard = document.getElementById('weatherCard');
const statusEl = document.getElementById('status');
const iconEl = document.getElementById('icon');
const tempEl = document.getElementById('temp');
const descriptionEl = document.getElementById('description');
const locationEl = document.getElementById('location');
const timeEl = document.getElementById('time');
const feelsEl = document.getElementById('feels');
const humidityEl = document.getElementById('humidity');
const windEl = document.getElementById('wind');
const pressureEl = document.getElementById('pressure');
const messageArea = document.getElementById('messageArea');
const effects = document.getElementById('effects');

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const retryBtn = document.getElementById('retryBtn');

// ---------------- UTIL ----------------
function showLoader(){loader.style.display='flex';weatherCard.hidden=true}
function hideLoader(){loader.style.display='none';weatherCard.hidden=false}
function showMsg(text,type='info'){
  messageArea.innerHTML = `<div class="msg">${text}</div>`;
}
function clearMsg(){messageArea.innerHTML=''}

// ---------------- FETCH WEATHER ----------------
async function fetchWeatherByCoords(lat,lon){
  showLoader();clearEffects();clearMsg();
  try{
    const url = `${OWM_BASE}?lat=${lat}&lon=${lon}&units=metric&lang=es&appid=${OWM_KEY}`;
    const res = await fetch(url);
    if(!res.ok) throw new Error('Respuesta no OK: '+res.status);
    const data = await res.json();
    updateUI(data);
  }catch(err){
    showMsg('Error al obtener datos: '+err.message);
    console.error(err);
  }finally{hideLoader()}
}

async function fetchWeatherByCity(q){
  if(!q) return showMsg('Ingresa el nombre de una ciudad.');
  showLoader();clearEffects();clearMsg();
  try{
    const url = `${OWM_BASE}?q=${encodeURIComponent(q)}&units=metric&lang=es&appid=${OWM_KEY}`;
    const res = await fetch(url);
    if(!res.ok) throw new Error('Ciudad no encontrada');
    const data = await res.json();
    updateUI(data);
  }catch(err){
    showMsg('Error al buscar ciudad: '+err.message);
    console.error(err);
  }finally{hideLoader()}
}

// ---------------- UI UPDATE ----------------
function updateUI(data){
  if(!data) return;
  clearMsg();
  const t = Math.round(data.main.temp);
  const feels = Math.round(data.main.feels_like);
  tempEl.textContent = `${t}°C`;
  feelsEl.textContent = `${feels}°C`;
  humidityEl.textContent = `${data.main.humidity}%`;
  windEl.textContent = `${data.wind.speed} m/s`;
  pressureEl.textContent = `${data.main.pressure} hPa`;
  descriptionEl.textContent = capitalize(data.weather[0].description);
  locationEl.textContent = `${data.name}, ${data.sys?.country || ''}`;
  const dt = new Date((data.dt + (data.timezone || 0)) * 1000);
  timeEl.textContent = `Actualizado: ${dt.toUTCString().replace('GMT','UTC')}`;

  const main = data.weather[0].main.toLowerCase();
  const emoji = pickEmoji(main,data.weather[0].id);
  iconEl.textContent = emoji;

  setBackgroundForWeather(main);
}

function capitalize(s){return s.charAt(0).toUpperCase()+s.slice(1)}

function pickEmoji(main,id){
  if(main.includes('cloud')) return '☁️';
  if(main.includes('rain')|| main.includes('drizzle')|| id>=500 && id<600) return '🌧️';
  if(main.includes('snow')|| id>=600 && id<700) return '❄️';
  if(main.includes('clear')) return '☀️';
  if(main.includes('thunder')) return '⛈️';
  return '🌤️';
}

// ---------------- BACKGROUND / EFFECTS ----------------
function clearEffects(){effects.innerHTML='';document.body.classList.remove('sunny','cloudy','rain','snow')}

function setBackgroundForWeather(main){
  clearEffects();
  if(main.includes('clear')){
    document.body.classList.add('sunny');
  } else if(main.includes('cloud')){
    document.body.classList.add('cloudy');
  } else if(main.includes('rain') || main.includes('drizzle') || main.includes('thunder')){
    document.body.classList.add('rain');
    spawnRain();
  } else if(main.includes('snow')){
    document.body.classList.add('snow');
    spawnSnow();
  } else {
    document.body.classList.add('cloudy');
  }
}

function spawnRain(){
  const layer = document.createElement('div');layer.className='rain-layer';
  for(let i=0;i<40;i++){
    const d = document.createElement('div');d.className='raindrop';
    const left = Math.random()*100;const delay = Math.random()*-20;const dur = 0.9 + Math.random()*1.1;
    d.style.left = left + 'vw';d.style.animationDuration = dur+'s';d.style.animationDelay = delay+'s';
    d.style.height = 30 + Math.random()*80 + 'px';d.style.opacity = 0.2 + Math.random()*0.6;
    layer.appendChild(d);
  }
  effects.appendChild(layer);
}

function spawnSnow(){
  const layer = document.createElement('div');layer.className='snow-layer';
  for(let i=0;i<50;i++){
    const f = document.createElement('div');f.className='flake';
    f.textContent = '❄';
    const left = Math.random()*100;const dur = 6 + Math.random()*6;const size = 8 + Math.random()*18;
    f.style.left = left + 'vw';f.style.fontSize = size+'px';f.style.animationDuration = dur+'s';f.style.animationDelay = Math.random()*-10+'s';
    layer.appendChild(f);
  }
  effects.appendChild(layer);
}

// ---------------- GEOLOCATION ----------------
function requestLocation(){
  if(!navigator.geolocation){
    showMsg('Geolocalización no soportada por tu navegador.');
    hideLoader();return;
  }
  showLoader();
  navigator.geolocation.getCurrentPosition(pos => {
    const {latitude,longitude} = pos.coords;
    fetchWeatherByCoords(latitude,longitude);
  }, err => {
    hideLoader();
    if(err.code === 1){
      showMsg('Permiso denegado. Puedes buscar una ciudad manualmente.');
    } else if(err.code === 2){
      showMsg('Posición no disponible.');
    } else if(err.code === 3){
      showMsg('Tiempo de espera agotado.');
    } else {
      showMsg('Error al obtener ubicación: '+err.message);
    }
  },{timeout:10000,maximumAge:60000});
}

// ---------------- EVENTOS ----------------
searchBtn.addEventListener('click',()=>fetchWeatherByCity(cityInput.value.trim()));
cityInput.addEventListener('keydown',(e)=>{if(e.key==='Enter') fetchWeatherByCity(cityInput.value.trim())});
retryBtn.addEventListener('click',()=>{clearMsg();requestLocation()});

// ---------------- START ----------------
(function init(){
  if(!OWM_KEY || OWM_KEY === 'YOUR_API_KEY'){
    statusEl.innerHTML = '<small style="color:#b34700">Reemplaza YOUR_API_KEY con tu clave de OpenWeatherMap</small>';
  }
  requestLocation();
})();
