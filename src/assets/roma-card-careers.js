import { firstTeamCareer, seasons } from "./football-card-careers.js";

// Competitive appearances count towards Roma seasons. Top-flight totals
// count only seasons with an appearance in a country's highest league.
export const ROMA_CAREER_DATE = "Dec 9, 2026";

const romaSeniorClubs = {
  "donyell-malen": [
    ["PSV Eindhoven", seasons(2017, 2020)],
    ["Borussia Dortmund", seasons(2021, 2024)],
    ["Aston Villa", seasons(2024, 2025)],
    ["Roma", seasons(2025, 2026)],
  ],
  "paulo-dybala": [
    ["Instituto", seasons(2011), []],
    ["Palermo", seasons(2012, 2014), [...seasons(2012), ...seasons(2014)]],
    ["Juventus", seasons(2015, 2021)],
    ["Roma", seasons(2022, 2026)],
  ],
  "bryan-cristante": [
    ["AC Milan", [...seasons(2011), ...seasons(2013)], seasons(2013)],
    ["Benfica", seasons(2014, 2015)],
    ["Palermo (loan)", seasons(2015)],
    ["Pescara (loan)", seasons(2016)],
    ["Atalanta (loan)", seasons(2016, 2017)],
    ["Roma", seasons(2018, 2026)],
  ],
  "lorenzo-pellegrini": [
    ["Roma", [...seasons(2014), ...seasons(2017, 2026)]],
    ["Sassuolo", seasons(2015, 2016)],
  ],
  "marten-de-roon": [
    ["Sparta Rotterdam", seasons(2009, 2011), seasons(2009)],
    ["Heerenveen", seasons(2012, 2014)],
    ["Atalanta", [...seasons(2015), ...seasons(2017, 2025)]],
    ["Middlesbrough", seasons(2016, 2017), seasons(2016)],
    ["Roma", seasons(2026)],
  ],
  "manu-kone": [
    ["Toulouse", seasons(2018, 2020), seasons(2018, 2019)],
    ["Borussia Mönchengladbach", seasons(2021, 2024), seasons(2021, 2023)],
    ["Roma", seasons(2024, 2026)],
  ],
  "evan-ndicka": [
    ["Auxerre", seasons(2016, 2017), []],
    ["Eintracht Frankfurt", seasons(2018, 2022)],
    ["Roma", seasons(2023, 2026)],
  ],
  "nahuel-molina": [
    ["Boca Juniors", seasons(2016)],
    ["Defensa y Justicia (loan)", seasons(2017, 2018)],
    ["Rosario Central (loan)", seasons(2018, 2019)],
    ["Udinese", seasons(2020, 2021)],
    ["Atlético Madrid", seasons(2022, 2025)],
    ["Roma", seasons(2026)],
  ],
  "mario-hermoso": [
    ["Real Valladolid (loan)", seasons(2015), []],
    ["Espanyol", seasons(2017, 2018)],
    ["Atlético Madrid", seasons(2019, 2023)],
    ["Roma", seasons(2024, 2026)],
    ["Bayer Leverkusen (loan)", seasons(2024)],
  ],
  "gianluca-mancini": [
    ["Perugia", seasons(2015, 2016), []],
    ["Atalanta", seasons(2017, 2018)],
    ["Roma", seasons(2019, 2026)],
  ],
  "leonardo-balerdi": [
    ["Boca Juniors", seasons(2018)],
    ["Borussia Dortmund", seasons(2019)],
    ["Marseille", seasons(2020, 2025)],
    ["Roma (loan)", seasons(2026)],
  ],
  "devis-vasquez": [
    ["Guaraní", ["2021", "2022"]],
    ["Sheffield Wednesday (loan)", seasons(2023), []],
    ["Ascoli (loan)", seasons(2023), []],
    ["Empoli (loan)", seasons(2024)],
    ["Beşiktaş (loan)", seasons(2025)],
    ["Roma", seasons(2026)],
  ],
  "pierluigi-gollini": [
    ["Hellas Verona", seasons(2014, 2015)],
    ["Aston Villa", seasons(2016), []],
    ["Atalanta", seasons(2016, 2020)],
    ["Tottenham Hotspur (loan)", seasons(2021), []],
    ["Fiorentina (loan)", seasons(2022)],
    ["Napoli (loan)", seasons(2022, 2023)],
    ["Genoa (loan)", seasons(2024)],
    ["Roma", seasons(2025, 2026), seasons(2026)],
  ],
  "mile-svilar": [
    ["Benfica", seasons(2017, 2020)],
    ["Roma", seasons(2022, 2026)],
  ],
};

const romaAcademyCareers = {
  "santiago-castro": [seasons(2026), "Joined Vélez Sarsfield’s academy as a child and made his senior debut at 16. He played for Argentina at youth level."],
  "matias-soule": [seasons(2024, 2026), "Started at Kimberley in Mar del Plata and developed at Vélez Sarsfield before joining Juventus’s youth setup in 2020."],
  "antonio-arena": [seasons(2025), "Grew up playing at M&U Football Academy and Western Sydney Wanderers before moving to Pescara. He joined Roma in 2025 and represented Italy at youth level."],
  "niccolo-pisilli": [seasons(2022, 2026), "Started at ASD Helios and joined Roma’s academy in 2012. He helped Italy win the 2023 European Under-19 Championship."],
  "rodrigo-mora": [seasons(2026), "Started at Custóias and joined Porto’s academy in 2016. He played for Porto B at 15 before moving up to the first team."],
  "devyne-rensch": [seasons(2024, 2026), "Moved from VV Unicum to Ajax’s academy in 2016. He progressed through Jong Ajax to the senior side and played for the Netherlands at youth level."],
  "konstantinos-koulierakis": [seasons(2026), "Joined PAOK’s academy in 2017 and progressed through its youth teams and PAOK B before making his first-team debut."],
  wesley: [seasons(2025, 2026), "Developed at Figueirense and Atlético Tubarão before joining Flamengo’s youth setup in 2021. He went on to make his Série A debut that year."],
  "emanuele-lulli": [seasons(2026), "Started with Palestrina and Tor Tre Teste, then joined Roma’s academy in 2021. He made his Serie A debut against Fiorentina."],
  "daniele-ghilardi": [seasons(2025, 2026), "Started at Lucchese, spent a decade in Fiorentina’s youth setup and then joined Hellas Verona. He played for Italy at the 2023 Under-20 World Cup."],
  "giorgio-de-marzi": [[], "Joined Roma’s academy at 14 and helped its Under-17s win the Italian league. He has since played for Roma’s Primavera and the United States Under-20s."],
};

export function romaCareer(player) {
  const clubs = romaSeniorClubs[player];
  if (clubs) return firstTeamCareer("Roma", clubs);
  const [firstTeam, academy] = romaAcademyCareers[player];
  return { firstTeam, academy };
}
