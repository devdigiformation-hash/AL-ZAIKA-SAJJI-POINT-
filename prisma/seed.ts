import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { normalizePrismaDatabaseUrl } from "../src/lib/prisma";

const seedUrl = normalizePrismaDatabaseUrl(
  process.env.POSTGRES_PRISMA_URL ?? process.env.DATABASE_URL
);
const prisma = new PrismaClient(
  seedUrl ? { datasources: { db: { url: seedUrl } } } : undefined
);

async function upsertStaffUser(params: {
  email: string;
  name: string;
  phone: string;
  password: string;
  role: Role;
}) {
  const existing = await prisma.user.findUnique({ where: { email: params.email } });
  if (existing) return existing;

  const passwordHash = await bcrypt.hash(params.password, 12);
  return prisma.user.create({
    data: {
      email: params.email,
      name: params.name,
      phone: params.phone,
      passwordHash,
      role: params.role,
      isActive: true,
    },
  });
}

async function main() {
  console.log("Seeding ALZAIKA SAJJI POINT database...");

  // 1. Seed Settings Singleton (only if missing so owner edits persist)
  await prisma.restaurantSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      restaurantName: "ALZAIKA SAJJI POINT",
      tagline: "The Real Taste of Sajji",
      routingProviderLabel: "DigiFormation Temporary Contact Routing",
      whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "923215099156",
      whatsappDisplay: process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY ?? "+92 321 5099156",
      isContactVerified: false,
      verifiedPhone: null,
      verifiedEmail: null,
      verifiedAddress: null,
      city: null,
      mapVerified: false,
      hoursVerified: false,
      tableCapacityTotal: null,
      maxPartySize: 16,
      pickupEnabled: true,
      deliveryEnabled: false,
      deliveryFeePKR: 0,
      minOrderPKR: 0,
      taxPercent: 0,
      promotionsEnabled: false,
      menuSampleMode: true,
    },
  });

  // 2. Seed Staff / Owner Accounts
  await upsertStaffUser({
    email: process.env.ADMIN_SEED_OWNER_EMAIL ?? "owner@alzaikasajjipoint.local",
    name: "Alzaika Owner",
    phone: "+923215099156",
    password: process.env.ADMIN_SEED_OWNER_PASSWORD ?? "ChangeMeOwner!2026",
    role: "OWNER",
  });
  await upsertStaffUser({
    email: process.env.ADMIN_SEED_MANAGER_EMAIL ?? "manager@alzaikasajjipoint.local",
    name: "Alzaika Floor Manager",
    phone: "+923215099156",
    password: process.env.ADMIN_SEED_MANAGER_PASSWORD ?? "ChangeMeManager!2026",
    role: "MANAGER",
  });
  await upsertStaffUser({
    email: process.env.ADMIN_SEED_STAFF_EMAIL ?? "staff@alzaikasajjipoint.local",
    name: "Alzaika Kitchen Counter",
    phone: "+923215099156",
    password: process.env.ADMIN_SEED_STAFF_PASSWORD ?? "ChangeMeStaff!2026",
    role: "STAFF",
  });

  // 3. Seed Menu Categories
  const categoryInputs = [
    {
      slug: "whole-chicken-sajji",
      name: "Whole Chicken Sajji",
      nameUrdu: "مکمل چکن سجی",
      description: "Slow-roasted whole chickens hung on steel hooks over glowing charcoal.",
      sortOrder: 1,
    },
    {
      slug: "portion-sajji",
      name: "Half & Portion Sajji",
      nameUrdu: "ہاف چکن سجی",
      description: "Half-bird and individual cuts available when portion service is active.",
      sortOrder: 2,
    },
    {
      slug: "bbq",
      name: "Charcoal BBQ",
      nameUrdu: "کوئلہ باربی کیو",
      description: "Live-coal seekh kebabs, boti, and grilled platters (Sample catalog).",
      sortOrder: 3,
    },
    {
      slug: "rice",
      name: "Sajji & Pulao Rice",
      nameUrdu: "سجی چاول",
      description: "Aromatic seasoned rice cooked to pair with roasted Sajji.",
      sortOrder: 4,
    },
    {
      slug: "naan",
      name: "Tandoori Naan",
      nameUrdu: "تندوری نان",
      description: "Freshly baked clay-oven flatbreads served hot.",
      sortOrder: 5,
    },
    {
      slug: "sides",
      name: "Chutney, Raita & Sides",
      nameUrdu: "چٹنی اور رائتہ",
      description: "Mint green chutney, chilled cumin raita, and fresh table salad.",
      sortOrder: 6,
    },
    {
      slug: "beverages",
      name: "Beverages",
      nameUrdu: "مشروبات",
      description: "Chilled drinks, mineral water, and traditional refreshments.",
      sortOrder: 7,
    },
  ];

  const categoryMap = new Map<string, string>();
  for (const c of categoryInputs) {
    const record = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
    categoryMap.set(c.slug, record.id);
  }

  // 4. Seed Sample Menu Items (explicitly flagged isSample: true until owner verification)
  const items = [
    {
      slug: "signature-whole-chicken-sajji",
      title: "Signature Whole Chicken Sajji",
      titleUrdu: "اسپیشل مکمل چکن سجی",
      categorySlug: "whole-chicken-sajji",
      description:
        "Complete whole chicken marinated in rock salt, crushed black pepper, citrus, and house spices, hung on steel skewers above glowing hardwood charcoal and basted until crisp outside and juicy within.",
      portion: "1 Whole Chicken (Serves 2–3)",
      pricePKR: 1750,
      prepMinutes: 30,
      imageUrl: "/assets/menu/signature-whole-chicken-sajji.webp",
      featured: true,
      sortOrder: 1,
      modifiers: [
        {
          name: "Spice Profile",
          required: true,
          options: [
            { label: "Traditional Classic (Mild Salt & Pepper)", priceDeltaPKR: 0 },
            { label: "Lahori Chatpata Masala", priceDeltaPKR: 0 },
            { label: "Extra Green Chili & Lemon Finish", priceDeltaPKR: 50 },
          ],
        },
        {
          name: "Add Sajji Rice Base",
          required: false,
          options: [
            { label: "Chicken Only (With Lemon & Onion)", priceDeltaPKR: 0 },
            { label: "Serve on Half Sajji Rice Platter", priceDeltaPKR: 450 },
            { label: "Serve on Full Family Rice Platter", priceDeltaPKR: 800 },
          ],
        },
      ],
    },
    {
      slug: "twin-sajji-family-dastarkhwan",
      title: "Twin Whole Sajji Family Feast",
      titleUrdu: "ڈبل سجی فیملی پلیٹر",
      categorySlug: "whole-chicken-sajji",
      description:
        "Two complete charcoal-roasted whole chicken Sajjis served on individual steel platters alongside aromatic yellow Sajji rice, woven basket of tandoori naan, green chutney, raita, and salad.",
      portion: "2 Whole Chickens + Rice + 4 Naan (Serves 4–5)",
      pricePKR: 4200,
      prepMinutes: 35,
      imageUrl: "/assets/menu/twin-sajji-family-dastarkhwan.webp",
      featured: true,
      sortOrder: 2,
      modifiers: [
        {
          name: "Spice Profile",
          required: true,
          options: [
            { label: "Traditional Classic", priceDeltaPKR: 0 },
            { label: "Lahori Chatpata Masala", priceDeltaPKR: 0 },
          ],
        },
      ],
    },
    {
      slug: "charcoal-hanging-sajji-special",
      title: "Charcoal-Basted Hanging Sajji",
      titleUrdu: "کوئلہ بسٹڈ سجی",
      categorySlug: "whole-chicken-sajji",
      description:
        "Prepared directly on our hanging charcoal rack with live herb-butter basting for deeper smoke aroma and golden skin.",
      portion: "1 Whole Chicken",
      pricePKR: 1850,
      prepMinutes: 30,
      imageUrl: "/assets/menu/charcoal-hanging-sajji-special.webp",
      featured: true,
      sortOrder: 3,
      modifiers: [
        {
          name: "Cut Preference",
          required: true,
          options: [
            { label: "Whole Uncut Presentation", priceDeltaPKR: 0 },
            { label: "8-Piece Table Cut", priceDeltaPKR: 0 },
          ],
        },
      ],
    },
    {
      slug: "half-chicken-sajji-portion",
      title: "Half Chicken Sajji Portion",
      titleUrdu: "ہاف چکن سجی",
      categorySlug: "portion-sajji",
      description:
        "Half-bird charcoal Sajji portion offered when portion service is active. Includes lemon wedges, onion rings, and green chutney.",
      portion: "Half Chicken (Serves 1–2)",
      pricePKR: 950,
      prepMinutes: 25,
      imageUrl: "/assets/menu/half-chicken-sajji-portion.webp",
      featured: false,
      sortOrder: 4,
      modifiers: [
        {
          name: "Spice Profile",
          required: true,
          options: [
            { label: "Traditional Classic", priceDeltaPKR: 0 },
            { label: "Masala Rub", priceDeltaPKR: 0 },
          ],
        },
      ],
    },
    {
      slug: "zafrani-sajji-pulao-platter",
      title: "Aromatic Sajji Pulao Rice",
      titleUrdu: "سجی پلاؤ چاول",
      categorySlug: "rice",
      description:
        "Long-grain basmati rice simmered in Sajji pan drippings, whole cumin, and gentle turmeric warmth, garnished with fresh herbs.",
      portion: "Full Sharing Platter",
      pricePKR: 750,
      prepMinutes: 15,
      imageUrl: "/assets/menu/zafrani-sajji-pulao-platter.webp",
      featured: true,
      sortOrder: 5,
      modifiers: [
        {
          name: "Portion Size",
          required: true,
          options: [
            { label: "Single Plate", priceDeltaPKR: 0 },
            { label: "Family Platter", priceDeltaPKR: 400 },
          ],
        },
      ],
    },
    {
      slug: "tandoori-naan-chutney-basket",
      title: "Tandoori Naan & Chutney Basket",
      titleUrdu: "تندوری نان اور چٹنی",
      categorySlug: "naan",
      description:
        "Blistered clay-oven naan baked crisp and soft, served hot with mint green chutney and chilled cumin raita.",
      portion: "Basket of 4 Naan + Sides",
      pricePKR: 380,
      prepMinutes: 10,
      imageUrl: "/assets/menu/tandoori-naan-chutney-basket.webp",
      featured: false,
      sortOrder: 6,
      modifiers: [],
    },
    {
      slug: "charcoal-chicken-seekh-kabab",
      title: "Charcoal Chicken Seekh Kabab",
      titleUrdu: "چکن سیخ کباب",
      categorySlug: "bbq",
      description:
        "Hand-minced spiced chicken skewers roasted over live coals. Sample menu item awaiting owner verification and dish photography.",
      portion: "4 Skewers",
      pricePKR: 880,
      prepMinutes: 20,
      imageUrl: "/assets/menu/charcoal-chicken-seekh-kabab.webp",
      featured: false,
      sortOrder: 7,
      modifiers: [],
    },
    {
      slug: "mint-chutney-raita-duo",
      title: "Mint Chutney & Zeera Raita Duo",
      titleUrdu: "پودینہ چٹنی اور زیرہ رائتہ",
      categorySlug: "sides",
      description:
        "House-blended fresh green coriander-mint chutney paired with chilled yogurt cumin raita and crisp cucumber-tomato salad.",
      portion: "2 Bowls + Salad Plate",
      pricePKR: 220,
      prepMinutes: 5,
      imageUrl: "/assets/menu/mint-chutney-raita-duo.webp",
      featured: false,
      sortOrder: 8,
      modifiers: [],
    },
    {
      slug: "fresh-lime-soda-mint",
      title: "Fresh Mint Lime Cooler",
      titleUrdu: "فریش منٹ لائم",
      categorySlug: "beverages",
      description:
        "Chilled lime and garden mint refresher designed to cut through charcoal richness. Sample item pending owner beverage catalog confirmation.",
      portion: "350ml Glass",
      pricePKR: 240,
      prepMinutes: 5,
      imageUrl: "/assets/menu/fresh-lime-soda-mint.webp",
      featured: false,
      sortOrder: 9,
      modifiers: [],
    },
  ];

  for (const item of items) {
    const categoryId = categoryMap.get(item.categorySlug);
    if (!categoryId) continue;
    await prisma.menuItem.upsert({
      where: { slug: item.slug },
      update: {},
      create: {
        slug: item.slug,
        title: item.title,
        titleUrdu: item.titleUrdu,
        categoryId,
        description: item.description,
        portion: item.portion,
        pricePKR: item.pricePKR,
        taxPercent: 0,
        isAvailable: true,
        prepMinutes: item.prepMinutes,
        imageUrl: item.imageUrl,
        galleryImages: item.imageUrl ? [item.imageUrl] : [],
        modifiers: item.modifiers,
        allergens: [],
        allergensVerified: false,
        published: true,
        isSample: true,
        featured: item.featured,
        sortOrder: item.sortOrder,
      },
    });
  }

  // 5. Seed Editable Content Blocks
  const blocks = [
    {
      key: "about_story",
      title: "About Alzaika Sajji Point",
      body: "Alzaika Sajji Point is built around honest charcoal craft, approachable hospitality, and generous tables made for friends and families. Every whole chicken Sajji is hung above glowing coals on individual steel hooks, basted patiently, and brought straight to your table with steaming rice, fresh tandoori naan, mint chutney, and raita.\n\n[EDITABLE COPY — PENDING OWNER APPROVAL: Replace or expand this copy with verified founding story, neighborhood heritage, and seating capacity in the Admin Content Manager.]",
      metadata: {
        pillars: [
          {
            title: "Open Charcoal Craft",
            description: "Whole chickens suspended over glowing hardwood coals for even, crisp roasting.",
          },
          {
            title: "Made For Sharing",
            description: "Mid-range Pakistani dining designed for family dinners, friends, and takeaway feasts.",
          },
          {
            title: "Clean & Transparent Kitchen",
            description: "Fresh marinades, food-safe stainless prep, and disciplined roasting standards.",
          },
        ],
      },
    },
    {
      key: "our_sajji_story",
      title: "Our Sajji Craft",
      body: "Authentic Sajji needs patience, balanced heat, and clean seasoning — never shortcuts. Our kitchen hangs whole marinated chickens vertically on steel hooks above live glowing charcoal so natural juices baste the meat while excess fat drips onto the embers, creating unmistakable smoky aroma without charring.\n\n[EDITABLE COPY — PENDING OWNER APPROVAL]",
      metadata: {
        steps: [
          { step: "01", title: "24-Hour Salt, Citrus & Spice Rest", detail: "Whole chickens are cleaned, scored lightly, and seasoned deeply." },
          { step: "02", title: "Vertical Steel-Hook Roasting", detail: "Hung above live charcoal embers for 360-degree radiant heat." },
          { step: "03", title: "Herb & Lemon Basting", detail: "Brushed carefully mid-roast to lock in tenderness and crisp golden skin." },
          { step: "04", title: "Platter Service", detail: "Served whole on steel platters with Sajji rice, tandoori naan, chutney, and raita." },
        ],
      },
    },
    {
      key: "faq_items",
      title: "Frequently Asked Questions",
      body: "Editable FAQ entries covering ordering, reservations, allergens, and payment policies.",
      metadata: {
        items: [
          {
            question: "Are menu prices and availability on the site final?",
            answer: "Items currently marked SAMPLE reflect indicative sample entries pending final confirmation by the Alzaika Sajji Point owner in the admin portal.",
          },
          {
            question: "How do payments work for online orders?",
            answer: "Online card or wallet payment gateways are not currently active. Orders placed online are recorded as pickup/order requests (or Cash on Pickup when enabled by the restaurant).",
          },
          {
            question: "How are table reservations confirmed?",
            answer: "Until the owner publishes verified opening hours and table inventory in Settings, reservation submissions are logged as table enquiry requests and confirmed directly by restaurant staff.",
          },
          {
            question: "How can I verify allergen or spice adjustments?",
            answer: "Please include allergy or dietary notes during checkout or speak directly via WhatsApp before ordering. Allergen badges appear only after kitchen verification.",
          },
        ],
      },
    },
    {
      key: "privacy_policy",
      title: "Privacy Policy",
      body: "Alzaika Sajji Point collects only the name, phone number, optional email, and order/reservation details required to process your food order, table request, or enquiry. Customer PII is never sold to third parties. Temporary technical routing and website hosting are provided by DigiFormation until the restaurant owner completes direct operational handover. This policy template is editable in the Admin Content Manager and awaits final owner legal review.",
      metadata: { effectiveStatus: "Draft Pending Owner Review" },
    },
    {
      key: "terms_of_service",
      title: "Terms of Service",
      body: "Menu entries marked SAMPLE are indicative and subject to owner confirmation. Orders submitted through this website generate a reference number for kitchen preparation or enquiry confirmation and do not represent a completed online card payment unless an explicitly verified payment integration is later enabled. This document is editable in the Admin Content Manager.",
      metadata: { effectiveStatus: "Draft Pending Owner Review" },
    },
    {
      key: "refund_policy",
      title: "Refund & Cancellation Policy",
      body: "Because online payments are currently disabled and orders are settled at pickup/counter (or confirmed by enquiry), no online charges are captured through this website. If you need to modify or cancel a confirmed pickup or table request, please contact the restaurant via your order reference or WhatsApp promptly before charcoal preparation begins.",
      metadata: { effectiveStatus: "Draft Pending Owner Review" },
    },
    {
      key: "gallery_items",
      title: "Restaurant & Culinary Gallery",
      body: "Verified stills captured from supplied Alzaika Sajji Point exterior, kitchen craft, and dining footage.",
      metadata: {
        items: [
          {
            id: "ext-facade",
            title: "Evening Restaurant Facade",
            category: "Exterior",
            src: "/assets/restaurant/exterior-facade.webp",
            alt: "Alzaika Sajji Point evening exterior signage, glass entrance, and outdoor seating",
            provenance: "Supplied exterior video frame",
          },
          {
            id: "entrance-glow",
            title: "Warm Dining Entrance",
            category: "Interior",
            src: "/assets/restaurant/entrance-interior-glow.webp",
            alt: "Open double glass doors revealing illuminated interior Alzaika Sajji Point wall sign",
            provenance: "Supplied exterior video frame",
          },
          {
            id: "hanging-sajji",
            title: "Whole Chicken Sajji on Steel Hooks",
            category: "Kitchen Craft",
            src: "/assets/restaurant/hanging-sajji-skewers.webp",
            alt: "Rows of whole marinated chickens hanging on steel hooks above glowing charcoal",
            provenance: "Supplied chef preparation video frame",
          },
          {
            id: "chef-basting",
            title: "Live Charcoal Basting",
            category: "Kitchen Craft",
            src: "/assets/restaurant/chef-basting-charcoal.webp",
            alt: "Alzaika chef in black uniform with red piping basting roasting Sajji over glowing coals",
            provenance: "Supplied chef preparation video frame",
          },
          {
            id: "family-feast",
            title: "Friends & Family Dining Table",
            category: "Dining",
            src: "/assets/restaurant/family-dining-feast.webp",
            alt: "Four diners seated around a wooden table sharing two whole Sajjis and rice beneath illuminated Alzaika wall logo",
            provenance: "Supplied dining video frame",
          },
          {
            id: "twin-platters",
            title: "Twin Whole Sajji Platters",
            category: "Signature Dishes",
            src: "/assets/restaurant/twin-sajji-platters.webp",
            alt: "Close-up of two complete roasted whole chicken Sajjis on steel platters with rice, raita, and salad",
            provenance: "Supplied dining video frame",
          },
        ],
      },
    },
  ];

  for (const b of blocks) {
    await prisma.contentBlock.upsert({
      where: { key: b.key },
      update: {},
      create: {
        key: b.key,
        title: b.title,
        body: b.body,
        metadata: b.metadata,
        isEditablePlaceholder: true,
        ownerApproved: false,
      },
    });
  }

  // 6. Seed clearly-flagged DEMO order & DEMO reservation (never counted in live revenue KPIs)
  const existingDemoOrder = await prisma.order.findUnique({
    where: { orderCode: "AZP-DEMO-0001" },
  });
  if (!existingDemoOrder) {
    const firstItem = await prisma.menuItem.findFirst({
      where: { slug: "signature-whole-chicken-sajji" },
    });
    await prisma.order.create({
      data: {
        orderCode: "AZP-DEMO-0001",
        idempotencyKey: "seed-demo-order-0001",
        customerName: "Demo Sample Guest",
        customerPhone: "+923000000000",
        orderMode: "PICKUP",
        pickupTime: "20:00 (Sample)",
        notes: "DEMO seeded entry — excluded from revenue totals.",
        status: "PENDING",
        paymentMethod: "CASH_ON_PICKUP",
        paymentStatus: "UNPAID",
        subtotalPKR: 1750,
        deliveryFeePKR: 0,
        taxPKR: 0,
        discountPKR: 0,
        totalPKR: 1750,
        isDemo: true,
        items: firstItem
          ? {
              create: [
                {
                  menuItemId: firstItem.id,
                  titleSnapshot: firstItem.title,
                  portionSnapshot: firstItem.portion,
                  unitPricePKR: firstItem.pricePKR ?? 0,
                  quantity: 1,
                  modifiersSnapshot: [{ group: "Spice Profile", option: "Traditional Classic", priceDeltaPKR: 0 }],
                  lineTotalPKR: firstItem.pricePKR ?? 0,
                  isSampleSnapshot: true,
                },
              ],
            }
          : undefined,
        statusHistory: {
          create: [
            {
              toStatus: "PENDING",
              note: "DEMO seeded sample order for workflow inspection",
            },
          ],
        },
      },
    });
  }

  const existingDemoRes = await prisma.reservation.findUnique({
    where: { reservationCode: "RES-DEMO-0001" },
  });
  if (!existingDemoRes) {
    await prisma.reservation.create({
      data: {
        reservationCode: "RES-DEMO-0001",
        customerName: "Demo Sample Party",
        customerPhone: "+923000000000",
        partySize: 4,
        requestedDate: "2026-12-10",
        requestedTime: "20:00",
        seatingPreference: "Indoor Family Hall",
        notes: "DEMO seeded reservation enquiry.",
        mode: "ENQUIRY_REQUEST",
        status: "PENDING",
        isDemo: true,
      },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
