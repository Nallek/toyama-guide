/* ==========================================================================
   CUSTOM DEC 31 – JAN 2 FLEXIBLE SHORTLIST ROUTE + DAY MAPS DATA
   Tailored for: 14:00 Arrival Dec 31 (with 2h chill), Departure Jan 2
   Transport: Train + Bus + 1 Short Taxi (Zero winter self-driving!)
   ========================================================================== */

window.CUSTOM_ROUTE = {
  tripMeta: {
    dates: 'Dec 31 (14:00) – Jan 2',
    transportMode: 'Train + Bus + 1 Short Taxi (No Rental Car)',
    totalTransit1P: '¥9,600 – ¥11,900 / person',
    totalTransit2P: '¥16,200 – ¥19,800 total (for 2)',
    sunsetNote: 'Late-Dec sunset is ~16:45. Toyama Marche closes early at 18:00 on Dec 31! Yumedokoro Unazuki public bath is closed Jan 1 and reopens Jan 2.'
  },

  scenarios: {
    clearJan1: {
      id: 'clearJan1',
      label: 'Scenario A · Clear Afternoon on Jan 1 (Recommended)',
      shortLabel: 'Clear Jan 1 Afternoon',
      badge: 'Default Plan',
      summary: 'Chills on Dec 31 evening, pairs the Southwest Snow Valley (Shogawa 10:20 boat + 1h15m Ainokura) directly into front-lit afternoon Amaharashi Coast on Jan 1 (zero backtracking through Takaoka!), then puts Unazuki Onsen on Jan 2 morning when Yumedokoro public bath reopens.',
      days: [
        {
          dayNum: 1,
          dateLabel: 'Thu Dec 31 (Omisoka)',
          corridor: 'TOYAMA CITY HUB · Chill Arrival + Twilight Canal Lights',
          corridorColor: '#1f6f78',
          title: 'Day 1 · Arrive 14:00, Decompress & Kansui Park Lights',
          paceNote: 'Zero rush · 2 hrs hotel chill first · Sunset ~16:45 · Toyama Marche closes 18:00 on Dec 31!',
          estTransitCost: '¥0 (all walking!)',
          estActivityCost: 'Free park · Starbucks ~¥600 · NYE dinner ¥1,500–¥3,500',
          mapViewBox: '370 335 350 225',
          stops: [
            {
              num: 1,
              time: '14:00 – 16:00',
              dwell: '2 hrs chill',
              name: 'Arrive Toyama Station & Check-In / Decompress',
              badge: 'Rest & Unpack',
              isCore: false,
              placeId: 'toyama-marche',
              img: 'assets/img/toyama-marche.jpg',
              mapPos: { x: 495, y: 448 },
              transit: 'Walk 2–5 min from Toyama Station to hotel (¥0)',
              cost: '¥0 (grab snacks/drinks if needed)',
              detail: 'Drop luggage, shower, warm up, and check tomorrow’s sky forecast for Toyama & Takaoka so you know whether to run Scenario A (Clear Jan 1) or flip to Scenario B (Clear Jan 2).'
            },
            {
              num: 2,
              time: '16:15 – 17:20',
              dwell: '~1 hr',
              name: 'Fugan Canal Kansui Park & Scenic Starbucks',
              badge: '★ Shortlist #1',
              isCore: true,
              placeId: 'kansui-park',
              img: 'assets/img/kansui-park.jpg',
              mapPos: { x: 540, y: 378 },
              transit: '9 min flat walk from Toyama Station North Exit (¥0)',
              cost: 'Free (Starbucks ~¥600)',
              detail: 'Perfect 1-hour twilight loop: arrive just before the 16:45 sunset to see blue-hour sky fade into glowing winter LED illuminations on Tenmon-kyo Bridge. Grab a hot drink at the glass waterfront Starbucks.'
            },
            {
              num: 3,
              time: '17:30 – 19:00',
              dwell: '~1.5 hrs',
              name: 'Early NYE Dinner (Before 18:00 Closures!)',
              badge: 'Important Dec 31 Timing',
              isCore: false,
              placeId: 'toyama-marche',
              img: 'assets/img/toyama-cuisine.jpg',
              mapPos: { x: 615, y: 448 },
              transit: '9 min walk back to Toyama Station area (¥0)',
              cost: '¥1,200 – ¥3,500 / person',
              detail: 'Heads-up: Toyama Marche closes early at 18:00 on Dec 31! Grab Masuzushi / snacks before 18:00, then eat Toshikoshi soba, Toyama Black Ramen, or hotel/izakaya seafood nearby.'
            },
            {
              num: 4,
              time: '23:30+ (Optional)',
              dwell: '30 – 45 min',
              name: 'Midnight Hatsumode at Hie Shrine',
              badge: 'Optional NYE Magic',
              isCore: false,
              placeId: 'hie-shrine-hatsumode',
              img: 'assets/img/hie-shrine.jpg',
              mapPos: { x: 556, y: 522 },
              transit: '10 min tram (check NYE service) or 5 min taxi (~¥900) / 18 min walk',
              cost: 'Free (¥100–¥500 charms/amazake)',
              detail: 'If you’re still awake at midnight, Toyama’s main shrine glows with bonfires, lanterns, and warm amazake stalls. Otherwise sleep early for Jan 1!'
            }
          ],
          legs: [
            { from: 1, to: 2, mode: 'walk', label: 'Flat walk north', time: '9m', cost: '¥0' },
            { from: 2, to: 3, mode: 'walk', label: 'Walk to station dinner', time: '9m', cost: '¥0' },
            { from: 3, to: 4, mode: 'taxi', label: 'Optional NYE taxi/walk', time: '5m taxi', cost: '~¥900' }
          ]
        },
        {
          dayNum: 2,
          dateLabel: 'Fri Jan 1 (New Year’s Day)',
          corridor: 'SOUTHWEST SNOW VALLEY → AFTERNOON COAST LOOP',
          corridorColor: '#3c6e47',
          title: 'Day 2 · Shogawa 10:20 Boat → Ainokura (1h15m) → Afternoon Amaharashi',
          paceNote: 'Exact winter boat timetable · Realistic 1h15m village visit · Hits Amaharashi in prime front-lit afternoon light (14:30–15:30)!',
          estTransitCost: '¥5,900 – ¥7,500 / person (incl. 50% share of 1 taxi)',
          estActivityCost: '¥1,200 boat + ¥300 house + ¥1,400 soba lunch',
          mapViewBox: '145 255 510 500',
          stops: [
            {
              num: 1,
              time: '08:25 – 10:05',
              dwell: 'Transit',
              name: 'Toyama Sta. → Shin-Takaoka → Komaki Port',
              badge: 'Train + Bus',
              isCore: false,
              mapPos: { x: 542, y: 434 },
              transit: 'Shinkansen Toyama → Shin-Takaoka (8m, ¥1,270) [or Ainokaze → Takaoka 18m, ¥390] → Kaetsuno Komaki Bus (Holiday timetable, ~70m, ¥1,100 cash) to "Komaki" terminal.',
              cost: '¥1,490 – ¥2,370 / person',
              detail: 'Kaetsuno runs on its Sat/Sun/Holiday timetable on Jan 1 — double-check the morning Komaki departure at Shin-Takaoka Station the afternoon before so you arrive by ~10:05.'
            },
            {
              num: 2,
              time: '10:20 – 10:45',
              dwell: '45m total (25m boat)',
              name: 'Shogawa Gorge Winter Boat Cruise (Nagasaki Bridge)',
              badge: '★ Shortlist #2',
              isCore: true,
              placeId: 'shogawa-cruise',
              img: 'assets/img/shogawa-cruise.jpg',
              mapPos: { x: 358, y: 622 },
              transit: 'Komaki bus drops right at the cruise pier!',
              cost: '¥1,200 / person (no booking needed)',
              detail: 'Exact winter departure is 10:20 (returns 10:45) inside a heated glass boat through monochrome snowy cliffs. CRITICAL TIP: Ask the ticket desk at 10:05 to book a taxi for 10:50 pickup to Ainokura!'
            },
            {
              num: 3,
              time: '11:15 – 12:30',
              dwell: '~1 hr 15 min',
              name: 'Gokayama UNESCO Village (Ainokura)',
              badge: '★ Shortlist #3',
              isCore: true,
              placeId: 'gokayama-ainokura',
              img: 'assets/img/gokayama-snow.jpg',
              mapPos: { x: 255, y: 698 },
              transit: 'Pre-called taxi from Komaki dock: 20–25 min up the mountain snow road (¥6,000–¥8,000 per car = ¥3k–¥4k/person for 2).',
              cost: 'Village Free · Folklore House ¥300 · Quick hot soba/tea ~¥1,200',
              detail: 'Realistic, unhurried 60–75 min visit: stroll the snow-banked thatched lanes, walk 5 min up to the Panorama Viewpoint for the iconic snowscape, pop into one gassho house or grab hot Gokayama soba, then walk 5 min down to Ainokura-guchi bus stop.'
            },
            {
              num: 4,
              time: '14:30 – 15:30',
              dwell: '~1 hr (Peak Afternoon Light!)',
              name: 'Amaharashi Coast & Onnaiwa Rock',
              badge: '★ Shortlist #4',
              isCore: true,
              placeId: 'amaharashi-coast',
              img: 'assets/img/amaharashi-coast.jpg',
              mapPos: { x: 356, y: 344 },
              transit: 'Kaetsuno World Heritage Bus Ainokura-guchi → Takaoka Sta (~75m, ¥1,000, runs daily Jan 1) → JR Himi Line Takaoka → "Amaharashi" (20m, ¥240) → 5m walk.',
              cost: 'Coast Free · Michi-no-Eki warm coffee ~¥500',
              detail: 'Because you already return through Takaoka, hopping 20 min out to Amaharashi in mid-afternoon is zero backtracking — AND the afternoon sun sits behind you, front-lighting the snowy 3,000m Tateyama peaks in bright white & warm pre-sunset gold! Catch ~15:40 train back to Takaoka (20m, ¥240) + Ainokaze to Toyama (18m, ¥390) → home by 16:45!'
            }
          ],
          legs: [
            { from: 1, to: 2, mode: 'bus', label: 'Shinkansen 8m + Komaki Bus 70m', time: '1h30m', cost: '¥1.5k–2.4k' },
            { from: 2, to: 3, mode: 'taxi', label: 'Pro-driven snow taxi', time: '22m', cost: '¥3k–4k ea' },
            { from: 3, to: 4, mode: 'bus', label: 'World Heritage Bus → Takaoka + JR Himi Line', time: '1h50m', cost: '¥1,240' },
            { from: 4, to: 1, mode: 'train', label: 'JR Himi Line + Ainokaze back to Toyama', time: '50m', cost: '¥630' }
          ]
        },
        {
          dayNum: 3,
          dateLabel: 'Sat Jan 2 (Departure Day)',
          corridor: 'EAST CORRIDOR · Unazuki Snow Onsen (Reopened!) → Departure',
          corridorColor: '#7a4988',
          title: 'Day 3 · Morning Unazuki Onsen & Toyama Marche Send-Off',
          paceNote: 'Yumedokoro Unazuki public bath REOPENS at 09:00 on Jan 2! Back at Toyama Station by ~13:30–14:00 with plenty of departure margin.',
          estTransitCost: '¥3,200 – ¥3,880 / person (round trip)',
          estActivityCost: '¥510 bath (or ¥1,500 hotel rotenburo) + lunch & bento',
          mapViewBox: '480 250 370 250',
          stops: [
            {
              num: 1,
              time: '09:00 – 09:55',
              dwell: 'Transit',
              name: 'Toyama Station → Unazuki Onsen',
              badge: 'Easy Scenic Rail',
              isCore: false,
              mapPos: { x: 542, y: 434 },
              transit: 'Option A (Fast, ~50m): Shinkansen Toyama → Kurobe-Unazukionsen (12m, ¥1,270 unreserved) + 2m walk → Chiho Railway Shin-Kurobe → Unazuki (25m, ¥670 cash) = ¥1,940. Option B (No transfer, ~1h25m): Direct Chiho Railway from Dentetsu-Toyama = ¥1,600.',
              cost: '¥1,600 – ¥1,940 / person each way',
              detail: 'Leave suitcases at your Toyama hotel front desk or Toyama Station coin lockers before heading east.'
            },
            {
              num: 2,
              time: '10:00 – 12:10',
              dwell: '~2 hrs',
              name: 'Unazuki Onsen Snow-View Rotenburo & Red Bridge',
              badge: '★ Shortlist #5',
              isCore: true,
              placeId: 'unazuki-onsen',
              img: 'assets/img/unazuki-shogawa.jpg',
              mapPos: { x: 766, y: 318 },
              transit: 'Compact walkable onsen town right outside Unazuki-Onsen Station',
              cost: 'Free footbath · Yumedokoro ¥510 (OPEN Jan 2!) · Hotel snow-view rotenburo ~¥1,200–¥1,500',
              detail: 'Walk 8 min to the viewpoint over the vivid red Shin-Yamabiko Bridge & snowy Kurobe River (~25 min photos), grab steaming hot onsen manju buns, then enjoy a 60–75 min hot spring soak (note: Yumedokoro is indoor/modern; ask Tourist Info at the station which riverside ryokan like Enraku/Entaijiso is offering outdoor snowy rotenburo day-use today!).'
            },
            {
              num: 3,
              time: '13:15 – Departure',
              dwell: '1 – 1.5 hrs',
              name: 'Back at Toyama Station · Kan-buri Lunch & Masuzushi Bento',
              badge: 'Everything Reopened Jan 2!',
              isCore: false,
              placeId: 'toyama-marche',
              img: 'assets/img/toyama-marche.jpg',
              mapPos: { x: 542, y: 434 },
              transit: 'Return rail Unazuki → Toyama (~50–85m, ¥1,600–¥1,940)',
              cost: 'Lunch ¥1,800–¥3,000 · Masuzushi train bento ¥1,800–¥2,200',
              detail: 'Toyama Marche & Toyama Glass Art Museum (9:30–17:00) are BOTH reopened on Jan 2! Eat winter Himi Kan-buri sushi or Shiro-ebi ten-don, buy a bamboo-wrapped Masuzushi for your departure train, and relax.'
            }
          ],
          legs: [
            { from: 1, to: 2, mode: 'shinkansen', label: 'Shinkansen 12m + Chiho Railway 25m (or direct train)', time: '~50 min', cost: '¥1,940 (direct ¥1,600)' },
            { from: 2, to: 3, mode: 'train', label: 'Return to Toyama Station', time: '~50–85 min', cost: '¥1,600–¥1,940' }
          ]
        }
      ]
    },

    clearJan2: {
      id: 'clearJan2',
      label: 'Scenario B · Cloudy Jan 1 → Clear Afternoon on Jan 2 (Weather Flip)',
      shortLabel: 'Clear Jan 2 Afternoon',
      badge: 'Weather Backup',
      summary: 'If Jan 1 is snowy/overcast at the coast, enjoy Shogawa + Gokayama + snowy Zuiryuji Temple on Jan 1 (snow actually makes them MORE magical!), then flip Amaharashi Coast to Jan 2’s clear afternoon after a morning Unazuki soak (great if departing Toyama late afternoon/evening).',
      days: [
        {
          dayNum: 1,
          dateLabel: 'Thu Dec 31 (Omisoka)',
          corridor: 'TOYAMA CITY HUB · Chill Arrival + Twilight Canal Lights',
          corridorColor: '#1f6f78',
          title: 'Day 1 · Arrive 14:00, Decompress & Kansui Park Lights',
          paceNote: 'Identical relaxed Day 1 · 2h chill → sunset bridge lights → early NYE dinner before 18:00 Marche close',
          estTransitCost: '¥0 (walking)',
          estActivityCost: 'Free park · Starbucks ~¥600 · NYE dinner',
          mapViewBox: '370 335 350 225',
          stops: [
            {
              num: 1, time: '14:00 – 16:00', dwell: '2 hrs chill',
              name: 'Arrive Toyama Station & Check-In / Decompress',
              badge: 'Rest & Unpack', isCore: false, placeId: 'toyama-marche',
              img: 'assets/img/toyama-marche.jpg', mapPos: { x: 495, y: 448 },
              transit: 'Walk 2–5 min from Toyama Station to hotel (¥0)', cost: '¥0',
              detail: 'Unpack, chill, and confirm weather forecast for Jan 1 vs Jan 2.'
            },
            {
              num: 2, time: '16:15 – 17:20', dwell: '~1 hr',
              name: 'Fugan Canal Kansui Park & Scenic Starbucks',
              badge: '★ Shortlist #1', isCore: true, placeId: 'kansui-park',
              img: 'assets/img/kansui-park.jpg', mapPos: { x: 540, y: 378 },
              transit: '9 min flat walk from Toyama Station North Exit (¥0)', cost: 'Free (Starbucks ~¥600)',
              detail: 'Catch the 16:45 sunset fading into winter canal illuminations.'
            },
            {
              num: 3, time: '17:30 – 19:00', dwell: '~1.5 hrs',
              name: 'Early NYE Dinner (Before 18:00 Closures!)',
              badge: 'Important Dec 31 Timing', isCore: false, placeId: 'toyama-marche',
              img: 'assets/img/toyama-cuisine.jpg', mapPos: { x: 615, y: 448 },
              transit: '9 min walk back to station (¥0)', cost: '¥1,200 – ¥3,500',
              detail: 'Toyama Marche closes 18:00 on Dec 31 — eat early or book a local izakaya.'
            }
          ],
          legs: [
            { from: 1, to: 2, mode: 'walk', label: 'Flat walk north', time: '9 min', cost: '¥0' },
            { from: 2, to: 3, mode: 'walk', label: 'Walk back to station', time: '9 min', cost: '¥0' }
          ]
        },
        {
          dayNum: 2,
          dateLabel: 'Fri Jan 1 (Snowy / Cloudy Forecast)',
          corridor: 'SOUTHWEST SNOW VALLEY · Boat + Village + Snowy Zen Temple',
          corridorColor: '#3c6e47',
          title: 'Day 2 · Shogawa Boat → Ainokura (1h15m) → Snowy Zuiryuji Temple',
          paceNote: 'Snowfall makes the gorge, thatched roofs, and Zuiryuji even MORE atmospheric — save Amaharashi for clear skies tomorrow!',
          estTransitCost: '¥5,400 – ¥7,000 / person (incl. 50% share of 1 taxi)',
          estActivityCost: '¥1,200 boat + ¥300 house + ¥500 Zuiryuji + lunch',
          mapViewBox: '160 360 460 385',
          stops: [
            {
              num: 1, time: '08:25 – 10:05', dwell: 'Transit',
              name: 'Toyama Sta. → Shin-Takaoka → Komaki Port',
              badge: 'Train + Bus', isCore: false, mapPos: { x: 542, y: 434 },
              transit: 'Shinkansen → Shin-Takaoka (8m, ¥1,270) + Kaetsuno Komaki Bus (~70m, ¥1,100 cash).',
              cost: '¥1,490 – ¥2,370 / person',
              detail: 'Holiday bus timetable applies on Jan 1.'
            },
            {
              num: 2, time: '10:20 – 10:45', dwell: '45m total (25m boat)',
              name: 'Shogawa Gorge Winter Boat Cruise',
              badge: '★ Shortlist #2', isCore: true, placeId: 'shogawa-cruise',
              img: 'assets/img/shogawa-cruise.jpg', mapPos: { x: 358, y: 622 },
              transit: 'Komaki pier right at bus stop — ask ticket desk to call 10:50 taxi!',
              cost: '¥1,200 / person',
              detail: 'Falling snow over emerald canyon water from inside the heated boat is pure winter magic.'
            },
            {
              num: 3, time: '11:15 – 12:30', dwell: '~1 hr 15 min',
              name: 'Gokayama UNESCO Village (Ainokura)',
              badge: '★ Shortlist #3', isCore: true, placeId: 'gokayama-ainokura',
              img: 'assets/img/gokayama-snow.jpg', mapPos: { x: 255, y: 698 },
              transit: 'Taxi Komaki → Ainokura (22m, ¥6k–¥8k/car = ¥3k–¥4k each).',
              cost: 'Village Free · House ¥300 · Soba ~¥1,200',
              detail: 'Quick 1h15m loop: viewpoint photo, thatched lanes, hot tea/soba.'
            },
            {
              num: 4, time: '14:15 – 15:15', dwell: '~1 hr',
              name: 'National Treasure Zuiryuji Temple (Open Jan 1!)',
              badge: 'Great Snowy Swap', isCore: false, placeId: 'zuiryuji-temple',
              img: 'assets/img/zuiryuji-temple.jpg', mapPos: { x: 382, y: 462 },
              transit: 'World Heritage Bus Ainokura → Shin-Takaoka (65m, ¥1,000), then 15m flat walk to Zuiryuji → walk 10m to Takaoka Sta → Ainokaze to Toyama (18m, ¥390).',
              cost: '¥500 entry (bring thick socks!)',
              detail: 'Open right through New Year’s Day (last entry 16:00). Symmetrical 17th-century Zen timber courtyards look extraordinary in snow.'
            }
          ],
          legs: [
            { from: 1, to: 2, mode: 'bus', label: 'Shinkansen + Komaki Bus', time: '~1h 30m', cost: '¥2,370' },
            { from: 2, to: 3, mode: 'taxi', label: 'Pro-driven snow taxi', time: '22 min', cost: '¥3k–¥4k ea' },
            { from: 3, to: 4, mode: 'bus', label: 'World Heritage Bus to Shin-Takaoka + walk', time: '~1h 20m', cost: '¥1,000' },
            { from: 4, to: 1, mode: 'train', label: 'Ainokaze Line Takaoka → Toyama', time: '18 min', cost: '¥390' }
          ]
        },
        {
          dayNum: 3,
          dateLabel: 'Sat Jan 2 (Clear Afternoon Forecast)',
          corridor: 'EAST ONSEN (AM) → NORTHWEST COAST (PM) → DEPARTURE',
          corridorColor: '#1d4f7a',
          title: 'Day 3 · Morning Unazuki Onsen + Clear Afternoon Amaharashi Coast',
          paceNote: 'Requires a ~16:30+ departure from Toyama (if leaving earlier, pick whichever of Unazuki or Amaharashi excites you most!).',
          estTransitCost: '¥4,460 – ¥5,140 / person',
          estActivityCost: '¥510–¥1,500 onsen · Coast Free · Lunch',
          mapViewBox: '290 245 550 265',
          stops: [
            {
              num: 1, time: '08:30 – 11:15', dwell: '~1h 45m on-site',
              name: 'Unazuki Onsen Snow-View Rotenburo & Red Bridge',
              badge: '★ Shortlist #4', isCore: true, placeId: 'unazuki-onsen',
              img: 'assets/img/unazuki-shogawa.jpg', mapPos: { x: 766, y: 318 },
              transit: 'Shinkansen Toyama → Kurobe-Unazukionsen (12m, ¥1,270) + Chiho Railway (25m, ¥670). Return ~11:20 → Toyama ~12:15.',
              cost: '¥510 Yumedokoro (reopened Jan 2!) / ¥1,500 hotel bath',
              detail: 'Crisp morning soak & red bridge walk before heading west.'
            },
            {
              num: 2, time: '12:15 – 13:05', dwell: '50 min',
              name: 'Quick Seafood Lunch at Toyama Station Marche',
              badge: 'Hub Pitstop', isCore: false, placeId: 'toyama-marche',
              img: 'assets/img/toyama-marche.jpg', mapPos: { x: 542, y: 434 },
              transit: 'Right inside Toyama Station between East & West trains',
              cost: '¥1,500 – ¥2,500',
              detail: 'Shiro-ebi ten-don or Mawaru Toyama-zushi before catching the west train.'
            },
            {
              num: 3, time: '13:55 – 14:55', dwell: '~1 hr (Peak Afternoon Light!)',
              name: 'Amaharashi Coast & Onnaiwa Rock',
              badge: '★ Shortlist #5', isCore: true, placeId: 'amaharashi-coast',
              img: 'assets/img/amaharashi-coast.jpg', mapPos: { x: 356, y: 344 },
              transit: 'Ainokaze Toyama → Takaoka (18m, ¥390) + JR Himi Line → Amaharashi (20m, ¥240). Return ~15:00 → back at Toyama Sta by ~16:00!',
              cost: 'Free (coffee ~¥500)',
              detail: 'Prime front-lit afternoon sunshine illuminating the 3,000m snow-capped Tateyama peaks across the bay! Grab a Masuzushi bento back at Toyama Station before boarding your departure train.'
            }
          ],
          legs: [
            { from: 2, to: 1, mode: 'shinkansen', label: 'Morning East: Shinkansen + Chiho Railway', time: '~50 min ea way', cost: '¥3,880 RT' },
            { from: 2, to: 3, mode: 'train', label: 'Afternoon West: Ainokaze + JR Himi Line', time: '~50 min ea way', cost: '¥1,260 RT' }
          ]
        }
      ]
    }
  }
};
