function footballHighlight(clipTitle, text, videoId, url, start = 0) {
  return {
    clipTitle, text, url,
    clipUrl: "https://www.youtube.com/watch?v=" + videoId + (start ? "&t=" + start + "s" : ""),
    video: "https://www.youtube-nocookie.com/embed/" + videoId +
      "?autoplay=1&playsinline=1" + (start ? "&start=" + start : ""),
    needsWebReferrer: true,
  };
}

export const FOOTBALL_FOIL_HIGHLIGHTS = {
  "federico-chiesa": footballHighlight(
    "FA Cup goal against Accrington Stanley",
    "A shot from outside the box sealed a 4–0 FA Cup win and opened his Liverpool account.",
    "yByNntuLltk",
    "https://www.liverpoolfc.com/news/liverpool-4-0-accrington-fa-cup-highlights-and-full-90-minutes",
  ),
  "bradley-barcola": footballHighlight(
    "95th-minute winner against Sunderland",
    "He pounced on a deflection in stoppage time to give Liverpool a 2–1 win at Anfield.",
    "VKA8pnZ0Mic",
    "https://www.liverpoolfc.com/news/match-report-sunderland-anfield-premier-league-barcola",
  ),
  "wataru-endo": footballHighlight(
    "Late equaliser against Fulham",
    "His curling strike made it 3–3 in an Anfield comeback that ended 4–3.",
    "Bxpy-W1LRl0",
    "https://www.liverpoolfc.com/news/liverpool-4-3-fulham-watch-highlights-and-full-match-replay",
  ),
  "florian-wirtz": footballHighlight(
    "First Liverpool goal against Wolves",
    "He finished a pass from Hugo Ekitiké for his first competitive Liverpool goal in a 2–1 win.",
    "AkIVo_22tHo",
    "https://www.liverpoolfc.com/news/i-was-confident-florian-wirtz-scoring-first-liverpool-goal",
  ),
  "dominik-szoboszlai": footballHighlight(
    "Free-kick winner against Arsenal",
    "His late free kick from distance settled a 1–0 win against Arsenal at Anfield.",
    "EIdDpYcwcxY",
    "https://www.premierleague.com/en/news/4398326/szoboszlais-spectacular-free-kick-edges-liverpool-past-arsenal",
  ),
  "alexis-mac-allister": footballHighlight(
    "Winning header against Real Madrid",
    "His second-half header beat Real Madrid 1–0 in the Champions League.",
    "dqT_w_EyUhU",
    "https://www.liverpoolfc.com/news/mac-allister-wins-it-liverpool-defeat-real-madrid-champions-league",
  ),
  "ryan-gravenberch": footballHighlight(
    "Goal and assist in the Merseyside derby",
    "He opened the scoring and set up Hugo Ekitiké in a 2–1 win over Everton.",
    "v-pztYISVZw",
    "https://www.liverpoolfc.com/news/ryan-gravenberch-and-hugo-ekitike-score-liverpool-earn-merseyside-derby-victory",
  ),
  "virgil-van-dijk": footballHighlight(
    "118th-minute League Cup final winner",
    "His extra-time header against Chelsea delivered the 2024 League Cup at Wembley.",
    "2hDqnKzaGIY",
    "https://www.liverpoolfc.com/news/chelsea-0-1-liverpool-watch-carabao-cup-final-highlights",
    630,
  ),
  "kostas-tsimikas": footballHighlight(
    "FA Cup final winning penalty",
    "He converted the decisive penalty against Chelsea to win the 2022 FA Cup.",
    "aKLobzbLxuY",
    "https://www.thefa.com/news/2022/may/14/fa-cup-final-report---20220514",
  ),
  "ronald-araujo": footballHighlight(
    "First Liverpool goal against LASK",
    "His first Reds goal came in a 6–3 Champions League win in Linz.",
    "s_3iazEIy08",
    "https://www.liverpoolfc.com/matches/mens-team/lask-v-liverpool-uefa-champions-league-20261014",
  ),
  "alisson-becker": footballHighlight(
    "Stoppage-time header against West Brom",
    "He came up for a corner and headed in the winner, becoming Liverpool’s first goalkeeper to score competitively.",
    "YadHmdsACzc",
    "https://www.premierleague.com/en/news/2145933",
  ),
  "diogo-jota": footballHighlight(
    "Merseyside derby winner",
    "His last Liverpool goal was the winner against Everton in front of the Kop.",
    "5S69NsaGJ7A",
    "https://www.liverpoolfc.com/news/he-took-us-victory-tribute-diogo-jota",
  ),
};

