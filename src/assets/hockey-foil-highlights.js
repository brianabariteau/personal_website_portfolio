function nhlHighlightVideo(id) {
  return "https://players.brightcove.net/6415718365001/D3UCGynRWU_default/index.html?videoId=" + id + "&autoplay=true&playsinline=true";
}

function nhlGameClip(clipTitle, clipUrl) {
  const id = clipUrl.slice(clipUrl.lastIndexOf("-") + 1);
  return { clipTitle, clipUrl, video: nhlHighlightVideo(id) };
}

export const HOCKEY_FOIL_HIGHLIGHTS = {
  "cole-caufield": {
    text: "His 50th goal of 2025–26 made him the first Canadien since Stéphane Richer to hit 50.",
    url: "https://www.nhl.com/news/cole-caufield-scores-50th-goal-of-the-season",
    ...nhlGameClip("50th goal of the season against Tampa Bay", "https://www.nhl.com/video/topic/highlights/cole-caufield-with-a-goal-vs-tampa-bay-lightning-6392834658112"),
  },
  "nick-suzuki": {
    text: "In 2025–26, he became the first Canadien since Mats Näslund in 1985–86 to reach 100 points in a season.",
    url: "https://www.nhl.com/canadiens/news/nick-suzuki-registers-100-point-season-apr-12-2026",
    video: nhlHighlightVideo("6392989796112"),
  },
  "juraj-slafkovsky": {
    text: "At 17, he scored seven goals to help Slovakia win bronze and was named MVP of the 2022 Olympic tournament.",
    url: "https://www.iihf.com/en/events/2022/olympic-w/news/32248/slafkovsky_voted_mvp",
    ...nhlGameClip("First NHL hat trick", "https://www.nhl.com/video/topic/hockey-fights-cancer/phi-mtl-slafkovsky-scores-goal-against-samuel-ersson-6350593302112"),
  },
  "lane-hutson": {
    text: "He won the 2025 Calder Trophy, becoming the first Montreal rookie to win it since Ken Dryden in 1972.",
    url: "https://www.nhl.com/news/topic/nhl-awards/lane-hutson-joins-elite-group-in-montreal-with-2025-rookie-award-win",
    ...nhlGameClip("First NHL goal against Winnipeg", "https://www.nhl.com/canadiens/video/mtl-wpg-hutson-scores-goal-against-connor-hellebuyck-6366009466112"),
  },
  "ivan-demidov": {
    text: "He collected a goal and an assist in the first period of his NHL debut against Chicago on April 14, 2025.",
    url: "https://www.nhl.com/news/ivan-demidov-gets-standing-ovation-after-1st-nhl-point",
    video: nhlHighlightVideo("6371493344112"),
  },
  "arber-xhekaj": {
    text: "He worked at Costco in Hamilton during the pandemic before signing with Montreal as an undrafted free agent.",
    url: "https://media.nhl.com/site/vasset/public/attachments/2022/10/16385/MorningSkate101222.pdf#page=6",
    ...nhlGameClip("First playoff goal against Buffalo", "https://www.nhl.com/video/topic/playoffs/2026/series-i-video/buf-mtl-xhekaj-scores-goal-against-alex-lyon-6395833090112"),
  },
  "jakub-dobes": {
    text: "In his NHL debut, he stopped all 34 Florida shots to become the fifth Canadiens goalie with a debut shutout.",
    url: "https://www.nhl.com/video/dobes-records-first-shutout-in-nhl-debut-6366512698112",
    ...nhlGameClip("Split save on Konsta Helenius", "https://www.nhl.com/video/topic/playoffs/2026/series-i-video/buf-mtl-dobes-with-a-great-save-against-konsta-helenius-6395379501112"),
  },
  "jacob-fowler": {
    text: "He stopped all 31 shots against Pittsburgh to earn his first NHL shutout on Dec. 20, 2025.",
    url: "https://www.nhl.com/news/pittsburgh-penguins-montreal-canadiens-game-recap-december-20-2025",
    ...nhlGameClip("Point-blank glove save on Mark Scheifele", "https://www.nhl.com/video/fowler-snares-scheifele-s-point-blank-chance-6407665610112"),
  },
  "oliver-kapanen": {
    text: "He turned a Toronto turnover into a shorthanded goal, the first of his NHL career, on opening night in 2025.",
    url: "https://www.nhl.com/video/mtl-tor-kapanen-scores-shg-against-anthony-stolarz-6382396384112",
    video: nhlHighlightVideo("6382396384112"),
  },
  "kaiden-guhle": {
    text: "His wrist shot from the point beat Winnipeg 2–1 in the 2026 Heritage Classic.",
    url: "https://www.nhl.com/news/montreal-canadiens-winnipeg-jets-heritage-classic-game-recap-october-25-2026",
    ...nhlGameClip("Heritage Classic game-winner against Winnipeg", "https://www.nhl.com/video/topic/heritage-classic/mtl-wpg-guhle-scores-goal-against-stuart-skinner-6407399063112"),
  },
  "macklin-celebrini": {
    text: "At 17, he became the youngest Hobey Baker Award winner while playing for Boston University in 2024.",
    url: "https://hobeybaker.com/2025/04/04/frozen-four-st-paul-2024/",
    ...nhlGameClip("First NHL hat trick against Minnesota", "https://www.nhl.com/sharks/video/topic/game-highlights/sjs-min-celebrini-has-a-hat-trick-against-the-wild-6371294425112"),
  },
  "igor-chernyshov": {
    text: "He scored his first NHL goal and added an assist in a 6–3 Sharks win at Vancouver on Dec. 27, 2025.",
    url: "https://www.nhl.com/news/san-jose-sharks-vancouver-canucks-game-recap-december-27-2025",
    video: nhlHighlightVideo("6386995175112"),
  },
  "michael-misa": {
    text: "He put up 62 goals and 134 points in 65 games with Saginaw to win the OHL scoring title in 2024–25.",
    url: "https://chl.ca/ohl/article/ohl-announces-2024-25-regular-season-award-winners/",
    ...nhlGameClip("First NHL goal against Minnesota", "https://www.nhl.com/video/sjs-min-misa-scores-goal-against-jesper-wallstedt-6384107147112"),
  },
  "kiefer-sherwood": {
    text: "His first NHL hat trick accounted for all three Vancouver goals in a 3–1 win over Colorado in December 2024.",
    url: "https://www.nhl.com/video/col-van-sherwood-has-a-hat-trick-against-the-avalanche-6366099220112",
    video: nhlHighlightVideo("6366099220112"),
  },
  "will-smith": {
    text: "As a Boston College freshman, he scored four goals in the 2024 Hockey East final against Boston University.",
    url: "https://www.nhl.com/sharks/news/will-smith-named-sharks-2023-24-prospect-of-the-year-presented-by-kaiser-permanente",
    ...nhlGameClip("First NHL goal against Chicago", "https://www.nhl.com/video/chi-sjs-smith-scores-goal-against-petr-mrazek-6364064196112"),
  },
  "ivar-stenberg": {
    text: "He had two assists and sealed Sweden’s 2026 World Juniors gold with an empty-net goal against Czechia.",
    url: "https://www.iihf.com/en/events/2026/wm20/gamecenter/playbyplay/68826/29-swe-vs-cze",
    ...nhlGameClip("First NHL goal against Boston", "https://www.nhl.com/sharks/video/bos-sjs-stenberg-scores-ppg-against-jeremy-swayman-6406823976112"),
  },
  "luca-cagnoni": {
    text: "He scored 90 points with Portland in 2023–24, the first WHL defenceman to hit that mark in 30 years.",
    url: "https://chl.ca/whl-winterhawks/article/cagnoni-klassen-spunar-and-stefan-named-u-s-division-all-stars/",
    ...nhlGameClip("First NHL goal and overtime winner", "https://www.nhl.com/video/topic/nhl-overtime/fla-sjs-cagnoni-scores-goal-against-akira-schmid-6406091385112"),
  },
  "sam-dickinson": {
    text: "In 2025, he became the second London Knight to be named CHL Defenceman of the Year, after Danny Syvret.",
    url: "https://chl.ca/ohl-knights/article/dickinson-named-chl-defenceman-of-the-year/",
    ...nhlGameClip("First NHL goal ties the game", "https://www.nhl.com/sharks/video/det-sjs-dickinson-scores-ppg-against-cam-talbot-6384443009112"),
  },
  "yaroslav-askarov": {
    text: "He dived across the crease to glove away Drake Batherson’s shot in Ottawa on Oct. 22, 2026.",
    url: "https://www.nhl.com/news/save-of-season-san-jose-sharks-yaroslav-askarov",
    video: nhlHighlightVideo("6407596347112"),
  },
  "tyler-toffoli": {
    text: "He scored twice on the power play to help San Jose come back and beat Dallas 5–4 in overtime.",
    url: "https://www.nhl.com/sharks/news/dallas-stars-san-jose-sharks-game-recap-january-10-2026-x5836",
    ...nhlGameClip("Overtime winner against Dallas", "https://www.nhl.com/video/topic/highlights/dal-sjs-toffoli-scores-ppg-against-casey-desmith-6387541376112"),
  },
};
