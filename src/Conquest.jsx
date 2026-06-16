import React, { useState, useEffect, useRef, useMemo } from "react";

// ============================================================
// REAL-WORLD MAP — 42 territories, 6 continents, viewBox 1400x780
// Layout matches a flat world map (Mercator-ish)
// ============================================================
const TERRITORIES = {
  // ═══════ NORTH AMERICA (9, +5) ═══════
  alaska:       { name: "Alaska",         continent: "namerica", cx: 90,  cy: 130, path: "M 20 70 L 170 70 L 170 200 L 90 220 L 30 200 Z", neighbors: ["nw_territory","alberta","kamchatka"] },
  nw_territory: { name: "NW Territory",   continent: "namerica", cx: 240, cy: 130, path: "M 170 70 L 360 70 L 360 200 L 170 200 Z", neighbors: ["alaska","alberta","ontario","greenland"] },
  greenland:    { name: "Greenland",      continent: "namerica", cx: 460, cy: 95,  path: "M 380 50 L 540 50 L 560 160 L 380 180 Z", neighbors: ["nw_territory","ontario","quebec","iceland"] },
  alberta:      { name: "Alberta",        continent: "namerica", cx: 175, cy: 245, path: "M 90 220 L 170 200 L 260 200 L 260 290 L 130 305 Z", neighbors: ["alaska","nw_territory","ontario","w_us"] },
  ontario:      { name: "Ontario",        continent: "namerica", cx: 290, cy: 250, path: "M 260 200 L 360 200 L 380 180 L 400 290 L 260 290 Z", neighbors: ["nw_territory","greenland","alberta","quebec","w_us","e_us"] },
  quebec:       { name: "Quebec",         continent: "namerica", cx: 420, cy: 240, path: "M 380 180 L 470 200 L 470 290 L 400 290 Z", neighbors: ["greenland","ontario","e_us"] },
  w_us:         { name: "Western US",     continent: "namerica", cx: 220, cy: 340, path: "M 130 305 L 260 290 L 320 380 L 180 400 Z", neighbors: ["alberta","ontario","e_us","c_america"] },
  e_us:         { name: "Eastern US",     continent: "namerica", cx: 360, cy: 340, path: "M 260 290 L 400 290 L 470 290 L 420 410 L 320 380 Z", neighbors: ["ontario","quebec","w_us","c_america"] },
  c_america:    { name: "Central America",continent: "namerica", cx: 245, cy: 440, path: "M 180 400 L 320 380 L 290 480 L 200 480 Z", neighbors: ["w_us","e_us","venezuela"] },

  // ═══════ SOUTH AMERICA (4, +2) ═══════
  venezuela:    { name: "Venezuela",      continent: "samerica", cx: 320, cy: 500, path: "M 290 480 L 380 480 L 360 560 L 280 560 Z", neighbors: ["c_america","brazil","peru"] },
  peru:         { name: "Peru",           continent: "samerica", cx: 310, cy: 600, path: "M 280 560 L 360 560 L 340 660 L 270 660 Z", neighbors: ["venezuela","brazil","argentina"] },
  brazil:       { name: "Brazil",         continent: "samerica", cx: 410, cy: 580, path: "M 360 560 L 470 530 L 490 640 L 400 670 L 340 660 Z", neighbors: ["venezuela","peru","argentina","n_africa"] },
  argentina:    { name: "Argentina",      continent: "samerica", cx: 340, cy: 720, path: "M 270 660 L 400 670 L 360 760 L 290 760 Z", neighbors: ["peru","brazil"] },

  // ═══════ EUROPE (7, +5) ═══════
  iceland:      { name: "Iceland",        continent: "europe",   cx: 615, cy: 175, path: "M 580 150 L 650 150 L 650 210 L 580 210 Z", neighbors: ["greenland","scandinavia","britain"] },
  scandinavia:  { name: "Scandinavia",    continent: "europe",   cx: 730, cy: 175, path: "M 670 130 L 800 130 L 790 240 L 670 230 Z", neighbors: ["iceland","britain","n_europe","ukraine"] },
  britain:      { name: "Britain",        continent: "europe",   cx: 640, cy: 260, path: "M 600 230 L 680 230 L 680 320 L 600 320 Z", neighbors: ["iceland","scandinavia","n_europe","w_europe"] },
  n_europe:     { name: "Northern Europe",continent: "europe",   cx: 740, cy: 285, path: "M 690 245 L 800 245 L 800 340 L 690 340 Z", neighbors: ["scandinavia","britain","w_europe","s_europe","ukraine"] },
  w_europe:     { name: "Western Europe", continent: "europe",   cx: 660, cy: 360, path: "M 600 320 L 680 320 L 690 340 L 700 410 L 600 410 Z", neighbors: ["britain","n_europe","s_europe","n_africa"] },
  s_europe:     { name: "Southern Europe",continent: "europe",   cx: 770, cy: 365, path: "M 700 340 L 800 340 L 830 410 L 700 410 Z", neighbors: ["n_europe","w_europe","ukraine","n_africa","egypt","middle_east"] },
  ukraine:      { name: "Ukraine",        continent: "europe",   cx: 845, cy: 245, path: "M 800 130 L 900 140 L 910 340 L 800 340 Z", neighbors: ["scandinavia","n_europe","s_europe","middle_east","ural","afghanistan"] },

  // ═══════ AFRICA (6, +3) ═══════
  n_africa:     { name: "North Africa",   continent: "africa",   cx: 700, cy: 490, path: "M 600 410 L 780 410 L 780 520 L 680 560 L 600 540 Z", neighbors: ["brazil","w_europe","s_europe","egypt","e_africa","congo"] },
  egypt:        { name: "Egypt",          continent: "africa",   cx: 820, cy: 470, path: "M 780 410 L 870 410 L 870 510 L 780 520 Z", neighbors: ["s_europe","n_africa","middle_east","e_africa"] },
  e_africa:     { name: "East Africa",    continent: "africa",   cx: 850, cy: 580, path: "M 780 520 L 870 510 L 920 580 L 870 660 L 790 640 L 780 580 Z", neighbors: ["egypt","n_africa","middle_east","congo","s_africa","madagascar"] },
  congo:        { name: "Congo",          continent: "africa",   cx: 760, cy: 595, path: "M 680 560 L 780 520 L 790 640 L 700 660 Z", neighbors: ["n_africa","e_africa","s_africa"] },
  s_africa:     { name: "South Africa",   continent: "africa",   cx: 790, cy: 700, path: "M 700 660 L 870 660 L 830 740 L 730 740 Z", neighbors: ["congo","e_africa","madagascar"] },
  madagascar:   { name: "Madagascar",     continent: "africa",   cx: 920, cy: 690, path: "M 890 650 L 950 650 L 950 730 L 890 730 Z", neighbors: ["e_africa","s_africa","india"] },

  // ═══════ ASIA (12, +7) ═══════
  ural:         { name: "Ural",           continent: "asia",     cx: 945, cy: 175, path: "M 900 140 L 1000 130 L 1010 235 L 910 240 Z", neighbors: ["ukraine","siberia","afghanistan","china"] },
  siberia:      { name: "Siberia",        continent: "asia",     cx: 1050, cy: 140,path: "M 1000 70 L 1130 70 L 1130 220 L 1010 235 L 1000 130 Z", neighbors: ["ural","yakutsk","irkutsk","mongolia","china"] },
  yakutsk:      { name: "Yakutsk",        continent: "asia",     cx: 1180, cy: 130,path: "M 1130 70 L 1240 70 L 1240 200 L 1130 220 Z", neighbors: ["siberia","irkutsk","kamchatka"] },
  kamchatka:    { name: "Kamchatka",      continent: "asia",     cx: 1290, cy: 145,path: "M 1240 70 L 1360 70 L 1360 230 L 1240 200 Z", neighbors: ["alaska","yakutsk","irkutsk","mongolia","japan"] },
  irkutsk:      { name: "Irkutsk",        continent: "asia",     cx: 1175, cy: 235,path: "M 1130 220 L 1240 200 L 1240 290 L 1130 290 Z", neighbors: ["siberia","yakutsk","kamchatka","mongolia"] },
  mongolia:     { name: "Mongolia",       continent: "asia",     cx: 1170, cy: 320,path: "M 1130 290 L 1240 290 L 1240 360 L 1130 360 Z", neighbors: ["siberia","irkutsk","kamchatka","china","japan"] },
  japan:        { name: "Japan",          continent: "asia",     cx: 1310, cy: 290,path: "M 1270 240 L 1360 240 L 1360 340 L 1270 340 Z", neighbors: ["kamchatka","mongolia"] },
  afghanistan:  { name: "Afghanistan",    continent: "asia",     cx: 960, cy: 320, path: "M 910 240 L 1010 235 L 1020 360 L 920 380 Z", neighbors: ["ukraine","ural","china","middle_east","india"] },
  middle_east:  { name: "Middle East",    continent: "asia",     cx: 905, cy: 420, path: "M 830 410 L 920 380 L 950 460 L 870 470 L 830 450 Z", neighbors: ["s_europe","ukraine","afghanistan","india","egypt","e_africa"] },
  india:        { name: "India",          continent: "asia",     cx: 1050, cy: 425,path: "M 950 460 L 1020 360 L 1110 370 L 1110 470 L 1010 480 Z", neighbors: ["afghanistan","middle_east","china","siam","madagascar"] },
  china:        { name: "China",          continent: "asia",     cx: 1120, cy: 340,path: "M 1010 235 L 1130 290 L 1130 360 L 1110 370 L 1020 360 L 1010 235 Z", neighbors: ["ural","siberia","mongolia","afghanistan","india","siam"] },
  siam:         { name: "Siam",           continent: "asia",     cx: 1170, cy: 455,path: "M 1110 370 L 1240 360 L 1230 490 L 1110 470 Z", neighbors: ["india","china","indonesia"] },

  // ═══════ OCEANIA (4, +2) ═══════
  indonesia:    { name: "Indonesia",      continent: "oceania",  cx: 1200, cy: 555,path: "M 1130 510 L 1260 510 L 1260 600 L 1130 600 Z", neighbors: ["siam","new_guinea","w_australia"] },
  new_guinea:   { name: "New Guinea",     continent: "oceania",  cx: 1320, cy: 555,path: "M 1270 510 L 1360 510 L 1360 600 L 1270 600 Z", neighbors: ["indonesia","e_australia"] },
  w_australia:  { name: "Western Australia",continent: "oceania",cx: 1190, cy: 670,path: "M 1130 620 L 1260 620 L 1260 730 L 1130 730 Z", neighbors: ["indonesia","e_australia"] },
  e_australia:  { name: "Eastern Australia",continent: "oceania",cx: 1320, cy: 670,path: "M 1270 620 L 1360 620 L 1360 730 L 1270 730 Z", neighbors: ["new_guinea","w_australia"] },
};

