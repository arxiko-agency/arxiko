/* Page titles only. Designs are stored in data.json and added from the Admin panel. */
const WHATSAPP = "https://wa.me/918129161124?text=" + encodeURIComponent("Hi ARXIKO, I'd like a custom design.");

const PAGES = {
  business: {
    title: "Business Website Development",
    lead: "Modern, fast and fully responsive websites that present your business professionally. Open any demo to see it live.",
    ratio: "wide",
    items: []
  },

  invitations: {
    title: "Digital Invitation Websites",
    lead: "Animated, shareable invitations with event details, location and RSVP. Pick an occasion, then explore the designs.",
    ratio: "tall",
    groups: [
      { id: "wedding", label: "Wedding Invitation", items: [] },
      { id: "birthday", label: "Birthday Invitation", items: [] },
      { id: "housewarming", label: "Housewarming Invitation", items: [] }
    ]
  },

  qr: {
    title: "QR Digital Menu",
    lead: "Contactless menus your guests open with one scan, easy to update whenever your dishes or prices change.",
    ratio: "wide",
    items: []
  },

  cards: {
    title: "Digital Visiting Cards",
    lead: "A smart profile you can share through a link, QR code or tap, with your services and contact options in one place.",
    ratio: "wide",
    items: []
  }
};

