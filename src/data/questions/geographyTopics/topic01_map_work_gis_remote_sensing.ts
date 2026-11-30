import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Map Reading, Scale, Bearings, Relief, GIS & Remote Sensing';
const TAG = LIKELY_REPEATED_TAG;

export const geographyTopic01: Question[] = [
  {
    id: 1,
    text: "Convert the representative fraction (RF) scale 1:50,000 into a statement scale in centimetres to kilometres.",
    options: [
      "1 cm represents 0.5 km (or 2 cm represent 1 km)",
      "1 cm represents 50 km",
      "2 cm represent 5 km",
      "1 cm represents 5 km"
    ],
    correctAnswer: 0,
    explanation: "Since 1 km = 100,000 cm, divide 50,000 cm by 100,000 = 0.5 km. Therefore 1 cm on the map represents 0.5 km (500 m) on the ground, or 2 cm represent 1 km.",
    speedTactic: "Divide RF denominator by 100,000 to get km per 1 cm: 50,000 / 100,000 = 0.5 km!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 2,
    text: "Two towns are 8.4 cm apart on a topographical map drawn to a scale of 1:25,000. What is the actual straight-line ground distance between them?",
    options: [
      "1.05 km",
      "2.10 km",
      "4.20 km",
      "21.0 km"
    ],
    correctAnswer: 1,
    explanation: "At 1:25,000, 1 cm = 0.25 km. Multiply 8.4 cm × 0.25 km/cm = 2.10 km.",
    speedTactic: "1:25,000 means 1 cm = 0.25 km (4 cm = 1 km) -> 8.4 / 4 = 2.10 km!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 3,
    text: "A rectangular forest reserve measures 4 cm by 3 cm on a map with scale 1:100,000. What is the actual ground area of the forest reserve?",
    options: [
      "1.2 km²",
      "6 km²",
      "12 km²",
      "120 km²"
    ],
    correctAnswer: 2,
    explanation: "At 1:100,000, 1 cm = 1 km. Length = 4 × 1 km = 4 km and width = 3 × 1 km = 3 km. Actual ground area = 4 km × 3 km = 12 km².",
    speedTactic: "ALWAYS convert map sides to km FIRST before multiplying for area: 4 km × 3 km = 12 km²!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 4,
    text: "A square farmland measures 4 cm on each side on a map of scale 1:50,000. What is its true ground area?",
    options: [
      "8 km²",
      "2 km²",
      "16 km²",
      "4 km²"
    ],
    correctAnswer: 3,
    explanation: "At 1:50,000, 1 cm = 0.5 km. Side on ground = 4 × 0.5 km = 2 km. Area = 2 km × 2 km = 4 km².",
    speedTactic: "Side in km = 4 × 0.5 = 2 km -> Area = 2² = 4 km²!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 5,
    text: "If a map at scale 1:50,000 is enlarged to TWICE its original linear size, what is the new RF scale?",
    options: [
      "1:100,000",
      "1:25,000",
      "1:10,000",
      "1:200,000"
    ],
    correctAnswer: 1,
    explanation: "Enlarging a map makes features larger, so the scale fraction becomes larger (smaller denominator): (1/50,000) × 2 = 2/50,000 = 1:25,000.",
    speedTactic: "Enlarge by factor k -> DIVIDE denominator by k; Reduce by k -> MULTIPLY denominator by k!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 6,
    text: "A map drawn on a scale of 1:25,000 is reduced to one-quarter (1/4) of its original linear dimensions. What is the new scale?",
    options: [
      "1:6,250",
      "1:50,000",
      "1:100,000",
      "1:200,000"
    ],
    correctAnswer: 2,
    explanation: "Reducing by 1/4 multiplies the fraction by 1/4: (1/25,000) × (1/4) = 1/100,000.",
    speedTactic: "Reduction by 1/4 -> Multiply denominator by 4: 25,000 × 4 = 100,000 -> 1:100,000!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 7,
    text: "Which of the following representative fractions represents the LARGEST scale map?",
    options: [
      "1:250,000",
      "1:100,000",
      "1:50,000",
      "1:10,000"
    ],
    correctAnswer: 3,
    explanation: "Scale is a fraction (1/denominator). A smaller denominator produces a larger fraction, showing a smaller area in greater detail (1/10,000 > 1/50,000 > 1/100,000 > 1/250,000).",
    speedTactic: "SMALLEST denominator = LARGEST scale (most detail, e.g., 1:10,000 > 1:250,000)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 8,
    text: "If the forward (true) bearing of Town Q from Town P is 065°, what is the back bearing of Town P from Town Q?",
    options: [
      "245°",
      "025°",
      "115°",
      "295°"
    ],
    correctAnswer: 0,
    explanation: "Back bearing rule: if forward bearing < 180°, add 180°; if > 180°, subtract 180°. Since 065° < 180°, back bearing = 065° + 180° = 245°.",
    speedTactic: "Back bearing: <180° add 180°; >180° subtract 180° -> 65° + 180° = 245°!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 9,
    text: "An aircraft flies on a compass bearing of 310° from Airport A to Airport B. Which direction is it flying toward, and what is the back bearing from B to A?",
    options: [
      "South-East; back bearing 130°",
      "North-East; back bearing 050°",
      "North-West; back bearing 130°",
      "South-West; back bearing 140°"
    ],
    correctAnswer: 2,
    explanation: "310° lies between 270° (West) and 360° (North), specifically 40° north of west -> North-West (NW). Back bearing = 310° − 180° = 130°.",
    speedTactic: "270°-360° = NW; Back bearing of 310° = 310° - 180° = 130°!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 10,
    text: "What is the gradient of a slope rising from an elevation of 150 m to 450 m over a horizontal ground distance of 3 km?",
    options: [
      "1 in 15",
      "1 in 30",
      "1 in 5",
      "1 in 10"
    ],
    correctAnswer: 3,
    explanation: "Vertical Interval (VI) = 450 m − 150 m = 300 m. Horizontal Equivalent (HE) = 3 km = 3,000 m. Gradient = VI / HE = 300 / 3,000 = 1/10 (1 in 10).",
    speedTactic: "Gradient = VI / HE (BOTH in metres!): 300 m / 3,000 m = 1 in 10!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 11,
    text: "Calculate the vertical exaggeration (VE) of a cross-section drawn with a vertical scale of 1 cm to 100 m on a map whose horizontal scale is 1:50,000.",
    options: [
      "5 times",
      "0.5 times",
      "2 times",
      "10 times"
    ],
    correctAnswer: 0,
    explanation: "Convert Vertical Scale to RF: 1 cm to 100 m = 1 cm to 10,000 cm -> 1:10,000. VE = Horizontal Scale denominator / Vertical Scale denominator = 50,000 / 10,000 = 5 times.",
    speedTactic: "VE = (HS denominator) / (VS denominator) -> 50,000 / 10,000 = 5!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 12,
    text: "On a contour map, how can a student identify a steep escarpment or cliff as opposed to a gentle slope?",
    options: [
      "Contours are widely spaced with large gaps",
      "Contours are closely packed together (or merge in the case of a vertical cliff)",
      "Contours form concentric circles with high values outside",
      "Contours cross rivers pointing downstream"
    ],
    correctAnswer: 1,
    explanation: "Closely spaced contours show rapid elevation change over a short horizontal distance (steep slope); widely spaced contours represent gentle slopes.",
    speedTactic: "Close contours = Steep slope; Wide contours = Gentle slope!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 13,
    text: "When contour lines cross a river valley on a topographical map, in which direction do the V-shaped bends of the contours always point?",
    options: [
      "Perpendicular to the riverbank",
      "Always toward magnetic north",
      "Downstream toward the river mouth",
      "Upstream toward higher elevation (the river source)"
    ],
    correctAnswer: 3,
    explanation: "Because a river cuts downward into the valley floor, a given contour elevation is reached farther up-valley along the stream—making V-shaped contours point UPSTREAM (whereas spurs point toward lower ground).",
    speedTactic: "Valley contours form a V pointing UPSTREAM (high ground); Spurs point toward lower ground!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 14,
    text: "What slope profile is indicated when contour lines are closely spaced near the bottom (lower elevations) and widely spaced near the top (higher elevations)?",
    options: [
      "Convex slope",
      "Stepped terrace",
      "Concave slope",
      "Uniform slope"
    ],
    correctAnswer: 0,
    explanation: "A convex slope bulges outward: gentle at the summit (widely spaced high contours) and steep near the base (closely spaced low contours). Conversely, a concave slope is steep at the top and gentle at the base.",
    speedTactic: "Close at bottom + Wide at top = CONVEX; Close at top + Wide at bottom = CONCAVE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 15,
    text: "Two points on opposite sides of a broad hill fail the line-of-sight test when a cross-section is drawn between them. What does this indicate?",
    options: [
      "They are intervisible",
      "They are NOT intervisible because intervening high ground blocks the line of sight",
      "The map scale is incorrect",
      "A river flows directly between them"
    ],
    correctAnswer: 1,
    explanation: "Intervisibility means one point can be seen directly from the other; any crest rising above the straight line joining their elevations on a profile blocks visibility.",
    speedTactic: "Draw straight line from A to B on profile: if ground rises above the line -> NOT intervisible!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 16,
    text: "What relief feature is represented by a roughly circular/oval gap between two hilltop peaks on a contour map, forming a natural pass for roads or railways?",
    options: [
      "Plateau",
      "Knoll",
      "Col (or saddle)",
      "Escarpment"
    ],
    correctAnswer: 2,
    explanation: "A col (or saddle) is a low depression separating two adjacent hilltops/mountain peaks, often utilized for transport routes across ridges.",
    speedTactic: "Gap between two peaks = COL / Saddle (transport route)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 17,
    text: "Which relief feature is indicated by a roughly flat, elevated upland bounded by steep, closely packed contours descending on almost all sides?",
    options: [
      "Plateau",
      "Alluvial fan",
      "Floodplain",
      "Gorge"
    ],
    correctAnswer: 0,
    explanation: "A plateau shows a broad blank/widely spaced high-elevation top surrounded by tightly packed marginal contours dropping sharply to surrounding lowlands.",
    speedTactic: "Wide high-elevation top + Steep contour edges = PLATEAU!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 18,
    text: "What drainage pattern develops on a domed volcanic cone or isolated hill where streams flow outward in all directions from a central peak?",
    options: [
      "Dendritic drainage",
      "Radial drainage",
      "Trellis drainage",
      "Centripetal drainage"
    ],
    correctAnswer: 1,
    explanation: "Radial streams radiate outward like spokes of a wheel from a central dome/peak (e.g., Jos Plateau or Mount Cameroon); centripetal streams flow inward into a depression/lake.",
    speedTactic: "Outward from central peak = RADIAL; Inward to basin = CENTRIPETAL; Tree-like = DENDRITIC!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 19,
    text: "Which drainage pattern resembles the branching twigs of a tree, typically forming over homogeneous rock of uniform resistance?",
    options: [
      "Annular",
      "Deranged",
      "Dendritic",
      "Trellis"
    ],
    correctAnswer: 2,
    explanation: "Dendritic ('tree-like') drainage develops where uniform rock geology allows tributaries to join the main river at acute angles.",
    speedTactic: "Uniform rock + Acute tributary junctions = DENDRITIC (tree-like)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 20,
    text: "What drainage pattern features tributaries joining main streams nearly at right angles (90°), commonly formed over alternating hard and soft folded sedimentary rocks?",
    options: [
      "Braided",
      "Radial",
      "Dendritic",
      "Trellis (rectangular)"
    ],
    correctAnswer: 3,
    explanation: "Trellis drainage occurs in ridge-and-valley regions where subsequent streams erode parallel soft rock valleys and join consequent streams at right angles.",
    speedTactic: "Alternating hard/soft bands + 90° junctions = TRELLIS!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 21,
    text: "On a standard topographical map, what does a 'spot height' (e.g., '.425') represent compared with a 'trigonometrical station' (triangle with dot)?",
    options: [
      "Spot height shows ocean depth only",
      "Spot height is the exact surveyed height of a specific point without an observable pillar, while a trig station marks a permanent surveyed summit pillar",
      "Trig stations indicate railway crossings",
      "Spot heights are drawn in blue for lakes"
    ],
    correctAnswer: 1,
    explanation: "Spot heights (.425) record exact altitude at road junctions or hills; trig stations (Δ) mark primary survey reference points on prominent hilltops.",
    speedTactic: ".425 = Spot height; Δ = Trigonometrical station; BM = Bench mark!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 22,
    text: "In reading grid references on a topographical map (e.g., 6-figure grid reference 345672), which digits are ALWAYS read first?",
    options: [
      "Contour values before grid lines",
      "Latitude before longitude",
      "Eastings (vertical lines numbered west-to-east) first, then Northings (horizontal lines numbered south-to-north)",
      "Northings first, then Eastings"
    ],
    correctAnswer: 2,
    explanation: "Remember 'Along the corridor, then up the stairs': Eastings (345) first, followed by Northings (672).",
    speedTactic: "Grid Reference rule: EASTINGS first, NORTHINGS second ('Along the hall, up the stairs')!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 23,
    text: "On standard colour conventions used on topographical maps, what features are conventionally printed in GREEN and BLUE respectively?",
    options: [
      "Green = relief contours; Blue = cultivated sand",
      "Green = roads; Blue = contours",
      "Green = railways; Blue = settlements",
      "Green = vegetation/forests/plantations; Blue = water bodies (rivers, lakes, marshes)"
    ],
    correctAnswer: 3,
    explanation: "Standard cartographic colour coding: Blue = hydrology/water, Green = vegetation, Brown = contours/relief, Red/Black = roads, railways, and cultural buildings.",
    speedTactic: "Blue = Water; Green = Vegetation; Brown = Contours/Relief; Red/Black = Cultural features!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 24,
    text: "What settlement pattern is most likely to develop along a major trunk road, railway line, or river levee on a map?",
    options: [
      "Linear (ribbon) settlement",
      "Nucleated settlement",
      "Dispersed settlement",
      "Concentric settlement"
    ],
    correctAnswer: 0,
    explanation: "Buildings aligned continuously along communication lines or riverbanks form a linear pattern; clustering at road crossroads forms a nucleated pattern.",
    speedTactic: "Along road/river = LINEAR; Clustered at junction/water = NUCLEATED; Scattered farms = DISPERSED!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 25,
    text: "If the magnetic variation (declination) in 2016 was 3° 20' W with an annual decrease of 4' west, what would the magnetic declination be in 2026?",
    options: [
      "3° 60' W",
      "2° 00' W",
      "2° 40' W",
      "4° 00' W"
    ],
    correctAnswer: 2,
    explanation: "Time elapsed = 2026 − 2016 = 10 years. Total decrease = 10 × 4' = 40'. Subtracting 40' from 3° 20' (which is 2° 80') gives 2° 40' W.",
    speedTactic: "Elapsed years × annual rate = 10 × 4' = 40' decrease -> 3°20' - 40' = 2°80' - 40' = 2°40' W!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 26,
    text: "Which thematic map uses smooth lines joining places of EQUAL numeric value, such as isobars for pressure or isohyets for rainfall?",
    options: [
      "Flow-line map",
      "Choropleth map",
      "Dot map",
      "Isoline (isopleth) map"
    ],
    correctAnswer: 3,
    explanation: "Isoline maps connect equal values (isotherms = temperature, isohyets = rainfall, isobars = pressure, contours = elevation). Choropleth maps shade administrative units by density/rates.",
    speedTactic: "Equal-value lines = ISOLINE/ISOPLETH; Shaded admin zones = CHOROPLETH; Transport volume = FLOW-LINE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 27,
    text: "What does a 'choropleth map' best represent in statistical geography?",
    options: [
      "Average spatial densities or percentages across defined administrative units (e.g., population density per state) using graded shading",
      "Exact location of individual trees",
      "Direction and volume of migratory flights",
      "Hourly wind speed at one airport"
    ],
    correctAnswer: 0,
    explanation: "Choropleth maps shade bounded areas (LGAs, states, countries) from light to dark to show intensity/density—keeping in mind they assume uniform distribution within each boundary.",
    speedTactic: "Choropleth = Graded shading by administrative area (e.g., population density per state)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 28,
    text: "In Geographic Information Systems (GIS), what are the two primary spatial data models used to store geographic features?",
    options: [
      "Analog and magnetic models",
      "Vector (points, lines, polygons) and Raster (grid of pixels/cells)",
      "Longitude and compass models",
      "Hachure and layer-tint models"
    ],
    correctAnswer: 1,
    explanation: "Vector data models discrete features (boreholes as points, roads as lines, LGAs as polygons); Raster data models continuous surfaces (satellite imagery, elevation DEMs) as uniform grid cells.",
    speedTactic: "GIS 2 Data Models: VECTOR (points/lines/polygons) + RASTER (pixel grid)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 29,
    text: "Which GIS spatial operation combines multiple map layers (e.g., soil type + slope + rainfall) to identify optimal sites for rice cultivation?",
    options: [
      "Map projection",
      "Digitizing",
      "Geocoding",
      "Overlay analysis"
    ],
    correctAnswer: 3,
    explanation: "Overlay analysis stacks distinct thematic layers sharing a common coordinate system to query multi-criteria suitability; buffering builds distance zones around features.",
    speedTactic: "Stacking multiple thematic layers = OVERLAY; Distance zone around road/river = BUFFERING!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 30,
    text: "In GIS terminology, what does 'buffering' accomplish?",
    options: [
      "Creating a specified distance zone around a point, line, or polygon feature (e.g., a 500 m protected zone along a river)",
      "Compressing large image files",
      "Converting paper maps into scanners",
      "Deleting attribute tables"
    ],
    correctAnswer: 0,
    explanation: "Buffering is essential for setback enforcement, flood-risk zoning, and service-radius analysis (e.g., 5 km clinic catchment area).",
    speedTactic: "Buffer = Fixed-distance zone around a point, line, or polygon!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 31,
    text: "What is the fundamental difference between 'spatial data' and 'attribute data' in a GIS database?",
    options: [
      "Spatial data is always handwritten; attribute data is printed",
      "Spatial data describes WHERE a feature is located (coordinates/geometry), while attribute data describes WHAT characteristics it has (name, population, pH)",
      "Attribute data applies only to oceans",
      "Spatial data cannot be edited"
    ],
    correctAnswer: 1,
    explanation: "GIS links geometry (location/shape) to relational attribute tables so users can query both 'where is it?' and 'what are its properties?'.",
    speedTactic: "Spatial = WHERE (geometry/coordinates); Attribute = WHAT (descriptive table facts)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 32,
    text: "How does 'Remote Sensing' acquire information about Earth's surface features?",
    options: [
      "By measuring river velocity with floats",
      "By drilling soil cores to 500 m depth",
      "Without physical contact, by sensors aboard satellites, aircraft, or drones detecting reflected or emitted electromagnetic radiation",
      "Solely through door-to-door census questionnaires"
    ],
    correctAnswer: 2,
    explanation: "Satellites (e.g., NigeriaSat-2, Landsat, Sentinel) capture multi-spectral reflectance (visible, near-infrared, thermal) to monitor crops, deforestation, floods, and urban sprawl.",
    speedTactic: "Remote Sensing = Gathering data WITHOUT physical contact via EM radiation (satellites/drones)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 33,
    text: "What distinguishes an ACTIVE remote sensing system (such as RADAR or LiDAR) from a PASSIVE sensor (such as standard optical satellite cameras)?",
    options: [
      "Active sensors emit their own energy pulse toward the target and measure the returned backscatter (working day/night and through clouds for radar), whereas passive sensors rely on natural sunlight",
      "Active sensors operate only at midday",
      "Passive sensors generate microwave beams",
      "Active sensors cannot fly on satellites"
    ],
    correctAnswer: 0,
    explanation: "Because radar generates microwave pulses, it penetrates clouds and darkness—ideal for monitoring tropical rainforests or oil spills in Nigeria's Niger Delta.",
    speedTactic: "Passive = Uses Sun's energy; Active (Radar/LiDAR) = Emits its OWN energy pulse (works through cloud/night)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 34,
    text: "Why is the Near-Infrared (NIR) spectral band widely used in satellite remote sensing to monitor vegetation health?",
    options: [
      "Dead leaves reflect the highest NIR energy",
      "Healthy green vegetation strongly reflects NIR light due to leaf cellular structure while absorbing red light for photosynthesis",
      "Water bodies reflect 100% of NIR light",
      "NIR penetrates 50 km below Earth's crust"
    ],
    correctAnswer: 1,
    explanation: "Vegetation indices such as NDVI compare Near-Infrared and Red reflectance to detect crop stress, drought, and deforestation early.",
    speedTactic: "Healthy plants = High NIR reflection + High Red absorption -> Used in NDVI vegetation monitoring!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 35,
    text: "What minimum number of Global Positioning System (GPS) satellites must a receiver simultaneously track to calculate an accurate 3D position (latitude, longitude, and altitude)?",
    options: [
      "1 satellite",
      "2 satellites",
      "4 satellites",
      "12 satellites"
    ],
    correctAnswer: 2,
    explanation: "Three satellites solve 3D spatial trilateration geometrically, and a fourth satellite corrects receiver clock offset error.",
    speedTactic: "GPS 3D fix (lat, lon, height + clock sync) = Minimum 4 satellites!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 36,
    text: "Which type of map projection preserves true compass bearings and shapes locally (widely used for maritime navigation), even though it severely exaggerates land sizes near the poles?",
    options: [
      "Equal-area sinusoidal projection",
      "Gnomonic projection",
      "Interrupted Mollweide projection",
      "Mercator (conformal cylindrical) projection"
    ],
    correctAnswer: 3,
    explanation: "Mercator keeps straight lines as constant compass bearings (rhumb lines) and preserves local angles, though Greenland falsely looks as big as Africa!",
    speedTactic: "Mercator = Preserves shape/navigation bearings, exaggerates polar sizes (Greenland looks huge)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 37,
    text: "What is 'ground truthing' in remote sensing and GIS mapping?",
    options: [
      "Deleting cloud-covered satellite images",
      "Field inspection and verification on the ground to validate and calibrate classifications made from satellite imagery or aerial photographs",
      "Leveling mountain slopes",
      "Encrypting GPS coordinates"
    ],
    correctAnswer: 1,
    explanation: "Even high-resolution satellite classification requires field visits with GPS to confirm land-cover labels (e.g., distinguishing oil palm from natural forest).",
    speedTactic: "Ground Truthing = Field checking to verify accuracy of satellite/aerial interpretation!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 38,
    text: "A river section measures 6 cm on a 1:50,000 map, and its true sinuous length measured with a thread is 8.5 cm. What is the actual length of that river section on the ground?",
    options: [
      "17.00 km",
      "3.00 km",
      "4.25 km",
      "8.50 km"
    ],
    correctAnswer: 2,
    explanation: "Because rivers meander, thread/string measurement along curves (8.5 cm) gives true path length. At 1:50,000 (1 cm = 0.5 km), 8.5 × 0.5 km = 4.25 km.",
    speedTactic: "Curved river length = Thread length (8.5 cm) × 0.5 km/cm = 4.25 km!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 39,
    text: "Which component of a GIS system is ultimately responsible for defining objectives, designing queries, and interpreting analytical outputs?",
    options: [
      "Scanner hardware",
      "Plotter ink",
      "Satellite solar panels",
      "People (trained GIS analysts and decision-makers)"
    ],
    correctAnswer: 3,
    explanation: "GIS has five components: Hardware, Software, Data, Methods/Procedures, and People—with skilled people driving meaningful spatial problem-solving.",
    speedTactic: "5 GIS Components: Hardware, Software, Data, Methods, PEOPLE (most critical decision-makers)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 40,
    text: "On a topographical map with contour interval 20 m, a hilltop inside a closed 280 m contour ring has no spot height. What is the maximum possible height of the hilltop?",
    options: [
      "Below 300 m (i.e., between 281 m and 299 m)",
      "Exactly 320 m",
      "Below 260 m",
      "Exactly 280 m"
    ],
    correctAnswer: 0,
    explanation: "If the peak reached 300 m or higher, another 300 m contour line would appear inside the 280 m ring; thus its elevation must lie between 280 m and just under 300 m.",
    speedTactic: "Highest contour 280 m + Interval 20 m -> Summit lies strictly between 280 m and 300 m!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
