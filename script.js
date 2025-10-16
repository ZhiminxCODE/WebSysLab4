// ====================== CONFIG ======================
const OWM_API_KEY = "bfdd760f6bbade3892a08264c5ceef73";
const TROY        = { name: "Troy, NY", lat: 42.7284, lon: -73.6918 };
const UNITS       = "imperial";
let lastWeatherMain = "";  // e.g., "Rain", "Clear"
const MIN_RESULTS = 8;

// ====================== UTILITIES ===================
const $ = (q) => document.querySelector(q);
function toast(msg, ms = 1600){ const t = $("#toast"); t.textContent = msg; t.classList.add("show"); setTimeout(()=>t.classList.remove("show"), ms); }
function shuffle(arr){ for(let i=arr.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]];} return arr; }
function uniqueById(arr){ const seen=new Set(); return arr.filter(x => x && x.id && (seen.has(x.id)?false:(seen.add(x.id),true))); }

// =================== WEATHER (OWM) ==================
async function getWeather(lat, lon){
  const url = new URL("https://api.openweathermap.org/data/2.5/weather");
  url.search = new URLSearchParams({ lat, lon, appid: OWM_API_KEY, units: UNITS }).toString();
  const res = await fetch(url);
  if(!res.ok) throw new Error("Weather HTTP " + res.status);
  return res.json();
}

function iconFor(main){
  const m = (main||"").toLowerCase();
  if(m.includes("thunder")) return "⛈️";
  if(m.includes("drizzle")) return "🌦️";
  if(m.includes("rain"))    return "🌧️";
  if(m.includes("snow"))    return "❄️";
  if(m.includes("cloud"))   return "☁️";
  if(m.includes("clear"))   return "☀️";
  return "🌤️";
}

function renderWeather(w){
  const mainObj = (w.weather && w.weather[0]) ? w.weather[0] : { main:"-", description:"-" };
  lastWeatherMain = mainObj.main || "";
  const temp = Math.round(w.main?.temp ?? 0);
  const humid = Math.round(w.main?.humidity ?? 0);
  const wind = Math.round(w.wind?.speed ?? 0);
  const clouds = Math.round(w.clouds?.all ?? 0);

  $("#wxIcon").textContent = iconFor(lastWeatherMain);

  $("#weatherContent").innerHTML = `
    <div class="big">${w.name || TROY.name}</div>
    <div class="wx-row"><span class="wx-blob">${temp}°F</span><span class="muted">${mainObj.main} — ${mainObj.description}</span></div>
    <div class="wx-row"><span class="wx-blob">💧 ${humid}%</span><span class="muted">Humidity</span></div>
    <div class="wx-row"><span class="wx-blob">🌬️ ${wind} mph</span><span class="muted">Wind • Clouds ${clouds}%</span></div>
  `;
}

// ======= WEATHER → COMFORT KEYWORDS (MealDB) ========
function weatherToComfortQueries(main=""){
  const m=(main||"").toLowerCase();
  if(m.includes("thunder")) return ["stew","curry","noodle","ramen"];
  if(m.includes("drizzle")) return ["ramen","noodle","soup","udon"];
  if(m.includes("rain"))    return ["soup","ramen","curry","stew","noodle"];
  if(m.includes("snow"))    return ["chili","stew","casserole","hot chocolate","pie"];
  if(m.includes("cloud"))   return ["pasta","lasagna","risotto","casserole"];
  if(m.includes("clear"))   return ["salad","bbq","grill","wrap"];
  return ["quick","pasta","sandwich"];
}

// ==================== MEALDB HELPERS =================
async function getMealsByQuery(query){
  const url = new URL("https://www.themealdb.com/api/json/v1/1/search.php");
  url.search = new URLSearchParams({ s: query }).toString();
  const res = await fetch(url);
  if(!res.ok) throw new Error("MealDB HTTP " + res.status);
  const data = await res.json();
  const meals = data.meals || [];
  return meals.map(m => ({
    id: m.idMeal,
    title: m.strMeal,
    image: m.strMealThumb,
    area: m.strArea,
    category: m.strCategory,
    url: `https://www.themealdb.com/meal/${m.idMeal}`
  }));
}

async function getMealsByCategory(category){
  const url = new URL("https://www.themealdb.com/api/json/v1/1/filter.php");
  url.search = new URLSearchParams({ c: category }).toString();
  const res = await fetch(url);
  if(!res.ok) throw new Error("MealDB HTTP " + res.status);
  const data = await res.json();
  const list = data.meals || [];
  return list.map(m => ({
    id: m.idMeal,
    title: m.strMeal,
    image: m.strMealThumb,
    url: `https://www.themealdb.com/meal/${m.idMeal}`
  }));
}

