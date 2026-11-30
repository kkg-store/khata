# KKGS Khata — Pixel & ASCII Art Catalog Contract
**Contract ID:** `CONTRACT-008-ART-CATALOG`  
**Status:** Canonical  
**Applies to:** `pixel-ascii-artist`, `design-system`, `shell-engineer`, `owner-pages-a`, `owner-pages-b`, `owner-pages-c`, `customer-portal`, `landing`, `pwa-android`

---

## 1. Art Direction & Philosophy

- **Concept**: *"Paper, Pine and Pixels"*. Modern, trustworthy financial ledger with distinctive pixel illustration and ASCII character details.
- **Seasoning, Not the Meal**: In the application, pixel art is used sparingly (preloaders, empty states, success moments, error screens, and receipts).
- **Hard Constraints**:
  - **No external copyright infringements**: All artwork is 100% original.
  - **Budget**: At most **one** art element per application screen.
  - **Accessibility**: All decorative art is `aria-hidden="true"`. Meaningful art (e.g. PAID stamp, checkmarks) provides a visually hidden screen-reader label (`sr-only`).
  - **Motion Sensitivity**: Animations pause immediately when `prefers-reduced-motion` is detected or user selects "Reduced/Off" in Settings.
  - **User Setting**: Respects the "Show decorative art" toggle in `/app/settings`.

---

## 2. Palette Specification

The pixel art system uses a strictly controlled 12-color palette mapped to ASCII character tokens:

| Token | Name | Hex Code | Semantic Role |
|---|---|---|---|
| `P` | Pine | `#2C423F` | Deep brand text, outlines, primary borders |
| `S` | Slate | `#4C5B61` | Secondary outlines, subtle shading |
| `G` | Sage | `#829191` | Muted structural details, tertiary fills |
| `T` | Stone | `#949B96` | Soft borders, neutral accents |
| `M` | Mist | `#C5C5C5` | Light dividers, receipt paper folds |
| `W` | White | `#FFFFFF` | Paper highlights, eye whites |
| `B` | Paper | `#F6F7F6` | Card background base, canvas fill |
| `g` | Green | `#2F7A5C` | Success moments, payment received, checkmarks |
| `r` | Brick | `#A4473A` | Danger, udhaar given, overdue warning |
| `y` | Brass | `#B8923A` | Gold/brass coin face |
| `o` | Brass Dark | `#7A5A1E` | Brass coin shadow & bevel |
| `h` | Brass Light| `#E8D08A` | Brass coin reflection highlight |
| `.` | Transparent| `none` | Alpha transparency |

---

## 3. Static Pixel Sprite Catalog (Under 24x24 px)

All static sprites reside in `packages/tokens/pixel/static/`.

### 3.1 Seed Sprites

#### `ledger` (16x11 px)
*Open shop ledger book with lined paper.*
```
PPPPPPPPPPPPPPPP
PWWWWWWPPWWWWWWP
PWMMMMWPPWMMMMWP
PWWWWWWPPWWWWWWP
PWMMMMWPPWMMMMWP
PWWWWWWPPWWWWWWP
PWMMMMWPPWMMMMWP
PWWWWWWPPWWWWWWP
PWMMMMWPPWMMMMWP
PWWWWWWPPWWWWWWP
PPPPPPPPPPPPPPPP
```

#### `coin` (8x8 px)
*Pakistani brass coin with specular highlight.*
```
..oooo..
.ohhyyo.
ohhyyyyo
ohyyyyyo
oyyyyyyo
oyyyyyyo
.oyyyyo.
..oooo..
```

#### `check` (8x8 px)
*Crisp green success checkmark.*
```
........
......gg
.....ggg
g...ggg.
gg.ggg..
ggggg...
.ggg....
..g.....
```

### 3.2 Full Domain Sprites

