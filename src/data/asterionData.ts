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
  { path: '/', label: 'Home', shortLabel: 'Home', index: '01', summary: 'Simple overview & guide to the whole website' },
  { path: '/station', label: 'The Station', shortLabel: 'Station', index: '02', summary: 'Spin the 3D space station & inspect 8 rooms' },
  { path: '/life-in-orbit', label: 'Life in Orbit', shortLabel: 'Life', index: '03', summary: 'Step inside crew cabins, plants & Earth window' },
  { path: '/missions', label: 'Missions', shortLabel: 'Missions', index: '04', summary: 'Past, active & upcoming space trips in 3D' },
  { path: '/technology', label: 'Technology', shortLabel: 'Technology', index: '05', summary: 'Take apart 4 space machines in interactive 3D' },
  { path: '/explore-earth', label: 'Explore Earth', shortLabel: 'Earth', index: '06', summary: 'Spin Earth in 3D & search any country' },
  { path: '/gallery', label: 'Gallery', shortLabel: 'Gallery', index: '07', summary: '12 orbital photos of spacewalks & interiors' },
  { path: '/about', label: 'About', shortLabel: 'About', index: '08', summary: 'How the project started & future 2028 plans' },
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
    name: 'Core Living Module',
    category: 'Crew Living',
    summary: 'Main living quarters where 6 astronauts sleep, eat, and stay safe.',
    description:
      'Protected by a double-layered outer shell that blocks tiny space debris, this central cylinder is home for up to six astronauts. Quiet private sleep pods, daylight-matching lights, and fresh recycled air keep daily life comfortable through 16 sunrises every day.',
    specs: [
      { label: 'Length', value: '14.2 m' },
      { label: 'Width', value: '4.6 m' },
      { label: 'Room Size', value: '198 m³' },
      { label: 'Cabin Air', value: 'Earth-Normal' },
    ],
    cameraPos: [3.2, 2.2, 7.2],
    cameraTarget: [0, 0, 0],
  },
  {
    id: 'science-lab',
    code: 'AST-02',
    name: 'Helios Science Lab',
    category: 'Research',
    summary: 'Zero-gravity lab for medicine, crystals, and new space materials.',
    description:
      'Equipped with eight vibration-free experiment cabinets, Helios lets scientists grow ultra-pure medical crystals, study fluids without gravity, and test how materials handle space radiation—sending results straight back to Earth.',
    specs: [
      { label: 'Lab Cabinets', value: '8 Active' },
      { label: 'Lab Power', value: '18.4 kW' },
      { label: 'Data Speed', value: '1.2 Gbps' },
      { label: 'Heat Cooling', value: '14.0 kW' },
    ],
    cameraPos: [-5.8, 2.4, 5.8],
    cameraTarget: [-3.4, 0, 0],
  },
  {
    id: 'botanical-bay',
    code: 'AST-03',
    name: 'Indoor Plant Garden',
    category: 'Life Support',
    summary: 'Soil-free farm growing fresh greens and naturally making oxygen.',
    description:
      'Clear plant drums lit by warm grow-lights mist roots directly with nutrients—growing fresh vegetables without heavy soil while turning crew breath (CO₂) back into clean oxygen.',
    specs: [
      { label: 'Plant Drums', value: '6 Active' },
      { label: 'Oxygen Made', value: '38 %' },
      { label: 'Water Reused', value: '96.4 %' },
      { label: 'Fresh Harvest', value: '22 kg/mo' },
    ],
    cameraPos: [6.2, 2.0, 5.4],
    cameraTarget: [3.3, 0, 0],
  },
  {
    id: 'cupola',
    code: 'AST-04',
    name: 'Earth-View Glass Dome',
    category: 'Observation',
    summary: 'Seven-window glass dome pointing straight down at Earth.',
    description:
      'Mounted on the Earth-facing side of the station, this wide glass dome gives astronauts a clear panoramic view of storms, auroras, and city lights—and lets them visually guide visiting cargo ships.',
    specs: [
      { label: 'Window Width', value: '2.95 m' },
      { label: 'Glass Layers', value: '4-Pane Strong' },
      { label: 'View Angle', value: 'Faces Earth' },
      { label: 'Protective Cover', value: 'Debris Shield' },
    ],
    cameraPos: [0.8, -3.1, 4.6],
    cameraTarget: [0, -1.65, 0],
  },
  {
    id: 'docking-node',
    code: 'AST-05',
    name: 'Front Docking Door',
    category: 'Logistics',
    summary: 'Smart parking port where visiting crew and supply ships attach.',
    description:
      'Using laser distance sensors and gentle magnetic latches, Port Alpha guides arriving Vesta crew capsules safely onto the station without shaking delicate science experiments inside.',
    specs: [
      { label: 'Door Width', value: '1.38 m' },
      { label: 'Docking Speed', value: '0.08 m/s' },
      { label: 'Connector Type', value: 'Universal' },
      { label: 'Fuel Lines', value: '2 Backup' },
    ],
    cameraPos: [0.5, 1.4, 7.6],
    cameraTarget: [0, 0, 3.0],
  },
  {
    id: 'solar-port',
    code: 'AST-06',
    name: 'Left Solar Wing',
    category: 'Power',
    summary: 'Giant rotating solar panel wing that turns sunlight into power.',
    description:
      'Stretching over twenty meters from the central spine, this wing slowly rotates like a sunflower to follow the Sun and generate clean electricity for the entire station.',
    specs: [
      { label: 'Power Output', value: '74 kW' },
      { label: 'Panel Efficiency', value: '33.8 %' },
      { label: 'Wing Length', value: '22.4 m' },
      { label: 'Sun Tracking', value: 'Auto-Follow' },
    ],
    cameraPos: [-11.5, 4.8, 10.5],
    cameraTarget: [-7.2, 0.8, -1.4],
  },
  {
    id: 'solar-starboard',
    code: 'AST-07',
    name: 'Right Solar Wing',
    category: 'Power',
    summary: 'Twin solar wing that powers thrusters and charges night batteries.',
    description:
      'Working alongside the left wing, this array powers the station’s electric engines and fills high-capacity batteries so lights and labs stay running during Earth’s 35-minute night shadow.',
    specs: [
      { label: 'Power Output', value: '74 kW' },
      { label: 'Battery Size', value: '310 kWh' },
      { label: 'System Voltage', value: '160 V DC' },
      { label: 'Solar Cells', value: 'Triple-Layer' },
    ],
    cameraPos: [11.5, 4.8, 10.5],
    cameraTarget: [7.2, 0.8, -1.4],
  },
  {
    id: 'comms-array',
    code: 'AST-08',
    name: 'Space-to-Earth Antenna',
    category: 'Communications',
    summary: 'Laser and radio dishes beaming live video and data to Earth.',
    description:
      'Placed high on top of the station clear of the solar wings, these precision dishes send high-speed laser beams and radio signals down to 7 ground stations across the globe.',
    specs: [
      { label: 'Laser Speed', value: '10 Gbps' },
      { label: 'Dish Width', value: '1.8 m' },
      { label: 'Aim Accuracy', value: '< 0.02°' },
      { label: 'Backup Links', value: '3 Channels' },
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
    name: 'Main Hallway',
    subtitle: 'Central astronaut walkway',
    description:
      'Warm copper rails line the dark cabin hallway so astronauts always know which way is "up" and can glide easily while floating in zero gravity.',
    detail: 'Smart lights gently shift from bright morning white to warm sunset amber to keep crew sleep schedules healthy.',
    cameraPos: [0, 0.15, 5.2],
    cameraTarget: [0, -0.1, -2.5],
    hotspotPos: [0, -0.4, 0.6],
    metrics: [
      { label: 'Room Temp', value: '21.4 °C' },
      { label: 'Sound Level', value: '48 dB (Quiet)' },
    ],
  },
  {
    id: 'cupola-window',
    name: 'Earth Window',
    subtitle: 'Wide glass dome overlooking Earth',
    description:
      'A thick, four-layer glass dome at the front of the hall lets astronauts look straight down at oceans, storms, and glowing city lights.',
    detail: 'Auto-tinting glass softens harsh orbital sunrises without hiding Earth’s natural colors.',
    cameraPos: [0, 0.05, -1.2],
    cameraTarget: [0, -0.15, -6.5],
    hotspotPos: [0, 0.1, -4.3],
    metrics: [
      { label: 'Glass Panes', value: '4 Layers' },
      { label: 'Full Orbit', value: '93 min' },
    ],
  },
  {
    id: 'sleep-quarters',
    name: 'Sleep Cabins',
    subtitle: 'Quiet private bedrooms',
    description:
      'Each personal pod blocks out machine hum and keeps fresh air moving gently so sleeping astronauts stay comfortable in weightlessness.',
    detail: 'Soft reading lamps and personal storage lockers give every crew member quiet privacy on six-month stays.',
    cameraPos: [-0.8, 0.1, 2.2],
    cameraTarget: [-2.4, 0.0, 0.2],
    hotspotPos: [-2.15, 0.15, 0.8],
    metrics: [
      { label: 'Private Pods', value: '6 Beds' },
      { label: 'Noise Blocked', value: '28 dB' },
    ],
  },
  {
    id: 'bio-lab',
    name: 'Plant & Bio Lab',
    subtitle: 'Indoor garden & science racks',
    description:
      'Clean aluminum cabinets hold glowing glass plant chambers where crew grow leafy greens and study how living cells behave in zero gravity.',
    detail: 'Sealed air filters keep delicate plants safe while adding fresh natural green inside the station.',
    cameraPos: [0.85, 0.15, 2.1],
    cameraTarget: [2.45, 0.05, 0.2],
    hotspotPos: [2.1, 0.15, 0.6],
    metrics: [
      { label: 'Air Moisture', value: '46 %' },
      { label: 'Plant Bays', value: '6 Active' },
    ],
  },
  {
    id: 'command-console',
    name: 'Control Desk',
    subtitle: 'Steering & docking station',
    description:
      'Dual control screens near the front bulkhead let astronauts steer the station, rotate the solar wings, and watch arriving spaceships dock.',
    detail: 'Soft amber text protects astronauts’ night vision when passing over Earth’s dark side.',
    cameraPos: [0.35, -0.35, -0.1],
    cameraTarget: [-1.1, -0.85, -3.4],
    hotspotPos: [-1.05, -0.65, -2.65],
    metrics: [
      { label: 'Steering', value: 'Auto-Balance' },
      { label: 'Backup Systems', value: '3× Safe' },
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
    summary: 'Launching the main living room, central spine, and first solar power wing.',
    objective:
      'Set up the first working, solar-powered home in orbit capable of supporting four astronauts safely for six months.',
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
    summary: 'Adding the 7-window Earth glass dome and the indoor vegetable plant chambers.',
    objective:
      'Expand crew size to six astronauts while adding Earth observation cameras and fresh food-growing plant bays.',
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
    summary: 'Live mission upgrading power cables, testing fast laser internet, and spacewalks.',
    objective:
      'Test high-speed 10 Gbps laser internet to Earth and upgrade protective thermal shielding during scheduled astronaut spacewalks.',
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
    summary: 'Test flight using quiet electric engines to prepare ASTERION for Moon-bound trips.',
    objective:
      'Test in-orbit refueling, high-efficiency electric thrust, and deep-space navigation for future cargo trips toward the Moon.',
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
    summary: 'One-year self-sufficiency test recycling 98% of water and growing food on board.',
    objective:
      'Practice long Mars-style voyages by running the plant garden and water recyclers for twelve straight months with zero water refills.',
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
    summary: '1,000-hour marathon test of next-generation quiet electric station engines.',
    objective:
      'Replace noisy rocket burns with quiet electric thrusters that cut yearly fuel delivery needs by 78%.',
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
    name: 'Helios-X Electric Engine',
    category: 'Propulsion',
    image: IMAGES.propulsionNozzle,
    tagline: 'Quiet electric thruster that keeps the station flying using 10× less fuel.',
    description:
      'Instead of burning noisy rocket fuel, this engine uses electricity from the solar wings and a magnetic ring to push xenon gas smoothly—delivering ten times the efficiency of standard rockets.',
    specs: [
      { label: 'Efficiency', value: '10× Standard' },
      { label: 'Power Used', value: '12.5 kW' },
      { label: 'Gentle Push', value: '0.68 N' },
      { label: 'Core Heat', value: '820 °C' },
    ],
    parts: ['Outer Magnetic Ring', 'Copper Power Coils', 'Ceramic Ring Core', 'Ion Grid', 'Gas Feed Pipes'],
  },
  {
    id: 'solar',
    name: 'Aurum Solar Wing',
    category: 'Power Generation',
    image: IMAGES.orbitHero,
    tagline: 'Unfolding giant solar panels that turn sunlight into all station electricity.',
    description:
      'Packed tight for launch and unfolded in orbit, each flexible wing tracks the Sun automatically on a rotating joint to keep labs, lights, and engines running nonstop.',
    specs: [
      { label: 'Power Made', value: '74 kW' },
      { label: 'Efficiency', value: '33.8 %' },
      { label: 'Wing Weight', value: '1,480 kg' },
      { label: 'Lifespan', value: '15 Years' },
    ],
    parts: ['Rotating Sun Joint', 'Carbon Spine', 'Solar Blankets', 'Support Bars', 'Power Cables'],
  },
  {
    id: 'robotics',
    name: 'Sentinel Robot Arm',
    category: 'Robotics',
    image: IMAGES.evaSpacewalk,
    tagline: 'Long 7-joint robot arm that catches cargo ships and helps astronauts outside.',
    description:
      'Moving hand-over-hand along the outside of the station, Sentinel uses stereo cameras and touch sensors to gently catch arriving cargo vehicles and carry heavy parts into place.',
    specs: [
      { label: 'Arm Reach', value: '15.8 m' },
      { label: 'Max Lift', value: '48,000 kg' },
      { label: 'Moving Joints', value: '7 Axes' },
      { label: 'Precision', value: '± 0.8 mm' },
    ],
    parts: ['Anchor Base', 'Shoulder Joint', 'Upper Arm', 'Elbow Motor', 'Lower Arm', 'Grapple Hand'],
  },
  {
    id: 'spacecraft',
    name: 'Vesta Crew Spaceship',
    category: 'Spacecraft',
    image: IMAGES.lunarTransit,
    tagline: 'Reusable astronaut taxi that flies crew safely between Earth and ASTERION.',
    description:
      'Built to fly up to twelve times, Vesta carries six astronauts from coastal launch pads straight to the station’s front door using laser auto-docking and a heat-proof re-entry shield.',
    specs: [
      { label: 'Seats', value: '6 Crew' },
      { label: 'Empty Weight', value: '9,850 kg' },
      { label: 'Reuse Limit', value: '12 Flights' },
      { label: 'Auto-Dock', value: 'Laser Guided' },
    ],
    parts: ['Docking Ring', 'Crew Cabin', 'Heat Shield', 'Service Trunk', 'Folding Solar Fins', 'Safety Thrusters'],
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
    title: 'Design Finalized',
    phase: 'Planning',
    description: 'Completed structural strength tests, heat shielding plans, and universal spacecraft docking compatibility.',
  },
  {
    year: '2023',
    title: 'Cabin Safety Tested',
    phase: 'Building',
    description: 'The main living cylinder passed strict air-pressure safety tests inside the assembly hangar.',
  },
  {
    year: '2024',
    title: 'First Launch Into Orbit',
    phase: 'Assembly',
    description: 'Solstice I placed the first living module 416 km above Earth, opened the solar wings, and welcomed the first crew.',
  },
  {
    year: '2025',
    title: 'Earth Window & Farm Added',
    phase: 'Expansion',
    description: 'Added the wide Earth-facing glass dome and indoor plant chambers, expanding the full-time crew to six astronauts.',
  },
  {
    year: '2026',
    title: 'High-Speed Space Laser',
    phase: 'Running Now',
    description: 'Started streaming live 10 Gbps space-to-Earth laser data straight to the Atacama desert ground station.',
  },
  {
    year: '2028',
    title: 'All-Electric Engines',
    phase: 'Future Plan',
    description: 'Upgrading to twin electric ion thrusters to cut yearly rocket-fuel deliveries by nearly 80%.',
  },
];
