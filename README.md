# Dusk • Lantern Quay

Lantern Quay is home to player shops and ten fictional neighbors. Start your own boutique, café, florist or bakery in solo mode, or publish a shop to serve other players. Local customers pay in stars. Player purchases use stamps. Both are game currencies.

[Play Dusk online](https://dusk-lantern-quay.dusk-market.workers.dev) · [Testing and deployment](#source-and-local-testing)

## Play as a guest or keep your progress

Open the game to play immediately. **Go live → Join live** lets guests meet other travelers. Choose **Save progress** to give this traveler a username, email and password. Register before clearing cookies or moving to a new device. Registration keeps the same player, published shop, stamps, purchases, mailbox and private save.

**Sign in** switches to an existing account. Dusk keeps this browser’s guest separate and restores it on sign-out. Your username and bio are public. Your email stays private.

### Cloud saves

- **First sync** — Open Dusk on the browser that holds your existing game and sign in. Wait for **Synced** under **Account → Cloud saves** before moving devices. Sign in on the other device with the same email. Existing accounts upload their first private save from the original browser. A different host has separate storage and a separate database.
- **Included** — Rooms, furniture, companions, night progress, avatars, named looks, outfits, clothing purchases, clothing designs, local characters, regulars, private shop drafts, interior plans and storefront slots follow the account. Publishing remains a separate action.
- **Journal** — By default, writing, letters, dates, private room notes and journal prompts stay on the device. **Include my journal** opts the account into syncing them too. Disabling it removes writing from the next cloud snapshot. Existing copies on devices remain. Anyone signed in can access synced content. The server operator controls the cloud encryption key.
- **Switch devices** — Changes save locally first, then upload automatically. Use **Sync now** before closing a session. If connectivity drops during play, uploads retry when you reconnect. A fresh game launch loads the current cloud copy. To protect an active game, a newer cloud version offers a choice. **Review saves** lets you download readable private files and choose which copy to keep. Selecting one replaces the other version. Keep downloads private. Large snapshots over 8 MiB stay local until reduced.
- **Recovery** — With a password account, go to **Account → Recovery codes**, re-enter your password and save the six one-time codes somewhere private. They are shown once. They expire in one year. Generating another set replaces them. Use **Sign in → Forgot password? → Use a recovery code** with your email address. Resetting your password signs out all devices and retires all old codes. Sign back in and generate a fresh set.
- **Email** — Until a sender is configured, keep your codes. When email is enabled, use the signup link or **Resend link** to verify your address within 24 hours. Verified players can request a 30-minute reset link through **Forgot password?**. Generating another link invalidates the previous one of that type.

## Run locally

With Node.js 24 or later, run these commands from the repository root.

```sh
npm ci
npm run build
npm start
```

Open the local URL printed in your terminal. To try multiplayer on one computer, open it in two separate browser profiles.

## Clothing shops

Open **Menu → Clothing shop** or **Run shop → Clothing shop** on Lantern Quay. Three editable examples are already on display. Choose **Shop details** to change the name, tagline and awning color.

1. Choose **Design clothes** to start from a blank garment. Pick a tee, sweater, blouse, jacket, tunic, sundress, gown or pinafore. Change the sleeves, collar, hem and details separately. In Fabric, recolor the cloth, sleeves and trim or choose a palette.
2. Draw on the 12 × 12 **Embroidery** grid with six adjustable thread colors. Use the pencil, fill, eraser, mirror and rotate tools. You can start from a motif. Switch between a single emblem, an all-over print and a hem band. Compare the flat lay, mannequin and try-on views.
3. Name your piece, set a price of one to five stamps and save it. Choose a display number to dress one of three mannequins. In **My pieces** you can wear, edit, duplicate or remove any design. An edit to the pattern creates a new edition. A price or name change keeps the same edition.
4. **Visit privately** brings you into your boutique in solo mode. Tap a mannequin or use **Try on clothes**. Stay inside to watch neighbors browse, try pieces on and pay two stars each. A chat before payment earns a one-star tip. They wear their purchases home. Check **Regulars** to see who visited. To return to the normal market, choose **Leave private boutique**.
5. **Publish boutique** puts the three displays at your one public address. Finish any open player orders first. Your previous business and its stock are saved. **Update public shop** posts your latest edits. **Switch back / close** restores the previous business or closes the address if you had none. No drafts are published automatically.
6. **Visit shops → Clothing** finds player boutiques. Pick a mannequin to see the fit on your own character. **Buy & wear** transfers the listed stamps to the designer and adds a copy to **Purchases**. You can buy each edition once. You keep it if the seller changes their displays or closes. You can also open the collection in **Style → Closet → Saved**. Change tops to take a designer piece off.
7. While live, tap a traveler in a custom garment and select **Find this design**. Choose a matching public display to go straight to its fitting room. This searches current public designs and does not disclose a traveler's receipts. **Sales** shows player sales and local payments separately.

Design drafts and local visitors sync when signed in. Use **Settings → Privacy & backup → Save market only** to back up your clothing designs with your other shops. **Restore market** replaces the local designs when the backup contains a boutique. Player purchases and stamps stay with your signed-in account. In **Shop details**, **Load published collection** brings your published pieces to another browser.

## Style studio

Open **Style** at the bottom of the market, tap your own traveler or visit the tailor. A change stays in the fitting room until you choose **Wear it**. Use the top controls to undo, redo or restore the original character. Compare shows the look you started with.

* **Body** has eight builds, custom skin tones and sliders for height, width, leg length and head size.
* **Face** lets you shape the face, eyes, brows, lashes, nose, mouth and ears. Adjust eye size and spacing, choose different colors for each eye and add details such as freckles, blush or facial hair.
* **Hair** includes 24 styles with separate bangs, highlights and pins. Try removing a hat for a clearer view. Use a swatch, color picker or six-digit hex color. A beanie can cover part of the hairstyle.
* **Clothes** separates tops, outer layers, bottoms, socks, shoes and prints. Try shorts or a skirt with low shoes to see sock designs. **Extras** includes hats, glasses, earrings, neckwear, bags, gloves, belts and brooches.
* In any section use the wand to randomize that group. Lock a group to keep it during **Shuffle**. The preview lets you change the light, turn around, zoom or test a pose.
* **Closet** has 16 outfits and 12 palettes. **Save look** stores your complete design by name. Under **Saved**, choose **Outfit only** to keep your current face, build and hairstyle. You can rename, update or remove a saved look. Your closet syncs with your account. In **Import & export**, move one appearance or the entire named collection between devices using Dusk JSON files. Importing a collection merges new designs. You can also download a transparent PNG portrait.
* When live, tap a traveler and choose **Try their outfit** to preview their clothing on your own character. Only the current appearance is shared during live play. Other players cannot see the names of your saved looks.
* In **Regulars**, select a portrait and choose **Style** to dress that neighbor. You can also tap Nia, Pipkin, Rin or Beau on the street to change their clothes. These makeovers are private to your save. Restore the original design and choose **Apply** to undo a makeover.

## Serve your neighbors

* Walk into the storefront marked **Your shop** or choose **Regulars → My shop**. You can start without publishing or joining a live session. To switch businesses in solo mode, open Counter, select a different storefront and return to Walk.
* Watch for customers walking down the quay. Some stop at outdoor tables. Others come in and find a seat, or order at the counter if there are no seats. Choose **Take order**, follow the three preparation steps and hand over the finished item. For a patio table, walk over first, then return to the shop to make the order. Carry it back or send your companion.
* Tap a customer to chat or use **Chat** on their ticket. A completed order earns two stars. Chat before handing it over for a one-star tip. Stars unlock house special recipes in the Counter. Visitors stay a while to enjoy their purchase before heading home.
* Open **Regulars** to check who’s around, invite someone to visit next, set foot traffic to Slow, Steady or Busy, or pause arrivals while you work. Finish any existing tickets at your own pace. Inviting someone reopens arrivals.
* A first sale makes someone familiar. Their third makes them a regular and their fifth makes them an old friend. Repeat guests remember a usual order and sometimes want to try something different. Open their profile to read their stories and see purchases. Walk-ins and Counter orders share the same guestbook.
* Neighbors appear for the shopkeeper while the market is open. They are separate from the live player count. Player orders take priority during live service. Completed sales, friendships and preferences are saved in this browser and included in a market backup. Unfinished visits last only for the current walk.

## Walk together

* Open the market and walk with WASD, arrow keys, or a tap. Hold Shift to run or drag to steer. Tap a storefront to walk through the door, or use E to enter the nearest shop and interact at the counter. M opens the map. Choose Buddy for a game of fetch or let your companion choose a stop.
* Select **Go live**, then **Join live**. Everyone starts solo. The number at the top counts you and nearby travelers. People marked Local are story characters who can give directions. To meet a friend in the same place, open the player count and choose Copy meet-up link. Recipients choose whether to go live.
* Tap another traveler to wave, walk with them, visit their open shop, block or report. T opens a speech bubble. F waves. Press L within a few seconds of someone else to make a lantern duet. Play a tune together at the Blue Note. You can change clothes in Style and edit your companion under Buddy.
* In a player shop, select Browse shelf to buy something, leave a postcard, or pay it forward. The map and the signs show recent visitor counts. For your own place, open Menu → My shop. Use the player count → Go solo to leave live mode.

## Storefront studio

Select **Run shop → Design storefront** from the market. **Front** changes the roof, door, lighting, paving and awnings. Choose a palette or mix individual colors. **Sign** sets the street name, a second line, emblem, paint and lettering. A blank first line uses your published shop name. Changing the sign leaves your name in the shop directory intact. **Windows** changes the shape, glass tint, frames and display, including a sleeping cat.

* Under **Patio**, tap a piece to add it and drag on the street to place it. Select a piece on the street or in the list to recolor, move, resize, tilt, mirror, duplicate, lock or delete it. Adjust its layer to tuck a parasol behind the chairs. Use Snap for a grid or the arrow keys for small adjustments. Tables and seats stay on the pavement. Each shop has space for 28 outdoor pieces, separate from its interior.
* **Plans** includes six starting designs, three private save slots per shop type, a clear patio option, and your last private draft. Presets keep your sign text. Undo and redo keep up to 60 changes during an editing session. **Try it** saves a draft and puts you in a solo street preview. **End preview** restores the normal street.
* Publish the shop first to share a design. Then choose **Publish → Publish storefront** in the studio. People already on your block will see your new storefront. Those seated at your outdoor tables stand up when you publish. Indoor furniture stays in place. **Run shop → My patio** returns you to your shop's street.

## Meeting on the street

Tap a chair or choose **Patio** near a storefront to see the seats. A chair links to the nearest outdoor table less than 124 units away on the same plot. Unlinked chairs share that shop’s patio lounge. During live play you can carry a drink outside, sip, toast, set it down and play a round just as you can indoors. Walk or choose **Stand** to leave.

**Table talk** is visible to players at your table, including new arrivals who can read up to 24 messages from the last three minutes. **Say hi** is for the whole block. While seated outdoors, **Wave people over** publicly invites passersby if a chair is free. Tap the invitation bubble or select a seated traveler and **Join table**. **Copy link** shares the patio location. A link doesn't reserve a chair or automatically put someone in live mode. Choose **Go live → Join live** to see people online. Locals are fictional. Wave or dance near one and see how they respond.

## Interior studio

Choose **Run shop → Decorate interior**, or **Decorate** inside your own shop. In **Pieces**, search for a furnishing or open a category. Add a piece and drag it on the floor plan. Use the controls to change its size, angle, depth and colors, mirror it, lock it or make copies. Arrow keys move the selected piece. Shift moves it farther. The grid snaps movement to 20-unit intervals. Zoom in for small objects. Select an obscured piece under Plans. A shop holds up to 72 pieces.

* **Menu** turns a saved or preset recipe into a display sample. Customize its ingredients and color. Guests can tap it while the owner is serving to open that order. Recipe notes stay private.
* **Room** offers independent colors, floor textures, lighting, a movable service counter, shelves, windows and weather. **Plans** has six starting layouts, undo and three private slots for each shop type.
* **Save draft** keeps a layout private. Open a shop before publishing. If needed, choose **Plans → Last draft**. Confirm **Publish → Publish room** to replace the live interior. Guests stand up when the layout changes. The editor in private practice keeps changes private.

## Tables and refreshments

Tap a chair or use **Seats**. A chair joins the nearest table within 250 units. Unlinked seats share the lounge. A reservation ends when you stand, walk away, leave the room, or your presence expires. Guests can order from their seats. Live orders and shelf purchases go to the guest’s tray. Enjoy another serving from the 20 most recent purchases, or choose complimentary chai or a cookie. Four sips or bites finish a serving. Keepsakes are unaffected.

* Choose **Tray → Set down** to put a drink on the table. Try **Cheers** together within a few seconds. Tap the gramophone to play a tune, a lamp to change its light locally, a pet bed to invite your buddy to rest, or a toy for playtime.
* Choose **Table talk** or press T while seated. Anyone seated at the same table can read up to 24 messages from the last three minutes, including people who sit down later. Messages are limited to 88 characters. The main **Say hi** button remains public to the whole shop. Select a traveler to block or report them. Use **Play** for a two-player game of three in a row. In private practice, Pip is a fictional partner.
* Only the owner can update the shared layout. Server records include the published interior, current seating, recent table conversations and game state. Older chat and game rows are cleaned up during later play. A report can retain conversation evidence. The site operator has database access. Leave out personal details.

## Live shifts

* Choose **Run shop** on the market screen. If this is your first shift, open your shop, preview its public design, then select **Publish shop**. Choose **Run my shop** to step inside. On later visits, **Run shop → Work live shift** takes you there. Select **Join live** to be visible and start taking orders.
* A shopkeeper is on duty while live inside their published shop or near its front door on the same block. The shop stays listed when the keeper leaves, and the shelf still works. Use **Copy invite** to invite someone into your shop. **Map → Serving now** finds other active counters.
* Guests choose a drink, bouquet or pastry, customize three ingredients or decorations, and pick a color. The queue holds six tickets and one active order per guest. The shopkeeper selects **Take order** and taps each step or drags the ingredient onto the illustrated tray. Everyone in the shop can see the recipe being made.
* **Hand over** lets the maker attach a short note and choose a one-stamp sale or **On the house**. The guest confirms pickup. Only pickup transfers a stamp. Either party can cancel before then. Tickets expire after ten minutes without progress. For indoor orders, rejoin the same room before expiry to continue. The completed item is available in Mail and in the guestbook on the device that collected it.
* **Run shop → Practice shift** is a private session with Pip, a story character. Practice leaves live mode, uses your current local shop design and never changes real orders, stamps or mail.

## Patio table service

**Try the whole route solo.** In the market, open **Run shop → Practice patio service**. Mira is a local guest. Walk to her, take her order, prepare it inside and return with the tray or send your own companion. Practice uses no stamps and makes no public changes. A sample patio is used if your current layout has no chairs.

**Run a live shift.** Publish your shop, put seating outside and choose **Run shop → Serve patio** or start at your counter. Join live to take orders. A single queue holds up to six tickets across both areas. The ticket identifies the guest and their table. Choose **Tickets** to review the queue. Finish preparing the current order before taking another.

1. When someone orders from the patio, choose **Meet outside** or **Walk to table**. You can also walk there yourself. Select **Take order** when you’re near their chair.
2. Choose **Back to counter**. Walk through the door and complete all three preparation steps. Customers can follow progress from their seats.
3. Select **Carry outside** to walk back with a tray and choose **Hand over** beside the customer. To stay inside, choose **Send** with your companion’s name. Your companion takes a trolley to the table and returns. Companions finish their current delivery or playdate before starting another.
4. Add an optional note and choose a one-stamp sale or a treat. The guest can collect after delivery. Payment happens once, at pickup. The guest sees the note on the receipt.

**Order as a guest.** Select **Map → Serving now → Find a seat** or walk up to an open patio and tap a chair. Join live, sit and select a drink, bouquet or pastry on the ticket. Table talk and games remain available while you wait. Nearby travelers see the order and delivery. The note is for the recipient and can be accessed by the site operator. Stay in your seat until pickup. Standing, changing seats, losing live presence, closing the shop or replacing the patio layout ends uncollected patio orders without payment.

## Companion play

Select another player or open **Buddy → Play together**. Choose fetch, chase or dance. The other player has 35 seconds to accept or decline. A game lasts 16 seconds, both players can stop it, and others in the same area can see the pets. During a private practice shift, Pip's rabbit can play too.

## Trade and publish

* Open Market → Visit shops. Guests can use the online market. Pick a shop type or let Wander surprise you. Stocked and unvisited shops get priority. A quiet street means there are no other matching open shops yet.
* Choose Counter to design your café, florist or bakery. Under Visit shops → My shop, preview the public design, select an illustrated host and choose whether to accept postcards. Only Publish shop or Update public shop sends the design to the street.
* Stock shelf lists recent creations. You can also make a gift, finish it and choose Give or sell → Put on shelf. Offer up to eight items at a time, free or for one stamp. Every item has a single recipient. Close shop takes it out of circulation until you reopen.
* Copy link shares a direct address for this shop. A visitor can save a shop in their passport and revisit while it is open. No automatic invitation is sent.
* Buy an item, or choose Pay it forward. The maker earns the stamp immediately. A different visitor can then claim that item for free and read both notes. Look in Mail for purchases, sales, replies and paid-forward gifts. Keep a purchase in the guestbook to display it in the room.
* Postcards contain up to 160 characters with one reply. One unanswered card per shop per 24 hours, up to 15 outgoing cards an hour. Use Safety to block or report, and Passport to unblock. Closing stops new postcards. The Mail badge checks for changes while you are on the street.

## Privacy and hosting

While you are live in your own shop, the public map can show that you are serving. Guests in a shop can see active order recipes, traveler numbers and handoffs. The maker’s note appears for the recipient after pickup and is saved with the purchase. As with mail, the operator can access these records. Pending orders and play invitations use server-side expiry. Cleanup removes expired records during later play. A play invitation is shown only to the two participants until accepted.

Live play shares your traveler number, outfit, companion appearance, in-game position, gestures and short public speech bubbles with other players in the area. The server stores your latest position and activity. It sends up to 24 nearby travelers per update. Clients poll roughly every 0.55 to 1.8 seconds and smooth the motion between updates. Fast gestures or notes can be missed. Live bubbles are visible for up to nine seconds. Reports may preserve them for review. The client requests removal on departure or when hidden. Inactive players stop appearing after about 13 seconds. Stale rows older than a minute are cleaned up on subsequent joins and periodically during play.

Dusk uses an HttpOnly session cookie, secure on HTTPS. The database stores session token digests. A guest cookie lasts up to a year and an account session lasts 30 days, with renewal during active use. Logging in, signing up or signing out rotates the cookie. Email addresses, salted password hashes and linked provider identifiers are private account data. Traveler numbers, usernames and bios are public in the market. Server records include stall ownership, the latest published shop, visits, favorites, trades, stamps, reports, block lists and mail. Shop owners see the visitor count, and postcards reveal the sender's traveler number and their storefront if open. The operator can read the database. Avoid personal details. Reports record evidence and block the other player immediately. The operator must review reports in the reports table and may set players.suspended to 1 for abusive accounts. There is no staffed moderation service.

Browser saves use a different namespace for every profile and origin. Signed-in players also have encrypted, revisioned cloud snapshots. Device encryption keys stay in the local browser. A cloud save is encrypted with a separate server key. Anyone with access to that profile may see local data. Use Settings → Privacy & backup → Save market only in the original client and Restore market in the online client to move your designs without the journal. Confirming a restore replaces the local market. Published designs, account balances and mail stay on the server.

## Source and local testing

Use Node.js 24 or later. Run `npm ci`, then `npm test` to build the Worker and run the test suites. The tests use disposable SQLite databases, local HTTP requests, browser storage doubles and simulated email delivery, cross-device saves and simulated Google and Apple token responses. They need no live accounts or provider secrets.

Run `npm start` after building. The loopback preview uses SQLite in `.local` and the same application, login and session code as the Worker. For disposable sessions run `node preview.mjs --memory`. Keep this server local. To build a separate, device-only HTML file, use `node scripts/build.mjs Dusk.html`. Standalone HTML has no multiplayer service.

## Host your own market

This is a Cloudflare Worker with a D1 database. The browser calls the same origin for the game, the account service at `/auth/*` and market actions at `/dusk/street`. Each deployment needs its own database. Use a persistent HTTPS hostname to keep the browser's origin and cookie stable.

1. Install packages and test with `npm ci` and `npm test`.
2. Sign in using `npx wrangler login` and create a D1 database with `npx wrangler d1 create dusk-lantern-quay`.
3. Copy `wrangler.jsonc` to `wrangler.local.jsonc`. Add `"database_id": "YOUR_DATABASE_ID"` to the object under `d1_databases`. Keep the binding `DB`. Change the Worker and database names if necessary. Keep local settings out of the repository.
4. Apply the ordered schema migrations with `npx wrangler d1 migrations apply DB --remote --config wrangler.local.jsonc`.
5. Configure `SAVE_KEY` as a Worker secret before allowing cloud saves. Use 32 cryptographically random bytes encoded as base64, generated once for this deployment. Keep a secure backup outside the repository. Losing or overwriting this key makes earlier cloud saves unreadable. For an existing Worker use `npx wrangler secret put SAVE_KEY --config wrangler.local.jsonc`. For a first deployment, deploy once to create the Worker and then add the secret before opening it to players. Local preview creates its own key in `.local/preview.key`.
6. Run `npm run deploy`. Future updates use the same database, migrations and deployment commands. A Git push alone does not deploy.

### Optional Google and Apple sign-in

### Optional email delivery

Set `PUBLIC_ORIGIN` to the canonical HTTPS origin without a trailing slash under `vars` in your local Wrangler configuration. Configure `MAIL_FROM` with your verified sender address and add exactly one provider secret, `BREVO_API_KEY` ([Brevo transactional email](https://developers.brevo.com/docs/send-a-transactional-email)) or `RESEND_API_KEY` ([Resend](https://resend.com/docs/api-reference/emails/send-email)). Use Worker secrets for credentials. Disable tracking and link rewriting on authentication email. Verify end-to-end delivery with an address you control. Single-use links use fragments and explicit confirmation. Token digests and expiry timestamps are stored in D1. Recovery codes work independently of email.

Guest access, email/password accounts and public profiles work with no provider keys. Each social sign-in option appears when its set of secrets is configured. Use `npx wrangler secret put KEY --config wrangler.local.jsonc` for each value, replacing KEY with the variable name and entering the value only at the secure prompt. Keep identity provider keys and browser session tokens out of source control. For a single production hostname set `PUBLIC_ORIGIN` to its HTTPS origin without a trailing slash.

- [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) uses a web application client. Register `https://YOUR-HOST/auth/google/callback` as a redirect URI. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
- [Sign in with Apple on the web](https://developer.apple.com/documentation/signinwithapple/configuring-your-environment-for-sign-in-with-apple) uses a Services ID associated with an eligible App ID. Register the domain and `https://YOUR-HOST/auth/apple/callback` as the return URL. Set `APPLE_CLIENT_ID` to the Services ID and supply `APPLE_TEAM_ID`, `APPLE_KEY_ID` and `APPLE_PRIVATE_KEY` (the full PEM, including header and footer).

The server checks each provider's signed identity token and matches its stable subject. An account owner can link a provider while signed in. Dusk never merges accounts based on matching email addresses. Verify each configured provider with its actual sign-in, registration and linking flows on your production hostname before advertising it.