| Name | Dimensions | Primary Usage |
|---|---|---|
| `shop_front` | 24x24 px | Home & Khata empty state (Awning, shutter, shop sign) |
| `sack_rice` | 16x16 px | Inventory empty state (Grain sack with tied rope) |
| `scale` | 16x16 px | POS weight/counter icon |
| `calculator` | 16x16 px | Cashbook & quick entry |
| `receipt` | 16x20 px | Receipts empty state & slip badge |
| `envelope` | 16x12 px | Email dispatch & invite verification |
| `bell` | 16x16 px | Reminders empty state & notification center |
| `shield` | 16x16 px | Security, backups, and authorization guard |
| `truck` | 20x14 px | Delivery orders & vehicle tracking |
| `box` | 16x16 px | Orders empty state & stock packages |
| `chart_bars`| 16x16 px | Reports empty state (Ascending data bars) |
| `phone` | 12x18 px | WhatsApp reminders & customer link |
| `key` | 16x10 px | Two-factor TOTP & device authorization |
| `qr_frame` | 16x16 px | Shop QR poster & customer linking |
| `hourglass` | 12x16 px | Overdue debt & pending approval |
| `magnifier` | 16x16 px | Fuzzy search & query filters |
| `pencil` | 16x16 px | Note authoring & transaction edit |
| `flag` | 14x16 px | Milestone completion & customer tags |
| `shopkeeper`| 16x22 px | Respectful, dignified kirana store owner |

---

## 4. Animated Sprite Sequences

Reside in `packages/tokens/pixel/animated/`. Renders via steps timing (`steps(n)`) at 6 to 12 fps.

1. **`ledger_flip`** (4 frames, 16x11 px): Book pages turning. Used in initial preloader.
2. **`coin_spin`** (4 frames, 8x8 px): 3D rotational spin of brass coin. Used during cash collections.
3. **`envelope_fly`** (3 frames, 16x12 px): Envelope floating toward destination. Used on `/verify` and receipt email dispatch.
4. **`bell_ring`** (3 frames, 16x16 px): Notification bell oscillating. Used in reminder queue execution.
5. **`truck_wheels`** (2 frames, 20x14 px): Delivery van with spinning wheels. Used on active delivery orders.
6. **`loading_dots`** (3 frames, 12x4 px): Pulsing 3-dot pixel loader.
7. **`paid_stamp_press`** (3 frames, 24x12 px): Heavy green "PAID" stamp pressing down onto customer ledger card when balance reaches zero.

---

## 5. ASCII Art Catalog

All ASCII scenes reside in `packages/tokens/ascii/`. Rendered with `JetBrains Mono` and fixed line-height 1.1.

### 5.1 System Wordmark
```
#   #  #   #   ###    #### 
#  #   #  #   #      #     
###    ###    # ###   ###  
#  #   #  #   #   #      # 
#   #  #   #   ###   ####  
```

### 5.2 Error & Exception Scenes

#### 404 Not Found (`scene_404`)
```
+------------------------+
|      [ CLOSED ]        |
|  THIS PAGE IS NOT ON   |
|       OUR SHELF        |
+------------------------+
         |     |
```

#### 500 Server Error (`scene_500`)
```
       / \
      /   \
     / === \
    [!]   [!]
   -------------
     \_______/
```

#### Offline Fallback (`scene_offline`)
```
    [==]----(o)
            
    (o)----[==]
   DISCONNECTED
```

#### Maintenance Mode (`scene_maintenance`)
```
==========================
|  ||||  ||||  ||||  |||||
|  ||||  ||||  ||||  |||||
|       MAINTENANCE      |
==========================
```

---

## 6. App Icon Master Grid (16x16 px)

The application launcher icon is a pristine 16x16 pixel art letter **"K"** in Pine on Paper:
```
PPPPPPPPPPPPPPPP
P..............P
P..PPPP..PPPP..P
P..PPPP..PPPP..P
P..PPPP.PPPP...P
P..PPPPPPPP....P
P..PPPPPPP.....P
P..PPPPPPPP....P
P..PPPP.PPPP...P
P..PPPP..PPPP..P
P..PPPP...PPPP.P
P..PPPP...PPPP.P
P..............P
PPPPPPPPPPPPPPPP
```
Export script generates PNG assets at: 48x48, 72x72, 96x96, 144x144, 192x192, 512x512, maskable, and monochrome.
