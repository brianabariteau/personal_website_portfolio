import { seasons } from "./football-card-careers.js";

// A competitive appearance counts for the club. Only league appearances
// in the top division count towards the top-flight total.
export const BARCELONA_CAREER_DATE = "Dec 9, 2026";

const barcelonaSeniorClubs = {
  "gabriel-jesus": [
    ["Palmeiras", ["2015", "2016"]],
    ["Manchester City", seasons(2016, 2021)],
    ["Arsenal", seasons(2022, 2025)],
    ["Barcelona", seasons(2026)],
  ],
  raphinha: [
    ["Vitória Guimarães", seasons(2015, 2017)],
    ["Sporting CP", seasons(2018, 2019)],
    ["Rennes", seasons(2019, 2020)],
    ["Leeds United", seasons(2020, 2021)],
    ["Barcelona", seasons(2022, 2026)],
  ],
  "karim-adeyemi": [
    ["Liefering (loan)", seasons(2018, 2020), []],
    ["Red Bull Salzburg", seasons(2019, 2021)],
    ["Borussia Dortmund", seasons(2022, 2025)],
    ["Barcelona", seasons(2026)],
  ],
  "anthony-gordon": [
    ["Everton", [...seasons(2017), ...seasons(2019, 2022)], seasons(2019, 2022)],
    ["Preston North End (loan)", seasons(2020), []],
    ["Newcastle United", seasons(2022, 2025)],
    ["Barcelona", seasons(2026)],
  ],
  pedri: [
    ["Las Palmas", seasons(2019), []],
    ["Barcelona", seasons(2020, 2026)],
  ],
  "rodrigo-hernandez": [
    ["Villarreal", seasons(2015, 2017)],
    ["Atlético Madrid", seasons(2018)],
    ["Manchester City", seasons(2019, 2025)],
    ["Barcelona", seasons(2026)],
  ],
  "dani-olmo": [
    ["Dinamo Zagreb", seasons(2014, 2019)],
    ["RB Leipzig", seasons(2019, 2023)],
    ["Barcelona", seasons(2024, 2026)],
  ],
  "frenkie-de-jong": [
    ["Willem II", seasons(2014, 2015)],
    ["Ajax", seasons(2016, 2018)],
    ["Barcelona", seasons(2019, 2026)],
  ],
  "joao-cancelo": [
    ["Benfica", seasons(2013)],
    ["Valencia", seasons(2014, 2017)],
    ["Inter Milan (loan)", seasons(2017)],
    ["Juventus", seasons(2018)],
    ["Manchester City", seasons(2019, 2022)],
    ["Bayern Munich (loan)", seasons(2022)],
    ["Barcelona", [...seasons(2023), ...seasons(2025, 2026)]],
    ["Al Hilal", seasons(2024, 2025)],
  ],
  "andreas-christensen": [
    ["Chelsea", [...seasons(2014), ...seasons(2017, 2021)]],
    ["Borussia Mönchengladbach (loan)", seasons(2015, 2016)],
    ["Barcelona", seasons(2022, 2026)],
  ],
  "gerard-martin": [
    ["Cornellà", seasons(2020, 2022), []],
    ["Barcelona", seasons(2024, 2026)],
  ],
  "jules-kounde": [
    ["Bordeaux", seasons(2017, 2018)],
    ["Sevilla", seasons(2019, 2021)],
    ["Barcelona", seasons(2022, 2026)],
  ],
  "eric-garcia": [
    ["Manchester City", seasons(2018, 2020), seasons(2019, 2020)],
    ["Barcelona", seasons(2021, 2026)],
    ["Girona (loan)", seasons(2023)],
  ],
  "joan-garcia": [
    ["Espanyol", seasons(2021, 2024), [...seasons(2021, 2022), ...seasons(2024)]],
    ["Barcelona", seasons(2025, 2026)],
  ],
  "wojciech-szczesny": [
    ["Arsenal", seasons(2009, 2014), seasons(2010, 2014)],
    ["Brentford (loan)", seasons(2009), []],
    ["Roma (loan)", seasons(2015, 2016)],
    ["Juventus", seasons(2017, 2023)],
    ["Barcelona", seasons(2024, 2026)],
  ],
  "dominik-livakovic": [
    ["NK Zagreb", seasons(2012, 2015), [...seasons(2012), ...seasons(2014, 2015)]],
    ["Dinamo Zagreb", [...seasons(2016, 2023), ...seasons(2025)]],
    ["Fenerbahçe", seasons(2023, 2025)],
    ["Barcelona", seasons(2026)],
  ],
};

const barcelonaAcademyCareers = {
  "lamine-yamal": [seasons(2022, 2026), "Started at CF La Torreta before joining Barça’s academy in 2014. He progressed through La Masia and made his league debut at 15."],
  "roony-bardghji": [seasons(2025), "Played youth football at Kallinge SK, Rödeby AIF and Malmö FF before joining Copenhagen, where he made his first-team debut at 16."],
  "jesse-bisiwu": [[], "Came through Club Brugge’s academy and advanced to Club NXT in Belgium’s second tier before joining Barça Atlètic."],
  "hamza-abdelkarim": [seasons(2026), "Developed in Al Ahly’s academy and played senior football for the Cairo club before joining Barça’s youth setup on loan in 2026."],
  "brian-farinas": [seasons(2026), "Spent five years in Villarreal’s academy before joining La Masia in 2018. He advanced from Barça’s youth teams to Barça Atlètic."],
  gavi: [seasons(2021, 2026), "Started at La Liara Balompié and moved to Real Betis’s academy. He joined La Masia in 2015 and made his league debut at 17."],
  "fermin-lopez": [seasons(2023, 2026), "Played for El Campillo, Recreativo and Real Betis before entering La Masia at 13. A senior loan at Linares came before his Barça breakthrough."],
  "marc-bernal": [seasons(2024, 2026), "Started at CE Berga and Gimnàstic Manresa before joining La Masia in 2014. He reached Barça Atlètic at 16."],
  "alejandro-balde": [seasons(2021, 2026), "Played for Sant Gabriel and Espanyol before joining La Masia in 2011. He progressed to Barça B and made his senior debut at 17."],
  "pau-cubarsi": [seasons(2023, 2026), "Developed at Girona before moving to La Masia in 2018. He played for Barça Atlètic and made his first-team debut at 16."],
  "xavi-espart": [seasons(2025, 2026), "Started at Vilassar de Mar and joined Barça’s academy in 2015. He won the 2024–25 UEFA Youth League with Barça’s U19s."],
};

export function barcelonaCareer(player) {
  const clubs = barcelonaSeniorClubs[player];
  if (clubs) {
    return {
      clubs,
      firstTeam: clubs.find(([club]) => club === "Barcelona")[1],
      topFlight: new Set(clubs.flatMap(([, played, league = played]) => league)).size,
    };
  }
  const [firstTeam, academy] = barcelonaAcademyCareers[player];
  return { firstTeam, academy };
}
