export const IMAGES = {
  orbitHero: '/src/assets/images/asterion_orbit_hero_1798557221869.jpg',
  cupolaInterior: '/src/assets/images/asterion_cupola_interior_1798557222200.jpg',
  lunarTransit: '/src/assets/images/asterion_lunar_transit_1798557221330.jpg',
  hydroponicLab: '/src/assets/images/asterion_hydroponic_lab_1798557223621.jpg',
  evaSpacewalk: '/src/assets/images/asterion_eva_spacewalk_1798557221886.jpg',
  propulsionNozzle: '/src/assets/images/asterion_propulsion_nozzle_1798557222064.jpg',
  solarGimbal: '/src/assets/images/gallery_solar_gimbal_1798565799556.jpg',
  dockingRendezvous: '/src/assets/images/gallery_docking_rendezvous_1798565800116.jpg',
  habitatCorridor: '/src/assets/images/gallery_habitat_corridor_1798565800748.jpg',
  laserRelay: '/src/assets/images/gallery_laser_relay_1798565799833.jpg',
  roboticArm: '/src/assets/images/gallery_robotic_arm_1798565800493.jpg',
  auroraLimb: '/src/assets/images/gallery_aurora_limb_1798565801012.jpg',
} as const;

export interface NavItem {
  path: string;
  label: string;
  shortLabel: string;
  index: string;
  summary: string;
}

export const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Home', shortLabel: 'Home', index: '01', summary: 'Orbital overview and mission storytelling' },
  { path: '/station', label: 'The Station', shortLabel: 'Station', index: '02', summary: 'Interactive 3D modular architecture' },
  { path: '/life-in-orbit', label: 'Life in Orbit', shortLabel: 'Life', index: '03', summary: 'Interior habitat, cupola, and laboratories' },
  { path: '/missions', label: 'Missions', shortLabel: 'Missions', index: '04', summary: 'Expedition archive, timeline, and flight profiles' },
  { path: '/technology', label: 'Technology', shortLabel: 'Technology', index: '05', summary: 'Explorable propulsion, power, and robotics' },
  { path: '/explore-earth', label: 'Explore Earth', shortLabel: 'Earth', index: '06', summary: 'Day/night globe and orbital ground tracks' },
  { path: '/gallery', label: 'Gallery', shortLabel: 'Gallery', index: '07', summary: 'Curated imagery and orbital motion studies' },
  { path: '/about', label: 'About', shortLabel: 'About', index: '08', summary: 'Origin, vision, milestones, and roadmap' },
];

export const HEADER_NAV_PATHS = ['/station', '/life-in-orbit', '/missions', '/technology', '/explore-earth'];

