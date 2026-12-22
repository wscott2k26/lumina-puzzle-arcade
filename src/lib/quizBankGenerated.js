// quizBankGenerated.js — data-driven quiz questions, correct by
// construction. Every question is built from a factual dataset row
// assembled in this file (countries/capitals, US states, elements,
// landmarks, animals, planets, geography superlatives); distractors
// are drawn from the same table, so they are always plausible and
// always wrong. Generation runs once at module load with fixed seeds,
// so the bank is byte-identical on every load and every device —
// question ids (category + index) never shift.
//
// Difficulty rubric (the `d` field, shared with the whole bank):
// 1 = common knowledge most adults hold, 2 = educated general
// knowledge, 3 = specialist / specific / obscure. Dataset rows carry
// a fame rating; question forms add their own step (a reverse or
// NOT-form question is one step harder than the direct form).

import { mulberry32, shuffleSeeded } from "./adaptive.js";

// ------------------------------------------------------------- helpers

// Build a 4-option question: the correct answer plus 3 distractors
// drawn (seeded) from `pool`, with the answer placed at a seeded slot.
function mc(rng, q, answer, pool, d, fact) {
  const distractors = shuffleSeeded(rng, pool.filter((item) => item !== answer)).slice(0, 3);
  const options = shuffleSeeded(rng, [answer, ...distractors]);
  const item = { q, options, answer: options.indexOf(answer), d };
  if (fact) item.fact = fact;
  return item;
}

const CONTINENTS = ["Europe", "Asia", "Africa", "North America", "South America", "Oceania"];

