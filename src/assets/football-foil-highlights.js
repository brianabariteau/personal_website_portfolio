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
