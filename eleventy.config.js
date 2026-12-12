import { SOCCER_CLUBS } from "./src/assets/soccer-game.js";
import { RACE_TEAMS } from "./src/assets/race-field.js";

const garageProjects = [
  ["Personal Portfolio", "An Eleventy portfolio with a moving library scene, a draggable book, and playable chapter venues.", "https://github.com/brianabariteau/personal_website_portfolio"],
  ["Game Programming Final Project", "A group final project for Game Programming.", "https://github.com/JAC-CS-Game-Programming-F26/game-programming-final-project-group-11"],
  ["MythoBattle", "A Greek mythology browser game with 20 playable gods, single-player play, and local matches.", "https://github.com/brianabariteau/MythoBattle"],
  ["PhishGuard", "A security project.", "https://github.com/WilliamDFraser/PhishGuard"],
  ["GitDressed", "A Web Programming II project.", "https://github.com/sarah-xq/gitdressed-frontend"],
  ["Autodidact", "A ConUHacks project.", "https://github.com/ChristopherCardoza/Autodidact"],
  ["Seen It", "A personal tracker for games watched, built with AI.", "https://github.com/brianabariteau/seen-it"],
  ["The Football Tribunal", "A football project that’s still in development.", "https://github.com/brianabariteau/The-Football-Tribunal"],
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