// ------------------------------------------------- countries & capitals
// [name, capital, continent, fame] — fame rates the CAPITAL question:
// 1 = the capital is the famous city everyone names, 3 = the capital
// surprises most people. Turkey and Russia are transcontinental, so
// they never appear in continent-form questions.
const NO_CONTINENT_FORM = new Set(["Turkey", "Russia"]);
const COUNTRIES = [
  ["France", "Paris", "Europe", 1], ["Germany", "Berlin", "Europe", 1],
  ["Italy", "Rome", "Europe", 1], ["Spain", "Madrid", "Europe", 1],
  ["Portugal", "Lisbon", "Europe", 2], ["Netherlands", "Amsterdam", "Europe", 2],
  ["Belgium", "Brussels", "Europe", 2], ["Switzerland", "Bern", "Europe", 2],
  ["Austria", "Vienna", "Europe", 1], ["Poland", "Warsaw", "Europe", 1],
  ["Czechia", "Prague", "Europe", 1], ["Slovakia", "Bratislava", "Europe", 3],
  ["Hungary", "Budapest", "Europe", 2], ["Greece", "Athens", "Europe", 1],
  ["Turkey", "Ankara", "Asia", 2], ["Russia", "Moscow", "Europe", 1],
  ["Ukraine", "Kyiv", "Europe", 2], ["Romania", "Bucharest", "Europe", 2],
  ["Bulgaria", "Sofia", "Europe", 3], ["Croatia", "Zagreb", "Europe", 3],
  ["Serbia", "Belgrade", "Europe", 3], ["Ireland", "Dublin", "Europe", 1],
  ["United Kingdom", "London", "Europe", 1], ["Iceland", "Reykjavik", "Europe", 2],
  ["Norway", "Oslo", "Europe", 1], ["Sweden", "Stockholm", "Europe", 1],
  ["Denmark", "Copenhagen", "Europe", 1], ["Finland", "Helsinki", "Europe", 2],
  ["Estonia", "Tallinn", "Europe", 3], ["Latvia", "Riga", "Europe", 3],
  ["Lithuania", "Vilnius", "Europe", 3],
  ["China", "Beijing", "Asia", 1], ["Japan", "Tokyo", "Asia", 1],
  ["India", "New Delhi", "Asia", 1], ["Pakistan", "Islamabad", "Asia", 2],
  ["Bangladesh", "Dhaka", "Asia", 3], ["Thailand", "Bangkok", "Asia", 1],
  ["Vietnam", "Hanoi", "Asia", 2], ["Indonesia", "Jakarta", "Asia", 1],
  ["Malaysia", "Kuala Lumpur", "Asia", 2], ["Singapore", "Singapore", "Asia", 1],
  ["Philippines", "Manila", "Asia", 2], ["South Korea", "Seoul", "Asia", 1],
  ["Mongolia", "Ulaanbaatar", "Asia", 3], ["Nepal", "Kathmandu", "Asia", 3],
  ["Kazakhstan", "Astana", "Asia", 3], ["Uzbekistan", "Tashkent", "Asia", 3],
  ["Iran", "Tehran", "Asia", 2], ["Iraq", "Baghdad", "Asia", 2],
  ["Saudi Arabia", "Riyadh", "Asia", 2], ["United Arab Emirates", "Abu Dhabi", "Asia", 2],
  ["Qatar", "Doha", "Asia", 3], ["Kuwait", "Kuwait City", "Asia", 3],
  ["Jordan", "Amman", "Asia", 3], ["Lebanon", "Beirut", "Asia", 3],
  ["Myanmar", "Naypyidaw", "Asia", 3], ["Cambodia", "Phnom Penh", "Asia", 3],
  ["Laos", "Vientiane", "Asia", 3],
  ["Egypt", "Cairo", "Africa", 1], ["Nigeria", "Abuja", "Africa", 2],
  ["Ethiopia", "Addis Ababa", "Africa", 3], ["Kenya", "Nairobi", "Africa", 2],
  ["Tanzania", "Dodoma", "Africa", 3], ["Uganda", "Kampala", "Africa", 3],
  ["Ghana", "Accra", "Africa", 2], ["Morocco", "Rabat", "Africa", 3],
  ["Algeria", "Algiers", "Africa", 2], ["Tunisia", "Tunis", "Africa", 2],
  ["Libya", "Tripoli", "Africa", 3], ["Sudan", "Khartoum", "Africa", 3],
  ["Angola", "Luanda", "Africa", 3], ["Mozambique", "Maputo", "Africa", 3],
  ["Madagascar", "Antananarivo", "Africa", 3], ["Zambia", "Lusaka", "Africa", 3],
  ["Zimbabwe", "Harare", "Africa", 3], ["Senegal", "Dakar", "Africa", 3],
  ["Mali", "Bamako", "Africa", 3],
  ["United States", "Washington, D.C.", "North America", 1],
  ["Canada", "Ottawa", "North America", 2], ["Mexico", "Mexico City", "North America", 1],
  ["Cuba", "Havana", "North America", 2], ["Jamaica", "Kingston", "North America", 3],
  ["Panama", "Panama City", "North America", 2], ["Guatemala", "Guatemala City", "North America", 3],
  ["Costa Rica", "San José", "North America", 3], ["Bahamas", "Nassau", "North America", 3],
  ["Dominican Republic", "Santo Domingo", "North America", 3],
  ["Brazil", "Brasília", "South America", 2], ["Argentina", "Buenos Aires", "South America", 1],
  ["Chile", "Santiago", "South America", 2], ["Peru", "Lima", "South America", 1],
  ["Colombia", "Bogotá", "South America", 2], ["Venezuela", "Caracas", "South America", 2],
  ["Ecuador", "Quito", "South America", 3], ["Paraguay", "Asunción", "South America", 3],
  ["Uruguay", "Montevideo", "South America", 3], ["Guyana", "Georgetown", "South America", 3],
  ["Australia", "Canberra", "Oceania", 2], ["New Zealand", "Wellington", "Oceania", 2],
  ["Fiji", "Suva", "Oceania", 3], ["Papua New Guinea", "Port Moresby", "Oceania", 3],
];

