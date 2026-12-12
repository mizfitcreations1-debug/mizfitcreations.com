/* =====================================================================
   Mizfit Creationz / The Lost Toe Tag: site config (edit THIS file only)
   Everything Elle needs to change lives here. See README-site-v2.md.
   ===================================================================== */

/* 3) Placeholder ticket link used for metal band concerts until real links exist. */
const TICKETMASTER_URL = "https://www.ticketmaster.com/";

/* 4) COUNTDOWN: the tombstone counts down to this date.
      Leave null to show "Date to be announced".
      Use an ISO date with time zone offset, e.g. "2027-03-14T19:00:00-04:00". */
const COUNTDOWN = {
  date: null,
  label: "Next event"
};

/* 5) EVENTS: drop Elle's dates in here.
      category: "haunted" | "oddity" | "metal"
      date: null while TBD, otherwise an ISO date like "2027-03-14" (shown as-is, formatted).
      status: "TBD" or "To be announced" (shown on the entry).
      endDate: optional ISO date for multi-day runs (shown as a range).
      venue, city: shown under the date.
      ticketUrl: any event with a ticketUrl gets a ticket button ("Get Tickets";
      metal events keep "Tickets on Ticketmaster"). Leave it out for free events. */
const EVENT_CATEGORIES = [
  { id: "haunted", title: "Haunted House Openings", blurb: "Doors creak open. Screams optional." },
  { id: "oddity",  title: "Oddity Shows",           blurb: "Bones, bugs and curiosities, up close." },
  { id: "metal",   title: "Metal Band Concerts",    blurb: "Loud, dark and worth the earplugs." }
];

