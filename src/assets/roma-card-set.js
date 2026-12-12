import { createFootballCardSet } from "./football-card-set.js";

// Shirt numbers are for the 2026–27 squad. Young Guns are 23 and under.
const ROMA_PLAYERS = [
  { name: "Santiago Castro", position: "F", shirt: 9, country: "Argentina", young: true },
  { name: "Donyell Malen", position: "F", shirt: 14, country: "Netherlands" },
  { name: "Matías Soulé", position: "F", shirt: 18, country: "Argentina", young: true },
  { name: "Paulo Dybala", position: "F", shirt: 21, country: "Argentina" },
  { name: "Antonio Arena", position: "F", shirt: 68, country: "Italy", young: true },
  { name: "Bryan Cristante", position: "M", shirt: 4, country: "Italy" },
  { name: "Lorenzo Pellegrini", position: "M", shirt: 7, country: "Italy" },
  { name: "Marten de Roon", position: "M", shirt: 15, country: "Netherlands" },
  { name: "Manu Koné", position: "M", shirt: 17, country: "France" },
  { name: "Niccolò Pisilli", position: "M", shirt: 61, country: "Italy", young: true },
  { name: "Rodrigo Mora", position: "M", shirt: 86, country: "Portugal", young: true },
  { name: "Devyne Rensch", position: "D", shirt: 2, country: "Netherlands", young: true },
  { name: "Konstantinos Koulierakis", position: "D", shirt: 3, country: "Greece", young: true },
  { name: "Evan Ndicka", position: "D", shirt: 5, country: "Côte d’Ivoire" },
  { name: "Nahuel Molina", position: "D", shirt: 20, country: "Argentina" },
  { name: "Mario Hermoso", position: "D", shirt: 22, country: "Spain" },
  { name: "Gianluca Mancini", position: "D", shirt: 23, country: "Italy" },
  { name: "Leonardo Balerdi", position: "D", shirt: 26, country: "Argentina" },
  { name: "Wesley", position: "D", shirt: 43, country: "Brazil", young: true },
  { name: "Emanuele Lulli", position: "D", shirt: 77, country: "Italy", young: true },
  { name: "Daniele Ghilardi", position: "D", shirt: 87, country: "Italy", young: true },
  { name: "Devis Vásquez", position: "G", shirt: 32, country: "Colombia" },
  { name: "Giorgio De Marzi", position: "G", shirt: 70, country: "United States", young: true },
  { name: "Pierluigi Gollini", position: "G", shirt: 95, country: "Italy" },
  { name: "Mile Svilar", position: "G", shirt: 99, country: "Serbia" },
];

const romaFavourites = [
  "donyell-malen", "paulo-dybala", "lorenzo-pellegrini", "niccolo-pisilli", "rodrigo-mora",
  "wesley", "bryan-cristante", "matias-soule", "mile-svilar",
];

const romaSpecials = [
  {
    slug: "roma-crest", name: "AS Roma Crest", position: "Club crest", edition: "Club Crest", crest: true,
    note: "The Capitoline she-wolf and the twins Romulus and Remus recall Rome’s founding legend. The shield carries the city’s colours and Roma’s founding year, 1927.",
    url: "https://www.asroma.com/en/club/history/",
    sourceLabel: "AS Roma club history",
  },
  {
    slug: "stadio-olimpico-mascots", name: "Stadio Olimpico with Romolo & Romina", position: "Stadium & mascots", edition: "Club Special",
    note: "Roma has played at the Stadio Olimpico since 1953. Fans chose the name Romina when she joined Romolo as the club’s second wolf mascot in 2023.",
    url: "https://www.asroma.com/en/news/68055/a-big-welcome-to-our-new-mascot-romina",
    sourceLabel: "Meet Romina",
  },
];

export const ROMA_CARD_SET = createFootballCardSet({
  id: "roma",
  team: "AS Roma",
  shortName: "Roma",
  code: "ROM",
  profileUrl: player => "https://www.asroma.com/en/teams/men/" + player,
  specialNote: "Club Specials feature the Roma crest and Stadio Olimpico with Romolo and Romina.",
}, ROMA_PLAYERS, romaFavourites, romaSpecials);