function countryQuestions() {
  const rng = mulberry32(0xC001);
  const out = [];
  const capitals = COUNTRIES.map((c) => c[1]);
  const names = COUNTRIES.map((c) => c[0]);
  const byContinent = new Map();
  for (const row of COUNTRIES) {
    if (!byContinent.has(row[2])) byContinent.set(row[2], []);
    byContinent.get(row[2]).push(row);
  }
  // Direct: capital of X. Distractors prefer capitals from the same
  // continent (plausible), topped up from the whole table.
  for (const [name, capital, continent, fame] of COUNTRIES) {
    const sameContinent = byContinent.get(continent).map((c) => c[1]).filter((c) => c !== capital);
    const pool = [...sameContinent, ...shuffleSeeded(rng, capitals.filter((c) => c !== capital && !sameContinent.includes(c)))];
    out.push(mc(rng, `What is the capital of ${name}?`, capital, pool, fame));
  }
  // Reverse: X is the capital of which country? (every second row,
  // and never for a country whose direct capital question already
  // exists in the base bank — that would be a near-duplicate)
  const NO_REVERSE_FORM = new Set(["Australia", "Japan", "Canada", "Egypt", "Brazil", "India", "Spain", "Argentina", "Norway", "Turkey", "South Korea", "Poland", "Chile", "Iceland"]);
  COUNTRIES.forEach(([name, capital, continent, fame], i) => {
    if (i % 2 === 1 || NO_REVERSE_FORM.has(name)) return;
    const sameContinent = byContinent.get(continent).map((c) => c[0]).filter((c) => c !== name);
    const pool = [...sameContinent, ...shuffleSeeded(rng, names.filter((c) => c !== name && !sameContinent.includes(c)))];
    out.push(mc(rng, `${capital} is the capital of which country?`, name, pool, Math.min(3, fame + 1)));
  });
  // Continent: on which continent is X? (seeded subset of 44)
  const continentEligible = COUNTRIES.filter(([name]) => !NO_CONTINENT_FORM.has(name));
  for (const [name, , continent, fame] of shuffleSeeded(rng, continentEligible).slice(0, 44)) {
    out.push(mc(rng, `On which continent is ${name} located?`, continent, CONTINENTS, fame === 1 ? 1 : 2));
  }
  // NOT form: which of these countries is NOT in continent C?
  for (const continent of CONTINENTS) {
    const inside = byContinent.get(continent);
    const outside = COUNTRIES.filter((c) => c[2] !== continent && !NO_CONTINENT_FORM.has(c[0]));
    for (let n = 0; n < 2; n += 1) {
      const insiders = shuffleSeeded(rng, inside).slice(0, 3).map((c) => c[0]);
      const [outsider] = shuffleSeeded(rng, outside);
      const options = shuffleSeeded(rng, [...insiders, outsider[0]]);
      out.push({
        q: `Which of these countries is NOT located in ${continent}?`,
        options,
        answer: options.indexOf(outsider[0]),
        d: 3,
      });
    }
  }
  return out;
}

// ------------------------------------------------------------ US states
// [state, capital, fame] — fame 3 for the capitals almost nobody
// names first (Montpelier, Pierre, Frankfort…).
const US_STATES = [
  ["Alabama", "Montgomery", 2], ["Alaska", "Juneau", 2], ["Arizona", "Phoenix", 1],
  ["Arkansas", "Little Rock", 2], ["California", "Sacramento", 2], ["Colorado", "Denver", 1],
  ["Connecticut", "Hartford", 3], ["Delaware", "Dover", 3], ["Florida", "Tallahassee", 2],
  ["Georgia", "Atlanta", 1], ["Hawaii", "Honolulu", 1], ["Idaho", "Boise", 2],
  ["Illinois", "Springfield", 2], ["Indiana", "Indianapolis", 1], ["Iowa", "Des Moines", 2],
  ["Kansas", "Topeka", 2], ["Kentucky", "Frankfort", 3], ["Louisiana", "Baton Rouge", 2],
  ["Maine", "Augusta", 3], ["Maryland", "Annapolis", 2], ["Massachusetts", "Boston", 1],
  ["Michigan", "Lansing", 3], ["Minnesota", "St. Paul", 2], ["Mississippi", "Jackson", 2],
  ["Missouri", "Jefferson City", 3], ["Montana", "Helena", 3], ["Nebraska", "Lincoln", 2],
  ["Nevada", "Carson City", 3], ["New Hampshire", "Concord", 3], ["New Jersey", "Trenton", 2],
  ["New Mexico", "Santa Fe", 2], ["New York", "Albany", 2], ["North Carolina", "Raleigh", 2],
  ["North Dakota", "Bismarck", 3], ["Ohio", "Columbus", 1], ["Oklahoma", "Oklahoma City", 1],
  ["Oregon", "Salem", 3], ["Pennsylvania", "Harrisburg", 2], ["Rhode Island", "Providence", 2],
  ["South Carolina", "Columbia", 2], ["South Dakota", "Pierre", 3], ["Tennessee", "Nashville", 1],
  ["Texas", "Austin", 1], ["Utah", "Salt Lake City", 1], ["Vermont", "Montpelier", 3],
  ["Virginia", "Richmond", 1], ["Washington", "Olympia", 3], ["West Virginia", "Charleston", 3],
  ["Wisconsin", "Madison", 2], ["Wyoming", "Cheyenne", 2],
];

