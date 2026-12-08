const CACHE = "mama-yarik-153bdc589c";
const PRECACHE = [
  "./assets/frames/boy/block_1.png",
  "./assets/frames/boy/block_2.png",
  "./assets/frames/boy/block_3.png",
  "./assets/frames/boy/crouch_1.png",
  "./assets/frames/boy/crouch_2.png",
  "./assets/frames/boy/damage_1.png",
  "./assets/frames/boy/damage_2.png",
  "./assets/frames/boy/damage_3.png",
  "./assets/frames/boy/fall_1.png",
  "./assets/frames/boy/fall_2.png",
  "./assets/frames/boy/fall_3.png",
  "./assets/frames/boy/idle_1.png",
  "./assets/frames/boy/idle_2.png",
  "./assets/frames/boy/idle_3.png",
  "./assets/frames/boy/idle_4.png",
  "./assets/frames/boy/jump_1.png",
  "./assets/frames/boy/jump_2.png",
  "./assets/frames/boy/jump_3.png",
  "./assets/frames/boy/jump_4.png",
  "./assets/frames/boy/jump_5.png",
  "./assets/frames/boy/jump_attack_1.png",
  "./assets/frames/boy/jump_attack_2.png",
  "./assets/frames/boy/kick_1.png",
  "./assets/frames/boy/kick_2.png",
  "./assets/frames/boy/punch_1.png",
  "./assets/frames/boy/punch_2.png",
  "./assets/frames/boy/punch_3.png",
  "./assets/frames/boy/run_1.png",
  "./assets/frames/boy/run_2.png",
  "./assets/frames/boy/run_3.png",
  "./assets/frames/boy/run_4.png",
  "./assets/frames/boy/run_5.png",
  "./assets/frames/girl/block_1.png",
  "./assets/frames/girl/block_2.png",
  "./assets/frames/girl/block_3.png",
  "./assets/frames/girl/crouch_1.png",
  "./assets/frames/girl/damage_1.png",
  "./assets/frames/girl/damage_2.png",
  "./assets/frames/girl/damage_3.png",
  "./assets/frames/girl/fall_1.png",
  "./assets/frames/girl/fall_2.png",
  "./assets/frames/girl/fall_3.png",
  "./assets/frames/girl/idle_1.png",
  "./assets/frames/girl/idle_2.png",
  "./assets/frames/girl/idle_3.png",
  "./assets/frames/girl/idle_4.png",
  "./assets/frames/girl/jump_1.png",
  "./assets/frames/girl/jump_2.png",
  "./assets/frames/girl/jump_3.png",
  "./assets/frames/girl/jump_4.png",
  "./assets/frames/girl/kick_1.png",
  "./assets/frames/girl/kick_2.png",
  "./assets/frames/girl/kick_3.png",
  "./assets/frames/girl/kick_4.png",
  "./assets/frames/girl/punch_1.png",
  "./assets/frames/girl/punch_2.png",
  "./assets/frames/girl/punch_3.png",
  "./assets/frames/girl/punch_4.png",
  "./assets/frames/girl/run_1.png",
  "./assets/frames/girl/run_2.png",
  "./assets/frames/girl/run_3.png",
  "./assets/frames/girl/run_4.png",
  "./assets/frames/kirill/block_1.png",
  "./assets/frames/kirill/block_2.png",
  "./assets/frames/kirill/block_3.png",
  "./assets/frames/kirill/crouch_1.png",
  "./assets/frames/kirill/crouch_2.png",
  "./assets/frames/kirill/damage_1.png",
  "./assets/frames/kirill/damage_2.png",
  "./assets/frames/kirill/damage_3.png",
  "./assets/frames/kirill/fall_1.png",
  "./assets/frames/kirill/fall_2.png",
  "./assets/frames/kirill/fall_3.png",
  "./assets/frames/kirill/idle_1.png",
  "./assets/frames/kirill/idle_2.png",
  "./assets/frames/kirill/idle_3.png",
  "./assets/frames/kirill/idle_4.png",
  "./assets/frames/kirill/jump_1.png",
  "./assets/frames/kirill/jump_2.png",
  "./assets/frames/kirill/jump_3.png",
  "./assets/frames/kirill/jump_4.png",
  "./assets/frames/kirill/jump_5.png",
  "./assets/frames/kirill/jump_attack_1.png",
  "./assets/frames/kirill/jump_attack_2.png",
  "./assets/frames/kirill/kick_1.png",
  "./assets/frames/kirill/kick_2.png",
  "./assets/frames/kirill/punch_1.png",
  "./assets/frames/kirill/punch_2.png",
  "./assets/frames/kirill/punch_3.png",
  "./assets/frames/kirill/run_1.png",
  "./assets/frames/kirill/run_2.png",
  "./assets/frames/kirill/run_3.png",
  "./assets/frames/kirill/run_4.png",
  "./assets/frames/kirill/run_5.png",
  "./assets/stages/room.png",
  "./assets/stages/room_960x540.png",
  "./assets/ui/boy_face_1.png",
  "./assets/ui/boy_face_2.png",
  "./assets/ui/boy_face_3.png",
  "./assets/ui/boy_face_4.png",
  "./assets/ui/boy_face_5.png",
  "./assets/ui/boy_face_6.png",
  "./assets/ui/boy_portrait.png",
  "./assets/ui/fx_burst.png",
  "./assets/ui/fx_hearts.png",
  "./assets/ui/fx_impact.png",
  "./assets/ui/fx_moon.png",
  "./assets/ui/fx_slash_blue.png",
  "./assets/ui/fx_smoke.png",
  "./assets/ui/fx_stars.png",
  "./assets/ui/fx_swirl.png",
  "./assets/ui/girl_face_1.png",
  "./assets/ui/girl_face_2.png",
  "./assets/ui/girl_face_3.png",
  "./assets/ui/girl_face_4.png",
  "./assets/ui/girl_face_5.png",
  "./assets/ui/girl_face_6.png",
  "./assets/ui/girl_portrait.png",
  "./assets/ui/girl_render.png",
  "./assets/ui/kirill_face_1.png",
  "./assets/ui/kirill_portrait.png",
  "./assets/ui/kirill_render.png",
  "./assets/ui/label_player1.png",
  "./assets/ui/label_win.png",
  "./audio/block.wav",
  "./audio/hit_heavy.wav",
  "./audio/hit_light.wav",
  "./audio/jump.wav",
  "./audio/kick_swing.wav",
  "./audio/ko.wav",
  "./audio/land.wav",
  "./audio/music_loop.wav",
  "./audio/projectile.wav",
  "./audio/punch_swing.wav",
  "./audio/round_start.wav",
  "./audio/special.wav",
  "./audio/ui_click.wav",
  "./audio/win.wav",
  "./css/style.css",
  "./icons/apple-touch-icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./index.html",
  "./js/audio.js",
  "./js/data.js",
  "./js/fighter.js",
  "./js/game.js",
  "./js/input.js",
  "./manifest.json",
  "./screenshots/fight.png",
  "./screenshots/touch.png"
];

// GitHub Pages sometimes answers media requests with 206 Partial Content,
// and Cache.addAll rejects those. Fetch every file whole and store only 200s.
async function precacheAll() {
  const cache = await caches.open(CACHE);
  await Promise.all(PRECACHE.map(async (url) => {
    try {
      const response = await fetch(url, { cache: "reload" });
      if (response.status === 200) await cache.put(url, response);
    } catch (_) {}
  }));
}

self.addEventListener("install", (event) => {
  event.waitUntil(precacheAll().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;
  event.respondWith((async () => {
    const cached = await caches.match(event.request, { ignoreSearch: true });
    if (cached) return cached;
    try {
      const response = await fetch(event.request);
      if (response && response.status === 200 && response.type === "basic") {
        const cache = await caches.open(CACHE);
        cache.put(event.request, response.clone()).catch(() => {});
      }
      return response;
    } catch (error) {
      if (event.request.mode === "navigate") {
        return (await caches.match("./index.html")) || Response.error();
      }
      throw error;
    }
  })());
});