const CONTINENTS = {
  namerica: { name: "North America", bonus: 5, color: "#7d6b50", territories: ["alaska","nw_territory","greenland","alberta","ontario","quebec","w_us","e_us","c_america"] },
  samerica: { name: "South America", bonus: 2, color: "#5e7d4a", territories: ["venezuela","peru","brazil","argentina"] },
  europe:   { name: "Europe",        bonus: 5, color: "#5a6b8c", territories: ["iceland","scandinavia","britain","n_europe","w_europe","s_europe","ukraine"] },
  africa:   { name: "Africa",        bonus: 3, color: "#8b5e3c", territories: ["n_africa","egypt","e_africa","congo","s_africa","madagascar"] },
  asia:     { name: "Asia",          bonus: 7, color: "#8b3c4a", territories: ["ural","siberia","yakutsk","kamchatka","irkutsk","mongolia","japan","afghanistan","middle_east","india","china","siam"] },
  oceania:  { name: "Oceania",       bonus: 2, color: "#7a5a8c", territories: ["indonesia","new_guinea","w_australia","e_australia"] },
};

// Sea routes — drawn as dashed lines on the map
const SEA_ROUTES = [
  { from: "greenland",  to: "iceland",     label: "North Atlantic" },
  { from: "alaska",     to: "kamchatka",   label: "Bering Strait" },
  { from: "brazil",     to: "n_africa",    label: "South Atlantic" },
  { from: "madagascar", to: "india",       label: "Indian Ocean" },
  { from: "siam",       to: "indonesia",   label: "Strait of Malacca" },
];

// ============================================================
// PLAYERS
// ============================================================
const PLAYERS = {
  human:   { name: "You",             color: "#2a5d8f", army: "#1a3d5f", personality: null },
  warlord: { name: "Warlord Krax",    color: "#a83232", army: "#7a1f1f", personality: "aggressive" },
  shadow:  { name: "Shadow Vex",      color: "#5a3a7a", army: "#3d2856", personality: "opportunistic" },
  iron:    { name: "Iron Queen Sela", color: "#3d7a5a", army: "#1f5a3d", personality: "defensive" },
};
const PLAYER_IDS = ["human", "warlord", "shadow", "iron"];

// ============================================================
// CARDS
// ============================================================
const CARD_TYPES = ["infantry", "cavalry", "artillery"];
const CARD_SYMBOLS = { infantry: "⚔", cavalry: "🐎", artillery: "💥" };

const buildDeck = () => {
  const ids = Object.keys(TERRITORIES);
  return ids.map((id, i) => ({ id: `card-${i}`, territoryId: id, type: CARD_TYPES[i % 3] }));
};

const SET_BONUSES = [4, 6, 8, 10, 12, 15];
const getSetBonus = (setsTraded) => {
  if (setsTraded < SET_BONUSES.length) return SET_BONUSES[setsTraded];
  return 15 + (setsTraded - SET_BONUSES.length + 1) * 5;
};

const findValidSet = (cards) => {
  if (cards.length < 3) return null;
  for (const type of CARD_TYPES) {
    const same = cards.filter(c => c.type === type);
    if (same.length >= 3) return [same[0], same[1], same[2]];
  }
  const inf = cards.find(c => c.type === "infantry");
  const cav = cards.find(c => c.type === "cavalry");
  const art = cards.find(c => c.type === "artillery");
  if (inf && cav && art) return [inf, cav, art];
  return null;
};

// ============================================================
// HELPERS
// ============================================================
const rollDie = () => Math.floor(Math.random() * 6) + 1;

const calculateReinforcements = (state, owner) => {
  const owned = Object.keys(state.territories).filter(t => state.territories[t].owner === owner);
  let armies = Math.max(3, Math.floor(owned.length / 3));
  for (const cont of Object.keys(CONTINENTS)) {
    if (CONTINENTS[cont].territories.every(t => state.territories[t].owner === owner)) {
      armies += CONTINENTS[cont].bonus;
    }
  }
  return armies;
};

const isPlayerEliminated = (state, player) => !Object.values(state.territories).some(t => t.owner === player);
const checkWinner = (state) => {
  const alive = PLAYER_IDS.filter(p => !isPlayerEliminated(state, p));
  return alive.length === 1 ? alive[0] : null;
};

