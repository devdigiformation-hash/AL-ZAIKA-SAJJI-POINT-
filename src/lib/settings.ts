import { prisma } from "./prisma";
import { BRAND } from "./constants";

export async function getRestaurantSettings() {
  const existing = await prisma.restaurantSettings.findUnique({
    where: { id: "default" },
  });
  if (existing) return existing;

  return prisma.restaurantSettings.create({
    data: {
      id: "default",
      restaurantName: BRAND.name,
      tagline: BRAND.tagline,
      routingProviderLabel: "DigiFormation Temporary Contact Routing",
      whatsappNumber: BRAND.defaultWhatsappNumber,
      whatsappDisplay: BRAND.defaultWhatsappDisplay,
      isContactVerified: false,
      pickupEnabled: true,
      deliveryEnabled: false,
      menuSampleMode: true,
    },
  });
}

export async function getContentBlock(key: string) {
  return prisma.contentBlock.findUnique({ where: { key } });
}
