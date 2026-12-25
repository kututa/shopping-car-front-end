export const WELCOME_WORDING =
  "Welcome to ShopCart! I'm here to help with orders, delivery, payments, returns, stock, or your account. What can I do for you?";

export const QUICK_PROMPTS = [
  "Track my order",
  "Cancel an order",
  "Delivery times & fees",
  "Payment methods",
  "Returns & refunds",
  "Cart help",
];

export const FAQ_RESPONSES = [
  {
    keywords: [
      "cancel", "cancels", "cancelled", "canceled", "cancle", "cancellation",
      "stop order", "undo order", "withdraw order",
    ],
    reply: ({ nameSuffix }) =>
      `You can cancel an order while it is still pending or processing${nameSuffix}. Once it has been shipped or delivered, cancellation is no longer possible, but you can request a return instead.`,
  },
  {
    keywords: [
      "order", "orders", "track", "tracking", "status", "history", "where is my",
      "order id", "order number", "my order",
    ],
    reply: ({ nameSuffix }) =>
      `You can check your order status anytime under My Orders${nameSuffix}. Orders move through four stages: pending, processing, shipped, and delivered. If you can't find an order, share your order ID and we'll look it up.`,
  },
  {
    keywords: [
      "pay", "payment", "payments", "paid", "mpesa", "m-pesa", "m pesa", "card",
      "cards", "cash", "receipt", "invoice", "billing", "charged", "checkout payment",
    ],
    reply: () =>
      "Payments are confirmed during checkout, and your receipt appears on your order details page once the order is placed. If a payment fails or you were charged twice, keep the transaction reference and contact support so we can resolve it quickly.",
  },
  {
    keywords: [
      "ship", "shipping", "shipped", "deliver", "delivery", "delivered", "fee", "fees",
      "courier", "dispatch", "arrive", "arrival", "how long", "when will", "postage",
    ],
    reply: () =>
      "Standard delivery takes 2–5 business days after dispatch. Delivery fees are calculated at checkout based on your delivery location, so you'll see the exact cost before you pay.",
  },
  {
    keywords: [
      "return", "returns", "refund", "refunds", "exchange", "exchanges", "damaged",
      "wrong item", "wrong product", "broken", "defective", "faulty", "send back",
    ],
    reply: () =>
      "Unused items can be requested for return within 14 days of delivery from your order details page. If an item arrives damaged or is the wrong one, report it within 48 hours and attach a photo.",
  },
  {
    keywords: [
      "cart", "basket", "checkout", "promo", "promo code", "coupon", "voucher",
      "discount", "remove", "quantity", "add to cart",
    ],
    reply: () =>
      "Open your Cart to change item quantities, remove products, or proceed to checkout. Stock is checked again as soon as you place your order, so you'll always know if something has changed.",
  },
  {
    keywords: [
      "stock", "in stock", "available", "availability", "out of stock", "restock",
      "restocked", "price", "prices", "product", "products", "item", "sold out",
    ],
    reply: () =>
      "Product pages show live stock availability and current prices. If an item sells out before you check out, reduce the quantity in your cart or check back after it's restocked.",
  },
  {
    keywords: [
      "account", "login", "log in", "sign in", "signin", "register", "sign up",
      "signup", "password", "forgot password", "reset password", "profile",
    ],
    reply: () =>
      "Use Sign Up to create a ShopCart account, or Log In to view your saved cart and order history. If you can't sign in, check that your email is spelled correctly and try resetting your password.",
  },
  {
    keywords: [
      "contact", "support", "agent", "human", "representative", "hours", "phone",
      "email", "call", "help desk", "customer service",
    ],
    reply: () =>
      "Our support team replies Monday to Saturday, 8:00 AM – 6:00 PM EAT. Include your account email and order ID so an agent can help you faster.",
  },
  {
    keywords: [
      "hi", "hello", "hey", "hiya", "good morning", "good afternoon", "good evening",
      "greetings",
    ],
    reply: ({ nameSuffix }) =>
      `Hi${nameSuffix}! I can help with orders, cancellations, delivery, payments, returns, stock, or your account. What do you need?`,
  },
];

export const FALLBACK_WORDING =
  "Sorry, I didn't quite understand that. You can ask me about tracking or cancelling an order, delivery times, payments, returns, stock, or your account.";

// Escape regex special characters so keywords are matched literally.
function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Whole-word match, so "hi" won't match "shipping" and "card" won't match "discard".
function containsKeyword(text, keyword) {
  const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegExp(keyword)}($|[^a-z0-9])`, "i");
  return pattern.test(text);
}

export function getWelcomeMessage(user) {
  return user?.name
    ? `Welcome back to ShopCart, ${user.name}! I'm here to help with orders, delivery, payments, returns, stock, or your account. What can I do for you?`
    : WELCOME_WORDING;
}

export function getBotReply(message, user) {
  const text = (message || "").toLowerCase().trim();
  const nameSuffix = user?.name ? `, ${user.name}` : "";

  if (!text) {
    return FALLBACK_WORDING;
  }

  const match = FAQ_RESPONSES.find((entry) =>
    entry.keywords.some((word) => containsKeyword(text, word))
  );

  if (match) {
    return match.reply({ user, nameSuffix });
  }

  return FALLBACK_WORDING;
}