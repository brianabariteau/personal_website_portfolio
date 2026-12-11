import { SOCCER_CLUBS } from "./src/assets/soccer-game.js";

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addGlobalData("soccerClubs", SOCCER_CLUBS);

  return {
    dir: {
      input: "src",
      output: "_site",
    },
  };
}