export const BARCELONA_FOIL_HIGHLIGHTS = {
  pedri: footballHighlight(
    "Long-range opener in the Copa del Rey final",
    "Pedri curled in the opening goal from outside the box as Barça beat Real Madrid 3–2 after extra time in the 2025 final.",
    "XaqTIMmxc64",
    "https://www.fcbarcelona.com/en/football/first-team/news/4254744/fc-barcelona-32-real-madrid-kings-of-the-cup",
  ),
  gavi: footballHighlight(
    "A goal and two assists in the Supercopa final",
    "Gavi opened the scoring and set up both other goals in a 3–1 Clásico win. He was named player of the match.",
    "babWaGuM22w",
    "https://rfef.es/en/noticias/gavi-man-match-of-the-supercopa-final",
  ),
  "roony-bardghji": footballHighlight(
    "First Barça goal at Real Betis",
    "Bardghji turned inside and scored his first competitive Barça goal in a 5–3 away win over Real Betis.",
    "2IEj4G166aU",
    "https://www.fcbarcelona.com/en/football/first-team/news/4415591/roony-bardghji-scores-first-goal-for-fc-barcelona/",
  ),
  "wojciech-szczesny": footballHighlight(
    "Best Serie A saves for Juventus",
    "Serie A’s collection of Szczęsny’s stops from the 2022–23 season with Juventus shows how he reacts at close range.",
    "1qwRHQ8dRE0",
    "https://www.fcbarcelona.com/en/football/first-team/jugadores/3543/wojciech-szczesny",
  ),
  raphinha: footballHighlight(
    "First Barça hat-trick against Valladolid",
    "Raphinha opened the scoring and added two goals after halftime as Barça beat Valladolid 7–0.",
    "kVI6EAbINag",
    "https://www.fcbarcelona.com/en/news/4102104/fc-barcelona-7-0-real-valladolid-magnificent-seven/amp",
  ),
  "fermin-lopez": footballHighlight(
    "Both goals in a win at Almería",
    "Fermín headed in a cross from Héctor Fort and swept home a pass from Sergi Roberto in a 2–0 league win.",
    "jNJONl71LRE",
    "https://www.fcbarcelona.com/en/football/first-team/news/4017390/almera-02-fc-barcelona-fermns-double-salute",
  ),
  "pau-cubarsi": footballHighlight(
    "First Barça goal in an eight-goal cup tie",
    "Cubarsí headed in his first senior Barça goal from a corner in the 4–4 Copa del Rey semifinal first leg against Atlético Madrid.",
    "wIKJLNL7Mnc",
    "https://www.fcbarcelona.com/en/news/4223961/pau-cubarsi-scores-first-blaugrana-goal",
  ),
  "joao-cancelo": footballHighlight(
    "89th-minute winner against Celta",
    "Cancelo finished a cross from Gavi to complete Barça’s comeback from 2–0 down to win 3–2.",
    "c_MZuggoJXA",
    "https://www.fcbarcelona.com/en/football/first-team/news/3695864/fc-barcelona-3-2-celta-vigo-titanic-turnaround",
  ),
  "marc-bernal": footballHighlight(
    "First senior Barça goal against Mallorca",
    "Bernal dribbled into the area and finished to seal a 3–0 win at Camp Nou in February 2026.",
    "e31QoWlxPqk",
    "https://www.fcbarcelona.com/en/news/4446234/fc-barcelona-3-0-mallorca-rock-solid",
  ),
  "joan-garcia": footballHighlight(
    "One-handed save in the Barcelona derby",
    "García clawed away Pere Milla’s close-range header on his return to Espanyol. LaLiga named it January’s save of the month.",
    "AzKU7I9y0wk",
    "https://www.fcbarcelona.com/en/news/4440253/joan-garcia-wins-save-of-the-month-for-january/amp",
  ),
};

