const API_BASE_URL = ""; // Add the deployed API Gateway URL here after `sam deploy`.
const $ = (id) => document.getElementById(id);
let latestSnapshot = null;

const category = (aqi) => {
  if (aqi <= 50) return {name:"Good", advice:"Air quality is considered satisfactory. Enjoy normal outdoor activities.", tip:"A comfortable time for a walk. Keep checking conditions as they can change.", color:"#65c69a"};
  if (aqi <= 100) return {name:"Moderate", advice:"Air quality is acceptable. Unusually sensitive people may want to take care.", tip:"If you are sensitive to pollution, consider shorter or lighter outdoor activity.", color:"#b5d66e"};
  if (aqi <= 150) return {name:"Unhealthy for sensitive groups", advice:"Sensitive groups should reduce prolonged or heavy outdoor exertion.", tip:"Children, older adults and sensitive people may prefer lighter activity or more time indoors.", color:"#edc35f"};
  if (aqi <= 200) return {name:"Unhealthy", advice:"Everyone may begin to experience health effects. Reduce outdoor exertion.", tip:"Choose indoor activities if possible and keep outdoor exertion brief.", color:"#e99b61"};
  if (aqi <= 300) return {name:"Very unhealthy", advice:"Health alert: reduce outdoor activity and follow local public-health advice.", tip:"Keep windows closed when practical and avoid strenuous outdoor activity.", color:"#d7797b"};
  return {name:"Hazardous", advice:"Health warning: avoid outdoor exertion and follow local emergency guidance.", tip:"Stay indoors where possible and follow local authority guidance.", color:"#a17ca0"};
};

function setStatus(message){ $("status").textContent = message; }
function showError(message){ $("errorBox").textContent = message; $("errorBox").classList.remove("hidden"); $("dashboard").classList.add("hidden"); }
function hideError(){ $("errorBox").classList.add("hidden"); }

async function geocode(city){
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const res = await fetch(url); if(!res.ok) throw new Error("Could not search for that location.");
  const data = await res.json(); if(!data.results?.length) throw new Error("Location not found. Try a nearby city or a different spelling.");
  return data.results[0];
}

async function loadByCity(){
  const city = $("cityInput").value.trim(); if(!city) return;
  hideError(); $("dashboard").classList.add("hidden"); setStatus("Finding your location…");
  try { const place = await geocode(city); await loadAir(place.latitude, place.longitude, `${place.name}${place.admin1 ? ", "+place.admin1 : ""}, ${place.country}`); }
  catch(e){ setStatus(""); showError(e.message || "Something went wrong. Please try again."); }
}

