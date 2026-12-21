# Changelog

All notable changes to the AppDNA React Native SDK are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Fixed

- From the native SDKs: on iOS, a carousel page that shows only for a given earlier answer is drawn on an onboarding flow published before `settings.placement_rules: 4`, as on Android, instead of coming out blank.

- From the native SDKs: on Android, the last card of a `carousel_cards` paywall row rests where every other card rests (a `name_row` card at the leading edge), as on iOS. It could be left cut off at the trailing edge. No API change. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall).

### Fixed

- From the native SDKs: a bottom-sheet or centred-card paywall whose page background is set through `value` fills its sheet with that colour instead of a white band above the content; a gradient page uses its first stop. A background with `color` draws as before. No API change. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall#bottom-sheet-and-centred-card).

### Added

- From the native SDKs: an onboarding measurement picker can draw feet and inches as two columns (`parts` on a unit), follow another answer on the step for its unit (`field_config.unit_source`), and hide the value above it (`show_value: false`); an `input_toggle` with `field_config.label_off` draws a two-sided switch. Unset keeps today's look. No API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).

### Fixed

- From the iOS SDK: a server-driven screen, an onboarding step with nested blocks, a survey or an in-app message opened from a Debug build on a real iPhone no longer risks crashing with "Thread stack size exceeded". Release builds were never affected. No API change.

### Fixed

- From the native SDKs: in dark appearance, a dark CTA or onboarding button on the system page that is turned into a light button gets a readable label when no label colour is set (it was drawn white). Light appearance is unchanged. No API change. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall).

## [1.0.33] — 2026-12-18

### Added

- From the native SDKs: an onboarding flow or step takes `bottom_zone_edge`, a line, a soft shade and a fill at the top of the pinned button's area. Unset draws nothing. No API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- From the native SDKs: `settings.progress_highlight_color` draws a lighter strip inside the fill of an onboarding flow's continuous progress bar. Unset draws the bar as before. No API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- From the native SDKs: a paywall's close control and Back button take `inset_top`, `inset_side` and `tile_size` (under `dismiss` and `dismiss.back`). Unset keeps today's placement. No API change. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall).
- From the native SDKs: a paywall's `plans` section takes `selected_border_width` and `unselected_border_width`. Unset keeps 2 and 1. No API change. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall).
- From the native SDKs: a pointed paywall CTA button can have rounded corners (`cta_point_corner_radius`). Unset keeps them sharp. No API change. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall).
- From the native SDKs: a `speech_bubble` block takes `field_config.bubble_corner_radius`. Unset keeps 16. No API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- From the native SDKs: an onboarding step takes `center_zone_fill`: its centre blocks are centred between the top blocks and the pinned button. Unset keeps them 32 under the top blocks. No API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- From the native SDKs: `back_button_style.icon_stroke_width` and `icon_width` set the line thickness and the width of the onboarding back arrow or chevron. Unset keeps today's drawing. No API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- From the native SDKs: a `speech_bubble` block takes `field_config.bubble_line_height`, `bubble_padding_vertical` and `bubble_padding_horizontal`. Unset keeps today's drawing. No API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- From the native SDKs: a block's dashed border takes `block_style.border_dash_length` and `border_dash_gap`. Unset keeps 8 and 4. No API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- From the native SDKs: an onboarding background picture takes `background.image_pin_top`: it stays at the top at the screen's width, the background's `color` under it. Unset keeps filling the screen. No API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- From the native SDKs: an onboarding flow takes `progress_inset_left` and `progress_inset_right`, the progress bar's distance from the screen's edges. Unset keeps its usual place. No API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding#the-top-bar).
- From the native SDKs this release wraps: a paywall top-row title (`dismiss.nav_title`), price-first `grouped_list` rows with a check-only mark, the `app_rating` star colour and caption below the stars, a testimonial with the avatar beside the quote, and a survey question image as a small round avatar (`image_style: avatar`). No API change. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall#top-row-title-price-first-rows-rating-colour-and-leading-avatar-testimonial).
- From the native SDKs this release wraps: a paywall `plans` section collapsed to one plan under a "show other plans" link (`more_plans_label`). No API change. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall#one-plan-first-with-a-show-other-plans-link).
- From the native SDKs: a card-layout `timeline` item can draw an image in its disc (`timeline_items[].image_url`).
- From the native SDKs: an `agreement` block's checkbox size is authorable (`field_config.checkbox_size`, 16-40, unset 22).
- From the native SDKs: paywall plan names per selection state (`selected_name_color`, `selected_name_font_size`,
  `unselected_name_color`, `unselected_name_font_size`) and review stars' `star_size` / `star_style` (`filled` /
  `outline`); a `social_proof` app rating's stars now take `star_color`. Unset draws today's paywall.

### Changed

- From the native SDKs, **visible change on published paywalls with a pale gradient page:** a gradient whose every stop is light is read as its darkest stop, so the text nobody coloured is dark on it instead of white on near-white. Darker gradients, image and video pages are unchanged. No API change. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall).
- **Visible change on published onboarding flows:** a headline slider (`slider_style: "headline"`) takes only its track's 4 points of height, 12 below the stop icons, as the console previews it; the row was 24 points (31 dp on Android) tall or more, so the blocks under it move up by about 20 to 25. The thumb is centred on its value at both ends of the track. The touch area stays at least 44 points (48 dp). Other slider styles are unchanged. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- **Visible change on published line charts:** a `chart` line with `smooth` on (the default) is one smooth curve through its points. It was drawn flat at every point, so a rising series looked like a staircase. The new curve never passes the values it runs between, and two points draw a straight line. Charts with `smooth: false` and bar charts are unchanged. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- **Visible change on published sign-in steps:** in a `social_login` block with `button_text_align: "leading"`, every button's icon sits in one column as wide as the widest icon, so the labels line up. Each label used to start right after its own icon, up to 11 points apart; a button without an icon keeps the column empty. Centred buttons and `provider_layout: "icon_row"` are unchanged. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- **Visible change on published paywalls:** a paywall with no `layout.padding` draws its page padding at **24** on every side, as the console does. It was 20, so its content is 8 points narrower and starts 4 lower. **Not every paywall changes:** one with a stored `layout.padding` keeps its value, and the console editor stores one on every save (20 until now), so a paywall saved there looks the same. Set `layout.padding: 20` to keep the old look on the others. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall).
- **Visible change on published onboarding flows (iOS):** a text style's `text_decoration` (`underline`, `line-through`, or both) is drawn on every surface that takes a text style, as on Android and in the console. Outside a paywall iOS ignored it. No API change.
- From the native SDKs: on Android, an onboarding step's content starts 16 under the top bar on a flow published under the newest placement rules (`placement_rules: 3`), as on iOS. Flows published before keep their place until they are published again. No API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- On an onboarding flow **published from now on** (`settings.placement_rules: 3`, set by the console on every publish), the row with the back control, the progress bar and the nav accessory ends where the console previews it. A flow published before keeps its row exactly as it is until it is published again. A bar placed in the row (`progress_placement: "nav_row"`) starts 60 points from the left edge and ends 16 from the right. Before, it runs from 75 to 24 on iOS and from 84 to 84 on Android, where a skip link, a pill or a step counter also sits 48 further in because room is kept for a close button that is not shown. The row's inset (`dismiss_button_style.inset`, 8 unset) still moves both ends. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding#the-top-bar).
- From the native SDKs: on an onboarding flow published from now on, a back sign written as a character (`‹`, `<`) sits in the middle of its place; the font put it lower. Size and weight stay, and a flow published before does not change. No API change.
- From the native SDKs: **a pending purchase never shows the paywall's failure banner.** A paywall purchase that ends
  pending (Ask to Buy on iOS, a Google Play `PENDING` purchase such as a slow payment method) has not failed: it completes
  later through `onPurchaseCompleted`. It no longer runs `post_purchase.on_failure` even when one is authored. The
  paywall stays open with its button enabled; `purchase_pending` and `onPaywallPurchaseFailed` with `errorType`
  `pending` are unchanged. No API change.
- From the native SDKs: **visible change on published surveys:** a survey with `appearance.dismiss_allowed: false` stays on screen until Submit: the iOS swipe down and Android Back are ignored. Unset or `true` is unchanged. No API change. See [Surveys](https://docs.appdna.ai/sdks/react-native/surveys).
- From the native SDKs: **visible change on published paywalls (iOS):** the price line under a `segmented_toggle` takes the plans section's authored price colour, as on Android. Unset is unchanged. No API change. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall).
- From the native SDKs: **visible change on published paywalls (iOS):** in a `single_hero` section only the selected plan draws the selected border; the hero loses it once another plan is chosen, as on Android. No API change. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall).
- From the native SDKs: **visible change on published paywalls (iOS):** in a `single_hero` section the hero's unstyled price leaves the accent once another plan is chosen, as on Android. No API change. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall).

### Fixed

- From the iOS SDK: a paywall opened from a Debug build on a real iPhone no longer crashes with "Thread stack size exceeded". Release builds were never affected. No API change.
- From the iOS SDK: a block whose object field arrives in the wrong shape (for example a button's `style` written as `"text"`) is drawn with that field ignored, as on Android. On iOS a row of a filled button and a text button used to draw only the first button. No API change.
- From the native SDKs: on Android, an onboarding step with no pinned button scrolls its content to the foot of the screen; long content was cut off above it. **Visible on published flows** with such steps. No API change.
- From the native SDKs this release wraps: on iOS a `single_hero` plans section heroes the default plan with a "More options" link to the other plans, as Android already did. No API change.
- From the native Android SDK: on Android, RevenueCat's Test Store purchase dialog (and any provider dialog that
  `react-native-purchases` or another provider shows on your app's Activity) appears over an AppDNA paywall. It was drawn
  under the paywall, which stayed on "Processing..." until it was closed. No API change.
- From the native SDKs: on Android, a `text` button is a bare label (no side padding, no 58dp minimum width), so an
  auto-width one in a row sits the row's `spacing` after the text beside it, as on iOS. No API change.
- From the native SDKs: a paywall legal line's `[label](appdna://restore)` link runs Restore Purchases when tapped (it
  opened as an address, which restored nothing). No API change.
