import { CommonModule } from '@angular/common';
import { Component, DestroyRef, Injectable, Input, ViewEncapsulation, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet, Routes } from '@angular/router';
import { combineLatest, filter } from 'rxjs';
import { KenkeenPlatformService } from '../shared/kenkeen-platform.service';

/*
 * Adventures — single-file version.
 * Sections: models · data · store · styles · trip card · shell · pages · routes.
 *
 * Mount in your app routes (declare existing treks / water-wildlife routes before it):
 *   { path: 'adventure', loadChildren: () => ADVENTURE_ROUTES }
 */


// ============================================================
// MODELS
// ============================================================
export interface AdventurePlace {
  name: string;
  region: string;
  country?: string;
  category: string;
  difficulty: string;
  fitness?: 'Low' | 'Moderate' | 'High';
  guide?: string;
  meals?: string;
  emergencyContact?: string;
  altitude: string;
  duration: string;
  bestSeason: string;
  price: number;
  brief: string;
  history: string;
  travelPlanning: {
    baseCamp: string;
    howToReach: {
      airport: string;
      railwayStation: string;
      roadRoute: string;
    };
    permitsAndFitness: string;
    packingEssentials: string[];
  };
  gallery: { src: string; alt: string }[];
}

export interface AdventureBooking {
  id: string;
  place: string;
  date: string;
  travelers: number;
  name: string;
  phone: string;
  pickupCity: string;
  total: number;
}

export interface AdventureReview {
  adventure: string;
  rating: number;
  name: string;
  comment: string;
  photo?: string;
  createdAt: string;
}

export type DetailTab = 'overview' | 'plan' | 'reviews';

export type DestinationScope = 'All' | 'India' | 'International';

export function slugify(name: string): string {
  return name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}


