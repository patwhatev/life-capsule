// single source for the main nav, each section's subnav, and the mobile breadcrumb
const SECTIONS = [
  {
    name: "Music",
    path: "music",
    subs: [
      { name: "Saint With Acne", id: "saintwithacne" },
      { name: "PatrickEverman", id: "patrickeverman" },
      { name: "Patwhatev", id: "patwhatev" },
      { name: "Why7Not", id: "why7not" },
      { name: "Bluebird", id: "bluebird" },
      { name: "Bronson", id: "bronson" },
      { name: "Catcher", id: "catcher" },
      { name: "Horses", id: "horses" },
    ],
  },
  {
    name: "Photographs",
    path: "photos",
    subs: [
      { name: "2016", id: "2016" },
      { name: "2017", id: "2017" },
      { name: "2018", id: "2018" },
      { name: "2019", id: "2019" },
      { name: "2021", id: "2021" },
      { name: "2023", id: "2023" },
      { name: "2024", id: "2024" },
      { name: "tv", id: "tv" },
    ],
  },
  {
    name: "Video",
    path: "video",
    subs: [
      { name: "skateboarding", id: "skateboarding" },
      { name: "why7not", id: "why7not" },
    ],
  },
  { name: "Writing", path: "writing", subs: [] },
  { name: "Boner Pills", path: "boner-pills", subs: [] },
];

export const subsOf = path => SECTIONS.find(s => s.path === path).subs;

export default SECTIONS;
