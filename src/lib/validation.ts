import { z } from "zod";

export const pakistanPhoneRegex = /^(?:\+92|92|0)?3\d{9}$/;

export const pakistanPhoneSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s-]/g, ""))
  .refine((v) => pakistanPhoneRegex.test(v), {
    message: "Enter a valid Pakistani mobile number (e.g. +92 321 5099156 or 0321 5099156).",
  });

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  phone: pakistanPhoneSchema,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(120),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const orderItemInputSchema = z.object({
  menuItemId: z.string().uuid(),
  quantity: z.number().int().min(1).max(25),
  selectedModifiers: z
    .array(
      z.object({
        group: z.string().trim().max(80),
        option: z.string().trim().max(80),
      })
    )
    .max(10)
    .default([]),
});

export const createOrderSchema = z.object({
  idempotencyKey: z.string().trim().min(8).max(100),
  customerName: z.string().trim().min(2).max(80),
  customerPhone: pakistanPhoneSchema,
  customerEmail: z
    .string()
    .trim()
    .email()
    .optional()
    .or(z.literal("")),
  orderMode: z.enum(["PICKUP", "DELIVERY", "ENQUIRY"]),
  deliveryAddress: z.string().trim().max(300).optional(),
  pickupTime: z.string().trim().max(60).optional(),
  notes: z.string().trim().max(500).optional(),
  couponCode: z.string().trim().max(32).optional(),
  items: z.array(orderItemInputSchema).min(1, "Add at least one item to your order").max(40),
});

export const createReservationSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  customerPhone: pakistanPhoneSchema,
  customerEmail: z
    .string()
    .trim()
    .email()
    .optional()
    .or(z.literal("")),
  partySize: z.number().int().min(1).max(40),
  requestedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid date"),
  requestedTime: z.string().regex(/^\d{2}:\d{2}$/, "Select a valid time"),
  seatingPreference: z.string().trim().max(80).optional(),
  notes: z.string().trim().max(500).optional(),
});

export const createEnquirySchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: pakistanPhoneSchema,
  email: z
    .string()
    .trim()
    .email()
    .optional()
    .or(z.literal("")),
  subject: z.string().trim().min(3).max(120),
  message: z.string().trim().min(10, "Please provide at least 10 characters").max(1500),
  honeypot: z.string().max(0).optional(),
});

export const menuModifierOptionSchema = z.object({
  label: z.string().trim().min(1).max(60),
  priceDeltaPKR: z.number().int().min(0).max(50000),
});

export const menuModifierGroupSchema = z.object({
  name: z.string().trim().min(1).max(60),
  required: z.boolean().default(false),
  options: z.array(menuModifierOptionSchema).min(1).max(15),
});

export const menuItemUpsertSchema = z.object({
  title: z.string().trim().min(2).max(120),
  titleUrdu: z.string().trim().max(120).optional().nullable(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  categoryId: z.string().uuid(),
  description: z.string().trim().min(5).max(1200),
  portion: z.string().trim().min(1).max(80),
  pricePKR: z.number().int().min(0).max(500000).nullable(),
  taxPercent: z.number().int().min(0).max(35).default(0),
  isAvailable: z.boolean().default(true),
  stockCount: z.number().int().min(0).max(10000).nullable().optional(),
  prepMinutes: z.number().int().min(5).max(240).default(25),
  imageUrl: z.string().trim().max(500).optional().nullable(),
  modifiers: z.array(menuModifierGroupSchema).default([]),
  allergens: z.array(z.string().trim().max(60)).default([]),
  allergensVerified: z.boolean().default(false),
  published: z.boolean().default(true),
  isSample: z.boolean().default(true),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});
