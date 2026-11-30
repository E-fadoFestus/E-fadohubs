import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Earth in the Solar System, Rotation, Revolution, Latitude, Longitude & Time';
const TAG = LIKELY_REPEATED_TAG;

export const geographyTopic02: Question[] = [
  {
    id: 41,
    text: "Which sequence lists the four inner rocky (terrestrial) planets in correct order of increasing distance from the Sun?",
    options: [
      "Mercury, Earth, Venus, Jupiter",
      "Venus, Mercury, Earth, Mars",
      "Mercury, Venus, Earth, Mars",
      "Mars, Earth, Venus, Mercury"
    ],
    correctAnswer: 2,
    explanation: "The solar system's eight planets outward from the Sun are Mercury, Venus, Earth, Mars (terrestrial), followed by Jupiter, Saturn, Uranus, Neptune (Jovian/gas & ice giants).",
    speedTactic: "Order: My Very Educated Mother Just Served Us Noodles (Mercury -> Neptune)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 42,
    text: "Which planet is the hottest in the Solar System despite Mercury being closer to the Sun, and why?",
    options: [
      "Mars, due to red iron oxide dust",
      "Jupiter, due to its Great Red Spot",
      "Saturn, due to frictional heating in its rings",
      "Venus, due to a dense carbon dioxide atmosphere causing a runaway greenhouse effect"
    ],
    correctAnswer: 3,
    explanation: "Venus' thick CO₂ atmosphere traps intense thermal radiation (surface ~465°C), making it hotter than airless Mercury.",
    speedTactic: "Hottest planet = VENUS (runaway CO₂ greenhouse effect), NOT Mercury!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 43,
    text: "Which physical measurement BEST confirms that Earth is an oblate spheroid rather than a perfect sphere?",
    options: [
      "Equatorial diameter (12,756 km) exceeds polar diameter (12,714 km) by about 42 km",
      "Polar circumference equals equatorial circumference",
      "Sun rises simultaneously everywhere",
      "Oceans cover 30% of Earth's surface"
    ],
    correctAnswer: 0,
    explanation: "Centrifugal force from Earth's rotation causes slight bulging at the Equator and flattening at the poles, making the equatorial diameter ~42 km wider than the polar diameter.",
    speedTactic: "Oblate spheroid = Equatorial bulge > Polar diameter (12,756 km vs 12,714 km)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 44,
    text: "Which observation directly proves Earth's curved spherical surface rather than a flat plane?",
    options: [
      "Seasonal migration of birds",
      "A ship sailing away disappears hull-first before its masthead, and Earth casts a circular shadow on the Moon during every lunar eclipse",
      "Winds blow from east to west",
      "Rivers always flow downhill"
    ],
    correctAnswer: 1,
    explanation: "Circumnavigation, hull-first ship disappearance, widening horizon with altitude, sunrise progression westwards, and circular lunar-eclipse shadows all confirm Earth's sphericity.",
    speedTactic: "Spherical proofs: Hull disappears first + Circular shadow on Moon + Sunrise earlier in East!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 45,
    text: "Through how many degrees of longitude does Earth rotate in one hour, and how many minutes correspond to 1° of longitude?",
    options: [
      "10° per hour; 6 minutes per 1°",
      "24° per hour; 15 minutes per 1°",
      "30° per hour; 2 minutes per 1°",
      "15° per hour; 4 minutes per 1°"
    ],
    correctAnswer: 3,
    explanation: "Earth rotates 360° in 24 hours: 360° / 24 h = 15° per hour. Since 1 hour = 60 minutes, 60 / 15° = 4 minutes per 1°.",
    speedTactic: "Golden Time Rule: 15° = 1 hour; 1° = 4 minutes (East = Add, West = Subtract)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 46,
    text: "If the local solar time at Longitude 15°E (Nigeria's standard time zone) is 12:00 noon, what is the local solar time at Cairo on Longitude 30°E?",
    options: [
      "1:00 p.m.",
      "2:00 p.m.",
      "10:00 a.m.",
      "11:00 a.m."
    ],
    correctAnswer: 0,
    explanation: "Longitude difference = 30°E − 15°E = 15°. Time difference = 15° / 15° per hour = 1 hour. Since 30°E is EAST of 15°E, add 1 hour -> 1:00 p.m.",
    speedTactic: "30°E - 15°E = 15° (1 hr) EAST -> 12:00 + 1 hr = 1:00 p.m.!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 47,
    text: "A live football match kicks off in London (0° GMT) at 4:00 p.m. What is the local solar time for viewers at New York (75°W)?",
    options: [
      "9:00 p.m.",
      "11:00 a.m.",
      "1:00 p.m.",
      "9:00 a.m."
    ],
    correctAnswer: 1,
    explanation: "Longitude difference = 75° − 0° = 75°. Time difference = 75° / 15° = 5 hours. Since 75°W is WEST of 0°, subtract 5 hours from 4:00 p.m. (16:00 − 5:00 = 11:00 a.m.).",
    speedTactic: "75°W is 5 hrs WEST of GMT -> 16:00 - 5 hrs = 11:00 a.m.!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 48,
    text: "Town X is located at Longitude 20°W and Town Y is at Longitude 40°E. If it is 10:00 a.m. on Tuesday at Town X, what is the local time at Town Y?",
    options: [
      "6:00 a.m. Tuesday",
      "12:00 noon Tuesday",
      "2:00 p.m. Tuesday",
      "4:00 p.m. Tuesday"
    ],
    correctAnswer: 2,
    explanation: "Opposite hemispheres: ADD longitudes! Total separation = 20° + 40° = 60°. Time difference = 60° / 15° = 4 hours. Town Y (40°E) is EAST of Town X (20°W), so add 4 hours: 10:00 a.m. + 4 h = 2:00 p.m. Tuesday.",
    speedTactic: "W and E -> ADD degrees: 20° + 40° = 60° = 4 hrs -> Y is East -> 10 a.m. + 4 h = 2:00 p.m.!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 49,
    text: "When it is 6:00 p.m. on Wednesday at Town A (15°E), what is the longitude of Town B where the local time is 8:20 p.m. on Wednesday?",
    options: [
      "50°E",
      "35°E",
      "5°W",
      "20°W"
    ],
    correctAnswer: 0,
    explanation: "Time difference = 8:20 p.m. − 6:00 p.m. = 2 h 20 min = 140 minutes. Degrees = 140 / 4 = 35°. Since Town B's time is AHEAD (later), Town B is 35° EAST of 15°E: 15°E + 35° = 50°E.",
    speedTactic: "2 h 20 m = 140 min -> 140 / 4 = 35° ahead (EAST) -> 15°E + 35° = 50°E!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 50,
    text: "A traveller crosses the International Date Line (approx. 180° meridian) sailing EASTWARD from Asia toward North America. What calendar adjustment must be made?",
    options: [
      "Add one full day (skip a day forward)",
      "Subtract (repeat) one day",
      "Advance the clock by 1 hour only",
      "Make no calendar change"
    ],
    correctAnswer: 1,
    explanation: "Moving eastward gains hours until crossing 180° from West to East requires subtracting 24 hours (repeating the same calendar day); crossing westward adds a day.",
    speedTactic: "Cross IDL Eastward = GAIN/REPEAT a day (subtract 1 day); Westward = LOSE/SKIP a day (add 1 day)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 51,
    text: "Why is the International Date Line bent into zigzags near the Bering Strait, Fiji, and Tonga instead of following 180° in a straight line?",
    options: [
      "Because ocean currents push ships sideways",
      "Because Earth's magnetic poles wander there",
      "To avoid splitting countries and island groups into two different calendar days simultaneously",
      "To shorten trans-Pacific air routes"
    ],
    correctAnswer: 2,
    explanation: "Keeping the IDL over open ocean ensures island nations (Fiji, Kiribati, Aleutians, eastern Siberia) observe one unified calendar date.",
    speedTactic: "IDL zigzags = Keeps nations/islands on ONE uniform calendar date!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 52,
    text: "Two towns lie along the same meridian of longitude: Town M at 12°N and Town N at 4°S. Taking 1° of latitude = 111 km, what is the approximate north-south ground distance between them?",
    options: [
      "1,332 km",
      "444 km",
      "888 km",
      "1,776 km"
    ],
    correctAnswer: 3,
    explanation: "Opposite sides of the Equator -> ADD latitudes: 12° + 4° = 16°. Distance = 16 × 111 km = 1,776 km.",
    speedTactic: "Opposite hemispheres (N & S) -> ADD degrees: 12 + 4 = 16° × 111 km = 1,776 km!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 53,
    text: "Which set of imaginary lines are ALL Great Circles (dividing Earth into two equal hemispheres)?",
    options: [
      "All parallels of latitude",
      "The Equator and every pair of opposite meridians of longitude",
      "Tropic of Cancer and Tropic of Capricorn",
      "Arctic Circle and Antarctic Circle"
    ],
    correctAnswer: 1,
    explanation: "Only one parallel of latitude—the Equator (0°)—is a Great Circle; all other parallels shrink toward the poles (small circles), whereas every full meridian circle (0°+180°, etc.) is a Great Circle.",
    speedTactic: "Equator + All Longitude circles = GREAT CIRCLES (shortest flight routes); Other latitudes = Small circles!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 54,
    text: "What are the direct physical consequences of Earth's ROTATION on its axis (West to East every ~24 hours)?",
    options: [
      "Four seasons and varying lengths of day and night",
      "Solstices and equinoxes",
      "Alternation of day and night, deflection of winds/currents (Coriolis effect), apparent sunrise/sunset, and daily tidal cycles",
      "Changing altitude of the midday sun over the year"
    ],
    correctAnswer: 2,
    explanation: "Rotation causes day/night, Coriolis deflection (right in Northern Hemisphere, left in Southern), hourly time differences, and daily tides. Revolution + axial tilt cause seasons and unequal day/night lengths.",
    speedTactic: "ROTATION = Day & Night + Coriolis + Tides + Time; REVOLUTION + TILT = Seasons + Day-length changes!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 55,
    text: "At what angle is Earth's rotational axis inclined to the plane of its orbital path (the ecliptic), and how much is it tilted from the perpendicular?",
    options: [
      "45° to the orbital plane; 45° from perpendicular",
      "23.5° to the orbital plane; 66.5° from perpendicular",
      "90° to the plane; 0° from perpendicular",
      "66.5° to the orbital plane; 23.5° from the perpendicular"
    ],
    correctAnswer: 3,
    explanation: "Earth's axis is tilted 23.5° away from vertical (perpendicular to the ecliptic), leaving an angle of 66.5° with the orbital plane itself—determining the Tropics (23.5°N/S) and Polar Circles (66.5°N/S).",
    speedTactic: "Tilt from vertical = 23.5° (Tropics); Angle to orbital plane = 66.5° (Polar circles)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 56,
    text: "On which date does the Sun stand vertically overhead at the Tropic of Cancer (23.5°N), giving the Northern Hemisphere its longest day?",
    options: [
      "June 21",
      "December 22",
      "March 21",
      "September 23"
    ],
    correctAnswer: 0,
    explanation: "June 21 (Northern Summer Solstice): Sun overhead at 23.5°N; North Pole experiences 24-hour daylight while South Pole has 24-hour darkness.",
    speedTactic: "June 21 = Tropic of Cancer (23.5°N); Dec 22 = Capricorn (23.5°S); Mar 21 & Sep 23 = Equator!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 57,
    text: "What characterizes the two Equinoxes on March 21 and September 23 worldwide?",
    options: [
      "The Arctic Circle has 24 hours of darkness",
      "Winter begins in both hemispheres simultaneously",
      "The midday Sun is directly overhead at the Equator (0°), resulting in equal 12-hour days and 12-hour nights across every latitude",
      "Earth stops rotating momentarily"
    ],
    correctAnswer: 2,
    explanation: "'Equinox' means 'equal night': on March 21 (Vernal) and September 23 (Autumnal), the circle of illumination passes through both poles.",
    speedTactic: "Equinox (Mar 21 / Sep 23) = Overhead at Equator = 12 hrs day, 12 hrs night EVERYWHERE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 58,
    text: "Why is December 22 experienced as summer in Australia and South Africa while Europe and North America experience winter?",
    options: [
      "Oceans in the Southern Hemisphere generate extra heat",
      "Australia lies on the Equator",
      "Earth is closer to the Sun in June",
      "On December 22, Earth's Southern Hemisphere tilts toward the Sun with overhead rays at 23.5°S (Tropic of Capricorn), giving longer days and steeper solar angles there"
    ],
    correctAnswer: 3,
    explanation: "Seasons are governed by axial tilt rather than Sun-Earth distance (in fact, Earth is slightly closer to the Sun at perihelion in early January!).",
    speedTactic: "Dec 22 = Sun overhead 23.5°S -> Southern Summer / Northern Winter!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 59,
    text: "Within which latitudinal zone on Earth can the Sun appear directly overhead (at 90° zenith) twice a year (or once on its border)?",
    options: [
      "Between the Tropic of Cancer (23.5°N) and the Tropic of Capricorn (23.5°S)",
      "At the North and South Poles",
      "Only above the Arctic Circle",
      "Between 30°N and 60°N"
    ],
    correctAnswer: 0,
    explanation: "The Sun's apparent annual migration never exceeds 23.5°N or 23.5°S; places outside the Tropics (e.g., London, Cairo, Cape Town) never see the Sun directly overhead.",
    speedTactic: "Overhead Sun occurs ONLY within Tropics (23.5°N to 23.5°S) — Lagos/Abuja see it twice yearly!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 60,
    text: "What happens at the North Pole (90°N) between March 21 and September 23?",
    options: [
      "Continuous 24-hour darkness for six months",
      "Continuous daylight (sun stays above horizon) for approximately six months ('Land of the Midnight Sun')",
      "Alternating 12-hour days and nights",
      "Two winters per year"
    ],
    correctAnswer: 1,
    explanation: "From the March equinox until the September equinox, the North Pole tilts continuously toward the Sun, producing six months of daylight.",
    speedTactic: "90°N: Mar 21–Sep 23 = 6 months Daylight; Sep 23–Mar 21 = 6 months Night!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 61,
    text: "Which celestial alignment produces a TOTAL LUNAR ECLIPSE?",
    options: [
      "Sun passes between Earth and Moon",
      "Venus crosses behind Earth",
      "Moon passes directly between Sun and Earth",
      "Earth passes directly between the Sun and the full Moon, casting Earth's shadow onto the Moon"
    ],
    correctAnswer: 3,
    explanation: "Lunar eclipse = Sun – Earth – Moon (full moon phase); Solar eclipse = Sun – Moon – Earth (new moon phase).",
    speedTactic: "Solar = S–M–E (New Moon); Lunar = S–E–M (Full Moon)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 62,
    text: "Why do eclipses NOT occur every single New Moon and Full Moon each month?",
    options: [
      "Because the Moon's orbital plane is tilted by about 5° relative to Earth's orbital plane around the Sun",
      "Because Jupiter blocks sunlight",
      "Because Earth stops orbiting during winter",
      "Because the Moon shines by its own nuclear light"
    ],
    correctAnswer: 0,
    explanation: "Because of this ~5° tilt, the Moon's shadow usually passes slightly above or below Earth unless alignment happens near orbital intersection points ('nodes').",
    speedTactic: "No monthly eclipses because Moon's orbit is tilted ~5° to Earth's ecliptic plane!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 63,
    text: "When do 'Spring Tides' (highest high tides and lowest low tides) occur each lunar month?",
    options: [
      "Only during the first and third quarter moons",
      "At New Moon and Full Moon, when the Sun, Moon, and Earth align in a straight line (syzygy), combining their gravitational pulls",
      "Only in March and April",
      "When the Moon is farthest from Earth"
    ],
    correctAnswer: 1,
    explanation: "Alignment at New and Full Moon reinforces tidal bulges (Spring Tide); at quarter moons, Sun and Moon pull at 90°, partially cancelling to produce weak Neap Tides.",
    speedTactic: "Spring Tide = Aligned (0°/180°, New & Full Moon); Neap Tide = Right angle (90°, Quarter Moons)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 64,
    text: "Why does Earth experience a 'Leap Year' (366 days) nearly every four years?",
    options: [
      "Because the Moon orbits thirteen times yearly",
      "To align GMT with the International Date Line",
      "Because Earth's true revolution takes approximately 365¼ days (365 d 5 h 48 min), so four quarters add one extra day on February 29",
      "Because Earth slows down every fourth summer"
    ],
    correctAnswer: 2,
    explanation: "Accumulating roughly 6 extra hours annually equals 24 hours (1 day) every 4 years, keeping calendar seasons synchronized with Earth's orbit.",
    speedTactic: "365¼ days × 4 = 1 extra day every 4 years -> Feb 29 (Leap Year)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 65,
    text: "Which Nigerian cities experience the Noon Sun directly overhead on TWO dates each year?",
    options: [
      "ALL Nigerian cities (from Lagos ~6.5°N to Sokoto ~13°N), because all of Nigeria lies south of the Tropic of Cancer (23.5°N)",
      "Only coastal cities below 5°N",
      "None of them",
      "Only northern states above 10°N"
    ],
    correctAnswer: 0,
    explanation: "Nigeria stretches from roughly 4°N to 14°N—entirely inside the tropical zone (0°–23.5°N)—so the Sun crosses every Nigerian latitude going north in April/May and returning south in August/September.",
    speedTactic: "Nigeria (4°N–14°N) is 100% inside Tropics -> Overhead Sun TWICE yearly across the whole country!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 66,
    text: "What happens to the linear ground distance between adjacent meridians (lines of longitude) as one moves from the Equator toward the Poles?",
    options: [
      "It remains constant at 111 km everywhere",
      "It decreases steadily from ~111 km at the Equator to 0 km where all meridians converge at the Poles",
      "It increases toward the Poles",
      "It doubles at 45° latitude"
    ],
    correctAnswer: 1,
    explanation: "Unlike parallel lines of latitude (~111 km apart everywhere), meridians converge at the North and South Poles (~111 km × cos(latitude)).",
    speedTactic: "Latitude spacing ≈ constant 111 km; Longitude spacing SHRINKS from 111 km at Equator to 0 at Poles!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 67,
    text: "Why is 'Twilight' (dawn and dusk) much longer in London (51°N) than in Lagos (6.5°N)?",
    options: [
      "Lagos rotates faster than London",
      "London lies on the Prime Meridian",
      "At higher latitudes the Sun rises and sets at a low oblique angle to the horizon, taking longer to pass through the twilight zone (0° to 18° below horizon)",
      "London's atmosphere has more oxygen"
    ],
    correctAnswer: 2,
    explanation: "Near the Equator the Sun drops almost vertically (90°) below the horizon, producing brief ~20-minute twilight; at high latitudes it skims obliquely, prolonging twilight.",
    speedTactic: "Equator = Steep sun path -> Short twilight; High latitude = Oblique sun path -> Long twilight!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 68,
    text: "At Perihelion (around January 3) vs Aphelion (around July 4), what is true about Earth's orbit around the Sun?",
    options: [
      "Both occur only during eclipses",
      "Earth is farthest from the Sun at Perihelion",
      "Earth stops tilting at Aphelion",
      "Earth is closest to the Sun (~147 million km) at Perihelion and farthest (~152 million km) at Aphelion"
    ],
    correctAnswer: 3,
    explanation: "Remember 'A' for Away (Aphelion = farthest, July 4) and 'P' for Proximate/Close (Perihelion = closest, January 3).",
    speedTactic: "Aphelion = Away (July); Perihelion = Close (January)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 69,
    text: "Nigeria uses West Africa Time (WAT, GMT+1). Which central meridian defines GMT+1?",
    options: [
      "0°E",
      "15°E",
      "7.5°E",
      "30°E"
    ],
    correctAnswer: 1,
    explanation: "Standard time zones are spaced at 15° intervals (1 hour each): GMT = 0°, GMT+1 (WAT) = 15°E, GMT+2 (CAT) = 30°E.",
    speedTactic: "Each time zone = 15° multiple -> GMT+1 = 15°E (Nigeria/WAT)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 70,
    text: "Why is standard zone time used across an entire country (such as Nigeria using 15°E) instead of every town using its exact local solar time?",
    options: [
      "Because Lagos and Maiduguri have different seasons",
      "Because local solar time cannot be measured",
      "To prevent confusion in transport, banking, broadcasting, and administration between nearby towns (e.g., Lagos at 3°E vs Maiduguri at 13°E)",
      "To make clocks run faster"
    ],
    correctAnswer: 2,
    explanation: "If local solar time were used, Maiduguri (13°E) would always be ~40 minutes ahead of Lagos (3°E), disrupting national schedules.",
    speedTactic: "Standard Time avoids minute-by-minute schedule chaos across east-west widths!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 71,
    text: "Which planet rotates on its side with an extreme axial tilt (~98°), making its poles experience ~42 years of sunlight followed by 42 years of darkness?",
    options: [
      "Mercury",
      "Mars",
      "Saturn",
      "Uranus"
    ],
    correctAnswer: 3,
    explanation: "Uranus' dramatic ~98° tilt causes it essentially to roll around the Sun on its side; Venus rotates slowly backward (retrograde).",
    speedTactic: "Uranus = Tilted ~98° (rolls on side); Venus = Retrograde (East-to-West) rotation!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 72,
    text: "Where is the Main Asteroid Belt located in the Solar System?",
    options: [
      "Between the orbits of Mars and Jupiter",
      "Between Mercury and Venus",
      "Beyond Neptune in the Kuiper Belt",
      "Between Earth and the Moon"
    ],
    correctAnswer: 0,
    explanation: "Thousands of rocky planetoids (including Ceres) orbit between inner rocky Mars and giant gas planet Jupiter.",
    speedTactic: "Asteroid Belt = Between MARS and JUPITER!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 73,
    text: "If a place in the Northern Hemisphere has an altitude of the North Star (Polaris) measured at 38° above the northern horizon, what is the approximate latitude of that place?",
    options: [
      "38°S",
      "0°",
      "38°N",
      "52°N"
    ],
    correctAnswer: 2,
    explanation: "Because Polaris sits almost directly above Earth's North Pole, its angular altitude above the horizon equals the observer's northern latitude (~38°N).",
    speedTactic: "Angle of Polaris above horizon = Observer's Northern Latitude!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 74,
    text: "What is the solar altitude (angle of the Sun above the horizon at noon) at Lagos (6.5°N) on the Equinoxes (March 21 and September 23)?",
    options: [
      "66.5°",
      "6.5°",
      "90.0°",
      "83.5°"
    ],
    correctAnswer: 3,
    explanation: "Noon Sun Altitude = 90° − |Observer Latitude − Sun's Declination|. On Equinox, Sun's declination = 0°. Thus Altitude = 90° − |6.5° − 0°| = 83.5°.",
    speedTactic: "Noon Sun Altitude = 90° - |Lat - Declination| -> 90° - 6.5° = 83.5°!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 75,
    text: "Which statement accurately differentiates a meteoroid, a meteor, and a meteorite?",
    options: [
      "A meteoroid is space debris in orbit; a meteor is the streak of light as it vaporizes in Earth's atmosphere ('shooting star'); a meteorite is any fragment surviving impact on Earth's ground",
      "A meteorite orbits near Jupiter; a meteoroid lies in museums",
      "All three are icy comets",
      "Meteors originate inside Earth's mantle"
    ],
    correctAnswer: 0,
    explanation: "Remember the location progression: Space (meteoroid) -> Atmosphere flash (meteor) -> Ground impact rock (meteorite).",
    speedTactic: "Space = meteorOID; Sky flash = meteOR; Ground rock = meteorITE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 76,
    text: "Why are polar regions intensely cold even during summer months when they receive 24 hours of continuous sunlight?",
    options: [
      "The Sun turns cooler in July",
      "Low oblique solar angles spread energy over a much wider area, pass through thicker atmosphere, and bright snow/ice reflects most incoming radiation (high albedo)",
      "Polar oceans absorb zero heat",
      "Clouds block 100% of light"
    ],
    correctAnswer: 1,
    explanation: "High albedo of ice (~80-90% reflection) plus oblique angle of incidence dramatically reduce net absorbed solar heat per square metre.",
    speedTactic: "Cold Poles despite 24h sun = Oblique solar rays + Thick air path + High ice ALBEDO!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 77,
    text: "How long does it take the Moon to complete one synodic cycle of phases (from New Moon to the next New Moon) governing tides and lunar calendars?",
    options: [
      "365 days",
      "7 days",
      "24 hours",
      "About 29.5 days"
    ],
    correctAnswer: 3,
    explanation: "Sidereal orbit takes ~27.3 days, while catching up with Earth's orbital motion yields ~29.5 days between identical lunar phases.",
    speedTactic: "Full cycle of Moon phases (New -> New) ≈ 29.5 days!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 78,
    text: "Why is the Arctic Circle located specifically at 66.5°N and the Tropic of Cancer at 23.5°N?",
    options: [
      "Determined by Earth's 23.5° axial tilt: 23.5° marks the northern limit of overhead Sun, and 90° − 23.5° = 66.5° marks the southern limit of 24-hour polar day/night",
      "Arbitrary choices made by ancient sailors",
      "Defined by ocean currents",
      "Equal to the distance between London and Paris"
    ],
    correctAnswer: 0,
    explanation: "Every major climatic line on Earth derives geometrically from the 23.5° axial tilt!",
    speedTactic: "23.5° = Tropics; 90° - 23.5° = 66.5° = Arctic/Antarctic Circles!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 79,
    text: "A pilot departs Tokyo (135°E) at 8:00 a.m. Tuesday and flies for 10 hours to San Francisco (120°W). Using standard longitude time (15° = 1 hr), what is the local arrival time in San Francisco?",
    options: [
      "11:00 a.m. Tuesday",
      "1:00 a.m. Tuesday",
      "6:00 p.m. Tuesday",
      "1:00 p.m. Wednesday"
    ],
    correctAnswer: 1,
    explanation: "Departure time in Tokyo = 8:00 a.m. Tue. Adding 10-hour flight -> Arrival time in Tokyo clock = 6:00 p.m. Tue. Now convert 135°E to 120°W: going eastward across 180° (135°E -> 180° = 45°; 180° -> 120°W = 60°; total = 105° = 7 hours ahead in clock, OR 135°+120°=255° = 17 hrs behind going west): 6:00 p.m. Tue − 17 hours = 1:00 a.m. Tuesday!",
    speedTactic: "Add flight time first (8am + 10h = 6pm Tue Tokyo), then shift 17 hrs west (-17h) -> 1:00 a.m. Tuesday!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 80,
    text: "Which statement explains why all points on the Equator move faster during Earth's rotation (~1,670 km/h) than points at latitude 60°N (~835 km/h)?",
    options: [
      "Oceans accelerate rotation",
      "The Equator rotates in 12 hours",
      "Every latitude completes one 360° turn in 24 hours, but the Equatorial circumference (~40,075 km) is twice as long as the 60° parallel (~20,038 km)",
      "Gravity pulls harder at the Equator"
    ],
    correctAnswer: 2,
    explanation: "Linear rotational speed = circumference / 24 h; since cos(60°) = 0.5, speed at 60°N/S is exactly half the equatorial speed.",
    speedTactic: "Same 24-hour rotation period, largest circumference at 0° -> Fastest rotational speed at Equator!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  }
];
