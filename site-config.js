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
  { category: "oddity",  title: "Ocala Oddities Market",       date: "2026-12-18", venue: "Ocala Downtown Market", city: "Ocala, FL" },
  { category: "oddity",  title: "Gainesville Oddities Market", date: "2027-01-03", venue: "Bo Diddley Plaza", city: "Gainesville, FL" },
  { category: "oddity",  title: "Mr. Swindle's Traveling Peculiarium", date: "2027-01-08", endDate: "2027-01-17", venue: "Pioneer Plaza", city: "Englewood, FL", ticketUrl: "https://www.mrswindles.com/englewood" },
  { category: "oddity",  title: "Mr. Swindle's Traveling Peculiarium", date: "2027-01-21", endDate: "2027-01-31", venue: "The Sarasota Fairgrounds", city: "Sarasota, FL", ticketUrl: "https://www.mrswindles.com/sarasota" },
  { category: "oddity",  title: "The Midnight Masquerade",     date: "2027-01-30", venue: "Black Box Media Studio", city: "North Miami, FL", ticketUrl: "https://shotgun.live/en/events/the-midnight-masquerade" },
  { category: "metal",   title: "Metal band concert",          date: null, status: "TBD", ticketUrl: TICKETMASTER_URL },
  { category: "metal",   title: "Metal band concert",          date: null, status: "To be announced", ticketUrl: TICKETMASTER_URL }
];
