// Snapshot through 9 December 2026. A competitive first-team appearance
// counts towards Liverpool seasons. Only a top-division league appearance
// counts towards the top-flight total. A shared season counts once overall.
export const FOOTBALL_CAREER_DATE = "Dec 9, 2026";

export function seasons(first, last = first) {
  return Array.from({ length: last - first + 1 }, (_, index) => {
    const year = first + index;
    return year + "–" + String(year + 1).slice(-2);
  });
}

export function firstTeamCareer(team, clubs) {
  return {
    clubs,
    firstTeam: clubs.find(([club]) => club === team || club === team + " (loan)")?.[1] ?? [],
    topFlight: new Set(clubs.flatMap(([, played, league = played]) => league)).size,
  };
}

const seniorClubs = {
  "alexander-isak": [
    ["AIK", ["2016"]],
    ["Borussia Dortmund", seasons(2016, 2017), seasons(2017)],
    ["Willem II", seasons(2018)],
    ["Real Sociedad", seasons(2019, 2022)],
    ["Newcastle United", seasons(2022, 2024)],
    ["Liverpool", seasons(2025, 2026)],
  ],
  "federico-chiesa": [
    ["Fiorentina", seasons(2016, 2020)],
    ["Juventus", seasons(2020, 2023)],
    ["Liverpool", seasons(2024, 2026)],
  ],
  "cody-gakpo": [
    ["PSV", seasons(2017, 2022)],
    ["Liverpool", seasons(2022, 2026)],
  ],
  "hugo-ekitike": [
    ["Reims", seasons(2020, 2021)],
    ["Vejle Boldklub", seasons(2020)],
    ["Paris Saint-Germain", seasons(2022, 2023)],
    ["Eintracht Frankfurt", seasons(2023, 2024)],
    ["Liverpool", seasons(2025)],
  ],
  "bradley-barcola": [
    ["Lyon", seasons(2021, 2023)],
    ["Paris Saint-Germain", seasons(2023, 2025)],
    ["Liverpool", seasons(2026)],
  ],
  "wataru-endo": [
    ["Shonan Bellmare", ["2010", "2011", "2012", "2013", "2014", "2015"], ["2010", "2013", "2015"]],
    ["Urawa Red Diamonds", ["2016", "2017", "2018"]],
    ["Sint-Truiden", seasons(2018, 2019)],
    ["VfB Stuttgart", seasons(2019, 2023), seasons(2020, 2022)],
    ["Liverpool", seasons(2023, 2025)],
  ],
  "dominik-szoboszlai": [
    ["FC Liefering", seasons(2017, 2018), []],
    ["Red Bull Salzburg", seasons(2017, 2020)],
    ["RB Leipzig", seasons(2021, 2022)],
    ["Liverpool", seasons(2023, 2026)],
  ],
  "alexis-mac-allister": [
    ["Argentinos Juniors", seasons(2016, 2018), seasons(2017, 2018)],
    ["Boca Juniors", seasons(2019)],
    ["Brighton & Hove Albion", seasons(2019, 2022)],
    ["Liverpool", seasons(2023, 2026)],
  ],
  "ryan-gravenberch": [
    ["Ajax", seasons(2018, 2021)],
    ["Bayern Munich", seasons(2022, 2023)],
    ["Liverpool", seasons(2023, 2026)],
  ],
  "joe-gomez": [
    ["Charlton Athletic", seasons(2014), []],
    ["Liverpool", seasons(2015, 2026), [...seasons(2015), ...seasons(2017, 2026)]],
  ],
  "virgil-van-dijk": [
    ["Groningen", seasons(2010, 2012)],
    ["Celtic", seasons(2013, 2015)],
    ["Southampton", seasons(2015, 2017)],
    ["Liverpool", seasons(2017, 2026)],
  ],
  "kostas-tsimikas": [
    ["Olympiacos", [...seasons(2015, 2016), ...seasons(2018, 2019)]],
    ["Esbjerg", seasons(2016)],
    ["Willem II", seasons(2017)],
    ["Liverpool", [...seasons(2020, 2024), ...seasons(2026)]],
    ["Roma", seasons(2025)],
  ],
  "jeremie-frimpong": [
    ["Celtic", seasons(2019, 2020)],
    ["Bayer Leverkusen", seasons(2020, 2024)],
    ["Liverpool", seasons(2025, 2026)],
  ],
  "ronald-araujo": [
    ["Rentistas", ["2016", "2017"], []],
    ["Boston River", ["2017", "2018"]],
    ["Barcelona", seasons(2019, 2025)],
    ["Liverpool", seasons(2026)],
  ],
  "alisson-becker": [
    ["Internacional", ["2013", "2014", "2015", "2016"]],
    ["Roma", seasons(2016, 2017), seasons(2017)],
    ["Liverpool", seasons(2018, 2026)],
  ],
  "giorgi-mamardashvili": [
    ["Rustavi", ["2019"]],
    ["Locomotive Tbilisi", ["2020", "2021"]],
    ["Valencia", seasons(2021, 2024)],
    ["Liverpool", seasons(2025, 2026), seasons(2025)],
  ],
  "freddie-woodman": [
    ["Crawley Town", seasons(2015), []],
    ["Kilmarnock", seasons(2016)],
    ["Newcastle United", [...seasons(2017, 2018), ...seasons(2021)], seasons(2021)],
    ["Aberdeen", seasons(2017)],
    ["Swansea City", seasons(2019, 2020), []],
    ["Bournemouth", seasons(2021), []],
    ["Preston North End", seasons(2022, 2024), []],
    ["Liverpool", seasons(2025)],
  ],
  "vitezslav-jaros": [
    ["St Patrick’s Athletic", ["2021"]],
    ["Notts County", seasons(2021), []],
    ["Stockport County", seasons(2022), []],
    ["Sturm Graz", seasons(2023)],
    ["Liverpool", seasons(2024)],
    ["Ajax", seasons(2025)],
  ],
};

