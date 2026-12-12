import { firstTeamCareer, seasons } from "./football-card-careers.js";

// Competitive first-team appearances count, including the June 2025 Club World Cup
// in the 2024–25 season. Top-flight seasons require a league appearance.
export const BAYERN_CAREER_DATE = "Dec 9, 2026";

const bayernSeniorClubs = {
  "ismael-saibari": [
    ["PSV Eindhoven", [...seasons(2020), ...seasons(2022, 2025)]],
    ["Bayern Munich", seasons(2026)],
  ],
  "michael-olise": [
    ["Reading", seasons(2018, 2020), []],
    ["Crystal Palace", seasons(2021, 2023)],
    ["Bayern Munich", seasons(2024, 2026)],
  ],
  "luis-diaz": [
    ["Barranquilla", ["2016", "2017"], []],
    ["Atlético Junior", ["2017", "2018", "2019"]],
    ["Porto", seasons(2019, 2021)],
    ["Liverpool", seasons(2021, 2024)],
    ["Bayern Munich", seasons(2025, 2026)],
  ],
  "harry-kane": [
    ["Leyton Orient (loan)", seasons(2010), []],
    ["Tottenham Hotspur", seasons(2011, 2022), seasons(2012, 2022)],
    ["Millwall (loan)", seasons(2011), []],
    ["Norwich City (loan)", seasons(2012)],
    ["Leicester City (loan)", seasons(2012), []],
    ["Bayern Munich", seasons(2023, 2026)],
  ],
  "serge-gnabry": [
    ["Arsenal", seasons(2012, 2013)],
    ["West Brom (loan)", seasons(2015)],
    ["Werder Bremen", seasons(2016)],
    ["Hoffenheim (loan)", seasons(2017)],
    ["Bayern Munich", seasons(2018, 2026)],
  ],
  "konrad-laimer": [
    ["FC Liefering", seasons(2013, 2015), []],
    ["Red Bull Salzburg", seasons(2014, 2016)],
    ["RB Leipzig", seasons(2017, 2022)],
    ["Bayern Munich", seasons(2023, 2026)],
  ],
  "joshua-kimmich": [
    ["RB Leipzig", seasons(2013, 2014), []],
    ["Bayern Munich", seasons(2015, 2026)],
  ],
  "josip-stanisic": [
    ["Bayern Munich", [...seasons(2020, 2022), ...seasons(2024, 2026)]],
    ["Bayer Leverkusen (loan)", seasons(2023)],
  ],
  "sacha-boey": [
    ["Rennes", seasons(2018, 2020)],
    ["Dijon (loan)", seasons(2020)],
    ["Galatasaray", [...seasons(2021, 2023), ...seasons(2025)]],
    ["Bayern Munich", seasons(2023, 2026)],
  ],
  "hiroki-ito": [
    ["Júbilo Iwata", ["2018", "2020", "2021"], ["2018"]],
    ["Nagoya Grampus (loan)", ["2019"]],
    ["VfB Stuttgart", seasons(2021, 2023)],
    ["Bayern Munich", seasons(2024, 2026)],
  ],
  "alphonso-davies": [
    ["Vancouver Whitecaps", ["2016", "2017", "2018"]],
    ["Bayern Munich", seasons(2018, 2026)],
  ],
  "jonathan-tah": [
    ["Hamburger SV", seasons(2013)],
    ["Fortuna Düsseldorf (loan)", seasons(2014), []],
    ["Bayer Leverkusen", seasons(2015, 2024)],
    ["Bayern Munich", seasons(2024, 2026), seasons(2025, 2026)],
  ],
  "minjae-kim": [
    ["Gyeongju KHNP", ["2016"], []],
    ["Jeonbuk Hyundai Motors", ["2017", "2018"]],
    ["Beijing Guoan", ["2019", "2020", "2021"]],
    ["Fenerbahçe", seasons(2021)],
    ["Napoli", seasons(2022)],
    ["Bayern Munich", seasons(2023, 2026)],
  ],
  "dayot-upamecano": [
    ["FC Liefering", seasons(2015), []],
    ["Red Bull Salzburg", seasons(2015, 2016)],
    ["RB Leipzig", seasons(2016, 2020)],
    ["Bayern Munich", seasons(2021, 2026)],
  ],
  "sven-ulreich": [
    ["VfB Stuttgart", [...seasons(2007), ...seasons(2009, 2014)]],
    ["Bayern Munich", [...seasons(2015, 2019), ...seasons(2021, 2026)]],
    ["Hamburger SV", seasons(2020), []],
  ],
  "manuel-neuer": [
    ["Schalke 04", seasons(2006, 2010)],
    ["Bayern Munich", seasons(2011, 2026)],
  ],
};

const bayernAcademyCareers = {
  "david-santos-daiber": [seasons(2025, 2026), "Started at TSV Milbertshofen and joined Bayern’s academy in 2016. He progressed through the youth teams and represented Portugal at youth level."],
  "aleksandar-pavlovic": [seasons(2023, 2026), "Moved from SC Fürstenfeldbruck to Bayern’s academy at seven in 2011. He worked through the youth sides and Bayern II before his senior debut."],
  "lennart-karl": [seasons(2024, 2026), "Played for Viktoria Aschaffenburg and Eintracht Frankfurt before joining Bayern’s academy in 2022. He made his senior debut at the 2025 Club World Cup."],
  "bara-sapoko-ndiaye": [seasons(2025, 2026), "Developed in Thiès and with Senegal Elite Stars before joining the Gambinos Stars academy in The Gambia. His first move to Bayern was on loan."],
  "jamal-musiala": [seasons(2019, 2026), "Started at TSV Lehnerz, then developed at Southampton and Chelsea. He joined Bayern’s academy in 2019 and made his Bundesliga debut at 17."],
  "tom-bischof": [seasons(2024, 2026), "Joined Hoffenheim’s academy from TSV Amorbach at ten. He debuted in the Bundesliga at 16 before moving to Bayern in 2025."],
  "nathaniel-brown": [seasons(2026), "Started at TSV Kümmersbruck and progressed through Jahn Regensburg and Nürnberg’s academies. He made his senior breakthrough at Nürnberg."],
  "jonas-urbig": [seasons(2024, 2026), "Joined 1. FC Köln’s academy in 2012. He played for its reserves and gained senior experience on loan at Jahn Regensburg and Greuther Fürth."],
};

export function bayernCareer(player) {
  const clubs = bayernSeniorClubs[player];
  if (clubs) return firstTeamCareer("Bayern Munich", clubs);
  const [firstTeam, academy] = bayernAcademyCareers[player];
  return { firstTeam, academy };
}