export interface StationModule {
  id: string;
  code: string;
  name: string;
  category: string;
  summary: string;
  description: string;
  specs: { label: string; value: string }[];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export const STATION_MODULES: StationModule[] = [
  {
    id: 'core-habitat',
    code: 'AST-01',
    name: 'Core Habitat Cylinder',
    category: 'Crew Living',
    summary: 'Primary pressurized residence engineered for six long-duration crew members.',
    description:
      'Constructed with dual-wall aluminum-lithium micrometeoroid shielding and insulated with multi-layer copper foil, the Core Habitat anchors daily life aboard ASTERION. Acoustic-dampened private berths, circadian warm-spectrum lighting, and closed-loop atmospheric scrubbing maintain Earth-like comfort across 16 orbital sunrises each day.',
    specs: [
      { label: 'Length', value: '14.2 m' },
      { label: 'Diameter', value: '4.6 m' },
      { label: 'Internal Volume', value: '198 m³' },
      { label: 'Pressure', value: '101.3 kPa' },
    ],
    cameraPos: [3.2, 2.2, 7.2],
    cameraTarget: [0, 0, 0],
  },
  {
    id: 'science-lab',
    code: 'AST-02',
    name: 'Helios Science Laboratory',
    category: 'Research',
    summary: 'Microgravity physics, protein crystallography, and orbital materials bay.',
    description:
      'Outfitted with eight vibration-isolated payload racks, Helios hosts uninterrupted crystal growth experiments, fluid dynamics chambers, and deep-space radiation biology studies. Direct fiber trunks route uncompressed telemetry to the dorsal antenna array.',
    specs: [
      { label: 'Payload Racks', value: '8 Active' },
      { label: 'Peak Power', value: '18.4 kW' },
      { label: 'Data Rate', value: '1.2 Gbps' },
      { label: 'Thermal Reject', value: '14.0 kW' },
    ],
    cameraPos: [-5.8, 2.4, 5.8],
    cameraTarget: [-3.4, 0, 0],
  },
  {
    id: 'botanical-bay',
    code: 'AST-03',
    name: 'Botanical Biosystem Bay',
    category: 'Life Support',
    summary: 'Aeroponic crop production and bioregenerative oxygen recovery chamber.',
    description:
      'Glass-fronted growth drums bathed in tuned warm-champagne horticultural spectra produce fresh leafy greens and recycle carbon dioxide. Continuous misting eliminates soil mass while stabilizing crew humidity and psychological well-being.',
    specs: [
      { label: 'Growth Chambers', value: '6 Drums' },
      { label: 'O₂ Recovery', value: '38 %' },
      { label: 'Water Loop', value: '96.4 %' },
      { label: 'Cycle Yield', value: '22 kg/mo' },
    ],
    cameraPos: [6.2, 2.0, 5.4],
    cameraTarget: [3.3, 0, 0],
  },
  {
    id: 'cupola',
    code: 'AST-04',
    name: 'Meridian Observation Cupola',
    category: 'Observation',
    summary: 'Seven-pane fused-silica dome aligned nadir toward Earth’s horizon.',
    description:
      'Mounted on the Earth-facing berth of the Harmony node, Meridian provides an unobstructed panoramic sightline for optical Earth science, atmospheric limb photography, and manual oversight of robotic capture operations.',
    specs: [
      { label: 'Aperture Span', value: '2.95 m' },
      { label: 'Glazing', value: '4-Pane Silica' },
      { label: 'Orientation', value: 'Nadir (Earth)' },
      { label: 'Shutter Rating', value: 'Debris Shielded' },
    ],
    cameraPos: [0.8, -3.1, 4.6],
    cameraTarget: [0, -1.65, 0],
  },
  {
    id: 'docking-node',
    code: 'AST-05',
    name: 'Forward Docking Port Alpha',
    category: 'Logistics',
    summary: 'Autonomous soft-capture interface for crew and cargo transfer vehicles.',
    description:
      'Equipped with lidar guidance reflectors, dual redundant latches, and propellant transfer manifolds, Port Alpha receives incoming Vesta capsules without perturbing microgravity experiments elsewhere on the truss.',
    specs: [
      { label: 'Ring Diameter', value: '1.38 m' },
      { label: 'Capture Speed', value: '0.08 m/s' },
      { label: 'Seal Standard', value: 'International' },
      { label: 'Propellant Lines', value: '2 Redundant' },
    ],
    cameraPos: [0.5, 1.4, 7.6],
    cameraTarget: [0, 0, 3.0],
  },
  {
    id: 'solar-port',
    code: 'AST-06',
    name: 'Port Solar Wing Array',
    category: 'Power',
    summary: 'Dual-axis copper-gold triple-junction photovoltaic wings tracking the Sun.',
    description:
      'Spanning nearly twenty meters per side from the integrated backbone truss, the port wing array continuously rotates on a slip-ring alpha gimbal to harvest maximum irradiance during sunlit orbital arcs.',
    specs: [
      { label: 'Peak Output', value: '74 kW' },
      { label: 'Cell Efficiency', value: '33.8 %' },
      { label: 'Wing Span', value: '22.4 m' },
      { label: 'Gimbal Tracking', value: 'Dual-Axis' },
    ],
    cameraPos: [-11.5, 4.8, 10.5],
    cameraTarget: [-7.2, 0.8, -1.4],
  },
  {
    id: 'solar-starboard',
    code: 'AST-07',
    name: 'Starboard Solar Wing Array',
    category: 'Power',
    summary: 'Matched starboard photovoltaic collector feeding high-density lithium banks.',
    description:
      'Paired with the port collector, the starboard array powers high-demand electric propulsion burns and charges the eclipse battery reserve to sustain uninterrupted science through 35-minute Earth shadows.',
    specs: [
      { label: 'Peak Output', value: '74 kW' },
      { label: 'Storage Buffer', value: '310 kWh' },
      { label: 'Bus Voltage', value: '160 V DC' },
      { label: 'Cell Chemistry', value: 'GaAs Triple' },
    ],
    cameraPos: [11.5, 4.8, 10.5],
    cameraTarget: [7.2, 0.8, -1.4],
  },
  {
    id: 'comms-array',
    code: 'AST-08',
    name: 'Dorsal Telemetry Mast',
    category: 'Communications',
    summary: 'Optical laser relay and Ka-band parabolic dishes locking onto ground stations.',
    description:
      'Positioned clear of solar wing shadowing along the zenith truss, the dorsal mast maintains continuous contact with polar and equatorial tracking stations via narrow-beam optical communications and deep-space Ka-band relays.',
    specs: [
      { label: 'Optical Link', value: '10 Gbps' },
      { label: 'Dish Aperture', value: '1.8 m' },
      { label: 'Pointing Error', value: '< 0.02°' },
      { label: 'Redundancy', value: 'Triple Path' },
    ],
    cameraPos: [2.2, 4.9, 4.6],
    cameraTarget: [0, 2.5, -1.4],
  },
];

export interface HabitatZone {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  detail: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  hotspotPos: [number, number, number];
  metrics: { label: string; value: string }[];
}

export const HABITAT_ZONES: HabitatZone[] = [
  {
    id: 'overview',
    name: 'Central Spine',
    subtitle: 'Primary pressurized corridor',
    description:
      'Warm brushed copper ribs frame the matte obsidian hull along the axial walkway, reducing visual fatigue and offering intuitive spatial orientation in microgravity.',
    detail: 'Recessed circadian light rails shift subtly from cool crisp daylight to amber sunset hues across each 24-hour mission clock.',
    cameraPos: [0, 0.15, 5.2],
    cameraTarget: [0, -0.1, -2.5],
    hotspotPos: [0, -0.4, 0.6],
    metrics: [
      { label: 'Cabin Temp', value: '21.4 °C' },
      { label: 'Noise Floor', value: '48 dBA' },
    ],
  },
  {
    id: 'cupola-window',
    name: 'Observation Window',
    subtitle: 'Nadir optical viewport',
    description:
      'A deeply recessed multi-pane viewport frames Earth’s luminous horizon directly beneath the forward bulkhead, offering a quiet sanctuary for crew reflection and manual limb photography.',
    detail: 'Electrochromic outer tinting tempers blinding orbital sunrise glare without distorting natural atmospheric color.',
    cameraPos: [0, 0.05, -1.2],
    cameraTarget: [0, -0.15, -6.5],
    hotspotPos: [0, 0.1, -4.3],
    metrics: [
      { label: 'Glass Layers', value: '4 Fused' },
      { label: 'Orbit Period', value: '92.8 min' },
    ],
  },
  {
    id: 'sleep-quarters',
    name: 'Sleeping Quarters',
    subtitle: 'Acoustic private crew berths',
    description:
      'Each recessed berth isolates ambient equipment hum by 28 decibels and includes dedicated laminar airflow so exhaled carbon dioxide never pools during rest in weightlessness.',
    detail: 'Warm copper task lamps and restrained personal storage lockers preserve quiet privacy across six-month deployments.',
    cameraPos: [-0.8, 0.1, 2.2],
    cameraTarget: [-2.4, 0.0, 0.2],
    hotspotPos: [-2.15, 0.15, 0.8],
    metrics: [
      { label: 'Crew Berths', value: '6 Private' },
      { label: 'Sound Attenuation', value: '28 dB' },
    ],
  },
  {
    id: 'bio-lab',
    name: 'Botanical Lab',
    subtitle: 'Closed-loop research racks',
    description:
      'Modular aluminum racks house illuminated glass plant chambers and fluid-physics optical benches. Crew monitor cellular growth and nutrient misting through quiet recessed instrument panels.',
    detail: 'Positive air filtration isolates delicate specimens while giving the habitat a subtle presence of living green.',
    cameraPos: [0.85, 0.15, 2.1],
    cameraTarget: [2.45, 0.05, 0.2],
    hotspotPos: [2.1, 0.15, 0.6],
    metrics: [
      { label: 'Humidity', value: '46 % RH' },
      { label: 'Growth Bays', value: '6 Active' },
    ],
  },
  {
    id: 'command-console',
    name: 'Flight Console',
    subtitle: 'Attitude and docking deck',
    description:
      'Tactile angled control desks flank the forward bulkhead with dual redundancy for reaction wheel trim, solar array tracking, and autonomous vehicle rendezvous monitoring.',
    detail: 'Low-glare amber-on-obsidian readouts protect dark adaptation during night-side orbital passes.',
    cameraPos: [0.35, -0.35, -0.1],
    cameraTarget: [-1.1, -0.85, -3.4],
    hotspotPos: [-1.05, -0.65, -2.65],
    metrics: [
      { label: 'Control Mode', value: 'Auto Trim' },
      { label: 'Backup Buses', value: 'Triple' },
    ],
  },
];

export interface Mission {
  slug: string;
  code: string;
  title: string;
  phase: 'Completed' | 'Active' | 'Scheduled';
  launchDate: string;
  duration: string;
  vehicle: string;
  altitudeKm: number;
  inclinationDeg: number;
  crew: number;
  image: string;
  summary: string;
  objective: string;
  highlights: string[];
  manifest: { item: string; mass: string }[];
  timeline: { t: string; event: string }[];
}

export const MISSIONS: Mission[] = [
  {
    slug: 'solstice-i',
    code: 'AST-M01',
    title: 'Solstice I — Core Assembly',
    phase: 'Completed',
    launchDate: 'March 2024',
    duration: '148 Days',
    vehicle: 'Titan-V Heavy',
    altitudeKm: 416,
    inclinationDeg: 51.6,
    crew: 4,
    image: IMAGES.orbitHero,
    summary: 'Deployment of the pressurized Core Habitat cylinder, backbone truss, and initial port solar wing.',
    objective:
      'Establish a stabilized, power-positive orbital platform capable of sustaining four crew members and autonomous attitude control over six continuous months.',
    highlights: [
      'Delivered 42 metric tons of primary structural hardware across two synchronized launches.',
      'Completed three extravehicular assemblies to tension thermal radiator booms and power jumpers.',
      'Verified 96% closed-loop condensate recovery prior to permanent crew occupancy.',
    ],
    manifest: [
      { item: 'Core Habitat Cylinder AST-01', mass: '21,400 kg' },
      { item: 'Primary Backbone Truss S0–P1', mass: '11,800 kg' },
      { item: 'Port Solar Wing Array', mass: '5,200 kg' },
      { item: 'Startup Life Support Consumables', mass: '3,600 kg' },
    ],
    timeline: [
      { t: 'T+00:00', event: 'Heavy lift departure from equatorial launch complex' },
      { t: 'T+08:42', event: 'Second stage cutoff and nominal insertion orbit' },
      { t: 'Day 03', event: 'Autonomous rendezvous and truss latch engagement' },
      { t: 'Day 11', event: 'Port solar wing unfurled; full bus voltage confirmed' },
      { t: 'Day 42', event: 'Atmosphere certification and continuous crew occupation' },
    ],
  },
  {
    slug: 'meridian-ii',
    code: 'AST-M02',
    title: 'Meridian II — Cupola & Biosystem',
    phase: 'Completed',
    launchDate: 'November 2024',
    duration: '182 Days',
    vehicle: 'Vesta-C Transfer',
    altitudeKm: 420,
    inclinationDeg: 51.6,
    crew: 6,
    image: IMAGES.cupolaInterior,
    summary: 'Berthing of the seven-pane Meridian Observation Cupola and initial Botanical Biosystem growth chambers.',
    objective:
      'Expand crew capacity to six astronauts while commissioning Earth observation instrumentation and bioregenerative air-scrubbing experiments.',
    highlights: [
      'First high-resolution twilight airglow survey spanning 4,000 continuous kilometers.',
      'Six aeroponic crop drums completed three full harvest cycles in microgravity.',
      'Zero unscheduled shutter closures across 2,800 orbital passes.',
    ],
    manifest: [
      { item: 'Meridian Observation Cupola', mass: '4,850 kg' },
      { item: 'Botanical Biosystem Racks (×6)', mass: '3,120 kg' },
      { item: 'Electrochromic Window Controls', mass: '640 kg' },
      { item: 'Crew Rotation Supplies', mass: '2,900 kg' },
    ],
    timeline: [
      { t: 'T+00:00', event: 'Cargo transfer launch from coastal pad' },
      { t: 'Day 02', event: 'Soft capture at Forward Docking Port Alpha' },
      { t: 'Day 09', event: 'Robotic arm relocation of Cupola to nadir berth' },
      { t: 'Day 18', event: 'First botanical chamber lighting cycle initialized' },
      { t: 'Day 64', event: 'Initial fresh crop harvest sampled by expedition crew' },
    ],
  },
  {
    slug: 'aurelia-iii',
    code: 'AST-M03',
    title: 'Aurelia III — Deep Eclipse Operations',
    phase: 'Active',
    launchDate: 'April 2026',
    duration: '210 Days',
    vehicle: 'Vesta-Crew 04',
    altitudeKm: 424,
    inclinationDeg: 51.6,
    crew: 6,
    image: IMAGES.evaSpacewalk,
    summary: 'Current expedition conducting truss upgrades, laser relay calibration, and extended EVA diagnostics.',
    objective:
      'Validate 10 Gbps optical space-to-ground communications and install upgraded copper-gold thermal shielding across the dorsal truss.',
    highlights: [
      'Longest continuous high-throughput laser downlink achieved during equatorial pass.',
      'Four scheduled EVA sorties verifying autonomous tool-tether robotics.',
      'Full station energy surplus maintained across maximum Earth eclipse seasons.',
    ],
    manifest: [
      { item: 'Ka-Band & Optical Relay Mast', mass: '1,940 kg' },
      { item: 'MLI Thermal Copper Blanket Kit', mass: '480 kg' },
      { item: 'EVA Suit Mobility Refurbishment', mass: '760 kg' },
      { item: 'Microgravity Crystal Furnace', mass: '1,320 kg' },
    ],
    timeline: [
      { t: 'Day 01', event: 'Vesta-Crew 04 docking and handover completed' },
      { t: 'Day 28', event: 'EVA-1: Installed optical relay gimbal on zenith truss' },
      { t: 'Day 55', event: 'Verified 10 Gbps burst downlink to Atacama receiver' },
      { t: 'Day 112', event: 'Crystal growth batch #14 sealed for return capsule' },
      { t: 'Day 210', event: 'Planned splashdown recovery and sample transfer' },
    ],
  },
  {
    slug: 'selene-iv',
    code: 'AST-M04',
    title: 'Selene IV — Cislunar Staging',
    phase: 'Scheduled',
    launchDate: 'February 2027',
    duration: '96 Days',
    vehicle: 'Helios-X Tug',
    altitudeKm: 460,
    inclinationDeg: 28.5,
    crew: 4,
    image: IMAGES.lunarTransit,
    summary: 'Pathfinder electric-propulsion departure test preparing ASTERION as a staging hub for lunar logistics.',
    objective:
      'Demonstrate autonomous propellant transfer, high-efficiency ion thruster orbital raising, and deep-space navigation synchronization.',
    highlights: [
      'First live firing of the Helios-X dual-ring Hall thruster attached to the nadir tug port.',
      'Simulated 4-day outbound transit trajectory to lunar distant retrograde orbit.',
      'Validates radiation storm shelter protocols inside the shielded water-jacketed core.',
    ],
    manifest: [
      { item: 'Helios-X Electric Propulsion Tug', mass: '8,400 kg' },
      { item: 'Xenon Propellant Reserve', mass: '2,650 kg' },
      { item: 'Deep-Space Optical Star Tracker', mass: '210 kg' },
      { item: 'Radiation Dosimetry Suite', mass: '380 kg' },
    ],
    timeline: [
      { t: 'T-90 Days', event: 'Final wet-dress integration and software freeze' },
      { t: 'Day 01', event: 'Tug arrival and umbilical fuel-line purge test' },
      { t: 'Day 14', event: 'Undocking and 24-hour spiral thrust verification' },
      { t: 'Day 48', event: 'Cislunar navigation beacon calibration test' },
      { t: 'Day 96', event: 'Automated return capture for propellant reuse study' },
    ],
  },
  {
    slug: 'veritas-v',
    code: 'AST-M05',
    title: 'Veritas V — Closed Biosystem Trial',
    phase: 'Scheduled',
    launchDate: 'September 2027',
    duration: '365 Days',
    vehicle: 'Vesta-Crew 06',
    altitudeKm: 422,
    inclinationDeg: 51.6,
    crew: 6,
    image: IMAGES.hydroponicLab,
    summary: 'Year-long autonomy demonstration testing 98% water closure and partial dietary self-sufficiency.',
    objective:
      'Simulate Mars-class resupply intervals by operating the Botanical Bay and water-recovery loop with zero external liquid top-offs for twelve months.',
    highlights: [
      'Tests dual-stage microbial bioreactor filtration under variable crew load.',
      'Measures circadian lighting effects on cognitive endurance during prolonged isolation.',
      'Publishes open microgravity agronomy datasets for global research partners.',
    ],
    manifest: [
      { item: 'Expanded Hydroponic Growth Modules', mass: '4,200 kg' },
      { item: 'Automated Nutrient Metering Loops', mass: '890 kg' },
      { item: 'Long-Duration Medical Diagnostics', mass: '520 kg' },
      { item: 'Dry Reserve Emergency Rations', mass: '1,400 kg' },
    ],
    timeline: [
      { t: 'Month 01', event: 'Baseline biological closure sealed and verified' },
      { t: 'Month 04', event: 'Full leafy-green and micro-grain yield milestone' },
      { t: 'Month 08', event: 'Zero external water transfer endurance benchmark' },
      { t: 'Month 12', event: 'Final crew physiological review and data archive' },
    ],
  },
  {
    slug: 'ion-vi',
    code: 'AST-M06',
    title: 'Helios VI — Thruster Endurance',
    phase: 'Scheduled',
    launchDate: 'May 2028',
    duration: '140 Days',
    vehicle: 'Titan-V Cargo',
    altitudeKm: 430,
    inclinationDeg: 51.6,
    crew: 4,
    image: IMAGES.propulsionNozzle,
    summary: 'Continuous 1,000-hour station-keeping endurance evaluation of next-generation copper-core ion thrusters.',
    objective:
      'Replace chemical reboost burns with quiet, ultra-high-specific-impulse electric propulsion to reduce annual propellant mass by 78%.',
    highlights: [
      'Eliminates microgravity shock spikes during orbital altitude maintenance.',
      'Tests braided cryogenic copper conduits across extreme day/night thermal cycles.',
      'Provides flight heritage for outer-planet cargo tug architectures.',
    ],
    manifest: [
      { item: 'Dual Helios-X Production Engines', mass: '1,620 kg' },
      { item: 'Power Processing Units (×2)', mass: '780 kg' },
      { item: 'Krypton / Xenon Dual Tankage', mass: '3,100 kg' },
      { item: 'Plasma Plume Diagnostics Boom', mass: '410 kg' },
    ],
    timeline: [
      { t: 'Day 01', event: 'Aft truss mounting and thermal loop integration' },
      { t: 'Day 12', event: 'First low-power plume ignition and neutralization' },
      { t: 'Day 50', event: '500-hour continuous burn mark achieved' },
      { t: 'Day 140', event: 'Final efficiency audit and flight qualification' },
    ],
  },
];

export interface TechSystem {
  id: 'thruster' | 'solar' | 'robotics' | 'spacecraft';
  name: string;
  category: string;
  image: string;
  tagline: string;
  description: string;
  specs: { label: string; value: string }[];
  parts: string[];
}

export const TECH_SYSTEMS: TechSystem[] = [
  {
    id: 'thruster',
    name: 'Helios-X Ion Thruster',
    category: 'Propulsion',
    image: IMAGES.propulsionNozzle,
    tagline: 'Magnetic-field Hall-effect electric drive for silent orbital maintenance.',
    description:
      'Machined from titanium-vanadium alloys with braided solar-copper cryogenic coils, the Helios-X accelerates xenon ions through a concentric ceramic discharge channel, delivering ten times the efficiency of conventional chemical thrusters.',
    specs: [
      { label: 'Specific Impulse', value: '3,420 s' },
      { label: 'Input Power', value: '12.5 kW' },
      { label: 'Thrust', value: '0.68 N' },
      { label: 'Core Temp', value: '820 °C' },
    ],
    parts: ['Magnetic Outer Ring', 'Copper Field Coils', 'Ceramic Discharge Core', 'Emitter Grid', 'Cryogenic Feed Lines'],
  },
  {
    id: 'solar',
    name: 'Aurum Solar Wing',
    category: 'Power Generation',
    image: IMAGES.orbitHero,
    tagline: 'Roll-out triple-junction photovoltaic array with copper-gold backplane.',
    description:
      'Engineered to unfurl smoothly from compact launch canisters, each Aurum wing combines flexible GaAs solar blankets with a carbon-fiber articulated mast and dual-axis rotary joint for constant solar alignment.',
    specs: [
      { label: 'Array Output', value: '74 kW' },
      { label: 'Cell Efficiency', value: '33.8 %' },
      { label: 'Wing Mass', value: '1,480 kg' },
      { label: 'Design Life', value: '15 Years' },
    ],
    parts: ['Alpha Gimbal Hub', 'Primary Mast Truss', 'Photovoltaic Blankets', 'Tension Bars', 'Power Bus Conduits'],
  },
  {
    id: 'robotics',
    name: 'Sentinel Manipulator',
    category: 'Robotics',
    image: IMAGES.evaSpacewalk,
    tagline: 'Seven-degree-of-freedom autonomous arm for berthing and EVA support.',
    description:
      'Sentinel inches across the station’s exterior grapple fixtures like a mechanical caliper. Force-torque wrist sensors and stereo optical cameras enable sub-millimeter alignment when capturing visiting cargo capsules.',
    specs: [
      { label: 'Reach', value: '15.8 m' },
      { label: 'Payload Mass', value: '48,000 kg' },
      { label: 'Joint Axes', value: '7 DOF' },
      { label: 'Repeatability', value: '± 0.8 mm' },
    ],
    parts: ['Anchor Base', 'Shoulder Roll Joint', 'Upper Boom', 'Elbow Drive', 'Forearm Boom', 'Latching End Effector'],
  },
  {
    id: 'spacecraft',
    name: 'Vesta Crew Capsule',
    category: 'Spacecraft',
    image: IMAGES.lunarTransit,
    tagline: 'Reusable crew and cargo transfer vehicle with autonomous docking.',
    description:
      'Combining a matte ceramic-tiled crew cone with a cylindrical service module wrapped in copper thermal insulation, Vesta transports up to six astronauts between coastal launch pads and ASTERION’s forward port.',
    specs: [
      { label: 'Crew Capacity', value: '6 Seats' },
      { label: 'Dry Mass', value: '9,850 kg' },
      { label: 'Reusability', value: '12 Flights' },
      { label: 'Autonomous Dock', value: 'Lidar + IR' },
    ],
    parts: ['Docking Collar', 'Pressurized Crew Cone', 'Thermal Shield', 'Service Module', 'Foldable Solar Fins', 'Abort Thrusters'],
  },
];

export interface EarthMarker {
  id: string;
  name: string;
  region: string;
  role: string;
  lat: number;
  lon: number;
  description: string;
  altitudeInfo: string;
  coordinates: string;
}

export const EARTH_MARKERS: EarthMarker[] = [
  {
    id: 'atacama',
    name: 'Atacama Optical Node',
    region: 'Chile',
    role: 'Primary Laser Downlink',
    lat: -23.0,
    lon: -68.2,
    description: 'High-altitude desert array providing 320 clear nights annually for uninterrupted 10 Gbps optical telemetry.',
    altitudeInfo: '2,650 m elevation',
    coordinates: '23.0° S, 68.2° W',
  },
  {
    id: 'svalbard',
    name: 'Svalbard Polar Relay',
    region: 'Norway',
    role: 'High-Latitude Pass',
    lat: 78.2,
    lon: 15.6,
    description: 'Arctic radome complex capturing frequent inclined passes and verifying real-time orbital ephemeris updates.',
    altitudeInfo: '490 m elevation',
    coordinates: '78.2° N, 15.6° E',
  },
  {
    id: 'canberra',
    name: 'Canberra Deep Dish',
    region: 'Australia',
    role: 'Southern Ka-Band Hub',
    lat: -35.4,
    lon: 148.9,
    description: 'Large-aperture parabolic antennas bridging telemetry gaps across the southern Indian and Pacific Oceans.',
    altitudeInfo: '680 m elevation',
    coordinates: '35.4° S, 148.9° E',
  },
  {
    id: 'kourou',
    name: 'Guiana Launch Port',
    region: 'French Guiana',
    role: 'Heavy-Lift Departure',
    lat: 5.2,
    lon: -52.8,
    description: 'Equatorial launch complex offering optimal rotational velocity boost for heavy core module assembly.',
    altitudeInfo: '14 m elevation',
    coordinates: '5.2° N, 52.8° W',
  },
  {
    id: 'zurich',
    name: 'Alpine Flight Ops',
    region: 'Switzerland',
    role: 'Mission Control Center',
    lat: 47.4,
    lon: 8.5,
    description: 'Primary engineering console overseeing station thermal balance, crew scheduling, and experiment payloads.',
    altitudeInfo: '410 m elevation',
    coordinates: '47.4° N, 8.5° E',
  },
  {
    id: 'tanegashima',
    name: 'Kyushu Cargo Complex',
    region: 'Japan',
    role: 'Resupply Launch Site',
    lat: 30.4,
    lon: 130.9,
    description: 'Automated logistics launch corridor delivering pressurized botanical racks and avionics upgrades.',
    altitudeInfo: '45 m elevation',
    coordinates: '30.4° N, 130.9° E',
  },
  {
    id: 'cape',
    name: 'Atlantic Crew Pad',
    region: 'United States',
    role: 'Crew Launch & Recovery',
    lat: 28.5,
    lon: -80.6,
    description: 'Primary crew launch facility for Vesta transfer vehicles and post-mission splashdown recovery teams.',
    altitudeInfo: '3 m elevation',
    coordinates: '28.5° N, 80.6° W',
  },
];

export interface GalleryItem {
  id: string;
  plate: string;
  title: string;
  category: 'Exterior' | 'Interior' | 'Missions' | 'Engineering';
  date: string;
  caption: string;
  camera: string;
  exif: string;
  orbit: string;
  image: string;
  motionStudy?: boolean;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g1',
    plate: 'ORB-01',
    title: 'Orbital Sunrise Over Terminator',
    category: 'Exterior',
    date: 'April 2026',
    caption: 'Solar copper sunlight grazing the primary truss and photovoltaic wings as ASTERION emerges from Earth’s shadow.',
    camera: '65mm Orbital Still · f/4',
    exif: '1/1600 s · ISO 100',
    orbit: '421 km · 51.6° INC',
    image: IMAGES.orbitHero,
  },
  {
    id: 'g2',
    plate: 'ORB-02',
    title: 'Night Pass from Meridian Cupola',
    category: 'Interior',
    date: 'March 2026',
    caption: 'Mediterranean coastal city lights curving beneath the copper-trimmed seven-pane observation dome.',
    camera: '28mm Prime · f/1.8',
    exif: '1/15 s · ISO 1600',
    orbit: '420 km · Orbit 4,712',
    image: IMAGES.cupolaInterior,
  },
  {
    id: 'g3',
    plate: 'ORB-03',
    title: 'Aurum Wing Alpha Gimbal Tracking',
    category: 'Exterior',
    date: 'March 2026',
    caption: 'Copper-gold triple-junction photovoltaic sails slewing toward dawn irradiance above the South Pacific limb.',
    camera: '50mm Telemetry Still · f/5.6',
    exif: '1/2000 s · ISO 100',
    orbit: '422 km · 51.6° INC',
    image: IMAGES.solarGimbal,
    motionStudy: true,
  },
  {
    id: 'g4',
    plate: 'ORB-04',
    title: 'Vesta Capsule Final Rendezvous',
    category: 'Missions',
    date: 'February 2026',
    caption: 'Reusable crew vehicle holding 14 meters clear of Port Alpha as alignment rings illuminate prior to soft capture.',
    camera: '40mm Docking Array · f/4',
    exif: '1/1000 s · ISO 200',
    orbit: '419 km · Rendezvous',
    image: IMAGES.dockingRendezvous,
  },
  {
    id: 'g5',
    plate: 'ORB-05',
    title: 'Central Spine Axial Corridor',
    category: 'Interior',
    date: 'February 2026',
    caption: 'Brushed copper structural ribs and recessed warm-spectrum circadian handrails framing the nadir cupola vista.',
    camera: '24mm Wide Prime · f/2.8',
    exif: '1/60 s · ISO 400',
    orbit: 'AST-01 Core · 101.3 kPa',
    image: IMAGES.habitatCorridor,
  },
  {
    id: 'g6',
    plate: 'ORB-06',
    title: 'Cislunar Transfer Approach',
    category: 'Missions',
    date: 'Mission Concept',
    caption: 'A Vesta-class transfer vehicle photographed along the sunlit lunar crescent during Selene IV flight qualification.',
    camera: '120mm Medium Format · f/5.6',
    exif: '1/1250 s · ISO 160',
    orbit: '460 km Staging Arc',
    image: IMAGES.lunarTransit,
  },
  {
    id: 'g7',
    plate: 'ORB-07',
    title: 'Aurora Curtain Over Boreal Horizon',
    category: 'Exterior',
    date: 'January 2026',
    caption: 'High-latitude atmospheric glow and emerald aurora curtains curving beneath ASTERION’s starboard thermal radiator.',
    camera: '35mm Low-Light · f/1.4',
    exif: '1/4 s · ISO 3200',
    orbit: '424 km · 51.6° Night',
    image: IMAGES.auroraLimb,
    motionStudy: true,
  },
  {
    id: 'g8',
    plate: 'ORB-08',
    title: 'Optical Laser Relay & Ka-Band Mast',
    category: 'Engineering',
    date: 'January 2026',
    caption: 'Zenith optical collimator locked onto the Atacama ground station while the 1.8m parabolic dish tracks equatorial passes.',
    camera: '70mm Telephoto · f/5',
    exif: '1/1000 s · ISO 125',
    orbit: '10 Gbps · Zenith Truss',
    image: IMAGES.laserRelay,
  },
  {
    id: 'g9',
    plate: 'ORB-09',
    title: 'Aeroponic Growth Bay 03',
    category: 'Interior',
    date: 'December 2025',
    caption: 'Botanical life-support chambers operating under tuned champagne spectra beside Earth’s daylight horizon.',
    camera: '35mm Architectural · f/2.8',
    exif: '1/125 s · ISO 200',
    orbit: 'AST-03 · 96.4% Loop',
    image: IMAGES.hydroponicLab,
  },
  {
    id: 'g10',
    plate: 'ORB-10',
    title: 'Starboard Truss EVA Sortie',
    category: 'Missions',
    date: 'December 2025',
    caption: 'Crew specialist inspecting braided power jumpers and MLI shielding blankets along the exterior truss during Aurelia III.',
    camera: '24mm Wide · f/8',
    exif: '1/2500 s · ISO 100',
    orbit: 'EVA-02 · 423 km',
    image: IMAGES.evaSpacewalk,
  },
  {
    id: 'g11',
    plate: 'ORB-11',
    title: 'Sentinel Arm Payload Relocation',
    category: 'Engineering',
    date: 'November 2025',
    caption: 'Seven-axis robotic manipulator grappling a pressurized research cylinder above Mediterranean coastal cloud shelves.',
    camera: '45mm Exterior Boom · f/6.3',
    exif: '1/1600 s · ISO 100',
    orbit: '15.8 m Reach · 7 DOF',
    image: IMAGES.roboticArm,
  },
  {
    id: 'g12',
    plate: 'ORB-12',
    title: 'Helios-X Thruster Chamber Test',
    category: 'Engineering',
    date: 'October 2025',
    caption: 'Vacuum chamber inspection showing concentric titanium rings and braided cryogenic copper conduits before flight qualification.',
    camera: '85mm Macro · f/4',
    exif: '1/250 s · ISO 160',
    orbit: '3,420 s Isp · 12.5 kW',
    image: IMAGES.propulsionNozzle,
    motionStudy: true,
  },
];

