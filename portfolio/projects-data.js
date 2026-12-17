/* ARXIKO portfolio — PROJECT DATA (the only file you need to edit to add designs)
   ---------------------------------------------------------------------------
   Add a design = add one object to the right list below:

     { title: "Name",
       type:  "Short label, e.g. Wedding invitation website",
       desc:  "One or two sentences.",
       img:   "img/your-preview.jpg",      // put the image in /portfolio/img/
       tags:  ["Feature", "Feature"],      // optional
       demo:  "https://your-real-demo-url" // full https:// link
     }

   - Cards WITH a demo link: shown with a "Live Website" tag on top. The card opens the
     live demo in a new tab, and a "Copy link" button copies that exact link so you can
     send a customer only that design.
   - Cards with demo: "" are design photos only: they show "Design photo" at the bottom
     and are not clickable, so there is never a broken or fake link.
   - Invitations are grouped (wedding / birthday / housewarming): add to that group's items.
   --------------------------------------------------------------------------- */
const WHATSAPP = "https://wa.me/918129161124?text=" + encodeURIComponent("Hi ARXIKO, I'd like a custom design.");

const PAGES = {
  business: {
    title: "Business Website Development",
    lead: "Modern, fast and fully responsive websites that present your business professionally. Open any demo to see it live.",
    ratio: "wide",
    items: [
      { title: "True Colours Printing", type: "Custom apparel store website",
        desc: "A custom apparel store for hoodies, jackets and shirts. Customers pick a size and colour, then order on WhatsApp.",
        img: "../projects/business.jpg", tags: ["Online store", "WhatsApp ordering", "Responsive"],
        demo: "https://colourful-style-house.vercel.app" }
    ]
  },

  invitations: {
    title: "Digital Invitation Websites",
    lead: "Animated, shareable invitations with event details, location and RSVP. Pick an occasion, then explore the designs.",
    ratio: "tall",
    groups: [
      { id: "wedding", label: "Wedding Invitation", items: [
        { title: "Emerald & Gold Wedding", type: "Wedding invitation website",
          desc: "Countdown, venue details, timeline, registry and RSVP in a rich emerald and gold design.",
          img: "img/wedding-emerald.jpg", tags: ["Countdown", "RSVP", "Music"], demo: "https://arxiko-agency.github.io/wedding/" },
        { title: "Floral Wedding", type: "Wedding invitation website",
          desc: "A soft, floral invitation with the couple's photo, date, venue and a one-tap invitation view.",
          img: "img/wedding-floral.jpg", tags: ["Share", "Venue"], demo: "" }
      ]},
      { id: "birthday", label: "Birthday Invitation", items: [
        { title: "Kids Birthday Celebration", type: "Birthday invitation website",
          desc: "A bright, playful invitation with the birthday child's photo, party details and location.",
          img: "img/birthday.jpg", tags: ["Share", "Location"], demo: "" }
      ]},
      { id: "housewarming", label: "Housewarming Invitation", items: [
        { title: "Housewarming Ceremony", type: "Housewarming invitation website",
          desc: "A warm invitation featuring the new home, ceremony time and a map to the address.",
          img: "img/housewarming.jpg", tags: ["Share", "Map"], demo: "" }
      ]}
    ]
  },

  qr: {
    title: "QR Digital Menu",
    lead: "Contactless menus your guests open with one scan, easy to update whenever your dishes or prices change.",
    ratio: "wide",
    items: [
      { title: "Restaurant QR Menu", type: "QR digital menu",
        desc: "Category tabs, item photos and prices, and a cart, with a printable table stand that links to the menu.",
        img: "../projects/qr-menu.jpg", tags: ["QR code", "Mobile-first"], demo: "" }
    ]
  },

  cards: {
    title: "Digital Visiting Cards",
    lead: "A smart profile you can share through a link, QR code or tap, with your services and contact options in one place.",
    ratio: "wide",
    items: [
      { title: "Studio Profile Card", type: "Digital visiting card",
        desc: "Photo, brand and quick links to booking, services, results, location and WhatsApp in a single profile.",
        img: "../projects/visiting-cards.jpg", tags: ["Link", "QR code", "Tap"], demo: "" }
    ]
  }
};

