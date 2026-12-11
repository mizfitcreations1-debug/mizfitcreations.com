/* =====================================================================
   Mizfit Creations / The Lost Toe Tag: site config (edit THIS file only)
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
      category: "haunted" | "oddity" | "metal" | "tour"
      date: null while TBD, otherwise an ISO date like "2027-03-14" (shown as-is, formatted).
      status: "TBD" or "To be announced" (shown on the entry).
      ticketUrl: only used for category "metal" (button "Tickets on Ticketmaster"). */
const EVENT_CATEGORIES = [
  { id: "haunted", title: "Haunted House Openings", blurb: "Doors creak open. Screams optional." },
  { id: "oddity",  title: "Oddity Shows",           blurb: "Bones, bugs and curiosities, up close." },
  { id: "metal",   title: "Metal Band Concerts",    blurb: "Loud, dark and worth the earplugs." },
  { id: "tour",    title: "The Lost Toe Tag Tour Dates", blurb: "Catch the Lost Toe Tag on the road." }
];

const EVENTS = [
  { category: "haunted", title: "Haunted house opening",       date: null, status: "TBD" },
  { category: "haunted", title: "Haunted house opening",       date: null, status: "To be announced" },
  { category: "oddity",  title: "Oddity show",                 date: null, status: "TBD" },
  { category: "oddity",  title: "Oddity show",                 date: null, status: "To be announced" },
  { category: "metal",   title: "Metal band concert",          date: null, status: "TBD", ticketUrl: TICKETMASTER_URL },
  { category: "metal",   title: "Metal band concert",          date: null, status: "To be announced", ticketUrl: TICKETMASTER_URL },
  { category: "tour",    title: "Lost Toe Tag tour stop",      date: null, status: "TBD" },
  { category: "tour",    title: "Lost Toe Tag tour stop",      date: null, status: "To be announced" }
];