// ============================================================
// DATA
// ============================================================
export const PLACES: AdventurePlace[] = [
     {
      name: 'Jaipur Sunrise Hot Air Balloon Safari', region: 'Rajasthan', category: 'Air Adventures', difficulty: 'Easy',
      altitude: 'Up to 1,200 m above ground', duration: '1 day', bestSeason: 'September–April', price: 11999,
      brief: 'Drift gently with the morning breeze above the Aravalli hills, hidden lakes, historic forts and royal palaces around Amber and Jaipur as the first golden rays illuminate the Pink City.\n\nEach flight lasts roughly 45 to 60 minutes under the guidance of commercially licensed balloon pilots, offering quiet 360-degree aerial views and memorable photography.',
      history: 'Founded in 1727 by Maharaja Sawai Jai Singh II, Jaipur is India’s first planned walled city, ringed by defensive hilltop bastions like Amber, Nahargarh and Jaigarh. Floating over these centuries-old ramparts reveals the strategic layout of Rajput architecture from above.',
      travelPlanning: {
        baseCamp: 'Amber Fort / Delhi-Jaipur highway launch grounds, confirmed the evening prior based on wind direction.',
        howToReach: { airport: 'Jaipur International Airport (JAI), about 25 km from the Amber launch zone.', railwayStation: 'Jaipur Junction, well connected to Delhi, Mumbai and major Indian cities.', roadRoute: 'Smooth 4-to-5-hour drive from Delhi via NH-48 or the Delhi–Mumbai Expressway.' },
        permitsAndFitness: 'Flights operate strictly under DGCA safety norms and depend on calm dawn wind conditions. Passengers must be at least 5 years old, able to stand for an hour and bend knees slightly during landing.',
        packingEssentials: ['Comfortable layered morning wear (dawn air is cool)', 'Closed-toe flat shoes (no heels)', 'Sunglasses and sun hat', 'Camera or smartphone with wrist strap']
      },
      gallery: [
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQt6CWLJ4WCOXQTfBp6nuCIaHOr2GZ7bKJhOSKDOD668A&s=10', alt: 'Hot air balloons floating at golden sunrise' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQrhpTs1xan2co55583iBX2SUcglOZaEEcnQ106I2ilaw&s=10', alt: 'Historic sandstone fort and palace walls in Rajasthan' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSgxO7wzo-mZkPxchCcXpjm7mjuADZLMWYopNFsnx9a-Q&s=10', alt: 'Aravalli hills and heritage monuments at dawn' }
      ]
    },

    // 3. WATER ADVENTURES
    {
      name: 'Havelock Reef Scuba & Sea Walk', region: 'Andaman & Nicobar Islands', category: 'Water Adventures', difficulty: 'Easy',
      altitude: 'Sea level (Up to 12 m depth)', duration: '2 days', bestSeason: 'November–April', price: 5499,
      brief: 'Descend into the warm, crystal-clear waters of the Andaman Sea to explore vibrant coral gardens, schools of reef fish, sea turtles and anemones around Havelock (Swaraj Dweep).\n\nBeginner-friendly shore and boat dives include thorough pool or shallow-water orientation with a certified dive instructor, ensuring calm, unhurried underwater exploration.',
      history: 'Surrounded by the rich marine ecosystem of Ritchie’s Archipelago, Havelock Island transitioned from quiet agricultural and forestry settlements into one of India’s leading centers for responsible reef conservation and PADI/SSI underwater training.',
      travelPlanning: {
        baseCamp: 'Govind Nagar / Beach No. 2, Havelock Island (Swaraj Dweep).',
        howToReach: { airport: 'Veer Savarkar International Airport, Port Blair.', railwayStation: 'No rail network; connect via Port Blair airport.', roadRoute: 'Take a 90-minute high-speed government or private catamaran ferry from Port Blair jetty to Havelock.' },
        permitsAndFitness: 'Indian citizens require valid photo ID; foreign nationals should verify current Restricted Area rules. Participants must wait at least 18–24 hours after scuba diving before flying and be free of severe ear, sinus or respiratory conditions.',
        packingEssentials: ['Swimwear and quick-dry beachwear', 'Reef-safe sunscreen and polarized sunglasses', 'Microfiber towel and dry bag', 'Motion-sickness tablets for ferry crossings']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1600&q=90', alt: 'Scuba diver swimming over colorful coral reef' },
        { src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=90', alt: 'Turquoise tropical waters along white sand shore' },
        { src: 'https://images.unsplash.com/photo-1582967788606-a171c1080cb0?auto=format&fit=crop&w=1200&q=90', alt: 'Underwater marine life in clear tropical sea' }
      ]
    },
    {
      name: 'Mulki Surf & Backwater Kayaking', region: 'Karnataka', category: 'Water Adventures', difficulty: 'Easy',
      altitude: 'Sea level', duration: '2 days', bestSeason: 'October–May', price: 4799,
      brief: 'Learn to catch your first waves along the uncrowded sandy breaks where the Shambhavi River meets the Arabian Sea near Mangaluru, paired with peaceful mangrove kayaking at sunset.\n\nCertified surf coaches cover board balance, paddling technique and ocean safety on gentle beginner waves before transitioning into open-water surf sessions.',
      history: 'Mulki put India on the international surfing map in the early 2000s when the country’s first dedicated surf ashram opened along the Shambhavi river mouth, fostering a thriving coastal surf community and national surfing championships.',
      travelPlanning: {
        baseCamp: 'Mulki / Sasihithlu Beach, 30 km north of Mangaluru.',
        howToReach: { airport: 'Mangaluru International Airport (IXE), about 25 km south of Mulki.', railwayStation: 'Mulki Railway Station on the Konkan Railway line, or Mangaluru Central.', roadRoute: 'Located right off NH-66 along the scenic coastal highway between Mangaluru and Udupi.' },
        permitsAndFitness: 'Basic comfort in water is helpful, though beginner lessons take place in waist-to-chest-deep sandy breaks with leash-attached soft-top boards. Morning sessions offer the cleanest glassy waves.',
        packingEssentials: ['Rash guard or UV-protective surf shirt and boardshorts', 'Water-resistant zinc sunscreen', 'Flip-flops, microfiber towel and change of clothes', 'Reusable water bottle']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=1600&q=90', alt: 'Surfer riding a clean wave along sandy coast' },
        { src: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=90', alt: 'Palm-lined coastal estuary and calm shoreline' },
        { src: 'https://images.unsplash.com/photo-1472745942893-4b9f730c7668?auto=format&fit=crop&w=1200&q=90', alt: 'Kayaking through quiet mangrove backwaters' }
      ]
    },

    // 4. ROAD ADVENTURES
    {
      name: 'Spiti Valley High-Altitude Bike Expedition', region: 'Himachal Pradesh', category: 'Road Adventures', difficulty: 'Challenging',
      altitude: '4,590 m (Kunzum Pass)', duration: '7 days', bestSeason: 'June–September', price: 21999,
      brief: 'Ride along winding cliff-cut highways, glacial riverbeds and ancient mountain villages on an epic motorcycle circuit linking Shimla, Kinnaur, Kaza, Key Monastery and Chandratal.\n\nFrom rocky river crossings to the world’s highest motorable villages at Komic and Hikkim, every kilometer tests riding focus while delivering vast trans-Himalayan vistas.',
      history: 'Spiti—meaning "The Middle Land" between Tibet and India—has preserved thousand-year-old Vajrayana Buddhist monasteries such as Tabo and Key. Historic Indo-Tibetan trade trails once carried salt, wool and spices across these arid passes.',
      travelPlanning: {
        baseCamp: 'Shimla or Manali, depending on circuit direction (Shimla entry aids gradual acclimatization).',
        howToReach: { airport: 'Chandigarh International Airport or Jubbarhatti Airport (Shimla).', railwayStation: 'Kalka or Chandigarh railway stations with road transfers to Shimla.', roadRoute: 'Follow NH-5 via Narkanda, Reckong Peo and Nako into Kaza, exiting over Kunzum La toward Manali.' },
        permitsAndFitness: 'Valid two-wheeler driving license, vehicle registration and Green Tax permits (for Rohtang/Manali exit) are mandatory. Riders should have prior hill-riding experience and allow buffer days for weather or water crossings.',
        packingEssentials: ['CE-certified riding jacket, knee guards and full-face helmet', 'Waterproof riding gloves and thermal innerwear', 'Bungee cords, spare fuel funnel and basic puncture kit', 'Balaclava, hydrating lip care and altitude medication']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1600&q=90', alt: 'Motorcycle touring on a high mountain road' },
        { src: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=90', alt: 'Barren Himalayan peaks and winding valley road' },
        { src: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=90', alt: 'Remote mountain monastery overlooking river valley' }
      ]
    },
    {
      name: 'Manali to Leh Trans-Himalayan Overland Drive', region: 'Himachal Pradesh & Ladakh', category: 'Road Adventures', difficulty: 'Challenging',
      altitude: '5,328 m (Tanglang La)', duration: '6 days', bestSeason: 'June–September', price: 18999,
      brief: 'Cross five dramatic high-altitude mountain passes—Atal Tunnel, Baralacha La, Nakee La, Lachulung La and Tanglang La—along one of the world’s highest and most scenic overland highways.\n\nTransition from alpine pine valleys through the moonscapes of Sarchu and the vast More Plains before descending into the Indus Valley at Leh.',
      history: 'Constructed by the Border Roads Organisation to connect Himachal Pradesh with Ladakh, the Manali–Leh highway parallels ancient Central Asian caravan routes that once linked Kullu and Leh with Yarkand and Tibet.',
      travelPlanning: {
        baseCamp: 'Manali (start) and Leh (finish), with overnight acclimatization halts at Jispa and Sarchu.',
        howToReach: { airport: 'Bhuntar Airport near Kullu for start; Kushok Bakula Rimpochee Airport (Leh) for return.', railwayStation: 'Chandigarh Railway Station is the primary railhead connecting to Manali.', roadRoute: '428 km mountain highway via Keylong, Jispa, Baralacha La, Sarchu and Upshi.' },
        permitsAndFitness: 'Inner Line Permits are required if extending onward to Nubra Valley or Pangong Tso; carry valid government photo ID. Gradual overnight staging at Jispa before Sarchu helps reduce acute mountain sickness.',
        packingEssentials: ['Warm fleece, down jacket and windproof outer shell', 'Polarized sunglasses and high-SPF sunscreen', 'Prescribed altitude sickness medication and ORS sachets', 'Power bank and offline GPS maps']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1600&q=90', alt: 'Winding mountain pass surrounded by snow peaks' },
        { src: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=90', alt: 'Overland SUV driving across vast high-altitude plateau' },
        { src: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=90', alt: 'Clear mountain river alongside Himalayan highway' }
      ]
    },

    // 5. WILDLIFE ADVENTURES
    {
      name: 'Kaziranga Floodplain Jeep & Birding Safari', region: 'Assam', category: 'Wildlife Adventures', difficulty: 'Easy',
      altitude: '60 m', duration: '3 days', bestSeason: 'November–April', price: 8999,
      brief: 'Traverse tall elephant-grass meadows, wetlands and semi-evergreen forests in open 4x4 gypsies to spot the iconic Indian one-horned rhinoceros, wild water buffalo, swamp deer and migratory birds.\n\nEarly-morning mist rising off the Brahmaputra floodplains creates dramatic wildlife tracking conditions across the Central (Kohora) and Western (Bagori) ranges.',
      history: 'Originally proposed as a reserve forest in 1905 to protect the dwindling population of one-horned rhinoceroses, Kaziranga grew into a National Park and UNESCO World Heritage Site, celebrated globally as one of Asia’s greatest wildlife conservation recoveries.',
      travelPlanning: {
        baseCamp: 'Kohora (Central Range), along National Highway 715.',
        howToReach: { airport: 'Jorhat Airport (approx. 95 km) or Lokpriya Gopinath Bordoloi Airport, Guwahati (approx. 215 km).', railwayStation: 'Furkating Junction or Guwahati Railway Station.', roadRoute: 'Direct highway access via NH-715 from Guwahati, Tezpur and Jorhat.' },
        permitsAndFitness: 'Forest Department safari permits and zone slots must be booked in advance; the park remains closed during monsoon floods (May to October). Suitable for all ages with light walking required.',
        packingEssentials: ['Neutral earth-toned clothing (olive, beige, brown)', 'Warm fleece or windcheater for chilly dawn jeep rides', 'Binoculars and telephoto camera gear', 'Sun hat, insect repellent and reusable water bottle']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=1600&q=90', alt: 'One-horned rhinoceros in tall grassland habitat' },
        { src: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=90', alt: '4x4 safari vehicle moving through forest reserve' },
        { src: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=90', alt: 'Morning mist over lush green wetlands' }
      ]
    },
    {
      name: 'Kabini Backwater & Nagarhole Tiger Safari', region: 'Karnataka', category: 'Wildlife Adventures', difficulty: 'Easy',
      altitude: '750 m', duration: '3 days', bestSeason: 'October–May', price: 10999,
      brief: 'Explore the southern edge of Nagarhole Tiger Reserve where teak forests meet the Kabini reservoir, famous for high-density sightings of Bengal tigers, leopards, black panthers and massive herds of Asiatic elephants.\n\nCombine dawn and dusk jeep safaris through dense bamboo brakes with a scenic boat safari along the Kabini riverbanks.',
      history: 'Once the private hunting reserve of the Maharajas of Mysore and British viceroys, Nagarhole and the Kabini river basin were brought under strict wildlife protection and designated as part of the Nilgiri Biosphere Reserve.',
      travelPlanning: {
        baseCamp: 'Karapura / Dammanakatte Safari Gate near Kabini backwaters.',
        howToReach: { airport: 'Mysuru Airport (approx. 75 km) or Kempegowda International Airport, Bengaluru (approx. 240 km).', railwayStation: 'Mysuru Junction is the nearest major railhead.', roadRoute: 'Drive via Mysuru and HD Kote (SH-33) straight to the Kabini forest zone.' },
        permitsAndFitness: 'Jungle Lodges / Forest Department safari seats are strictly capped and require advance ID registration. Open to all ages with minimal physical exertion.',
        packingEssentials: ['Muted forest colors (khaki, olive, grey)', 'Light jacket for crisp early-morning open-jeep drives', 'Binoculars, camera and extra memory cards', 'Dust scarf or buff for dry forest tracks']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1561731216-c3a4d99437d5?auto=format&fit=crop&w=1600&q=90', alt: 'Royal Bengal tiger walking through forest foliage' },
        { src: 'https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?auto=format&fit=crop&w=1200&q=90', alt: 'Wild elephant herd near forest waterhole' },
        { src: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=90', alt: 'Sunlit teak and bamboo forest trail' }
      ]
    },

    // 6. EXPLORATION ADVENTURES
    {
      name: 'Meghalaya Living Root & Cave Exploration', region: 'Meghalaya', category: 'Exploration Adventures', difficulty: 'Moderate',
      altitude: '730 m–1,400 m', duration: '4 days', bestSeason: 'October–April', price: 10499,
      brief: 'Descend thousands of stone steps through subtropical rainforests to cross centuries-old bio-engineered living root bridges in Nongriat, then venture underground with headlamps into ancient limestone cavern systems near Cherrapunji.\n\nThis expedition blends geological discovery, turquoise canyon pools and remote Khasi forest trails.',
      history: 'For generations, the indigenous War-Khasi communities trained the aerial roots of Ficus elastica rubber trees across bamboo scaffolding to build living bridges capable of withstanding Meghalaya’s intense monsoon torrents—structures that grow stronger with each passing decade.',
      travelPlanning: {
        baseCamp: 'Tyrna village (for Nongriat trek) and Sohra / Cherrapunji (for limestone caving).',
        howToReach: { airport: 'Shillong Airport (Umroi) or Guwahati Airport (approx. 150 km from Sohra).', railwayStation: 'Guwahati Railway Station is the main rail gateway.', roadRoute: 'Scenic hill highway connects Guwahati and Shillong to Cherrapunji and Tyrna.' },
        permitsAndFitness: 'Local village entry fees and licensed caving guides are mandatory for non-tourist limestone caves; avoid deep caving during heavy rain. Good knee strength is important for the 3,500+ stone steps to Nongriat.',
        packingEssentials: ['High-traction non-slip shoes for wet limestone and stone steps', 'Headlamp with spare batteries and protective helmet (provided for caves)', 'Quick-dry clothing and lightweight rain jacket', 'Waterproof dry pouch for electronics']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?auto=format&fit=crop&w=1600&q=90', alt: 'Lush green rainforest canyon and waterfall in Meghalaya' },
        { src: 'https://images.unsplash.com/photo-1504386106331-3e4e71712b38?auto=format&fit=crop&w=1200&q=90', alt: 'Explorer shining headlamp inside a limestone cave' },
        { src: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=90', alt: 'Dense misty forest trail in Northeast India' }
      ]
    },
        // 1. MOUNTAIN ADVENTURES
    {
      name: 'Sandakphu Phalut Ridge Trek', region: 'West Bengal & Sikkim', category: 'Mountain Adventures', difficulty: 'Moderate',
      altitude: '3,636 m', duration: '6 days', bestSeason: 'October–April', price: 11499,
      brief: 'Walking the Singalila Ridge along the India–Nepal border offers one of the rarest high-mountain panoramas in the world, revealing four of the five highest peaks on Earth—Everest, Kangchenjunga, Lhotse and Makalu—on clear mornings.\n\nThe trail winds through rhododendron and bamboo forests, stone border villages and high alpine meadows. Steady ridge climbs and crisp Himalayan air make it an ideal multi-day mountain journey.',
      history: 'Established during the British era as a frontier inspection trail along the Singalila Ridge, the route has long linked remote Nepali and Sherpa border hamlets. Traditional wooden tea houses along the ridge preserve over a century of Himalayan hospitality.',
      travelPlanning: {
        baseCamp: 'Manebhanjan, located near Darjeeling at the edge of Singalila National Park.',
        howToReach: { airport: 'Bagdogra Airport (IXB), followed by a 3-hour hill drive to Manebhanjan.', railwayStation: 'New Jalpaiguri (NJP) is the primary railhead with taxis and shared jeeps onward.', roadRoute: 'Well-connected by mountain roads via Siliguri and Mirik or Darjeeling.' },
        permitsAndFitness: 'Singalila National Park entry permit and valid government ID are mandatory for all trekkers. Moderate cardio fitness and comfort with cold winds are recommended.',
        packingEssentials: ['Windproof insulated jacket and thermal layers', 'Sturdy ankle-support trekking shoes', 'Sunglasses, lip balm and high-SPF sunscreen', 'Refillable water flask and personal first-aid kit']
      },
          gallery: [
      { src: 'https://unsplash.com/photos/frc5G1fJB8U/download?force=true&w=1600', alt: 'Kangchenjunga snow peaks viewed from Singalila Ridge' },
      { src: 'https://unsplash.com/photos/OWZdXMuN_Vo/download?force=true&w=1200', alt: 'Sunrise over rocky summit ridge at Sandakphu' },
      { src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=85', alt: 'High Himalayan ridge trail at dawn' }
        ]

    },
    {
      name: 'Kalsubai Peak Sahyadri Climb', region: 'Maharashtra', category: 'Mountain Adventures', difficulty: 'Moderate',
      altitude: '1,646 m', duration: '1 day', bestSeason: 'June–February', price: 1599,
      brief: 'Ascend the highest peak in Maharashtra, standing tall in the Kalsubai Harishchandragad Wildlife Sanctuary above the Bhandardara backwaters. The trail combines terraced village fields, rocky steps, iron ladders bolted into steep basalt cliffs and sweeping Sahyadri ridge views.\n\nPopular for sunrise and monsoon cloud-sea treks, the summit temple offers a panoramic vantage over neighboring forts like Alang, Madan, Kulang and Ratangad.',
      history: 'Named after a local Koli maiden revered in regional folklore, the summit houses a small shrine visited year-round by villagers from Bari. Surrounding hill forts date back to the Yadava and Maratha eras, guarding historic trade passes between the Konkan coast and the Deccan plateau.',
      travelPlanning: {
        baseCamp: 'Bari village, located near Bhandardara in Ahmednagar district.',
        howToReach: { airport: 'Chhatrapati Shivaji Maharaj International Airport, Mumbai (approx. 165 km).', railwayStation: 'Kasara or Igatpuri on the Central Railway line, followed by a local jeep to Bari.', roadRoute: 'Accessible via the Mumbai–Nashik highway (NH-160) turning toward Ghoti and Bhandardara.' },
        permitsAndFitness: 'Forest check-post entry fee applies at Bari village; start before dawn in warmer months to avoid midday heat on exposed rock. Basic stamina and comfort climbing steep iron ladders are required.',
        packingEssentials: ['High-grip trekking shoes for wet basalt rock', '2 litres of water and hydration salts', 'Headlamp for pre-dawn sunrise ascents', 'Windcheater or rain poncho during monsoon']
      },
      gallery: [
       { src: 'https://unsplash.com/photos/LVCIaZxeLRg/download?force=true&w=1600', alt: 'Early morning view from Kalsubai Peak in the Sahyadris' },
  { src: 'https://unsplash.com/photos/STK9l0GSTAA/download?force=true&w=1200', alt: 'Sunset over Kalsubai mountain range in Maharashtra' },
  { src: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=85', alt: 'Green Western Ghats hills and misty valley' }
      ]
    },

    // 2. AIR ADVENTURES
    {
      name: 'Bir Billing Tandem Paragliding', region: 'Himachal Pradesh', category: 'Air Adventures', difficulty: 'Easy',
      altitude: '2,400 m (Take-off)', duration: '1 day', bestSeason: 'March–May & October–November', price: 3499,
      brief: 'Launch from the high mountain meadow of Billing and soar silently above pine forests, terraced tea gardens and the Kangra Valley with the snow-dusted Dhauladhar range rising behind you.\n\nIdeal for first-time flyers, tandem flights pair you with a licensed pilot who manages take-off, thermal soaring and smooth landing at the Bir landing site below.',
      history: 'Bir became a prominent Tibetan settlement in the 1960s, home to peaceful monasteries and handicraft centers. Its predictable valley thermals and high take-off elevation later earned Bir Billing international acclaim as Asia’s premier paragliding destination and host of the Paragliding World Cup.',
      travelPlanning: {
        baseCamp: 'Bir village, with a 45-minute jeep transfer up to the Billing launch site.',
        howToReach: { airport: 'Kangra Airport (Gaggal), roughly 65 km away by taxi.', railwayStation: 'Pathankot Junction is the nearest broad-gauge railhead; Ahju is a local narrow-gauge stop.', roadRoute: 'Overnight Volvo buses run directly from Delhi and Chandigarh to Bir.' },
        permitsAndFitness: 'Fly only with certified pilots registered under Himachal Pradesh tourism guidelines; participant weight typically falls between 30 kg and 95 kg. No prior flying experience is required, though participants must be able to run a few steps at take-off.',
        packingEssentials: ['Windbreaker jacket (air at 2,400 m is chilly)', 'Laced running or trekking shoes (mandatory)', 'Full-length trousers and sunglasses', 'Zippered pocket or secure strap for phone/camera']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1503220317375-aaad61436b1b?auto=format&fit=crop&w=1600&q=90', alt: 'Paraglider soaring over green mountain valley' },
        { src: 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?auto=format&fit=crop&w=1200&q=90', alt: 'Aerial view of Himalayan foothills and valley' },
        { src: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=90', alt: 'Scenic mountain landscape below clear skies' }
      ]
    },
   
    {
      name: 'Hampi Boulder Ridge & Ancient Ruins Trail', region: 'Karnataka', category: 'Exploration Adventures', difficulty: 'Easy',
      altitude: '467 m', duration: '3 days', bestSeason: 'October–February', price: 5999,
      brief: 'Scramble across massive, sun-baked granite boulder hills, cross the Tungabhadra River in traditional round coracles and explore hidden cave shrines, royal aqueducts and temple complexes scattered across a surreal 26-square-kilometer landscape.\n\nSunrise hikes up Matanga and Anjanadri hills reveal the dramatic interplay of geology and monumental architecture.',
      history: 'Once the opulent 14th-century capital of the Vijayanagara Empire—and one of the largest, wealthiest cities in the medieval world—Hampi’s monolithic stone chariots, stepped tanks and pillared halls stand as a UNESCO World Heritage treasure.',
      travelPlanning: {
        baseCamp: 'Hampi Bazaar / Kamalapura on the south bank of the Tungabhadra River.',
        howToReach: { airport: 'Jindal Vijayanagar Airport (Toranagallu, 40 km) or Hubballi Airport (165 km).', railwayStation: 'Hosapete Junction (HPT), just 13 km from Hampi.', roadRoute: 'Overnight buses and highways connect Hampi with Bengaluru, Hyderabad and Goa.' },
        permitsAndFitness: 'ASI monument entry tickets are required for the Vittala Temple and Royal Enclosure complexes. Expect uneven stone steps and warm sun; start hill climbs at dawn.',
        packingEssentials: ['Grippy trail sneakers for scrambling over granite boulders', 'Wide-brim sun hat, sunglasses and high-SPF sunscreen', '2 litres of water and electrolyte packets', 'Socks (required when walking barefoot on warm temple stone floors)']
      },
      gallery: [
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSwFvkiQO8267ZLCmfmYcEH-ErOvSv8o3UnSu5COT8qEg&s=10', alt: 'Ancient stone temple architecture framed by granite boulders' },
        { src: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=90', alt: 'Sunrise view over boulder hills and river valley' },
        { src: 'https://images.unsplash.com/photo-1600100397608-f010f423b971?auto=format&fit=crop&w=1600&q=90', alt: 'Intricately carved heritage pillars in India' }
      ]
    },

    // 7. EXTREME ADVENTURES
    {
      name: 'Rishikesh Giant Canyon Bungee Jump', region: 'Uttarakhand', category: 'Extreme Adventures', difficulty: 'Challenging',
      altitude: '83 m free-fall drop', duration: '1 day', bestSeason: 'September–June', price: 4199,
      brief: 'Step onto a steel cantilever platform suspended 83 meters above a rocky Himalayan river gorge in Mohan Chatti and experience India’s highest fixed-platform bungee free-fall.\n\nOperated under strict international safety protocols with triple-checked harnesses and elastic cords tailored to body weight, the jump delivers pure adrenaline followed by a scenic walk back up the valley.',
      history: 'Introduced in Mohan Chatti near Rishikesh by jump masters trained in New Zealand, this site established India’s first permanent fixed-platform bungee facility, transforming the quiet forested valley into a landmark destination for extreme sports.',
      travelPlanning: {
        baseCamp: 'Mohan Chatti Jump Zone, located 15 km from Laxman Jhula, Rishikesh.',
        howToReach: { airport: 'Jolly Grant Airport in Dehradun (approx. 35 km away).', railwayStation: 'Yog Nagari Rishikesh or Haridwar Junction.', roadRoute: 'Reach Rishikesh by bus/taxi, then take a shuttle or cab up the Neelkanth temple road to Mohan Chatti.' },
        permitsAndFitness: 'Minimum age is 12 years and body weight must be between 40 kg and 110 kg; medical declaration required. Not permitted for individuals with heart conditions, high blood pressure, recent fractures or pregnancy.',
        packingEssentials: ['Snug athletic wear and well-fitted lace-up sneakers', 'Secure hair tie for long hair', 'Valid government photo ID for registration', 'Light snacks and water for post-jump recovery']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=1600&q=90', alt: 'High mountain gorge and canyon adventure site' },
        { src: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=90', alt: 'Forested Himalayan valley and river canyon' },
        { src: 'https://images.unsplash.com/photo-1519904981063-b0cf448d479e?auto=format&fit=crop&w=1200&q=90', alt: 'Cliffside overlook in the Himalayan foothills' }
      ]
    },
    {
      name: 'Gulmarg Off-Piste Powder Skiing', region: 'Jammu & Kashmir', category: 'Extreme Adventures', difficulty: 'Challenging',
      altitude: '3,980 m (Apharwat Peak)', duration: '5 days', bestSeason: 'January–March', price: 24999,
      brief: 'Ride one of the world’s highest gondolas to the snow-laden bowls of Mount Apharwat and carve through deep, dry Himalayan powder across open alpine faces and pine-lined glades.\n\nGuided backcountry and intermediate runs offer steep vertical drops, avalanche-monitored terrain and legendary winter snow conditions.',
      history: 'Established as a winter ski resort in 1927 during the British Raj, Gulmarg has hosted India’s National Winter Games and evolved into a world-renowned freeride powder destination thanks to the installation of the two-stage Gulmarg Gondola.',
      travelPlanning: {
        baseCamp: 'Gulmarg Ski Bowl, 50 km southwest of Srinagar.',
        howToReach: { airport: 'Sheikh ul-Alam International Airport, Srinagar (SXR), about 55 km away.', railwayStation: 'Jammu Tawi or Banihal/Baramulla rail links with road onward.', roadRoute: '2-hour drive from Srinagar via Tangmarg; winter snow chains are mandatory from Tangmarg to Gulmarg.' },
        permitsAndFitness: 'Gulmarg Gondola Phase 1 & 2 passes must be booked in advance; off-piste runs require a certified ski guide and avalanche safety gear. Strong leg conditioning and prior skiing experience are recommended for Phase 2 slopes.',
        packingEssentials: ['Waterproof ski jacket, snow pants and thermal base layers', 'UV-blocking ski goggles, insulated gloves and neck gaiter', 'High-SPF sunscreen and lip balm (strong snow glare)', 'Wool ski socks and personal altitude/cold medication']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1551524559-8af4e6624178?auto=format&fit=crop&w=1600&q=90', alt: 'Skier carving down deep Himalayan powder snow' },
        { src: 'https://images.unsplash.com/photo-1483664852095-d6cc6870702d?auto=format&fit=crop&w=1200&q=90', alt: 'Snow-covered pine forest in Gulmarg winter' },
        { src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=90', alt: 'High alpine snow ridge under clear blue sky' }
      ]
    },

    {
      name: 'Hampta Pass Trek', region: 'Himachal Pradesh', category: 'Mountain Trek', difficulty: 'Challenging',
      altitude: '4,270 m', duration: '5 days', bestSeason: 'June–September', price: 14999,
      brief: 'The Hampta Pass route crosses from the lush Kullu Valley into the stark, high-desert landscape of Lahaul. Forest paths, wildflower meadows and the glacially shaped pass make each day feel like a journey between two different worlds.\n\nExpect steep, sustained climbs, stream crossings and changing mountain weather, with highlights including the open slopes above Jobra and the dramatic descent toward Chhatru. It is a rewarding first high Himalayan crossing for hikers who arrive fit and are prepared for altitude.',
      history: 'Hampta is a traditional high mountain crossing between the Kullu and Lahaul regions. For generations, local shepherds have used seasonal routes through these mountains to move livestock toward summer pasture; the pass also reflects the close historical connections between the greener Kullu settlements and the trans-Himalayan valleys beyond.',
      travelPlanning: {
        baseCamp: 'Manali, with the trek starting near Jobra after a road transfer.',
        howToReach: { airport: 'Bhuntar Airport (Kullu-Manali), followed by a road transfer to Manali.', railwayStation: 'Joginder Nagar is the nearest narrow-gauge station; Chandigarh is a more practical rail gateway.', roadRoute: 'Reach Manali by bus or taxi from Chandigarh, Delhi or Kullu; local transport continues to Jobra.' },
        permitsAndFitness: 'Trek registration and local forest permissions may apply and should be confirmed with the operator before departure. Prepare with regular hill walks and cardio; the high pass requires good stamina and several days of acclimatization-aware pacing.',
        packingEssentials: ['Layered warm clothing and a waterproof shell', 'Broken-in trekking boots and wool socks', 'Sun protection, reusable water bottles and personal medicines', 'Headlamp and a small daypack']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=90', alt: 'High Himalayan peaks above a mountain trail' },
        { src: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=90', alt: 'Rugged mountain ridges beneath open skies' },
        { src: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=90', alt: 'Mountain lake framed by alpine terrain' }
      ]
    },
    {
      name: 'Kumara Parvatha Trek', region: 'Karnataka', category: 'Mountain Trek', difficulty: 'Challenging',
      altitude: '1,712 m', duration: '2 days', bestSeason: 'October–February', price: 4299,
      brief: 'Kumara Parvatha rises above the Western Ghats in a demanding climb through dense forest, open grassland and exposed rocky slopes. The route rewards patient hikers with sweeping views across the Pushpagiri range and a wonderfully remote summit experience.\n\nThe long ascent from the Kukke Subramanya side is known for steep sections, warm lower-forest conditions and a more exposed upper ridge. Strong legs, an early start and careful attention to weather make the journey as memorable as the summit itself.',
      history: 'The mountain forms part of the Pushpagiri Wildlife Sanctuary landscape in the Western Ghats, a region recognized for exceptional biodiversity and longstanding sacred associations. The nearby Kukke Subramanya temple has drawn pilgrims for centuries, and the surrounding forested hills remain intertwined with local pilgrimage traditions and village life.',
      travelPlanning: {
        baseCamp: 'Kukke Subramanya, the customary trailhead village at the foot of the climb.',
        howToReach: { airport: 'Mangaluru International Airport, followed by a road journey to Kukke Subramanya.', railwayStation: 'Subrahmanya Road is the nearest station; onward local transport is needed.', roadRoute: 'Buses and taxis connect Kukke Subramanya with Mangaluru, Bengaluru and nearby towns.' },
        permitsAndFitness: 'Forest entry rules and overnight camping restrictions can change; confirm current permissions with the local forest office. This is a strenuous trek with a long ascent and descent: build endurance beforehand and avoid attempting it in heavy rain.',
        packingEssentials: ['Trekking shoes with strong grip', 'Two litres of water and electrolyte salts', 'Light rain protection and sun cover', 'Trail snacks, first-aid basics and a charged phone']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=90', alt: 'Dense green forest on a Western Ghats trail' },
        { src: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=90', alt: 'Sunlight filtering through forest canopy' },
        { src: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=90', alt: 'Green mountain landscape stretching to the horizon' }
      ]
    },
    {
      name: 'Rishikesh White-Water Rafting', region: 'Uttarakhand', category: 'River Adventure', difficulty: 'Moderate',
      altitude: 'Approx. 372 m', duration: '1 day', bestSeason: 'September–June', price: 1999,
      brief: 'Follow the Ganga through a succession of rapids, calm pools and forested river bends on a guided rafting run from the Rishikesh area. The water offers a lively mix of paddling teamwork and quieter stretches where the scale of the surrounding Himalayan foothills comes into view.\n\nRuns vary by season and river conditions, with popular sections passing named rapids such as Roller Coaster and Golf Course. A certified river guide, correctly fitted flotation gear and a clear safety briefing are essential parts of the experience.',
      history: 'Rishikesh is a historic pilgrimage town at the Himalayan gateway, known for its ashrams, temples and long association with yoga and spiritual study. White-water rafting is a much newer chapter in the area’s story, growing as outdoor recreation developed along the Ganga while the river’s religious and ecological importance remained central to local life.',
      travelPlanning: {
        baseCamp: 'Rishikesh or Shivpuri, depending on the selected rafting stretch and operator.',
        howToReach: { airport: 'Jolly Grant Airport in Dehradun, around 20 km from Rishikesh by road.', railwayStation: 'Yog Nagari Rishikesh station; Haridwar has broader rail connections.', roadRoute: 'Rishikesh is connected to Haridwar and Dehradun by regular buses and taxis; rafting operators arrange the river put-in transfer.' },
        permitsAndFitness: 'Use an authorized rafting operator and follow current Uttarakhand river-safety restrictions; age, health and rapid access can vary by stretch. You should be comfortable following instructions, able to swim only if required by the operator, and free of medical conditions that make strenuous activity unsafe.',
        packingEssentials: ['Quick-drying clothes and secure footwear', 'Change of clothes and a small towel', 'Waterproof pouch for essentials', 'Sunscreen and any personal medication']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1600&q=90', alt: 'White-water rafting on a fast-moving river' },
        { src: 'https://images.unsplash.com/photo-1527489377706-5bf97e608852?auto=format&fit=crop&w=1200&q=90', alt: 'Raft moving through clear river water' },
        { src: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=90', alt: 'Mountain river flowing through a scenic landscape' }
      ]
    },
    {
      name: 'Dandeli Jungle & River Camp', region: 'Karnataka', category: 'River & Wildlife', difficulty: 'Easy',
      altitude: 'Approx. 155 m', duration: '2 days', bestSeason: 'October–May', price: 5499,
      brief: 'Dandeli combines the broad Kali River with the forests of the Western Ghats, creating an easy-going base for river activities and guided nature exploration. Depending on water levels and local operations, visitors can choose a rafting run, a gentler river outing or a forest walk with a naturalist.\n\nThe region is especially special for its rich birdlife, wooded riverbanks and the chance to slow down between active outings. Wildlife sightings are never guaranteed, so the best experience comes from patient observation and respectful distance from the forest’s inhabitants.',
      history: 'The Kali River and the forests around Dandeli have shaped settlement, livelihoods and movement through this part of Uttara Kannada for generations. The area is home to diverse local communities, including Siddis and Halakki Vokkaligas, whose cultural traditions are part of the wider landscape. Dandeli’s later identity as a forest and nature destination grew alongside the establishment of protected areas.',
      travelPlanning: {
        baseCamp: 'Dandeli town, with activity meeting points arranged along the Kali River.',
        howToReach: { airport: 'Hubballi Airport, followed by a road transfer to Dandeli.', railwayStation: 'Alnavar Junction is a nearby railhead; Hubballi offers additional connections.', roadRoute: 'Dandeli is reached by road from Hubballi, Belagavi and Karwar; check river activity transfers with the operator.' },
        permitsAndFitness: 'Check river-activity availability and safety restrictions locally, as water releases and seasonal conditions affect access. Most outings suit beginners when led by an authorized guide; follow wildlife rules and do not enter restricted forest areas.',
        packingEssentials: ['Light, quick-drying clothes and closed-toe shoes', 'Insect repellent and sunscreen', 'Binoculars for birdwatching', 'Reusable water bottle and a small daypack']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=1600&q=90', alt: 'Wildlife standing at the edge of a forest clearing' },
        { src: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=90', alt: 'Elephant moving through a green forest habitat' },
        { src: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=1200&q=90', alt: 'Bird perched among leafy branches' }
      ]
    },
    {
      name: 'Sandakphu Ridge Trek', region: 'West Bengal', category: 'Mountain Trek', difficulty: 'Challenging',
      altitude: '3,636 m', duration: '6 days', bestSeason: 'April–May, October–November', price: 18999,
      brief: 'The Sandakphu ridge route climbs through the Singalila range on a high trail with expansive views toward the world’s tallest Himalayan peaks. Rhododendron forests, open ridgelines and small mountain settlements lend variety to a walk that feels both wild and deeply connected to local communities.\n\nThe classic approach from the Darjeeling hills is a steady multi-day trek with long walking days and changeable mountain weather. Clear mornings can reveal a famous panorama of Everest, Lhotse, Makalu and Kangchenjunga, while the trail’s forests and villages reward exploration in every season.',
      history: 'Sandakphu sits on the Singalila Ridge beside the Nepal border, along a mountain corridor long used by local residents and traders moving between settlements on either side. The wider region reflects intertwined Nepali, Tibetan and Lepcha cultural influences. The route later became known to trekkers and naturalists for its high ridge walks and Himalayan views.',
      travelPlanning: {
        baseCamp: 'Manebhanjan, the traditional starting point for the Sandakphu trail.',
        howToReach: { airport: 'Bagdogra Airport, followed by a road journey via Siliguri to Manebhanjan.', railwayStation: 'New Jalpaiguri (NJP) is the main rail gateway; continue by road.', roadRoute: 'Travel from Siliguri or Darjeeling to Manebhanjan; trail access and vehicle rules are controlled locally.' },
        permitsAndFitness: 'The route enters the Singalila National Park area and requires applicable park entry and local registration; carry valid identification and confirm current rules. Prepare for consecutive full days of walking at altitude and build fitness with regular hill hikes.',
        packingEssentials: ['Warm layers, windproof jacket and rain cover', 'Supportive trekking boots and walking poles', 'Sun protection, headlamp and water bottle', 'Personal medicines and valid photo identification']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=90', alt: 'Snowy Himalayan summit beneath a dramatic sky' },
        { src: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=90', alt: 'Wide mountain ridge in the evening light' },
        { src: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=90', alt: 'Mountain landscape reflected in a quiet lake' }
      ]
    },
    {
      name: 'Spiti Valley Expedition', region: 'Himachal Pradesh', category: 'High-Altitude Expedition', difficulty: 'Challenging',
      altitude: 'Up to 4,590 m', duration: '7 days', bestSeason: 'June–September', price: 24999,
      brief: 'Spiti is a high-altitude cold-desert valley of stark mountains, deep river gorges and villages built in the shelter of the Himalaya. A road expedition links dramatic landscapes with centuries-old monasteries and settlements, while short guided walks offer a closer look at the valley beyond the roadside viewpoints.\n\nThe experience is shaped by long drives, thin air and rapidly changing weather rather than a single summit trail. Acclimatization, flexible planning and respectful visits to local communities make this remote journey safer and more rewarding.',
      history: 'For centuries, Spiti’s high passes linked communities across the western Himalaya and formed part of regional trade and cultural exchange with Tibet. The valley’s Buddhist monasteries, including Tabo, preserve an important religious and artistic heritage. Its distinctive architecture and agricultural life reflect adaptation to a high, arid environment.',
      travelPlanning: {
        baseCamp: 'Kaza, the principal town and practical base for exploring the central Spiti Valley.',
        howToReach: { airport: 'Bhuntar Airport is the nearest airport with regular regional access; road travel onward is long and mountain-dependent.', railwayStation: 'Shimla or Chandigarh are practical broad-gauge rail gateways; continue by road.', roadRoute: 'Common routes run via Shimla–Kinnaur or Manali–Kunzum Pass; seasonal closures and road conditions can change, so confirm before travel.' },
        permitsAndFitness: 'Indian visitors generally need no inner-line permit for the main Spiti circuit, but foreign nationals and certain border areas may have additional requirements; verify current rules with authorities. Allow time to acclimatize, hydrate and avoid strenuous activity on arrival; seek medical advice for altitude-related concerns.',
        packingEssentials: ['Warm layers, insulated jacket and windproof shell', 'Sunglasses, high-SPF sunscreen and lip balm', 'Personal medicines and basic first-aid kit', 'Reusable water bottle, snacks and offline maps']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1600&q=90', alt: 'Remote Himalayan valley beneath a clear sky' },
        { src: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1200&q=90', alt: 'Mountain landscape in the glow of sunrise' },
        { src: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1200&q=90', alt: 'Hikers following a trail through mountain terrain' }
      ]
    },
    {
      name: 'Madurai Meenakshi Temple & Old-Town Walk', region: 'Tamil Nadu', category: 'Exploration Adventures', difficulty: 'Easy',
      altitude: 'Approx. 140 m', duration: '1 day', bestSeason: 'October–March', price: 3499,
      brief: 'Discover the streets and temple precincts of Madurai on a guided heritage walk centered on the Meenakshi Amman Temple. The towering gopurams, sculptural details and lively market lanes offer a close-up introduction to the city’s long-standing temple culture.\n\nTemple entry, photography and dress rules can vary by area and date. Check current visitor guidance before arrival and allow extra time during festivals and busy darshan periods.',
      history: 'The Meenakshi Amman Temple is a major historic landmark in Madurai, associated with the city’s Tamil literary and religious traditions. Its present complex developed over many centuries, with extensive construction and renovation during the Nayak period.',
      travelPlanning: {
        baseCamp: 'Madurai city, with the temple precincts accessible from the central market area.',
        howToReach: { airport: 'Madurai Airport (IXM), with domestic connections and road transfers into the city.', railwayStation: 'Madurai Junction connects with Chennai, Coimbatore and other major cities.', roadRoute: 'Madurai is linked by national highways to Tiruchirappalli, Dindigul and Tirunelveli.' },
        permitsAndFitness: 'Review the temple’s current entry, security, dress and photography guidance before visiting. The walk is mostly on paved streets but includes standing and navigating crowded lanes; follow local instructions.',
        packingEssentials: ['Modest clothing suitable for a place of worship', 'Comfortable walking shoes for the surrounding streets', 'Water bottle and sun protection', 'Small bag and valid photo identification']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1600&q=90', alt: 'Ornate temple architecture in India' },
        { src: 'https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=1200&q=90', alt: 'Colorful carved temple tower viewed from below' },
        { src: 'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=1200&q=90', alt: 'Historic Indian temple courtyard and stone details' }
      ]
    },
    {
      name: 'Hampi Virupaksha Temple & Bazaar Heritage Trail', region: 'Karnataka', category: 'Exploration Adventures', difficulty: 'Easy',
      altitude: 'Approx. 470 m', duration: '2 days', bestSeason: 'October–February', price: 5999,
      brief: 'Walk through the historic riverside settlement of Hampi, linking Virupaksha Temple, the old bazaar street and nearby Vijayanagara-era monuments. A local guide can help connect the temple landscape, boulder-strewn terrain and remains of the former imperial city.\n\nThe site covers a broad, sunny landscape with uneven stone paths. Start early, carry water and check current monument hours and ticketing information before visiting.',
      history: 'Hampi preserves remains of Vijayanagara, a major South Indian empire whose capital flourished from the fourteenth to sixteenth centuries. The Virupaksha Temple remains an active place of worship within this wider archaeological landscape.',
      travelPlanning: {
        baseCamp: 'Hampi village or Hospet (Hosapete), with local transport to the monument zone.',
        howToReach: { airport: 'Jindal Vijaynagar Airport near Toranagallu, with limited schedules; Hubballi is another regional option.', railwayStation: 'Hosapete Junction is the closest major railway station.', roadRoute: 'Buses and taxis connect Hospet with Bengaluru, Hubballi and other Karnataka cities.' },
        permitsAndFitness: 'Check current monument opening hours, entry tickets and temple visitor instructions. Expect uneven stone paths, heat and significant walking between sites; some temple areas have separate access rules.',
        packingEssentials: ['Comfortable walking shoes with grip', 'Sun hat, sunscreen and refillable water', 'Modest clothing for temple areas', 'Light day bag and photo identification']
      },
      gallery: [
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQJaO1zTFbyCLHJZLUWzHlHtLKLwRCNwmbWELfv2GBluw&s=10', alt: 'Historic South Indian temple tower' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQy_NXk3BrRu-Q7FVZxr6JM63kegJaAS6ybAlOll2YypQ&s=10', alt: 'Stone temple architecture surrounded by greenery' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT7ZcnMNs5bx2LqXR3_OJUBbHcT3Wn9iZ6fHAUrobktCQ&s=10', alt: 'Ancient stone courtyard in an Indian heritage site' }
      ]
    },
    {
      name: 'Varanasi Kashi Vishwanath & Ganga Heritage Walk', region: 'Uttar Pradesh', category: 'Exploration Adventures', difficulty: 'Easy',
      altitude: 'Approx. 80 m', duration: '2 days', bestSeason: 'October–March', price: 4999,
      brief: 'Explore Varanasi’s old lanes, riverside ghats and the Kashi Vishwanath Temple precinct with time to learn about the city’s living religious traditions. The walk offers a thoughtful introduction to the relationship between the Ganga, historic neighborhoods and daily life in one of India’s oldest continuously inhabited cities.\n\nCrowds, river conditions and temple access vary. Follow local guidance, use authorized entry routes and confirm current darshan, security and photography rules before travelling.',
      history: 'Kashi Vishwanath is one of the twelve Jyotirlinga shrines in Hindu tradition and a major pilgrimage destination. Varanasi’s ghats and sacred geography have drawn pilgrims, scholars and visitors for centuries.',
      travelPlanning: {
        baseCamp: 'Varanasi city, with local transport to the old city and riverfront.',
        howToReach: { airport: 'Lal Bahadur Shastri International Airport (VNS), north-west of the city.', railwayStation: 'Varanasi Junction and Banaras stations connect with major Indian rail routes.', roadRoute: 'National highways connect Varanasi with Prayagraj, Lucknow and nearby cities; expect slower traffic in the old city.' },
        permitsAndFitness: 'Check current temple entry, security, crowd-management and photography guidance. The old-city walk includes narrow lanes, steps and dense crowds; choose a locally authorized guide and keep personal belongings secure.',
        packingEssentials: ['Comfortable walking shoes suitable for steps', 'Modest clothing for temple visits', 'Small water bottle and sun protection', 'Minimal valuables and valid photo identification']
      },
      gallery: [
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSU5bg8B3gFwJv0wweUomElLPTR559SqW7hX_ZlnNRNAA&s=10', alt: 'Historic riverside temples along the Ganga in Varanasi' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUPHc8PudQ0lPpaaMiaCRiI3eFSm0TJNPCZEHtyT7vxw&s=10', alt: 'Temple architecture and a sacred riverfront in India' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRzGeHxRaNerkxWHb9K5F5MPB20UVtasQDTwb-xADyb5Q&s', alt: 'Boats and historic buildings along an Indian river' }
      ]
    },
    {
      name: 'Thiksey Monastery & Leh Valley Cultural Trail', region: 'Ladakh', category: 'Exploration Adventures', difficulty: 'Moderate',
      altitude: 'About 3,600 m', duration: '3 days', bestSeason: 'June–September', price: 10999,
      brief: 'Take a guided day trip through the Indus Valley to Thiksey Monastery, with time to explore its hilltop setting, local settlements and nearby cultural landmarks. The route offers broad views across Ladakh’s high-desert landscape and an introduction to the region’s Buddhist heritage.\n\nLeh is at high altitude. Plan rest and acclimatization on arrival before strenuous activity, and follow monastery etiquette and local advice throughout the visit.',
      history: 'Thiksey Monastery is a Tibetan Buddhist monastery of the Gelug school, set on a hill above the Indus Valley. Its architecture and daily monastic life form part of Ladakh’s distinctive cultural landscape.',
      travelPlanning: {
        baseCamp: 'Leh, with the monastery and Indus Valley sites reached by local road transfers.',
        howToReach: { airport: 'Kushok Bakula Rimpochee Airport (IXL) in Leh.', railwayStation: 'Ladakh has no railway; the nearest broad-gauge railheads are in Jammu or Chandigarh.', roadRoute: 'Seasonal road routes reach Leh from Srinagar or Manali; check official road and weather updates before travel.' },
        permitsAndFitness: 'Allow at least 24–48 hours to acclimatize in Leh before exertion and seek medical guidance if you have altitude-related health concerns. Check current monastery visiting hours, local access rules and any permit requirements.',
        packingEssentials: ['Warm layers and a windproof jacket', 'Sun hat, sunglasses and high-SPF sunscreen', 'Refillable water bottle and personal medication', 'Modest clothing and valid photo identification']
      },
      gallery: [
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTHqqVfl2faFWhnFn5ana6Ui2f-VapughG4AF0nKvBu6A&s=10', alt: 'Himalayan monastery landscape beneath high mountain peaks' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEsJCHXu8mG3Ob3eXEuUrP56DuHdawz_wr884WDCy7BA&s=10', alt: 'High-altitude valley in the Himalayas' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_I8hs7mK4CRWtr2RgLlfK3Xr6DAwv3aywtGw6VseTBA&s=10', alt: 'A snow-covered Himalayan mountain under the evening sky' }
      ]
    },
    {
      name: 'Ghorepani & Poon Hill Himalayan Trek', region: 'Annapurna Region', country: 'Nepal', category: 'Mountain Trek', difficulty: 'Moderate',
      altitude: '3,210 m (Poon Hill)', duration: '6 days', bestSeason: 'March–May, October–November', price: 37999,
      brief: 'Walk through stone-built Gurung and Magar villages, rhododendron forests and mountain viewpoints on a classic foothills trek in Nepal’s Annapurna region. Dawn at Poon Hill can reveal a broad Himalayan panorama when weather is clear.\n\nThis route is a multi-day hike with steep stone stairways and changing altitude. A gradual pace, local guidance and flexible plans help make the journey more comfortable.',
      history: 'The Annapurna region is home to diverse communities and long-established mountain trails connecting villages and high pastures. The Annapurna Conservation Area was established to protect the region’s landscapes, wildlife and cultural heritage while supporting local livelihoods.',
      travelPlanning: {
        baseCamp: 'Pokhara, with road transfers to the trailhead near Nayapul or Ulleri depending on the itinerary.',
        howToReach: { airport: 'Tribhuvan International Airport in Kathmandu, then a domestic flight or road transfer to Pokhara.', railwayStation: 'No passenger railway serves Pokhara; use road connections from Kathmandu or the Indian border.', roadRoute: 'Pokhara connects to Kathmandu by highway; local jeeps and buses reach trail villages.' },
        permitsAndFitness: 'Trekking permits and registration requirements can change; confirm current rules with Nepal Tourism Board or the relevant local authority. Expect long walking days and steep steps; allow time to acclimatize and carry valid travel documents.',
        packingEssentials: ['Layered clothing and a waterproof shell', 'Broken-in trekking shoes and warm socks', 'Sun protection, reusable water bottle and water treatment', 'Personal medication and a headlamp']
      },
      gallery: [
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRuz_ArNn6L78UGYTGRvOEQhF1ivA0FjO_aSOk2V-wygw&s=10', alt: 'Himalayan mountain range above a forested Nepal valley' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSS75MNx0oKT02QwHCqexQDBddbMFf9hgZMMXkuFe14kg&s=10', alt: 'Snow-covered peaks in the Annapurna region' },
        { src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=90', alt: 'Mountain summit beneath a dramatic evening sky' }
      ]
    },
    {
      name: 'Paro Taktsang Monastery Trail', region: 'Paro Valley', country: 'Bhutan', category: 'Exploration Adventures', difficulty: 'Moderate',
      altitude: 'About 3,120 m', duration: '4 days', bestSeason: 'March–May, September–November', price: 45999,
      brief: 'Hike through pine forest above Paro Valley to the cliffside Taktsang monastery, widely known as the Tiger’s Nest. The route combines mountain scenery, cultural context and a steady uphill walk to one of Bhutan’s best-known landmarks.\n\nThe trail is steep in places and visitors must follow monastery etiquette and local instructions. Weather, access rules and visitor arrangements may change, so plan with current official guidance.',
      history: 'Taktsang Palphug Monastery is associated with the Bhutanese Buddhist tradition and the legend of Guru Padmasambhava’s arrival in the region. The present monastery complex was established in the late seventeenth century on a cliffside above Paro Valley.',
      travelPlanning: {
        baseCamp: 'Paro town, with the trailhead reached by local road transfer.',
        howToReach: { airport: 'Paro International Airport, subject to current international flight schedules and entry requirements.', railwayStation: 'Bhutan has no passenger railway; international visitors commonly connect by air or overland from India.', roadRoute: 'Paro is connected by road to Thimphu and other main valleys; check border and permit arrangements before travel.' },
        permitsAndFitness: 'Check current Bhutan visa, entry permit, guide and Sustainable Development Fee requirements with official Bhutan tourism sources before booking. The hike involves a sustained uphill climb and stairs; use a local guide where required and respect monastery rules.',
        packingEssentials: ['Modest clothing suitable for a monastery visit', 'Comfortable hiking shoes with grip', 'Rain layer, sun protection and refillable water bottle', 'Passport, travel documents and personal medication']
      },
      gallery: [
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTa09HzfdAFtzPIy1gZTcAuwNmos4faqy1stFYBl7nirQ&s=10', alt: 'Himalayan mountain slopes surrounding a monastery trail' },
        { src: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=1200&q=90', alt: 'Sunlight over a forested mountain landscape' },
        { src: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=90', alt: 'A mountain valley under a clear sky' }
      ]
    },
    {
      name: 'Ella Rock & Tea Country Walk', region: 'Ella Highlands', country: 'Sri Lanka', category: 'Exploration Adventures', difficulty: 'Moderate',
      altitude: 'About 1,041 m', duration: '4 days', bestSeason: 'December–March', price: 21999,
      brief: 'Follow a local trail through tea country and forest to the Ella Rock viewpoint, with wide views across Sri Lanka’s central highlands on clear days. The experience pairs a rewarding day walk with time to explore the region’s railway heritage and nearby countryside.\n\nTrail conditions and weather can vary, and route-finding is not always straightforward. Check local advice before setting out and consider walking with a registered local guide.',
      history: 'Ella sits in Sri Lanka’s central highlands, a region shaped by tea cultivation, rail connections and the communities who live among the surrounding plantations. The area’s hill-country landscapes are part of the island’s broader cultural and agricultural heritage.',
      travelPlanning: {
        baseCamp: 'Ella town, within reach of the trail and local guesthouses.',
        howToReach: { airport: 'Bandaranaike International Airport near Colombo, followed by a road or rail journey into the hill country.', railwayStation: 'Ella Railway Station is on Sri Lanka’s scenic hill-country rail line.', roadRoute: 'Road transfers connect Ella with Badulla, Nuwara Eliya and other central highland towns.' },
        permitsAndFitness: 'Confirm current trail access, weather and local guidance before departure. The walk includes uneven ground and uphill sections; wear suitable shoes, carry water and avoid walking alone in poor visibility.',
        packingEssentials: ['Comfortable walking shoes with grip', 'Light rain jacket and a warm layer', 'Water, sun protection and insect repellent', 'Passport copy and personal medication']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1600&q=90', alt: 'Sunrise across green highland hills' },
        { src: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=90', alt: 'Rolling countryside in soft morning light' },
        { src: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=90', alt: 'A calm mountain lake among green hills' }
      ]
    }
  ];

export const inspirationGallery = [
  { src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1100&q=85', alt: 'Mountain peak under a starry night sky', caption: 'Find your trail' },
  { src: 'https://images.unsplash.com/photo-1523712999610-f77fbcfc3843?auto=format&fit=crop&w=1100&q=85', alt: 'Sunlight filtering through a green forest', caption: 'Explore the wild' },
  { src: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=1100&q=85', alt: 'Wildlife in a forest clearing', caption: 'Meet the outdoors' }
];
export const sampleReviews: AdventureReview[] = [
  { adventure: 'Jaipur Sunrise Hot Air Balloon Safari', rating: 5, name: 'Adventure guest', comment: 'A beautiful sunrise and a wonderfully memorable morning.', createdAt: '' },
  { adventure: 'Havelock Reef Scuba & Sea Walk', rating: 5, name: 'Adventure guest', comment: 'Clear water, colorful reefs and a lovely first dive.', createdAt: '' },
  { adventure: 'Hampta Pass Trek', rating: 5, name: 'Adventure guest', comment: 'Incredible mountain views and a trail worth every step.', createdAt: '' }
];
export const adventureWays = [
  { name: 'Mountain Adventures', icon: '⛰', activities: 'Trekking, hiking, climbing and camping' },
  { name: 'Air Adventures', icon: '◉', activities: 'Paragliding and other guided air activities' },
  { name: 'Water Adventures', icon: '≈', activities: 'Rafting, diving, kayaking and surfing' },
  { name: 'Road Adventures', icon: '↗', activities: 'Scenic drives, cycling and off-road routes' },
  { name: 'Wildlife Adventures', icon: '♧', activities: 'Safaris, birdwatching and nature walks' },
  { name: 'Exploration Adventures', icon: '⌖', activities: 'Caves, forests, waterfalls and deserts' },
  { name: 'Extreme Adventures', icon: '↯', activities: 'Supervised jumps, rappelling and challenges' }
];
export const destinationScopes: { value: 'All' | 'India' | 'International'; label: string }[] = [
  { value: 'All', label: 'All destinations' },
  { value: 'India', label: 'India · National' },
  { value: 'International', label: 'International' }
];
export const safetyPoints = [
  { number: '01', title: 'Qualified leaders', description: 'Choose experienced local guides with appropriate training for the activity and route.' },
  { number: '02', title: 'Checked equipment', description: 'Use correctly fitted, activity-specific gear and ask your guide about safety checks.' },
  { number: '03', title: 'Clear readiness checks', description: 'Review fitness, health, skill level and weather before confirming your plans.' },
  { number: '04', title: 'Prepared for emergencies', description: 'Know the route plan, local emergency contacts and how to reach support.' }
];
export const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const faqs = [
  { q: 'Is there a group discount?', a: 'Yes. Bookings for 5 or more travelers get 10% off, and 10 or more get 15% off. One booking can include up to 12 travelers.' },
  { q: 'Are the prices final?', a: 'No. Prices are previews. Confirm the current price and what it includes before you travel.' },
  { q: 'How do I know when to go?', a: 'Choose a month in the finder at the top of the page. Each trip also shows a 12-month season strip.' },
  { q: 'Do I need permits?', a: 'It depends on the trip. Open a trip and select Plan and pack, then check the current rules with official sources.' },
  { q: 'Where are my saved trips and checklists kept?', a: 'Saved trips, packing ticks and reviews are stored in this browser, so they will not appear on another device.' }
];


// ============================================================
// STORE (shared state)
// ============================================================
/**
 * Single source of truth for every adventure page.
 * Because it is root-provided, filters, compare picks, saved trips and
 * packing ticks survive navigating between pages.
 */
@Injectable({ providedIn: 'root' })
export class AdventuresStore {
  private readonly platform = inject(KenkeenPlatformService);
  private readonly router = inject(Router);

  readonly places = PLACES;
  readonly months = months;
  readonly currentMonth = new Date().getMonth();
  readonly minDate = this.today();

  readonly wishlistedPlaces = signal<string[]>(this.readStringArray('kenkeen_adventure_wishlist'));
  readonly guestReviews = signal<AdventureReview[]>(this.readReviews());
  readonly packedItems = signal<string[]>(this.readStringArray('kenkeen_adventure_packing'));
  readonly compareNames = signal<string[]>([]);
  readonly shareFeedback = signal('');
  readonly storageNotice = signal('');

  // Filters (plain fields so they work with ngModel and persist between pages)
  location = 'All';
  category = 'All';
  destinationScope: DestinationScope = 'All';
  difficulty = 'All';
  duration = 'Any';
  budget = 'Any';
  fitness = 'Any';
  query = '';
  month = 'Any';
  sortBy = 'featured';
  savedOnly = false;

  readonly ridgePlaces = this.places
    .filter((place) => !/above ground|free-fall/i.test(place.altitude))
    .sort((a, b) => this.elevation(a) - this.elevation(b));
  readonly peak = signal<AdventurePlace>(this.ridgePlaces[this.ridgePlaces.length - 1]);

  private readonly wayCategories: Record<string, string[]> = {
    'Mountain Adventures': ['Mountain Adventures', 'Mountain Trek', 'High-Altitude Expedition'],
    'Water Adventures': ['Water Adventures', 'River Adventure', 'River & Wildlife'],
    'Wildlife Adventures': ['Wildlife Adventures', 'River & Wildlife']
  };

  readonly compareRows: { label: string; value: (place: AdventurePlace) => string }[] = [
    { label: 'Price per person', value: (place) => `₹${place.price.toLocaleString('en-IN')}` },
    { label: 'Duration', value: (place) => place.duration },
    { label: 'Difficulty', value: (place) => place.difficulty },
    { label: 'Fitness', value: (place) => this.fitnessLevel(place) },
    { label: 'Altitude', value: (place) => place.altitude },
    { label: 'Best season', value: (place) => place.bestSeason },
    { label: 'Base camp', value: (place) => place.travelPlanning.baseCamp },
    { label: 'Nearest airport', value: (place) => place.travelPlanning.howToReach.airport }
  ];

  // ---------- Routing helpers ----------
  slugOf(place: AdventurePlace): string {
    return slugify(place.name);
  }

  bySlug(slug: string | null | undefined): AdventurePlace | undefined {
    return slug ? this.places.find((place) => slugify(place.name) === slug) : undefined;
  }

  tripLink(place: AdventurePlace): string[] {
    return ['/adventure', 'trips', this.slugOf(place)];
  }

  bookLink(place: AdventurePlace): string[] {
    return ['/adventure', 'trips', this.slugOf(place), 'book'];
  }

  // ---------- Filtering ----------
  setDestinationScope(scope: DestinationScope): void {
    this.destinationScope = scope;
    this.location = 'All';
  }

  availableRegions(): string[] {
    return [...new Set(this.places.filter((place) => this.matchesScope(place)).map((place) => place.region))].sort();
  }

  filteredPlaces(): AdventurePlace[] {
    const query = this.query.trim().toLowerCase();
    const results = this.places.filter((place) =>
      this.matchesScope(place) &&
      (!query || `${place.name} ${place.region} ${place.country || 'India'} ${place.category} ${place.brief}`.toLowerCase().includes(query)) &&
      (!this.savedOnly || this.isWishlisted(place)) &&
      (this.month === 'Any' || this.inSeason(place, Number(this.month))) &&
      (this.location === 'All' || place.region === this.location) &&
      (this.category === 'All' || this.matchesWay(place, this.category)) &&
      (this.difficulty === 'All' || place.difficulty === this.difficulty) &&
      (this.fitness === 'Any' || this.fitnessLevel(place) === this.fitness) &&
      (this.duration === 'Any' || (this.duration === 'short' ? this.durationDays(place.duration) <= 2 : this.durationDays(place.duration) >= 3)) &&
      (this.budget === 'Any' || (this.budget === 'under' ? place.price < 5000 : place.price >= 5000))
    );
    switch (this.sortBy) {
      case 'priceLow': return results.sort((a, b) => a.price - b.price);
      case 'priceHigh': return results.sort((a, b) => b.price - a.price);
      case 'altitude': return results.sort((a, b) => this.elevation(b) - this.elevation(a));
      case 'shortest': return results.sort((a, b) => this.durationDays(a.duration) - this.durationDays(b.duration));
      default: return results;
    }
  }

  hasFilters(): boolean {
    return !!this.query || this.savedOnly || this.month !== 'Any' || this.destinationScope !== 'All' || this.location !== 'All' ||
      this.category !== 'All' || this.difficulty !== 'All' || this.fitness !== 'Any' || this.duration !== 'Any' || this.budget !== 'Any';
  }

  resetFilters(): void {
    this.query = '';
    this.savedOnly = false;
    this.month = 'Any';
    this.destinationScope = 'All';
    this.location = this.category = this.difficulty = 'All';
    this.fitness = this.duration = this.budget = 'Any';
  }

  wayCount(name: string): number {
    return this.places.filter((place) => this.matchesWay(place, name)).length;
  }

  private matchesScope(place: AdventurePlace): boolean {
    const india = (place.country || 'India') === 'India';
    return this.destinationScope === 'All' || (this.destinationScope === 'India' ? india : !india);
  }

  private matchesWay(place: AdventurePlace, way: string): boolean {
    return (this.wayCategories[way] || [way]).includes(place.category);
  }

  // ---------- Place helpers ----------
  /** Highest ground elevation in metres, read from the altitude text. */
  elevation(place: AdventurePlace): number {
    if (/^sea level|above ground|free-fall/i.test(place.altitude)) return 0;
    const values = [...place.altitude.matchAll(/([\d,]+)\s*m\b/g)].map((match) => Number(match[1].replace(/,/g, '')));
    return values.length ? Math.max(...values) : 0;
  }

  peakHeight(place: AdventurePlace): number {
    const highest = this.elevation(this.ridgePlaces[this.ridgePlaces.length - 1]);
    return highest ? (this.elevation(place) / highest) * 100 : 0;
  }

  /** Supports seasons such as "September–April" and "March–May, October–November". */
  inSeason(place: AdventurePlace, month: number): boolean {
    return place.bestSeason.split(/[,&]/).some((range) => {
      const [start, end = start] = range.split('–').map((part) => this.months.indexOf(part.trim()));
      if (start < 0 || end < 0) return false;
      return start <= end ? month >= start && month <= end : month >= start || month <= end;
    });
  }

  focusMonth(): number {
    return this.month === 'Any' ? this.currentMonth : Number(this.month);
  }

  gradeLevel(place: AdventurePlace): number {
    return place.difficulty === 'Challenging' ? 3 : place.difficulty === 'Moderate' ? 2 : 1;
  }

  fitnessLevel(place: AdventurePlace): 'Low' | 'Moderate' | 'High' {
    if (place.fitness) return place.fitness;
    if (place.difficulty === 'Challenging') return 'High';
    if (place.difficulty === 'Moderate') return 'Moderate';
    return 'Low';
  }

  guideInfo(place: AdventurePlace): string {
    return place.guide || 'Certified local guide';
  }

  mealInfo(place: AdventurePlace): string {
    return place.meals || 'Meals and dietary needs confirmed before departure';
  }

  paragraphs(brief: string): string[] {
    return brief.split('\n\n');
  }

  trackByName(_: number, place: AdventurePlace): string {
    return place.name;
  }

  /** Other trips in the same category, for the "more like this" strip. */
  relatedTo(place: AdventurePlace, limit = 3): AdventurePlace[] {
    const sameCategory = this.places.filter((p) => p !== place && p.category === place.category);
    const others = this.places.filter((p) => p !== place && p.category !== place.category);
    return [...sameCategory, ...others].slice(0, limit);
  }

  // ---------- Wishlist / share ----------
  isWishlisted(place: AdventurePlace): boolean {
    return this.wishlistedPlaces().includes(place.name);
  }

  savedPlaces(): AdventurePlace[] {
    return this.places.filter((place) => this.isWishlisted(place));
  }

  toggleWishlist(place: AdventurePlace): void {
    const updated = this.isWishlisted(place)
      ? this.wishlistedPlaces().filter((name) => name !== place.name)
      : [place.name, ...this.wishlistedPlaces()];
    this.wishlistedPlaces.set(updated);
    this.writeLocal('kenkeen_adventure_wishlist', updated);
  }

  async shareAdventure(place: AdventurePlace): Promise<void> {
    const path = this.router.serializeUrl(this.router.createUrlTree(this.tripLink(place)));
    const shareData = {
      title: place.name,
      text: `${place.name} — ${place.duration}, ${place.difficulty}, from ₹${place.price.toLocaleString('en-IN')}`,
      url: `${window.location.origin}${path}`
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        this.showShareFeedback('Adventure shared.');
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    }
    await this.copyShareText(`${shareData.text}\n${shareData.url}`);
  }

  private async copyShareText(text: string): Promise<void> {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is unavailable');
      await navigator.clipboard.writeText(text);
      this.showShareFeedback('Adventure details copied. Paste them into a message to share.');
    } catch {
      const copiedText = window.prompt('Copy these adventure details to share:', text);
      this.showShareFeedback(copiedText === null ? 'Sharing was cancelled.' : 'Adventure details are ready to copy and share.');
    }
  }

  private showShareFeedback(message: string): void {
    this.shareFeedback.set(message);
    window.setTimeout(() => this.shareFeedback.set(''), 5000);
  }

  // ---------- Compare ----------
  isCompared(place: AdventurePlace): boolean {
    return this.compareNames().includes(place.name);
  }

  toggleCompare(place: AdventurePlace): void {
    if (this.isCompared(place)) this.compareNames.set(this.compareNames().filter((name) => name !== place.name));
    else if (this.compareNames().length < 3) this.compareNames.set([...this.compareNames(), place.name]);
  }

  comparedPlaces(): AdventurePlace[] {
    return this.places.filter((place) => this.isCompared(place));
  }

  // ---------- Packing ----------
  isPacked(place: AdventurePlace, item: string): boolean {
    return this.packedItems().includes(`${place.name}|${item}`);
  }

  packedCount(place: AdventurePlace): number {
    return place.travelPlanning.packingEssentials.filter((item) => this.isPacked(place, item)).length;
  }

  togglePacked(place: AdventurePlace, item: string): void {
    const key = `${place.name}|${item}`;
    const updated = this.isPacked(place, item) ? this.packedItems().filter((value) => value !== key) : [...this.packedItems(), key];
    this.packedItems.set(updated);
    this.writeLocal('kenkeen_adventure_packing', updated);
  }

  // ---------- Reviews ----------
  visibleReviews(): AdventureReview[] {
    return [...this.guestReviews(), ...sampleReviews];
  }

  reviewsFor(place: AdventurePlace): AdventureReview[] {
    return this.visibleReviews().filter((review) => review.adventure === place.name);
  }

  addReview(review: AdventureReview): void {
    const updated = [review, ...this.guestReviews()];
    this.guestReviews.set(updated);
    this.writeLocal('kenkeen_adventure_reviews', updated);
  }

  // ---------- Booking ----------
  groupDiscountPercent(travelers: number): number {
    if (travelers >= 10) return 15;
    if (travelers >= 5) return 10;
    return 0;
  }

  bookingTotal(place: AdventurePlace, travelers: number): number {
    const subtotal = place.price * travelers;
    return Math.round(subtotal * (1 - this.groupDiscountPercent(travelers) / 100));
  }

  suggestedDates(): { value: string; label: string }[] {
    return [1, 7, 14].map((days, index) => {
      const date = new Date();
      date.setDate(date.getDate() + days);
      return {
        value: this.toDateString(date),
        label: index === 0 ? 'Tomorrow' : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
      };
    });
  }

  /** Hands the booking to the platform checkout. Returns the generated booking id. */
  checkout(place: AdventurePlace, details: { date: string; travelers: number; name: string; phone: string; pickupCity: string }): string {
    const id = `KKS-ADV-${Math.floor(10000 + Math.random() * 90000)}`;
    this.platform.startCheckout({
      id,
      type: 'Adventure',
      title: place.name,
      detail: `${details.date} · ${details.travelers} traveler${details.travelers === 1 ? '' : 's'} · ${details.pickupCity} · ${details.name} · ${details.phone}`,
      amount: this.bookingTotal(place, details.travelers),
      status: 'Confirmed'
    });
    return id;
  }

  // ---------- Internals ----------
  private durationDays(duration: string): number {
    return Number.parseInt(duration, 10);
  }

  private today(): string {
    return this.toDateString(new Date());
  }

  private toDateString(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }

  private readStringArray(key: string): string[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
    } catch {
      return [];
    }
  }

  private readReviews(): AdventureReview[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const value = JSON.parse(localStorage.getItem('kenkeen_adventure_reviews') || '[]');
      return Array.isArray(value) ? value as AdventureReview[] : [];
    } catch {
      return [];
    }
  }

  private writeLocal(key: string, value: unknown): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      this.storageNotice.set('Saved for this view, but browser storage is currently full.');
    }
  }
}


// ============================================================
// STYLES
// ============================================================
// Generated from the original single-file component styles (every rule scoped under .ax) plus page-level additions.
export const AX_FONT_IMPORT = "@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&display=swap');";

export const AX_STYLES = `
.ax{--ink:#0b1d36;--pine:#1f5142;--brass:#d6a937;--ice:#edf2f2;--rule:#d5dedf;--text:#4a5968;--display:'Bricolage Grotesque','Segoe UI',sans-serif;background:var(--ice);color:var(--ink)}
.ax h1,.ax h2,.ax h3,.ax h4{font-family:var(--display);margin:0;letter-spacing:-.015em}
.ax p{line-height:1.65}
.ax button,.ax summary{cursor:pointer;font-family:inherit}
.ax button:disabled{cursor:not-allowed;opacity:.55}
.ax :is(button,a,input,select,textarea,summary):focus-visible{outline:3px solid var(--brass);outline-offset:2px}
.ax .btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;border:0;border-radius:6px;padding:0 18px;font-size:14px;font-weight:700;text-decoration:none}
.ax .btn-gold{background:var(--brass);color:var(--ink)}
.ax .btn-light{background:#fff;color:var(--ink)}
.ax .link{border:0;background:none;padding:6px;color:inherit;text-decoration:underline;font-size:13px}

// .ax .ax-hero{background:linear-gradient(180deg,#0b1d36b8 20%,#0b1d367a 60%,#153b3ad9),url('/assets/adventure-hero.png') center/cover;padding:64px 0 34px;color:#fff}
.ax .ax-hero {
  background: linear-gradient(180deg, #0b1d3640 20%, #0b1d3633 60%, #153b3a73),
              url('/assets/adventure-hero.png') center/cover;
  padding: 64px 0 34px;
  color: #fff;
}

.ax .hero-top{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:48px;align-items:end}
.ax .ax-hero h1{font-size:clamp(44px,7vw,84px);font-weight:800;line-height:.98;color:#fff}
.ax .hero-top p{max-width:560px;margin:18px 0 0;color:#d3dfe3;font-size:17px}
.ax .overview-kicker{display:block;margin-bottom:10px;color:#a27c1c;font-size:10px;font-weight:800;letter-spacing:.14em;text-transform:uppercase}
.ax .overview-hero .overview-kicker,.ax .overview-hero h1 span{color:#f0d484}
.ax .overview-hero .hero-top{align-items:center}
.ax .finder{display:grid;grid-template-columns:1fr 1fr;gap:12px;border-radius:14px;background:#fff;padding:18px;color:var(--ink)}
.ax .finder label,.ax .filters label{display:grid;gap:5px;font-size:12px;font-weight:700}
.ax .finder .btn{grid-column:1/-1}
.ax :is(.finder,.filters) :is(input,select){width:100%;min-width:0;min-height:44px;border:1px solid var(--rule);border-radius:6px;background:#fff;padding:0 10px;color:var(--ink);font-family:inherit;font-size:14px}
.ax .ridge{margin-top:46px}
.ax .ridge-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px}
.ax .ridge-head h2{color:#fff;font-size:20px}
.ax .key{display:flex;align-items:center;gap:7px;font-size:13px;color:#d3dfe3}
.ax .key i{width:12px;height:12px;border-radius:2px;background:var(--brass)}
.ax .ridge-chart{display:flex;gap:4px;height:190px;margin-top:14px;border-bottom:2px solid #ffffff66}
.ax .peak{display:flex;flex:1;min-width:0;align-items:flex-end;border:0;background:transparent;padding:0}
.ax .peak span{display:block;width:100%;min-height:5px;background:#7f9ba6;clip-path:polygon(50% 0,100% 18px,100% 100%,0 100%,0 18px);transition:background .15s}
.ax .peak.now span{background:var(--brass)}
.ax .peak.on{background:#ffffff1a}
.ax .peak.on span{background:#fff}
.ax .ridge-readout{display:flex;align-items:center;gap:22px;padding:16px 0 0}
.ax .metres{min-width:150px;font:800 34px var(--display)}
.ax .ridge-readout div{display:grid;flex:1;gap:3px}
.ax .ridge-readout div span{color:#c5d5da;font-size:14px}
.ax .ridge-note{margin:12px 0 0;color:#a9bfc6;font-size:12px}

.ax .ways,.ax .trips,.ax .reviews,.ax .safety,.ax .faq{padding:60px 0}
.ax .head{display:flex;justify-content:space-between;align-items:end;gap:24px;margin-bottom:26px}
.ax .head h2,.ax .faq h2{font-size:clamp(28px,3.6vw,40px);font-weight:800;line-height:1.1}
.ax .head p{max-width:430px;margin:0;color:var(--text);font-size:14px}
.ax .overview-intro{padding:0 0 42px;background:var(--ice)}
.ax .overview-intro-inner{position:relative;display:grid;grid-template-columns:.8fr 1.2fr;gap:24px;align-items:center;margin-top:-1px;border-radius:16px;background:#fff;padding:26px;box-shadow:0 12px 32px #0b1d3610}
.ax .overview-define h2{max-width:420px;font-size:clamp(26px,3.2vw,38px);font-weight:800;line-height:1.08}
.ax .overview-define p{max-width:440px;margin:13px 0;color:var(--text);font-size:14px}
.ax .overview-define .text-link{color:var(--pine);font-size:13px;font-weight:700;text-decoration:none}
.ax .overview-define .text-link span{margin-left:5px}
.ax .overview-photos{margin:0}
.ax .overview-photos figure{height:210px}
.ax .overview-photos figcaption{font-size:15px}
.ax .overview-quick{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.ax .overview-quick a{position:relative;display:grid;gap:5px;min-height:84px;border:1px solid var(--rule);border-radius:10px;background:#f8fafb;padding:15px 34px 14px 15px;color:var(--ink);text-decoration:none;transition:background .18s,border-color .18s,transform .18s}
.ax .overview-quick a:hover{transform:translateY(-2px);border-color:#b9c9c6;background:#f0f5f3}
.ax .overview-quick b{font:700 14px var(--display)}
.ax .overview-quick span{color:var(--text);font-size:11px;line-height:1.4}
.ax .overview-quick i{position:absolute;top:15px;right:13px;color:var(--pine);font-style:normal}
.ax .overview-featured{padding:52px 0;background:#fff}
.ax .overview-featured .head{align-items:end}
.ax .overview-featured .head>div{max-width:560px}
.ax .overview-featured .head h2{font-size:clamp(28px,3.6vw,40px)}
.ax .overview-featured .head p{max-width:360px}
.ax .ways{background:#fff}
.ax .way-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border:1px solid var(--rule);border-radius:12px;overflow:hidden}
.ax .way{display:flex;flex-direction:column;gap:8px;border:0;border-right:1px solid var(--rule);background:#fff;padding:18px 13px;text-align:left;color:var(--ink)}
.ax .way:last-child{border-right:0}
.ax .way:hover{background:var(--ice)}
.ax .way.active{background:var(--pine);color:#fff}
.ax .way-icon{font-size:28px;line-height:1}
.ax .way b{font:700 15px/1.25 var(--display)}
.ax .way small{flex:1;font-size:12px;line-height:1.5;opacity:.8}
.ax .way em{font-size:12px;font-style:normal;font-weight:700}
.ax .photos{display:grid;grid-template-columns:1.6fr 1fr 1fr;gap:12px;margin-top:22px}
.ax .photos figure{position:relative;height:230px;margin:0;overflow:hidden;border-radius:12px;background:var(--rule)}
.ax .photos img{width:100%;height:100%;object-fit:cover}
.ax .photos figcaption{position:absolute;inset:auto 0 0;background:linear-gradient(transparent,#06111fd9);padding:36px 16px 13px;color:#fff;font:700 18px var(--display)}
.ax .paths{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}
.ax .paths a{display:grid;gap:4px;border-radius:12px;background:var(--ink);padding:18px 20px;color:#fff;text-decoration:none}
.ax .paths a:hover{background:var(--pine)}
.ax .paths b{font:700 18px var(--display)}
.ax .paths span{font-size:14px;color:#cbd8de}

.ax .toolbar{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin-bottom:12px}
.ax .segment{display:flex;flex-wrap:wrap;gap:4px;border-radius:9px;background:#dce6e6;padding:4px}
.ax .segment button,.ax .saved-toggle{min-height:38px;border:0;border-radius:6px;background:transparent;padding:0 15px;color:var(--ink);font-size:13px;font-weight:700}
.ax .segment button.active{background:#fff}
.ax .saved-toggle{background:#fff}
.ax .saved-toggle.active{background:#a94331;color:#fff}
.ax .filters{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;border-radius:12px;background:#fff;padding:16px}
.ax .result-line{display:flex;justify-content:space-between;align-items:center;margin:14px 0;color:var(--text);font-size:14px}
.ax .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
.ax .trip{display:flex;flex-direction:column;overflow:hidden;border-radius:14px;background:#fff}
.ax .trip-photo{position:relative;height:220px;background:var(--rule)}
.ax .trip-photo>a{display:block;width:100%;height:100%}
.ax .trip-photo img{display:block;width:100%;height:100%;object-fit:cover}
.ax .badge{position:absolute;top:12px;left:12px;border-radius:5px;background:#fffffff0;padding:6px 9px;color:#66727e;font-size:11px;font-weight:700}
.ax .badge.good{background:var(--pine);color:#fff}
.ax .photo-actions{position:absolute;top:10px;right:10px;display:flex;gap:6px}
.ax .photo-actions button{width:40px;height:40px;border:0;border-radius:50%;background:#fff;color:var(--ink);font-size:19px}
.ax .photo-actions button.saved{color:#a94331}
.ax .alt-tag{position:absolute;bottom:0;left:0;max-width:92%;border-radius:0 12px 0 0;background:#fff;padding:9px 16px 4px;font:700 14px var(--display)}
.ax .trip-body{display:flex;flex:1;flex-direction:column;padding:14px 18px 16px}
.ax .where{margin:0;color:var(--pine);font-size:13px;font-weight:700}
.ax .trip h3{margin:5px 0 8px;font-size:21px;line-height:1.2}
.ax .summary{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin:0;color:var(--text);font-size:14px}
.ax .grade{display:flex;align-items:center;gap:9px;margin:14px 0;font-size:13px}
.ax .grade>span:last-child{margin-left:auto;color:var(--text)}
.ax .bars{display:flex;align-items:flex-end;gap:3px}
.ax .bars i{width:6px;height:8px;background:var(--rule)}
.ax .bars i:nth-child(2){height:12px}.ax .bars i:nth-child(3){height:16px}
.ax .bars i.fill{background:var(--pine)}
.ax .facts{margin:0 0 14px}
.ax .facts div,.ax .receipt div{display:flex;justify-content:space-between;gap:12px;border-top:1px solid var(--rule);padding:8px 0;font-size:13px}
.ax dt{color:var(--text)}
.ax dd{margin:0;text-align:right;font-weight:700}
.ax .trip-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:auto;border-top:2px solid var(--ink);padding-top:13px}
.ax .price{display:grid}.ax .price strong{font:800 23px var(--display)}.ax .price small{color:var(--text);font-size:12px}
.ax .compare-check{display:flex;align-items:center;gap:7px;margin-top:12px;font-size:13px;cursor:pointer}
.ax .compare-check input,.ax .checklist input{width:18px;height:18px;accent-color:var(--pine)}
.ax .empty{border:2px dashed var(--rule);border-radius:14px;padding:40px 20px;text-align:center}

.ax .reviews{background:#fff}
.ax .review-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.ax .review{border-radius:12px;background:var(--ice);padding:20px}
.ax .review-top{display:flex;justify-content:space-between;align-items:center}
.ax .stars{color:#a97c10;letter-spacing:2px}
.ax .tag{border-radius:5px;background:#fff;padding:4px 8px;font-size:11px;font-weight:700}
.ax .review blockquote{margin:14px 0;font:500 19px/1.45 var(--display)}
.ax .review-photo{width:100%;max-height:190px;object-fit:cover;border-radius:8px}
.ax .author{display:grid;margin:0;font-size:13px}.ax .author span{color:var(--text)}
.ax .safety{background:var(--pine);color:#fff}
.ax .safety .head p{color:#d6e5df}
.ax .safety-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px}
.ax .safety-grid article{border-top:3px solid var(--brass);padding-top:14px}
.ax .safety-grid h3{font-size:19px}
.ax .safety-grid p{margin:8px 0 0;color:#d6e5df;font-size:14px}
.ax .safety-note{margin:28px 0 0;border-radius:8px;background:#ffffff14;padding:15px 18px;font-size:14px}
.ax .faq-wrap{display:grid;grid-template-columns:1fr 2fr;gap:40px;align-items:start}
.ax .faq details{border-bottom:1px solid var(--rule)}
.ax .faq summary{padding:16px 0;font:700 17px var(--display)}
.ax .faq details p{margin:0 0 16px;color:var(--text)}

.ax .compare-tray{position:fixed;z-index:25;bottom:16px;left:50%;transform:translateX(-50%);display:flex;align-items:center;justify-content:center;gap:12px;width:max-content;max-width:calc(100vw - 24px);border-radius:12px;background:var(--ink);padding:10px 12px 10px 18px;color:#fff;box-shadow:0 14px 40px #06111f55;font-size:14px}
.ax .overlay{position:fixed;z-index:1000;inset:0;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;background:#06111fcc;padding:14px}
.ax .sheet{position:relative;width:min(1120px,100%);max-height:94vh;overflow:auto;border-radius:16px;background:var(--ice)}
.ax .close{position:absolute;z-index:3;top:14px;right:14px;width:42px;height:42px;border:0;border-radius:50%;background:#fff;color:var(--ink);font-size:26px;box-shadow:0 3px 12px #0003}
.ax .compare-sheet{padding:26px}
.ax .table-scroll{overflow-x:auto;margin-top:18px}
.ax table{width:100%;min-width:580px;border-collapse:collapse;table-layout:fixed;background:#fff}
.ax th,.ax td{border:1px solid var(--rule);padding:11px;text-align:left;vertical-align:top;font-size:13px}
.ax .label-col{width:150px}
.ax thead th{font:700 15px/1.3 var(--display)}
.ax thead img{display:block;width:100%;height:110px;margin-bottom:9px;object-fit:cover;border-radius:6px}
.ax .detail-hero{position:relative;height:clamp(240px,34vw,370px)}
.ax .detail-hero img{width:100%;height:100%;object-fit:cover}
.ax .detail-title{position:absolute;inset:auto 0 0;background:linear-gradient(transparent,#06111fe6);padding:60px 26px 18px;color:#fff}
.ax .detail-title p{margin:0;font-size:14px}
.ax .detail-title h2{font-size:clamp(26px,4vw,42px);line-height:1.08;color:#fff}
.ax .thumbs{display:flex;align-items:center;gap:8px;background:var(--ink);padding:10px 26px}
.ax .thumbs button{width:76px;height:50px;overflow:hidden;border:2px solid transparent;border-radius:6px;padding:0;background:none}
.ax .thumbs button.active{border-color:var(--brass)}
.ax .thumbs img{width:100%;height:100%;object-fit:cover}
.ax .jump{display:none;margin-left:auto}
.ax .detail-layout{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:24px;align-items:start;padding:24px 26px 28px}
.ax .stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;margin:0;overflow:hidden;border-radius:10px;background:var(--rule)}
.ax .stats div{background:#fff;padding:12px}.ax .stats dt{font-size:12px}.ax .stats dd{margin-top:4px;text-align:left;font:700 15px/1.3 var(--display)}
.ax .season{margin-top:14px;border-radius:10px;background:#fff;padding:15px}
.ax .season h4{font-size:15px}
.ax .season ol{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:3px;margin:11px 0 8px;padding:0;list-style:none}
.ax .season li{border-radius:4px;background:var(--ice);padding:9px 0;text-align:center;font-size:11px;color:#66727e}
.ax .season li.good{background:var(--pine);color:#fff;font-weight:700}
.ax .season li.today{outline:3px solid var(--brass);outline-offset:-1px}
.ax .season small,.ax .hint{color:var(--text);font-size:12px}
.ax .tabs{display:flex;gap:4px;margin:22px 0 4px;border-bottom:2px solid var(--rule)}
.ax .tabs button{margin-bottom:-2px;border:0;border-bottom:3px solid transparent;background:none;padding:12px 14px;color:var(--text);font-size:14px;font-weight:700}
.ax .tabs button.active{border-bottom-color:var(--ink);color:var(--ink)}
.ax .panel h3{margin:20px 0 9px;font-size:21px}
.ax .panel>p{color:var(--text)}
.ax .history{border-radius:12px;background:var(--ink);padding:2px 20px 8px;color:#e1eaee}.ax .history h3{color:#fff}
.ax .cards{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.ax .cards article,.ax .emergency{border-radius:10px;background:#fff;padding:15px}
.ax .cards p,.ax .emergency p{margin:6px 0 0;font-size:14px}
.ax .route{margin:0;padding:0 0 0 6px;list-style:none}
.ax .route li{position:relative;display:grid;gap:3px;border-left:2px dashed var(--pine);padding:0 0 18px 22px;font-size:14px}
.ax .route li:before{content:'';position:absolute;left:-7px;top:3px;width:12px;height:12px;border-radius:50%;background:var(--pine)}
.ax .route li:last-child{border-color:transparent}.ax .route li:last-child:before{background:var(--brass)}
.ax .route span{color:var(--text);line-height:1.55}
.ax .packed{margin:0 0 6px;font-size:13px}
.ax progress{width:100%;height:8px;accent-color:var(--pine)}
.ax .checklist{display:grid;gap:6px;padding:0;list-style:none}
.ax .checklist label{display:flex;gap:11px;align-items:center;border-radius:8px;background:#fff;padding:11px 13px;font-size:14px;cursor:pointer}
.ax .checklist input:checked+span{text-decoration:line-through;color:#66727e}
.ax .emergency{border-left:4px solid #a94331}
.ax .panel .review{margin-bottom:10px;background:#fff}
.ax .rating{display:flex;gap:4px;margin-bottom:10px}
.ax .rating button{border:0;background:none;padding:0 3px;color:#b9c3c9;font-size:28px}.ax .rating button.active{color:#a97c10}
.ax .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ax .field{display:grid;gap:5px;margin:0 0 10px;font-size:13px;font-weight:700}
.ax .field :is(input,textarea){box-sizing:border-box;width:100%;min-width:0;min-height:44px;border:1px solid var(--rule);border-radius:6px;background:#fff;padding:9px 10px;font-family:inherit;font-size:14px;color:var(--ink)}
.ax .booking{position:sticky;top:14px;border-top:5px solid var(--brass);border-radius:12px;background:#fff;padding:20px}
.ax .booking h3{font-size:22px}
.ax .price-line{margin:8px 0 14px;color:var(--text)}.ax .price-line strong{color:var(--ink);font:800 28px var(--display)}
.ax .quick-dates{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.ax .quick-dates button{border:1px solid var(--rule);border-radius:6px;background:#fff;padding:8px 10px;color:var(--ink);font-size:12px}
.ax .quick-dates button.active{border-color:var(--ink);background:var(--ink);color:#fff}
.ax .warning{margin:0 0 12px;border-radius:7px;background:#fff1cf;padding:10px;font-size:13px}
.ax .receipt{margin:4px 0 8px}
.ax .receipt .saving :is(dt,dd){color:var(--pine)}
.ax .receipt .total{border-top:2px solid var(--ink)}.ax .receipt .total dd{font:800 22px var(--display)}
.ax .full{width:100%}
.ax .notice{color:var(--pine);font-size:13px}
.ax .toast{position:fixed;z-index:1100;right:20px;bottom:20px;max-width:min(440px,calc(100vw - 40px));border-radius:9px;background:var(--ink);padding:14px 18px;color:#fff;font-size:13px;overflow-wrap:anywhere}
@media(max-width:1050px){.ax .way-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;background:var(--rule)}.ax .way{border:0}.ax .filters{grid-template-columns:repeat(3,minmax(0,1fr))}.ax .safety-grid{grid-template-columns:1fr 1fr}.ax .overview-quick{grid-template-columns:1fr 1fr}}
@media(max-width:900px){.ax .hero-top,.ax .faq-wrap,.ax .overview-intro-inner{grid-template-columns:minmax(0,1fr);gap:26px}.ax .grid,.ax .review-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ax .detail-layout{grid-template-columns:minmax(0,1fr)}.ax .booking{position:static}.ax .jump{display:inline-flex}.ax .overview-quick{grid-column:auto}}
@media(max-width:650px){.ax .ax-hero{padding-top:40px}.ax .head{flex-direction:column;align-items:start;gap:8px}.ax .finder,.ax .grid,.ax .review-grid,.ax .safety-grid,.ax .paths,.ax .two,.ax .cards{grid-template-columns:minmax(0,1fr)}.ax .filters{grid-template-columns:repeat(2,minmax(0,1fr))}.ax .way-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ax .photos{grid-template-columns:1fr 1fr}.ax .photos figure{height:140px}.ax .photos figure:first-child{grid-column:1/-1;height:190px}.ax .overview-intro-inner{padding:17px}.ax .overview-photos{grid-template-columns:1fr 1fr}.ax .overview-photos figure{height:140px}.ax .overview-photos figure:first-child{grid-column:auto;height:140px}.ax .overview-quick{gap:7px}.ax .overview-quick a{min-height:84px;padding:12px 26px 12px 11px}.ax .overview-quick b{font-size:12px}.ax .overview-quick span{font-size:10px}.ax .overview-featured{padding:38px 0}.ax .ridge-chart{gap:2px;height:150px}.ax .peak span{clip-path:none}.ax .ridge-readout{flex-wrap:wrap;gap:10px}.ax .ridge-readout div{flex-basis:100%}.ax .overlay{padding:6px}.ax .detail-layout{padding:16px}.ax .thumbs{padding:10px 16px;flex-wrap:wrap}.ax .thumbs button{width:58px;height:42px}.ax .stats{grid-template-columns:1fr 1fr}.ax .season ol{grid-template-columns:repeat(6,minmax(0,1fr))}.ax .compare-tray{flex-wrap:wrap}}

.ax .subnav{position:sticky;top:0;z-index:30;background:var(--ink);color:#fff;box-shadow:0 2px 14px #06111f40}
.ax .subnav .container{display:flex;align-items:center;gap:6px;overflow-x:auto;padding-block:8px;scrollbar-width:none;-ms-overflow-style:none}
.ax .subnav .container::-webkit-scrollbar{display:none}
.ax .subnav a{display:inline-flex;flex:0 0 auto;align-items:center;gap:6px;white-space:nowrap;border-radius:6px;padding:10px 14px;color:#cbd8de;font-size:14px;font-weight:700;text-decoration:none}
.ax .subnav a:hover{background:#ffffff1a;color:#fff}
.ax .subnav a.active{background:var(--brass);color:var(--ink)}
.ax .subnav .count{border-radius:10px;background:#ffffff26;padding:1px 7px;font-size:11px}
.ax .subnav a.active .count{background:#0b1d3622}
.ax .subnav .spacer{flex:1}
.ax .page-head{background:linear-gradient(180deg,#0b1d36f2,#153b3af5);padding:44px 0 34px;color:#fff}
.ax .page-head h1{font-size:clamp(34px,5vw,56px);font-weight:800;line-height:1.02;color:#fff}
.ax .page-head p{max-width:620px;margin:12px 0 0;color:#d3dfe3;font-size:16px}
.ax .crumbs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px;padding:0;list-style:none;font-size:13px;color:#a9bfc6}
.ax .crumbs a{color:#d3dfe3}
.ax .crumbs li+li:before{content:'/';margin-right:8px;opacity:.6}
.ax .page{padding:36px 0 64px}
.ax .page.tight{padding-top:24px}
.ax .hub-links{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:22px}
.ax .hub-links a{display:grid;gap:4px;border-radius:12px;background:#fff;padding:18px 20px;color:var(--ink);text-decoration:none;border-top:4px solid var(--brass)}
.ax .hub-links a:hover{background:var(--ice)}
.ax .hub-links b{font:700 18px var(--display)}
.ax .hub-links span{color:var(--text);font-size:14px}
.ax .featured{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
.ax .more-row{display:flex;justify-content:center;margin-top:26px}
.ax .detail-page .detail-hero{border-radius:16px;overflow:hidden}
.ax .detail-page .thumbs{border-radius:0 0 16px 16px;margin-bottom:6px}
.ax .detail-page .detail-layout{padding:24px 0 0}
.ax .detail-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.ax .detail-actions .btn{min-height:40px}
.ax .btn-line{border:2px solid var(--ink);background:transparent;color:var(--ink)}
.ax .btn-line.on{background:#a94331;border-color:#a94331;color:#fff}
.ax .tabs a{margin-bottom:-2px;border-bottom:3px solid transparent;padding:12px 14px;color:var(--text);font-size:14px;font-weight:700;text-decoration:none}
.ax .tabs a.active{border-bottom-color:var(--ink);color:var(--ink)}
.ax .related{margin-top:44px}
.ax .related h2{font-size:26px;margin-bottom:16px}
.ax .book-grid{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:28px;align-items:start}
.ax .book-grid .booking{position:sticky;top:70px}
.ax .book-summary{overflow:hidden;border-radius:14px;background:#fff}
.ax .book-summary img{width:100%;height:220px;object-fit:cover}
.ax .book-summary div{padding:16px 18px}
.ax .book-summary h2{font-size:24px}
.ax .steps{display:flex;gap:8px;margin:0 0 22px;padding:0;list-style:none;font-size:13px;font-weight:700}
.ax .steps li{flex:1;border-top:4px solid var(--rule);padding-top:8px;color:var(--text)}
.ax .steps li.done{border-color:var(--pine);color:var(--ink)}
.ax .compare-page table{min-width:640px}
.ax .compare-empty,.ax .state-card{border:2px dashed var(--rule);border-radius:14px;background:#fff;padding:44px 22px;text-align:center}
.ax .state-card p{margin:8px auto 18px;max-width:460px;color:var(--text)}
.ax .not-found{max-width:520px;margin:40px auto;text-align:center}
.ax .tray-hold{height:76px}
.ax .saved-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:18px}
.ax .reviews-page .review-filter{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:18px}
.ax .reviews-page .review-filter button{border:1px solid var(--rule);border-radius:999px;background:#fff;padding:8px 14px;color:var(--ink);font-size:13px;font-weight:700}
.ax .reviews-page .review-filter button.active{border-color:var(--ink);background:var(--ink);color:#fff}
.ax .safety-page .safety-grid article{border-top-color:var(--brass)}
.ax .page .safety{border-radius:16px;padding:32px 28px}
@media(max-width:1050px){.ax .hub-links{grid-template-columns:1fr 1fr}.ax .featured{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:900px){.ax .book-grid{grid-template-columns:minmax(0,1fr)}.ax .book-grid .booking{position:static}}
@media(max-width:650px){.ax .hub-links,.ax .featured{grid-template-columns:minmax(0,1fr)}.ax .page-head{padding:30px 0 24px}.ax .steps{font-size:12px}}

@media(prefers-reduced-motion:reduce){.ax *{transition:none!important}}
`;


// ============================================================
// TRIP CARD
// ============================================================
/** One trip card. Styling comes from the shared `.ax` stylesheet loaded by the shell. */
@Component({
  standalone: true,
  selector: 'app-trip-card',
  imports: [CommonModule, RouterLink],
  template: `
    <article class="trip">
      <div class="trip-photo">
        <a [routerLink]="store.tripLink(place)" [attr.aria-label]="'Open ' + place.name">
          <img [src]="place.gallery[0].src" [alt]="place.gallery[0].alt" loading="lazy">
        </a>
        <span class="badge" [class.good]="store.inSeason(place, store.focusMonth())">{{ store.inSeason(place, store.focusMonth()) ? 'Good in ' + store.months[store.focusMonth()] : 'Off season in ' + store.months[store.focusMonth()] }}</span>
        <div class="photo-actions">
          <button type="button" [class.saved]="store.isWishlisted(place)" (click)="store.toggleWishlist(place)" [attr.aria-label]="(store.isWishlisted(place) ? 'Remove ' : 'Save ') + place.name">{{ store.isWishlisted(place) ? '♥' : '♡' }}</button>
          <button type="button" (click)="store.shareAdventure(place)" [attr.aria-label]="'Share ' + place.name">↗</button>
        </div>
        <span class="alt-tag">{{ place.altitude }}</span>
      </div>
      <div class="trip-body">
        <p class="where">{{ place.region }}, {{ place.country || 'India' }}</p>
        <h3><a [routerLink]="store.tripLink(place)" style="color:inherit;text-decoration:none">{{ place.name }}</a></h3>
        <p class="summary">{{ store.paragraphs(place.brief)[0] }}</p>
        <div class="grade">
          <span class="bars" aria-hidden="true"><i *ngFor="let n of [1,2,3]" [class.fill]="n <= store.gradeLevel(place)"></i></span>
          <b>{{ place.difficulty }}</b><span>{{ store.fitnessLevel(place) }} fitness</span>
        </div>
        <dl class="facts">
          <div><dt>Duration</dt><dd>{{ place.duration }}</dd></div>
          <div><dt>Best season</dt><dd>{{ place.bestSeason }}</dd></div>
          <div><dt>Guide</dt><dd>{{ store.guideInfo(place) }}</dd></div>
        </dl>
        <div class="trip-foot">
          <div class="price"><strong>₹{{ place.price | number }}</strong><small>per person</small></div>
          <a class="btn btn-gold" [routerLink]="store.tripLink(place)">View trip</a>
        </div>
        <label class="compare-check" *ngIf="showCompare"><input type="checkbox" [checked]="store.isCompared(place)" [disabled]="!store.isCompared(place) && store.compareNames().length >= 3" (change)="store.toggleCompare(place)"> Compare</label>
      </div>
    </article>
  `
})
export class TripCardComponent {
  readonly store = inject(AdventuresStore);
  @Input({ required: true }) place!: AdventurePlace;
  @Input() showCompare = true;
}


// ============================================================
// SHELL (sub-nav + outlet)
// ============================================================
/**
 * Layout for every /adventure/* page: shared sub-navigation, the page outlet,
 * the compare tray and the share toast. Styles are unencapsulated (all scoped
 * under `.ax`) so every child page can use the same design tokens.
 */
@Component({
  standalone: true,
  selector: 'app-adventures-shell',
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="ax">
      <nav class="subnav" aria-label="Adventure sections">
        <div class="container">
          <a routerLink="/adventure" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Advanture Overview</a>
          <a routerLink="/adventure/trips" routerLinkActive="active">All trips</a>
          <a routerLink="/adventure/compare" routerLinkActive="active">Compare <span class="count">{{ store.compareNames().length }}</span></a>
          <a routerLink="/adventure/reviews" routerLinkActive="active">Reviews</a>
          <a routerLink="/adventure/safety" routerLinkActive="active">Safety &amp; FAQ</a>
          <span class="spacer"></span>
          <!-- <a routerLink="/adventure/treks">Guided treks</a> -->
          <!-- <a routerLink="/adventure/water-wildlife">Water &amp; wildlife</a> -->
        </div>
      </nav>

      <router-outlet></router-outlet>

      <div class="compare-tray" *ngIf="store.compareNames().length && !onComparePage">
        <span><b>{{ store.compareNames().length }} of 3</b> selected to compare</span>
        <button type="button" class="link" (click)="store.compareNames.set([])">Clear</button>
        <a class="btn btn-gold" [routerLink]="store.compareNames().length < 2 ? null : '/adventure/compare'" [attr.aria-disabled]="store.compareNames().length < 2">
          {{ store.compareNames().length < 2 ? 'Pick one more' : 'Compare trips' }}
        </a>
      </div>

      <div class="toast" *ngIf="store.shareFeedback()" role="status" aria-live="polite">{{ store.shareFeedback() }}</div>
      <div class="toast" *ngIf="store.storageNotice()" role="status" aria-live="polite">{{ store.storageNotice() }}</div>
    </div>
  `,
  styles: [AX_FONT_IMPORT + AX_STYLES]
})
export class AdventuresShellComponent {
  readonly store = inject(AdventuresStore);
  private readonly router = inject(Router);
  onComparePage = this.router.url.startsWith('/adventure/compare');

  constructor() {
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe((event) => {
      this.onComparePage = (event as NavigationEnd).urlAfterRedirects.startsWith('/adventure/compare');
      // Each new page starts at the top, like a normal site.
      window.scrollTo({ top: 0 });
    });
  }
}


// ============================================================
// PAGE: hub
// ============================================================
/** /adventure — the landing page. Everything deeper lives on its own page. */
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TripCardComponent],
  template: `
    <header class="ax-hero overview-hero">
      <div class="container">
        <div class="hero-top">
          <div>
            <span class="overview-kicker">Kenkeen Adventures</span>
            <h1>Find your next<br><span>great escape.</span></h1>
            <p>Guided treks, wildlife, water and heritage experiences, thoughtfully planned across India and beyond.</p>
          </div>
          <form class="finder" (submit)="$event.preventDefault(); search()">
            <label>Where or what<input type="search" name="query" [(ngModel)]="store.query" placeholder="Try Spiti, rafting or temple"></label>
            <label>When are you going?
              <select name="month" [(ngModel)]="store.month">
                <option value="Any">Any month</option>
                <option *ngFor="let name of store.months; let i = index" [value]="'' + i">{{ name }}</option>
              </select>
            </label>
            <button class="btn btn-gold" type="submit">Show {{ store.filteredPlaces().length }} trips</button>
          </form>
        </div>

        <!-- <section class="ridge" aria-label="Trips arranged by highest elevation">
          <div class="ridge-head">
            <h2>Every trip, by highest point</h2>
            <span class="key"><i></i> Best season includes {{ store.months[store.currentMonth] }}</span>
          </div>
          <div class="ridge-chart">
            <button type="button" class="peak" *ngFor="let place of store.ridgePlaces" [class.now]="store.inSeason(place, store.currentMonth)" [class.on]="store.peak().name === place.name" (mouseenter)="store.peak.set(place)" (focus)="store.peak.set(place)" (click)="store.peak.set(place)" [attr.aria-label]="place.name + ', ' + place.altitude">
              <span [style.height.%]="store.peakHeight(place)"></span>
            </button>
          </div>
          <div class="ridge-readout">
            <strong class="metres">{{ store.elevation(store.peak()) | number }} m</strong>
            <div><b>{{ store.peak().name }}</b><span>{{ store.peak().region }}, {{ store.peak().country || 'India' }}. {{ store.peak().duration }}, from ₹{{ store.peak().price | number }}</span></div>
            <a class="btn btn-light" [routerLink]="store.tripLink(store.peak())">View this trip</a>
          </div>
          <p class="ridge-note">Select a bar to preview a trip. Balloon flight height and bungee drop are not ground elevations, so those trips appear only on the All trips page.</p>
        </section> -->
      </div>
    </header>

    <!-- <section class="trips">
      <div class="container">
        <div class="head"><h2>All {{ store.places.length }} adventure trips</h2><p>Explore every trip in one place. Prices and entry rules are previews.</p></div>
        <div class="featured">
          <app-trip-card *ngFor="let place of store.places; trackBy: store.trackByName" [place]="place" [showCompare]="false"></app-trip-card>
        </div>
        <div class="hub-links" aria-label="More adventure pages">
          <a routerLink="/adventure/compare"><b>Compare trips</b><span>Put up to three side by side.</span></a>
          <a routerLink="/adventure/reviews"><b>Notes from the trail</b><span>Read what guests said.</span></a>
          <a routerLink="/adventure/safety"><b>Safety and FAQ</b><span>Know before you book.</span></a>
        </div>
      </div>
    </section> -->

    <section class="overview-intro">
      <div class="container overview-intro-inner">
        <article class="overview-define">
          <span class="overview-kicker">Go beyond the usual</span>
          <h2>Adventure, shaped around you.</h2>
          <p>Step into the outdoors with experiences that bring together local guides, considered itineraries and the right preparation for every trail, river and landscape.</p>
          <a class="text-link" routerLink="/adventure/safety">Plan with confidence <span aria-hidden="true">→</span></a>
        </article>
        <div class="photos overview-photos" aria-label="Adventure inspiration gallery">
          <figure *ngFor="let photo of gallery">
            <img [src]="photo.src" [alt]="photo.alt" loading="lazy">
            <figcaption>{{ photo.caption }}</figcaption>
          </figure>
        </div>
        <nav class="overview-quick" aria-label="Explore adventure experiences">
          <a routerLink="/adventure/trips"><b>All trips</b><span>Browse every experience</span><i aria-hidden="true">↗</i></a>
          <!-- <a routerLink="/adventure/treks"><b>Guided treks</b><span>Find a trail and plan a hike</span><i aria-hidden="true">↗</i></a>
          <a routerLink="/adventure/water-wildlife"><b>Water &amp; wildlife</b><span>Explore outdoors responsibly</span><i aria-hidden="true">↗</i></a> -->
          <a routerLink="/adventure/safety"><b>Safety guide</b><span>Know before you go</span><i aria-hidden="true">↗</i></a>
        </nav>
      </div>
    </section>

  

    <section class="ways">
      <div class="container">
        <div class="head"><h2>Choose your kind of thrill</h2><p>An adventure tour pairs active exploration with local knowledge and careful safety planning.</p></div>
        <div class="way-grid">
          <button type="button" class="way" *ngFor="let way of ways" (click)="browseWay(way.name)">
            <span class="way-icon" aria-hidden="true">{{ way.icon }}</span>
            <b>{{ way.name }}</b>
            <small>{{ way.activities }}</small>
            <em>{{ store.wayCount(way.name) }} trips</em>
          </button>
        </div>
        <nav class="paths" aria-label="More adventure pages">
          <a routerLink="/adventure/trips"><b>Explore all trips</b><span>Compare destinations, difficulty and trip details.</span></a>
          <a routerLink="/adventure/safety"><b>Prepare with confidence</b><span>Review safety guidance and common questions.</span></a>
        </nav>
      </div>
    </section>
  <section class="overview-featured">
      <div class="container">
        <div class="head"><div><span class="overview-kicker">A few places to begin</span><h2>Featured adventures</h2></div><p>Find an experience that fits your pace, then explore the full trip details.</p></div>
        <div class="featured">
          <app-trip-card *ngFor="let place of featured" [place]="place" [showCompare]="false"></app-trip-card>
        </div>
      </div>
    </section>
  `
})
export class AdventuresHubPage {
  readonly store = inject(AdventuresStore);
  private readonly router = inject(Router);
  readonly ways = adventureWays;
  readonly gallery = inspirationGallery;
  readonly featured = this.store.places.slice(0, 3);

  search(): void {
    this.router.navigate(['/adventure/trips']);
  }

  browseWay(name: string): void {
    this.store.resetFilters();
    this.store.category = name;
    this.router.navigate(['/adventure/trips']);
  }
}


// ============================================================
// PAGE: all trips
// ============================================================
/** /adventure/trips — search, filter and sort every trip. */
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TripCardComponent],
  template: `
    <header class="page-head">
      <div class="container">
        <ol class="crumbs"><li><a routerLink="/adventure">Adventures</a></li><li aria-current="page">All trips</li></ol>
        <h1>Find your next story</h1>
        <p>Trip prices and entry rules are previews. Confirm current details with official sources before travel.</p>
      </div>
    </header>

    <section class="page trips tight">
      <div class="container">
        <div class="toolbar">
          <div class="segment" role="group" aria-label="Choose destination scope">
            <button *ngFor="let scope of scopes" type="button" [class.active]="store.destinationScope === scope.value" [attr.aria-pressed]="store.destinationScope === scope.value" (click)="store.setDestinationScope(scope.value)">{{ scope.label }}</button>
          </div>
          <button type="button" class="saved-toggle" [class.active]="store.savedOnly" [attr.aria-pressed]="store.savedOnly" (click)="store.savedOnly = !store.savedOnly">♥ Saved only ({{ store.wishlistedPlaces().length }})</button>
        </div>

        <div class="segment" style="margin-bottom:12px" role="group" aria-label="Kind of adventure">
          <button type="button" [class.active]="store.category === 'All'" [attr.aria-pressed]="store.category === 'All'" (click)="store.category = 'All'">Every kind</button>
          <button type="button" *ngFor="let way of ways" [class.active]="store.category === way.name" [attr.aria-pressed]="store.category === way.name" (click)="store.category = way.name">{{ way.icon }} {{ way.name.replace(' Adventures', '') }} ({{ store.wayCount(way.name) }})</button>
        </div>

        <div class="filters">
          <label>Where or what<input type="search" [(ngModel)]="store.query" name="query" placeholder="Spiti, rafting…"></label>
          <label>When
            <select [(ngModel)]="store.month" name="month"><option value="Any">Any month</option><option *ngFor="let name of store.months; let i = index" [value]="'' + i">{{ name }}</option></select>
          </label>
          <label>State or region
            <select [(ngModel)]="store.location" name="location"><option value="All">All</option><option *ngFor="let region of store.availableRegions()" [value]="region">{{ region }}</option></select>
          </label>
          <label>Difficulty
            <select [(ngModel)]="store.difficulty" name="difficulty"><option value="All">All levels</option><option>Easy</option><option>Moderate</option><option>Challenging</option></select>
          </label>
          <label>Fitness
            <select [(ngModel)]="store.fitness" name="fitness"><option value="Any">Any</option><option>Low</option><option>Moderate</option><option>High</option></select>
          </label>
          <label>Duration
            <select [(ngModel)]="store.duration" name="duration"><option value="Any">Any</option><option value="short">1–2 days</option><option value="long">3+ days</option></select>
          </label>
          <label>Budget per person
            <select [(ngModel)]="store.budget" name="budget"><option value="Any">Any</option><option value="under">Under ₹5,000</option><option value="over">₹5,000 and above</option></select>
          </label>
          <label>Sort by
            <select [(ngModel)]="store.sortBy" name="sortBy"><option value="featured">Featured</option><option value="priceLow">Price: low to high</option><option value="priceHigh">Price: high to low</option><option value="altitude">Highest first</option><option value="shortest">Shortest first</option></select>
          </label>
        </div>

        <div class="result-line">
          <span role="status"><b>{{ store.filteredPlaces().length }}</b> of {{ store.places.length }} trips</span>
          <button type="button" class="link" *ngIf="store.hasFilters()" (click)="store.resetFilters()">Clear all filters</button>
        </div>

        <div class="grid">
          <app-trip-card *ngFor="let place of store.filteredPlaces(); trackBy: store.trackByName" [place]="place"></app-trip-card>
        </div>

        <div class="empty" *ngIf="store.filteredPlaces().length === 0">
          <h3>No trips match these filters</h3>
          <p>Try another month or region, or start over.</p>
          <button type="button" class="btn btn-gold" (click)="store.resetFilters()">Clear all filters</button>
        </div>
        <div class="tray-hold" *ngIf="store.compareNames().length"></div>
      </div>
    </section>
  `
})
export class AdventuresTripsPage {
  readonly store = inject(AdventuresStore);
  readonly ways = adventureWays;
  readonly scopes = destinationScopes;
}


// ============================================================
// PAGE: trip detail (overview / plan / reviews)
// ============================================================
/**
 * /adventure/trips/:slug            → overview
 * /adventure/trips/:slug/plan       → getting there + packing
 * /adventure/trips/:slug/reviews    → reviews
 * (the tab comes from route data, so each tab is a real, shareable URL)
 */
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TripCardComponent],
  template: `
    <ng-container *ngIf="place() as place; else missing">
      <header class="page-head">
        <div class="container">
          <ol class="crumbs">
            <li><a routerLink="/adventure">Adventures</a></li>
            <li><a routerLink="/adventure/trips">All trips</a></li>
            <li aria-current="page">{{ place.name }}</li>
          </ol>
          <h1>{{ place.name }}</h1>
          <p>{{ place.category }} in {{ place.region }}, {{ place.country || 'India' }}</p>
          <div class="detail-actions">
            <a class="btn btn-gold" [routerLink]="store.bookLink(place)">Book from ₹{{ place.price | number }}</a>
            <button type="button" class="btn btn-line" style="color:#fff;border-color:#fff" [class.on]="store.isWishlisted(place)" (click)="store.toggleWishlist(place)">{{ store.isWishlisted(place) ? '♥ Saved' : '♡ Save' }}</button>
            <button type="button" class="btn btn-line" style="color:#fff;border-color:#fff" (click)="store.shareAdventure(place)">↗ Share</button>
            <button type="button" class="btn btn-line" style="color:#fff;border-color:#fff" [disabled]="!store.isCompared(place) && store.compareNames().length >= 3" (click)="store.toggleCompare(place)">{{ store.isCompared(place) ? '✓ In compare' : '+ Compare' }}</button>
          </div>
        </div>
      </header>

      <section class="page tight detail-page">
        <div class="container">
          <div class="detail-hero">
            <img [src]="place.gallery[activeImage()].src" [alt]="place.gallery[activeImage()].alt">
          </div>
          <div class="thumbs" aria-label="Destination photo gallery">
            <button type="button" *ngFor="let photo of place.gallery; let i = index" [class.active]="activeImage() === i" (click)="activeImage.set(i)" [attr.aria-label]="'Show photo ' + (i + 1) + ' of ' + place.name"><img [src]="photo.src" [alt]="photo.alt" loading="lazy"></button>
            <a class="btn btn-gold jump" [routerLink]="store.bookLink(place)">Go to booking</a>
          </div>

          <div class="detail-layout">
            <div class="info">
              <dl class="stats">
                <div><dt>Altitude</dt><dd>{{ place.altitude }}</dd></div>
                <div><dt>Duration</dt><dd>{{ place.duration }}</dd></div>
                <div><dt>Difficulty</dt><dd>{{ place.difficulty }}</dd></div>
                <div><dt>Fitness</dt><dd>{{ store.fitnessLevel(place) }}</dd></div>
              </dl>

              <div class="season">
                <h4>Best season: {{ place.bestSeason }}</h4>
                <ol><li *ngFor="let name of store.months; let i = index" [class.good]="store.inSeason(place, i)" [class.today]="i === store.currentMonth" [attr.aria-label]="name + (store.inSeason(place, i) ? ', recommended' : ', not recommended')">{{ name.slice(0, 3) }}</li></ol>
                <small>Green months are recommended. The outlined month is the current one.</small>
              </div>

              <nav class="tabs" aria-label="Trip information">
                <a [routerLink]="store.tripLink(place)" [class.active]="tab() === 'overview'" [attr.aria-current]="tab() === 'overview' ? 'page' : null">Overview</a>
                <a [routerLink]="[ '/adventure', 'trips', store.slugOf(place), 'plan' ]" [class.active]="tab() === 'plan'" [attr.aria-current]="tab() === 'plan' ? 'page' : null">Plan and pack</a>
                <a [routerLink]="[ '/adventure', 'trips', store.slugOf(place), 'reviews' ]" [class.active]="tab() === 'reviews'" [attr.aria-current]="tab() === 'reviews' ? 'page' : null">Reviews ({{ store.reviewsFor(place).length }})</a>
              </nav>

              <div *ngIf="tab() === 'overview'" class="panel">
                <h3>What makes this place special</h3>
                <p *ngFor="let paragraph of store.paragraphs(place.brief)">{{ paragraph }}</p>
                <div class="history"><h3>History of the place</h3><p>{{ place.history }}</p></div>
                <div class="cards">
                  <article><h4>Guide</h4><p>{{ store.guideInfo(place) }}</p></article>
                  <article><h4>Meals</h4><p>{{ store.mealInfo(place) }}</p></article>
                </div>
              </div>

              <div *ngIf="tab() === 'plan'" class="panel">
                <h3>Getting there</h3>
                <ol class="route">
                  <li><b>Nearest airport</b><span>{{ place.travelPlanning.howToReach.airport }}</span></li>
                  <li><b>Railway station</b><span>{{ place.travelPlanning.howToReach.railwayStation }}</span></li>
                  <li><b>By road</b><span>{{ place.travelPlanning.howToReach.roadRoute }}</span></li>
                  <li><b>Base camp</b><span>{{ place.travelPlanning.baseCamp }}</span></li>
                </ol>
                <h3>Permits and fitness</h3><p>{{ place.travelPlanning.permitsAndFitness }}</p>
                <h3>Packing checklist</h3>
                <p class="packed">{{ store.packedCount(place) }} of {{ place.travelPlanning.packingEssentials.length }} packed</p>
                <progress [value]="store.packedCount(place)" [max]="place.travelPlanning.packingEssentials.length" aria-label="Packing progress"></progress>
                <ul class="checklist"><li *ngFor="let item of place.travelPlanning.packingEssentials"><label><input type="checkbox" [checked]="store.isPacked(place, item)" (change)="store.togglePacked(place, item)"><span>{{ item }}</span></label></li></ul>
                <div class="emergency"><h4>Safety and emergency</h4><p>Follow the guide’s briefing, activity rules and weather instructions. Emergency contact: <b>{{ place.emergencyContact || '112' }}</b><span *ngIf="(place.country || 'India') !== 'India' && !place.emergencyContact"> (India). Check the local emergency number for {{ place.country }} before you travel.</span></p></div>
              </div>

              <div *ngIf="tab() === 'reviews'" class="panel">
                <h3>Reviews for this trip</h3>
                <p *ngIf="store.reviewsFor(place).length === 0">No reviews yet. Share the first one below.</p>
                <article class="review" *ngFor="let review of store.reviewsFor(place)">
                  <div class="review-top"><span class="stars" role="img" [attr.aria-label]="review.rating + ' out of 5 stars'">{{ '★'.repeat(review.rating) }}{{ '☆'.repeat(5 - review.rating) }}</span><span class="tag">{{ review.createdAt ? 'Guest review' : 'Sample' }}</span></div>
                  <blockquote>“{{ review.comment }}”</blockquote>
                  <img class="review-photo" *ngIf="review.photo" [src]="review.photo" alt="Photo shared by an adventure guest">
                  <p class="author"><span>{{ review.name }}</span></p>
                </article>
                <h3>Leave a review</h3>
                <div class="rating" role="group" aria-label="Choose review rating"><button type="button" *ngFor="let rating of [1,2,3,4,5]" [class.active]="reviewRating >= rating" (click)="reviewRating = rating" [attr.aria-label]="rating + ' stars'">★</button></div>
                <div class="two">
                  <label class="field">Your name<input type="text" [(ngModel)]="reviewName" name="reviewName" maxlength="60" placeholder="Guest name"></label>
                  <label class="field">Photo (under 2 MB)<input type="file" accept="image/*" (change)="onReviewPhotoSelected($event)"><small *ngIf="reviewPhoto()">Photo selected</small></label>
                </div>
                <label class="field">Review<textarea [(ngModel)]="reviewComment" name="reviewComment" rows="3" maxlength="500" placeholder="How was the adventure?"></textarea></label>
                <button class="btn btn-gold" type="button" (click)="submitReview(place)">Post review</button>
                <p class="notice" *ngIf="reviewNotice()" role="status">{{ reviewNotice() }}</p>
              </div>
            </div>

            <aside class="booking">
              <h3>Ready to go?</h3>
              <p class="price-line"><strong>₹{{ place.price | number }}</strong> per person</p>
              <p class="hint">Groups of 5 or more save 10%. Groups of 10 or more save 15%.</p>
              <a class="btn btn-gold full" [routerLink]="store.bookLink(place)">Continue to booking</a>
            </aside>
          </div>

          <section class="related">
            <h2>More trips to consider</h2>
            <div class="featured">
              <app-trip-card *ngFor="let other of store.relatedTo(place)" [place]="other" [showCompare]="false"></app-trip-card>
            </div>
          </section>
        </div>
      </section>
    </ng-container>

    <ng-template #missing>
      <section class="page"><div class="container"><div class="state-card not-found">
        <h2>We couldn’t find that trip</h2>
        <p>The link may be out of date. Browse the full list to find something similar.</p>
        <a class="btn btn-gold" routerLink="/adventure/trips">Browse all trips</a>
      </div></div></section>
    </ng-template>
  `
})
export class AdventuresTripDetailPage {
  readonly store = inject(AdventuresStore);
  private readonly route = inject(ActivatedRoute);

  readonly place = signal<AdventurePlace | undefined>(undefined);
  readonly tab = signal<DetailTab>('overview');
  readonly activeImage = signal(0);
  readonly reviewPhoto = signal('');
  readonly reviewNotice = signal('');

  reviewRating = 5;
  reviewName = '';
  reviewComment = '';

  constructor() {
    combineLatest([this.route.paramMap, this.route.data])
      .pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(([params, data]) => {
        const next = this.store.bySlug(params.get('slug'));
        if (next !== this.place()) {
          this.activeImage.set(0);
          this.reviewNotice.set('');
        }
        this.place.set(next);
        this.tab.set((data['tab'] as DetailTab) || 'overview');
      });
  }

  onReviewPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      this.reviewNotice.set('Please choose a photo smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => this.reviewPhoto.set(String(reader.result));
    reader.readAsDataURL(file);
  }

  submitReview(place: AdventurePlace): void {
    const comment = this.reviewComment.trim();
    if (!comment) {
      this.reviewNotice.set('Please add a short review before posting.');
      return;
    }
    this.store.addReview({
      adventure: place.name,
      rating: this.reviewRating,
      name: this.reviewName.trim() || 'Adventure guest',
      comment,
      photo: this.reviewPhoto() || undefined,
      createdAt: new Date().toISOString()
    });
    this.reviewComment = '';
    this.reviewName = '';
    this.reviewPhoto.set('');
    this.reviewRating = 5;
    this.reviewNotice.set('Thank you. Your guest review has been saved.');
  }
}


// ============================================================
// PAGE: booking
// ============================================================
/** /adventure/trips/:slug/book — traveller details, price summary and hand-off to checkout. */
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <ng-container *ngIf="place() as place; else missing">
      <header class="page-head">
        <div class="container">
          <ol class="crumbs">
            <li><a routerLink="/adventure">Adventures</a></li>
            <li><a routerLink="/adventure/trips">All trips</a></li>
            <li><a [routerLink]="store.tripLink(place)">{{ place.name }}</a></li>
            <li aria-current="page">Book</li>
          </ol>
          <h1>Book this adventure</h1>
          <p>{{ place.name }} · {{ place.duration }} · {{ place.region }}</p>
        </div>
      </header>

      <section class="page tight">
        <div class="container">
          <ol class="steps" aria-label="Booking steps">
            <li class="done">1. Choose trip</li>
            <li class="done">2. Traveller details</li>
            <li>3. Demo checkout</li>
          </ol>

          <div class="book-grid">
            <div class="book-summary">
              <img [src]="place.gallery[0].src" [alt]="place.gallery[0].alt">
              <div>
                <h2>{{ place.name }}</h2>
                <dl class="facts">
                  <div><dt>Duration</dt><dd>{{ place.duration }}</dd></div>
                  <div><dt>Best season</dt><dd>{{ place.bestSeason }}</dd></div>
                  <div><dt>Difficulty</dt><dd>{{ place.difficulty }}</dd></div>
                  <div><dt>Guide</dt><dd>{{ store.guideInfo(place) }}</dd></div>
                  <div><dt>Meals</dt><dd>{{ store.mealInfo(place) }}</dd></div>
                  <div><dt>Base camp</dt><dd>{{ place.travelPlanning.baseCamp }}</dd></div>
                </dl>
                <a class="link" [routerLink]="store.tripLink(place)">← Back to trip details</a>
                <a class="link" [routerLink]="['/adventure','trips',store.slugOf(place),'plan']">Plan and pack</a>
              </div>
            </div>

            <aside class="booking">
              <h3>Your details</h3>
              <p class="price-line"><strong>₹{{ place.price | number }}</strong> per person</p>
              <div class="quick-dates" role="group" aria-label="Quick date picks">
                <button type="button" *ngFor="let date of store.suggestedDates()" [class.active]="travelDate === date.value" (click)="travelDate = date.value">{{ date.label }}</button>
              </div>
              <p class="warning" *ngIf="dateOutOfSeason(place)" role="status">This date is outside the best season ({{ place.bestSeason }}). Check conditions before booking.</p>
              <form #form="ngForm" (ngSubmit)="book(place, form)">
                <label class="field">Travel date<input type="date" name="travelDate" [(ngModel)]="travelDate" [min]="store.minDate" required></label>
                <label class="field">Number of travelers<input type="number" name="travelers" [(ngModel)]="travelers" min="1" max="12" step="1" required></label>
                <label class="field">Full name<input type="text" name="fullName" [(ngModel)]="fullName" autocomplete="name" maxlength="100" required></label>
                <label class="field">Phone number<input type="tel" name="phone" [(ngModel)]="phone" autocomplete="tel" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="10-digit mobile number" required></label>
                <label class="field">Pickup city<input type="text" name="pickupCity" [(ngModel)]="pickupCity" autocomplete="address-level2" maxlength="80" required></label>
                <dl class="receipt">
                  <div><dt>₹{{ place.price | number }} × {{ travelers || 0 }}</dt><dd>₹{{ place.price * (travelers || 0) | number }}</dd></div>
                  <div class="saving" *ngIf="discount()"><dt>Group discount ({{ discount() }}%)</dt><dd>−₹{{ place.price * travelers - total(place) | number }}</dd></div>
                  <div class="total"><dt>Total</dt><dd>₹{{ total(place) | number }}</dd></div>
                </dl>
                <p class="hint">Groups of 5 or more save 10%. Groups of 10 or more save 15%.</p>
                <button class="btn btn-gold full" type="submit" [disabled]="!form.valid || !validTrip()">Continue to demo checkout</button>
              </form>
            </aside>
          </div>
        </div>
      </section>
    </ng-container>

    <ng-template #missing>
      <section class="page"><div class="container"><div class="state-card not-found">
        <h2>We couldn’t find that trip</h2>
        <p>Pick a trip first, then choose Book.</p>
        <a class="btn btn-gold" routerLink="/adventure/trips">Browse all trips</a>
      </div></div></section>
    </ng-template>
  `
})
export class AdventuresBookingPage {
  readonly store = inject(AdventuresStore);
  private readonly route = inject(ActivatedRoute);
  readonly place = signal<AdventurePlace | undefined>(undefined);

  travelDate = '';
  travelers = 1;
  fullName = '';
  phone = '';
  pickupCity = '';

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe((params) => {
      this.place.set(this.store.bySlug(params.get('slug')));
    });
  }

  discount(): number {
    return this.store.groupDiscountPercent(this.travelers);
  }

  total(place: AdventurePlace): number {
    return this.store.bookingTotal(place, this.travelers || 0);
  }

  dateOutOfSeason(place: AdventurePlace): boolean {
    return !!this.travelDate && !this.store.inSeason(place, Number(this.travelDate.slice(5, 7)) - 1);
  }

  validTrip(): boolean {
    return !!this.travelDate && this.travelDate >= this.store.minDate && Number.isInteger(this.travelers) && this.travelers >= 1 && this.travelers <= 12;
  }

  book(place: AdventurePlace, form: NgForm): void {
    if (!form.valid || !this.validTrip()) return;
    this.store.checkout(place, {
      date: this.travelDate,
      travelers: this.travelers,
      name: this.fullName.trim(),
      phone: this.phone,
      pickupCity: this.pickupCity.trim()
    });
  }
}


// ============================================================
// PAGE: compare
// ============================================================
/** /adventure/compare — up to three trips side by side. */
@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="page-head">
      <div class="container">
        <ol class="crumbs"><li><a routerLink="/adventure">Adventures</a></li><li aria-current="page">Compare</li></ol>
        <h1>Compare trips</h1>
        <p>Pick two or three trips on the All trips page, then see price, season, fitness and travel details together.</p>
      </div>
    </header>

    <section class="page tight compare-page">
      <div class="container">
        <div class="state-card" *ngIf="store.comparedPlaces().length < 2">
          <h2>{{ store.comparedPlaces().length === 0 ? 'Nothing to compare yet' : 'Pick one more trip' }}</h2>
          <p>Tick “Compare” on any trip card. You can compare up to three trips at once.</p>
          <a class="btn btn-gold" routerLink="/adventure/trips">Choose trips</a>
        </div>

        <ng-container *ngIf="store.comparedPlaces().length >= 2">
          <div class="saved-head">
            <span role="status"><b>{{ store.comparedPlaces().length }}</b> trips selected</span>
            <span>
              <button type="button" class="link" (click)="store.compareNames.set([])">Clear all</button>
              <a class="btn btn-gold" routerLink="/adventure/trips">Add or change trips</a>
            </span>
          </div>
          <div class="table-scroll">
            <table>
              <colgroup><col class="label-col"><col *ngFor="let place of store.comparedPlaces()"></colgroup>
              <thead>
                <tr>
                  <td></td>
                  <th scope="col" *ngFor="let place of store.comparedPlaces()">
                    <img [src]="place.gallery[0].src" [alt]="place.gallery[0].alt">
                    <a [routerLink]="store.tripLink(place)" style="color:inherit">{{ place.name }}</a>
                    <button type="button" class="link" (click)="store.toggleCompare(place)">Remove</button>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let row of store.compareRows"><th scope="row">{{ row.label }}</th><td *ngFor="let place of store.comparedPlaces()">{{ row.value(place) }}</td></tr>
                <tr><td></td><td *ngFor="let place of store.comparedPlaces()"><a class="btn btn-gold" [routerLink]="store.bookLink(place)">Book this trip</a></td></tr>
              </tbody>
            </table>
          </div>
        </ng-container>
      </div>
    </section>
  `
})
export class AdventuresComparePage {
  readonly store = inject(AdventuresStore);
}


// ============================================================
// PAGE: saved
// ============================================================
/** /adventure/saved — the trips this browser has saved. */
@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, TripCardComponent],
  template: `
    <header class="page-head">
      <div class="container">
        <ol class="crumbs"><li><a routerLink="/adventure">Adventures</a></li><li aria-current="page">Saved</li></ol>
        <h1>Saved trips</h1>
        <p>Saved trips are stored in this browser, so they will not appear on another device.</p>
      </div>
    </header>

    <section class="page tight trips">
      <div class="container">
        <div class="state-card" *ngIf="store.savedPlaces().length === 0">
          <h2>No saved trips yet</h2>
          <p>Tap the heart on any trip to keep it here.</p>
          <a class="btn btn-gold" routerLink="/adventure/trips">Browse all trips</a>
        </div>
        <div class="grid" *ngIf="store.savedPlaces().length">
          <app-trip-card *ngFor="let place of store.savedPlaces(); trackBy: store.trackByName" [place]="place"></app-trip-card>
        </div>
        <div class="tray-hold" *ngIf="store.compareNames().length"></div>
      </div>
    </section>
  `
})
export class AdventuresSavedPage {
  readonly store = inject(AdventuresStore);
}


// ============================================================
// PAGE: reviews
// ============================================================
/** /adventure/reviews — every review, filterable by trip. Writing a review happens on a trip's Reviews tab. */
@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="page-head">
      <div class="container">
        <ol class="crumbs"><li><a routerLink="/adventure">Adventures</a></li><li aria-current="page">Reviews</li></ol>
        <h1>Notes from the trail</h1>
        <p>Open any trip to add your own review. Reviews you post are saved in this browser.</p>
      </div>
    </header>

    <section class="page tight reviews-page">
      <div class="container">
        <div class="review-filter" role="group" aria-label="Filter reviews by trip">
          <button type="button" [class.active]="selected === ''" (click)="selected = ''">All trips</button>
          <button type="button" *ngFor="let name of reviewedTrips()" [class.active]="selected === name" (click)="selected = name">{{ name }}</button>
        </div>
        <div class="review-grid">
          <article class="review" *ngFor="let review of shown()">
            <div class="review-top">
              <span class="stars" role="img" [attr.aria-label]="review.rating + ' out of 5 stars'">{{ '★'.repeat(review.rating) }}{{ '☆'.repeat(5 - review.rating) }}</span>
              <!-- <span class="tag">{{ review.createdAt ? 'Guest review' : 'Sample' }}</span> -->
            </div>
            <blockquote>“{{ review.comment }}”</blockquote>
            <img class="review-photo" *ngIf="review.photo" [src]="review.photo" alt="Photo shared by an adventure guest">
            <p class="author"><b>{{ review.adventure }}</b><span>{{ review.name || 'Adventure guest' }}</span></p>
            <a *ngIf="tripFor(review.adventure) as place" class="link" [routerLink]="['/adventure','trips',store.slugOf(place),'reviews']">See trip reviews</a>
          </article>
        </div>
      </div>
    </section>
  `
})
export class AdventuresReviewsPage {
  readonly store = inject(AdventuresStore);
  selected = '';

  reviewedTrips(): string[] {
    return [...new Set(this.store.visibleReviews().map((review) => review.adventure))];
  }

  shown(): AdventureReview[] {
    return this.store.visibleReviews().filter((review) => !this.selected || review.adventure === this.selected);
  }

  tripFor(name: string) {
    return this.store.places.find((place) => place.name === name);
  }
}


// ============================================================
// PAGE: safety
// ============================================================
/** /adventure/safety — safety principles and booking FAQ. */
@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="page-head">
      <div class="container">
        <ol class="crumbs"><li><a routerLink="/adventure">Adventures</a></li><li aria-current="page">Safety &amp; FAQ</li></ol>
        <h1>Safety comes first</h1>
        <p>Follow local guidance and check current conditions before setting out.</p>
      </div>
    </header>

    <section class="page tight safety-page">
      <div class="container">
        <section class="safety">
          <div class="safety-grid">
            <article *ngFor="let point of points"><h3>{{ point.title }}</h3><p>{{ point.description }}</p></article>
          </div>
          <p class="safety-note"><b>Travel thoughtfully.</b> Share relevant health information with your guide, use the recommended equipment and never attempt an activity beyond your ability or the conditions.</p>
        </section>

        <section class="faq">
          <div class="faq-wrap">
            <h2>Before you book</h2>
            <div><details *ngFor="let item of faqs"><summary>{{ item.q }}</summary><p>{{ item.a }}</p></details></div>
          </div>
        </section>

        <div class="more-row"><a class="btn btn-gold" routerLink="/adventure/trips">Find a trip</a></div>
      </div>
    </section>
  `
})
export class AdventuresSafetyPage {
  readonly points = safetyPoints;
  readonly faqs = faqs;
}


// ============================================================
// ROUTES
// ============================================================
export const ADVENTURE_ROUTES: Routes = [
  {
    path: '',
    component: AdventuresShellComponent,
    children: [
      { path: '', title: 'Adventures', component: AdventuresHubPage },
      { path: 'trips', title: 'All adventure trips', component: AdventuresTripsPage },
      { path: 'trips/:slug', title: 'Trip overview', data: { tab: 'overview' }, component: AdventuresTripDetailPage },
      { path: 'trips/:slug/plan', title: 'Plan and pack', data: { tab: 'plan' }, component: AdventuresTripDetailPage },
      { path: 'trips/:slug/reviews', title: 'Trip reviews', data: { tab: 'reviews' }, component: AdventuresTripDetailPage },
      { path: 'trips/:slug/book', title: 'Book an adventure', component: AdventuresBookingPage },
      { path: 'compare', title: 'Compare trips', component: AdventuresComparePage },
      { path: 'saved', title: 'Saved trips', component: AdventuresSavedPage },
      { path: 'reviews', title: 'Adventure reviews', component: AdventuresReviewsPage },
      { path: 'safety', title: 'Safety and FAQ', component: AdventuresSafetyPage }
      // { path: 'treks', component: <your existing treks component> },
      // { path: 'water-wildlife', component: <your existing water-wildlife component> },
    ]
  }
];