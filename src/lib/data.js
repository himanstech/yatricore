export const CITIES = ['Mumbai', 'Delhi', 'Kolkata', 'Bengaluru'];

export const INITIAL_RECENT_SEARCHES = [
  'Manali',
  'Karaoke',
  'Mumbai',
  'Food Walk',
];

export const INITIAL_EVENTS = [
  {
    id: 'evt-4',
    title: 'Board Game & Chai Social Night',
    description:
      'Meet new people over strategy board games, trivia rounds, and unlimited masala chai in Bandra.',
    category: 'Group Experiences',
    subcategory: 'House Party & Mixer',
    city: 'Mumbai',
    venue: 'Chapel Road Social Lounge, Bandra West, Mumbai',
    startDate: '2027-01-18',
    duration: '3 Hours',
    startTime: '18:30',
    price: 499,
    malePrice: 499,
    femalePrice: 499,
    seatsLeft: 12,
    image:
      'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80',
    inclusions: ['Entry & Game Host', 'Unlimited Masala Chai', 'Light Snacks'],
    exclusions: ['Extra café orders'],
    policy: 'Non-refundable within 24 hours.',
  },
  {
    id: 'evt-1',
    title: 'Manali Snow Week',
    description:
      'Experience snowfall in Manali, Solang Valley & Atal Tunnel with boutique stay, meals, and AC Volvo transfers.',
    category: 'Group Trips',
    subcategory: 'Weekend Getaway',
    city: 'Delhi',
    venue: 'Solang Valley & Old Manali, Himachal Pradesh',
    startDate: '2027-01-16',
    duration: '4D / 3N',
    startTime: '',
    price: 12500,
    malePrice: 12500,
    femalePrice: 12500,
    seatsLeft: 8,
    image:
      'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1400&q=80',
    dayList: [
      {
        title: 'Overnight Volvo from Delhi',
        desc: 'Board AC Semi-Sleeper Volvo at RK Ashram at 6:00 PM.',
      },
      {
        title: 'Manali Local Sightseeing',
        desc: 'Visit Hadimba Temple, Mall Road, and Old Manali cafes.',
      },
      {
        title: 'Solang Valley & Atal Tunnel',
        desc: 'Snow activities at Solang Valley and drive through Atal Tunnel.',
      },
    ],
    inclusions: ['AC Volvo ex-Delhi', '3N Boutique Hotel', 'Breakfast & Dinner'],
    exclusions: ['Personal snacks', 'Snow activity tickets'],
    faqs: [
      {
        q: 'Is snow guaranteed in January?',
        a: 'Mid-January typically has fresh snowfall around Solang Valley, Sissu, and Atal Tunnel.',
      },
      {
        q: 'What should I pack for the trip?',
        a: 'Heavy woollens, thermals, waterproof shoes, gloves, sunglasses, and personal medication.',
      },
    ],
    policy: 'Free cancellation up to 7 days before departure.',
  },
  {
    id: 'evt-2',
    title: 'Spiti Valley Winter 4x4 Overland',
    description:
      'Drive across frozen Spiti Valley in 4x4 SUVs with heated homestays, Key Monastery, and Chicham Bridge.',
    category: 'Group Trips',
    subcategory: 'Trek & Adventure',
    city: 'Shimla',
    venue: 'Kaza & Key Monastery, Spiti Valley',
    startDate: '2027-01-25',
    duration: '7D / 6N',
    startTime: '',
    price: 22900,
    malePrice: 22900,
    femalePrice: 22900,
    seatsLeft: 5,
    image:
      'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1400&q=80',
    dayList: [
      {
        title: 'Shimla to Sangla Valley',
        desc: 'Scenic mountain drive along the Sutlej and Baspa rivers.',
      },
      {
        title: 'Tabo to Kaza & Key Monastery',
        desc: 'Explore Key Monastery, Kibber, and Chicham Bridge.',
      },
    ],
    inclusions: ['4x4 SUV Transfers', 'Heated Homestays', 'Breakfast & Dinner'],
    exclusions: ['Winter gear rentals', 'Travel insurance'],
    policy: '50% refund up to 15 days prior.',
  },
  {
    id: 'evt-3',
    title: 'Hampi Heritage Weekend Escape',
    description:
      'Explore ancient ruins, sunset coracle rides, and bouldering landscapes with fellow weekend explorers.',
    category: 'Group Trips',
    subcategory: 'Cultural & Heritage',
    city: 'Bengaluru',
    venue: 'Hampi Archaeological Zone, Karnataka',
    startDate: '2027-02-06',
    duration: '3D / 2N',
    startTime: '',
    price: 8999,
    malePrice: 8999,
    femalePrice: 8999,
    seatsLeft: 11,
    image:
      'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1400&q=80',
    inclusions: ['AC Tempo Traveller', '2N Stay', 'Guided Ruins Tour'],
    exclusions: ['Entry tickets', 'Lunches'],
    policy: 'Free cancellation up to 5 days prior.',
  },
  {
    id: 'evt-5',
    title: 'Rooftop Acoustic Mixer',
    description:
      'Live acoustic music, icebreaker games, and craft mocktails under the city lights.',
    category: 'Group Experiences',
    subcategory: 'Listening Room & Talks',
    city: 'Bengaluru',
    venue: 'Indiranagar 100ft Rooftop, Bengaluru',
    startDate: '2027-01-22',
    duration: '3 Hours',
    startTime: '19:30',
    price: 999,
    malePrice: 999,
    femalePrice: 699,
    seatsLeft: 9,
    image:
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
    inclusions: ['Entry & Host', '2 Welcome Drinks'],
    exclusions: ['À la carte food'],
    policy: 'Free reschedule up to 24h before.',
  },
  {
    id: 'evt-6',
    title: 'Private Karaoke Booths & Mocktails',
    description:
      'Sing your heart out in private neon karaoke booths with friends and curated mocktails.',
    category: 'Things to Do',
    subcategory: 'Entertainment & Live',
    city: 'Mumbai',
    venue: 'Linking Road SoundStudio, Khar West, Mumbai',
    startDate: '2027-01-20',
    duration: '1.5 Hours',
    startTime: '20:00',
    price: 649,
    malePrice: 649,
    femalePrice: 599,
    seatsLeft: 7,
    image:
      'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80',
    inclusions: ['Private Booth Access', '1 Welcome Mocktail'],
    exclusions: ['Extra snacks'],
    policy: 'Reschedule allowed up to 12 hours prior.',
  },
  {
    id: 'evt-7',
    title: 'Marine Drive Sunset Kayaking',
    description:
      'Paddle along the Mumbai skyline during golden hour with certified instructors.',
    category: 'Things to Do',
    subcategory: 'Adventure Sports',
    city: 'Mumbai',
    venue: 'Girgaon Chowpatty Jetty, Mumbai',
    startDate: '2027-01-24',
    duration: '2 Hours',
    startTime: '16:30',
    price: 1199,
    malePrice: 1199,
    femalePrice: 1199,
    seatsLeft: 6,
    image:
      'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80',
    inclusions: ['Kayak & Safety Gear', 'Instructor Briefing'],
    exclusions: ['Transfers'],
    policy: 'Full refund if weather cancels.',
  },
  {
    id: 'evt-8',
    title: 'Neon Bowling & Arcade Night',
    description:
      'Two games of glow bowling plus arcade tokens and a social leaderboard.',
    category: 'Things to Do',
    subcategory: 'Entertainment & Live',
    city: 'Bengaluru',
    venue: 'Orion Mall Arcade Deck, Bengaluru',
    startDate: '2027-01-23',
    duration: '2 Hours',
    startTime: '19:00',
    price: 749,
    malePrice: 749,
    femalePrice: 699,
    seatsLeft: 10,
    image:
      'https://images.unsplash.com/photo-1545056453-f0359c3df6db?auto=format&fit=crop&w=1200&q=80',
    inclusions: ['2 Bowling Games', 'Shoe Rental', 'Arcade Credits'],
    exclusions: ['Food & beverages'],
    policy: 'Non-refundable.',
  },
  {
    id: 'evt-9',
    title: 'Park Street Heritage Food Walk',
    description:
      'Taste Kolkata’s iconic bakeries, rolls, and tea spots with a local storyteller.',
    category: 'Things to Do',
    subcategory: 'City Walks & Tours',
    city: 'Kolkata',
    venue: 'Flury’s Corner, Park Street, Kolkata',
    startDate: '2027-01-26',
    duration: '2.5 Hours',
    startTime: '17:00',
    price: 899,
    malePrice: 899,
    femalePrice: 899,
    seatsLeft: 14,
    image:
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80',
    inclusions: ['Local Food Guide', '5 Signature Tastings'],
    exclusions: ['Extra purchases'],
    policy: 'Free cancellation up to 24h prior.',
  },
];