async function getRandomMeals(n=4){
  const out=[];
  for(let i=0;i<n;i++){
    const res = await fetch("https://www.themealdb.com/api/json/v1/1/random.php");
    if(!res.ok) break;
    const data = await res.json();
    const m = (data.meals||[])[0];
    if(m) out.push({ id:m.idMeal, title:m.strMeal, image:m.strMealThumb, url:`https://www.themealdb.com/meal/${m.idMeal}` });
  }
  return out;
}

// ==================== RENDER RECIPES =================
function renderIdeas(list){
  const wrap = $("#ideasOut");
  if(!list.length){ wrap.innerHTML = `<p class="muted">No ideas found.</p>`; return; }

  wrap.innerHTML = list.map(x => `
    <article class="recipe">
      <img class="thumb" src="${x.image}" alt="">
      <div>
        <h3><a href="${x.url}" target="_blank" rel="noreferrer">${x.title}</a></h3>
        <div class="tags">
          ${x.category ? `<span class="tag">${x.category}</span>` : ""}
          ${x.area ? `<span class="tag">${x.area}</span>` : ""}
        </div>
      </div>
    </article>
  `).join("");
}

// ============= MAIN: BUILD THE RECIPE LIST ==========
async function loadIdeasBasedOnWeather(){
  const weatherQs = weatherToComfortQueries(lastWeatherMain);
  $("#ideasSeed").textContent = `Seeds: ${weatherQs.join(", ")}`;
  $("#ideasOut").innerHTML = `<div class="recipe sk"></div><div class="recipe sk"></div><div class="recipe sk"></div><div class="recipe sk"></div>`;

  let merged = [];
  try{
    // 1) accumulate multiple weather searches
    for(const q of weatherQs){
      const r = await getMealsByQuery(q);
      merged = uniqueById(merged.concat(r));
      if(merged.length >= MIN_RESULTS) break;
    }

    // 2) category fallback tuned by weather
    if(merged.length < MIN_RESULTS){
      const lw = (lastWeatherMain||"").toLowerCase();
      const cat = lw.includes("clear") ? "Side"
               : lw.includes("snow")  ? "Beef"
               : lw.includes("rain")  ? "Starter"
               : "Miscellaneous";
      const r = await getMealsByCategory(cat);
      merged = uniqueById(merged.concat(shuffle(r).slice(0, MIN_RESULTS - merged.length)));
    }

    // 3) random rescue
    if(merged.length < MIN_RESULTS){
      const r = await getRandomMeals(MIN_RESULTS - merged.length);
      merged = uniqueById(merged.concat(r));
    }

    renderIdeas(shuffle(merged).slice(0, MIN_RESULTS));
  }catch(e){
    $("#ideasOut").innerHTML = `<p style="color:#ffb4b4">Error: ${e.message}</p>`;
  }
}

// ====================== EVENTS ======================
document.addEventListener("DOMContentLoaded", async () => {
  // Theme toggle
  $("#themeBtn").addEventListener("click", ()=>{
    document.body.classList.toggle("light");
    toast(`Theme: ${document.body.classList.contains("light") ? "Light" : "Dark"}`);
  });

  // Load weather
  $("#loadWeatherBtn").addEventListener("click", async ()=>{
    const s = $("#weatherStatus");
    s.textContent = "Loading weather…";
    try{
      const w = await getWeather(TROY.lat, TROY.lon);
      renderWeather(w);
      s.textContent = "Loaded ✓";
      s.classList.add("ok");
      await loadIdeasBasedOnWeather();
    }catch(e){
      s.textContent = e.message;
      s.style.color = "var(--err)";
    }
  });

  // Pretend weather tester
  $("#applyPretendBtn").addEventListener("click", async ()=>{
    const fake = $("#pretendWeather").value;
    if(fake){
      lastWeatherMain = fake;
      $("#wxIcon").textContent = iconFor(fake);
      $("#weatherStatus").textContent = `Testing: Pretend ${fake} ✓`;
      $("#weatherStatus").style.color = null;
      await loadIdeasBasedOnWeather();
      toast(`Pretending: ${fake}`);
    }else{
      toast("Using real weather");
    }
  });

  // Manual ideas refresh & shuffle
  $("#loadIdeasBtn").addEventListener("click", loadIdeasBasedOnWeather);
  $("#refreshBtn").addEventListener("click", async ()=>{
    await loadIdeasBasedOnWeather();
    toast("Shuffled");
  });

  // Auto boot
  try{
    const w = await getWeather(TROY.lat, TROY.lon);
    renderWeather(w);
    $("#weatherStatus").textContent = "Loaded ✓";
    await loadIdeasBasedOnWeather();
  }catch{
    // leave skeletons in place; user can click Load
  }
});
