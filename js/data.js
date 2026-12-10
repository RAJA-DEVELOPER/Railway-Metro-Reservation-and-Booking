/* ==========================================================================
   RailConnect — Grand Express & Metro Reservation System
   Data Store, Fare Engine & localStorage Synchronization Layer
   ========================================================================== */

(function (global) {
  'use strict';

  const DB_KEY = 'railconnect_db_v1';
  const THEME_KEY = 'railconnect_theme';

  const STATIONS = [
    {
      code: 'MAS',
      name: 'MGR Chennai Central',
      city: 'Chennai',
      type: 'Interchange Hub',
      platforms: 17,
      metroLines: ['Blue Line Express', 'Green Line Heritage'],
      skywalk: 'Climate-controlled brass & glass Skywalk Link (2 min walk to Underground Metro Level B2)',
      facilities: ['Private Pullman Lounge', 'Gigabit Wi-Fi', 'EV Valet Parking', '24/7 Concierge', 'Artisan Filter Coffee Bar', 'Luggage Concierge'],
      coords: { x: 640, y: 185 },
      address: 'Kannappar Thidal, Periyamet, Chennai 600003',
      peakDailyFlow: '420,000 pax',
      platformSummary: 'P1–P12 Grand Express • M1–M4 Metro Sub-Level'
    },
    {
      code: 'MAA',
      name: 'Airport Express Terminal',
      city: 'Chennai Aerotropolis',
      type: 'Rapid Metro',
      platforms: 4,
      metroLines: ['Airport Express Line', 'Blue Line Extension'],
      skywalk: 'Direct travellator Skybridge into Domestic T1 & International T4 Departures (90 seconds)',
      facilities: ['Baggage Check-In Kiosk', 'Flight Telemetry Wall', 'Gigabit Wi-Fi', 'First Class Pod Lounge', 'EV Taxi Bay'],
      coords: { x: 470, y: 265 },
      address: 'GST Road Aerotropolis Concourse, Meenambakkam, Chennai 600027',
      peakDailyFlow: '145,000 pax',
      platformSummary: 'M1–M2 Rapid Express • M3–M4 Suburban Transfer'
    },
    {
      code: 'OMR',
      name: 'Tech Corridor Metro',
      city: 'Chennai IT Expressway',
      type: 'Rapid Metro',
      platforms: 4,
      metroLines: ['Emerald Tech Corridor', 'Velachery Spur'],
      skywalk: 'Elevated glass skywalk directly linked to Tidel Park & Ascendas Tech Plaza',
      facilities: ['Co-Working Quiet Pods', 'Gigabit Wi-Fi', 'EV Scooter Docks', 'Contactless QR Gates', 'Artisan Bakery'],
      coords: { x: 695, y: 315 },
      address: 'Rajiv Gandhi Salai, Taramani OMR, Chennai 600113',
      peakDailyFlow: '185,000 pax',
      platformSummary: 'E1–E2 Northbound Central • E3–E4 Southbound Siruseri'
    },
    {
      code: 'TBM',
      name: 'Tambaram Junction',
      city: 'South Chennai',
      type: 'Interchange Hub',
      platforms: 9,
      metroLines: ['Southern Express Rail', 'Airport SkyLink Feeder'],
      skywalk: 'Elevated East-West heritage footbridge with panoramic lift towers',
      facilities: ['Waiting Pavilion', 'EV Parking', '24/7 Medical Bay', 'Wi-Fi', 'Senior Buggy Transfer'],
      coords: { x: 540, y: 345 },
      address: 'Grand Southern Trunk Rd, Tambaram West, Chennai 600045',
      peakDailyFlow: '210,000 pax',
      platformSummary: 'P1–P7 Express & Heritage • S1–S2 SkyLink'
    },
    {
      code: 'SBC',
      name: 'KSR Bengaluru City',
      city: 'Bengaluru',
      type: 'Interchange Hub',
      platforms: 10,
      metroLines: ['Purple Metro Line', 'Green Metro Line'],
      skywalk: 'Subterranean travellator interchange to Majestic Namma Metro Hub (3 min)',
      facilities: ['Private Pullman Lounge', 'Gigabit Wi-Fi', 'Concierge', 'EV Parking', 'Shower Suites'],
      coords: { x: 165, y: 170 },
      address: 'Kempegowda Circle, Majestic, Bengaluru 560023',
      peakDailyFlow: '360,000 pax',
      platformSummary: 'P1–P10 Grand Shatabdi & Vande Heritage'
    },
    {
      code: 'CBE',
      name: 'Coimbatore Junction',
      city: 'Coimbatore',
      type: 'Interchange Hub',
      platforms: 6,
      metroLines: ['Western Rail Spine', 'Nilgiri Transfer Line'],
      skywalk: 'Solar-canopy cross-platform concourse linking West Gateway',
      facilities: ['Private Lounge', 'Wi-Fi', 'EV Charging', 'Concierge', 'Bookshop Salon'],
      coords: { x: 255, y: 300 },
      address: 'State Bank Road, Gopalapuram, Coimbatore 641018',
      peakDailyFlow: '128,000 pax',
      platformSummary: 'P1–P6 Express & Nilgiri Feeder'
    },
    {
      code: 'MTP',
      name: 'Mettupalayam Foothills',
      city: 'Mettupalayam',
      type: 'Heritage Rail',
      platforms: 3,
      metroLines: ['Nilgiri Mountain Rack Railway'],
      skywalk: 'Broad-to-Metre Gauge Heritage Transfer Arcade (1 min cross-platform)',
      facilities: ['Heritage Tea Room', 'Mountain Briefing Gallery', 'Luggage Porterage', 'Wi-Fi'],
      coords: { x: 180, y: 335 },
      address: 'Ooty Main Road, Mettupalayam 641301',
      peakDailyFlow: '24,000 pax',
      platformSummary: 'P1 Broad Gauge • P2–P3 Rack-and-Pinion Metre Gauge'
    },
    {
      code: 'UAM',
      name: 'Nilgiri Horizon Terminal',
      city: 'Udhagamandalam (Ooty)',
      type: 'Mountain Terminal',
      platforms: 2,
      metroLines: ['UNESCO Nilgiri Heritage Line'],
      skywalk: 'Victorian timber colonnade opening onto Botanical Gardens Promenade',
      facilities: ['Fireplace Pullman Salon', 'Concierge', 'Heritage Museum', 'Tea Tasting Bar'],
      coords: { x: 95, y: 275 },
      address: 'Coonoor Road, Udhagamandalam 643001',
      peakDailyFlow: '18,500 pax',
      platformSummary: 'P1 Heritage Arrival • P2 Scenic Observation Deck'
    },
    {
      code: 'POND',
      name: 'Puducherry Promenade',
      city: 'Puducherry',
      type: 'Heritage Rail',
      platforms: 3,
      metroLines: ['Coastal Heritage Rail'],
      skywalk: 'White Town French Quarter Cycle & EV Buggy Colonnade',
      facilities: ['Boulangerie Lounge', 'EV Bicycle Docks', 'Wi-Fi', 'Concierge'],
      coords: { x: 590, y: 420 },
      address: 'Lal Bahadur Shastri St, White Town, Puducherry 605001',
      peakDailyFlow: '38,000 pax',
      platformSummary: 'P1–P3 Coastal Heritage Terminus'
    },
    {
      code: 'MDU',
      name: 'Madurai Heritage Junction',
      city: 'Madurai',
      type: 'Heritage Rail',
      platforms: 6,
      metroLines: ['Vaigai Express Spine'],
      skywalk: 'Sandstone gallery arcade facing Meenakshi Heritage Precinct',
      facilities: ['Private Lounge', 'Wi-Fi', 'Concierge', 'EV Parking', 'Cloak Vault'],
      coords: { x: 370, y: 425 },
      address: 'West Veli Street, Madurai 625001',
      peakDailyFlow: '142,000 pax',
      platformSummary: 'P1–P6 Grand Southern Corridor'
    }
  ];

  const DEFAULT_FARE_RULES = {
    basePerKm: 2.45,
    gstRate: 0.05,
    concessions: {
      general: 0,
      senior: 0.40,
      ladies: 0.15,
      student: 0.25
    },
    classes: {
      Lounge: {
        code: 'Lounge',
        label: 'First Class Lounge',
        shortLabel: 'Lounge',
        multiplier: 3.10,
        minFare: 420,
        coachPrefix: 'L1',
        seatLayout: '1+2 Walnut Club',
        perks: ['Private Walnut & Copper Salon', 'Chef-Curated Regional Tasting Menu', 'Priority Skywalk Valet', 'Dedicated Attendant']
      },
      '1A': {
        code: '1A',
        label: 'Executive First AC (1A)',
        shortLabel: '1A',
        multiplier: 2.35,
        minFare: 340,
        coachPrefix: 'H1',
        seatLayout: 'Private Coupe',
        perks: ['Lockable 2- & 4-Berth Cabins', 'Crisp Belgian Linen', 'Complimentary Espresso & Breakfast', 'Lounge Entry']
      },
      '2A': {
        code: '2A',
        label: 'Heritage AC 2-Tier (2A)',
        shortLabel: '2A',
        multiplier: 1.55,
        minFare: 220,
        coachPrefix: 'A1',
        seatLayout: '2+2 Privacy Curtains',
        perks: ['Plush Velvet Privacy Curtains', 'Brass Reading Lamps', 'USB-C Fast Charging', 'Panoramic Tinted Glass']
      },
      '3A': {
        code: '3A',
        label: 'Comfort AC 3-Tier (3A)',
        shortLabel: '3A',
        multiplier: 1.12,
        minFare: 150,
        coachPrefix: 'B2',
        seatLayout: '3-Tier Ergonomic',
        perks: ['Precision Climate Control', 'Noise-Damped Bogies', 'Reading Lights', 'Overhead Valet Storage']
      },
      SL: {
        code: 'SL',
        label: 'Panorama Sleeper (SL)',
        shortLabel: 'SL',
        multiplier: 0.62,
        minFare: 85,
        coachPrefix: 'S4',
        seatLayout: 'Open Panorama',
        perks: ['Wide Breezy Scenic Louvers', 'Classic Heritage Rhythm', 'Economical Express Tariff']
      },
      Metro: {
        code: 'Metro',
        label: 'Metro Smart Token',
        shortLabel: 'Metro Token',
        multiplier: 1.85,
        minFare: 45,
        coachPrefix: 'M1',
        seatLayout: 'Rapid Longitudinal',
        perks: ['Instant QR Turnstile Gate', '3–6 Min Peak Headway', 'Step-Free Skywalk Access', 'High-Speed Cabin Wi-Fi']
      }
    }
  };

  const DEFAULT_ROUTES = [
    {
      id: 'rc-12007',
      number: 'RC-12007',
      name: 'Coromandel Grand Shatabdi',
      mode: 'railway',
      from: 'MAS',
      to: 'SBC',
      dep: '06:00',
      arr: '10:45',
      duration: '4h 45m',
      durationMins: 285,
      distanceKm: 362,
      platform: 'P-01',
      status: 'On Time',
      frequency: 'Daily Express',
      classes: ['Lounge', '1A', '2A', '3A', 'SL'],
      baseSeatsLeft: 42,
      occupiedSeats: ['S-02', 'S-05', 'S-09', 'S-12', 'S-17', 'S-21'],
      image: 'assets/images/route-coromandel-shatabdi.jpg',
      tagline: 'Deccan plateau morning flagship linking MGR Chennai Central to Bengaluru in sculpted silence.',
      halts: [
        { code: 'MAS', name: 'MGR Chennai Central', arr: 'Origin', dep: '06:00', haltMins: 0, platform: 'P-01', distanceKm: 0 },
        { code: 'KPD', name: 'Katpadi Heritage Jn', arr: '07:32', dep: '07:35', haltMins: 3, platform: 'P-02', distanceKm: 130 },
        { code: 'JTJ', name: 'Jolarpettai Signal', arr: '08:28', dep: '08:30', haltMins: 2, platform: 'P-01', distanceKm: 214 },
        { code: 'SBC', name: 'KSR Bengaluru City', arr: '10:45', dep: 'Terminus', haltMins: 0, platform: 'P-04', distanceKm: 362 }
      ]
    },
    {
      id: 'rc-22601',
      number: 'RC-22601',
      name: 'Nilgiri Horizon Express',
      mode: 'railway',
      from: 'MAS',
      to: 'UAM',
      dep: '21:15',
      arr: '07:30',
      duration: '10h 15m',
      durationMins: 615,
      distanceKm: 572,
      platform: 'P-03',
      status: 'On Time',
      frequency: 'Nightly Heritage',
      classes: ['Lounge', '1A', '2A', '3A', 'SL'],
      baseSeatsLeft: 28,
      occupiedSeats: ['S-01', 'S-04', 'S-07', 'S-08', 'S-14', 'S-19', 'S-22'],
      image: 'assets/images/route-nilgiri-horizon.jpg',
      tagline: 'Overnight broad-gauge sleeper gliding seamlessly into dawn rack-and-pinion ascent up Ooty hills.',
      halts: [
        { code: 'MAS', name: 'MGR Chennai Central', arr: 'Origin', dep: '21:15', haltMins: 0, platform: 'P-03', distanceKm: 0 },
        { code: 'CBE', name: 'Coimbatore Junction', arr: '04:10', dep: '04:15', haltMins: 5, platform: 'P-02', distanceKm: 494 },
        { code: 'MTP', name: 'Mettupalayam Foothills', arr: '05:05', dep: '05:25', haltMins: 20, platform: 'P-01', distanceKm: 526 },
        { code: 'UAM', name: 'Nilgiri Horizon Terminal', arr: '07:30', dep: 'Terminus', haltMins: 0, platform: 'P-01', distanceKm: 572 }
      ]
    },
    {
      id: 'rc-m01',
      number: 'RC-M01',
      name: 'Airport Express Metro Line',
      mode: 'metro',
      from: 'MAS',
      to: 'MAA',
      dep: '08:12',
      arr: '08:44',
      duration: '32m',
      durationMins: 32,
      distanceKm: 24,
      platform: 'M-02',
      status: 'Boarding',
      frequency: 'Every 6 mins',
      classes: ['Metro', 'Lounge'],
      baseSeatsLeft: 64,
      occupiedSeats: ['S-03', 'S-10', 'S-11', 'S-18'],
      image: 'assets/images/route-airport-metro.jpg',
      tagline: 'Direct non-stop subterranean & elevated viaduct link from Central Skywalk straight into Airport Terminals.',
      halts: [
        { code: 'MAS', name: 'MGR Chennai Central', arr: 'Origin', dep: '08:12', haltMins: 0, platform: 'M-02', distanceKm: 0 },
        { code: 'EGM', name: 'Egmore Interchange', arr: '08:19', dep: '08:20', haltMins: 1, platform: 'M-01', distanceKm: 6 },
        { code: 'GND', name: 'Guindy Tech Gate', arr: '08:33', dep: '08:34', haltMins: 1, platform: 'M-02', distanceKm: 16 },
        { code: 'MAA', name: 'Airport Express Terminal', arr: '08:44', dep: 'Terminus', haltMins: 0, platform: 'M-01', distanceKm: 24 }
      ]
    },
    {
      id: 'rc-m04',
      number: 'RC-M04',
      name: 'Tech Corridor Rapid Metro',
      mode: 'metro',
      from: 'MAS',
      to: 'OMR',
      dep: '08:18',
      arr: '08:56',
      duration: '38m',
      durationMins: 38,
      distanceKm: 26,
      platform: 'M-04',
      status: 'On Time',
      frequency: 'Every 5 mins',
      classes: ['Metro'],
      baseSeatsLeft: 78,
      occupiedSeats: ['S-06', 'S-15', 'S-20'],
      image: 'assets/images/route-tech-corridor-metro.jpg',
      tagline: 'Emerald viaduct rapid transit bridging downtown heritage boulevards with Chennai’s OMR innovation spine.',
      halts: [
        { code: 'MAS', name: 'MGR Chennai Central', arr: 'Origin', dep: '08:18', haltMins: 0, platform: 'M-04', distanceKm: 0 },
        { code: 'MYL', name: 'Mylapore Cultural Hub', arr: '08:31', dep: '08:32', haltMins: 1, platform: 'M-01', distanceKm: 11 },
        { code: 'ADY', name: 'Adyar Estuary View', arr: '08:43', dep: '08:44', haltMins: 1, platform: 'M-02', distanceKm: 18 },
        { code: 'OMR', name: 'Tech Corridor Metro', arr: '08:56', dep: 'Terminus', haltMins: 0, platform: 'E-02', distanceKm: 26 }
      ]
    },
    {
      id: 'rc-16105',
      number: 'RC-16105',
      name: 'Coastal Promenade Pullman',
      mode: 'railway',
      from: 'MAS',
      to: 'POND',
      dep: '07:10',
      arr: '10:25',
      duration: '3h 15m',
      durationMins: 195,
      distanceKm: 196,
      platform: 'P-06',
      status: 'Express Priority',
      frequency: 'Morning Coastal',
      classes: ['Lounge', '1A', '2A', 'SL'],
      baseSeatsLeft: 34,
      occupiedSeats: ['S-01', 'S-02', 'S-13', 'S-16'],
      image: 'assets/images/route-coastal-promenade.jpg',
      tagline: 'Bay of Bengal coastal cruiser with panoramic linen observation lounges rolling into White Town.',
      halts: [
        { code: 'MAS', name: 'MGR Chennai Central', arr: 'Origin', dep: '07:10', haltMins: 0, platform: 'P-06', distanceKm: 0 },
        { code: 'TBM', name: 'Tambaram Junction', arr: '07:48', dep: '07:51', haltMins: 3, platform: 'P-02', distanceKm: 29 },
        { code: 'VM', name: 'Villupuram Heritage', arr: '09:24', dep: '09:28', haltMins: 4, platform: 'P-03', distanceKm: 158 },
        { code: 'POND', name: 'Puducherry Promenade', arr: '10:25', dep: 'Terminus', haltMins: 0, platform: 'P-01', distanceKm: 196 }
      ]
    },
    {
      id: 'rc-12635',
      number: 'RC-12635',
      name: 'Vaigai Heritage Express',
      mode: 'railway',
      from: 'MAS',
      to: 'MDU',
      dep: '13:40',
      arr: '20:55',
      duration: '7h 15m',
      durationMins: 435,
      distanceKm: 492,
      platform: 'P-05',
      status: 'On Time',
      frequency: 'Daily Superfast',
      classes: ['1A', '2A', '3A', 'SL'],
      baseSeatsLeft: 51,
      occupiedSeats: ['S-04', 'S-07', 'S-12', 'S-19', 'S-23'],
      image: 'assets/images/route-vaigai-heritage.jpg',
      tagline: 'Historic southern daylight flagship connecting Tambaram, Trichy, and Madurai temple spires.',
      halts: [
        { code: 'MAS', name: 'MGR Chennai Central', arr: 'Origin', dep: '13:40', haltMins: 0, platform: 'P-05', distanceKm: 0 },
        { code: 'TBM', name: 'Tambaram Junction', arr: '14:16', dep: '14:19', haltMins: 3, platform: 'P-04', distanceKm: 29 },
        { code: 'TPJ', name: 'Tiruchirappalli Fort', arr: '18:30', dep: '18:35', haltMins: 5, platform: 'P-01', distanceKm: 336 },
        { code: 'MDU', name: 'Madurai Heritage Junction', arr: '20:55', dep: 'Terminus', haltMins: 0, platform: 'P-01', distanceKm: 492 }
      ]
    },
    {
      id: 'rc-m07',
      number: 'RC-M07',
      name: 'Tambaram–Airport SkyLink',
      mode: 'metro',
      from: 'TBM',
      to: 'MAA',
      dep: '09:05',
      arr: '09:27',
      duration: '22m',
      durationMins: 22,
      distanceKm: 16,
      platform: 'S-01',
      status: 'On Time',
      frequency: 'Every 8 mins',
      classes: ['Metro'],
      baseSeatsLeft: 86,
      occupiedSeats: ['S-05', 'S-14'],
      image: 'assets/images/route-skylink-metro.jpg',
      tagline: 'Seamless elevated commuter shuttle linking South Chennai rail platforms directly to airport check-in.',
      halts: [
        { code: 'TBM', name: 'Tambaram Junction', arr: 'Origin', dep: '09:05', haltMins: 0, platform: 'S-01', distanceKm: 0 },
        { code: 'PLV', name: 'Pallavaram Ridge', arr: '09:16', dep: '09:17', haltMins: 1, platform: 'S-02', distanceKm: 9 },
        { code: 'MAA', name: 'Airport Express Terminal', arr: '09:27', dep: 'Terminus', haltMins: 0, platform: 'M-03', distanceKm: 16 }
      ]
    },
    {
      id: 'rc-12675',
      number: 'RC-12675',
      name: 'Kovai Sapphire Express',
      mode: 'railway',
      from: 'MAS',
      to: 'CBE',
      dep: '06:25',
      arr: '13:55',
      duration: '7h 30m',
      durationMins: 450,
      distanceKm: 494,
      platform: 'P-08',
      status: 'Delayed 8m',
      frequency: 'Daily Executive',
      classes: ['Lounge', '1A', '2A', '3A', 'SL'],
      baseSeatsLeft: 39,
      occupiedSeats: ['S-02', 'S-03', 'S-09', 'S-11', 'S-20'],
      image: 'assets/images/route-kovai-sapphire.jpg',
      tagline: 'Western industrial corridor express famed for panoramic dining hospitality and quiet coach rides.',
      halts: [
        { code: 'MAS', name: 'MGR Chennai Central', arr: 'Origin', dep: '06:25', haltMins: 0, platform: 'P-08', distanceKm: 0 },
        { code: 'SA', name: 'Salem Steel Junction', arr: '11:02', dep: '11:06', haltMins: 4, platform: 'P-02', distanceKm: 334 },
        { code: 'ED', name: 'Erode Cauvery Jn', arr: '11:58', dep: '12:02', haltMins: 4, platform: 'P-03', distanceKm: 396 },
        { code: 'CBE', name: 'Coimbatore Junction', arr: '13:55', dep: 'Terminus', haltMins: 0, platform: 'P-01', distanceKm: 494 }
      ]
    },
    {
      id: 'rc-m09',
      number: 'RC-M09',
      name: 'OMR–Airport Orbital Metro',
      mode: 'metro',
      from: 'OMR',
      to: 'MAA',
      dep: '08:30',
      arr: '09:04',
      duration: '34m',
      durationMins: 34,
      distanceKm: 21,
      platform: 'E-03',
      status: 'Boarding',
      frequency: 'Every 7 mins',
      classes: ['Metro', 'Lounge'],
      baseSeatsLeft: 59,
      occupiedSeats: ['S-04', 'S-08', 'S-12'],
      image: 'assets/images/route-orbital-metro.jpg',
      tagline: 'Zero-transfer cross-city executive metro from Tech Corridor towers straight to Terminal 4 departures.',
      halts: [
        { code: 'OMR', name: 'Tech Corridor Metro', arr: 'Origin', dep: '08:30', haltMins: 0, platform: 'E-03', distanceKm: 0 },
        { code: 'VEL', name: 'Velachery Interchange', arr: '08:42', dep: '08:43', haltMins: 1, platform: 'M-01', distanceKm: 9 },
        { code: 'MAA', name: 'Airport Express Terminal', arr: '09:04', dep: 'Terminus', haltMins: 0, platform: 'M-04', distanceKm: 21 }
      ]
    },
    {
      id: 'rc-20641',
      number: 'RC-20641',
      name: 'Deccan Vande Heritage',
      mode: 'railway',
      from: 'CBE',
      to: 'SBC',
      dep: '05:50',
      arr: '11:30',
      duration: '5h 40m',
      durationMins: 340,
      distanceKm: 378,
      platform: 'P-04',
      status: 'Express Priority',
      frequency: '6 Days / Week',
      classes: ['Lounge', '1A', '2A', '3A'],
      baseSeatsLeft: 31,
      occupiedSeats: ['S-01', 'S-06', 'S-10', 'S-15', 'S-18'],
      image: 'assets/images/route-deccan-vande.jpg',
      tagline: 'High-acceleration semi-high-speed rake climbing the Western Ghats escarpment into Bengaluru.',
      halts: [
        { code: 'CBE', name: 'Coimbatore Junction', arr: 'Origin', dep: '05:50', haltMins: 0, platform: 'P-04', distanceKm: 0 },
        { code: 'SA', name: 'Salem Steel Junction', arr: '08:04', dep: '08:07', haltMins: 3, platform: 'P-01', distanceKm: 160 },
        { code: 'HSRA', name: 'Hosur Ridge', arr: '10:34', dep: '10:36', haltMins: 2, platform: 'P-02', distanceKm: 325 },
        { code: 'SBC', name: 'KSR Bengaluru City', arr: '11:30', dep: 'Terminus', haltMins: 0, platform: 'P-02', distanceKm: 378 }
      ]
    }
  ];

  const DEFAULT_RESERVATIONS = [
    {
      pnr: 'RC894210',
      routeId: 'rc-12007',
      routeNumber: 'RC-12007',
      routeName: 'Coromandel Grand Shatabdi',
      mode: 'railway',
      from: 'MAS',
      to: 'SBC',
      dep: '06:00',
      arr: '10:45',
      date: '2026-12-18',
      classCode: 'Lounge',
      coach: 'L1',
      seats: ['S-03', 'S-04'],
      quota: 'General',
      passengers: [
        { name: 'Aarav Krishnan', age: 34, gender: 'M', quota: 'General' },
        { name: 'Diya Krishnan', age: 31, gender: 'F', quota: 'Ladies' }
      ],
      contactEmail: 'aarav.k@railconnect.in',
      contactPhone: '+91 98401 44210',
      totalFare: 5770,
      status: 'Upcoming',
      checkedIn: false,
      bookedAt: '2026-12-08T09:15:00Z'
    },
    {
      pnr: 'RC712049',
      routeId: 'rc-m01',
      routeNumber: 'RC-M01',
      routeName: 'Airport Express Metro Line',
      mode: 'metro',
      from: 'MAS',
      to: 'MAA',
      dep: '08:12',
      arr: '08:44',
      date: '2026-12-12',
      classCode: 'Metro',
      coach: 'M1',
      seats: ['S-08'],
      quota: 'General',
      passengers: [
        { name: 'Meera Sundaram', age: 29, gender: 'F', quota: 'Ladies' }
      ],
      contactEmail: 'meera.sundaram@railconnect.in',
      contactPhone: '+91 98409 11204',
      totalFare: 96,
      status: 'Upcoming',
      checkedIn: true,
      bookedAt: '2026-12-09T14:20:00Z'
    },
    {
      pnr: 'RC553810',
      routeId: 'rc-22601',
      routeNumber: 'RC-22601',
      routeName: 'Nilgiri Horizon Express',
      mode: 'railway',
      from: 'MAS',
      to: 'UAM',
      dep: '21:15',
      arr: '07:30',
      date: '2026-11-24',
      classCode: '1A',
      coach: 'H1',
      seats: ['S-05'],
      quota: 'Senior',
      passengers: [
        { name: 'Vikramaditya Rao', age: 64, gender: 'M', quota: 'Senior' }
      ],
      contactEmail: 'v.rao@railconnect.in',
      contactPhone: '+91 94440 88211',
      totalFare: 2075,
      status: 'Completed',
      checkedIn: true,
      bookedAt: '2026-11-10T11:00:00Z'
    },
    {
      pnr: 'RC409218',
      routeId: 'rc-16105',
      routeNumber: 'RC-16105',
      routeName: 'Coastal Promenade Pullman',
      mode: 'railway',
      from: 'MAS',
      to: 'POND',
      dep: '07:10',
      arr: '10:25',
      date: '2026-11-30',
      classCode: '2A',
      coach: 'A1',
      seats: ['S-11'],
      quota: 'General',
      passengers: [
        { name: 'Ananya Iyer', age: 27, gender: 'F', quota: 'General' }
      ],
      contactEmail: 'ananya.iyer@railconnect.in',
      contactPhone: '+91 99402 55091',
      totalFare: 782,
      refundAmount: 665,
      status: 'Cancelled',
      checkedIn: false,
      bookedAt: '2026-11-21T16:45:00Z'
    }
  ];

  function clone(val) {
    return JSON.parse(JSON.stringify(val));
  }

  function getInitialDB() {
    return {
      stations: clone(STATIONS),
      routes: clone(DEFAULT_ROUTES),
      fareRules: clone(DEFAULT_FARE_RULES),
      reservations: clone(DEFAULT_RESERVATIONS),
      conciergeTickets: []
    };
  }

  function getDB() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) {
        const fresh = getInitialDB();
        localStorage.setItem(DB_KEY, JSON.stringify(fresh));
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (!parsed.routes || !parsed.stations || !parsed.fareRules) {
        const fresh = getInitialDB();
        localStorage.setItem(DB_KEY, JSON.stringify(fresh));
        return fresh;
      }
      return parsed;
    } catch (e) {
      return getInitialDB();
    }
  }

  function saveDB(db) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch (e) {
      /* Safe fallback if storage restricted */
    }
    return db;
  }

  function resetDB() {
    const fresh = getInitialDB();
    saveDB(fresh);
    return fresh;
  }

  function getStation(code) {
    const db = getDB();
    return db.stations.find((s) => s.code === code) || { code, name: code, city: code, type: 'Station', platforms: 2, metroLines: [], facilities: [] };
  }

  function getRoute(idOrNumber) {
    const db = getDB();
    return db.routes.find((r) => r.id === idOrNumber || r.number === idOrNumber) || db.routes[0];
  }

  function calculateFare(distanceKm, classCode, paxCount = 1, quota = 'general', customRules = null) {
    const db = getDB();
    const rules = customRules || db.fareRules;
    const cls = rules.classes[classCode] || rules.classes['2A'];
    const baseSingle = Math.max(cls.minFare || 45, Math.round(distanceKm * rules.basePerKm * cls.multiplier));
    const qKey = String(quota || 'general').toLowerCase();
    const discountRate = rules.concessions[qKey] || 0;
    const discountedSingle = Math.round(baseSingle * (1 - discountRate));
    const subtotal = discountedSingle * Math.max(1, paxCount);
    const gst = Math.round(subtotal * (rules.gstRate || 0.05));
    const serviceFee = cls.code === 'Metro' ? 8 * paxCount : 35 * paxCount;
    const total = subtotal + gst + serviceFee;
    return {
      baseSingle,
      discountedSingle,
      discountRate,
      subtotal,
      gst,
      serviceFee,
      total,
      classLabel: cls.label,
      coachPrefix: cls.coachPrefix
    };
  }

  function getOccupiedSeatsForRoute(routeId, travelDate) {
    const db = getDB();
    const route = db.routes.find((r) => r.id === routeId) || db.routes[0];
    const baseOccupied = new Set(route ? route.occupiedSeats : []);
    db.reservations.forEach((res) => {
      if (
        res.routeId === routeId &&
        res.status === 'Upcoming' &&
        (!travelDate || res.date === travelDate)
      ) {
        (res.seats || []).forEach((s) => baseOccupied.add(s));
      }
    });
    return Array.from(baseOccupied);
  }

  function getAvailableSeatCount(route, travelDate) {
    const totalCoachSeats = 24;
    const occ = getOccupiedSeatsForRoute(route.id, travelDate).length;
    const dynamicBase = Math.max(4, (route.baseSeatsLeft || 32) - Math.max(0, occ - (route.occupiedSeats || []).length));
    return route.mode === 'metro' ? dynamicBase : Math.max(2, Math.min(dynamicBase, totalCoachSeats - occ + 18));
  }

  function generatePNR() {
    const digits = Math.floor(100000 + Math.random() * 899999);
    return 'RC' + digits;
  }

  function createReservation(payload) {
    const db = getDB();
    const route = db.routes.find((r) => r.id === payload.routeId) || db.routes[0];
    const cls = db.fareRules.classes[payload.classCode] || db.fareRules.classes[route.classes[0]];
    const pnr = generatePNR();
    const record = {
      pnr,
      routeId: route.id,
      routeNumber: route.number,
      routeName: route.name,
      mode: route.mode,
      from: route.from,
      to: route.to,
      dep: route.dep,
      arr: route.arr,
      date: payload.date || new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
      classCode: cls.code,
      coach: cls.coachPrefix,
      seats: payload.seats && payload.seats.length ? payload.seats : ['S-04'],
      quota: payload.quota || 'General',
      passengers: payload.passengers || [{ name: 'Guest Traveler', age: 30, gender: 'M', quota: payload.quota || 'General' }],
      contactEmail: payload.contactEmail || 'traveler@railconnect.in',
      contactPhone: payload.contactPhone || '+91 98400 00100',
      totalFare: payload.totalFare || 1250,
      status: 'Upcoming',
      checkedIn: false,
      bookedAt: new Date().toISOString()
    };
    db.reservations.unshift(record);
    saveDB(db);
    return record;
  }

  function cancelReservation(pnr) {
    const db = getDB();
    const target = db.reservations.find((r) => r.pnr === pnr);
    if (!target) return null;
    const refundRate = target.mode === 'metro' ? 0.9 : 0.85;
    target.status = 'Cancelled';
    target.checkedIn = false;
    target.refundAmount = Math.round(target.totalFare * refundRate);
    target.cancelledAt = new Date().toISOString();
    saveDB(db);
    return target;
  }

  function toggleCheckInReservation(pnr, forceState) {
    const db = getDB();
    const target = db.reservations.find((r) => r.pnr === pnr);
    if (!target) return null;
    target.checkedIn = typeof forceState === 'boolean' ? forceState : !target.checkedIn;
    saveDB(db);
    return target;
  }

  function upsertRoute(routeObj) {
    const db = getDB();
    const idx = db.routes.findIndex((r) => r.id === routeObj.id || r.number === routeObj.number);
    if (idx >= 0) {
      db.routes[idx] = Object.assign({}, db.routes[idx], routeObj);
    } else {
      const id = routeObj.id || 'rc-' + Date.now();
      const fromSt = getStation(routeObj.from);
      const toSt = getStation(routeObj.to);
      db.routes.unshift(Object.assign({
        id,
        durationMins: 180,
        distanceKm: 180,
        frequency: 'Daily Service',
        classes: routeObj.mode === 'metro' ? ['Metro'] : ['1A', '2A', '3A', 'SL'],
        baseSeatsLeft: 40,
        occupiedSeats: ['S-02', 'S-07'],
        image: routeObj.mode === 'metro' ? 'assets/images/route-custom-metro.jpg' : 'assets/images/route-custom-rail.jpg',
        tagline: 'Custom scheduled RailConnect corridor engineered via Operations Command.',
        halts: [
          { code: routeObj.from, name: fromSt.name, arr: 'Origin', dep: routeObj.dep, haltMins: 0, platform: routeObj.platform || 'P-01', distanceKm: 0 },
          { code: routeObj.to, name: toSt.name, arr: routeObj.arr, dep: 'Terminus', haltMins: 0, platform: 'P-02', distanceKm: routeObj.distanceKm || 180 }
        ]
      }, routeObj));
    }
    saveDB(db);
    return db;
  }

  function deleteRoute(routeId) {
    const db = getDB();
    db.routes = db.routes.filter((r) => r.id !== routeId);
    saveDB(db);
    return db;
  }

  function upsertStation(stationObj) {
    const db = getDB();
    const code = stationObj.code.toUpperCase().trim();
    const idx = db.stations.findIndex((s) => s.code === code);
    if (idx >= 0) {
      db.stations[idx] = Object.assign({}, db.stations[idx], stationObj, { code });
    } else {
      db.stations.push(Object.assign({
        code,
        type: 'Interchange Hub',
        platforms: 4,
        metroLines: ['Express Connector'],
        skywalk: 'Integrated passenger concourse & metro skybridge',
        facilities: ['Wi-Fi', 'Concierge', 'EV Parking'],
        coords: { x: 420, y: 240 },
        address: stationObj.city + ' Central Rail Zone',
        peakDailyFlow: '65,000 pax',
        platformSummary: 'P1–P4 Integrated Express Platforms'
      }, stationObj, { code }));
    }
    saveDB(db);
    return db;
  }

  function deleteStation(code) {
    const db = getDB();
    db.stations = db.stations.filter((s) => s.code !== code);
    saveDB(db);
    return db;
  }

  function updateFareRules(partial) {
    const db = getDB();
    db.fareRules = Object.assign({}, db.fareRules, partial);
    saveDB(db);
    return db;
  }

  function saveConciergeTicket(ticket) {
    const db = getDB();
    db.conciergeTickets = db.conciergeTickets || [];
    db.conciergeTickets.unshift(Object.assign({ id: 'CC-' + Math.floor(1000 + Math.random() * 9000), createdAt: new Date().toISOString() }, ticket));
    saveDB(db);
    return db;
  }

  function getMetrics() {
    const db = getDB();
    const activeRes = db.reservations.filter((r) => r.status !== 'Cancelled');
    const totalRevenue = activeRes.reduce((acc, r) => acc + (Number(r.totalFare) || 0), 0) + 148200;
    const totalBookings = db.reservations.length + 124;
    const activeTrains = db.routes.filter((r) => r.mode === 'railway').length;
    const activeMetros = db.routes.filter((r) => r.mode === 'metro').length;
    const occupancyPct = Math.min(97, Math.round(74 + activeRes.length * 2.4));
    return {
      totalRevenue,
      totalBookings,
      activeRoutes: db.routes.length,
      activeTrains,
      activeMetros,
      occupancyPct,
      upcomingCount: db.reservations.filter((r) => r.status === 'Upcoming').length
    };
  }

  // Deterministic crisp SVG QR matrix generator from string (PNR + route)
  function generateQRSVG(seedStr, size = 96) {
    const grid = 15;
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const cell = size / grid;
    let rects = '';
    const isFinder = (r, c) =>
      (r < 4 && c < 4) ||
      (r < 4 && c >= grid - 4) ||
      (r >= grid - 4 && c < 4);

    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        let on = false;
        if (isFinder(r, c)) {
          const lr = r < 4 ? r : r - (grid - 4);
          const lc = c < 4 ? c : c - (grid - 4);
          on = lr === 0 || lr === 3 || lc === 0 || lc === 3 || (lr >= 1 && lr <= 2 && lc >= 1 && lc <= 2 && (lr === 1 && lc === 1 || lr === 2 && lc === 2 || true));
          if ((lr === 1 || lr === 2) && (lc === 1 || lc === 2)) {
            on = (lr === 1 && lc === 1) ? false : false;
          }
          // Cleaner 4x4 outer finder ring + inner core
          on = (lr === 0 || lr === 3 || lc === 0 || lc === 3);
        } else {
          hash ^= (r * 31 + c * 17);
          hash = Math.imul(hash, 16777619);
          on = (Math.abs(hash) % 10) > 4;
        }
        if (on) {
          rects += `<rect x="${(c * cell).toFixed(2)}" y="${(r * cell).toFixed(2)}" width="${(cell + 0.2).toFixed(2)}" height="${(cell + 0.2).toFixed(2)}" fill="currentColor" rx="0.8"/>`;
        }
      }
    }
    // Add crisp finder cores
    rects += `<rect x="${(cell * 1.15).toFixed(1)}" y="${(cell * 1.15).toFixed(1)}" width="${(cell * 1.7).toFixed(1)}" height="${(cell * 1.7).toFixed(1)}" fill="var(--accent-primary)"/>`;
    rects += `<rect x="${((grid - 4 + 1.15) * cell).toFixed(1)}" y="${(cell * 1.15).toFixed(1)}" width="${(cell * 1.7).toFixed(1)}" height="${(cell * 1.7).toFixed(1)}" fill="var(--accent-secondary)"/>`;
    rects += `<rect x="${(cell * 1.15).toFixed(1)}" y="${((grid - 4 + 1.15) * cell).toFixed(1)}" width="${(cell * 1.7).toFixed(1)}" height="${(cell * 1.7).toFixed(1)}" fill="var(--accent-primary)"/>`;

    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-label="Boarding QR Code">${rects}</svg>`;
  }

  function formatCurrency(amount) {
    return '₹' + Number(amount || 0).toLocaleString('en-IN');
  }

  function getTheme() {
    return localStorage.getItem(THEME_KEY) || 'light';
  }

  function setTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.setAttribute('data-theme', theme);
  }

  global.RailConnectData = {
    DB_KEY,
    THEME_KEY,
    getDB,
    saveDB,
    resetDB,
    getStation,
    getRoute,
    calculateFare,
    getOccupiedSeatsForRoute,
    getAvailableSeatCount,
    createReservation,
    cancelReservation,
    toggleCheckInReservation,
    upsertRoute,
    deleteRoute,
    upsertStation,
    deleteStation,
    updateFareRules,
    saveConciergeTicket,
    getMetrics,
    generateQRSVG,
    formatCurrency,
    getTheme,
    setTheme
  };
})(window);