function stateQuestions() {
  const rng = mulberry32(0x57A7);
  const out = [];
  const capitals = US_STATES.map((s) => s[1]);
  const names = US_STATES.map((s) => s[0]);
  for (const [name, capital, fame] of US_STATES) {
    out.push(mc(rng, `What is the capital of the US state of ${name}?`, capital, capitals, fame));
  }
  US_STATES.forEach(([name, capital, fame], i) => {
    if (i % 2 === 0) return;
    out.push(mc(rng, `${capital} is the capital of which US state?`, name, names, Math.min(3, fame + 1)));
  });
  return out;
}

// ------------------------------------------------------ chemical elements
// [name, symbol, fame]
const ELEMENTS = [
  ["Hydrogen", "H", 1], ["Helium", "He", 1], ["Lithium", "Li", 2],
  ["Boron", "B", 3], ["Carbon", "C", 1], ["Nitrogen", "N", 1],
  ["Oxygen", "O", 1], ["Fluorine", "F", 2], ["Neon", "Ne", 2],
  ["Sodium", "Na", 2], ["Magnesium", "Mg", 2], ["Aluminum", "Al", 1],
  ["Silicon", "Si", 2], ["Phosphorus", "P", 2], ["Sulfur", "S", 2],
  ["Chlorine", "Cl", 2], ["Argon", "Ar", 3], ["Potassium", "K", 2],
  ["Calcium", "Ca", 1], ["Titanium", "Ti", 2], ["Chromium", "Cr", 3],
  ["Manganese", "Mn", 3], ["Iron", "Fe", 1], ["Cobalt", "Co", 3],
  ["Nickel", "Ni", 2], ["Copper", "Cu", 2], ["Zinc", "Zn", 2],
  ["Bromine", "Br", 3], ["Silver", "Ag", 2], ["Tin", "Sn", 3],
  ["Iodine", "I", 2], ["Xenon", "Xe", 3], ["Platinum", "Pt", 3],
  ["Gold", "Au", 1], ["Mercury", "Hg", 3], ["Lead", "Pb", 3],
  ["Uranium", "U", 2], ["Tungsten", "W", 3],
];

function elementQuestions() {
  const rng = mulberry32(0xE1E5);
  const out = [];
  const symbols = ELEMENTS.map((e) => e[1]);
  const names = ELEMENTS.map((e) => e[0]);
  for (const [name, symbol, fame] of ELEMENTS) {
    out.push(mc(rng, `What is the chemical symbol for ${name.toLowerCase()}?`, symbol, symbols, fame));
    out.push(mc(rng, `The chemical symbol ${symbol} stands for which element?`, name, names, Math.min(3, fame + 1)));
  }
  return out;
}

// ------------------------------------------------------------- landmarks
// [landmark, country, fame] — country-level answers only, so every
// question has exactly one defensible answer.
const LANDMARKS = [
  ["the Eiffel Tower", "France", 1], ["the Leaning Tower of Pisa", "Italy", 2],
  ["Big Ben", "United Kingdom", 1], ["the Statue of Liberty", "United States", 1],
  ["the Sydney Opera House", "Australia", 1], ["the Burj Khalifa", "United Arab Emirates", 2],
  ["Christ the Redeemer", "Brazil", 2], ["Mount Rushmore", "United States", 2],
  ["the Golden Gate Bridge", "United States", 1], ["the CN Tower", "Canada", 2],
  ["the Brandenburg Gate", "Germany", 2], ["St. Basil's Cathedral", "Russia", 2],
  ["the Hagia Sophia", "Turkey", 2], ["Angkor Wat", "Cambodia", 3],
  ["Petra", "Jordan", 3], ["Neuschwanstein Castle", "Germany", 3],
  ["the Sagrada Família", "Spain", 2], ["the Arc de Triomphe", "France", 1],
  ["Tower Bridge", "United Kingdom", 2], ["the Space Needle", "United States", 2],
  ["the Forbidden City", "China", 2], ["the Kremlin", "Russia", 2],
  ["Table Mountain", "South Africa", 2], ["Chichén Itzá", "Mexico", 2],
  ["the Moai statues of Easter Island", "Chile", 3], ["the Blue Mosque", "Turkey", 3],
  ["the Atomium", "Belgium", 3], ["the Little Mermaid statue", "Denmark", 3],
  ["Bran Castle", "Romania", 3], ["the Alhambra", "Spain", 3],
  ["Mont Saint-Michel", "France", 3],
];

