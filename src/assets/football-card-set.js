const FOOTBALL_CARD_SERIES = {
  base: { name: "Base", odds: 70, prefix: "" },
  veteran: { name: "Veteran", odds: 12, prefix: "V" },
  young: { name: "Young Guns", odds: 11, prefix: "YG" },
  illustrated: { name: "Illustration Foil", odds: 5, prefix: "IF" },
  special: { name: "Club Specials", odds: 2, prefix: "SP" },
};

const FOOTBALL_POSITIONS = { F: "Forward", M: "Midfielder", D: "Defender", G: "Goalkeeper" };

export function createFootballCardSet(club, roster, foilPlayers, specials) {
  const players = roster.map(player => ({
    ...player,
    position: FOOTBALL_POSITIONS[player.position],
    slug: player.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]+/g, "-"),
  }));
  const bySlug = new Map(players.map(player => [player.slug, player]));
  const members = {
    base: players,
    veteran: players.filter(player => !player.young),
    young: players.filter(player => player.young),
    illustrated: foilPlayers.map(slug => bySlug.get(slug)),
    special: specials,
  };
  const series = Object.fromEntries(Object.entries(members).map(([key, entries]) => [
    key, entries.map(({ slug, young, ...details }, index) => ({
      ...details,
      id: key + "-" + slug,
      player: slug,
      number: [club.code, FOOTBALL_CARD_SERIES[key].prefix, String(index + 1).padStart(2, "0")].filter(Boolean).join("-"),
      series: key,
      index,
    })),
  ]));
  const cards = Object.values(series).flat();
  return {
    ...club,
    city: "European football",
    label: club.team,
    sport: "football",
    seriesInfo: FOOTBALL_CARD_SERIES,
    series,
    cards,
    byId: new Map(cards.map(card => [card.id, card])),
  };
}

// Liverpool squad numbers and the 23-and-under cutoff are for this edition.
const LIVERPOOL_PLAYERS = [
  { name: "Alexander Isak", position: "F", shirt: 9, country: "Sweden" },
  { name: "Federico Chiesa", position: "F", shirt: 14, country: "Italy" },
  { name: "Cody Gakpo", position: "F", shirt: 18, country: "Netherlands" },
  { name: "Hugo Ekitiké", position: "F", shirt: 22, country: "France" },
  { name: "Víctor Muñoz", position: "F", shirt: 23, country: "Spain", young: true },
  { name: "Bradley Barcola", position: "F", shirt: 29, country: "France" },
  { name: "Lewis Koumas", position: "F", shirt: 67, country: "Wales", young: true },
  { name: "Rio Ngumoha", position: "F", shirt: 73, country: "England", young: true },
  { name: "Jayden Danns", position: "F", shirt: 76, country: "England", young: true },
  { name: "Wataru Endo", position: "M", shirt: 3, country: "Japan" },
  { name: "Florian Wirtz", position: "M", shirt: 7, country: "Germany", young: true },
  { name: "Dominik Szoboszlai", position: "M", shirt: 8, country: "Hungary" },
  { name: "Alexis Mac Allister", position: "M", shirt: 10, country: "Argentina" },
  { name: "Ryan Gravenberch", position: "M", shirt: 38, country: "Netherlands" },
  { name: "Trey Nyoni", position: "M", shirt: 42, country: "England", young: true },
  { name: "James McConnell", position: "M", shirt: 53, country: "England", young: true },
  { name: "Joe Gomez", position: "D", shirt: 2, country: "England" },
  { name: "Virgil van Dijk", position: "D", shirt: 4, country: "Netherlands" },
  { name: "Jérémy Jacquet", position: "D", shirt: 5, country: "France", young: true },
  { name: "Milos Kerkez", position: "D", shirt: 6, country: "Hungary", young: true },
  { name: "Conor Bradley", position: "D", shirt: 12, country: "Northern Ireland", young: true },
  { name: "Giovanni Leoni", position: "D", shirt: 15, country: "Italy", young: true },
  { name: "Kostas Tsimikas", position: "D", shirt: 21, country: "Greece" },
  { name: "Jeremie Frimpong", position: "D", shirt: 30, country: "Netherlands" },
  { name: "Ronald Araújo", position: "D", shirt: 33, country: "Uruguay" },
  { name: "Luke Chambers", position: "D", shirt: 44, country: "England", young: true },
  { name: "Alisson Becker", position: "G", shirt: 1, country: "Brazil" },
  { name: "Giorgi Mamardashvili", position: "G", shirt: 25, country: "Georgia" },
  { name: "Freddie Woodman", position: "G", shirt: 28, country: "England" },
  { name: "Vítězslav Jaroš", position: "G", shirt: 56, country: "Czechia" },
  { name: "Harvey Davies", position: "G", shirt: 95, country: "England", young: true },
];

const favourites = [
  "federico-chiesa", "bradley-barcola", "wataru-endo", "florian-wirtz", "dominik-szoboszlai",
  "alexis-mac-allister", "ryan-gravenberch", "virgil-van-dijk", "kostas-tsimikas", "ronald-araujo", "alisson-becker",
];

const liverpoolSpecials = [
    {
      slug: "diogo-jota", name: "Diogo Jota", position: "Forever 20",
      edition: "Tribute Foil",
      note: "He scored 65 goals in 182 Liverpool appearances. The club retired No. 20 in his honour. Remembered alongside his brother, André Silva.",
      url: "https://www.liverpoolfc.com/news/liverpool-fc-unveils-poignant-memorial-diogo-jota-and-andre-silva",
      sourceLabel: "Forever 20 memorial",
    },
    {
      slug: "liverpool-crest", name: "Liverpool FC Crest", position: "Liver Bird", edition: "Club Crest", crest: true,
      note: "Liverpool’s Liver Bird has appeared on the club’s shirts since 1950. It also represents the club across its digital platforms.",
      url: "https://www.liverpoolfc.com/news/liverpool-fc-use-liver-bird-across-digital-platforms",
      sourceLabel: "About the Liver Bird",
    },
    {
      slug: "anfield-mighty-red", name: "Anfield & Mighty Red", position: "Stadium & mascot", edition: "Club Special",
      note: "Anfield has been Liverpool’s home since 1892. Mighty Red, the club’s Liver Bird mascot, made his debut in 2012.",
      url: "https://www.liverpoolfc.com/news/meet-mighty-red-summer-lfc-stadium-tour",
      sourceLabel: "Meet Mighty Red at Anfield",
    },
];

export const LIVERPOOL_CARD_SET = createFootballCardSet({
  id: "liverpool",
  team: "Liverpool FC",
  shortName: "Liverpool",
  code: "LIV",
  profileUrl: player => "https://www.liverpoolfc.com/teams/mens-team/" + player,
  specialNote: "Club Specials include the Diogo Jota tribute, Liverpool crest, and Anfield with Mighty Red.",
}, LIVERPOOL_PLAYERS, favourites, liverpoolSpecials);