export const MOOD_CARDS = [
  {
    key: 'Group Experiences',
    title: 'Group Experiences',
    sub: 'Join solo or with friends',
    img: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80',
    theme: 'blue',
  },
  {
    key: 'Things to Do',
    title: 'Things to Do',
    sub: 'Activities for your group',
    img: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80',
    theme: 'pink',
  },
  {
    key: 'Group Trips',
    title: 'Group Trips',
    sub: 'Join planned getaways',
    img: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80',
    theme: 'emerald',
  },
  {
    key: 'Custom Trips',
    title: 'Custom Trips',
    sub: 'Build your own trip',
    img: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80',
    theme: 'indigo',
  },
];

export const CUSTOM_TRIP_STYLES = [
  'Adventure',
  'Relaxation',
  'Cultural',
  'Food & Local',
  'Nightlife',
  'Family-Friendly',
];

export const POPULAR_SEARCHES = [
  'Manali',
  'Group Trips',
  'Mumbai',
  'Karaoke',
  'Food Walk',
];

export const BLOG_CATEGORIES = [
  'All Stories',
  'Weekend Getaways',
  'Group Trips',
  'Experiences',
  'Local Culture',
  'Travel Guides',
];

export const BLOG_POSTS = [
  {
    id: 'post-1',
    slug: 'top-7-weekend-getaways-from-delhi-under-15000',
    featured: true,
    category: 'Weekend Getaways',
    city: 'Delhi',
    title: 'Top 7 Weekend Getaways from Delhi Under ₹15,000',
    excerpt:
      'Budget-friendly mountain escapes, hidden valleys, and scenic Volvo routes for your next quick trip. Complete with routes, stays, and travel tips.',
    coverImage:
      'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1400&q=80',
    coverAlt: 'Snow-covered mountain road in Manali during winter',
    fallbackColor: '#0F172A',
    author: {
      name: 'Himalayan Trails Co.',
      initials: 'HT',
      role: 'Lead Trip Captain',
    },
    publishedDate: 'Dec 2026',
    readTime: '5 min read',
    tags: ['#DelhiGetaways', '#BudgetTravel', '#Manali', '#GroupTrips'],
    keyTakeaways: [
      'Book Volvo seats 3 weeks early for winter weekends.',
      'Assign an experienced trek lead for Manali & Kasol treks over 11,000ft.',
      'Carry thermals, waterproof shoes, and power banks for cold nights.',
      'Budget ₹8,500–₹12,000 for 3D/2N inclusive of stays and meals.',
    ],
    content: [
      {
        type: 'p',
        text: 'Delhi is surrounded by some of the country’s most stunning weekend escapes, offering everything from snow-dusted valleys to serene riverside towns. Here are our top curated picks that fit comfortably under ₹15,000.',
      },
      {
        type: 'h2',
        text: '1. Manali & Solang Valley (Budget: ₹8,500 – ₹12,000)',
      },
      {
        type: 'p',
        text: 'Board an overnight AC Volvo from RK Ashram or Majnu ka Tila and wake up to crisp pine air. Spend day one exploring Old Manali cafés and Hadimba Temple, then head to Solang Valley and Atal Tunnel on day two.',
      },
      {
        type: 'h2',
        text: '2. Kasol & Parvati Valley (Budget: ₹7,000 – ₹10,000)',
      },
      {
        type: 'p',
        text: 'Famous for its riverside cafés, pine trails, and laid-back vibe, Kasol pairs effortlessly with a short hike to Chalal or Tosh. Ideal for solo travelers looking to join a weekend group.',
      },
      {
        type: 'h2',
        text: '3. Bir Billing: Paragliding & Monasteries (Budget: ₹9,500)',
      },
      {
        type: 'p',
        text: 'Soar above the Dhauladhar range at Asia’s highest paragliding take-off site, then unwind with Tibetan momos and sunset views at the landing site.',
      },
      {
        type: 'table',
        headers: ['Destination', 'Travel Time', 'Ideal Duration', 'Est. Budget'],
        rows: [
          ['Manali & Solang', '12 hrs Volvo', '4D / 3N', '₹8,500 – ₹12,000'],
          ['Kasol & Tosh', '11 hrs Volvo', '3D / 2N', '₹7,000 – ₹10,000'],
          ['Bir Billing', '10 hrs Volvo', '3D / 2N', '₹9,500'],
        ],
      },
      {
        type: 'cta',
        title: 'Want to experience Manali with fellow travelers?',
        subtitle: 'Book YatraCore’s Manali Snow Week starting at ₹12,500.',
        buttonLabel: 'Join Group Trip →',
        targetEventId: 'evt-1',
      },
    ],
  },
  {
    id: 'post-2',
    slug: 'ultimate-spiti-valley-winter-4x4-guide',
    featured: false,
    category: 'Group Trips',
    city: 'Shimla',
    title: 'The Ultimate Spiti Valley Winter 4x4 Guide',
    excerpt:
      'Route maps, heated homestay tips, and altitude prep for driving across frozen Spiti Valley in winter.',
    coverImage:
      'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1200&q=80',
    coverAlt: 'Spiti Valley snow mountains and winding road',
    fallbackColor: '#0F766E',
    author: {
      name: 'Rohan Kulkarni',
      initials: 'RK',
      role: 'Overland Expedition Lead',
    },
    publishedDate: 'Dec 2026',
    readTime: '7 min read',
    tags: ['#SpitiValley', '#WinterRoadTrip', '#4x4India'],
    keyTakeaways: [
      'Acclimatize in Shimla and Kalpa before pushing past 12,000ft.',
      'Layering beats one bulky jacket—bring a fleece, down, and windshell.',
      'Always carry cash; ATMs in Kaza frequently freeze in winter.',
    ],
    content: [
      {
        type: 'p',
        text: 'Winter Spiti is raw, silent, and unforgettable. When temperatures dip to -20°C, the Spiti River freezes over and Key Monastery stands out starkly against fresh snow.',
      },
      { type: 'h2', text: 'Essential Packing Checklist' },
      {
        type: 'list',
        items: [
          'Thermal base layers (top & bottom)',
          'Waterproof trekking boots with microspikes',
          'UV-protected sunglasses for snow glare',
          'Lip balm, sunscreen & personal medication',
        ],
      },
      {
        type: 'cta',
        title: 'Ready for the Spiti 4x4 Overland?',
        subtitle: 'Limited to 12 seats in heated homestays. Starting at ₹22,900.',
        buttonLabel: 'View Trip →',
        targetEventId: 'evt-2',
      },
    ],
  },
  {
    id: 'post-3',
    slug: 'bandra-food-and-heritage-walk-local-guide',
    featured: false,
    category: 'Experiences',
    city: 'Mumbai',
    title: 'Bandra Food & Heritage Walk: A Local Guide',
    excerpt:
      'Discover iconic bakeries, Portuguese-era lanes, and street art tucked away in Mumbai’s favorite suburb.',
    coverImage:
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80',
    coverAlt: 'Curated local street food tasting platter',
    fallbackColor: '#9A3412',
    author: { name: 'Meera Nair', initials: 'MN', role: 'City Storyteller' },
    publishedDate: 'Nov 2026',
    readTime: '4 min read',
    tags: ['#MumbaiFood', '#Bandra', '#CityWalks'],
    keyTakeaways: [
      'Start around 4:30 PM for golden hour lighting at Ranwar Village.',
      'Come hungry—expect 5 to 6 tasting stops along the route.',
    ],
    content: [
      {
        type: 'p',
        text: 'Beyond the cafés and nightlife, Bandra’s village lanes hide centuries-old bakeries, wooden verandas, and vibrant murals.',
      },
      {
        type: 'cta',
        title: 'Join a Weekend Food & Social Walk',
        subtitle: 'Curated tastings with fellow locals starting at ₹899.',
        buttonLabel: 'Reserve Spot →',
        targetEventId: 'evt-9',
      },
    ],
  },
  {
    id: 'post-4',
    slug: 'how-to-join-your-first-group-trip-solo',
    featured: false,
    category: 'Travel Guides',
    city: 'Bengaluru',
    title: 'How to Join Your First Group Trip Solo',
    excerpt:
      'Everything you need to know about breaking the ice, room sharing, and making lifelong travel friends.',
    coverImage:
      'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80',
    coverAlt: 'Group of solo travelers watching sunset together',
    fallbackColor: '#0369A1',
    author: { name: 'Aarav Sen', initials: 'AS', role: 'Community Host' },
    publishedDate: 'Nov 2026',
    readTime: '5 min read',
    tags: ['#SoloTravel', '#GroupTrips', '#Community'],
    keyTakeaways: [
      'Over 65% of YatraCore travelers join their first trip solo.',
      'Trip captains run easy icebreakers on the very first evening.',
    ],
    content: [
      {
        type: 'p',
        text: 'Traveling solo with a curated group gives you the freedom of going at your own pace with the safety and fun of instant company.',
      },
      {
        type: 'cta',
        title: 'Ready to meet your next travel crew?',
        subtitle: 'Explore upcoming weekend mixers & group trips near you.',
        buttonLabel: 'Explore Trips →',
        targetCategory: 'Group Trips',
      },
    ],
  },
  {
    id: 'post-5',
    slug: 'hampi-ancient-ruins-3-day-heritage-itinerary',
    featured: false,
    category: 'Local Culture',
    city: 'Bengaluru',
    title: 'Hampi Ancient Ruins: 3-Day Heritage Itinerary',
    excerpt:
      'Golden-hour temple trails, coracle rides on the Tungabhadra, and boulder-side cafés across Vijayanagara.',
    coverImage:
      'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1200&q=80',
    coverAlt: 'Ancient stone temple architecture in Hampi',
    fallbackColor: '#14532D',
    author: { name: 'Kavya Rao', initials: 'KR', role: 'Heritage Curator' },
    publishedDate: 'Oct 2026',
    readTime: '6 min read',
    tags: ['#Hampi', '#HeritageIndia', '#WeekendTrip'],
    keyTakeaways: [
      'Rent a cycle or scooter early morning to beat the afternoon heat.',
      'Sunset at Matanga Hill is a must-do for panoramic views.',
    ],
    content: [
      {
        type: 'p',
        text: 'Hampi feels like stepping onto another planet—giant granite boulders framing 14th-century stone chariots and riverside temples.',
      },
      {
        type: 'cta',
        title: 'Explore Hampi with YatraCore',
        subtitle: '3D / 2N heritage weekend escape ex-Bengaluru for ₹8,999.',
        buttonLabel: 'Book Now →',
        targetEventId: 'evt-3',
      },
    ],
  },
];
