// 🚀 Start-knapp
async function startBattle() {
  const navn1 = document.getElementById("poke1").value.toLowerCase();
  const navn2 = document.getElementById("poke2").value.toLowerCase();

  const pokemon1 = await hentPokemon(navn1);
  const pokemon2 = await hentPokemon(navn2);

  const vaer = await hentVaer();

  // 🧾 Vis navn
  document.getElementById("navn1").innerText = pokemon1.navn;
  document.getElementById("navn2").innerText = pokemon2.navn;

  // 🖼️ Vis bilder
  document.getElementById("img1").src = pokemon1.bilde;
  document.getElementById("img2").src = pokemon2.bilde;

  // ❤️ Sett HP til 100% før kamp
  document.getElementById("hp1").style.width = "100%";
  document.getElementById("hp2").style.width = "100%";

  // ⚔️ Start kamp
  const vinner = await battle(pokemon1, pokemon2, vaer);

  document.getElementById("resultat").innerText = vinner;
}

// 🔵 Hent Pokémon fra API
async function hentPokemon(navn) {
  const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${navn}`);
  const data = await response.json();

  const attack = data.stats.find(stat => stat.stat.name === "attack").base_stat;
  const hp = data.stats.find(stat => stat.stat.name === "hp").base_stat;
  const type = data.types[0].type.name;

  return {
    navn: data.name,
    attack: attack,
    hp: hp,
    type: type,
    bilde: data.sprites.front_default
  };
}

// 🌦️ Hent vær fra Open-Meteo
async function hentVaer() {
  const response = await fetch(
    "https://api.open-meteo.com/v1/forecast?latitude=59.74&longitude=10.20&current=temperature_2m,precipitation"
  );
  const data = await response.json();

  return data.current;
}

// ❤️ Animer HP-bar
function oppdaterHP(elementId, nyHP) {
  const bar = document.getElementById(elementId);
  let current = parseInt(bar.style.width) || 100;

  const interval = setInterval(() => {
    if (current <= nyHP) {
      clearInterval(interval);
    } else {
      current--;
      bar.style.width = current + "%";
    }
  }, 10);
}

// ⏱️ Delay for animasjon
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// 🧠 Type-system
function typeMultiplier(attackerType, defenderType) {
  const typeChart = {
    fire: { grass: 1.5, water: 0.5, fire: 0.5 },
    water: { fire: 1.5, grass: 0.5, water: 0.5 },
    grass: { water: 1.5, fire: 0.5, grass: 0.5 },
    electric: { water: 1.5, grass: 0.5, electric: 0.5 },
    ice: { grass: 1.5, fire: 0.5, ice: 0.5 },
  };

  if (typeChart[attackerType] && typeChart[attackerType][defenderType]) {
    return typeChart[attackerType][defenderType];
  }
  return 1;
}

// ⚔️ Battle med rounds og type-system
async function battle(p1, p2, vaer) {

  let hp1 = 100;
  let hp2 = 100;

  let attack1 = p1.attack;
  let attack2 = p2.attack;

  // 🌧️ Vær-boost
  if (vaer.precipitation > 0) {
    if (p1.type === "water") attack1 *= 1.2;
    if (p2.type === "water") attack2 *= 1.2;
  }

  if (vaer.temperature_2m > 20) {
    if (p1.type === "fire") attack1 *= 1.2;
    if (p2.type === "fire") attack2 *= 1.2;
  }

  if (vaer.temperature_2m < 5) {
    if (p1.type === "ice") attack1 *= 1.2;
    if (p2.type === "ice") attack2 *= 1.2;
  }

  // 🔁 Kamp-loop med type-multiplier
  while (hp1 > 0 && hp2 > 0) {

    // p1 angriper p2
    const multiplier1 = typeMultiplier(p1.type, p2.type);
    hp2 -= attack1 * 0.2 * multiplier1;
    hp2 = Math.max(hp2, 0);
    oppdaterHP("hp2", hp2);
    await delay(500);

    if (hp2 <= 0) break;

    // p2 angriper p1
    const multiplier2 = typeMultiplier(p2.type, p1.type);
    hp1 -= attack2 * 0.2 * multiplier2;
    hp1 = Math.max(hp1, 0);
    oppdaterHP("hp1", hp1);
    await delay(500);
  }

  // 🏆 Resultat
  if (hp1 > hp2) {
    return `${p1.navn} vant! 🏆`;
  } else {
    return `${p2.navn} vant! 🏆`;
  }
}