export const BAYERN_FOIL_HIGHLIGHTS = {
  "michael-olise": footballHighlight(
    "Opening-night brace against Leipzig",
    "Olise scored with both feet before halftime in Bayern’s 6–0 win to open the 2025–26 Bundesliga season.",
    "oXk_fu4Bqo8",
    "https://fcbayern.com/en/news/matchreports/2025/08/match-report-bayern-rb-leipzig-bundesliga-matchday-1",
  ),
  "harry-kane": footballHighlight(
    "A hat-trick on his Klassiker debut",
    "Kane scored three times on his first appearance in Der Klassiker, a 4–0 Bayern win away to Borussia Dortmund.",
    "rVcdJyE7vMY",
    "https://fcbayern.com/en/news/matchreports/2023/11/match-report-bundesliga-md10-borussia-dortmund-v-fc-bayern-041123",
  ),
  "aleksandar-pavlovic": footballHighlight(
    "First senior goal against Augsburg",
    "Pavlović opened the scoring from close range in Bayern’s 3–2 win away to Augsburg in January 2024.",
    "6eftJTLmwag",
    "https://fcbayern.com/de/news/spielberichte/2024/01/spielbericht-bundesliga-fc-augsburg-fc-bayern",
  ),
  "lennart-karl": footballHighlight(
    "Bayern’s youngest Champions League scorer",
    "Karl drove forward and hit the top corner five minutes into a 4–0 win against Club Brugge. He was 17.",
    "YP6eAOJdjaY",
    "https://www.bundesliga.com/en/bundesliga/news/lennart-karl-makes-champions-league-history-bayern-munich-musiala-34499",
  ),
  "jamal-musiala": footballHighlight(
    "The goal that won the Bundesliga",
    "Musiala curled in the 89th-minute winner at Köln on the final day to clinch the 2022–23 title for Bayern.",
    "OLFlDtVQPgY",
    "https://fcbayern.com/en/news/matchreports/2023/05/match-report-bundesliga-md34-fc-koeln-v-fc-bayern-270523",
  ),
  "tom-bischof": footballHighlight(
    "Two long-range goals in the Freiburg comeback",
    "Bischof scored with each foot from outside the box to erase a 2–0 deficit before Bayern won 3–2 in stoppage time.",
    "jI8R8mZkMNk",
    "https://fcbayern.com/en/news/2026/04/how-tom-bischof-led-bayern-to-victory-in-freiburg",
  ),
  "joshua-kimmich": footballHighlight(
    "A chip to win Der Klassiker",
    "Kimmich lifted the ball over Roman Bürki from the edge of the box for the only goal against Borussia Dortmund in May 2020.",
    "JOpnZhtTqJs",
    "https://fcbayern.com/en/news/matchreports/2020/05/match-report-bundesliga-md28-borussia-dortmund-v-fc-bayern-260520",
  ),
  "alphonso-davies": footballHighlight(
    "A run and assist against Barcelona",
    "Davies beat his marker down the left and cut the ball back for Kimmich to score Bayern’s fifth in the 8–2 Champions League win.",
    "y-nOOk-bacs",
    "https://www.uefa.com/uefachampionsleague/history/video/027b-16a8f9494a7e-2e6c5c5baa78-1000--davies-superb-2020-bayern-assist/",
  ),
  "manuel-neuer": footballHighlight(
    "Bayern’s best Neuer saves",
    "A club compilation of Neuer’s one-on-one stops, quick reactions and long reaches across goal.",
    "lKP3ELKpvcg",
    "https://fcbayern.com/fcbayerntv/en/videos/2021/01/06/manuel-neuer-s-top-5-saves-from-the-2020-21-bundesliga-season",
  ),
  "josip-stanisic": footballHighlight(
    "First Bundesliga goal against Wolfsburg",
    "Stanišić headed Joshua Kimmich’s corner into the far side of the net in the final match of the 2021–22 season.",
    "CkEeM2NCNiA",
    "https://fcbayern.com/en/news/matchreports/2022/05/match-report-bundesliga-md34-vfl-wolfsburg-v-fc-bayern-140522",
  ),
};