const createInitialState = () => {
  const ids = Object.keys(TERRITORIES);
  const shuffled = [...ids].sort(() => Math.random() - 0.5);
  const territories = {};
  shuffled.forEach((id, i) => {
    territories[id] = { owner: PLAYER_IDS[i % 4], armies: 2 };
  });
  for (const player of PLAYER_IDS) {
    const owned = Object.keys(territories).filter(t => territories[t].owner === player);
    for (let i = 0; i < 14; i++) {
      const t = owned[Math.floor(Math.random() * owned.length)];
      territories[t].armies += 1;
    }
  }
  return {
    territories,
    phase: "reinforce",
    currentPlayerIdx: 0,
    reinforcementsLeft: 0,
    selectedFrom: null,
    log: [],
    turn: 1,
    fortifyUsed: false,
    cards: { human: [], warlord: [], shadow: [], iron: [] },
    capturedThisTurn: false,
    deck: buildDeck().sort(() => Math.random() - 0.5),
    setsTraded: 0,
    eliminated: [],
  };
};

// ============================================================
// AI
// ============================================================
const AI_CONFIG = {
  aggressive:    { attackThreshold: 1.1, maxAttacks: 12, continentBonus: 15, breakBonus: 10, eliminateBonus: 30 },
  defensive:     { attackThreshold: 1.6, maxAttacks: 5,  continentBonus: 25, breakBonus: 5,  eliminateBonus: 15 },
  opportunistic: { attackThreshold: 1.4, maxAttacks: 8,  continentBonus: 12, breakBonus: 18, eliminateBonus: 40 },
};

const aiTradeCards = (state, player, addLog) => {
  let cards = [...state.cards[player]];
  let bonus = 0;
  let sets = state.setsTraded;
  const personality = PLAYERS[player].personality;
  const tradeThreshold = personality === "defensive" ? 5 : 3;
  while (true) {
    if (cards.length < tradeThreshold && cards.length < 5) break;
    const set = findValidSet(cards);
    if (!set) break;
    cards = cards.filter(c => !set.includes(c));
    bonus += getSetBonus(sets);
    sets += 1;
    addLog(`${PLAYERS[player].name} trades a card set for +${getSetBonus(sets - 1)} armies.`);
    if (cards.length < 5) break;
  }
  return { cards, bonus, sets };
};

const aiTakeTurn = (initialState, addLog) => {
  let s = JSON.parse(JSON.stringify(initialState));
  const player = PLAYER_IDS[s.currentPlayerIdx];
  if (isPlayerEliminated(s, player)) return advanceToNextPlayer(s, addLog);
  const config = AI_CONFIG[PLAYERS[player].personality];

  const tradeResult = aiTradeCards(s, player, addLog);
  s.cards[player] = tradeResult.cards;
  s.setsTraded = tradeResult.sets;

  let reinforcements = calculateReinforcements(s, player) + tradeResult.bonus;
  addLog(`${PLAYERS[player].name} receives ${reinforcements} legions.`);

  while (reinforcements > 0) {
    const myTerrs = Object.keys(s.territories).filter(t => s.territories[t].owner === player);
    let bestTerr = null;
    let bestScore = -Infinity;
    for (const t of myTerrs) {
      const enemyNeighbors = TERRITORIES[t].neighbors.filter(n => s.territories[n].owner !== player);
      if (enemyNeighbors.length === 0) continue;
      const enemyStrength = enemyNeighbors.reduce((sum, n) => sum + s.territories[n].armies, 0);
      const myStrength = s.territories[t].armies;
      let score = enemyStrength - myStrength + enemyNeighbors.length * 2;
      if (PLAYERS[player].personality === "aggressive") score += myStrength * 0.5;
      if (PLAYERS[player].personality === "defensive") {
        const ownsMyCont = CONTINENTS[TERRITORIES[t].continent].territories.every(ct => s.territories[ct].owner === player);
        if (ownsMyCont) score += 15;
      }
      if (PLAYERS[player].personality === "opportunistic") {
        const minEnemy = Math.min(...enemyNeighbors.map(n => s.territories[n].armies));
        score += (myStrength - minEnemy) * 1.5;
      }
      if (score > bestScore) { bestScore = score; bestTerr = t; }
    }
    if (!bestTerr) bestTerr = myTerrs.reduce((a, b) => s.territories[a].armies > s.territories[b].armies ? a : b);
    s.territories[bestTerr].armies += 1;
    reinforcements -= 1;
  }

  let attacks = 0;
  let captured = false;
  while (attacks < config.maxAttacks) {
    const myTerrs = Object.keys(s.territories).filter(t => s.territories[t].owner === player && s.territories[t].armies >= 2);
    let best = null;
    let bestVal = 0;
    for (const from of myTerrs) {
      for (const to of TERRITORIES[from].neighbors) {
        if (s.territories[to].owner === player) continue;
        const att = s.territories[from].armies - 1;
        const def = s.territories[to].armies;
        if (att < 2) continue;
        const ratio = att / Math.max(1, def);
        if (ratio < config.attackThreshold) continue;
        let value = ratio * 10 - def;
        const targetCont = TERRITORIES[to].continent;
        const contTerrs = CONTINENTS[targetCont].territories;
        const wouldOwn = contTerrs.filter(ct => s.territories[ct].owner === player || ct === to).length;
        if (wouldOwn === contTerrs.length) value += config.continentBonus;
        const targetOwner = s.territories[to].owner;
        const targetOwnsCont = contTerrs.every(ct => s.territories[ct].owner === targetOwner);
        if (targetOwnsCont) value += config.breakBonus;
        const enemyCount = Object.values(s.territories).filter(t => t.owner === targetOwner).length;
        if (enemyCount === 1) {
          value += config.eliminateBonus;
          if (s.cards[targetOwner].length > 0) value += s.cards[targetOwner].length * 3;
        }
        if (value > bestVal) { bestVal = value; best = { from, to, targetOwner }; }
      }
    }
    if (!best) break;
    const { from, to, targetOwner } = best;
    const numAtt = Math.min(3, s.territories[from].armies - 1);
    const numDef = Math.min(2, s.territories[to].armies);
    const attRolls = Array.from({ length: numAtt }, rollDie).sort((a, b) => b - a);
    const defRolls = Array.from({ length: numDef }, rollDie).sort((a, b) => b - a);
    let aLoss = 0, dLoss = 0;
    for (let i = 0; i < Math.min(attRolls.length, defRolls.length); i++) {
      if (attRolls[i] > defRolls[i]) dLoss++; else aLoss++;
    }
    s.territories[from].armies -= aLoss;
    s.territories[to].armies -= dLoss;
    addLog(`${PLAYERS[player].name}: ${TERRITORIES[from].name} → ${TERRITORIES[to].name} 🎲${attRolls.join(",")} vs ${defRolls.join(",")}`);
    if (s.territories[to].armies <= 0) {
      const moveCount = Math.max(numAtt, Math.floor((s.territories[from].armies - 1) * 0.65));
      s.territories[to].owner = player;
      s.territories[to].armies = moveCount;
      s.territories[from].armies -= moveCount;
      addLog(`⚔️ ${PLAYERS[player].name} captures ${TERRITORIES[to].name}!`);
      captured = true;
      if (isPlayerEliminated(s, targetOwner)) {
        addLog(`💀 ${PLAYERS[targetOwner].name} has been eliminated!`);
        s.cards[player] = [...s.cards[player], ...s.cards[targetOwner]];
        s.cards[targetOwner] = [];
        if (!s.eliminated.includes(targetOwner)) s.eliminated.push(targetOwner);
      }
    }
    attacks++;
    if (checkWinner(s)) break;
  }

  if (captured && s.deck.length > 0) {
    s.cards[player].push(s.deck.shift());
    addLog(`${PLAYERS[player].name} draws a territory card.`);
  }

  const myTerrs = Object.keys(s.territories).filter(t => s.territories[t].owner === player);
  let bestFort = null;
  let bestFortVal = 0;
  for (const from of myTerrs) {
    if (s.territories[from].armies < 3) continue;
    const isInterior = TERRITORIES[from].neighbors.every(n => s.territories[n].owner === player);
    if (!isInterior) continue;
    for (const to of TERRITORIES[from].neighbors) {
      if (s.territories[to].owner !== player) continue;
      const enemyAdj = TERRITORIES[to].neighbors.filter(n => s.territories[n].owner !== player);
      if (enemyAdj.length === 0) continue;
      const value = enemyAdj.reduce((sum, n) => sum + s.territories[n].armies, 0) - s.territories[to].armies;
      if (value > bestFortVal) { bestFortVal = value; bestFort = { from, to, count: s.territories[from].armies - 1 }; }
    }
  }
  if (bestFort) {
    s.territories[bestFort.from].armies -= bestFort.count;
    s.territories[bestFort.to].armies += bestFort.count;
    addLog(`${PLAYERS[player].name} fortifies ${TERRITORIES[bestFort.to].name} with ${bestFort.count} legions.`);
  }

  return advanceToNextPlayer(s, addLog);
};