- From the Android SDK: an unknown icon name draws a tinted question-mark circle, as on iOS (it was a plain "?").

## [1.0.32] — 2026-12-15

### Changed (source-breaking)
- From the native SDKs this release wraps: the paywall's Back button (`dismiss.back`) is its own action, not the close.
  A Back tap emits `paywall_back` (no `paywall_close`), and `AppDNAPaywallDelegate` gains `onPaywallBack(paywallId)`,
  called before `onPaywallDismissed`. Shown from an onboarding flow, Back returns the user to the step that opened the
  paywall instead of taking the flow's dismiss route; shown on its own it closes the paywall. **Source-breaking for
  type-checking:** the TypeScript `AppDNAPaywallDelegate` lists every method, so an object typed as it must add
  `onPaywallBack` (an empty `() => {}` is enough). At runtime a delegate without it is skipped, as before. The native `DismissReason` enum gains a `back` case, which
  breaks an exhaustive `switch`/`when` in native host code. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall).

### Added
- From the native SDKs: balanced title line breaks: an onboarding `heading` with `field_config.text_wrap: "balance"`, a survey whose `theme.text_wrap` is `"balance"` (its question titles) and an in-app message with `content.text_wrap: "balance"` wrap their titles close to equal, with no word alone on the last line; unset keeps the greedy wrap. No API change.
- `AppDNAOnboardingDelegate.onSignInRequested?(flowId, stepId)` → `Promise<boolean>` (absent = `false`), for the new `sign_in` button action ("Open app sign-in", such as "I already have an account"). Answer `true` when your app opens its own sign-in: the flow closes without `onOnboardingDismissed`. With `false`, no handler, no answer or a late answer, the SDK opens the in-flow sign-in step the button names, or ends the flow as a dismissal.
- From the native SDKs: In dark appearance, a paywall or onboarding step with no page background (the system page) gets a dark value only where an authored colour would not read on the system's dark page: low-contrast text is lifted (hue kept), a vanishing button becomes a light one with a readable label, a vanishing border a visible one. Colours on their own fill and colours that already read are untouched; your own dark colours win; light appearance is unchanged. No API change.
- From the native SDKs: In-app messages in dark appearance draw a dark surface: a colour with no `content.dark` value gets a dark default (a light background becomes `#1C1C1E`, text that would not read becomes the readable light ink, a button that would vanish becomes `#F5F5F7`, a label that would not read on its button becomes the readable ink on it). A `content.dark` value still wins. A message whose background is already dark is unchanged; light appearance is unchanged. No API change.
- From the native SDKs: Content blocks inside an in-app message take their dark colours too: each block's own `dark` map is merged over it, then a colour that would not work on the dark message gets a derived one (near-neutral text becomes the matching light grey, coloured text keeps its hue and is lightened until it reads 4.5:1, a label is judged on its own fill, a light fill becomes `#2C2C2E`, an invisible stroke `#48484A`, a vanishing button `#F5F5F7`). No API change.
- From the native SDKs: An onboarding flow has a dark variant: in dark appearance every `dark` map in the flow (`settings.dark`, a step's `layout.dark`, any block, nested object or list item) is merged over its owner; `settings.dark.background` and a step's `layout.dark.background` are the dark page. The variant re-resolves when the appearance changes and keeps the step and the answers. A flow with no `dark` map draws as before. No API change.
- From the native SDKs: A paywall merges `layout.dark` over `layout` in dark appearance (`layout.dark.background` is the dark page), as it already did every `dark` map inside its drawn parts. No API change.
- From the native SDKs: An onboarding flow's `settings.content_padding` (the step's side inset) and `settings.block_spacing` (the gap between a zone's top-level blocks) are drawn when set; unset keeps the platform's own. A text field's `field_style.dark` colours draw in dark appearance. No API change.
- From the native SDKs: A paywall `promo_input` section draws its own look: `input_bg_color`, `input_border_color`, `input_text_color`, `input_placeholder_color`, `input_border_width`, `input_font_size`, `button_bg`, `button_text_color`, `button_font_size`, `button_font_weight`, with dark values through the section's `config.dark`; unset keeps today's field, each ink read off its own fill. No API change.
- From the native SDKs: A survey's free-text field draws the theme's `input_*` keys (fill, border, border width, focus border, text, placeholder, corner radius), in light and in the dark theme; unset keeps today's field. No API change.

### Changed
- From the native SDKs: **on Android, some published designs look different after this update, with no republish.** A background gradient on an onboarding step, a survey or a styled container with unevenly spaced stops draws its colours at the positions you authored (they were spread evenly). Every survey gradient, on its background and its button, now spans the box it is drawn in (it ran over a fixed 1000 px), and so does a diagonal one on a step. Any paywall page gradient other than two colours at 0 and 100 draws every colour at its position (the second was stretched to the end and later ones were not drawn). In an onboarding flow published since the newer placement rules (November 2026), a child of a vertical `row` with both a width and a `horizontal_align` is drawn at its width (it filled the row). A paywall CTA section with its own padding, background or border draws its button at full height, with the section's box around it (the padding was taken out of the button). A paywall `image` or `spacer` section with its own padding keeps its full height too, so a small picture can appear where none was drawn. A "No thanks" text link on a paywall with a footer row is drawn above that row (it was below it). An onboarding image with a fixed width, a `height` and no `image_fit` fills its box and is cropped (the whole picture was drawn inside it). No API change.
- From the native SDKs: **on iOS, some published designs look different after this update, with no republish.** A background gradient on an onboarding step, a survey or a styled container draws its colours at the positions you authored (they were spread evenly). A paywall button with no `cta_height` is 56 points tall (about 52 before), and its label is bold when no `cta_font_weight` is set (semibold before). `carousel_cards` plan cards are 16 points wider and sit `card_gap` apart (12 when unset). **The default measurement ruler looks different:** all its ticks stand on one line with the numbers in a row below, and the selected tick is under the needle (the short ticks floated beside the long ones, and the selected tick was beside the needle). No API change.
- From the native SDKs: on Android, a `row` keeps its authored `spacing` when `row_distribution` is `center` or `end`, and when its children take the whole row (`column_ratios`, filling columns, a filling vertical row), as iOS draws it. It was dropped for every distribution but `start`. A row with no spacing authored is unchanged.
- From the native SDKs: on Android, an onboarding `image` with a fixed `element_width` draws its authored `image_fit` (it was always contained) and, at a width of 32 to 40, its authored `height`. With `image_fit` unset, an image with both a fixed width (above 40) and a `height` now fills its box and is cropped (it was contained), as on iOS and in the console; with no `height` it is still contained. A width under 32 still draws in a 32dp box.
- An unauthored trial line (`trial_text_color` unset) whose accent is below WCAG AA on a light card is drawn in that accent darkened just enough to reach 4.5:1. A dark card, an accent that already reads and an authored colour look the same as before. Android's default `vertical_stack` card ignored an authored `trial_text_color` and now takes it. Shared fixture `dto_parsing/plan_offer_colours`.
- An unauthored savings line (`savings_text_color` unset) is drawn in a green that reads at WCAG AA on the plan's card. It was always `#22C55E`, which is 2.3:1 on white, so an unselected plan's "Save 53%" was hard to read on a light paywall. Now `#22C55E` stays wherever it reads (every dark card, so those paywalls look the same); otherwise the paywall accent is used where it reads, else the dark green `#166534`. The accordion and Android's default `vertical_stack` card used to ignore an authored `savings_text_color` and now take it. The console preview draws an unselected plan's savings line in this colour too, as the SDKs do; on `vertical_stack` and card layouts it used the card's text colour. Shared fixture `dto_parsing/plan_offer_colours`.
- From the native SDKs: on Android, an `orbiting_icons` loader item whose `icon` is a name (`sparkles`) draws its glyph, as iOS does, instead of printing the word. Emoji are unchanged; a name with no glyph draws nothing.
- `onMessageAction` and `onOnboardingCompleted` arrive once the SDK's screen is gone (the native SDKs now call them after the message or the flow has closed), so a screen or modal opened from either callback stays up. No JavaScript API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- From the native SDKs: on Android, an unstyled paywall plan card matches iOS: the selected card is the brand accent at 10% over the page (it was grey on a white page), an unselected one white at 10% with a 1pt grey edge. No API change.
- From the native SDKs: a step leaves no gap above a `spacer` or a `divider`, as the console draws it (each stood 12pt lower). No API change.
- From the native SDKs: an onboarding date wheel's day and month columns loop, and a button gated on the wheel stays inactive until the user moves it (the wheel stores `<field_id>_untouched: true` beside the opening date until then). No API change.
- From the native SDKs: a block_style without a border_radius no longer clips its content (iOS), as in the console. No API change.
- From the native SDKs: on iOS, a page-sheet step with a cover background picture starts below the safe area again. No API change.
- From the native SDKs: on iOS, a divider inside a row keeps only its bottom margin, as in the console. No API change.
- From the native SDKs: on iOS, rating stars are the console's star_size squares, and horizontal_align leading/trailing place a block like left/right. No API change.
- From the native SDKs: on iOS, a stacked select option's wrapped centred title centres every line. No API change.
- From the native SDKs: the Lucide names `pencil` and `arrow-up-right` draw their icon on iOS and Android instead of a question mark. No API change.
- From the native SDKs: on iOS, an onboarding `spacer` with a `block_style` fill or border draws its box, as on Android. No API change.
- From the native SDKs: on iOS, an image with `bleed_top` as a paywall's first section reaches the top edge through the status bar, and a `stack` with no children and a `block_style` draws its own box, as on Android.
- From the native SDKs: the named icon `fire` draws an outline flame, as the console does, instead of the colour emoji. No API change.
- From the native SDKs: Android draws a paywall's feature chips one text line tall, as iOS does (rows ~7dp closer). No API change.
- From the native SDKs: a paywall plan takes its own price weight on its card (`price_font_weight`); unset keeps today's price. No API change.
- From the native SDKs: a paywall's body stops at the pinned group's top edge on iOS as on Android, and a `cta` section's `pinned_overlays_body: true` runs it on under the group instead. No API change.
- From the native SDKs: a line chart's series badge pill (`series_badge_text`) draws its text dark on a light series `color` and white on a dark one. No API change.
- An onboarding back glyph authored as a leftwards arrow (`settings.back_button_style.icon`: `←` or `⟵`) is drawn as a line arrow `icon_size` wide, the same shape on iOS, Android and the console, instead of the font's arrow character, whose width is the font's own.

### Fixed
- **Apps on React Native 0.79 and newer (Expo SDK 53 and newer) can bundle the SDK.** Bundling stopped with "Could not
  find component config for native component", because the built package left the description of `<AppDNAScreenSlot>`'s
  native view to the app's bundler without the types it needs. The package now ships that description ready-made. Tested
  with release bundles on React Native 0.76.9, 0.79 and up to 0.89. No API change. On 1.0.31 and earlier, see
  [installation](https://docs.appdna.ai/sdks/react-native/installation#react-native-0-79-and-newer-on-sdk-1-0-31-and-earlier).
- From the native iOS SDK: an app that lists `ai.appdna.sdk.eventUpload` in `BGTaskSchedulerPermittedIdentifiers` and never
  registers it could crash when it went to the background with events queued. It no longer
  does; the events are sent the next time the app is open. To turn background upload on in a bare React Native app, see
  [installation](https://docs.appdna.ai/sdks/react-native/installation#optional-upload-events-in-the-background-on-ios).
- **Expo: the config plugin loads.** `expo prebuild` stopped with "Unable to resolve a valid config plugin for
  @appdna-ai/react-native-sdk", because the package shipped `app.plugin.js` without listing it in its `exports`.
- **Expo: the config plugin only raises the iOS deployment target.** It wrote 16.0 even where Expo needs more, so
  `pod install` failed on Expo SDK 56 and newer ("required a higher minimum deployment target"). It now uses the highest
  of what the project has, 16.0 and your `deploymentTarget` option, for the pods and for the app target. Before, the app
  target stayed at 15.1 on Expo SDK 52 to 55, where a Swift file that imports the SDK does not compile. An option below
  16.0 is not used, and the prebuild says so.
- **Xcode 27: iOS apps with the SDK build.** Xcode 27 refuses a pod target below iOS 15.0 ("The iOS Simulator
  deployment target 'IPHONEOS_DEPLOYMENT_TARGET' is set to 11.0, but the range of supported deployment target versions
  is 15.0 to 27.2.x"), and some of the SDK's pods (gRPC, BoringSSL-GRPC, leveldb, abseil, nanopb, GoogleUtilities,
  lottie-ios, RiveRuntime) declare 9.0 to 14.0. With Expo, the config plugin now raises every pod below your app's
  deployment target in the Podfile's `post_install`; it never lowers one. A bare app whose React Native does not do this
  itself (0.79 does not, 0.89 does) adds the snippet from the installation page.
- **iOS: `<AppDNAScreenSlot>` draws on React Native 0.81 and later (Expo 54+).** Their codegen no longer finds a
  component by crawling the package, so the slot drew React's "Unimplemented component: <AppdnaScreenSlotView>" and sent
  no slot events. The package now names it in `codegenConfig.ios.componentProvider`.
- **iOS: Expo SDK 52 (React Native 0.76) apps link.** The link stopped at "Undefined symbols: _AppdnaScreenSlotViewCls":
  React Native 0.76 declares that function with C linkage and the package defined it with C++ linkage.
- **iOS: Expo SDK 56 apps compile.** Expo 56 builds the package's pod as a static library, where the generated Swift
  header is not reachable as `<appdna_sdk_react_native/appdna_sdk_react_native-Swift.h>` ("file not found"). The
  package now falls back to the quoted form when the framework form is not there.
- Expo: the config plugin no longer adds `ai.appdna.sdk.eventUpload` to `BGTaskSchedulerPermittedIdentifiers`. Nothing in
  this package registers that background task, so the entry did nothing for an app.
- From the native Android SDK: a paywall CTA section with a `style.container` padding keeps its button's height. The padding was taken out of the button, so a 48 button drew 19 to 28 tall. The section's padding, background and border are now around everything in it (consent line, button, Restore, "No thanks", footer row), as the console draws it, and they no longer cut the button's glow. On iOS that box is still around the button only. An `image` or `spacer` section with a padding keeps its height as well; a small padded picture was not drawn at all. No API change.
- From the native Android SDK: a child of a vertical onboarding `row` with both an `element_width` (points, or a percentage below 100) and a `horizontal_align` keeps its width, placed by the row's `align_items`, as iOS and the console draw it; it was drawn as wide as the row. This applies to flows published since the newer placement rules (November 2026, `settings.placement_rules: 2`), with no republish; a flow published before then is unchanged until it is published again. No API change.
- From the native SDKs: on Android, a `text_link` dismiss ("No thanks") under a paywall CTA sits 8 dp below the button, inside its section, as the console previews it; it was a 48 dp row lower down. No API change.
- From the native SDKs: a full-content `segmented_toggle` draws an unselected segment's unauthored savings and trial lines in colours that read on its track. No API change.
- From the native SDKs: on Android, a `single_hero` plans section heroes the default plan, as iOS does (it heroed the first). No API change.
- From the native SDKs: Android leaves no half gap above and below a paywall's features list, as iOS draws it. No API change.
- A deep link that arrived before your Dart / JS deep-link delegate existed (a push that cold-launched the app) was lost.
  The native SDK now holds it and delivers it when you call `AppDNA.deepLinks.setDelegate`. Native registers its deep-link forwarder only once JS has a delegate.
- From the native SDKs: on Android, a paywall opens on its default plan with the CTA enabled, the close control shown (unless it has an authored delay) and the content below the status bar from its first frame; it used to flash a faded CTA with no plan and no close. No API change.
- From the native SDKs: on Android, a `Restore Purchases` link in a paywall `legal` row pinned to the bottom zone above the CTA restores when tapped (it did nothing). No API change.
- From the native SDKs: on Android, a one-tap `product_as_cta` plan in a paywall section pinned to the bottom zone buys when tapped, and a promo code in a pinned `promo_input` (or in the leading pane of a wide window) reaches the delegate instead of being refused. No API change.
- From the native SDKs: Android draws a paywall testimonial's `author_style` on the `minimal` layout, as iOS does. No API change.
- From the native SDKs: on iOS, a paywall spacer section is the whole gap between its neighbours, as in the console (it drew 16pt more on each side). No API change.
- From the native SDKs: a block sized in points keeps its top margin outside its size, and an image with a px width and a height fills that box, as the console draws them. No API change.
- From the native SDKs: `answer_contains` on a multi-select question routes when the chosen list holds the value (it never matched on iOS or Android). No API change.
- From the native SDKs: on iOS, an authored `line_height` puts lines exactly `line_height x size` apart, as the console and Android do (they were about 0.19 x size further apart). No API change.
- From the native SDKs: on Android, an onboarding block's negative `block_style` margin now draws as on iOS (it lifts the block, or the next one, by that much) instead of being dropped, and a margin mixing negative and positive sides renders. No API change.
- From the native SDKs: one press leaves an onboarding step at most once. Tapping a `social_login` block's email provider calls the host twice (`email_login` and the older `social_login`), and each answer could move the flow; on Android the next step was skipped. Both calls are still made and the `social_login` answer decides, so a host that handles only `social_login` works as before and no host has to handle `email_login`; the `email_login` answer is used only when the `social_login` one does not move the flow on (a block, a stay, an unhandled reply). An answer for a step already left, or a flow already completed or dismissed, is ignored, and an identical tap still being answered is not sent again. No API change.
- From the native SDKs: a published onboarding block or message block whose `block_style` mixes negative and positive margins carries each negative side under `signed_margin_*` (with `0` under `margin_*` for older SDKs); the signed value is drawn where present. No API change.
- From the native SDKs: a help glyph after a paywall footer note chip (`footer_note_help_icon`, `footer_note_help_color`, `footer_note_help_url`); unset draws none. No API change.
- From the native SDKs: a paywall consent checkbox's space above the button (`consent_gap`, 0-40); unset keeps today's. No API change.
- From the native SDKs: a paywall icon-disc timeline's step spacing (`step_gap`) and a per-item disc ring (`items[].icon_border_color`, `disc_border_width`); unset keeps today's. No API change.
- From the native SDKs: a paywall pinned panel's top inset (`pinned_panel_top_inset`, 0-40); unset keeps today's 20. No API change.
- From the native SDKs: a `stacked_pair` chart takes `value_font_weight` and `average_line_style` (`dotted`); unset keeps today's. No API change.
- From the native SDKs: a paywall guarantee can be one inline row, the icon then the text (`guarantee_layout: inline`); unset keeps today's. No API change.
- From the native SDKs: a before/after `stacked_pair` chart can join its panels into one card with a divider (`panels_joined`, `divider_color`) and set each title line's weight (`title_font_weights`); unset keeps today's. No API change.
- From the native SDKs: an onboarding `input_password`'s show / hide eye takes `field_config.reveal_icon_color` and `reveal_icon_size` (12-40 pt); unset keeps today's eye. No API change.
- From the native SDKs: a paywall icon-disc timeline takes `icon_style: outline`, drawing each disc glyph as its outline symbol, and a paywall footer note chip its icon (`footer_note_icon_style: outline`); unset keeps today's filled glyphs. No API change.
- From the native SDKs: a paywall segmented capsule toggle takes one weight for every plan name (`segmented_font_weight`) and an icon-disc timeline its step body size (`item_subtitle_font_size`); unset keeps today's. No API change.
- From the native SDKs: a segmented progress bar can have unequal segments (`segment_weights`); unset keeps equal segments. No API change.
- From the native SDKs: a measurement ruler can shade its band from the leading edge to the needle (`ruler_fill_color`); unset keeps today's ruler. No API change.
- From the native SDKs: a measurement ruler takes its tick width, lengths, spacing and the unit label's weight (`tick_width`, `tick_height`, `major_tick_height`, `tick_spacing`, `unit_font_weight`); unset keeps today's ruler. No API change.
- From the native SDKs: a measurement ruler takes its centre needle's width and length (`needle_width`, `needle_height`); unset keeps today's needle. No API change.
- From the native SDKs: each onboarding `social_login` provider takes `icon_size` (10-48) for its glyph; unset keeps today's sizes. No API change.
- From the native SDKs: a headline slider takes `stop_icon_size` and `slider_track_inset`; unset keeps today's look. No API change.
- From the native SDKs: a measurement ruler's major ticks take their own colour (`major_tick_color`); unset keeps `tick_color`. No API change.
- From the native SDKs: each onboarding `social_login` provider takes `icon_spacing` (0-40), the space between its glyph and its label; unset keeps today's. No API change.
- From the native SDKs: a headline slider takes its thumb's size and drop shadow (`slider_thumb_size`, `slider_thumb_shadow_*`); unset keeps today's thumb. No API change.
- From the native SDKs: a date wheel's selection band takes its own colour (`wheel_band_color`); unset keeps the highlight at 10%. No API change.
- From the native SDKs: an onboarding orbiting-icons loader takes `progress_line_gap`, the space between its progress
  line and the orbit; unset keeps today's. No API change.
- From the native SDKs: an onboarding date wheel takes a larger band row (`wheel_selected_font_size`) and a vertical-only drum squash (`wheel_row_scale`); unset keeps today's wheel. No API change.
- From the native SDKs: a paywall icon-disc timeline's rail can continue below the last step, fading out (`connector_tail`); unset keeps today's rail. No API change.
- From the native SDKs: a paywall plan takes its own name type on its card (`label_color`, `label_font_size`, `label_font_weight`); unset keeps today's name. No API change.
- From the native SDKs: a paywall `segmented_toggle` with `segmented_width: hug` takes `segmented_padding`, the space on each side of a plan name, to set its capsule control's width; unset keeps today's. No API change.
- From the native SDKs: a paywall `header` section's image takes alt text (`alt`), read as an image section's is: blank is decorative. No API change.
- From the native SDKs: a paywall's content can fade into its pinned button area (`pinned_fade_color`, `pinned_fade_height` on the `cta` section). No API change.
- From the native SDKs: a paywall consent checkbox's ring takes its own colour and width (`consent_checkbox_border_color`, `consent_checkbox_border_width`); unset keeps today's ring. No API change.
- From the native SDKs: a paywall consent checkbox can be round and sized, and the CTA it gates need not be faded (`consent_checkbox_shape`, `consent_checkbox_size`, `consent_dims_cta`). No API change.
- From the native SDKs: a paywall close control can be a bare glyph, a ringed glyph or three dots (`dismiss.glyph_background`, `dismiss.glyph`). No API change.
- From the native SDKs: a paywall CTA button takes a height (`cta_height` on the `cta` section, 36–80). No API change.
- From the native SDKs: an onboarding `input_select` takes `display_style: "wheel"`, a single-choice spinning wheel of its option labels (`wheel_visible_rows`, `wheel_row_height`, `wheel_font_size`, `wheel_band_color`). No API change.
- From the native SDKs: an onboarding `calendar_month` takes `weekday_format`, `weekday_font_size`, `day_font_size`, `month_label_font_size`, `month_label_font_weight` and `month_label_chevron` in `field_config`; unset keeps today's look. No API change.
- From the native SDKs: a grid onboarding `input_select` tile takes `field_config.grid_cell_vertical_alignment` (`top`, `center`, `bottom`); unset is `center` on both platforms (Android used to pin the content to the top). No API change.
- From the native SDKs: an onboarding step takes `progress_override` (0-1): the continuous progress bar is drawn that full on the step instead of by the step count; unset keeps the count. No API change.
- From the native SDKs: an onboarding `button` takes `field_config.button_underline: true`, which underlines its label (never its icon) on every variant, a link-style "Log in"; unset keeps today's look. No API change.
- From the native SDKs: an onboarding `button` takes a drop shadow on its own shape (`field_config.button_shadow_color`, `button_shadow_blur`, `button_shadow_x`, `button_shadow_y`), active and inactive alike, never on a `text` button; unset keeps today's look. No API change.
- From the native SDKs: a consent-gated paywall CTA takes `cta_disabled_bg_color` / `cta_disabled_text_color` on the `cta` section, drawn unfaded while the unticked box gates it; unset keeps the fade. No API change.
- From the native SDKs: a paywall CTA button can have pointed ends (`cta_shape: "pointed"`, a hexagon). No API change.
- From the native SDKs: a paywall `text_link` dismiss and an extra button take a font weight (`dismiss.font_weight`, `extra_buttons[].font_weight`). No API change.
- From the native SDKs: a paywall CTA button can draw a chunky "3D" bottom edge (`border_bottom_width`, `border_bottom_color` on the `cta` section). No API change.
- From the native SDKs: a paywall CTA's second line can sit under the button, outside it (`cta_subtitle_position: "below"`). No API change.
- From the native SDKs: a paywall `image` section takes `bleed_top: true`, which runs a first-section hero up under the status bar with no band above it. No API change.
- From the native SDKs: a paywall `header` section takes a tier badge (`badge_text`, drawn as a filled pill above or beside the title; unset draws none). No API change.
- From the native SDKs: a paywall `image` section takes `image_frame: "phone"`: the image is drawn as a phone's screen inside a device frame, cut off at the section's foot (unset keeps the flat image). No API change.
- From the native SDKs: a paywall `features` section takes `layout_type: "centered"`: every row is centred in the section, its icon beside centre-aligned text (unset keeps the leading list). No API change.
- From the native SDKs: a paywall `segmented_toggle` takes `segmented_height` and `segmented_font_size` to size its capsule
  control; unset keeps today's size. No API change.
- From the native SDKs: paywall plan cards and `grouped_list` rows take `radio_style` (`dot`), `radio_unselected_style`
  (`filled`) and `radio_size` for the selection indicator; unset keeps today's circle. No API change.
- From the native SDKs: a paywall `features` section's columns and row gap (`feature_columns`, `feature_gap`) now draw on Android as on iOS. No API change.
- From the Android SDK: a `social_login` press is no longer held by the step's required fields, as on iOS. The step still
  waits for your `onBeforeStepAdvance` answer. No API change.
- From the native SDKs: `tap_anywhere_advances` and `auto_advance_seconds` no longer move the flow past a step with a
  sign-in action. No API change.
- From the native iOS SDK: a keychain that refuses a read or write no longer drops the anonymous id and the identified
  user across a relaunch (they are also kept in the SDK's own UserDefaults suite, and the failure is logged). No API change.
- From the native SDKs: a purchase made on a paywall shown inside a running experiment is sent to the AppDNA server
  with its `experiment_id` (either bucket) as well as its `paywall_id`, so the subscription is attributed to both. No
  API change.
- From the native SDKs: a survey's response is sent and `survey_completed` is tracked at Submit, while the thank-you is
  on screen, once. `onSurveyCompleted` is called at Submit on Android, and on iOS once the survey has left the screen, so
  a screen you show from it, a React Native `<Modal>` included, stays up. With a thank-you animation the released SDKs sent the response 2.5 s later, and leaving in between
  could lose the response (killing the app; on Android also Back, a tap outside or a theme change). Closing the thank-you early is never reported as a dismissal. A review
  prompt or a feedback form waits until the thank-you has closed, and so do in-app message triggers. No API change.
- From the native iOS SDK: a subscription bought before your app had the AppDNA SDK could be reported as a NEW purchase (`purchase_completed`
  with its price, `subscription_started`, `onPurchaseCompleted`) when it renewed while the app was open. It no longer is.
  Released versions do this once per subscriber; purchases reported earlier are not corrected by the update. No API change.
- From the native iOS SDK: an Ask to Buy or interrupted purchase that is approved while the SDK is starting is now reported
  (`purchase_completed`, `onPurchaseCompleted`): the SDK listens to StoreKit from the start instead of after its first
  subscription check. A transaction StoreKit cannot verify is still skipped, and now logs a warning. No API change.
- From the native iOS SDK: a survey swiped away before Submit is reported (`survey_dismissed`, `onSurveyDismissed`) and no longer stops every
  later survey from showing until the app is relaunched.
- From the native SDKs: a button gated on an Agreement that holds several consents (`cta_dependencies`) now turns active
  as its consents are ticked; it stayed inactive with every box ticked. No API change.

### Added
- From the native SDKs: links to screens in your own app go to `AppDNA.deepLinks.setDelegate`'s `onDeepLinkReceived`
  from every surface (push, in-app message, onboarding, paywall, AppDNA screen), with `appdna_source` in `params`; with
  no delegate the system opens them. See [Deep links](https://docs.appdna.ai/sdks/react-native/deep-links#opening-screens-in-your-app).
- `appleSignInOnAndroid` in `configure` options (Android only, default false): your app runs Sign in with Apple on
  Android (Apple's web flow), so an onboarding Social Login block draws its Apple button there. Unset, it stays hidden
  on Android, as before. iOS always draws it. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- From the native SDKs this release wraps: dark mode colours for onboarding flows (`settings.dark`) and paywalls (a
  `dark` map beside the button and plan-card colours). Configured in the console; no API change. See
  [Paywall](https://docs.appdna.ai/sdks/react-native/paywall).
- From the native SDKs: a paywall close control on a rounded square in an authored fill (`dismiss.glyph_background: rounded_square`, `glyph_corner_radius`, `glyph_bg_color`), a shadow / glow under the CTA (`button_shadow_*`) and a header `top_inset`; unset keeps today's. No API change.
- From the native SDKs: an onboarding slider headline's stop can be an image (`{ image_url }`) and the other stops' opacity is authorable (`stop_icon_inactive_opacity`); unset keeps today's. No API change.
- From the native SDKs: a line chart's `compare_fill: above_baseline`, a fill only where the second line rises above its first value. No API change.
- From the native SDKs: a chart's top guide line can sit at an authored value (`grid_top_value`); unset keeps today's guide lines. No API change.
- From the native SDKs: a line chart's comparison fill, comparison caption offset and series badge (`compare_fill`, `compare_label_offset_*`, `series_badge_*`); unset keeps today's. No API change.
- Any onboarding block takes `field_config.rotation` (degrees, -45 to 45): it is drawn turned about its centre without moving its neighbours. A child of a `stack` takes `field_config.stack_offset_x` / `stack_offset_y`, a nudge from its place that may reach past the stack's edge (a face popping out of a tilted card's corner). Unset keeps today's look. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- A child of an onboarding `stack` takes `field_config.stack_align` (one of nine places, `top_left` to `bottom_right`), which wins over the stack's `alignment` for that child only: a tag top-left, a caption bottom-left and a lock icon in the centre of one card. Unset keeps the stack's alignment. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- An onboarding `timeline` block can draw every item on its own card joined by the connector (`field_config.item_card_color`, `item_card_radius`, `current_card_border_color`), with an item's `icon` in its disc and the connector below a completed item in `completed_color`; `field_config.line_width` sets the connector's thickness. Unset keeps the dots-and-line timeline. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- An onboarding `carousel` block takes `field_config.peek` (points of the next page shown at the trailing edge), `spacing` (the gap between pages) and `show_indicators: false` (no dots); unset keeps one full-width page with dots. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- An onboarding `row` with a fill, border or blur takes `field_config.row_padding` (0-48) for its inner inset; set, the children are clipped to its corners so a filled child (a header band) runs flush to the card's edge (unset keeps 12 inside a border, else 0).
- An onboarding select's round radio takes `field_config.radio_size` (diameter, default 22) and `field_config.radio_stroke_width` (default 2), drawn in `radio_border_color` once either is set (unset keeps today's radio).
- An onboarding stacked select takes `field_config.option_indicator_gap` (points, 0–40), the space between the radio or checkbox and the rest of its row; unset keeps the row's spacing.
- An onboarding `agreement` takes `field_config.checkbox_corner_radius` (points, 0–11; unset 6, `0` a square box) and `field_config.agreement_font_size` (points, 10–24) for its consent text; unset keeps today's look.
- An onboarding `date_wheel_picker` takes `field_config.wheel_selected_font_weight` (100–900) for the row in its band; unset keeps it bold. On Android an authored `font_size` now sizes every row, as on iOS (it was ignored: 18 in the band, 14 elsewhere).
- An onboarding `rating`'s stars and label line up on the side its `horizontal_align` names (`left` / `right`), inside the block too; they were always centred within it. Unset keeps them centred.
- An onboarding select's unselected disc (`radio_unselected_fill_color`) takes `radio_size` when it is set, matching the selected ring; it was a fixed 22. Unset keeps 22.
- An onboarding step takes `content_on_nav_row: true`: its content starts at the top of the chrome rows, which are drawn over it, so a title can sit beside the back chevron. Unset keeps the content below the chrome.
- A segmented onboarding `progress_bar` takes `field_config.segment_fill: "proportional"`, which fills the segments to `progress_value` (else `filled_segments / total_segments`) so the fill can end part-way through a segment, and `field_config.segment_track_shape: "capsule"`, which rounds only the bar's outer ends; unset keeps whole segments, each rounded by `corner_radius`.
- Each onboarding `social_login` provider takes `font_weight` (100–900, rounded to the nearest 100; a number or numeric string) for its label; unset keeps semibold (600).
- An onboarding nav-row icon button (`nav_accessory` with `type: icon`) takes `button_size` (the circle's diameter, 16–64, default 32) and `border_width` (the ring's weight, 0.5–6, default 1.5). Unset draws the same 32 / 1.5 button as before.
- An onboarding flow takes `settings.nav_divider` (`color`, `thickness` 0.25–8, default 1): a hairline across the full width at the foot of the chrome, in no height. A step's own `nav_divider` replaces it and `{ "hidden": true }` removes it there. Unset draws no line.
- An onboarding step takes `bottom_zone_floats: true`: its bottom zone (the pinned CTA) floats over the scrolling content, which runs on under it, with an optional `bottom_zone_fade` (`color`, `height` 0–300, default 48) behind it. Unset keeps the content ending above the zone.
- A paywall icon-disc `timeline` takes `title_inline: true` (each title and subtitle as one paragraph), and a stacked `plans` section takes `strikethrough_position: before_subtitle` (the struck original price leads the subtitle line instead of sitting with the price). Unset keeps both as today.
- An onboarding `date_wheel_picker` takes `field_config.wheel_band_shape: "capsule"` (a capsule selection band) and `field_config.wheel_column_layout: "packed"` with `field_config.wheel_column_gap` (0–80, default 24), which sizes each column to its widest value and centres them; unset keeps the radius-8 band and even columns.
- An onboarding `date_wheel_picker` takes `field_config.wheel_row_height` (24–60, the row pitch) and `field_config.wheel_row_angle` (0–30 degrees per row), which bends the rows round a drum so they bunch up and shrink away from the band; unset keeps the flat wheel.
- An onboarding `date_wheel_picker` takes `field_config.wheel_column_order` (`dmy`, `mdy` or `ymd`) to fix the order of its day, month and year columns, and `field_config.wheel_month_format: "full"` to name the months in full (unset keeps the locale's order and the short names).
- Onboarding `rich_text`, a `heading` with a colour run and an `agreement`'s copy take `field_config.link_underline: false` to draw their markdown links in the link colour with no underline (unset keeps them underlined; `++text++` still underlines); a paywall `legal` section takes `link_underline: false` for its links the same way.
- An onboarding `input_password` block takes `field_config.show_reveal_toggle: false` to draw no show / hide toggle (unset keeps it).
- From the native SDKs this release wraps: a `social_login` block can draw its providers as round icon-only buttons in one row (`provider_layout: "icon_row"`). Configured in the console; no API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- From the native SDKs this release wraps: a button with `cta_dependencies` can stay hidden until they hold (`cta_unmet_display: "hidden"`). Configured in the console; no API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- From the native SDKs this release wraps: a button drawn inactive can draw its label and icon in their own colour (`cta_disabled_text_color`). Configured in the console; no API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- From the native SDKs this release wraps: a `social_login` provider takes `show_icon` (an envelope on the email button, or no glyph). Configured in the console; no API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- From the native SDKs this release wraps: an `orbiting_icons` loader can hold still (`orbit_duration_ms: 0`) and draw a thin progress line above the orbit (`show_progress_line`). Configured in the console; no API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- From the native SDKs this release wraps: a text input or location input can centre or right-align its placeholder and text (`field_config.input_text_align`). Configured in the console; no API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- From the native SDKs this release wraps: a stacked select can draw its unselected radios as filled discs (`field_config.radio_unselected_fill_color`). Configured in the console; no API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- The native SDKs draw a `chart` with `chart_type: "stacked_pair"` (a before / after pair of stacked-bar panels); nothing to call from this package.
- From the native SDKs: `settings.sign_in_test_mode` on an onboarding flow, honoured only with the sandbox environment and
  an `adn_test_` key. Off by default. No API change.
- With no onboarding delegate, a step webhook may still answer the Social Login element's email provider (`email_login`): it carries no credential and only opens your app's own form. Every other sign-in or account action still needs `onBeforeStepAdvance`.
- Sign-in inside onboarding: answer `onBeforeStepAdvance` with type `complete` or `completeWithDeepLink` (with `url`). The
  flow ends and the link (or the pressed button's "After sign-in, open") opens. "Forgot password?" can open its own step.
- From the native SDKs this release wraps: an onboarding flow's `settings.status_bar_scrim: false` turns off the shade
  Android draws behind the status bar on a photo or dark step, so the background reaches the top edge as on iOS.
  Configured in the console; no API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).
- From the native SDKs this release wraps: a survey question starts at the top under a header bar or the progress bar, and `image_position: "trailing"` draws its image beside the title. No API change. See [Surveys](https://docs.appdna.ai/sdks/react-native/surveys#rich-media).
- An in-app message's close control can sit top-left (`content.close_button_position: leading`). See [In-app messages](https://docs.appdna.ai/sdks/react-native/in-app-messages#close-button-corner).
- From the native SDKs this release wraps: survey info text, a `multi_choice` selection limit with its counter, and a header bar. No API change. See [Surveys](https://docs.appdna.ai/sdks/react-native/surveys#info-text-selection-limits-and-a-header-bar).
- From the native SDKs this release wraps: a full-width plan badge strip, a grouped plan list and an edge-to-edge
  paywall image. Configured in the console; no API change. See
  [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall#full-width-plan-badge-grouped-plan-list-and-edge-to-edge-image).
- From the native SDKs this release wraps: a comparison table content block for onboarding and messages. No API
  change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding#comparison-table-block).
- From the native SDKs this release wraps: a paywall FAQ section (questions that expand to their answers). No API
  change. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall#faq-section).
- From the native SDKs this release wraps: a ruler-style onboarding slider (`field_config.slider_style: "ruler"`).
  No API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding#ruler-style-slider).
- From the native SDKs this release wraps: survey choice options drawn as wrapping chips or a two-column grid
  (`choice_config.display_style`). Configured in the console; no API change. See
  [Surveys](https://docs.appdna.ai/sdks/react-native/surveys#option-layout-rows-chips-or-grid).
- From the native SDKs this release wraps: award laurels, big-number stats and a press-logo row as a `social_proof` content block and as paywall `social_proof` sub-types `award` / `stats` / `logos`. No API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding#social-proof-awards-stats-logos).
- From the native SDKs this release wraps: a **`chart` block and paywall section** (a line or bar graph of 2–12
  labelled points with an optional highlighted point) on onboarding steps, in-app message content blocks and paywalls.
  No API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding#chart).
- From the native SDKs this release wraps: paywall packs (consumables and add-ons) with a large count, a per-unit
  price in the user's currency, and a `{price}` token in the button text. Configured in the console; no API change.
  See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall#packs-consumables-and-add-ons).
- From the native SDKs this release wraps: several survey questions on one screen (consecutive questions with the
  same `page` share a screen and one Next). Configured in the console; no API change. See
  [Surveys](https://docs.appdna.ai/sdks/react-native/surveys#several-questions-on-one-screen).
- `AppDNA.billing.setPurchaseController(...)`: keep RevenueCat or Adapty (their React Native SDKs) for purchases and let
  AppDNA paywalls buy through them. The native SDK calls your controller for a paywall plan tap and the restore button.
- From the native SDKs this release wraps: a paywall whose body is longer than the screen draws a scroll cue (a short
  fade with a small down chevron) above the pinned CTA while more of the body is below. No API change. See
  [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall).
- From the native SDKs this release wraps: inline rich text (bold, italic, underline, colour and link spans) in
  paywall, message and survey text; a paywall or modal message presented as a bottom sheet or a centred card; content
  blocks in an in-app message; and a survey question subtitle. Configured in the console; no API change. See
  [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall), [In-app messages](https://docs.appdna.ai/sdks/react-native/in-app-messages)
  and [Surveys](https://docs.appdna.ai/sdks/react-native/surveys).

### Fixed
- From the native SDKs this release wraps: the paywall close button no longer covers a first section that is not a
  header or a hero image. No API change.
- From the native SDKs this release wraps: a modal or fullscreen in-app message taller than the screen scrolls its
  copy and keeps its buttons pinned and tappable at the foot, instead of pushing the CTA off screen. No API change.
  See [In-app messages](https://docs.appdna.ai/sdks/react-native/in-app-messages#long-content).
- From the native SDKs this release wraps: a numbered list's numbers are drawn at full strength in the list's text
  colour, so they meet WCAG AA contrast. No API change.
- From the native SDKs this release wraps: the `radio_list` plan style draws rounded rows with the authored selected
  colours, a larger price and the trial and savings lines; new `trial_text_color` / `savings_text_color` on the plans
  section. No API change. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall).
- From the native SDKs this release wraps: unstyled placeholders, loading-checklist rows and survey / message captions
  meet a 4.5:1 contrast. No API change.
- From the native SDKs this release wraps: a paywall icon grid draws picker icon names (`zap`, `check`) as icons.
  No API change.
- From the native SDKs this release wraps: an unstyled testimonial card on a dark paywall is readable (a faint tint
  instead of a near-white card under light text). No API change.

## [1.0.31] — 2026-11-29

### Added
- From the native SDKs this release wraps, an emoji-scale question can show captions under its first and last face
  (`emoji_config.low_label` / `high_label`). No API change.

### Changed
- Wraps iOS SDK 1.0.94 and Android SDK 1.0.66: surveys and in-app messages take their chrome (option borders, the
  selected state, the progress track, a 52pt button and a 44pt close target) from their own colours. New survey theme
  keys and message content keys are listed on the [Surveys](https://docs.appdna.ai/sdks/react-native/surveys) and
  [In-app messages](https://docs.appdna.ai/sdks/react-native/in-app-messages) pages. No API change.

## [1.0.30] — 2026-11-27

### Fixed
- From the native SDKs this release wraps (iOS 1.0.93, Android 1.0.65), a Lottie block saved before its playback rate
  moved to `lottie_speed` plays at the number it carries under `speed`, and a social-proof section whose
  `review_count` is display text keeps the rest of the section on iOS. Android no longer reports a comparison table's
  header-list `columns` as a dropped value. No API change. See [Rich media](https://docs.appdna.ai/sdks/react-native/rich-media).

### Changed
- From the native SDKs this release wraps (iOS 1.0.93, Android 1.0.65), a paywall with no `post_purchase.on_success`
  closes itself 2 s after a successful purchase, if your app has not already closed it, and `onPaywallDismissed`
  fires. On iOS, the SDK's own close no longer closes the screen the paywall was presented from. No API change. See
  [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall).

## [1.0.29] — 2026-11-26

### Fixed
- An onboarding next-step rule whose target is a step of the same flow goes to that step when the step's id begins
  with `screen_` (how the Console names the steps it creates), instead of ending the flow, from the native SDKs this
  release wraps. No API change. See [Onboarding](https://docs.appdna.ai/sdks/react-native/onboarding).

## [1.0.28] — 2026-11-25

### Fixed
- A plan's `{{savings_percent}}` no longer overstates the saving when an authored price writes its currency in letters
  between the amount and its unit (`"25,00 zł per month"` against `"29,99 zł per month"` now reads 16%, not 93%), from the
  native SDKs this release wraps. No API change. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall).

## [1.0.27] — 2026-11-23

### Fixed
- A plan's badge is drawn in the `pill_selector`, `segmented_toggle` and `product_as_cta` plan layouts on both
  platforms, from the native SDKs this release wraps. No API change. See [Paywalls](https://docs.appdna.ai/sdks/react-native/paywall).

## [1.0.26] — 2026-11-22

### Added
- In-app messages honour segment targeting (`segments` / `exclude_segments`, membership resolved by AppDNA for the
  current user), from the native SDKs this release wraps. Until the user's membership has arrived, a message with
  segments is not shown. No API change. See [In-app messages](https://docs.appdna.ai/sdks/react-native/in-app-messages).

### Fixed
- A `{{savings_percent}}` badge on a plan whose authored price is a per-month figure (`"$5.00/mo"` on an annual plan) states the real saving ("save 74%" against $19.99/mo, not "save 97%"), from the native SDKs this release wraps. No API change.

## [1.0.25] — 2026-11-21

### Fixed
- Audience rules: `gte` and `lte` no longer match a user who has no value for the trait, or a value that is not a number, from the native SDKs this release wraps. No API change.

### Added
- Android: the plugin lists the native SDK's public fallback repository, `https://us-east1-maven.pkg.dev/pure-tracer-487109-m9/appdna-sdk`, after `mavenCentral()`. Add the
  same line to your app's Android repositories so it resolves a native release Maven Central has not shown yet.
  See [Fallback repository](https://docs.appdna.ai/sdks/react-native/installation#fallback-repository-artifact-registry).
- In-app messages and surveys honour audience rules (user traits and install attribution), from the native SDKs this
  release wraps: a message or survey with rules triggers only for a user they match, and presenting a survey by
  placement skips one whose rules do not match. No API change. See
  [Target content by acquisition source](https://docs.appdna.ai/sdks/react-native/api-reference#target-content-by-acquisition-source).
- `AppDNA.setAttribution(payload)` and `AppDNA.waitForAttribution(timeoutMs?)` → `Promise<boolean>`, and the
  `AttributionPayload` type: hand AppDNA the attribution your MMP's on-device callback delivers, so audience rules can
  target any acquisition field on the first launch. See
  [Target content by acquisition source](https://docs.appdna.ai/sdks/react-native/api-reference#target-content-by-acquisition-source).
- `AppDNA.getAnonymousId()` → `Promise<string | null>`: the anonymous ID AppDNA keys this install's events by. Pass it
  to your mobile measurement partner (AppsFlyer, Adjust, Singular) as its customer user ID before the MMP starts.
  Stable for the life of the install; `null` on Android until `configure` has been called. See
  [Mobile measurement partners](https://docs.appdna.ai/sdks/react-native/api-reference#mobile-measurement-partners).

## [1.0.24] — 2026-11-19

### Added
- Events from onboarding flows, paywalls, in-app messages and surveys carry `content_version` and, while an item shows
  another item's content (Serve instead), `content_source_id`, from the native SDK this release wraps. No API change.
  `PaywallContext.customData` cannot set either key.

## [1.0.23] — 2026-11-17

Feature parity: iOS 1.0.86. Wraps iOS 1.0.86 / Android 1.0.58.

### Added

- **Onboarding links open in a Custom Tab on Android (native Android).** As iOS opens them in its in-app browser. The
  native Android SDK now depends on `androidx.browser`; no API change.

- **Sheets inside a step (native iOS 1.0.86 / Android).** A step's sheets slide up over it, opened by a button or by
  Continue; their answers are the step's and arrive in `onBeforeStepAdvance` / `onOnboardingCompleted`. No API change.

- **`onValidateInput` on the onboarding delegate (native iOS 1.0.86 / Android 1.0.58).** A text input set to "Check
  with your app" in the console asks your app whether its value is acceptable; answer
  `{status: 'valid' | 'invalid', message?}` or null for no answer. Not implementing it gives a plain text input. The
  bridge waits the field's own timeout. See Onboarding → Checking a value with your backend.

- **Social Login draws Meta's official Facebook mark (native iOS 1.0.86 / Android).** The blue mark on a light or
  outlined button, the white mark on a dark fill. No API change.

- **Part of a heading in its own colour, and Justify for headings and rich text (native iOS 1.0.86 / Android).** No
  API change.

- **One Agreement element can hold up to five consents (native iOS 1.0.86 / Android).** Each answer arrives in the
  step's responses as its own boolean, `<field_id>.<consent_id>`. No API change.

- **A generated message's or paywall's animation and video play (native iOS 1.0.86 / Android).** The native
  renderers draw an in-app video hero in a modal on iOS too, play an autoplaying paywall video section with no controls,
  and treat a blank animation or video URL as no media. Nothing changes in this package's API.

- **A Share button action (native iOS 1.0.86 / Android 1.0.58).** Onboarding buttons, in-app message CTAs and
  paywall extra buttons can open the phone's share sheet with text and an optional link set in the console. The
  native SDK does it; no API change.
- **`AppDNA.push.setSdkDisplaysForwardedMessages(enabled)`** (Android; does nothing on iOS). An app that forwards
  every AppDNA message from its own Firebase messaging handler can let the native SDK display what it forwards;
  AppDNA then sends the device data-only messages, so deliveries are confirmed in the background too.
- **Push deliveries are confirmed by the device** (native SDKs: iOS 1.0.86, Android). On Android the native
  messaging service confirms AppDNA pushes in the background too (AppDNA sends it data-only messages); on iOS the
  AppDNA Notification Service Extension confirms a push that arrives while the app is closed, and, with an App Group
  named under `AppDNAAppGroup`, hands it to the app for `push_delivered`. Nothing changes in the wrapper's API.

- **A step that advances by itself can show a countdown** (native SDKs: iOS 1.0.86, Android 1.0.58). `auto_advance_indicator` on the step; drawn by the native step host. Nothing changes in the wrapper's API.
- **A button can depend on other elements on its screen** (native SDKs). `field_config.cta_dependencies` keeps a
  button inactive in the native renderer until the named conditions hold. Nothing changes in the wrapper's API.
- **A Select that advances on the pick can ask first** (native SDKs). `field_config.advance_confirm` opens a
  confirmation dialog in the native renderer before the step moves on. Nothing changes in the wrapper's API.
- **A Select can say whether the pick was right** (native SDKs). `field_config.correct_values` marks the correct
  option(s) and the native renderer shows a right or wrong message under the options once the user has answered.
  Nothing changes in the wrapper's API.
- **An "Add widget to home screen" button action** (native SDKs: iOS 1.0.86, Android 1.0.58). On Android the
  native SDK asks the launcher to pin the app's own home-screen widget; on iOS, where no app can add a widget, it
  shows the how-to sheet written in the console. The step then advances with `widget_status` (`added`,
  `not_added` or `unavailable`) in its answers. The widget itself lives in the native projects (a WidgetKit
  extension in `ios/`, an `AppWidgetProvider` in `android/`); nothing changes in the wrapper's API.
- **Consent signal (native iOS 1.0.86 / Android).** The native SDKs now send AppDNA one consent signal when the
  analytics decision is set or changes, when the user changes while declined, and at each launch while declined,
  so the server can honour the decision on messages it sends. No API change: `setConsent` works as before, and it
  can now be called before `configure`.

- **A Select or segmented question can start with an author-set answer** (native SDKs: iOS 1.0.86, Android 1.0.58).
  `field_config.default_value` is drawn selected and recorded as the answer when the question shows, so it arrives in
  the step's responses as if tapped. A restored or host-set answer wins. Nothing changes in the wrapper's API.

### Changed

- **A stack child's width is honoured on both platforms (native iOS 1.0.86 / Android).** Flows published from now on.
  No API change.

- **An unaligned block narrower than its row is centred on both platforms (native iOS 1.0.86 / Android).** Applies to
  flows published from now on; a flow published before keeps its placement until it is published again. No API change.

- **The first-launch deferred-link check reads the pasteboard / clipboard only when it holds a link (native iOS
  1.0.86 / Android).** Text that is not a link is never read, so iOS shows no "Allow Paste?" prompt and Android 12+
  shows no "pasted" toast for it. A web page should copy `https://yourapp.com/install?appdna_visitor=<id>`; iOS no
  longer reads the older `appdna:visitor:<id>` text. No API change.

- **Every date picker works in the app's time zone, a date-only one too (native iOS 1.0.86 / Android).** Its opening
  day, `today` / relative bounds and `allow_past` / `allow_future` follow the app's zone; a form step's time and
  date-and-time fields store the wall time in that zone with its offset. Nothing changes in this package's API.

- **An image with no description is decorative, and screen readers skip it.** An onboarding image block, a
  paywall image section or a screen image section whose Alt text is blank or unset is now hidden from VoiceOver and TalkBack
  (it was announced as "Image", or with no description); one with Alt text is read as that text, as an image. An
  in-app message's image and a survey question's image have no description field, so they are always skipped.

- **On a wide window, a surface is a centred column, and a wide landscape window splits it** (native SDKs: iOS
  1.0.86, Android 1.0.58). Onboarding steps, paywalls, full-screen messages and surveys are at most 560 points wide; a
  landscape tablet or unfolded foldable shows a step's visual, a paywall's pitch or a message's hero beside the rest.
  A resize, fold or rotation keeps the step, the answers and the selected plan. Nothing changes in the wrapper's API.

- **A required segmented question starts with nothing selected** (native SDKs). Continue waits for a pick; an
  optional one still starts on its first option. Nothing changes in the wrapper's API.

### Fixed

- **Android: system Back on an onboarding step goes to the previous step (native Android).** As the flow's back
  arrow does; it closed the whole flow. No API change.

- **A long segmented answer wraps to two lines on both platforms (native iOS 1.0.86 / Android).** No API change.

- **A bare-number `element_width` / `element_height` is points on both platforms (native iOS 1.0.86 / Android).** No
  API change.

- **A text input's focused and error border colours follow one rule on both platforms (native iOS 1.0.86 / Android).**
  No API change.

- **A selected segment's fill covers its whole cell when a neighbour's label wraps (native Android).** No API change.

- **A "link" button inside an option's bottom sheet opens on iOS too (native iOS 1.0.86).** It already opened on
  Android. No API change.

- **"Maybe later" on a permission step no longer raises the OS permission prompt (native iOS 1.0.86 / Android).** On
  a permission step that has a `permission` button, a decline button authored as `next` now advances without asking.
  No API change.

- **Text inputs are named for VoiceOver and TalkBack (native iOS 1.0.86 / Android).** Each onboarding text input
  carries its label, else its placeholder, as its accessibility name. Nothing changes in this package's API.

- **A required field's asterisk trails a wrapped label (native iOS 1.0.86 / Android).** Nothing changes in this
  package's API.

- **The selected segment of `input_segmented` draws its authored colour (native iOS 1.0.86 / Android).** It was the
  system grey on iOS. Nothing changes in this package's API.

- **A chip is as wide as its label, on one line (native iOS 1.0.86 / Android).** `input_chips` no longer splits a
  label inside an equal grid cell on iOS. Nothing changes in this package's API.

- **`survey_question_answered` is sent once per question, not once per keystroke (native iOS 1.0.86 / Android).** A
  typed answer is sent when the user moves on with Next or Submit. Nothing changes in this package's API.

- **A survey stays above the keyboard while an answer is typed (native Android).** The native renderer moves a
  bottom-sheet or modal survey up when the keyboard opens for a free-text question, so Submit stays tappable; it was
  covered, and a tap there typed a letter. Nothing changes in this package's API.

- **A queued event batch is deleted only when the server refuses its content** (native iOS 1.0.86 / Android). A 401,
  403, 404, or an error page from a tunnel or proxy in front of the API, keeps the events instead of deleting them; only
  a 400, 413 or 422 carrying the AppDNA API's JSON error body drops a batch, counted. The native SDK does it; no API
  change. The consent signal follows the same rule: a 401 / 403 / 404 or a
  proxy's page is retried instead of dropping the signal until the next launch.

- **An in-app message triggered while the app is in the background is shown when the user opens the app** (native SDKs). A message whose trigger event fires during a background launch (a silent push, a background task) was drawn into the background scene on iOS, counted shown while nobody could see it, and dropped on Android. Both now hold it and show it the next time the app comes to the foreground, if it is still published, inside its dates and allowed by its frequency. Nothing changes in the wrapper's API.
- **The Date Picker draws the style chosen in the console, and can pick a range of days** (native SDKs): `picker_variant` is honoured on Android, an inline Date field draws its variant, and `selection_mode: "range"` answers `start/end` with `_start`, `_end` and `_days`. Nothing changes in the wrapper's API.
- **A linear style for the measurement wheel picker** (native SDKs): `measurement_style: "linear"`, a vertical slider beside the value with one locked unit, sized by `linear_height`, `track_width` and `thumb_size`, thumb in `thumb_color`. Nothing changes in the wrapper's API.
- **Every colour of a measurement wheel picker can be set** (native SDKs). The `wheel` and `dial` styles take `band_color`, `band_text_color` and `row_text_color`, and every style takes `unit_color`, `label_color`, `toggle_active_text_color` and `toggle_text_color`. Nothing changes in the wrapper's API.
- **`app_open` is tracked on a cold launch too** (native SDKs: iOS 1.0.86, Android 1.0.58). It was tracked only
  when the app returned from the background; it is now tracked once each time the app comes to the foreground,
  the launch included. Nothing changes in the wrapper's API.
- **A plan's savings figure is computed from the prices drawn.** `{{savings_percent}}` in a plan's `badge` or `savings_text` is filled by the native SDKs from the prices the paywall shows (the store's once it answers), and the text is hidden when no figure can be worked out.
- **Onboarding flows and surveys can be asked for by name.** `AppDNA.onboarding.presentByPlacement(placement)` and `AppDNA.surveys.presentByPlacement(placement)` forward the name to the native SDK. `presentOnboarding()` with no id now presents the app's default flow.
- **A placement can be a name of your own.** `presentPaywallByPlacement` / `presentByPlacement` already take any string; a paywall's placement may now be any name set in the console. Ties between several live paywalls on one placement resolve the same way on every launch, in the native SDKs.
- **An archived, unpublished or deleted flow, paywall or survey stops showing.** After a config fetch, every
  onboarding flow, paywall and survey the server no longer lists is dropped from memory and from the cached
  config, so it does not come back after a restart. An empty list means none are live. A failed fetch
  (offline, an error) removes nothing. Before, a device kept serving every one it had ever fetched.
- Android: **An event upload is one request.** When a reused connection dropped after a batch was sent, OkHttp
  re-sent the batch on its own, outside the queue's retry and backoff, so a batch could reach the server more
  times than the retry policy allows. The upload (in the app and in the background worker) now makes one
  request per attempt and leaves the retry to the queue.
- **Option labels and summary headlines are readable on any step.** An unstyled option label in a Select
  (options without their own fill) and a `summary_screen` headline with no `text_color` take their ink from
  what is behind them; before, labels were dark on a dark step and the headline white on a light one.
- **Unstyled rich text and lists are readable on dark screens.** A `rich_text` or `list` block with no colour
  takes its ink from what is behind it, as text does; before, it was dark on a dark step or fill.
- iOS: **unstyled headings and text inside a dark row or section background are drawn light**, as on Android.
- iOS: **an `animated_loading` block that sets `variant`** draws that variant, as on Android.
- **Text inside a zoned section background is readable.** Unstyled text in a `section_background` takes its ink
  from the zones behind it (one zone: its colour; several: any dark zone means light text). Before, it took the
  step's background, so it could be dark on a dark zone.
- iOS: **the rating block stores its answer** at its `field_id`, as on Android.
- iOS: **Multi-buttons no longer draws a button your data hid**, matching Android.
- **Onboarding image alt text is set in the Console**, in the image block's new "Alt text" field, and read
  out as the image's accessibility label. A blank value is now announced as "Image", as an unset one is
  (it was announced as nothing).
- **Paywall images use their Alt Text as the accessibility label.** The Console's "Alt Text" on an image
  section (`alt`) is now read out by VoiceOver and TalkBack; before, it was saved and ignored.
- **In-app messages honour "Allow Dismiss" and "Dismiss Delay".** With dismissal off, a message draws no
  close button or dismiss text and ignores a tap on its backdrop (and the Android **Back** button); with a delay of N seconds, the close
  button appears after N seconds and the message can't be dismissed before then. The CTA and the secondary
  button keep working, and a message with neither stays dismissable, so the user always has a way out.
  Applies to banner, modal, fullscreen and tooltip messages. Before, the SDK always showed the close button.

- **A select answer drawn in text shows the option's label** (native SDKs). A `{{responses.…}}` or
  `{{onboarding.…}}` token naming a Select, Segmented or chips answer draws the picked label (several, comma-joined),
  also after a relaunch, for a default or host-set answer, and when two steps share a field id. The answer your app
  receives is unchanged: it is still the option's value. Nothing changes in the wrapper's API.
- **Readability and layout fixes in the native renderers** (native SDKs). A paywall's pinned plans sit on the
  paywall's own colour (iOS); a list on its own card spans its row; a summary tile keeps its words whole and a row of
  tiles shares one height; a paywall with no background draws a readable header; unstyled controls, the close control
  and Skip follow the step's background rather than the phone's appearance; Android's status-bar icons follow the
  step's background; the date wheel's rows fade at its edges; a compact date sheet draws in one appearance (iOS); an
  in-app message draws its authored font and sizes (iOS); Android's paywall close circle, plan-card selection circle,
  plan badge and feature-list check colour match iOS. Nothing changes in the wrapper's API.
- **A rule on a number answer matches however the number was written** (native SDKs). A 4-star rating now matches a
  rule written as `4` or `"4"`. Nothing changes in the wrapper's API.
- iOS: **one tap on a button moves a tap-anywhere step once**; it could skip the next step.
- iOS: **a step the user has scrolled stays where they put it**, even when the SDK's own scroll lands late.

### Added

- **`animated_image`: one long image scrolling in a seamless loop** (native SDKs: iOS 1.0.86, Android 1.0.58). Drawn by the native renderers; nothing changes in the wrapper's API.
- **A block's background can reach past it on each side** (native SDKs: iOS 1.0.86, Android 1.0.58). `field_config.background_bleed_top` / `_bottom` / `_left` / `_right` take `"edge"` or a number of points; the native renderers draw it. Nothing changes in the wrapper's API.

## [1.0.22] — 2026-11-04

Wraps iOS 1.0.85 / Android 1.0.57.

### Security

- iOS: the package requires Cloud Firestore 12.19.3 or later. Firebase reported that Cloud Firestore's Apple SDK compiles in TLS root certificates that trusted intermediate certificate authorities whose private keys were compromised (eMudhra, revoked on 17 October 2026). A network attacker holding such a certificate could impersonate the Firestore servers to an app built with an older Firestore. Firestore 12.19.3 removes them; no 11.x release has the fix. **Rebuild and republish your app** after
  updating. Android is not affected.

### Fixed

- In-app message buttons open their link on both platforms, including a CTA saved as `{type, value}`
  (the shape the console writes), which before only dismissed the message.

## [1.0.21] — 2026-11-03

Wraps iOS 1.0.84 / Android 1.0.57. Rendering, billing and networking live in the native SDKs, so
every native change below reaches a React Native app with no JavaScript change.

### Installation

- **iOS: the package carries the AppDNA iOS SDK.** CocoaPods Trunk stops accepting new pods on
  2 December 2026, so the iOS SDK is no longer a separate `AppDNASDK` pod: this package compiles it in
  its own pod. Your `Podfile` names nothing for AppDNA; remove a `pod 'AppDNASDK'` line if you added one.
  The SDK's dependencies (Firebase, Google Maps, Lottie, Rive) still install from CocoaPods.

### Added

- **`AppDNA.paywall.skipNextAutoDismissOnRestore(true)`**. A successful restore that finds
  products dismisses the paywall; calling this before the user taps Restore keeps it up for that
  presentation, so you can confirm or upsell on it. iOS, Android and Flutter already had it.
- **`AppDNA.isReady()`**. Resolves whether `configure()` has finished. A `present…` call made
  before then now logs that the SDK is not ready yet instead of "Onboarding flow not found".
- **`onConfigurationIssue(surface, id, detail)`** on the lifecycle delegate: part of a
  published config could not be decoded and was dropped while the rest still renders; `detail`
  carries the field's path and the reason. The SDK also tracks `sdk_decode_dropped`.
- **`onEventTracked(name, properties)`** on the lifecycle delegate: called for every event
  the SDK tracks, right after it is queued, for forwarding AppDNA analytics into your own pipeline.
- **`getLocationData` includes `mapbox_id` and `place_id`**, set on an answer resolved from a
  tapped Mapbox or Google suggestion.

### Changed

- **Android: push token on first launch** (Android 1.0.57). The token was requested before the SDK's
  own Firebase app existed, so the first launch registered none (or, in an app with its own Firebase, one
  AppDNA cannot send to).

- **Android: Play Billing Library 8**. Google Play refuses an app update built on Play
  Billing Library 7, which every app using 1.0.20 or earlier got from the native Android SDK. Android
  1.0.56 builds on Billing 8.0.0, so an app on this version can publish to Play again.

### Fixed

- **Android: a trait holding `null` is kept**. `identify` dropped any trait that was or held
  a `null`, including the object `getLocationData` resolves (it holds `null` for each unset key), so
  passing a location answer as a trait sent nothing.
- **Android: a flow the OS ends in the background closes at once**, with a warning, instead
  of after a 15-second wait, and `onboarding_flow_dismissed` is sent. (It is not resumed, because
  `configure` runs from JavaScript after Android restores the screen.)

### Native SDK changes: paywalls

- **Prices, billing periods and free trials come from the App Store and Google Play**, with the authored values as the fallback; `use_store_price: false` keeps the authored price.
  A free trial is shown only when the user is eligible for it.
- **Fixed (Android): a subscription purchase starts the free trial the paywall shows**.
  Without an `offerToken` the native SDK bought the base plan, so Play charged the full price from day
  one while the paywall said "1 week free trial".
- **A failed purchase leaves the paywall usable on both platforms**: a bottom
  banner (Android drew a full-screen card over the purchase button), whose retry runs the purchase
  again; on iOS a tap on the purchase button while the banner is up now buys.
- **A purchase button on a multi-plan paywall names the plan it will buy**, unless
  `cta.name_plan` is `false`; `cta.plan_format` rewords it.
- **New authoring reaches devices**: sections pinned with `zone: "bottom"`,
  `element_style` on every element, `tab_groups`, countdown variants and
  styling, `sort_order`, a plan's `period`, social-proof caption
  and author.
- **`onPaywallAction` reports `cta_tapped`** (never sent on iOS before), **`plan_changed`,
  `link_tapped`, `custom` and `feature_selected`**.
- **The particle effect fires on its authored trigger**, and after a successful purchase rather than
  on the tap.
- **A paywall's unauthored colours follow the page, not the phone**:
  light paywalls no longer draw blank sections on Android, and iOS no longer changes with the phone's
  appearance.
- **Fixed (Android): an entitlement change is reported on a renewal**, a grace period or a
  billing-retry recovery, not only when the product changes.

### Native SDK changes: onboarding

- **A dropdown-style Select can be multi-select**: with `multi_select` the default dropdown is a
  multi-pick menu that stores a list, records each pick for `{{selected.<field_id>.<n>.…}}`, honours
  `max_selections` and closes after each pick. A multi-select field's stored value now draws and records
  the same way on iOS and Android, also when a host writes it mid-step.
- **New step behaviour**: `auto_advance_seconds`, `wait_for_host` and `tap_anywhere_advances`, `skip_to_step`, `dismiss_button_style`, `request_store_review` and the
  `rate_app` button action, and the flow's Celebration Effect.
- **Lottie and Rive render on iOS**, instead of a placeholder box. The iOS SDK now depends on
  `lottie-ios` 4.6+ and `RiveRuntime` 6.x. Rive state-machine inputs apply on both platforms.
- **Sign in with Google draws Google's official mark**; info banners gain an icon,
  colour and link options; form fields honour their authored style,
  `min_length` and `validate_format`; `bubble_scroll` category rows and same-step visibility
  conditions; a media gallery title.
- **Unstyled text and controls follow the step's background**: light on a dark,
  gradient or image step, unchanged on a light one.
- **Location fields resolve a tapped suggestion** and support Google as a provider, with Google's
  attribution drawn for you. Location settings now reach the Location content block on
  both platforms.
- **Fixed: a button with an unrecognised action keeps the step's answers**; a question step
  the user comes back to shows their choice; a dropdown select opens its option sheet;
 `{{onboarding.<step>.<field>.city}}` resolves; a circular countdown's ring moves.
- **Fixed (Android):** a block-based step no longer draws a Skip over a bottom-zone Continue;
  typed text and an interactive chat step survive a rotation; a nested answer reads
  back the same after a relaunch; a map pans with a drag and no longer stalls the app when
  its step opens; an empty `layout.content_blocks` falls back to the step's blocks;
 the location field counts characters as a user sees them and its Search key closes
  the keyboard.
- **Fixed (Android): rich text draws as on iOS**: CommonMark emphasis, strikethrough, code spans and
  escapes, HTML entities (`&amp;` as `&`), and a link to an international host
  opens the same domain as on iOS.

### Native SDK changes: surveys, push, targeting and events

- **Store reviews are never pre-screened by a survey's answers**; `review_prompt_accepted` /
  `review_prompt_declined` are no longer sent.
- **Fixed: emoji answers are scored against the question's own scale**; the feedback
  form appears after a negative answer and records how it ended; likert
  questions render on iOS; `neq` / `in` / `not_in` trigger conditions work and an unknown
  `frequency` means `once`.
- **iOS reports `push_dismissed`** for every AppDNA push.
- **Targeting**: a trait counts as present only when non-null; an operator the SDK does not
  implement matches nobody instead of everyone, and `not_exists` works.
- **Fixed: a null trait is kept** and `{{user.x | fallback}}` takes the fallback for it; a deferred deep link survives a launch with no network; one wrongly-typed field no
  longer drops a whole iOS flow, paywall or survey; compressed responses are read on Android.
- **`store_listing_opened` carries `store`** on both platforms.