const youthCareers = {
  "victor-munoz": [seasons(2026), "Spent three years at Barcelona’s La Masia, then moved to CF Damm. He joined Real Madrid’s youth setup in 2021."],
  "lewis-koumas": [[...seasons(2023), ...seasons(2026)], "Joined Liverpool’s academy from Tranmere Rovers at U11 level. He started as a midfielder and developed into a forward."],
  "rio-ngumoha": [seasons(2024, 2026), "Developed at Chelsea’s academy before joining Liverpool in September 2024. He played for the Reds’ U18s and U21s."],
  "jayden-danns": [seasons(2023, 2025), "Joined Liverpool at eight. He scored 21 goals for the U18s and U21s in 2023–24 before breaking into the first team."],
  "florian-wirtz": [seasons(2025, 2026), "Spent about a decade in Köln’s youth setup before joining Bayer Leverkusen in early 2020. He made his Bundesliga debut at 17."],
  "trey-nyoni": [seasons(2023, 2026), "Came through Leicester City’s academy and joined Liverpool in September 2023. He moved quickly from the U18s to the U21s."],
  "james-mcconnell": [[...seasons(2023, 2024), ...seasons(2026)], "Joined Liverpool from Sunderland at U15 level and progressed through the Reds’ U18 and U21 teams."],
  "jeremy-jacquet": [seasons(2026), "Came through Stade Rennais’ academy and represented France at youth level. He went on to make 33 senior appearances for Rennes."],
  "milos-kerkez": [seasons(2025, 2026), "Started at OFK Vrbas and Hajduk Kula, then developed at Rapid Vienna and Győr. His route also took him through AC Milan’s youth setup."],
  "conor-bradley": [[...seasons(2021), ...seasons(2023, 2025)], "Played youth football with Dungannon United Youth and Dungannon Swifts before joining Liverpool’s academy in 2019."],
  "giovanni-leoni": [seasons(2025), "Developed at Vigontina and Cittadella before joining Padova, where he progressed from the U17s to a senior debut at 16."],
  "luke-chambers": [[...seasons(2023), ...seasons(2026)], "Joined Liverpool at U6 level and progressed through the academy. He helped England win the 2022 European Under-19 Championship."],
  "harvey-davies": [[], "Joined Liverpool at U9 level and worked through the academy to the U21s and senior matchday squads."],
};

export function footballCareer(player) {
  const clubs = seniorClubs[player];
  if (clubs) {
    const career = firstTeamCareer("Liverpool", clubs);
    return { ...career, liverpool: career.firstTeam };
  }
  const [liverpool, academy] = youthCareers[player];
  return { liverpool, firstTeam: liverpool, academy };
}

export function footballSeasonRanges(played) {
  const ranges = [];
  for (const season of played) {
    const latest = ranges.at(-1);
    const previous = latest?.at(-1);
    if (previous?.length === season.length && Number(previous.slice(0, 4)) + 1 === Number(season.slice(0, 4))) {
      latest.push(season);
    } else {
      ranges.push([season]);
    }
  }
  return ranges.map(range => range.length === 1 ? range[0] : range[0] + " to " + range.at(-1)).join(", ");
}