const advanceToNextPlayer = (s, addLog) => {
  let next = (s.currentPlayerIdx + 1) % 4;
  let attempts = 0;
  while (isPlayerEliminated(s, PLAYER_IDS[next]) && attempts < 4) {
    next = (next + 1) % 4;
    attempts++;
  }
  s.currentPlayerIdx = next;
  s.phase = "reinforce";
  s.selectedFrom = null;
  s.fortifyUsed = false;
  s.capturedThisTurn = false;
  if (next === 0) {
    s.turn += 1;
    addLog(`— Turn ${s.turn} —`);
    s.reinforcementsLeft = calculateReinforcements(s, "human");
    addLog(`You receive ${s.reinforcementsLeft} legions.`);
  }
  return s;
};

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function ConquestWorld() {
  const [state, setState] = useState(() => {
    const s = createInitialState();
    s.reinforcementsLeft = calculateReinforcements(s, "human");
    s.log = [`— Turn 1 —`, `You receive ${s.reinforcementsLeft} legions to deploy.`];
    return s;
  });
  const [hovered, setHovered] = useState(null);
  const [diceAnim, setDiceAnim] = useState(null);
  const [winner, setWinner] = useState(null);
  const [showRules, setShowRules] = useState(false);
  const [showCards, setShowCards] = useState(false);
  const [tradeMode, setTradeMode] = useState(false);
  const [selectedCards, setSelectedCards] = useState([]);
  const logRef = useRef(null);

  const currentPlayer = PLAYER_IDS[state.currentPlayerIdx];
  const isHumanTurn = currentPlayer === "human";

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [state.log]);

  useEffect(() => {
    const w = checkWinner(state);
    if (w && !winner) setWinner(w);
  }, [state.territories, winner]);

  useEffect(() => {
    if (!isHumanTurn && !winner) {
      const timer = setTimeout(() => {
        setState(curr => {
          const logBuffer = [];
          const next = aiTakeTurn(curr, (msg) => logBuffer.push(msg));
          next.log = [...curr.log, ...logBuffer].slice(-50);
          return next;
        });
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [state.currentPlayerIdx, isHumanTurn, winner]);

  const handleTerritoryClick = (id) => {
    if (winner || !isHumanTurn) return;
    const t = state.territories[id];
    if (state.phase === "reinforce") {
      if (t.owner !== "human" || state.reinforcementsLeft <= 0) return;
      setState(prev => {
        const next = { ...prev, territories: { ...prev.territories } };
        next.territories[id] = { ...next.territories[id], armies: next.territories[id].armies + 1 };
        next.reinforcementsLeft -= 1;
        return next;
      });
    } else if (state.phase === "attack") {
      if (!state.selectedFrom) {
        if (t.owner === "human" && t.armies >= 2) setState(prev => ({ ...prev, selectedFrom: id }));
      } else {
        if (id === state.selectedFrom) setState(prev => ({ ...prev, selectedFrom: null }));
        else if (t.owner !== "human" && TERRITORIES[state.selectedFrom].neighbors.includes(id)) executeAttack(state.selectedFrom, id);
        else if (t.owner === "human" && t.armies >= 2) setState(prev => ({ ...prev, selectedFrom: id }));
      }
    } else if (state.phase === "fortify") {
      if (state.fortifyUsed) return;
      if (!state.selectedFrom) {
        if (t.owner === "human" && t.armies >= 2) setState(prev => ({ ...prev, selectedFrom: id }));
      } else {
        if (id === state.selectedFrom) setState(prev => ({ ...prev, selectedFrom: null }));
        else if (t.owner === "human" && TERRITORIES[state.selectedFrom].neighbors.includes(id)) executeFortify(state.selectedFrom, id);
      }
    }
  };

  const executeAttack = (fromId, toId) => {
    const from = state.territories[fromId];
    const to = state.territories[toId];
    const numAtt = Math.min(3, from.armies - 1);
    const numDef = Math.min(2, to.armies);
    const attRolls = Array.from({ length: numAtt }, rollDie).sort((a, b) => b - a);
    const defRolls = Array.from({ length: numDef }, rollDie).sort((a, b) => b - a);
    setDiceAnim({ attRolls, defRolls, fromName: TERRITORIES[fromId].name, toName: TERRITORIES[toId].name });
    let aLoss = 0, dLoss = 0;
    for (let i = 0; i < Math.min(attRolls.length, defRolls.length); i++) {
      if (attRolls[i] > defRolls[i]) dLoss++; else aLoss++;
    }
    setTimeout(() => {
      setState(prev => {
        const next = JSON.parse(JSON.stringify(prev));
        next.territories[fromId].armies -= aLoss;
        next.territories[toId].armies -= dLoss;
        let log = [...next.log, `⚔️ ${TERRITORIES[fromId].name} → ${TERRITORIES[toId].name}: 🎲${attRolls.join(",")} vs ${defRolls.join(",")}`];
        if (next.territories[toId].armies <= 0) {
          const moveCount = numAtt;
          const targetOwner = next.territories[toId].owner;
          next.territories[toId].owner = "human";
          next.territories[toId].armies = moveCount;
          next.territories[fromId].armies -= moveCount;
          log.push(`🏴 You conquered ${TERRITORIES[toId].name}!`);
          next.capturedThisTurn = true;
          next.selectedFrom = null;
          if (isPlayerEliminated(next, targetOwner)) {
            log.push(`💀 ${PLAYERS[targetOwner].name} has been eliminated!`);
            next.cards.human = [...next.cards.human, ...next.cards[targetOwner]];
            next.cards[targetOwner] = [];
            if (!next.eliminated.includes(targetOwner)) next.eliminated.push(targetOwner);
          }
        } else if (next.territories[fromId].armies < 2) {
          next.selectedFrom = null;
        }
        next.log = log.slice(-50);
        return next;
      });
      setTimeout(() => setDiceAnim(null), 1300);
    }, 700);
  };

  const executeFortify = (fromId, toId) => {
    const from = state.territories[fromId];
    const moveCount = from.armies - 1;
    setState(prev => {
      const next = { ...prev, territories: { ...prev.territories } };
      next.territories[fromId] = { ...next.territories[fromId], armies: 1 };
      next.territories[toId] = { ...next.territories[toId], armies: next.territories[toId].armies + moveCount };
      next.fortifyUsed = true;
      next.selectedFrom = null;
      next.log = [...next.log, `Moved ${moveCount} legions: ${TERRITORIES[fromId].name} → ${TERRITORIES[toId].name}.`].slice(-50);
      return next;
    });
  };

  const advancePhase = () => {
    if (state.phase === "reinforce") {
      if (state.reinforcementsLeft > 0) return;
      setState(prev => ({ ...prev, phase: "attack" }));
    } else if (state.phase === "attack") {
      setState(prev => {
        let next = { ...prev };
        if (next.capturedThisTurn && next.deck.length > 0) {
          const card = next.deck[0];
          next.deck = next.deck.slice(1);
          next.cards = { ...next.cards, human: [...next.cards.human, card] };
          next.log = [...next.log, `You earn a territory card: ${TERRITORIES[card.territoryId].name} (${card.type}).`].slice(-50);
        }
        next.phase = "fortify";
        next.selectedFrom = null;
        return next;
      });
    } else if (state.phase === "fortify") {
      setState(prev => {
        const logBuffer = [];
        const next = advanceToNextPlayer({ ...prev }, (msg) => logBuffer.push(msg));
        next.log = [...prev.log, ...logBuffer].slice(-50);
        return next;
      });
    }
  };

  const tradeSelectedCards = () => {
    if (selectedCards.length !== 3) return;
    const cards = selectedCards.map(idx => state.cards.human[idx]);
    const set = findValidSet(cards);
    if (!set || set.length !== 3) {
      setState(prev => ({ ...prev, log: [...prev.log, "Invalid set."].slice(-50) }));
      return;
    }
    const bonus = getSetBonus(state.setsTraded);
    setState(prev => ({
      ...prev,
      cards: { ...prev.cards, human: prev.cards.human.filter((_, i) => !selectedCards.includes(i)) },
      reinforcementsLeft: prev.reinforcementsLeft + bonus,
      setsTraded: prev.setsTraded + 1,
      log: [...prev.log, `Traded card set for +${bonus} armies.`].slice(-50),
    }));
    setSelectedCards([]);
    setTradeMode(false);
  };

  const restart = () => {
    const s = createInitialState();
    s.reinforcementsLeft = calculateReinforcements(s, "human");
    s.log = [`— Turn 1 —`, `You receive ${s.reinforcementsLeft} legions to deploy.`];
    setState(s);
    setWinner(null);
    setDiceAnim(null);
    setShowCards(false);
    setTradeMode(false);
    setSelectedCards([]);
  };

  const getTerritoryFill = (id) => {
    const t = state.territories[id];
    const baseColor = PLAYERS[t.owner].color;
    const isSelected = state.selectedFrom === id;
    const isHovered = hovered === id;
    const isValidTarget = state.selectedFrom &&
      TERRITORIES[state.selectedFrom].neighbors.includes(id) &&
      ((state.phase === "attack" && t.owner !== "human") ||
       (state.phase === "fortify" && t.owner === "human"));
    if (isSelected) return "#f4d35e";
    if (isValidTarget) return state.phase === "attack" ? "#e8a87c" : "#a8d5a2";
    if (isHovered) return baseColor + "dd";
    return baseColor;
  };

  const stats = useMemo(() => {
    const result = {};
    for (const p of PLAYER_IDS) {
      const owned = Object.values(state.territories).filter(t => t.owner === p);
      result[p] = {
        territories: owned.length,
        armies: owned.reduce((s, t) => s + t.armies, 0),
        cards: state.cards[p].length,
        eliminated: isPlayerEliminated(state, p),
      };
    }
    return result;
  }, [state.territories, state.cards]);

  const continentControl = useMemo(() => {
    const result = {};
    for (const c of Object.keys(CONTINENTS)) {
      const terrs = CONTINENTS[c].territories;
      const ownerCounts = {};
      for (const t of terrs) {
        const o = state.territories[t].owner;
        ownerCounts[o] = (ownerCounts[o] || 0) + 1;
      }
      const fullOwner = Object.keys(ownerCounts).find(o => ownerCounts[o] === terrs.length);
      result[c] = { fullOwner, counts: ownerCounts };
    }
    return result;
  }, [state.territories]);

  const humanCards = state.cards.human;
  const humanSet = findValidSet(humanCards);
  const mustTrade = humanCards.length >= 5 && state.phase === "reinforce" && isHumanTurn;

  const canAdvance = () => {
    if (!isHumanTurn) return false;
    if (mustTrade) return false;
    if (state.phase === "reinforce") return state.reinforcementsLeft === 0;
    return true;
  };

  const phaseLabel = { reinforce: "Deploy Legions", attack: "Wage War", fortify: "Fortify" };
  const advanceLabel = { reinforce: "Begin Attack →", attack: "End Attack →", fortify: "End Turn →" };

  return (
    <div className="w-full min-h-screen flex items-center justify-center p-3" style={{ background: "#2a1a0f", fontFamily: "'IM Fell English', 'Cormorant Garamond', Georgia, serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=Cormorant+Garamond:wght@400;600;700&family=Pirata+One&display=swap" rel="stylesheet" />

      <style>{`
        @keyframes diceRoll { 0% { transform: rotate(0deg) scale(0.5); opacity: 0; } 50% { transform: rotate(180deg) scale(1.2); } 100% { transform: rotate(360deg) scale(1); opacity: 1; } }
        @keyframes parchmentGlow { 0%, 100% { filter: drop-shadow(0 0 0 rgba(244,211,94,0)); } 50% { filter: drop-shadow(0 0 6px rgba(244,211,94,0.9)); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateX(-4px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
        @keyframes dashFlow { to { stroke-dashoffset: -16; } }
        .dice-anim { animation: diceRoll 0.6s ease-out; }
        .selected-territory { animation: parchmentGlow 1.5s ease-in-out infinite; }
        .territory-path { transition: fill 0.2s ease, stroke-width 0.2s ease; cursor: pointer; }
        .territory-path:hover { stroke-width: 3; }
        .sea-route { stroke-dasharray: 6,4; animation: dashFlow 1.2s linear infinite; }
        .ornate-button { background: linear-gradient(180deg, #6b4423 0%, #4a2f17 100%); border: 2px solid #8b6f47; color: #f4e4c1; padding: 7px 14px; font-family: 'IM Fell English', serif; font-size: 14px; letter-spacing: 1px; cursor: pointer; box-shadow: inset 0 1px 0 rgba(255,255,255,0.15), 0 2px 4px rgba(0,0,0,0.4); transition: all 0.2s; }
        .ornate-button:hover:not(:disabled) { background: linear-gradient(180deg, #8b6f47 0%, #6b4423 100%); transform: translateY(-1px); }
        .ornate-button:disabled { opacity: 0.4; cursor: not-allowed; }
        .log-entry { animation: fadeIn 0.4s ease-out; }
        .pulse { animation: pulse 1.2s ease-in-out infinite; }
        .card-tile { transition: all 0.2s; cursor: pointer; }
        .card-tile:hover { transform: translateY(-3px); }
        .card-tile.selected { box-shadow: 0 0 0 3px #f4d35e, 0 4px 8px rgba(0,0,0,0.4); transform: translateY(-3px); }
      `}</style>

      <div className="relative" style={{
        background: "radial-gradient(ellipse at center, #f4e4c1 0%, #e8d4a8 60%, #c9b388 100%)",
        boxShadow: "0 0 60px rgba(0,0,0,0.7), inset 0 0 100px rgba(139,90,43,0.3)",
        border: "8px double #6b4423",
        padding: "16px",
        maxWidth: "1600px",
        width: "100%",
      }}>
        {/* TITLE BAR */}
        <div className="flex items-center justify-between mb-2 pb-2" style={{ borderBottom: "2px solid #8b6f47" }}>
          <div>
            <h1 style={{ fontFamily: "'Pirata One', cursive", fontSize: "38px", color: "#3d2817", lineHeight: 1, margin: 0, letterSpacing: "2px" }}>Conquest <span style={{ fontSize: 18, color: "#8b6f47", letterSpacing: 4 }}>· EARTH</span></h1>
            <p style={{ fontSize: "12px", color: "#6b4423", fontStyle: "italic", margin: "2px 0 0 0" }}>
              Turn {state.turn} · {phaseLabel[state.phase]} ·{" "}
              <span style={{ color: PLAYERS[currentPlayer].color, fontWeight: 700 }}>{PLAYERS[currentPlayer].name}</span>
              {!isHumanTurn && !winner && <span className="pulse"> deliberates...</span>}
            </p>
          </div>
          <div className="flex gap-2">
            <button className="ornate-button" onClick={() => setShowCards(true)} style={{ position: "relative" }}>
              Cards ({humanCards.length})
              {humanSet && state.phase === "reinforce" && isHumanTurn && <span style={{ position: "absolute", top: -6, right: -6, background: "#f4d35e", color: "#3d2817", fontSize: 9, padding: "2px 5px", borderRadius: 8, fontWeight: 700 }}>SET!</span>}
            </button>
            <button className="ornate-button" onClick={() => setShowRules(true)}>Rules</button>
            <button className="ornate-button" onClick={restart}>New Game</button>
          </div>
        </div>

        <div className="flex gap-3">
          {/* MAP */}
          <div style={{ flex: "1 1 auto", minWidth: 0 }}>
            <svg viewBox="0 0 1400 780" style={{ width: "100%", height: "auto", display: "block" }}>
              <defs>
                <pattern id="parchment" patternUnits="userSpaceOnUse" width="120" height="120">
                  <rect width="120" height="120" fill="#e8d4a8" />
                  <circle cx="20" cy="30" r="1" fill="#c9a877" opacity="0.3" />
                  <circle cx="60" cy="50" r="0.8" fill="#c9a877" opacity="0.4" />
                  <circle cx="80" cy="80" r="1.2" fill="#c9a877" opacity="0.3" />
                  <circle cx="40" cy="70" r="0.6" fill="#a8895c" opacity="0.4" />
                  <circle cx="100" cy="20" r="0.7" fill="#a8895c" opacity="0.35" />
                </pattern>
              </defs>

              <rect width="1400" height="780" fill="url(#parchment)" />

              {/* COMPASS */}
              <g transform="translate(1330, 60)" opacity="0.5">
                <circle r="26" fill="none" stroke="#6b4423" strokeWidth="1" />
                <circle r="16" fill="none" stroke="#6b4423" strokeWidth="0.5" />
                <path d="M 0 -26 L 5 0 L 0 26 L -5 0 Z" fill="#6b4423" />
                <path d="M -26 0 L 0 -5 L 26 0 L 0 5 Z" fill="#6b4423" opacity="0.6" />
                <text x="0" y="-30" textAnchor="middle" fontSize="10" fill="#6b4423" fontFamily="serif" fontStyle="italic">N</text>
                <text x="30" y="3" textAnchor="middle" fontSize="10" fill="#6b4423" fontFamily="serif" fontStyle="italic">E</text>
                <text x="0" y="38" textAnchor="middle" fontSize="10" fill="#6b4423" fontFamily="serif" fontStyle="italic">S</text>
                <text x="-30" y="3" textAnchor="middle" fontSize="10" fill="#6b4423" fontFamily="serif" fontStyle="italic">W</text>
              </g>

              {/* OCEAN LABELS */}
              <text x="450" y="450" textAnchor="middle" fontSize="14" fill="#6b4423" opacity="0.4" fontFamily="'IM Fell English', serif" fontStyle="italic" letterSpacing="3">Atlantic Ocean</text>
              <text x="60" y="500" fontSize="13" fill="#6b4423" opacity="0.4" fontFamily="'IM Fell English', serif" fontStyle="italic" letterSpacing="3">Pacific Ocean</text>
              <text x="1300" y="500" textAnchor="end" fontSize="13" fill="#6b4423" opacity="0.4" fontFamily="'IM Fell English', serif" fontStyle="italic" letterSpacing="3">Pacific Ocean</text>
              <text x="1010" y="640" textAnchor="middle" fontSize="13" fill="#6b4423" opacity="0.4" fontFamily="'IM Fell English', serif" fontStyle="italic" letterSpacing="3">Indian Ocean</text>

              {/* SEA MONSTER */}
              <g transform="translate(500, 720)" opacity="0.3">
                <path d="M 0 0 Q 12 -8 24 0 Q 36 8 48 0 Q 60 -5 72 0" stroke="#6b4423" strokeWidth="1" fill="none" />
                <text x="0" y="20" fontSize="11" fill="#6b4423" fontStyle="italic" fontFamily="serif">~ Hic Sunt Dracones ~</text>
              </g>

              {/* CONTINENT LABELS */}
              <text x="240" y="40" textAnchor="middle" fontSize="13" fill="#6b4423" opacity="0.5" fontFamily="'IM Fell English', serif" fontStyle="italic" letterSpacing="4">— NORTH AMERICA —</text>
              <text x="370" y="730" textAnchor="middle" fontSize="12" fill="#6b4423" opacity="0.5" fontFamily="'IM Fell English', serif" fontStyle="italic" letterSpacing="3">SOUTH AMERICA</text>
              <text x="750" y="115" textAnchor="middle" fontSize="13" fill="#6b4423" opacity="0.5" fontFamily="'IM Fell English', serif" fontStyle="italic" letterSpacing="4">— EUROPE —</text>
              <text x="780" y="395" textAnchor="middle" fontSize="13" fill="#6b4423" opacity="0.5" fontFamily="'IM Fell English', serif" fontStyle="italic" letterSpacing="4">AFRICA</text>
              <text x="1130" y="55" textAnchor="middle" fontSize="13" fill="#6b4423" opacity="0.5" fontFamily="'IM Fell English', serif" fontStyle="italic" letterSpacing="4">— ASIA —</text>
              <text x="1280" y="765" textAnchor="middle" fontSize="12" fill="#6b4423" opacity="0.5" fontFamily="'IM Fell English', serif" fontStyle="italic" letterSpacing="3">OCEANIA</text>

              {/* SEA ROUTES (dashed lines under territories) */}
              {SEA_ROUTES.map(route => {
                const from = TERRITORIES[route.from];
                const to = TERRITORIES[route.to];
                // Special: Alaska-Kamchatka wraps the world; draw two short lines off-edge
                if (route.from === "alaska" && route.to === "kamchatka") {
                  return (
                    <g key={`${route.from}-${route.to}`} opacity="0.55">
                      <line x1={from.cx} y1={from.cy} x2="-20" y2={from.cy} stroke="#3a5a7a" strokeWidth="2" className="sea-route" />
                      <line x1="1420" y1={to.cy} x2={to.cx} y2={to.cy} stroke="#3a5a7a" strokeWidth="2" className="sea-route" />
                      <text x="5" y={from.cy - 6} fontSize="9" fill="#3a5a7a" fontStyle="italic">Bering →</text>
                      <text x="1395" y={to.cy - 6} textAnchor="end" fontSize="9" fill="#3a5a7a" fontStyle="italic">← Bering</text>
                    </g>
                  );
                }
                return (
                  <g key={`${route.from}-${route.to}`} opacity="0.55">
                    <line x1={from.cx} y1={from.cy} x2={to.cx} y2={to.cy} stroke="#3a5a7a" strokeWidth="2" className="sea-route" />
                    <text x={(from.cx + to.cx) / 2} y={(from.cy + to.cy) / 2 - 5} textAnchor="middle" fontSize="9" fill="#3a5a7a" fontStyle="italic" pointerEvents="none">{route.label}</text>
                  </g>
                );
              })}

              {/* TERRITORIES */}
              {Object.keys(TERRITORIES).map(id => {
                const t = TERRITORIES[id];
                const isSelected = state.selectedFrom === id;
                return (
                  <path
                    key={id}
                    d={t.path}
                    fill={getTerritoryFill(id)}
                    stroke="#3d2817"
                    strokeWidth={isSelected ? 3 : 1.2}
                    className={`territory-path ${isSelected ? "selected-territory" : ""}`}
                    onClick={() => handleTerritoryClick(id)}
                    onMouseEnter={() => setHovered(id)}
                    onMouseLeave={() => setHovered(null)}
                  />
                );
              })}

              {/* LABELS */}
              {Object.keys(TERRITORIES).map(id => {
                const t = TERRITORIES[id];
                const armies = state.territories[id].armies;
                const owner = state.territories[id].owner;
                return (
                  <g key={`l-${id}`} pointerEvents="none">
                    <text x={t.cx} y={t.cy - 10} textAnchor="middle" fontSize="9.5" fill="#1a0f08" fontFamily="'IM Fell English', serif" style={{ fontWeight: 600, textShadow: "0 0 2px rgba(244,228,193,0.95)" }}>
                      {t.name}
                    </text>
                    <circle cx={t.cx} cy={t.cy + 9} r="12" fill="#f4e4c1" stroke="#3d2817" strokeWidth="1.4" />
                    <text x={t.cx} y={t.cy + 13} textAnchor="middle" fontSize="13" fontWeight="bold" fill={PLAYERS[owner].army} fontFamily="'Cormorant Garamond', serif">
                      {armies}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* SIDEBAR */}
          <div style={{ width: "290px", flexShrink: 0, display: "flex", flexDirection: "column", gap: "10px" }}>
            <div style={{ background: "rgba(244,228,193,0.65)", border: "1px solid #8b6f47", padding: "10px" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#3d2817", letterSpacing: 1, marginBottom: 6 }}>RULERS OF THE WORLD</div>
              {PLAYER_IDS.map(p => {
                const isCurrent = currentPlayer === p;
                const elim = stats[p].eliminated;
                return (
                  <div key={p} style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 0", opacity: elim ? 0.4 : 1, textDecoration: elim ? "line-through" : "none" }}>
                    <div style={{ width: 12, height: 12, background: PLAYERS[p].color, border: "1px solid #3d2817", flexShrink: 0, boxShadow: isCurrent && !elim ? "0 0 0 2px #f4d35e" : "none" }} />
                    <span style={{ fontWeight: 600, color: "#3d2817", fontSize: 13, flex: 1 }}>{PLAYERS[p].name}</span>
                    <span style={{ fontSize: 11, color: "#6b4423", fontVariantNumeric: "tabular-nums" }}>
                      {stats[p].territories}🏰 {stats[p].armies}⚔ {stats[p].cards}🃏
                    </span>
                  </div>
                );
              })}
            </div>

            <div style={{ background: "rgba(244,228,193,0.65)", border: "1px solid #8b6f47", padding: "11px" }}>
              <div style={{ fontFamily: "'Pirata One', cursive", fontSize: "19px", color: "#3d2817", letterSpacing: "1px" }}>
                {phaseLabel[state.phase]}
              </div>
              <div style={{ fontSize: "12.5px", color: "#6b4423", marginTop: "5px", lineHeight: 1.45, fontStyle: "italic", minHeight: 38 }}>
                {!isHumanTurn && !winner && <>{PLAYERS[currentPlayer].name} is plotting their next move...</>}
                {isHumanTurn && state.phase === "reinforce" && (
                  mustTrade
                    ? <span style={{ color: "#a83232", fontWeight: 600 }}>You hold 5+ cards — you must trade a set! Open Cards.</span>
                    : <>Place <strong>{state.reinforcementsLeft}</strong> legion{state.reinforcementsLeft !== 1 ? "s" : ""}.</>
                )}
                {isHumanTurn && state.phase === "attack" && (
                  state.selectedFrom
                    ? <>Click an adjacent enemy of <strong>{TERRITORIES[state.selectedFrom].name}</strong>, or click again to deselect.</>
                    : <>Click your territory (2+ armies) to launch an attack.</>
                )}
                {isHumanTurn && state.phase === "fortify" && (
                  state.fortifyUsed
                    ? <>Fortification complete.</>
                    : state.selectedFrom
                      ? <>Choose a friendly neighbor of <strong>{TERRITORIES[state.selectedFrom].name}</strong>.</>
                      : <>Optional: move armies between adjacent friendly lands.</>
                )}
              </div>
              <button className="ornate-button" onClick={advancePhase} disabled={!canAdvance()} style={{ width: "100%", marginTop: 8 }}>
                {advanceLabel[state.phase]}
              </button>
            </div>

            <div style={{ background: "rgba(244,228,193,0.65)", border: "1px solid #8b6f47", padding: "9px", fontSize: 11.5 }}>
              <div style={{ fontWeight: 700, color: "#3d2817", marginBottom: 4, letterSpacing: 1, fontSize: 11 }}>CONTINENT BONUSES</div>
              {Object.keys(CONTINENTS).map(c => {
                const ctrl = continentControl[c];
                return (
                  <div key={c} style={{ display: "flex", justifyContent: "space-between", color: "#6b4423", padding: "1px 0" }}>
                    <span>{CONTINENTS[c].name}</span>
                    <span>
                      +{CONTINENTS[c].bonus}
                      {ctrl.fullOwner && <span style={{ color: PLAYERS[ctrl.fullOwner].color, fontWeight: 700 }}> · {PLAYERS[ctrl.fullOwner].name}</span>}
                    </span>
                  </div>
                );
              })}
              <div style={{ marginTop: 6, paddingTop: 6, borderTop: "1px dashed #8b6f47", fontSize: 10.5, color: "#6b4423" }}>
                Next set trade: <strong>+{getSetBonus(state.setsTraded)}</strong> armies
              </div>
            </div>

            <div ref={logRef} style={{ background: "rgba(61,40,23,0.88)", color: "#f4e4c1", padding: "9px", fontSize: 11.5, height: "200px", overflowY: "auto", fontFamily: "'Cormorant Garamond', serif", lineHeight: 1.45, border: "1px solid #8b6f47" }}>
              {state.log.map((line, i) => <div key={i} className="log-entry" style={{ marginBottom: 2 }}>{line}</div>)}
            </div>
          </div>
        </div>

        {/* DICE OVERLAY */}
        {diceAnim && (
          <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", background: "rgba(61,40,23,0.96)", border: "3px double #f4d35e", padding: "18px 28px", color: "#f4e4c1", textAlign: "center", boxShadow: "0 10px 40px rgba(0,0,0,0.7)", zIndex: 10 }}>
            <div style={{ fontSize: 13, marginBottom: 9, fontStyle: "italic", color: "#f4d35e" }}>{diceAnim.fromName} → {diceAnim.toName}</div>
            <div style={{ display: "flex", gap: 26, justifyContent: "center" }}>
              <div>
                <div style={{ fontSize: 10, marginBottom: 5, letterSpacing: 1, color: "#e8a87c" }}>ATTACK</div>
                <div style={{ display: "flex", gap: 4 }}>
                  {diceAnim.attRolls.map((r, i) => (
                    <div key={i} className="dice-anim" style={{ width: 34, height: 34, background: "#a83232", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 700, border: "2px solid #f4d35e", animationDelay: `${i * 0.1}s` }}>{r}</div>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 10, marginBottom: 5, letterSpacing: 1, color: "#a8d5a2" }}>DEFEND</div>
                <div style={{ display: "flex", gap: 4 }}>
                  {diceAnim.defRolls.map((r, i) => (
                    <div key={i} className="dice-anim" style={{ width: 34, height: 34, background: "#2a5d8f", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 700, border: "2px solid #f4d35e", animationDelay: `${i * 0.1 + 0.2}s` }}>{r}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CARDS */}
        {showCards && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }} onClick={() => { setShowCards(false); setTradeMode(false); setSelectedCards([]); }}>
            <div onClick={e => e.stopPropagation()} style={{ background: "radial-gradient(ellipse, #f4e4c1, #c9b388)", border: "6px double #6b4423", padding: "22px 26px", maxWidth: 720, width: "92%", color: "#3d2817" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div style={{ fontFamily: "'Pirata One', cursive", fontSize: 28, letterSpacing: 2 }}>Your Territory Cards</div>
                <div style={{ fontSize: 12, fontStyle: "italic", color: "#6b4423" }}>Next set: <strong>+{getSetBonus(state.setsTraded)}</strong> armies</div>
              </div>
              {humanCards.length === 0 ? (
                <div style={{ fontStyle: "italic", color: "#6b4423", padding: "20px 0", textAlign: "center" }}>No cards yet — capture a territory to earn one.</div>
              ) : (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 8, marginBottom: 14 }}>
                    {humanCards.map((card, idx) => {
                      const sel = selectedCards.includes(idx);
                      return (
                        <div key={card.id} className={`card-tile ${sel ? "selected" : ""}`}
                          onClick={() => {
                            if (!tradeMode) return;
                            if (sel) setSelectedCards(selectedCards.filter(i => i !== idx));
                            else if (selectedCards.length < 3) setSelectedCards([...selectedCards, idx]);
                          }}
                          style={{ background: "linear-gradient(135deg, #f4e4c1, #d4b888)", border: "2px solid #6b4423", padding: "8px 6px", textAlign: "center" }}>
                          <div style={{ fontSize: 24, lineHeight: 1 }}>{CARD_SYMBOLS[card.type]}</div>
                          <div style={{ fontSize: 10, color: "#6b4423", textTransform: "uppercase", letterSpacing: 1, marginTop: 3 }}>{card.type}</div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: "#3d2817", marginTop: 4, lineHeight: 1.1 }}>{TERRITORIES[card.territoryId].name}</div>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ fontSize: 11.5, color: "#6b4423", fontStyle: "italic", marginBottom: 10 }}>
                    Trade 3 cards: 3 of a kind, OR 1 of each type.
                  </div>
                  {!tradeMode ? (
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="ornate-button" onClick={() => setTradeMode(true)} disabled={!isHumanTurn || state.phase !== "reinforce" || !humanSet}>
                        {humanSet ? "Trade a set" : "No valid set"}
                      </button>
                      <button className="ornate-button" onClick={() => setShowCards(false)}>Close</button>
                    </div>
                  ) : (
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="ornate-button" onClick={tradeSelectedCards} disabled={selectedCards.length !== 3}>Confirm Trade</button>
                      <button className="ornate-button" onClick={() => { setTradeMode(false); setSelectedCards([]); }}>Cancel</button>
                    </div>
                  )}
                </>
              )}
              {humanCards.length === 0 && (
                <button className="ornate-button" onClick={() => setShowCards(false)} style={{ marginTop: 8 }}>Close</button>
              )}
            </div>
          </div>
        )}

        {/* WINNER */}
        {winner && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 60 }}>
            <div style={{ background: "radial-gradient(ellipse, #f4e4c1, #c9b388)", border: "6px double #6b4423", padding: "40px 60px", textAlign: "center", maxWidth: 540 }}>
              <div style={{ fontFamily: "'Pirata One', cursive", fontSize: 52, color: "#3d2817", letterSpacing: 3 }}>
                {winner === "human" ? "Victory!" : "Defeat"}
              </div>
              <div style={{ color: "#6b4423", fontStyle: "italic", margin: "12px 0 22px", fontSize: 16 }}>
                {winner === "human"
                  ? "Earth is yours. The world's chronicles shall sing your name."
                  : `${PLAYERS[winner].name} has conquered Earth. The world has fallen.`}
              </div>
              <button className="ornate-button" onClick={restart} style={{ fontSize: 16 }}>Begin Anew</button>
            </div>
          </div>
        )}

        {/* RULES */}
        {showRules && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }} onClick={() => setShowRules(false)}>
            <div onClick={e => e.stopPropagation()} style={{ background: "radial-gradient(ellipse, #f4e4c1, #c9b388)", border: "6px double #6b4423", padding: "26px 34px", maxWidth: 640, maxHeight: "85vh", overflowY: "auto", color: "#3d2817", fontFamily: "'Cormorant Garamond', serif", lineHeight: 1.55 }}>
              <div style={{ fontFamily: "'Pirata One', cursive", fontSize: 30, letterSpacing: 2, marginBottom: 10 }}>How to Play</div>
              <p><strong>Goal:</strong> Conquer Earth.</p>

              <p style={{ marginTop: 10 }}><strong>Three phases each turn:</strong></p>
              <ol style={{ paddingLeft: 20, fontSize: 13.5 }}>
                <li><strong>Deploy Legions</strong> — Place reinforcements. Armies = max(3, territories/3) + continent bonuses + card trade-ins.</li>
                <li><strong>Wage War</strong> — Pick your territory (2+ armies), then click an adjacent enemy. Dice clash: highest pairs off, ties to defender. Capture by reducing to 0. Earn a card if you capture this turn.</li>
                <li><strong>Fortify</strong> — Optionally shift armies between two adjacent friendly lands.</li>
              </ol>

              <p style={{ marginTop: 12 }}><strong>Sea routes</strong> connect distant lands (dashed blue lines):</p>
              <ul style={{ paddingLeft: 18, fontSize: 12.5 }}>
                <li>Greenland ↔ Iceland (North Atlantic)</li>
                <li>Alaska ↔ Kamchatka (Bering Strait — across the world's edge!)</li>
                <li>Brazil ↔ North Africa (South Atlantic)</li>
                <li>Madagascar ↔ India (Indian Ocean)</li>
                <li>Siam ↔ Indonesia (Strait of Malacca)</li>
              </ul>

              <p style={{ marginTop: 12 }}><strong>Cards:</strong> ⚔ Infantry, 🐎 Cavalry, 💥 Artillery. Trade 3-of-a-kind or 1-of-each. Bonuses escalate: 4, 6, 8, 10, 12, 15, then +5 per set. Must trade with 5+ cards.</p>

              <div style={{ marginTop: 14, padding: 10, background: "rgba(107,68,35,0.12)", border: "1px dashed #8b6f47", fontSize: 13 }}>
                <strong>Your rivals:</strong>
                <ul style={{ marginTop: 6, paddingLeft: 18 }}>
                  <li><span style={{ color: PLAYERS.warlord.color, fontWeight: 700 }}>Warlord Krax</span> — aggressive, throws armies into any fight</li>
                  <li><span style={{ color: PLAYERS.shadow.color, fontWeight: 700 }}>Shadow Vex</span> — opportunistic, hunts the weak for cards</li>
                  <li><span style={{ color: PLAYERS.iron.color, fontWeight: 700 }}>Iron Queen Sela</span> — defensive, turtles in her continent</li>
                </ul>
              </div>

              <p style={{ marginTop: 12, fontSize: 12.5, fontStyle: "italic" }}>Continent bonuses: N.America +5, S.America +2, Europe +5, Africa +3, Asia +7 (the prize!), Oceania +2.</p>

              <button className="ornate-button" onClick={() => setShowRules(false)} style={{ marginTop: 14 }}>Close</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
