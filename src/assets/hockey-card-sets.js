export const HOCKEY_CARD_SERIES = {
  base: { name: "Base", odds: 70, prefix: "" },
  veteran: { name: "Veteran", odds: 13, prefix: "V" },
  young: { name: "Young Guns", odds: 12, prefix: "YG" },
  illustrated: { name: "Illustration Foil", odds: 5, prefix: "IF" },
};

export const CARDS_PER_PACK = 3;
const SERIES_KEYS = Object.keys(HOCKEY_CARD_SERIES);
const CARD_POSITIONS = { F: "Forward", D: "Defence", G: "Goaltender" };
const DOBES_VETERAN_CARD = "veteran-jakub-dobes";
const DOBES_YOUNG_GUN_CARD = "young-jakub-dobes";

// Young Guns are generally 23 and under. Dobeš qualifies based on recent rookie eligibility.
const HOCKEY_CARD_ROSTERS = [
  {
    id: "canadiens", city: "Montréal", team: "Canadiens", code: "MTL",
    players: [
      ["Josh Anderson", "F"],
      ["Owen Beck", "F", true],
      ["Zachary Bolduc", "F", true],
      ["Cole Caufield", "F"],
      ["Phillip Danault", "F"],
      ["Ivan Demidov", "F", true],
      ["Jake Evans", "F"],
      ["Oliver Kapanen", "F", true],
      ["Chris Kreider", "F"],
      ["Dylan Larkin", "F"],
      ["Alex Newhook", "F"],
      ["Juraj Slafkovský", "F", true],
      ["Nick Suzuki", "F"],
      ["Alexandre Texier", "F"],
      ["Florian Xhekaj", "F", true],
      ["Alexandre Carrier", "D"],
      ["Noah Dobson", "D"],
      ["Adam Engström", "D", true],
      ["Kaiden Guhle", "D"],
      ["Lane Hutson", "D", true],
      ["Mike Matheson", "D"],
      ["David Reinbacher", "D", true],
      ["Arber Xhekaj", "D"],
      ["Jakub Dobeš", "G"],
      ["Jacob Fowler", "G", true],
    ],
    illustrations: [
      "Cole Caufield", "Nick Suzuki", "Juraj Slafkovský", "Lane Hutson", "Ivan Demidov",
      "Arber Xhekaj", "Jakub Dobeš", "Jacob Fowler", "Oliver Kapanen", "Kaiden Guhle",
    ],
  },
  {
    id: "sharks", city: "San Jose", team: "Sharks", code: "SJS",
    players: [
      ["Macklin Celebrini", "F", true],
      ["Igor Chernyshov", "F", true],
      ["Ty Dellandrea", "F"],
      ["Adam Gaudette", "F"],
      ["Barclay Goodrow", "F"],
      ["Collin Graf", "F"],
      ["Mason Marchment", "F"],
      ["Michael Misa", "F", true],
      ["Zack Ostapchuk", "F", true],
      ["Kiefer Sherwood", "F"],
      ["Will Smith", "F", true],
      ["Ivar Stenberg", "F", true],
      ["Tyler Toffoli", "F"],
      ["Alexander Wennberg", "F"],
      ["Nolan Allan", "D", true],
      ["Luca Cagnoni", "D", true],
      ["Sam Dickinson", "D", true],
      ["Michael Kesselring", "D"],
      ["Darnell Nurse", "D"],
      ["Dmitry Orlov", "D"],
      ["Jacob Trouba", "D"],
      ["Yaroslav Askarov", "G"],
      ["Alex Nedeljkovic", "G"],
    ],
    illustrations: [
      "Macklin Celebrini", "Igor Chernyshov", "Michael Misa", "Kiefer Sherwood", "Will Smith",
      "Ivar Stenberg", "Luca Cagnoni", "Sam Dickinson", "Yaroslav Askarov", "Tyler Toffoli",
    ],
  },
];

