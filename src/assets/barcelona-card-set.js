import { createFootballCardSet } from "./football-card-set.js";

// First-team shirt numbers and the 23-and-under cutoff are for this edition.
const BARCELONA_PLAYERS = [
  { name: "Gabriel Jesus", position: "F", shirt: 9, country: "Brazil" },
  { name: "Lamine Yamal", position: "F", shirt: 10, country: "Spain", young: true },
  { name: "Raphinha", position: "F", shirt: 11, country: "Brazil" },
  { name: "Karim Adeyemi", position: "F", shirt: 14, country: "Germany" },
  { name: "Anthony Gordon", position: "F", shirt: 17, country: "England", statsPage: "Anthony_Gordon_(footballer)" },
  { name: "Roony Bardghji", position: "F", shirt: 19, country: "Sweden", young: true },
  { name: "Jesse Bisiwu", position: "F", shirt: 27, country: "Belgium", young: true },
  { name: "Hamza Abdelkarim", position: "F", shirt: 29, country: "Egypt", young: true },
  { name: "Brian Fariñas", position: "M", shirt: 4, country: "Spain", young: true },
  { name: "Gavi", position: "M", shirt: 6, country: "Spain", young: true },
  { name: "Fermín López", position: "M", shirt: 7, country: "Spain", young: true },
  { name: "Pedri", position: "M", shirt: 8, country: "Spain" },
  { name: "Rodrigo Hernández", position: "M", shirt: 16, country: "Spain", statsPage: "Rodri_(footballer,_born_1996)" },
  { name: "Dani Olmo", position: "M", shirt: 20, country: "Spain" },
  { name: "Frenkie de Jong", position: "M", shirt: 21, country: "Netherlands" },
  { name: "Marc Bernal", position: "M", shirt: 22, country: "Spain", young: true },
  { name: "João Cancelo", position: "D", shirt: 2, country: "Portugal" },
  { name: "Alejandro Balde", position: "D", shirt: 3, country: "Spain", young: true },
  { name: "Pau Cubarsí", position: "D", shirt: 5, country: "Spain", young: true },
  { name: "Xavi Espart", position: "D", shirt: 12, country: "Spain", young: true },
  { name: "Andreas Christensen", position: "D", shirt: 15, country: "Denmark" },
  { name: "Gerard Martín", position: "D", shirt: 18, country: "Spain", statsPage: "Gerard_Martín_(footballer)" },
  { name: "Jules Koundé", position: "D", shirt: 23, country: "France" },
  { name: "Eric García", position: "D", shirt: 24, country: "Spain", statsPage: "Eric_Garcia_(footballer,_born_2001)" },
  { name: "Joan García", position: "G", shirt: 1, country: "Spain" },
  { name: "Wojciech Szczęsny", position: "G", shirt: 13, country: "Poland" },
  { name: "Dominik Livaković", position: "G", shirt: 25, country: "Croatia" },
];

const barcelonaFavourites = [
  "pedri", "gavi", "roony-bardghji", "wojciech-szczesny", "raphinha", "fermin-lopez",
  "pau-cubarsi", "joao-cancelo", "marc-bernal", "joan-garcia",
];

const barcelonaSpecials = [
  {
    slug: "barcelona-crest", name: "FC Barcelona Crest", position: "Club crest", edition: "Club Crest", crest: true,
    note: "The crest combines Saint George’s Cross and the Catalan flag above Barça’s blue and garnet stripes and a football.",
    url: "https://www.fcbarcelona.com/en/club/identity/the-crest",
    sourceLabel: "About the Barça crest",
  },
  {
    slug: "camp-nou-cat", name: "Camp Nou & CAT", position: "Stadium & mascot", edition: "Club Special",
    note: "Camp Nou opened in 1957. CAT, a Catalan wildcat whose ears echo the Barça crest, debuted at the club’s 125th anniversary in 2024.",
    url: "https://www.fcbarcelona.com/en/cat-culer",
    sourceLabel: "Meet CAT",
  },
];

export const BARCELONA_CARD_SET = createFootballCardSet({
  id: "barcelona",
  team: "FC Barcelona",
  shortName: "Barcelona",
  code: "BAR",
  profileUrl: () => "https://www.fcbarcelona.com/en/football/first-team/squad",
  profileLabel: "FC Barcelona squad",
  specialNote: "Club Specials feature the Barça crest and Camp Nou with CAT.",
}, BARCELONA_PLAYERS, barcelonaFavourites, barcelonaSpecials);