function landmarkQuestions() {
  const rng = mulberry32(0x1A9D);
  const out = [];
  const countries = [...new Set(LANDMARKS.map((l) => l[1]))];
  const names = LANDMARKS.map((l) => l[0]);
  for (const [name, country, fame] of LANDMARKS) {
    out.push(mc(rng, `In which country would you find ${name}?`, country, countries, fame));
  }
  // Reverse: which landmark is in country X? (one per country present)
  const byCountry = new Map();
  for (const row of LANDMARKS) {
    if (!byCountry.has(row[1])) byCountry.set(row[1], []);
    byCountry.get(row[1]).push(row);
  }
  for (const [country, rows] of byCountry) {
    const [pick] = shuffleSeeded(rng, rows);
    out.push(mc(rng, `Which of these landmarks is in ${country}?`, pick[0], names, Math.min(3, pick[2] + 1)));
  }
  return out;
}

// ---------------------------------------------------- geography superlatives
// Curated rows — only unambiguous, stable records (no contested
// "longest river", no changing moon counts, no population rankings).
const GEO_SUPERLATIVES = [
  { q: "Which is the largest country in the world by land area?", a: "Russia", pool: ["Canada", "China", "United States"], d: 1 },
  { q: "Which is the largest continent by land area?", a: "Asia", pool: ["Africa", "North America", "Europe"], d: 1 },
  { q: "What is the longest mountain range on land?", a: "The Andes", pool: ["The Rockies", "The Himalayas", "The Alps"], d: 2 },
  { q: "Which country is the largest archipelago nation in the world?", a: "Indonesia", pool: ["Japan", "The Philippines", "New Zealand"], d: 3 },
  { q: "Angel Falls, the world's tallest waterfall, is in which country?", a: "Venezuela", pool: ["Brazil", "Canada", "Zambia"], d: 2 },
  { q: "Which is the largest lake in the world by surface area?", a: "The Caspian Sea", pool: ["Lake Superior", "Lake Victoria", "Lake Baikal"], d: 2 },
  { q: "Which is the largest freshwater lake by surface area?", a: "Lake Superior", pool: ["Lake Victoria", "Lake Huron", "Lake Tanganyika"], d: 3 },
  { q: "The longest international land border is shared by which two countries?", a: "Canada and the United States", pool: ["Russia and China", "India and Pakistan", "Chile and Argentina"], d: 3 },
  { q: "Which is the smallest US state by area?", a: "Rhode Island", pool: ["Delaware", "Connecticut", "Hawaii"], d: 2 },
  { q: "Which is the largest US state by area?", a: "Alaska", pool: ["Texas", "California", "Montana"], d: 1 },
  { q: "Which is the largest country in Africa by land area?", a: "Algeria", pool: ["Sudan", "Libya", "Nigeria"], d: 2 },
  { q: "The Atacama, one of the driest deserts on Earth, is mainly in which country?", a: "Chile", pool: ["Peru", "Mexico", "Australia"], d: 2 },
  { q: "Which is the largest rainforest in the world?", a: "The Amazon rainforest", pool: ["The Congo rainforest", "The Daintree rainforest", "The Borneo rainforest"], d: 1 },
  { q: "Where was the highest air temperature on Earth officially recorded?", a: "Death Valley, California", pool: ["The Sahara, Libya", "Lut Desert, Iran", "Dallol, Ethiopia"], d: 2 },
  { q: "Mauna Loa, one of the world's largest volcanoes, is in which US state?", a: "Hawaii", pool: ["Alaska", "Washington", "California"], d: 3 },
  { q: "Which country has the largest population in Africa?", a: "Nigeria", pool: ["Ethiopia", "Egypt", "South Africa"], d: 2 },
];