export const HOCKEY_CARD_SETS = HOCKEY_CARD_ROSTERS.map(({ id, city, team, code, players, illustrations }) => {
  const roster = players.map(([name, position, young]) => ({
    name, position: CARD_POSITIONS[position], young,
    slug: name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]+/g, "-"),
  }));
  // Append Dobeš to Young Guns to preserve the existing card numbers.
  const dobes = roster.find(player => player.slug === "jakub-dobes");
  const young = roster.filter(player => player.young);
  if (dobes) young.push(dobes);
  const members = {
    base: roster,
    veteran: roster.filter(player => !player.young && player !== dobes),
    young,
    illustrated: illustrations.map(name => roster.find(player => player.name === name)),
  };
  const series = Object.fromEntries(SERIES_KEYS.map(key => [key, members[key].map((player, index) => ({
    id: key + "-" + player.slug,
    player: player.slug,
    name: player.name,
    position: player.position,
    number: [code, HOCKEY_CARD_SERIES[key].prefix, String(index + 1).padStart(2, "0")].filter(Boolean).join("-"),
    series: key,
    index,
  }))]));
  const cards = Object.values(series).flat();
  return {
    id, city, team, code, label: city + " " + team, sport: "hockey",
    seriesInfo: HOCKEY_CARD_SERIES, series, cards, byId: new Map(cards.map(card => [card.id, card])),
  };
});

function restoreTeamCollection(set, saved) {
  const binder = Object.fromEntries(set.cards.map(({ id }) => {
    const count = saved?.binder?.[id] ??
      (id === DOBES_YOUNG_GUN_CARD ? saved?.binder?.[DOBES_VETERAN_CARD] : undefined);
    return [id, Number.isSafeInteger(count) && count > 0 ? count : 0];
  }));
  const savedPack = Array.isArray(saved?.pack) && saved.pack.length === CARDS_PER_PACK
    ? saved.pack.map(card => card?.id === DOBES_VETERAN_CARD ? { ...card, id: DOBES_YOUNG_GUN_CARD } : card)
    : [];
  const validPack = savedPack.length === CARDS_PER_PACK &&
    savedPack.every(card => set.byId.has(card?.id)) &&
    new Set(savedPack.map(card => card.id)).size === CARDS_PER_PACK;
  const pack = validPack ? savedPack.map(({ id, revealed, filed }) => ({
    id, revealed: revealed === true || filed === true, filed: filed === true && binder[id] > 0,
  })) : [];
  return { binder, pack };
}

function filePull(team, card) {
  team.binder[card.id] += 1;
  card.revealed = true;
  card.filed = true;
}

export function createHockeyCardCollection(saved, random = Math.random) {
  return createCardCollection(HOCKEY_CARD_SETS, saved, random);
}

export function createCardCollection(cardSets, saved, random = Math.random) {
  const sets = new Map(cardSets.map(set => [set.id, set]));
  const state = {
    selected: sets.has(saved?.selected) ? saved.selected : cardSets[0].id,
    sets: Object.fromEntries(cardSets.map(set => [set.id, restoreTeamCollection(set, saved?.sets?.[set.id])])),
  };
  const current = () => state.sets[state.selected];

  return {
    state,
    current,
    activeSet() { return sets.get(state.selected); },
    select(setId) {
      if (!sets.has(setId) || state.selected === setId) return false;
      state.selected = setId;
      return true;
    },
    openPack() {
      const team = current();
      if (team.pack.some(card => !card.filed)) return false;
      const set = sets.get(state.selected);
      const base = [...set.series.base];
      const take = pool => pool.splice(Math.floor(random() * pool.length), 1)[0];
      const cards = [take(base), take(base)];
      let roll = random() * 100;
      const insert = Object.keys(set.seriesInfo).find(key => (roll -= set.seriesInfo[key].odds) < 0) ?? "base";
      cards.push(take(insert === "base" ? base : [...set.series[insert]]));
      team.pack = cards.map(({ id }) => ({ id, revealed: false, filed: false }));
      return true;
    },
    reveal(index) {
      const card = current().pack[index];
      if (!card || card.revealed) return false;
      card.revealed = true;
      return true;
    },
    file(index, sleeve) {
      const team = current();
      const card = team.pack[index];
      if (!card?.revealed || card.filed || card.id !== sleeve) return false;
      filePull(team, card);
      return true;
    },
    filePack() {
      const team = current();
      const filed = [];
      for (const card of team.pack) {
        if (card.filed) continue;
        filePull(team, card);
        filed.push(card.id);
      }
      return filed;
    },
  };
}
