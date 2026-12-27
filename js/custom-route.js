/* ==========================================================================
   CUSTOM 3-DAY SHORTLIST ROUTE — Tailored for Kellan's 5 Must-Sees
   (Kansui Park, Amaharashi Coast, Gokayama, Shogawa Gorge, Unazuki Onsen)
   ========================================================================== */

window.CUSTOM_ROUTE = {
  title: 'Your 3-Day Shortlist Route',
  subtitle: 'Built around your 5 starred spots — organized by compass corridor (East → Southwest → Northwest) with zero backtracking and stress-free winter transit.',
  driverVerdict: {
    headline: 'Skip the rental car — go Train + World Heritage Bus + 1 short pro-driven taxi',
    summary: '4 of your 5 spots sit right on easy rail lines, and the only mountain snow leg (Shogawa Gorge → Gokayama Ainokura) is 20–25 min by local taxi driven by a winter pro. For 2 people it costs roughly the same as a 1-day winter 4WD rental (~¥14k–¥17k with tolls/gas/parking) with zero icy mountain-road stress.',
    options: [
      {
        mode: 'Recommended: Trains + Bus + 1 Taxi',
        badge: 'Best for Nervous Winter Driver',
        stress: 'Very Low',
        costPerPerson: '¥9,600 – ¥12,000',
        costTwoPeople: '¥16,200 – ¥20,000',
        notes: 'All coastal & Unazuki legs by train; Day 2 links Shogawa Gorge → Ainokura with one 20-min taxi (¥6,000–¥8,000 per car, split by 2), then World Heritage Bus straight back.'
      },
      {
        mode: 'Budget: 100% Trains & Buses (Zero Taxis)',
        badge: 'Lowest Cost',
        stress: 'Low (Tighter Bus Timing)',
        costPerPerson: '¥6,800 – ¥8,200',
        costTwoPeople: '¥13,600 – ¥16,400',
        notes: 'Saves ~¥6,000–¥8,000 total, but adds ~1.5–2 hrs backtracking via Shin-Takaoka/Johana between Shogawa Gorge and Ainokura (tight with ~16:45 winter sunset!).'
      },
      {
        mode: '1-Day Rental Car on Day 2 Only',
        badge: 'Only If Comfortable in Mountain Snow',
        stress: 'High (Deep Mountain Snow)',
        costPerPerson: '¥9,500 – ¥12,500',
        costTwoPeople: '¥19,000 – ¥25,000',
        notes: '4WD + studless snow tires (~¥10–14k/day) + tolls (~¥1.5k) + gas (~¥1.5k) + Ainokura parking (¥500) + Day 1 & 3 train fares. Route 156 into Gokayama has heavy snow & icy tunnels in late Dec/Jan.'
      }
    ]
  },
  days: [
    {
      dayNum: 1,
      corridor: 'EAST CORRIDOR · Toyama Hub → Unazuki Gorge → Canal Lights',
      corridorColor: '#7a4988',
      title: 'Day 1 · Arrival, Unazuki Snow Onsen & Illuminated Kansui Park',
      paceNote: 'Zero car needed · Base hotel near Toyama Station · Swap Unazuki to Day 3 morning if arriving after 14:00',
      estTransitCost: '¥3,100 – ¥3,900 / person (round trip)',
      estActivityCost: '¥510 – ¥1,500 (onsen) + meals',
      stops: [
        {
          time: '11:30 – 12:45',
          name: 'Arrive Toyama Station & Lunch at Toyama Marche',
          badge: 'Bonus Base Stop',
          isCore: false,
          img: 'assets/img/toyama-marche.jpg',
          transit: 'Drop bags in hotel or station coin locker (¥400–¥700)',
          cost: '¥1,500 – ¥2,500 lunch',
          detail: 'Fuel up right inside the station on crispy Shiro-ebi (white shrimp) tempura bowl at Shiroebitei or fresh Toyama Bay conveyor sushi at Mawaru Toyama-zushi.'
        },
        {
          time: '13:00 – 17:15',
          name: 'Unazuki Onsen Snow-View Rotenburo & Red Bridge',
          badge: '★ Your Shortlist #1',
          isCore: true,
          placeId: 'unazuki-onsen',
          img: 'assets/img/unazuki-shogawa.jpg',
          transit: 'Option A (Fast ~50m): Hokuriku Shinkansen Toyama → Kurobe-Unazukionsen (12m, ¥1,270 unreserved) + walk 2m to Shin-Kurobe → Chiho Railway (25m, ¥670) = ¥1,940 one-way. Option B (No Transfer ~1h25m): Direct Chiho Railway from Dentetsu-Toyama = ¥1,600 one-way (cash/paper ticket!).',
          cost: 'Free footbaths · ¥510 Yumedokoro bath (or ~¥1,200–¥1,500 hotel day-bath)',
          detail: 'Stroll to the vivid red Shin-Yamabiko Bridge over the snowy Kurobe gorge, warm up in the free public footbath by the station, and soak in a steaming snow-view bath. Catch a ~16:15–16:30 train back to Toyama.'
        },
        {
          time: '17:45 – 19:30',
          name: 'Fugan Canal Kansui Park & Scenic Starbucks (Winter Lights)',
          badge: '★ Your Shortlist #2',
          isCore: true,
          placeId: 'kansui-park',
          img: 'assets/img/kansui-park.jpg',
          transit: '9 min flat walk from Toyama Station North Exit (¥0)',
          cost: 'Free (Starbucks ~¥600)',
          detail: 'Winter LED illuminations reflect across the still canal right after sunset (~16:45). Climb Tenmon-kyo Bridge towers (open until 21:30) and grab a hot drink at the glass-walled waterfront Starbucks.'
        },
        {
          time: '19:45+',
          name: 'Toyama Black Ramen or Winter Seafood Izakaya Dinner',
          badge: 'Optional Evening',
          isCore: false,
          img: 'assets/img/toyama-cuisine.jpg',
          transit: '5–10 min walk around Toyama Station',
          cost: '¥1,100 ramen / ¥3,500+ izakaya',
          detail: 'Try Nishicho Taiki (order with a side of white rice!) or sip a Toyama sake flight at Bar de Mitoma inside Toyama Marche.'
        }
      ]
    },
    {
      dayNum: 2,
      corridor: 'SOUTHWEST SNOW VALLEY · Shogawa Gorge → Gokayama Ainokura',
      corridorColor: '#3c6e47',
      title: 'Day 2 · Snowy Gorge Boat Cruise & UNESCO Thatched Village',
      paceNote: 'Paired together because they sit in the same valley (20–25m apart) · Zero self-driving in snow!',
      estTransitCost: '¥5,500 – ¥7,200 / person (incl. 50% share of 1 taxi) OR ¥3,000 all-bus',
      estActivityCost: '¥1,200 boat cruise + ¥300 museum house + lunch',
      stops: [
        {
          time: '08:15 – 10:15',
          name: 'Toyama → Shin-Takaoka → Komaki Port (Shogawa Gorge)',
          badge: 'Transit Leg',
          isCore: false,
          img: 'assets/img/shogawa-cruise.jpg',
          transit: 'Step 1: Shinkansen Toyama → Shin-Takaoka (8m, ¥1,270) OR Ainokaze Line Toyama → Takaoka (18m, ¥390). Step 2: Kaetsuno Komaki Bus → "Komaki" terminal (~70m, ¥1,100 cash). Check winter timetable the night before!',
          cost: '¥1,490 – ¥2,370 / person',
          detail: 'Let the local winter bus handle the flat plains into Tonami and up to Komaki Dam. Grab hot coffee at Shin-Takaoka Station before boarding.'
        },
        {
          time: '10:30 – 11:30',
          name: 'Shogawa Gorge Winter Boat Cruise (25-Min Short Course)',
          badge: '★ Your Shortlist #3',
          isCore: true,
          placeId: 'shogawa-cruise',
          img: 'assets/img/shogawa-cruise.jpg',
          transit: 'Boarding dock is right at the Komaki bus stop',
          cost: '¥1,200 / person (25-min heated round-trip)',
          detail: 'Glide silently inside a warm glass-walled boat through emerald water and vertical snow-draped cliffs. Tip: Ask the ticket desk BEFORE boarding to call a taxi for 11:30 pickup to Ainokura!'
        },
        {
          time: '11:35 – 12:00',
          name: 'Scenic Mountain Hop: Komaki → Gokayama Ainokura',
          badge: 'Pro-Driven Taxi Bridge',
          isCore: false,
          img: 'assets/img/gokayama-snow.jpg',
          transit: 'Taxi: 20–25 min (~¥6,000–¥8,000 per car = ¥3,000–¥4,000/person for 2). Saves ~2 hrs over backtracking by bus & avoids driving icy mountain snow yourself!',
          cost: '¥3,000 – ¥4,000 / person (split 2 ways)',
          detail: 'This single short taxi is the secret weapon of this itinerary — turns two awkward rural bus routes into a silky-smooth loop.'
        },
        {
          time: '12:00 – 15:15',
          name: 'Gokayama UNESCO Village (Ainokura) + Soba Lunch',
          badge: '★ Your Shortlist #4',
          isCore: true,
          placeId: 'gokayama-ainokura',
          img: 'assets/img/gokayama-snow.jpg',
          transit: 'Walkable snow village (wear waterproof boots!)',
          cost: 'Village Free · House museum ¥300 · Soba/Gokayama tofu lunch ~¥1,400',
          detail: 'Walk 5 min uphill to the Ainokura Panorama Viewpoint for the postcard snowy thatched-roof vista, warm up over Gokayama rock-firm tofu & mountain soba, and optionally try 20-min handmade washi paper making.'
        },
        {
          time: '15:25 – 17:00',
          name: 'World Heritage Bus Back to Shin-Takaoka → Toyama',
          badge: 'Direct Return',
          isCore: false,
          img: 'assets/img/zuiryuji-temple.jpg',
          transit: 'Kaetsuno World Heritage Bus from "Ainokura-guchi" (5m walk from village) → Shin-Takaoka Station (~65m, ¥1,000, no booking needed) → Shinkansen to Toyama (8m, ¥1,270) or Ainokaze from Takaoka (¥390).',
          cost: '¥1,390 – ¥2,270 / person',
          detail: 'Confirm the exact afternoon World Heritage Bus departure time at Ainokura-guchi as soon as you arrive (winter runs ~4 departures/day, last afternoon bus usually around 15:30–16:30).'
        }
      ]
    },
    {
      dayNum: 3,
      corridor: 'NORTHWEST COAST · Amaharashi Alps View → Himi/Takaoka → Departure',
      corridorColor: '#1d4f7a',
      title: 'Day 3 · Crisp Morning Amaharashi Coast + Optional Seafood & Temple',
      paceNote: 'WEATHER TIP: Swap Day 2 & Day 3 to chase the clearest blue-sky morning for the 3,000m Alps view!',
      estTransitCost: '¥1,260 – ¥1,660 / person (round trip)',
      estActivityCost: 'Free coast · Optional Zuiryuji ¥500 · Himi lunch ¥2,000+',
      stops: [
        {
          time: '08:00 – 10:30',
          name: 'Amaharashi Coast & Onnaiwa Rock (Peak Morning Light)',
          badge: '★ Your Shortlist #5',
          isCore: true,
          placeId: 'amaharashi-coast',
          img: 'assets/img/amaharashi-coast.jpg',
          transit: 'Ainokaze Line Toyama → Takaoka (18m, ¥390, IC card OK) → transfer to JR Himi Line → "Amaharashi" Station (20m, ¥240) → 5m coastal walk. Total ~50m, ¥630 each way!',
          cost: 'Free (Michi-no-Eki coffee ~¥500)',
          detail: 'Early winter mornings have the clearest air for 3,000m snow-capped Tateyama Alps across Toyama Bay (and occasional kearashi sea mist!). Photograph the return Himi Line timetable at the station — trains run roughly hourly.'
        },
        {
          time: '10:45 – 13:00',
          name: 'Optional Add-On A: Himi Banya-gai (10 min further on same train!)',
          badge: 'Optional · Closed Jan 1',
          isCore: false,
          placeId: 'himi-banyagai',
          img: 'assets/img/himi-banyagai.jpg',
          transit: 'Stay on JR Himi Line 10 min → Himi Station (¥200), then 5m taxi (~¥900) or 20m seaside walk',
          cost: 'Kan-buri winter yellowtail lunch ¥2,000–¥3,800 · Footbath Free',
          detail: 'Best place in Japan to eat peak-season fatty Himi Kan-buri yellowtail facing the bay. (If visiting on Jan 1 when market stalls close, skip Himi and do Add-On B in Takaoka instead!)'
        },
        {
          time: '13:30 – 14:45',
          name: 'Optional Add-On B: Zuiryuji Temple & Takaoka Daibutsu (Open Jan 1!)',
          badge: 'Optional · Open All NY',
          isCore: false,
          placeId: 'zuiryuji-temple',
          img: 'assets/img/zuiryuji-temple.jpg',
          transit: 'Right at Takaoka Station on your return leg (10m walk from South Exit; coin lockers at Takaoka Sta)',
          cost: 'Zuiryuji ¥500 · Takaoka Daibutsu Free',
          detail: 'Toyama’s sole National Treasure Zen temple — dramatic in winter snow and open right through New Year’s Day. Bring thick socks for wooden corridors!'
        },
        {
          time: '15:15 – Departure',
          name: 'Return to Toyama Station · Masuzushi Bento & Sake Send-Off',
          badge: 'Easy Finish',
          isCore: false,
          placeId: 'toyama-marche',
          img: 'assets/img/toyama-cuisine.jpg',
          transit: 'Ainokaze Line Takaoka → Toyama (18m, ¥390) · Collect luggage & board Hokuriku Shinkansen',
          cost: 'Masuzushi bamboo round ¥1,800–¥2,200',
          detail: 'Pick up a round bamboo-leaf Masuzushi trout sushi + a Saburomaru Smoky Highball can at Toyama Marche for the best Shinkansen picnic in Japan.'
        }
      ]
    }
  ]
};