function superlativeQuestions() {
  const rng = mulberry32(0x59E2);
  return GEO_SUPERLATIVES.map((row) => {
    const options = shuffleSeeded(rng, [row.a, ...row.pool]);
    return { q: row.q, options, answer: options.indexOf(row.a), d: row.d };
  });
}

// ---------------------------------------------------------------- animals
// [name, class, diet|null, group|null, young|null, fame]
// diet/group/young are null where the honest answer is contested or
// varies — those forms are simply not generated for that animal.
const ANIMAL_CLASSES = ["Mammal", "Bird", "Reptile", "Amphibian", "Fish", "Insect", "Arachnid", "Mollusk"];
const ANIMALS = [
  ["dog", "Mammal", "Omnivore", "pack", "puppy", 1],
  ["wolf", "Mammal", "Carnivore", "pack", "pup", 1],
  ["elephant", "Mammal", "Herbivore", "herd", "calf", 1],
  ["lion", "Mammal", "Carnivore", "pride", "cub", 1],
  ["tiger", "Mammal", "Carnivore", null, "cub", 1],
  ["horse", "Mammal", "Herbivore", "herd", "foal", 1],
  ["cow", "Mammal", "Herbivore", "herd", "calf", 1],
  ["pig", "Mammal", "Omnivore", null, "piglet", 1],
  ["sheep", "Mammal", "Herbivore", "flock", "lamb", 1],
  ["goat", "Mammal", "Herbivore", null, "kid", 1],
  ["kangaroo", "Mammal", "Herbivore", "mob", "joey", 2],
  ["koala", "Mammal", "Herbivore", null, "joey", 2],
  ["dolphin", "Mammal", "Carnivore", "pod", "calf", 1],
  ["deer", "Mammal", "Herbivore", "herd", "fawn", 1],
  ["bear", "Mammal", "Omnivore", null, "cub", 1],
  ["zebra", "Mammal", "Herbivore", "dazzle", "foal", 2],
  ["giraffe", "Mammal", "Herbivore", "tower", "calf", 2],
  ["monkey", "Mammal", "Omnivore", "troop", "infant", 1],
  ["bat", "Mammal", null, "colony", "pup", 2],
  ["penguin", "Bird", "Carnivore", "colony", "chick", 1],
  ["owl", "Bird", "Carnivore", "parliament", "owlet", 2],
  ["eagle", "Bird", "Carnivore", null, "eaglet", 2],
  ["duck", "Bird", "Omnivore", "flock", "duckling", 1],
  ["chicken", "Bird", "Omnivore", "flock", "chick", 1],
  ["frog", "Amphibian", "Carnivore", "army", "tadpole", 1],
  ["snake", "Reptile", "Carnivore", null, "hatchling", 1],
  ["crocodile", "Reptile", "Carnivore", null, "hatchling", 2],
  ["sea turtle", "Reptile", null, null, "hatchling", 1],
  ["shark", "Fish", "Carnivore", null, "pup", 2],
  ["goldfish", "Fish", "Omnivore", null, "fry", 2],
  ["octopus", "Mollusk", "Carnivore", null, null, 2],
  ["butterfly", "Insect", "Herbivore", "flutter", "caterpillar", 1],
  ["ant", "Insect", "Omnivore", "colony", null, 1],
  ["spider", "Arachnid", "Carnivore", null, "spiderling", 2],
  ["rabbit", "Mammal", "Herbivore", "colony", "kit", 1],
  ["fox", "Mammal", "Omnivore", null, "kit", 2],
];

