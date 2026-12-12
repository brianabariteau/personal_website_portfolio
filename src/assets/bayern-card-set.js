import { createFootballCardSet } from "./football-card-set.js";

// Shirt numbers are for the 2026–27 squad. Young Guns are 23 and under.
const BAYERN_PLAYERS = [
  { name: "Ismael Saibari", position: "M", shirt: 34, country: "Morocco" },
  { name: "Michael Olise", position: "F", shirt: 17, country: "France" },
  { name: "Luis Díaz", position: "F", shirt: 14, country: "Colombia", statsPage: "Luis_Díaz_(footballer,_born_1997)" },
  { name: "Harry Kane", position: "F", shirt: 9, country: "England" },
  { name: "Serge Gnabry", position: "F", shirt: 7, country: "Germany" },
  { name: "David Santos Daiber", position: "M", shirt: 47, country: "Portugal", young: true },
  { name: "Aleksandar Pavlović", position: "M", shirt: 45, country: "Germany", young: true },
  { name: "Lennart Karl", position: "M", shirt: 42, country: "Germany", young: true },
  { name: "Bara Sapoko Ndiaye", position: "M", shirt: 39, country: "Senegal", young: true },
  { name: "Konrad Laimer", position: "M", shirt: 27, country: "Austria" },
  { name: "Jamal Musiala", position: "M", shirt: 10, country: "Germany", young: true },
  { name: "Tom Bischof", position: "M", shirt: 8, country: "Germany", young: true },
  { name: "Joshua Kimmich", position: "M", shirt: 6, country: "Germany" },
  { name: "Josip Stanišić", position: "D", shirt: 44, country: "Croatia" },
  { name: "Sacha Boey", position: "D", shirt: 23, country: "France" },
  { name: "Hiroki Itō", position: "D", shirt: 21, country: "Japan", statsPage: "Hiroki_Itō_(footballer,_born_1999)" },
  { name: "Alphonso Davies", position: "D", shirt: 19, country: "Canada" },
  { name: "Nathaniel Brown", position: "D", shirt: 11, country: "Germany", young: true },
  { name: "Jonathan Tah", position: "D", shirt: 4, country: "Germany" },
  { name: "Minjae Kim", position: "D", shirt: 3, country: "South Korea", statsPage: "Kim_Min-jae_(footballer)" },
  { name: "Dayot Upamecano", position: "D", shirt: 2, country: "France" },
  { name: "Jonas Urbig", position: "G", shirt: 40, country: "Germany", young: true },
  { name: "Sven Ulreich", position: "G", shirt: 26, country: "Germany" },
  { name: "Manuel Neuer", position: "G", shirt: 1, country: "Germany" },
];

const bayernFavourites = [
  "michael-olise", "harry-kane", "aleksandar-pavlovic", "lennart-karl", "jamal-musiala",
  "tom-bischof", "joshua-kimmich", "alphonso-davies", "manuel-neuer", "josip-stanisic",
];

const bayernSpecials = [
  {
    slug: "bayern-crest", name: "FC Bayern Munich Crest", position: "Club crest", edition: "Club Crest", crest: true,
    note: "The blue and white diamonds at the centre come from the Bavarian flag. The red ring carries the club’s German name, FC Bayern München.",
    url: "https://fcbayern.com/store/en-zz/i/logo",
    sourceLabel: "Bayern crest history",
  },
  {
    slug: "allianz-arena-berni", name: "Allianz Arena & Berni", position: "Stadium & mascot", edition: "Club Special",
    note: "The Allianz Arena opened in 2005. Its diamond-shaped panels glow red for Bayern home matches. Berni, the club’s brown bear mascot, greets fans on matchdays.",
    url: "https://allianz-arena.com/en/arena/facts/history/the-history-of-the-allianz-arena",
    sourceLabel: "Allianz Arena history",
  },
];

export const BAYERN_CARD_SET = createFootballCardSet({
  id: "bayern",
  team: "FC Bayern Munich",
  shortName: "Bayern Munich",
  code: "BAY",
  profileUrl: player => "https://www.bundesliga.com/en/player/" + player,
  profileLabel: "Bundesliga player profile",
  specialNote: "Club Specials feature the Bayern crest and Allianz Arena with Berni.",
}, BAYERN_PLAYERS, bayernFavourites, bayernSpecials);