const EVENTS = [
  { category: "haunted", title: "Haunted house opening",       date: null, status: "TBD" },
  { category: "haunted", title: "Haunted house opening",       date: null, status: "To be announced" },
  { category: "oddity", title: "Paranormal Cirque Specter", date: "2026-12-18", endDate: "2026-12-28", venue: "102 Riviera Dunes Way", city: "Palmetto, FL", ticketUrl: "https://orange.cirqueitalia.com/events/1791_Paranormal-Cirque-Specter-Palmetto-FL" },
  { category: "oddity", title: "Krush Brau Krampus Haunt", date: "2026-12-20", endDate: "2026-12-27", venue: "Portal Immersion Center", city: "Kissimmee, FL", ticketUrl: "https://www.eventbrite.com/e/krush-brau-krampus-haunt-tickets-1991145513832" },
  { category: "oddity", title: "Midnight Mass goth night", date: "2026-12-25", endDate: "2027-01-29", venue: "The Castle", city: "Ybor City, Tampa, FL", ticketUrl: "https://castleybor.com/?page_id=753" },
  { category: "oddity", title: "Paranormal Cirque Specter", date: "2027-01-02", endDate: "2027-01-04", venue: "Treasure Coast Square", city: "Jensen Beach, FL", ticketUrl: "https://orange.cirqueitalia.com/events/1797_Paranormal-Cirque-Specter-Jensen-Beach-FL" },
  { category: "oddity", title: "Paranormal Cirque Inferno", date: "2027-01-02", endDate: "2027-01-04", venue: "Tyrone Square", city: "St. Petersburg, FL", ticketUrl: "https://red.cirqueitalia.com/events/1801_Paranormal-Cirque-Inferno-St-Petersburg-FL" },
  { category: "oddity", title: "Gainesville Oddities Market", date: "2027-01-03", venue: "Bo Diddley Plaza", city: "Gainesville, FL", ticketUrl: "https://www.floridaodditiesmarkets.com/markets/gainesville-oddities-market" },
  { category: "oddity", title: "Oddities Bingo", date: "2027-01-08", venue: "The Orpheum", city: "Tampa, FL", ticketUrl: "https://www.eventbrite.com/e/oddities-bingo-tickets-2005242916543" },
  { category: "oddity", title: "Paranormal Cirque Inferno", date: "2027-01-08", endDate: "2027-01-11", venue: "JetBlue Park", city: "Fort Myers, FL", ticketUrl: "https://red.cirqueitalia.com/events/1802_Paranormal-Cirque-Inferno-Fort-Myers-FL" },
  { category: "oddity", title: "Mr. Swindle's Traveling Peculiarium", date: "2027-01-08", endDate: "2027-01-17", venue: "Pioneer Plaza", city: "Englewood, FL", ticketUrl: "https://www.mrswindles.com/englewood" },
  { category: "oddity", title: "Paranormal Cirque Specter", date: "2027-01-08", endDate: "2027-01-18", venue: "Tropical Park", city: "Miami, FL", ticketUrl: "https://orange.cirqueitalia.com/events/1813_Paranormal-Cirque-Specter-Miami-FL" },
  { category: "oddity", title: "\"Into the Swamp\" Blackwater Oddities Market", date: "2027-01-09", venue: "Black Rose Bookshop", city: "Orange City, FL", ticketUrl: "https://stayhappening.com/e/andquotinto-the-swampandquot-blackwater-oddities-market-E2ISYKYXSU6" },
  { category: "oddity", title: "\"Kick in the Eye\" Goth Night", date: "2027-01-14", venue: "Will's Pub", city: "Orlando, FL", ticketUrl: "https://willspub.org/tm_genre/goth/" },
  { category: "oddity", title: "Ocala Oddities Market", date: "2027-01-15", venue: "Ocala Downtown Market", city: "Ocala, FL", ticketUrl: "https://www.floridaodditiesmarkets.com/markets" },
  { category: "oddity", title: "Paranormal Cirque Inferno", date: "2027-01-15", endDate: "2027-01-18", venue: "Oviedo Mall", city: "Oviedo, FL", ticketUrl: "https://red.cirqueitalia.com/events/1804_Paranormal-Cirque-Inferno-Oviedo-FL" },
  { category: "oddity", title: "A Curiosities Expo", date: "2027-01-16", venue: "Kitty Cat Lounge", city: "Lakeland, FL", ticketUrl: "https://artsinorlando.com/events/a-curiosities-expo/" },
  { category: "oddity", title: "BELLADONNA! Brickell Goth Night", date: "2027-01-20", venue: "SunKissed", city: "Miami, FL", ticketUrl: "https://ma.to/event/belladonna-brickell-goth-night-20-jan-2027" },
  { category: "oddity", title: "Mr. Swindle's Traveling Peculiarium", date: "2027-01-21", endDate: "2027-01-31", venue: "The Sarasota Fairgrounds", city: "Sarasota, FL", ticketUrl: "https://www.mrswindles.com/sarasota" },
  { category: "oddity", title: "Paranormal Cirque Inferno", date: "2027-01-22", endDate: "2027-01-25", venue: "The Oaks Mall", city: "Gainesville, FL", ticketUrl: "https://red.cirqueitalia.com/events/1803_Paranormal-Cirque-Inferno-Gainesville-FL" },
  { category: "oddity", title: "Sleepaway Camp: The Midnight Mass Experience", date: "2027-01-25", venue: "Sun-Ray Cinema", city: "Tampa, FL", ticketUrl: "https://www.sunraycinema.com/movie/sleepaway-camp-the-midnight-mass-experience/" },
  { category: "oddity", title: "Mossy Hollow Market: A Market of Drear & Wonder", date: "2027-01-30", venue: "Metals & Nature", city: "Plant City, FL", ticketUrl: "https://stayhappening.com/e/mossy-hollow-market-a-market-of-drear-andamp-wonder-E2ISYXB599X" },
  { category: "oddity", title: "The Midnight Masquerade", date: "2027-01-30", venue: "Black Box Media Studio", city: "North Miami, FL", ticketUrl: "https://shotgun.live/en/events/the-midnight-masquerade" },
  { category: "oddity", title: "Mystic Falls Market", date: "2027-01-31", city: "Clermont, FL", ticketUrl: "https://www.eventbrite.com/e/mystic-falls-market-tickets-2004919853252" },
  { category: "metal",   title: "Metal band concert",          date: null, status: "TBD", ticketUrl: TICKETMASTER_URL },
  { category: "metal",   title: "Metal band concert",          date: null, status: "To be announced", ticketUrl: TICKETMASTER_URL }
];