export const ROMA_FOIL_HIGHLIGHTS = {
  "donyell-malen": footballHighlight(
    "A hat-trick against Pisa",
    "Malen scored all three goals as Roma beat Pisa 3–0 at the Olimpico in April 2026.",
    "MupJ51zyJJs",
    "https://en.legaseriea.it/videos/highlights/serie-a-2025-2026-roma-pisa",
  ),
  "paulo-dybala": footballHighlight(
    "A free kick into the top corner at Monza",
    "Dybala curled in Roma’s third goal from a free kick in a 4–1 away win over Monza.",
    "y-0JjEQ4DVA",
    "https://www.asroma.com/it/notizie/69163/tutti-i-video-del-gol-su-punizione-di-dybala",
  ),
  "lorenzo-pellegrini": footballHighlight(
    "A derby free kick against Lazio",
    "Pellegrini sealed a 3–0 Derby della Capitale win with a free kick that Roma fans voted their goal of the month.",
    "qjexGcYTMAw",
    "https://www.asroma.com/it/notizie/63833/la-punizione-di-pellegrini-e-il-goal-of-the-month-per-marzo-2022",
  ),
  "niccolo-pisilli": footballHighlight(
    "First Serie A goal wins it against Venezia",
    "Pisilli headed in from a late corner to complete Roma’s 2–1 comeback at the Olimpico.",
    "JQfhMQ0j9pw",
    "https://www.asroma.com/en/news/72012/pisillis-post-match-thoughts-after-scoring-first-serie-a-goal",
  ),
  "rodrigo-mora": footballHighlight(
    "First Roma goal away to Lecce",
    "Mora came off the bench and beat Wladimiro Falcone from close range in Roma’s 4–0 win.",
    "u7dUrTt4_FM",
    "https://www.legaseriea.it/serie-a/news/lecce-roma-2026-2027-0-4-cronaca-risultato-gol",
  ),
  wesley: footballHighlight(
    "A debut winner against Bologna",
    "Wesley marked his first competitive Roma appearance with the only goal in a 1–0 win on opening day.",
    "FqHGauGkacs",
    "https://www.asroma.com/en/news/73734/roma-1-0-bologna",
  ),
  "bryan-cristante": footballHighlight(
    "Stoppage-time winner against Udinese",
    "Cristante headed in a corner in stoppage time to seal a 2–1 away win. The match had been suspended and resumed eleven days later.",
    "UmQoY3T0TUk",
    "https://www.asroma.com/it/notizie/71047/cristante-di-testa-roma-da-tre-punti-la-gallery-di-udinese-roma-1-2",
  ),
  "matias-soule": footballHighlight(
    "A free kick to settle the Parma match",
    "Soulé curled his free kick in from outside the box for the only goal in a 1–0 win at Parma.",
    "LMLT1ki29Ow",
    "https://football-italia.net/serie-a-parma-0-1-roma-sensational-soule/",
  ),
  "mile-svilar": footballHighlight(
    "Saves from his award-winning Serie A season",
    "Serie A’s highlights show the saves behind Svilar’s Best Goalkeeper award for the 2024–25 season.",
    "5v63i5_ddkw",
    "https://www.legaseriea.it/serie-a/news/gli-mvp-della-serie-a-enilive-20242025",
  ),
};