async function loadAir(lat, lon, label){
  setStatus("Fetching the latest air-quality data…");
  const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10,ozone&hourly=us_aqi&forecast_days=2&timezone=auto`;
  const res = await fetch(url); if(!res.ok) throw new Error("Air-quality service is temporarily unavailable. Please try again.");
  const data = await res.json();
  if(!data.current || data.current.us_aqi == null) throw new Error("No current air-quality reading is available for this location.");
  latestSnapshot = {location:label, latitude:lat, longitude:lon, aqi:data.current.us_aqi, pm25:data.current.pm2_5, pm10:data.current.pm10, ozone:data.current.ozone, timestamp:data.current.time};
  render(data, label); setStatus("Live data loaded successfully.");
}

function render(data,label){
  const c = category(data.current.us_aqi), aqi = Math.round(data.current.us_aqi);
  $("placeName").textContent = label; $("aqiValue").textContent = aqi; $("aqiStatus").textContent = c.name;
  $("aqiStatus").style.color = c.color; $("aqiAdvice").textContent = c.advice;
  $("pm25").textContent = Number(data.current.pm2_5).toFixed(1); $("pm10").textContent = Number(data.current.pm10).toFixed(1); $("ozone").textContent = Number(data.current.ozone).toFixed(1);
  $("updatedAt").textContent = `Updated ${new Date(data.current.time).toLocaleString([], {hour:"2-digit",minute:"2-digit",day:"numeric",month:"short"})}`;
  $("personalTip").textContent = c.tip;
  renderChart(data.hourly); renderWindow(data.hourly); renderActions(aqi,c.name);
  $("dashboard").classList.remove("hidden");
}

function renderChart(hourly){
  const now = new Date(); const entries = hourly.time.map((t,i)=>({time:new Date(t),aqi:hourly.us_aqi[i]})).filter(x=>x.time>=new Date(now.getTime()-3600000)).slice(0,12);
  const values = entries.map(x=>x.aqi).filter(x=>x!=null); const max = Math.max(100,...values);
  $("chart").innerHTML = entries.map(x=>{
    const h = x.aqi==null ? 3 : Math.max(5,Math.round(x.aqi/max*100));
    return `<div class="bar-wrap"><div class="bar" style="height:${h}%"><span>${x.aqi==null?"—":Math.round(x.aqi)}</span></div><div class="bar-time">${x.time.toLocaleTimeString([], {hour:"numeric"})}</div></div>`;
  }).join("");
}

function renderWindow(hourly){
  const now = new Date();
  const entries = hourly.time.map((t,i)=>({time:new Date(t),aqi:hourly.us_aqi[i]})).filter(x=>x.time>=now && x.time<=new Date(now.getTime()+24*3600000) && x.aqi!=null);
  if(!entries.length){$("bestWindow").textContent="Not available";$("windowRating").textContent="Forecast unavailable";return;}
  const best = entries.reduce((a,b)=>b.aqi<a.aqi?b:a);
  const nearby = entries.filter(x=>Math.abs(x.time-best.time)<3600000);
  const avg = nearby.reduce((s,x)=>s+x.aqi,0)/nearby.length;
  $("bestWindow").textContent = best.time.toLocaleTimeString([], {hour:"numeric",minute:"2-digit"});
  $("windowRating").textContent = `Relatively better window · Forecast AQI ${Math.round(avg)}`;
  $("windowReason").textContent = "This is the lowest forecast AQI point in the next 24 hours, not a guarantee of safe air. Recheck conditions before heading out.";
}

function renderActions(aqi,name){
  const actions = aqi<=50 ? [
    ["🚶","Enjoy a walk","A good time for normal outdoor activity."],["🌬","Keep it fresh","Ventilate your room when outdoor conditions suit."],["🔎","Stay aware","Check again later; winter conditions can shift."]
  ] : aqi<=100 ? [
    ["🚶","Be mindful","Normal activity is generally okay; sensitive people should take care."],["🧒","Check on family","Sensitive children and older adults should monitor symptoms."],["🔎","Recheck later","Compare the forecast before longer outdoor plans."]
  ] : aqi<=150 ? [
    ["🏃","Reduce intensity","Sensitive groups should limit prolonged heavy exertion."],["🏠","Have an indoor plan","Move strenuous exercise indoors if you are sensitive."],["📱","Watch the trend","Check AQI again before going out."]
  ] : [
    ["🏠","Prefer indoors","Reduce outdoor exertion; avoid strenuous activity."],["🪟","Manage indoor air","Keep doors and windows closed when practical if outdoor air is poor."],["📢","Follow local advice","Check local public-health updates and seek help for concerning symptoms."]
  ];
  $("actionIntro").textContent = `Current category: ${name}. Practical steps based on the latest reading.`;
  $("actionList").innerHTML = actions.map(a=>`<div class="action-item"><b>${a[0]} ${a[1]}</b><span>${a[2]}</span></div>`).join("");
}

$("searchBtn").addEventListener("click",loadByCity);
$("cityInput").addEventListener("keydown",e=>{if(e.key==="Enter")loadByCity();});
$("clearBtn").addEventListener("click",()=>{$("cityInput").value="";$("cityInput").focus();});
$("locBtn").addEventListener("click",()=>{
  if(!navigator.geolocation){showError("Your browser does not support location access.");return;}
  setStatus("Getting your location…");
  navigator.geolocation.getCurrentPosition(async p=>{
    try{hideError();await loadAir(p.coords.latitude,p.coords.longitude,"Your current location");}
    catch(e){showError(e.message);}
  },()=>{setStatus("");showError("Location permission was not granted. You can search for your city instead.");},{timeout:10000});
});
$("saveBtn").addEventListener("click",async()=>{
  if(!latestSnapshot)return;
  $("saveStatus").textContent="Saving…";
  if(!API_BASE_URL){$("saveStatus").textContent="Demo mode: deploy the AWS backend to save check-ins.";return;}
  try{
    const res=await fetch(`${API_BASE_URL}/checkins`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(latestSnapshot)});
    if(!res.ok)throw new Error("Save failed");
    $("saveStatus").textContent="Check-in saved to AWS ✓";
  }catch(e){$("saveStatus").textContent="Could not save right now.";}
});
$("todayLabel").textContent = new Date().toLocaleDateString([], {weekday:"short",day:"numeric",month:"short"}).toUpperCase();
loadByCity();
