import { SOCCER_CLUBS } from "./src/assets/soccer-game.js";
import { RACE_TEAMS } from "./src/assets/race-field.js";

const garageProjects = [
  [
    "Personal Portfolio",
    "An interactive portfolio built with Eleventy and set inside a library. Turn the pages of the book to explore playable chapters, from racing around Montréal and visiting project garages to opening hockey card packs and filing them in a binder.",
    "https://github.com/brianabariteau/personal_website_portfolio",
  ],
  [
    "Logic Gate TCG",
    "A turn-based card game themed around computer science. Spend Data to play Student cards and use your Professor’s passive bonus to compete against an AI opponent for control of the Server. The first player to earn five points wins.",
  ],
  [
    "MythoBattle",
    "A Pokémon-inspired browser battle game starring 20 playable gods from Greek mythology. Choose a god and take their abilities into a solo battle or challenge a friend on the same screen.",
    "https://github.com/brianabariteau/MythoBattle",
  ],
  [
    "PhishGuard",
    "A Chrome extension that checks emails in Gmail and Outlook on the web for signs of phishing. Its built-in checks run locally and give each message a risk score from 0 to 100, with reasons based on things like the sender, links, and attachments. You can also paste a message or upload an .eml file.",
  ],
  [
    "GitDressed",
    "A digital wardrobe where you can catalog clothes, filter them by type or favourites, and drag pieces onto a mannequin to build an outfit. Log what you wear to see which items you reach for most often.",
  ],
  [
    "Autodidact",
    "An AI study tool for learning to code, built at ConUHacks. Use the coding arena to practice in a built-in editor and ask an AI tutor for help, or brainstorm a project and break it into smaller topics and tasks.",
    "https://github.com/ChristopherCardoza/Autodidact",
  ],
  [
    "Seen It",
    "A personal hockey and soccer watch tracker built with AI. Search for games by team, league, or date, plan what to watch on a calendar, and log games as you watch or afterward. The app also flags duplicate entries.",
    "https://github.com/brianabariteau/seen-it",
  ],
  [
    "The Football Tribunal",
    "A work-in-progress soccer site inspired by a User Interfaces class project. It brings together a directory of domestic leagues, Premier League team and fixture pages, and a dedicated news section.",
    "https://github.com/brianabariteau/The-Football-Tribunal",
  ],
].map(([title, description, href]) => ({ title, description, href }));

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addGlobalData("soccerClubs", SOCCER_CLUBS);
  eleventyConfig.addGlobalData("raceGarages", RACE_TEAMS.map(({ name, color }, index) =>
    ({ team: name, color, project: garageProjects[index] })));
  eleventyConfig.addGlobalData("garageProjects", garageProjects);

  return {
    dir: {
      input: "src",
      output: "_site",
    },
  };
}
