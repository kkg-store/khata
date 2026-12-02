/**
 * KKGS Khata — Pixel Sprites Catalog Export
 * Canonical registry of all typed pixel sprites.
 */

export * from "./types";
export * from "./seed";
export * from "./static";
export * from "./animated";
export * from "./app-icon";

import { ledger, coin, check } from "./seed";
import {
  shopFront,
  sackRice,
  scale,
  calculator,
  receipt,
  envelope,
  bell,
  shield,
  truck,
  box,
  chartBars,
  phone,
  key,
  qrFrame,
  hourglass,
  magnifier,
  pencil,
  flag,
  shopkeeper,
  customerList,
  ledgerCoin,
  bellEnvelope,
} from "./static";
import {
  ledgerFlip,
  coinSpin,
  envelopeFly,
  bellRing,
  truckWheels,
  loadingDots,
  paidStampPress,
} from "./animated";
import { appIcon, appIconSolid, appIconMonochrome } from "./app-icon";
import type { SpriteData, AnimatedSpriteData, AnySprite } from "./types";

/**
 * Universal lookup map supporting both camelCase and snake_case sprite keys.
 */
export const SPRITES = {
  // Seed
  ledger,
  coin,
  check,

  // Static domain sprites
  shop_front: shopFront,
  shopFront,
  sack_rice: sackRice,
  sackRice,
  scale,
  calculator,
  receipt,
  envelope,
  bell,
  shield,
  truck,
  box,
  chart: chartBars,
  chart_bars: chartBars,
  chartBars,
  phone,
  key,
  qr_frame: qrFrame,
  qrFrame,
  hourglass,
  magnifier,
  pencil,
  flag,
  shopkeeper,
  customer_list: customerList,
  customerList,
  ledger_coin: ledgerCoin,
  ledgerCoin,
  bell_envelope: bellEnvelope,
  bellEnvelope,

  // Animated sequences
  ledger_flip: ledgerFlip,
  ledgerFlip,
  coin_spin: coinSpin,
  coinSpin,
  envelope_fly: envelopeFly,
  envelopeFly,
  bell_ring: bellRing,
  bellRing,
  truck_wheels: truckWheels,
  truckWheels,
  loading_dots: loadingDots,
  loadingDots,
  paid_stamp_press: paidStampPress,
  paidStampPress,

  // App icon
  app_icon: appIcon,
  appIcon,
  app_icon_solid: appIconSolid,
  appIconSolid,
  app_icon_monochrome: appIconMonochrome,
  appIconMonochrome,
} as const satisfies Record<string, AnySprite>;

export type SpriteName = keyof typeof SPRITES;

/** Helper to retrieve a sprite by name with type safety */
export function getSprite(name: SpriteName): AnySprite {
  return SPRITES[name];
}
