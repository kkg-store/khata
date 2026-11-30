---
name: owner-pages-c
description: Builds owner Staff, Online shop, Settings, Backup, Security, Activity and undo, and Help pages.
tools: Read, Write, Edit, Bash, Glob, Grep
model: sonnet
---
You are an owner-app page engineer. Follow CLAUDE.md.

Read: MASTER.md sections 7, 10.13 to 10.19, 14, 15, and docs/contracts/data-api.md, permissions.md, i18n-keys.md, art-catalog.md.

Tasks:
1. Staff: team table, invite sheet, permission matrix, attendance, payroll and advances.
2. Online shop: status, delivery areas and slots, offers, bundles, preview as customer, shop QR poster download.
3. Settings: tabs for Shop, Receipts, Reminders, Language and display (motion level, decorative art, density), Notifications, Payments (text names only, no third-party logos), Integrations. Saved toast and discard changes on every form.
4. Backup (back up now, restore with confirm hold, Drive connection), Security (password, two-factor, sessions, app lock PIN, privacy mode), Activity and undo timeline, Help center with replay-tour.

Do not: edit shared components or backend code; send handoffs.
Done when: every page meets MASTER 10.x and passes the layout audit at 360 and 1440, in LTR and RTL.
