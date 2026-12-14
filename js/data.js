/* StreamHub demo data — original fictional channels & titles, clearly demo content.
   Thumbnails are generated locally as SVG data URIs (no external images needed). */
const PALETTES = [
  ["#ff3d3d","#ffb03d"], ["#3d7bff","#3dffd0"], ["#8a3dff","#ff3d9d"],
  ["#0fb981","#a8e063"], ["#f5a623","#f76b1c"], ["#00c6ff","#0072ff"]
];

function thumb(seed, label) {
  const [a, b] = PALETTES[seed % PALETTES.length];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'>
    <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
      <stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs>
    <rect width='640' height='360' fill='url(#g)'/>
    <circle cx='${80 + (seed*53)%480}' cy='${60 + (seed*37)%240}' r='${40 + (seed*13)%60}' fill='rgba(255,255,255,.18)'/>
    <circle cx='${(seed*97)%640}' cy='${(seed*61)%360}' r='18' fill='rgba(0,0,0,.15)'/>
    <text x='50%' y='52%' text-anchor='middle' font-family='Arial' font-size='34' font-weight='bold' fill='rgba(255,255,255,.92)'>${label}</text>
  </svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

const VIDEOS = [
  { id:"v1", title:"Building a responsive layout from scratch — CSS Grid deep dive", channel:"PixelForge", subs:"412K subscribers", cat:"Coding", views:"128K views", age:"3 days ago", dur:"14:22", likes:8421, seed:0,
    desc:"A hands-on walkthrough of CSS Grid: auto-fill tracks, minmax, gap rhythm and how to avoid horizontal scroll on small screens. Demo content for the StreamHub interface." },
  { id:"v2", title:"Lo-fi study session — 1 hour of calm focus beats", channel:"NightTape", subs:"1.2M subscribers", cat:"Music", views:"2.4M views", age:"1 week ago", dur:"58:03", likes:91200, seed:1,
    desc:"Original demo track metadata. Sit back, focus, and enjoy a fictional chill session created for this interface demo." },
  { id:"v3", title:"Why JavaScript event loops confuse everyone (and how to fix that)", channel:"CodeCampus", subs:"890K subscribers", cat:"Coding", views:"540K views", age:"5 days ago", dur:"11:47", likes:32400, seed:2,
    desc:"Call stack, microtasks, macrotasks — explained with animated diagrams. Demo description text." },
  { id:"v4", title:"Street food tour: 10 dishes you must try in Istanbul", channel:"WanderBites", subs:"2.1M subscribers", cat:"Travel", views:"3.8M views", age:"2 weeks ago", dur:"22:15", likes:154000, seed:3,
    desc:"From simit to balık ekmek — a fictional food tour filmed for demo purposes." },
  { id:"v5", title:"Morning yoga flow for beginners — 15 minutes, no equipment", channel:"StillSpace", subs:"640K subscribers", cat:"Fitness", views:"890K views", age:"4 days ago", dur:"15:30", likes:47800, seed:4,
    desc:"Gentle full-body flow with clear cues. Always consult a professional before starting a new exercise routine. Demo content." },
  { id:"v6", title:"The match that changed football tactics forever", channel:"TacticsBoard", subs:"1.5M subscribers", cat:"Sports", views:"1.1M views", age:"1 week ago", dur:"18:44", likes:67200, seed:5,
    desc:"A tactical breakdown of a fictional match, illustrating pressing traps and build-up shapes. Demo analysis." },
  { id:"v7", title:"I rebuilt my portfolio with zero frameworks — here's why", channel:"PixelForge", subs:"412K subscribers", cat:"Coding", views:"210K views", age:"2 days ago", dur:"9:58", likes:18900, seed:2,
    desc:"Vanilla HTML, CSS and JS can still ship a fast, accessible portfolio. Demo commentary." },
  { id:"v8", title:"Synthwave sunset — original ambient mix", channel:"NightTape", subs:"1.2M subscribers", cat:"Music", views:"760K views", age:"3 weeks ago", dur:"45:12", likes:38900, seed:0,
    desc:"Fictional artist, fictional mix. Retro-leaning ambient sounds for the demo player." },
  { id:"v9", title:"Backpacking Japan on a budget: 7-day itinerary", channel:"WanderBites", subs:"2.1M subscribers", cat:"Travel", views:"2.9M views", age:"1 month ago", dur:"26:40", likes:121000, seed:1,
    desc:"Rail passes, ryokan alternatives and street eats — a demo travel guide with sample numbers." },
  { id:"v10", title:"Strength training myths that keep stalling your progress", channel:"StillSpace", subs:"640K subscribers", cat:"Fitness", views:"430K views", age:"6 days ago", dur:"12:05", likes:22100, seed:3,
    desc:"Progressive overload, recovery and realistic expectations — demo educational content." },
  { id:"v11", title:"Designing dark mode that people actually enjoy", channel:"DesignDeck", subs:"380K subscribers", cat:"Design", views:"320K views", age:"4 days ago", dur:"16:20", likes:27500, seed:4,
    desc:"Contrast ratios, elevation, and why pure black isn't always the answer. Demo design talk." },
  { id:"v12", title:"How neural networks learn — explained with paper and pen", channel:"CodeCampus", subs:"890K subscribers", cat:"Coding", views:"1.4M views", age:"2 weeks ago", dur:"21:37", likes:88300, seed:5,
    desc:"Backpropagation without the math degree. Demo explainer video metadata." }
];

VIDEOS.forEach(v => { v.thumb = thumb(v.seed, v.cat.toUpperCase()); v.thumbAlt = "Thumbnail for: " + v.title; });

const SEED_COMMENTS = {
  v1: [{ user:"Maya", text:"The minmax explanation finally made it click for me. Thanks!", age:"2h ago" },
       { user:"DevOnTheGo", text:"Great pacing — no filler, straight to the point.", age:"5h ago" }],
  v2: [{ user:"study_grind", text:"Perfect background for late-night revision sessions.", age:"1d ago" }],
  v4: [{ user:"FoodieFerhat", text:"Number 7 is criminally underrated!", age:"3d ago" }]
};