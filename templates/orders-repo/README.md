# Vaultora custom reels (private)

Keep this repository **private**: it holds customers' photos.

## Make a custom reel
1. Get the customer's permission to use their photos, and 2 clear photos (faces visible, JPG). WhatsApp photos are fine.
2. Copy `orders/sample-anniversary` to `orders/<new-order-id>` and put the photos in its `photos/` folder as `1.jpg`, `2.jpg`.
3. Edit `order.json`: `id` (same as the folder name), names, the story lines (Hindi words in Devanagari, English in Latin, captions in Latin Hinglish), and a scene prompt per line. Scene `image` names must be new for every order (e.g. `rp-1`, `rp-2`).
4. Actions → **order-render** → Run workflow → type the folder name.
5. About 10 minutes later the video is in **Releases** → `order-<id>`. Watch it, then send it to the customer.

Secrets needed (Settings → Secrets and variables → Actions): `ELEVENLABS_API_KEY`, `GEMINI_API_KEY`.
Cost per reel: about 5 scenes on Gemini (roughly ₹15) plus about 300 ElevenLabs credits.
