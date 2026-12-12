// Supplied Canadiens photos include framing positions. Wikimedia Commons photos retain their source credits.
const PHOTO_CREDITS = {
  "josh-anderson": {
    "position": "50% 0%"
  },
  "owen-beck": {
    "position": "72% 0%"
  },
  "zachary-bolduc": {
    "position": "48% 0%"
  },
  "cole-caufield": {
    "position": "43% 0%"
  },
  "phillip-danault": {
    "position": "50% 14%"
  },
  "ivan-demidov": {
    "position": "44% 0%"
  },
  "jake-evans": {
    "position": "50% 0%"
  },
  "oliver-kapanen": {
    "position": "59% 0%"
  },
  "chris-kreider": {
    "position": "50% 8%"
  },
  "dylan-larkin": {
    "position": "26% 0%"
  },
  "alex-newhook": {
    "position": "50% 0%"
  },
  "juraj-slafkovsky": {
    "position": "37% 0%"
  },
  "nick-suzuki": {
    "position": "77% 0%"
  },
  "alexandre-texier": {
    "position": "37% 0%"
  },
  "florian-xhekaj": {
    "position": "38% 0%"
  },
  "alexandre-carrier": {
    "position": "50% 0%"
  },
  "noah-dobson": {
    "position": "50% 0%"
  },
  "adam-engstrom": {
    "position": "45% 0%"
  },
  "kaiden-guhle": {
    "position": "50% 0%"
  },
  "lane-hutson": {
    "position": "50% 0%"
  },
  "mike-matheson": {
    "position": "35% 0%"
  },
  "david-reinbacher": {
    "position": "54% 0%"
  },
  "arber-xhekaj": {
    "position": "27% 0%"
  },
  "jakub-dobes": {
    "position": "55% 0%"
  },
  "jacob-fowler": {
    "position": "39% 0%"
  },
  "macklin-celebrini": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Macklin_Celebrini_4_April_2026_03_(cropped).jpg"
  },
  "igor-chernyshov": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Igor_Chernyshov_4_April_2026_03.jpg"
  },
  "ty-dellandrea": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Ty_Dellandrea_San_Jose_Sharks_Practice_2_Oct_2026_03.jpg"
  },
  "adam-gaudette": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Adam_Gaudette_San_Jose_Sharks_Practice_2_Oct_2026_03.jpg"
  },
  "barclay-goodrow": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Barclay_Goodrow_San_Jose_Sharks_Practice_2_Oct_2026_02.jpg"
  },
  "collin-graf": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Collin_Graf_San_Jose_Sharks_Practice_2_Oct_2026_01.jpg"
  },
  "mason-marchment": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Mason_Marchment_San_Jose_Sharks_Practice_2_Oct_2026_08.jpg"
  },
  "michael-misa": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Michael_Misa_4_April_2026_10_(cropped).jpg"
  },
  "zack-ostapchuk": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Zack_Ostapchuk_4_April_2026_(cropped).jpg"
  },
  "kiefer-sherwood": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Kiefer_Sherwood_4_April_2026.jpg"
  },
  "will-smith": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Will_Smith_4_April_2026_02_(cropped).jpg"
  },
  "ivar-stenberg": {
    "author": "Sandro Halank, Wikimedia Commons",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:2025-10-07_Eisb%C3%A4ren_Berlin_gegen_Fr%C3%B6lunda_HC_(Champions_Hockey_League_2025-26)_by_Sandro_Halank%E2%80%93043.jpg"
  },
  "tyler-toffoli": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Tyler_Toffoli_San_Jose_Sharks_Practice_2_Oct_2026_02.jpg"
  },
  "alexander-wennberg": {
    "author": "Jenn G from Seattle, WA",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Wennberg_warmups_3_30-2_(52782763826).jpg"
  },
  "luca-cagnoni": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Luca_Cagnoni_Cochella_Firebirds_at_San_Jose_Barracuda_25_Nov_2026_04.jpg"
  },
  "sam-dickinson": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Sam_Dickinson_4_April_2026.jpg"
  },
  "michael-kesselring": {
    "author": "Sandro Halank, Wikimedia Commons",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:2025-05-04_Deutschland_gegen_USA_(Eishockey-L%C3%A4nderspiel)_by_Sandro_Halank%E2%80%93034.jpg"
  },
  "darnell-nurse": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Darnell_Nurse_San_Jose_Sharks_Practice_2_Oct_2026_01.jpg"
  },
  "dmitry-orlov": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Dmitry_Orlov_4_April_2026.jpg"
  },
  "jacob-trouba": {
    "author": "Metropolitan Transportation Authority of the State of New York",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Jacob_Trouba_(1).jpg"
  },
  "yaroslav-askarov": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Yaroslav_Askarov_San_Jose_Sharks_Practice_2_Oct_2026_01.jpg"
  },
  "alex-nedeljkovic": {
    "author": "Jesse Kornblum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Alex_Nedeljkovic_4_April_2026_01_(cropped).jpg"
  }
};

export const HOCKEY_CARD_PHOTOS = Object.fromEntries(Object.entries(PHOTO_CREDITS).map(([id, credit]) => [
  id, { ...credit, url: new URL("./hockey-photos/" + id + ".webp", import.meta.url).href },
]));
