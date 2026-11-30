import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = "Rocks, Earth's Interior, Plate Tectonics, Folding, Faulting, Earthquakes & Volcanism";
const TAG = LIKELY_REPEATED_TAG;

export const geographyTopic03: Question[] = [
  {
    id: 81,
    text: "Ordered from the outermost surface inward to the centre, what are the three primary concentric compositional layers of the Earth?",
    options: [
      "Crust (Lithosphere upper part), Mantle, and Core (Barysphere)",
      "Mantle, Crust, Core",
      "Sima, Atmosphere, Sial",
      "Hydrosphere, Core, Mantle"
    ],
    correctAnswer: 0,
    explanation: "Earth's interior comprises the thin rigid Crust (divided into continental SIAL and oceanic SIMA), the thick silicate Mantle (including asthenosphere), and the dense nickel-iron Core (NIFE).",
    speedTactic: "Layers outside-in: Crust (SIAL/SIMA) -> Mantle -> Outer/Inner Core (NIFE)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 82,
    text: "Which mineral pairs explain the chemical acronyms SIAL and SIMA for continental and oceanic crust respectively?",
    options: [
      "Silver & Aluminium; Silver & Magnesium",
      "Silica & Aluminium (lighter granitic continental crust); Silica & Magnesium (denser basaltic oceanic crust)",
      "Sodium & Iron; Silicon & Manganese",
      "Sulphur & Iodine; Silica & Iron"
    ],
    correctAnswer: 1,
    explanation: "Less dense SIAL (granitic, ~2.7 g/cm³) forms thick continents floating above denser SIMA (basaltic, ~3.0 g/cm³) forming ocean floors.",
    speedTactic: "SIAL = Silica + Aluminium (light continents); SIMA = Silica + Magnesium (dense ocean floor)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 83,
    text: "What boundary separates Earth's crust from the underlying upper mantle, identified by a sharp jump in seismic wave velocity?",
    options: [
      "Lehmann discontinuity",
      "Gutenberg discontinuity",
      "Mohorovičić (Moho) discontinuity",
      "Conrad discontinuity"
    ],
    correctAnswer: 2,
    explanation: "The Moho marks the crust–mantle boundary; the Gutenberg discontinuity marks the mantle–outer core boundary.",
    speedTactic: "Crust/Mantle = MOHO; Mantle/Core = GUTENBERG!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 84,
    text: "Why do seismologists know that Earth's Outer Core is liquid while the Inner Core is solid?",
    options: [
      "Volcanoes erupt pure liquid nickel",
      "Ocean water seeps into the outer core",
      "Deep mines have reached 3,000 km depth",
      "Seismic Shear (S) waves cannot travel through liquids and disappear at the outer core boundary, whereas Pressure (P) waves slow down and refract"
    ],
    correctAnswer: 3,
    explanation: "S-waves propagate only through solids, creating an S-wave shadow zone beyond 103°—proving the outer core is molten while extreme pressure keeps the inner core solid.",
    speedTactic: "S-waves (Secondary/Shear) stop in liquids -> Proves Outer Core is LIQUID!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 85,
    text: "Why are igneous rocks often called 'primary rocks'?",
    options: [
      "They always contain plant fossils",
      "They form directly from cooling and solidification of molten magma or lava, serving as the ultimate parent source from which sedimentary and metamorphic rocks derive",
      "They occur exclusively in deserts",
      "They are softer than chalk"
    ],
    correctAnswer: 1,
    explanation: "Igneous rocks (granite, basalt, gabbro) are crystalline, non-stratified, and completely devoid of fossils because molten rock destroys organic remains.",
    speedTactic: "Igneous = Crystalline, NO strata, NO fossils; Plutonic (slow/large crystals = Granite) vs Volcanic (fast/fine = Basalt)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 86,
    text: "How does crystal size in granite compare with basalt, and what explains the difference?",
    options: [
      "Granite is metamorphic",
      "Basalt has huge crystals because it cooled underwater",
      "Granite cools slowly deep underground (plutonic/intrusive) producing coarse visible crystals, whereas basalt cools rapidly at the surface (volcanic/extrusive) producing fine-grained crystals",
      "Both form by river deposition"
    ],
    correctAnswer: 2,
    explanation: "Slow cooling inside the crust allows mineral atoms time to grow large crystals (granite, gabbro); rapid surface cooling yields microscopic crystals (basalt) or glass (obsidian).",
    speedTactic: "Deep/Slow cooling = Coarse crystals (Granite); Surface/Fast cooling = Fine crystals (Basalt)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 87,
    text: "Which rock pair correctly matches an original rock with its METAMORPHIC equivalent formed under intense heat and pressure?",
    options: [
      "Limestone -> Basalt; Shale -> Sandstone",
      "Granite -> Chalk; Coal -> Siltstone",
      "Basalt -> Limestone; Marble -> Clay",
      "Limestone -> Marble; Sandstone -> Quartzite; Shale/Clay -> Slate"
    ],
    correctAnswer: 3,
    explanation: "Classic JAMB metamorphic transformations: Limestone -> Marble; Sandstone -> Quartzite; Shale/Mudstone -> Slate/Schist; Granite -> Gneiss; Coal -> Graphite/Diamond.",
    speedTactic: "Limestone->Marble; Sandstone->Quartzite; Shale->Slate; Granite->Gneiss!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 88,
    text: "Which distinctive combination of features identifies SEDIMENTARY rocks (such as sandstone, limestone, shale, and coal)?",
    options: [
      "Layered bedding planes (stratification), rounded/cemented grains or chemical precipitates, and frequent presence of plant/animal fossils",
      "Foliated gneissic banding formed at 800°C",
      "Complete absence of pores",
      "Glassy texture and volcanic gas bubbles"
    ],
    correctAnswer: 0,
    explanation: "Sedimentary rocks are stratified (laid down in layers), often porous/permeable, and preserve fossils—also hosting petroleum, natural gas, coal, and limestone.",
    speedTactic: "Sedimentary = Stratified layers + Fossils + Hosts Oil/Coal/Gas!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 89,
    text: "Distinguish between mechanically, chemically, and organically formed sedimentary rocks using a correct example of each.",
    options: [
      "Mechanical = Coal; Chemical = Sandstone; Organic = Rock salt",
      "Mechanical = Marble; Chemical = Basalt; Organic = Granite",
      "Mechanical = Sandstone/Shale; Chemical = Rock salt/Gypsum; Organic = Coal/Chalk",
      "Mechanical = Gneiss; Chemical = Slate; Organic = Quartzite"
    ],
    correctAnswer: 2,
    explanation: "Mechanically formed rocks come from eroded rock fragments (sandstone, conglomerate); chemically formed from evaporated minerals (rock salt, potash, gypsum); organically formed from plant/shell remains (coal, chalk, shelly limestone).",
    speedTactic: "Mechanical = Sandstone/Shale; Chemical = Rock Salt/Gypsum; Organic = Coal/Chalk!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 90,
    text: "What primary driving mechanism powers the movement of Earth's lithospheric tectonic plates over the plastic asthenosphere?",
    options: [
      "Tidal attraction of Mars",
      "Surface ocean currents",
      "Seasonal wind belts",
      "Thermal convection currents in the hot mantle (assisted by slab pull and ridge push)"
    ],
    correctAnswer: 3,
    explanation: "Radioactive heat inside Earth's interior drives slow mantle convection currents, pulling plates apart at divergent ridges and dragging dense oceanic slabs down at subduction trenches.",
    speedTactic: "Plate Tectonics engine = Mantle CONVECTION CURRENTS (+ slab pull / ridge push)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 91,
    text: "What major landforms characterize a CONVERGENT (destructive) boundary where a dense oceanic plate collides with a lighter continental plate (e.g., Nazca vs South America)?",
    options: [
      "Deep ocean trench (subduction zone), volcanic arc, fold mountains (Andes), and powerful earthquakes",
      "Only transform strike-slip faults",
      "Coral atolls without volcanoes",
      "Mid-oceanic spreading ridge and rift valley"
    ],
    correctAnswer: 0,
    explanation: "Dense basaltic oceanic crust subducts beneath lighter granitic continental crust, producing a deep oceanic trench, explosive andesitic volcanoes, and young fold mountains.",
    speedTactic: "Oceanic + Continental Convergence = Trench + Subduction + Fold Mountains + Explosive Volcanoes!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 92,
    text: "Why did the collision of the Indian Plate with the Eurasian Plate create the towering Himalayas with few active volcanoes?",
    options: [
      "Because the plates slid horizontally past each other",
      "Because two buoyant continental plates collided—neither easily subducts deeply into the mantle, causing intense crustal crumpling and uplift instead",
      "Because India consists of solid diamond",
      "Because oceanic water cooled the magma"
    ],
    correctAnswer: 1,
    explanation: "Continent–continent collision (like Himalayas and Alps) thickens and folds crust upward to extreme altitudes, producing frequent shallow-to-intermediate earthquakes rather than volcanic chains.",
    speedTactic: "Continent + Continent Collision = Towering Fold Mountains (Himalayas/Alps) + Earthquakes!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 93,
    text: "What occurs along a DIVERGENT (constructive) plate boundary such as the Mid-Atlantic Ridge or the East African Rift Valley?",
    options: [
      "Old oceanic crust is destroyed in deep trenches",
      "Fold mountains like the Rockies buckle upward",
      "No seismic or volcanic activity occurs",
      "Plates pull apart under tension, allowing basaltic magma to well up and form new crust, rift valleys, and submarine volcanic ridges"
    ],
    correctAnswer: 3,
    explanation: "Continental rifting (East African Rift) can eventually split a continent into a new ocean basin (like the Red Sea and Atlantic Ocean).",
    speedTactic: "Divergent = Pulling apart (Tension) -> New crust + Mid-Ocean Ridges + Rift Valleys!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 94,
    text: "Which type of plate boundary is represented by the San Andreas Fault in California, where plates slide horizontally past each other?",
    options: [
      "Transform (conservative) boundary—causing severe shallow earthquakes without creating or destroying crust",
      "Convergent destructive boundary",
      "Subduction trench",
      "Divergent constructive boundary"
    ],
    correctAnswer: 0,
    explanation: "Transform boundaries conserve lithosphere (no new magma or trenches), yet locked friction releases violent shallow earthquakes.",
    speedTactic: "Transform (Conservative) = Plates slide laterally (San Andreas Fault) -> Shallow earthquakes, no volcanoes!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 95,
    text: "In structural geology, what distinguishes an ANTICLINE from a SYNCLINE?",
    options: [
      "Anticlines contain only granite",
      "An anticline is an upward-arching ridge crest of folded rock; a syncline is a downward-sagging trough",
      "Anticlines form only by tension; synclines by erosion",
      "Synclines are always volcanic craters"
    ],
    correctAnswer: 1,
    explanation: "Lateral compression bends strata into alternating upfolds (anticlines—shaped like an 'A') and downfolds (synclines—shaped like a smile/'S'ink).",
    speedTactic: "Anticline = Arch ('A' upward); Syncline = Sink/Trough (downward)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 96,
    text: "Which fold type occurs when intense one-sided compressional force pushes one limb completely over the other so both limbs lie nearly horizontal?",
    options: [
      "Simple symmetrical fold",
      "Monocline",
      "Recumbent fold (or overthrust nappe if fractured)",
      "Block fault"
    ],
    correctAnswer: 2,
    explanation: "Increasing compression asymmetry progresses: Symmetrical -> Asymmetrical -> Overfold -> Recumbent fold -> Overthrust fold (nappe).",
    speedTactic: "Compression progression: Symmetrical -> Asymmetrical -> Overfold -> Recumbent -> Overthrust!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 97,
    text: "Distinguish a NORMAL fault from a REVERSE fault in terms of crustal stress.",
    options: [
      "Normal faults result from TENSIONAL forces (hanging wall drops down); reverse faults result from COMPRESSIONAL forces (hanging wall pushed up)",
      "Normal faults occur only underwater",
      "Reverse faults result from tension",
      "Both result from lateral shearing only"
    ],
    correctAnswer: 0,
    explanation: "Tension stretches crust and drops blocks downward along steep normal faults; compression shortens crust and thrusts rock upward along reverse/thrust faults.",
    speedTactic: "Normal fault = TENSION (hanging wall down); Reverse fault = COMPRESSION (hanging wall up)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 98,
    text: "What pair of landforms is produced by block faulting when central crustal blocks either subside between parallel faults or stand uplifted above surrounding lowlands?",
    options: [
      "Anticline and syncline",
      "Rift valley (graben) and Block mountain (horst)",
      "Caldera and batholith",
      "Barchan and seif"
    ],
    correctAnswer: 1,
    explanation: "Examples include the East African Rift Valley (graben) alongside Mount Ruwenzori (horst), or the Rhine Rift Valley between the Vosges and Black Forest horsts.",
    speedTactic: "Sunken fault block = GRABEN (Rift Valley); Uplifted block = HORST (Block Mountain)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 99,
    text: "What is the key difference between the FOCUS (hypocentre) and the EPICENTRE of an earthquake?",
    options: [
      "Focus is the surface point of greatest shaking; epicentre is underground",
      "Focus occurs only under oceans",
      "Focus is the exact underground origin where rock rupture begins; epicentre is the point on Earth's surface vertically above the focus",
      "Both refer to volcanic craters"
    ],
    correctAnswer: 2,
    explanation: "Seismic energy radiates outward from the underground focus; damage is normally severest near the directly overhead epicentre.",
    speedTactic: "Focus = Underground origin; Epicentre = Surface point directly above focus!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 100,
    text: "Which statement accurately contrasts the Richter (Moment Magnitude) scale and the Modified Mercalli scale?",
    options: [
      "Mercalli uses seismographs; Richter uses questionnaires",
      "Every magnitude 6 earthquake causes identical Mercalli damage everywhere",
      "Both measure wind speed",
      "Richter/Moment Magnitude measures the instrumental energy released at the focus (logarithmic); Mercalli measures observed surface intensity and damage (I–XII)"
    ],
    correctAnswer: 3,
    explanation: "Magnitude is a single instrumental number per quake (each +1 step ≈ 32× more energy); Mercalli intensity varies with distance, depth, soil type, and building quality.",
    speedTactic: "Richter/Moment = Energy released (seismograph); Mercalli = Observed damage/intensity (I–XII)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 101,
    text: "Which intrusive igneous feature forms a huge dome-shaped magma body deep in the crust, often exposed later by prolonged erosion as rugged granite highlands (like Nigeria's Jos Plateau inselbergs)?",
    options: [
      "Caldera",
      "Batholith",
      "Dyke",
      "Sill"
    ],
    correctAnswer: 1,
    explanation: "A batholith is the largest discordant pluton deep underground; smaller mushroom-shaped concordant domes are laccoliths, vertical sheets are dykes, and horizontal sheets between bedding planes are sills.",
    speedTactic: "Intrusions: Batholith = huge base; Laccolith = mushroom; Sill = horizontal; Dyke = vertical cross-cutter!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 102,
    text: "How does a DYKE differ structurally from a SILL in intrusive volcanism?",
    options: [
      "A sill erupts onto Earth's surface",
      "A dyke is always made of limestone",
      "A dyke cuts vertically/steeply across rock strata (discordant), whereas a sill intrudes horizontally parallel to existing bedding planes (concordant)",
      "Sills occur only in deserts"
    ],
    correctAnswer: 2,
    explanation: "Remember 'Sill = horizontal like a window sill'; 'Dyke = vertical wall cutting across layers'—exposed dykes often stand as walls while sills form waterfalls/ledges.",
    speedTactic: "Sill = Horizontal (window sill, concordant); Dyke = Vertical (wall, discordant)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 103,
    text: "Contrast the eruptive style and shape of a basic (shield) volcano with an acidic (viscous composite) volcano.",
    options: [
      "Shield volcanoes erupt only ash without lava",
      "Both produce identical flat plains",
      "Acidic lava is very runny and builds wide gentle shields",
      "Basic (basaltic) lava is fluid/low-silica, flowing far gently to build broad shield cones (e.g., Mauna Loa), whereas acidic lava is thick/high-silica, trapping gases to trigger violent eruptions and steep cones"
    ],
    correctAnswer: 3,
    explanation: "Low silica = fluid basic lava = gentle effusive shield volcanoes (Hawaii); High silica = viscous acidic lava = plugged vents, explosive pyroclasts, steep stratovolcanoes (Mt. St. Helens, Vesuvius).",
    speedTactic: "Basic/Low silica = Fluid, gentle, wide SHIELD; Acidic/High silica = Viscous, explosive, steep CONE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 104,
    text: "How is a giant volcanic CALDERA (such as Ngorongoro Crater in Tanzania or Lake Toba) formed?",
    options: [
      "When a massive explosive eruption empties the underlying magma chamber, causing the volcano summit to collapse inward into a huge basin",
      "By river meanders cutting across basalt",
      "By wind scouring loose desert sand",
      "By glacier carving"
    ],
    correctAnswer: 0,
    explanation: "Unlike a small summit vent crater, a caldera measures kilometres across due to catastrophic roof collapse into the emptied magma chamber—often filling with water as a caldera lake.",
    speedTactic: "Caldera = Giant collapse basin after magma chamber empties (e.g., Ngorongoro)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 105,
    text: "Which active West African stratovolcano along the Cameroon Volcanic Line last erupted in the 21st century and rises over 4,000 m near the Atlantic coast?",
    options: [
      "Mount Kilimanjaro",
      "Biu Plateau",
      "Mount Cameroon (Fako)",
      "Idanre Hills"
    ],
    correctAnswer: 2,
    explanation: "Mount Cameroon (4,095 m) is an active volcanic horst along the Cameroon Volcanic Line extending from Bioko/São Tomé islands inland toward Nigeria's Adamawa/Biu Highlands.",
    speedTactic: "Active West African volcano = Mount Cameroon (Cameroon Volcanic Line)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 106,
    text: "Despite catastrophic hazards, why do millions of people farm densely around volcanic slopes (e.g., Mount Etna, Java, East African Highlands)?",
    options: [
      "Lava prevents rainfall",
      "Earthquakes increase crop height",
      "Volcanic ash sterilizes weeds permanently",
      "Weathered volcanic ash and basalt break down into exceptionally fertile mineral-rich soils, supplemented by geothermal energy and scenic tourism"
    ],
    correctAnswer: 3,
    explanation: "Potassium, phosphorus, and trace minerals in volcanic tephra/basalt make volcanic soils among Earth's most productive agricultural lands.",
    speedTactic: "Volcanic Benefits = Ultra-fertile soils + Geothermal power (Kenya Rift) + Mineral ores + Tourism!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 107,
    text: "What distinguishes a 'geyser' from an ordinary 'hot spring' in areas of waning volcanic heat?",
    options: [
      "A geyser periodically erupts jets of superheated steam and boiling water explosively into the air due to constricted underground plumbing, whereas a hot spring flows calmly",
      "Hot springs occur only inside craters",
      "Hot springs contain frozen ice",
      "Geysers emit only dry lava"
    ],
    correctAnswer: 0,
    explanation: "Narrow constricted conduits trap superheated water under pressure until flash-boiling blasts steam/water skyward periodically (e.g., Old Faithful in Yellowstone, Iceland).",
    speedTactic: "Geyser = Periodic explosive steam/water jet; Hot spring = Steady warm flow!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 108,
    text: "Where do ~75–80% of the world's active volcanoes and largest earthquakes occur?",
    options: [
      "Along the central Sahara Desert",
      "Around the Circum-Pacific Belt ('Pacific Ring of Fire')",
      "Across the Canadian Shield",
      "Inside the Siberian Plain"
    ],
    correctAnswer: 1,
    explanation: "Subduction boundaries ringing the Pacific Ocean (Japan, Philippines, Indonesia, Alaska, Andes) generate intense seismic and explosive volcanic belts.",
    speedTactic: "Global hotspot = Circum-Pacific 'Ring of Fire' (subduction zones)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 109,
    text: "What geological evidence did Alfred Wegener cite in 1912 to support his theory of Continental Drift (breakup of Pangaea)?",
    options: [
      "GPS measurements of plate velocities",
      "Magnetic stripes on ocean floors",
      "Sonar depth maps of the Mariana Trench",
      "Jigsaw-fit coastlines (South America & Africa), identical Mesosaurus fossils across oceans, matching rock belts/fold chains, and ancient glacial striations in tropical India/Africa"
    ],
    correctAnswer: 3,
    explanation: "Wegener proved continents once formed Pangaea (~250 Ma) using jigsaw fit, fossils, rock continuity, and paleoclimate; later seafloor spreading and paleomagnetism supplied the missing mechanism!",
    speedTactic: "Wegener Evidence = Coastline jigsaw fit + Identical fossils + Matching rock strata + Glacial scars!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 110,
    text: "What is 'isostasy' in earth science?",
    options: [
      "The gravitational equilibrium whereby Earth's lighter crust floats at varying elevations upon the denser plastic mantle—rising slowly when ice sheets melt or mountains erode",
      "Horizontal sliding along transform faults",
      "Magnetic reversal of Earth's poles",
      "Rapid cooling of oceanic basalt"
    ],
    correctAnswer: 0,
    explanation: "Like wooden blocks floating in water, thicker mountain roots sink deeper (Airy isostasy); removing weight (melting Scandinavian ice) triggers slow isostatic rebound.",
    speedTactic: "Isostasy = Crustal floating balance on mantle (erosion/ice melt -> slow uplift rebound)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 111,
    text: "Distinguish between 'fold mountains' formed during the Alpine/Himalayan (Tertiary) orogeny and worn ancient 'residual mountains' (like Nigeria's Idanre or Jos highlands).",
    options: [
      "Fold mountains have gentle rounded domes; residual mountains are razor-sharp",
      "Young fold mountains (Alps, Himalayas, Rockies, Andes) are lofty, jagged, seismically active chains buckled recently; residual mountains remain standing because resistant rock cores survived prolonged denudation of surrounding soft strata",
      "Residual mountains always erupt magma",
      "Fold mountains consist solely of coral"
    ],
    correctAnswer: 1,
    explanation: "Resistant batholiths/quartzites remain as inselbergs, monadnocks, or plateaus after millions of years of erosion strip weaker cover rocks.",
    speedTactic: "Young Fold = Jagged, lofty, recent compression (Alps/Himalayas); Residual = Resistant core left after erosion!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 112,
    text: "What triggers a catastrophic ocean 'tsunami' wave rather than ordinary wind waves?",
    options: [
      "High spring tides at full moon",
      "Warm ocean currents meeting cold currents",
      "Sudden vertical displacement of the seafloor caused by a major undersea earthquake, submarine landslide, or volcanic eruption",
      "Tropical cyclones passing over beaches"
    ],
    correctAnswer: 2,
    explanation: "In deep water tsunamis travel silently at jet speeds (~700–800 km/h) with small height, then pile up into destructive walls of water upon reaching shallow coasts.",
    speedTactic: "Tsunami trigger = Vertical seafloor displacement (usually subduction quake), NOT wind!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 113,
    text: "What are the two principal types of 'metamorphism' that transform pre-existing rocks?",
    options: [
      "Thermal (contact) metamorphism near hot magma intrusions, and Regional (dynamic) metamorphism under mountain-building pressure and heat over wide areas",
      "Biological and tidal metamorphism",
      "Hydraulic and aeolian metamorphism",
      "Solar and lunar metamorphism"
    ],
    correctAnswer: 0,
    explanation: "Contact metamorphism bakes adjacent country rock around plutons (e.g., limestone -> marble), while regional metamorphism transforms huge belts during plate collision (shale -> slate -> schist -> gneiss).",
    speedTactic: "Contact = Local heat near magma; Regional = Wide mountain-building heat + pressure!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 114,
    text: "What economic importance makes sedimentary rock basins (such as Nigeria's Niger Delta and Anambra Basin) crucial to national revenue?",
    options: [
      "They yield diamonds exclusively",
      "They host porous reservoir sandstones and organic source shales containing crude oil, natural gas, coal, and limestone for cement",
      "They provide pure gold veins in basalt",
      "They generate geothermal electricity"
    ],
    correctAnswer: 1,
    explanation: "Petroleum, natural gas, coal (Enugu), and limestone (Ewekoro, Obajana, Ashaka) are all anchored in sedimentary formations.",
    speedTactic: "Sedimentary economic wealth = Crude Oil + Natural Gas + Coal + Limestone!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 115,
    text: "How are active, dormant, and extinct volcanoes classified?",
    options: [
      "By lava colour",
      "By distance from the Equator",
      "Active = erupting or erupted in historical times with ongoing magma activity; Dormant = quiet for long periods but capable of erupting again; Extinct = eroded with dead magma supply unlikely ever to erupt",
      "By height above sea level"
    ],
    correctAnswer: 2,
    explanation: "Examples: Active (Mt. Cameroon, Etna, Kilauea); Dormant (Mt. Fuji, Vesuvius); Extinct (Mt. Kenya, Kilimanjaro's Kibo is nearly dormant/extinct, Edinburgh Castle rock).",
    speedTactic: "Active = Erupting now/recently; Dormant = Sleeping (may wake); Extinct = Dead forever!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 116,
    text: "Which process describes molten magma solidifying INTO a dome that arches overlying sedimentary beds upward without breaking through to the surface?",
    options: [
      "Volcanic neck",
      "Phacolith",
      "Lopolith",
      "Laccolith"
    ],
    correctAnswer: 3,
    explanation: "A laccolith is a flat-bottomed, dome-topped concordant intrusion pushing overlying strata upward like a mushroom (differing from a saucer-shaped lopolith).",
    speedTactic: "Laccolith = Dome/mushroom arch; Lopolith = Saucer/basin shape!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 117,
    text: "What is a 'volcanic plug (neck)' such as Wase Rock in Plateau State, Nigeria?",
    options: [
      "A shallow muddy lagoon",
      "Hardened magma inside a volcano's vertical conduit left standing as a steep solitary spire after softer outer ash cones erode away",
      "A collapsed caldera filled with snow",
      "A horizontal basalt plateau"
    ],
    correctAnswer: 1,
    explanation: "Resistant solidified pipe rock outlasts surrounding volcanic tuff/ash—forming dramatic steep-sided pillars like Wase Rock and Shiprock.",
    speedTactic: "Volcanic Plug/Neck = Eroded cone leaving hardened vertical conduit core (e.g., Wase Rock)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 118,
    text: "Why do metamorphic rocks such as schist and gneiss often exhibit 'foliation' (parallel mineral alignment or banding)?",
    options: [
      "Because air bubbles flattened during cooling",
      "Because tree roots pressed the rock",
      "Because intense directed tectonic pressure during regional metamorphism forces platy minerals (like mica) to align perpendicular to stress",
      "Because rivers deposited them seasonally"
    ],
    correctAnswer: 2,
    explanation: "Directed compressional stress reorganizes crystals into parallel sheets/bands (foliation); non-foliated rocks like marble and quartzite form from uniform minerals under heat/uniform pressure.",
    speedTactic: "Directed pressure -> Parallel platy alignment = FOLIATION (Slate -> Schist -> Gneiss)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 119,
    text: "Which statement accurately traces the 'Rock Cycle'?",
    options: [
      "The total mass of crustal rocks disappears annually",
      "Igneous rocks can only change into metamorphic rocks and never into sediments",
      "Metamorphic rocks cannot melt into magma",
      "Any rock class (igneous, sedimentary, metamorphic) can transform into any other over geological time via weathering/lithification, heat/pressure, or melting/cooling"
    ],
    correctAnswer: 3,
    explanation: "Through uplift, erosion, burial, metamorphism, and remelting, Earth continuously recycles crustal materials across all three rock families.",
    speedTactic: "Rock Cycle = Dynamic multi-directional loop linking Igneous <-> Sedimentary <-> Metamorphic!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 120,
    text: "Why are 'stepped fault scarps' and 'hanging valleys' sometimes formed along fault zones rather than solely by glaciers?",
    options: [
      "Repeated vertical movements along multiple parallel normal faults create stair-like fault scarps (fault-line scarps after differential erosion)",
      "Wind blows cliffs into steps",
      "Rivers freeze underground",
      "Limestone dissolves upward"
    ],
    correctAnswer: 0,
    explanation: "Faulting offsets strata vertically along steep fault scarps; rivers crossing newly uplifted fault scarps plunge over fault-scarp waterfalls.",
    speedTactic: "Parallel normal faults dropping sequentially = Stepped fault scarps + waterfalls!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  }
];