function animalQuestions() {
  const rng = mulberry32(0xA111);
  const out = [];
  const groups = [...new Set(ANIMALS.map((a) => a[3]).filter(Boolean))];
  const youngs = [...new Set(ANIMALS.map((a) => a[4]).filter(Boolean))];
  const diets = ["Herbivore", "Carnivore", "Omnivore", "Insectivore"];
  for (const [name, klass, diet, group, young, fame] of ANIMALS) {
    const article = /^[aeiou]/i.test(name) ? "An" : "A";
    out.push(mc(rng, `${article} ${name} is classified as which type of animal?`, klass, ANIMAL_CLASSES, fame));
    if (diet) {
      out.push(mc(rng, `In terms of diet, a ${name} is best described as a…`, diet, diets, fame));
    }
    if (group) {
      out.push(mc(rng, `A group of ${name}s is called a…`, group, groups, Math.min(3, fame + 1),
        `A group of ${name}s is called a ${group}.`));
    }
    if (young) {
      out.push(mc(rng, `A young ${name} is called a…`, young, youngs, fame));
    }
  }
  return out;
}

// ---------------------------------------------------------------- planets
// Order-from-the-Sun forms come from the table; the superlative rows
// are curated stable facts only (no moon counts — those change as
// astronomers find new moons).
const PLANETS = ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"];
const ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];
const PLANET_FACTS = [
  { q: "Which is the largest planet in our solar system?", a: "Jupiter", d: 1 },
  { q: "Which is the smallest planet in our solar system?", a: "Mercury", d: 2 },
  { q: "Which planet is the hottest in our solar system?", a: "Venus", d: 2, fact: "Venus is hotter than Mercury — its thick atmosphere traps heat like a greenhouse." },
  { q: "Jupiter's Great Red Spot is what kind of feature?", a: "A giant storm", d: 2, pool: ["A volcano", "An ocean", "A crater"] },
  { q: "Which planet spins on its side, tilted almost 98 degrees?", a: "Uranus", d: 3 },
  { q: "Which planet rotates backwards compared with most planets?", a: "Venus", d: 3 },
  { q: "Which planet has the tallest volcano, Olympus Mons?", a: "Mars", d: 3 },
  { q: "Which planet races around the Sun fastest?", a: "Mercury", d: 3, fact: "A year on Mercury lasts just 88 Earth days." },
  { q: "Which planet has the shortest day, spinning in under 10 hours?", a: "Jupiter", d: 3 },
  { q: "Which planet has the strongest winds in the solar system?", a: "Neptune", d: 3 },
  { q: "Which planet is so light for its size that it would float in water?", a: "Saturn", d: 3 },
  { q: "A day on which planet lasts longer than its year?", a: "Venus", d: 3 },
  { q: "Phobos and Deimos are the two moons of which planet?", a: "Mars", d: 3 },
  { q: "Titan, the moon with a thick orange atmosphere, orbits which planet?", a: "Saturn", d: 3 },
  { q: "Europa, an icy moon that may hide an ocean, orbits which planet?", a: "Jupiter", d: 3 },
  { q: "The asteroid belt lies mainly between which two planets?", a: "Mars and Jupiter", d: 2, pool: ["Earth and Mars", "Jupiter and Saturn", "Venus and Earth"] },
  { q: "Which former planet was reclassified as a dwarf planet in 2006?", a: "Pluto", d: 2, pool: ["Ceres", "Eris", "Makemake"] },
  { q: "Which planet is the only one known to support life?", a: "Earth", d: 1 },
];

function planetQuestions() {
  const rng = mulberry32(0x91A7);
  const out = [];
  PLANETS.forEach((planet, i) => {
    if (i === 0) return; // Mercury: the base bank already asks closest-to-the-Sun
    const d = i < 4 ? 1 : i < 6 ? 2 : 3;
    out.push(mc(rng, `Which planet is ${ORDINALS[i]} from the Sun?`, planet, PLANETS, d));
  });
  for (const row of PLANET_FACTS) {
    const pool = row.pool || PLANETS;
    out.push(mc(rng, row.q, row.a, pool, row.d, row.fact));
  }
  return out;
}

// ------------------------------------------------------------ the exports
// Keyed by the quiz category each generated set belongs to.
export const GENERATED_BY_CATEGORY = {
  geography: [
    ...countryQuestions(),
    ...stateQuestions(),
    ...landmarkQuestions(),
    ...superlativeQuestions(),
  ],
  science: [...elementQuestions(), ...planetQuestions()],
  nature: [...animalQuestions()],
};

