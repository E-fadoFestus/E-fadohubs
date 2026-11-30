import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Transport, Communication, Warehousing';
const TAG = LIKELY_REPEATED_TAG;

export const commerceTopic06: Question[] = [
  {
    id: 201,
    text: "Which key economic role does TRANSPORT perform as an Aid to Trade?",
    options: [
      "Changing raw cotton into cloth chemically",
      "Insuring factories against theft",
      "Creating Place Utility by bridging geographical gaps—moving raw materials to factories, distributing finished goods to wide markets, widening market size, and enabling labour/factor mobility",
      "Printing invoices"
    ],
    correctAnswer: 2,
    explanation: "Efficient transport stabilizes regional prices (moving northern tomatoes/onions south and southern palm oil/gari north) and opens rural farms to global trade.",
    speedTactic: "Transport = Place Utility -> Expands market + Cuts price gaps + Links factory to raw inputs!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 202,
    text: "Which criteria govern a Logistics Manager's choice between Road, Rail, Sea, Air, and Pipeline transport?",
    options: [
      "Driver's favourite colour",
      "Stock exchange share prices",
      "Only distance from Abuja",
      "Nature/perishability of goods, weight/bulkiness vs value, urgency/speed required, distance, cost per tonne-km, and infrastructure availability at origin/destination"
    ],
    correctAnswer: 3,
    explanation: "Urgent flowers/vaccines demand Air despite high freight; heavy coal/cement long-haul favours Rail; intercontinental bulk ore favours Ocean ships; crude/gas favours Pipelines.",
    speedTactic: "Transport Choice = Cost + Speed/Urgency + Bulk/Weight + Perishability + Terminal Access!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 203,
    text: "Why does ROAD TRANSPORT dominate short- and medium-distance domestic distribution in Nigeria over Rail?",
    options: [
      "Unmatched flexibility and true door-to-door delivery straight to shops and warehouses without double loading/unloading, faster dispatch for small/medium loads, and wider route coverage",
      "Roads are cheapest per tonne for 5,000 km iron-ore hauls",
      "Trucks carry larger loads than freight trains",
      "Roads never suffer traffic jams"
    ],
    correctAnswer: 0,
    explanation: "Road transport connects every street, farm gate, and retail kiosk—though vulnerable to bad road maintenance, fuel costs, axle-load damage, and highway congestion.",
    speedTactic: "Road #1 Advantage = Flexible DOOR-TO-DOOR delivery without transshipment!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 204,
    text: "In Marine Shipping, distinguish between 'Cargo Liners' and 'Tramp Vessels (Tramps)'.",
    options: [
      "Tramps run on strict fixed timetables",
      "Cargo Liners sail regularly along FIXED routes on published timetables with standardized freight rates, whereas Tramp Vessels follow NO fixed route or schedule—chartered wherever bulk cargo (grain, timber, coal) awaits at negotiated freight rates",
      "Liners carry strictly crude oil tankers",
      "Tramps carry only airline passengers"
    ],
    correctAnswer: 1,
    explanation: "Notice the parallel document: Charter Party hires a tramp ship (Voyage Charter or Time Charter), whereas general cargo on a liner travels under a Bill of Lading!",
    speedTactic: "Liner = Fixed route + Fixed schedule + Bill of Lading; Tramp = Roaming cargo hire + Charter Party!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 205,
    text: "What is a 'Charter Party' in maritime transport?",
    options: [
      "A farewell party for ship captains",
      "A warehouse rent receipt",
      "An airline passenger boarding pass",
      "A formal written contract by which a shipowner hires out an entire vessel (or major cargo space) to a merchant/charterer for a specified voyage or period of time"
    ],
    correctAnswer: 3,
    explanation: "Remember two main types: Voyage Charter (hired for a specific trip e.g., Lagos to Rotterdam) and Time Charter (hired for a fixed months/years duration).",
    speedTactic: "Charter Party = Contract hiring an entire ship/plane (Voyage or Time charter)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 206,
    text: "Which transport mode has the LOWEST operating cost per tonne-kilometre for moving massive bulky commodities like crude oil, wheat, and steel across oceans?",
    options: [
      "Sea / Water transport",
      "Air freight",
      "Road haulage",
      "Express motorbike courier"
    ],
    correctAnswer: 0,
    explanation: "Buoyancy requires far less propulsive energy per tonne than overcoming road friction or gravity in air, making sea shipping the backbone of >80% of world merchandise trade by volume.",
    speedTactic: "Cheapest bulk intercontinental mode = SEA / WATER transport!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 207,
    text: "Why is 'Air Freight' chosen for fresh cut flowers, emergency vaccines, microchips, and diamonds despite charging the highest tariff per kilogram?",
    options: [
      "Aeroplanes carry heavier loads than oil tankers",
      "Extreme speed cuts transit time from weeks to hours—preserving perishables before spoilage, preventing stockouts of high-value/low-weight electronics, and slashing insurance/working-capital tie-up",
      "Airports never charge customs duties",
      "Air freight needs zero packaging"
    ],
    correctAnswer: 1,
    explanation: "High value-to-weight or extreme perishability easily absorbs airfreight rates.",
    speedTactic: "Air Freight = Best for Urgent, Perishable, High-value/Low-weight cargo (flowers/chips/vaccines)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 208,
    text: "What advantage makes 'Containerization' + 'Roll-on/Roll-off (Ro-Ro)' vessels indispensable at modern ports like Tin Can and Lekki?",
    options: [
      "Containers require manual loose-bag stacking at every border",
      "Ro-Ro ships carry strictly pipelines",
      "Containerization seals cargo inside standardized weatherproof steel boxes lifted straight between ship/rail/truck (cutting theft & port time), while Ro-Ro ships let loaded trucks and imported vehicles drive straight on and off ramps",
      "Containers float unassisted across oceans"
    ],
    correctAnswer: 2,
    explanation: "Both slash manual stevedoring turnaround times and cargo pilferage dramatically.",
    speedTactic: "Containerization = Sealed intermodal boxes; Ro-Ro = Vehicles drive straight on/off vessel ramps!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 209,
    text: "Which functions make WAREHOUSING vital to stable prices and continuous trade?",
    options: [
      "Storing seasonal surpluses safely until off-season demand (price stabilization), allowing manufacturers continuous year-round production, protecting goods from weather/theft, and permitting sorting, grading, blending, and packaging",
      "Destroying seasonal surplus harvests",
      "Replacing commercial banks",
      "Increasing transit distance"
    ],
    correctAnswer: 0,
    explanation: "Remember: Bonded Warehouses also allow importers to delay paying customs duties until goods are actually sold or re-exported!",
    speedTactic: "Warehousing = Time Utility + Price stability + Grading/Packing + Duty deferral (Bonded)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 210,
    text: "How does a 'Bonded Warehouse' differ from an ordinary 'Public/Private Commercial Warehouse'?",
    options: [
      "Bonded warehouses store strictly duty-paid local yams",
      "A Bonded Warehouse is a customs-supervised secure store near a port/border where dutiable imported goods may be stored BEFORE customs duties are paid—enabling importers to pay duty gradually in batches, inspect/repack, or re-export duty-free",
      "Private warehouses cannot lock doors",
      "Bonded warehouses are free of rent"
    ],
    correctAnswer: 1,
    explanation: "Importers save huge cashflow by paying customs duty piecemeal only when removing batches for sale—not upfront on an entire container!",
    speedTactic: "Bonded Warehouse = Customs-controlled store holding imports UNTIL duty is paid (or re-exported duty-free)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 211,
    text: "What is a 'Warehouse Warrant'?",
    options: [
      "A police arrest order for shopkeepers",
      "A customs penalty receipt",
      "A negotiable document of title issued by a warehouse keeper certifying goods are held in store—allowing the owner to transfer ownership or pledge goods as bank loan collateral without physically moving them",
      "An employee attendance sheet"
    ],
    correctAnswer: 2,
    explanation: "Warehouse receipts/warrants help Nigerian agro-commodities exchanges (like AFEX/NCX) let farmers deposit grain in certified silos and obtain instant bank financing!",
    speedTactic: "Warehouse Warrant = Negotiable title receipt -> Can sell or pledge stored goods for bank credit!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 212,
    text: "Why is 'Cold-Chain Warehousing' (refrigerated/blast-frozen storage) critical for pharmaceuticals and agro-exports?",
    options: [
      "It dries grain to 0% humidity",
      "It replaces customs tariffs",
      "It increases shipping weight permanently",
      "It keeps vaccines, meats, dairy, seafood, and fresh produce at controlled sub-zero/chilled temperatures continuously from harvest/factory to user—preventing bacterial spoilage and potency loss"
    ],
    correctAnswer: 3,
    explanation: "Solar-powered cold hubs in Nigerian produce markets cut massive tomato/pepper post-harvest spoilage dramatically.",
    speedTactic: "Cold Storage = Temperature-controlled preservation for vaccines, fish, meat & fresh produce!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 213,
    text: "Which definition BEST captures 'Communication' in Commerce?",
    options: [
      "Moving heavy cartons by crane",
      "The rapid transmission and exchange of accurate commercial messages, orders, specifications, prices, and payment instructions between buyers, sellers, banks, and logistics partners—resulting in shared understanding",
      "Storing wheat in silos",
      "Manufacturing mobile phones"
    ],
    correctAnswer: 1,
    explanation: "Notice communication requires feedback/understanding—a sender encoding an order, transmitting through a channel (email/EDI/phone/courier), and the receiver confirming cleanly.",
    speedTactic: "Communication = Two-way info flow (Orders/Prices/Feedback) linking remote buyers, sellers & banks!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 214,
    text: "Which Nigerian postal and logistics institutions facilitate physical document/parcel delivery alongside private couriers (DHL, GIGL, FedEx)?",
    options: [
      "NDIC",
      "NAFDAC",
      "NIPOST (Nigerian Postal Service — Speedpost/EMS/parcel post)",
      "CAC"
    ],
    correctAnswer: 2,
    explanation: "While email and WhatsApp replaced ordinary letters for instant text, e-commerce booming across Nigeria heavily increased demand for parcel couriers and NIPOST/last-mile dispatch riders!",
    speedTactic: "Physical Mail/Parcels = NIPOST + Private Couriers (DHL/GIGL/Dispatch riders) -> Boom from e-commerce!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 215,
    text: "How do 'Electronic Data Interchange (EDI)' and 'Cloud ERP Systems' speed up wholesale and retail supply chains?",
    options: [
      "By requiring hand-typed carbon-paper ledgers",
      "By eliminating barcode scanning",
      "By blocking internet orders",
      "Automated computer-to-computer exchange of standardized purchase orders, shipping notices, and invoices—triggering instant warehouse restocking whenever supermarket barcode scanners drop below reorder levels"
    ],
    correctAnswer: 3,
    explanation: "Just-in-Time (JIT) inventory relies on real-time EDI/cloud integration between retailers and factories, cutting bloated warehouse holding costs.",
    speedTactic: "EDI/Cloud POS -> Auto-reorder when shelves dip -> Cuts human error & warehouse bloat!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 216,
    text: "What are the major BARRIERS TO EFFECTIVE COMMUNICATION inside a large commercial organization?",
    options: [
      "Technical jargon, noise/poor network signal, excessive hierarchical layers distorting messages, cultural/language differences, emotional distrust, and information overload",
      "Clear plain language and prompt feedback",
      "Using visual diagrams",
      "Confirming orders in writing"
    ],
    correctAnswer: 0,
    explanation: "Written confirmation, plain terminology, active listening, and flat channels eliminate costly misinterpretations.",
    speedTactic: "Comm Barriers = Jargon + Noise + Too many middle layers + Language/Cultural gaps + Overload!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 217,
    text: "What role does the 'Nigerian Communications Commission (NCC)' play in Nigeria's digital commercial infrastructure?",
    options: [
      "Operating commercial airlines",
      "Auditing federal tax returns",
      "Regulating telecom operators (MTN, Airtel, Glo, 9mobile, ISPs), allocating radio spectrum, protecting telecom consumers, and driving broadband expansion powering banking and e-commerce",
      "Inspecting customs containers"
    ],
    correctAnswer: 2,
    explanation: "NCC's spectrum licensing and quality-of-service oversight underpin POS, mobile banking, and cloud commerce nationwide.",
    speedTactic: "NCC = Telecom & broadband regulator enabling digital banking & e-commerce!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 218,
    text: "Compare 'Pipeline Transport' vs 'Rail Tanker Transport' for petroleum products and natural gas.",
    options: [
      "Pipelines cannot cross rivers or hills",
      "Pipelines carry solid timber logs",
      "Rail tankers flow underground continuously",
      "Pipelines offer continuous 24/7 all-weather automated pumping with lowest operating cost per litre once laid (no empty return trips!), though routes are fixed and vulnerable to remote vandalism—whereas rail tankers carry flexible routes but return empty"
    ],
    correctAnswer: 3,
    explanation: "No empty back-haul makes pipelines supreme for fixed high-volume oil/gas/water flows (e.g., Escravos–Lagos gas pipeline, AKK pipeline).",
    speedTactic: "Pipelines = Continuous 24/7 + No empty return trip + Low op cost vs Fixed route & vandalism risk!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 219,
    text: "Which regulatory body oversees maritime safety, seafarer standards, cabotage (local shipping participation), and anti-piracy coordination in Nigerian waters?",
    options: [
      "NIMASA (Nigerian Maritime Administration and Safety Agency)",
      "SON",
      "FRSC",
      "CBN"
    ],
    correctAnswer: 0,
    explanation: "NIMASA regulates maritime safety/cabotage; NPA manages port infrastructure/landlord duties; Nigerian Shippers' Council protects importers/exporters against arbitrary port/shipping charges.",
    speedTactic: "NIMASA = Maritime safety/Cabotage; NPA = Port terminals/harbours; Shippers' Council = Protects cargo owners!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 220,
    text: "What is 'Just-in-Time (JIT)' inventory management in modern manufacturing and retail?",
    options: [
      "Piling up two years of spare inventory in rented depots",
      "Arranging reliable suppliers to deliver exact components/stock right as needed for production or shelf sale—minimizing warehouse rent, spoilage, obsolescence, and tied-up working capital",
      "Closing warehouses completely permanently",
      "Ignoring supplier delays"
    ],
    correctAnswer: 1,
    explanation: "JIT saves huge storage costs—though it requires ultra-reliable transport and backup plans so port strikes or road blocks do not halt factory lines!",
    speedTactic: "JIT = Deliver exact stock right when needed -> Zero bloat, low cash tied up (needs reliable logistics)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 221,
    text: "Why is 'Standard-Gauge Rail (SGR)' linking seaports directly to inland dry ports (e.g., Lagos–Ibadan–Kano or Port Harcourt–Maiduguri) vital for reducing consumer inflation?",
    options: [
      "Trains are slower than bicycles",
      "Trains deliver only airmail",
      "Rail tracks use zero steel",
      "One freight train replaces dozens of heavy diesel trucks—slashing bulk haulage cost per tonne, preventing highway pothole destruction, and decongesting port gates"
    ],
    correctAnswer: 3,
    explanation: "Shifting heavy containers and cement from highways onto freight rail dramatically lowers transport costs embedded in food and building-material prices.",
    speedTactic: "Freight Rail = Replaces heavy trucks -> Lower freight cost + Less road damage + Faster port clearance!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 222,
    text: "What is an 'Inland Container Depot (Dry Port)' such as Kaduna or Dala (Kano) Inland Dry Port?",
    options: [
      "An inland logistics terminal connected by rail/road to a seaport where containers can undergo customs clearance, inspection, and final release right inside the hinterland—sparing inland importers trips to Lagos/Port Harcourt",
      "A sandy desert oasis",
      "A warehouse storing strictly bottled water",
      "An airport runway"
    ],
    correctAnswer: 0,
    explanation: "Dry ports carry official port-of-origin/destination status so Bills of Lading can terminate directly in Kano, Kaduna, or Jos!",
    speedTactic: "Inland Dry Port = Inland customs/container terminal linked by rail -> Brings seaport clearing inland!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 223,
    text: "In Business Communication, when is WRITTEN communication (formal email/contract/memo) strictly superior to ORAL communication (phone call)?",
    options: [
      "When urgent fire alarm evacuation is needed",
      "When permanent legal proof/audit trail, complex figures/terms, uniform policy accuracy across branches, and clear accountability are required",
      "When expressing warm spontaneous sympathy",
      "When internet and paper are absent"
    ],
    correctAnswer: 1,
    explanation: "Oral is fast for urgent brainstorming and immediate feedback; Written provides verifiable evidence ('verba volant, scripta manent'—spoken words fly away, written words remain).",
    speedTactic: "Written = Permanent record, legal proof, complex figures; Oral = Fast speed, instant feedback, warmth!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 224,
    text: "What is 'FIFO (First-In, First-Out)' vs 'LIFO' stock rotation inside a supermarket or food warehouse?",
    options: [
      "Selling newest arrivals first while letting old milk expire",
      "Throwing away old stock unopened",
      "FIFO ensures the OLDEST stock received first is dispatched/sold FIRST (vital for perishables, drugs, and groceries to prevent expiry waste)",
      "Stacking cans upside down"
    ],
    correctAnswer: 2,
    explanation: "Every pharmacy, supermarket, and grain silo relies on strict FIFO shelving so older batches clear before expiry dates.",
    speedTactic: "FIFO = First-In, First-Out -> Essential in food/pharma warehousing to stop expiry losses!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 225,
    text: "Which type of ship is specifically engineered with refrigerated holds to transport bananas, frozen meat, dairy, and pharmaceuticals across oceans?",
    options: [
      "Reefer (Refrigerated) vessel",
      "Bulk ore carrier",
      "Crude oil supertanker (VLCC)",
      "Dredger"
    ],
    correctAnswer: 0,
    explanation: "Modern reefer ships and refrigerated plug-in containers ('reefer containers') preserve cold-chain quality globally.",
    speedTactic: "Reefer Ship/Container = Refrigerated sea transport for perishables!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 226,
    text: "What is 'Last-Mile Delivery' in modern Nigerian e-commerce logistics?",
    options: [
      "Shipping goods from Shanghai to Lagos wharf",
      "The final leg moving a parcel from a local urban hub/fulfilment centre directly to the buyer's home or office doorstep—often the costliest, hardest leg due to traffic and poorly numbered addresses",
      "Loading containers onto ocean tankers",
      "Paying factory electricity bills"
    ],
    correctAnswer: 1,
    explanation: "GPS pin-drops, motorcycle dispatch riders, and local pickup lockers help e-commerce platforms solve chaotic last-mile street addressing.",
    speedTactic: "Last-Mile = Local hub -> Buyer doorstep (hardest/costliest leg due to traffic & addresses)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 227,
    text: "Which factor MOST determines the ideal geographic SITE for locating a commercial distribution Warehouse?",
    options: [
      "Top of an inaccessible mountain peak",
      "Inside an exclusive luxury residential street",
      "Proximity to major highways/rail/seaports, affordable flat land for truck turning/expansion, reliable power/security, nearness to target customers or factories, and flood-free drainage",
      "Far away from electricity and telecom signals"
    ],
    correctAnswer: 2,
    explanation: "Notice why huge logistics depots cluster along the Lagos–Ibadan Expressway, Sagamu Interchange, and Onne port corridors!",
    speedTactic: "Warehouse Site = Highway/Port access + Flat land + Security/Power + Flood-free + Market link!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 228,
    text: "What is 'Intermodal (Multimodal) Transport'?",
    options: [
      "Using only horses across a whole continent",
      "Bartering without transport",
      "Flying empty cargo planes",
      "Seamless movement of freight under a single contract/container across two or more transport modes (e.g., Ship -> Rail -> Truck) without unpacking the cargo at transfer points"
    ],
    correctAnswer: 3,
    explanation: "Standard ISO containers unlock fast intermodal handoffs—combining ocean low cost, rail inland bulk efficiency, and truck doorstep flexibility.",
    speedTactic: "Intermodal = Ship + Rail + Truck seamlessly in ONE sealed container!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 229,
    text: "Why do 'Private Warehouses' suit giant beverage or FMCG manufacturers (like Nigerian Breweries or Nestlé), while SMEs prefer 'Public Warehouses'?",
    options: [
      "Public warehouses charge higher capital upfront",
      "Giants enjoy constant huge volumes justifying custom-built owned depots (control + branding), whereas SMEs avoid heavy fixed building capital by renting flexible space on demand in Public Warehouses",
      "Public warehouses ban small boxes",
      "Private warehouses never allow security guards"
    ],
    correctAnswer: 1,
    explanation: "Renting public/third-party (3PL) space turns heavy fixed property costs into flexible pay-as-you-store operating expenses.",
    speedTactic: "Private Warehouse = Owned by big firms (huge steady volume); Public/3PL = Rented flexibly by SMEs!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 230,
    text: "What commercial benefit did Nigeria's rollout of '4G/5G Mobile Broadband and Submarine Fibre Cables' deliver to banking and logistics?",
    options: [
      "Slowed cheque clearing to 14 days",
      "Forced traders back to postal telegrams",
      "Real-time GPS fleet tracking, instant cloud inventory sync, seamless video conferencing eliminating costly executive flights, and instant POS/mobile payments nationwide",
      "Doubled cargo weight"
    ],
    correctAnswer: 2,
    explanation: "Fast telecom infrastructure compresses physical distance in commerce—turning smartphones into mobile point-of-sale terminals and dispatch trackers.",
    speedTactic: "Telecom Broadband = GPS fleet tracking + Cloud ERP + Instant payments + Remote meetings!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 231,
    text: "In Logistics, what is 'Reverse Logistics'?",
    options: [
      "Trucks driving backward on expressways",
      "Shipping exports abroad",
      "Refusing all customer refunds",
      "Managing the backward flow of returned defective/unwanted e-commerce items, reusable pallets/crates/bottles (like returnable glass soda crates), and recyclable packaging from consumers back to producers"
    ],
    correctAnswer: 3,
    explanation: "Beverage companies save millions by collecting empty glass crates/bottles via reverse logistics, while e-commerce platforms win trust via smooth returns.",
    speedTactic: "Reverse Logistics = Customer -> Producer return flow (returns, empty bottle crates, recycling)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 232,
    text: "Why are 'Toll-Free Customer Care Helplines / Live Chatbots' important communication aids for large service enterprises?",
    options: [
      "They remove caller cost barriers, capture service defects early, resolve billing/delivery disputes swiftly, and preserve customer retention",
      "They prevent customers from ever complaining",
      "They replace product delivery vans",
      "They charge customers per minute for complaints"
    ],
    correctAnswer: 0,
    explanation: "Accessible downward and upward customer communication turns unhappy buyers into loyal advocates when handled swiftly.",
    speedTactic: "Accessible Customer Support = Early bug detection + Fast dispute resolution + Retention!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 233,
    text: "What does 'Breakage & Pilferage' minimization mean in warehouse and port security?",
    options: [
      "Leaving cartons unsealed outdoors in rain",
      "Hiring zero security staff",
      "Using shrink-wrapped palletization, CCTV, barcode inventory audits, tamper-evident seals, and climate-controlled racks to stop transit damage and internal employee/port theft",
      "Packing glass bottles without cushioning"
    ],
    correctAnswer: 2,
    explanation: "Shrinkage (theft + breakage + expiry) silently wipes out retail profit margins unless tight warehouse controls track every unit.",
    speedTactic: "Stop Shrinkage (Theft/Damage) = CCTV + Barcode audits + Tamper seals + Palletizing!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 234,
    text: "Which aviation agency manages airport terminals and safety navigation infrastructure in Nigeria?",
    options: [
      "NAFDAC",
      "NPA",
      "NEPC",
      "FAAN (Federal Airports Authority of Nigeria) & NCAA (regulatory civil aviation)"
    ],
    correctAnswer: 3,
    explanation: "FAAN runs commercial airport terminals (MMIA Lagos, NAIA Abuja, Kano), NAMA manages air traffic navigation, and NCAA regulates airline safety and passenger rights.",
    speedTactic: "FAAN = Airports; NAMA = Airspace navigation; NCAA = Aviation safety & passenger regulator!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 235,
    text: "What is 'Deadweight / Empty Back-Haul' inefficiency in road haulage, and how do digital freight-matching apps reduce it?",
    options: [
      "Trucks hauling full goods from Lagos to Kano and driving back completely EMPTY—digital load-boards match those returning trucks with Kano agro-loads heading south, cutting freight rates and fuel waste",
      "Charging double tolls on bridges",
      "Overloading trucks until tyres burst",
      "Driving without headlights"
    ],
    correctAnswer: 0,
    explanation: "Back-haul matching turns wasted empty return kilometres into profitable two-way cargo capacity.",
    speedTactic: "Empty Back-Haul = Unloaded return trip -> Digital load-matching fills return leg & cuts cost!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 236,
    text: "How does 'Inland Water Transport' (rivers, creeks, lakes, canals) compare with Road haulage in energy efficiency and speed?",
    options: [
      "Water barges are faster than expressways",
      "Water barges consume far less fuel per tonne for heavy bulk cargo (sand, timber, cement, fuel), though they are much slower and strictly confined to navigable waterways",
      "Barges deliver straight into mountain-top shops",
      "Water transport costs 10× airfreight"
    ],
    correctAnswer: 1,
    explanation: "Combining cheap coastal/river barges for heavy bulk with short-haul trucks at wharves optimizes total logistics cost.",
    speedTactic: "Inland Water = Ultra-cheap for heavy bulk near rivers/creeks, but slow & route-bound!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 237,
    text: "Which internal organizational communication flow moves from frontline sales staff/customers UP to senior directors (e.g., complaint logs, suggestion boxes, market reports)?",
    options: [
      "Downward communication",
      "Diagonal communication",
      "Horizontal (lateral) communication",
      "Upward communication"
    ],
    correctAnswer: 3,
    explanation: "Downward = Boss -> Staff (policies/orders); Upward = Staff -> Boss (feedback/reports); Horizontal = Peer -> Peer across departments (Sales <-> Warehouse) for coordination.",
    speedTactic: "Downward = Orders/Policies; Upward = Feedback/Reports; Horizontal = Dept-to-Dept coordination!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 238,
    text: "What is a 'Stockout Cost' when warehouse inventory control fails to reorder raw materials or bestselling items on time?",
    options: [
      "Lost immediate sales, factory idle downtime, emergency expensive rush shipping, and customers defecting permanently to rival brands",
      "Extra rent saved",
      "Higher warehouse insurance discounts",
      "Lower turnover"
    ],
    correctAnswer: 0,
    explanation: "Setting proper 'Re-order Level' (Lead Time Usage + Safety Buffer Stock) prevents embarrassing empty shelves.",
    speedTactic: "Reorder Level = (Daily usage × Lead time) + Buffer stock -> Prevents costly Stockouts!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 239,
    text: "Why is 'Tracking & Proof of Delivery (POD)' via smartphone QR/signature vital in modern courier and logistics services?",
    options: [
      "It slows delivery by two weeks",
      "Real-time tracking reassures buyers ('Where is my order?'), while time-stamped digital POD prevents false non-delivery disputes and triggers automatic supplier payment",
      "It increases paper waste",
      "It hides parcel locations"
    ],
    correctAnswer: 1,
    explanation: "Digital POD bridges trust in e-commerce and B2B deliveries across Nigeria.",
    speedTactic: "Digital Tracking + POD = Transparent status + Fraud-proof delivery verification!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 240,
    text: "Summarize how Transport, Warehousing, and Communication work together as a unified Logistics Trio:",
    options: [
      "Each operates secretly without sharing data",
      "Warehousing replaces transport completely",
      "Communication transmits accurate orders and real-time tracking; Transport creates Place Utility moving goods physically; Warehousing creates Time Utility storing/protecting inventory until exact consumer demand arrives",
      "Transport alone creates all utility"
    ],
    correctAnswer: 2,
    explanation: "Seamless integration of information (Communication), movement (Transport), and storage (Warehousing) delivers the '7 Rights' of logistics (right product, quantity, condition, place, time, customer, cost).",
    speedTactic: "Logistics Trio: Communication (Info) + Transport (Place) + Warehousing (Time) -> Total customer delivery!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
