// Wikimedia Commons photo credits. The card portraits are cropped and resized.
const PHOTO_CREDITS = {
  "josh-anderson": {
    "author": "John Saraya / TheAHL",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Josh_Anderson_hockey.jpg"
  },
  "owen-beck": {
    "author": "Maniacduhockey",
    "license": "CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Owen_Beck_2024-09-28.jpg"
  },
  "zachary-bolduc": {
    "author": "Shayypy",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Zach_Bolduc_warmup_skating_(cropped).png"
  },
  "cole-caufield": {
    "author": "All-Pro Reels",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Cole_Caufield_-_51705958267_(cropped).jpg"
  },
  "phillip-danault": {
    "author": "Ryan Tanner",
    "license": "CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Phillip_Danault_Warmup.jpg"
  },
  "ivan-demidov": {
    "author": "RemAzox",
    "license": "CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Demidov_93_Face_Face_Espoirs_(cropped).png"
  },
  "jake-evans": {
    "author": "All-Pro Reels from District of Columbia, USA",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Jake_Evans_-_Canadiens_Capitals_Hockey_(51706742966)_(cropped).jpg"
  },
  "oliver-kapanen": {
    "author": "Kaiser matias",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Oliver_Kapanen_2022.08.15.jpg"
  },
  "chris-kreider": {
    "author": "Lisa Gansky from New York, NY, USA",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Chris_Kreider_-_New_York_Rangers.jpg"
  },
  "dylan-larkin": {
    "author": "OSPORT.TV",
    "license": "CC BY 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.5/",
    "source": "https://commons.wikimedia.org/wiki/File:Larkin_USA1.png"
  },
  "alex-newhook": {
    "author": "Maniacduhockey",
    "license": "CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Alex_Newhook_2024-09-28.jpg"
  },
  "juraj-slafkovsky": {
    "author": "Jenn G from Seattle, WA",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Juraj_Slafkovsk%C3%BD_(52551461180)_(1).jpg"
  },
  "nick-suzuki": {
    "author": "Princesse sabrina",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Nick_Suzuki(nicolas_suzuki).jpg"
  },
  "alexandre-texier": {
    "author": "Jenn G from Seattle, WA",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Stephenson_10_8_(54055798351)_(cropped).jpg"
  },
  "florian-xhekaj": {
    "author": "Gatarys",
    "license": "CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Florian_Xhekaj.jpg"
  },
  "alexandre-carrier": {
    "author": "Jenn G from Seattle, WA",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Nashville_Predators_at_Seattle_Kraken_-_November_3%2C_2023_-_Jared_McCann_and_Alexandre_Carrier_(53308181704)_(cropped).jpg"
  },
  "noah-dobson": {
    "author": "Jenn G",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Noah_Dobson_on_the_Islanders.jpg"
  },
  "kaiden-guhle": {
    "author": "Kaiser matias",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Kaiden_Guhle_2022.05.23.jpg"
  },
  "lane-hutson": {
    "author": "Sandro Halank, Wikimedia Commons",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:2023-05-09_Deutschland_gegen_USA_%28Eishockey-L%C3%A4nderspiel%29_by_Sandro_Halank%E2%80%93092.jpg"
  },
  "mike-matheson": {
    "author": "Jenn G",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Mike_Matheson_3-12-2025_%28cropped%29.jpg"
  },
  "david-reinbacher": {
    "author": "Maniacduhockey",
    "license": "CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "source": "https://commons.wikimedia.org/wiki/File:David_Reinbacher_2024-09-28.jpg"
  },
  "arber-xhekaj": {
    "author": "Gatarys",
    "license": "CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Arber_Xhekaj.jpg"
  },
  "jakub-dobes": {
    "author": "Jenn G",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Jakub_Dobe%C5%A1_2025_(cropped).jpg"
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