export interface Milestone {
  year: string;
  title: string;
  phase: string;
  description: string;
}

export const MILESTONES: Milestone[] = [
  {
    year: '2021',
    title: 'Architecture Freeze',
    phase: 'Foundation',
    description: 'Completed structural wind-tunnel testing, thermal modeling, and international docking specification alignment.',
  },
  {
    year: '2023',
    title: 'Core Hull Pressure Test',
    phase: 'Fabrication',
    description: 'Pressurized aluminum-lithium habitat cylinder passed 1.5× safety factor qualification inside the assembly hangar.',
  },
  {
    year: '2024',
    title: 'First Light in Orbit',
    phase: 'Assembly',
    description: 'Solstice I placed AST-01 in a stable 416 km orbit, deploying the primary solar array and welcoming the inaugural crew.',
  },
  {
    year: '2025',
    title: 'Meridian Cupola Installed',
    phase: 'Expansion',
    description: 'Nadir observation viewport and aeroponic growth chambers expanded crew residency to six permanent specialists.',
  },
  {
    year: '2026',
    title: 'Optical Telemetry Milestone',
    phase: 'Operations',
    description: 'Achieved sustained 10 Gbps space-to-ground laser communications linking ASTERION with the Atacama Optical Node.',
  },
  {
    year: '2028',
    title: 'Electric Reboost Transition',
    phase: 'Roadmap',
    description: 'Planned commissioning of dual Helios-X ion thrusters to cut annual propellant logistics mass by nearly four-fifths.',
  },
];
