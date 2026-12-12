import { SOCCER_CLUBS } from "./src/assets/soccer-game.js";
import { RACE_TEAMS } from "./src/assets/race-field.js";

const portfolioSource = "https://github.com/brianabariteau/personal_website_portfolio";
const garageProjects = [
  ["Personal Portfolio", "An Eleventy portfolio with a moving library scene, a draggable book, and playable chapter venues.", portfolioSource, "View on GitHub"],
  ["Hockey Skills Game", "A Bell Centre hockey game with team selection, goalie saves, and playable skill challenges.", "#skills", "Open the skills chapter"],
  ["MythoBattle", "A Greek mythology browser game with 20 playable gods, single-player play, and local matches.", "https://github.com/brianabariteau/MythoBattle", "View on GitHub"],
  ["Hockey Card Collection", "Tear open packs, file cards into club binders, and flip Illustration Foils to watch career highlights.", "#interests", "Open the interests chapter"],
  ["Soccer Match", "A playable soccer match with passing, shooting, teammates, and referee decisions.", "#education", "Open the education chapter"],
  ["Stadium Atlas", "Explore the home grounds of the clubs featured in the soccer game.", "#education", "Find Home stadiums"],
  ["Figure Skating Rink", "A third-person rink with edge control, crossovers, skating audio, and a coach by the boards.", "#experience", "Open the experience chapter"],
  ["Skating Trick Coach", "Learn jumps and spins with timing feedback, then practise them on the rink.", "#experience", "Visit the rink"],
  ["Interactive Book", "The library book uses pointer gestures, page-turn animation, and keyboard navigation.", portfolioSource + "/blob/main/src/assets/portfolio.js", "View the code"],
  ["Library Scene", "A layered reading room with a responsive shelf view and an animated transition into the book.", portfolioSource + "/blob/main/src/assets/portfolio.css", "View the styles"],
  ["Game Audio", "A shared sound system drives the engine, grandstands, ice, and chapter sound effects.", portfolioSource + "/blob/main/src/assets/site-audio.js", "View the audio code"],
];

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addGlobalData("soccerClubs", SOCCER_CLUBS);
  eleventyConfig.addGlobalData("raceGarages", RACE_TEAMS.map(({ name, color }, index) => {
    const [title, description, href, action] = garageProjects[index];
    return { team: name, color, title, description, href, action, external: !href.startsWith("#") };
  }));

  return {
    dir: {
      input: "src",
      output: "_site",
    },
  };
}
