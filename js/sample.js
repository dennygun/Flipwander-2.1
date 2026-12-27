/* A small sample journey, only added when someone asks for it. */
"use strict";

function sampleTrip() {
  const u = id => "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=1200&q=85";
  const stop = (id, time, durationMin, category, name, lat, lng, cost, summary, notes, mode = "transit", image = "") => ({ id, name, summary, time, durationMin, category, lat, lng, cost, image, notes, transitModeToNext: mode });
  // Yesterday is written in, today is still open.
  const day1 = FW.addDays(FW.localIso(new Date()), -1), at = t => day1 + "T" + t;
  const trip = FW.normalizeTrip({
    id: "trip_sample_" + Date.now(), title: "Tokyo: Neon, Temples & Markets", subtitle: "Old Edo shrines, bayfront digital art and late-night yakitori alleys.", startDate: day1,
    currency: "JPY", currencySymbol: "¥", coverImage: u("1493976040374-85c8e12f0c0e"), collaborators: ["You", "Raka", "Maya"], budgetTarget: 150000,
    days: [
      { id: "day_1", title: "Old Edo & Bayfront Light", editorialNote: "Arrive at Asakusa before the tour buses, graze through Tsukiji by late morning, and end barefoot in Toyosu's water rooms.", stops: [
        stop("s1", "08:30", 90, "Sightseeing", "Senso-ji", 35.71472, 139.79675, 0, "Tokyo's oldest Buddhist temple.", "Enter through the red Kaminarimon gate and walk Nakamise-dori before the shops get crowded.", "transit", u("1545569341-9eb8b30979d9")),
        stop("s2", "11:00", 90, "Food & Drink", "Tsukiji Outer Market", 35.66551, 139.77071, 3500, "Seafood stalls, tamagoyaki and tea shops.", "Tamagoyaki skewers, grilled scallops and a counter seat for nigiri.", "transit", u("1579871494447-9811cf80d66c")),
        stop("s3", "14:30", 120, "Activity", "teamLab Planets TOKYO", 35.64908, 139.78953, 4200, "Barefoot digital art museum with water-filled rooms.", "Book a timed ticket. Wear trousers you can roll above the knee.")] },
      { id: "day_2", title: "Forest Shrines & Shibuya Nights", editorialNote: "Start among the trees of Meiji Jingu, then watch the famous crossing light up at blue hour.", stops: [
        stop("s4", "09:00", 90, "Sightseeing", "Meiji Jingu", 35.67611, 139.69917, 0, "Shinto shrine inside an evergreen forest.", "Walk beneath the cypress torii and write a wooden ema wish.", "walk", u("1478436127897-769e1b3f0f36")),
        stop("s5", "16:30", 90, "Sightseeing", "Shibuya Crossing", 35.65949, 139.70054, 2500, "The world-famous scramble, with an observatory above it.", "Watch from a window seat at blue hour, then go up to the open-air deck.", "transit", u("1542051841857-5f90071e7989")),
        stop("s6", "19:30", 90, "Food & Drink", "Omoide Yokocho", 35.69312, 139.69955, 4000, "Post-war alley of tiny yakitori grills.", "Beside the west exit of Shinjuku Station. Bring cash.")] }],
    checklist: [["Add an IC card to your phone", "Transit"], ["Reserve teamLab Planets", "Bookings"], ["Download offline maps", "Apps"], ["Comfortable walking shoes", "Packing"], ["Small coin pouch", "Packing"]].map(([text, category], i) => ({ id: "c" + i, text, category, done: i === 0 })),
    expenses: [["Hotel in Asakusa, 2 nights", "Stay", 34000, "You"], ["teamLab tickets", "Activity", 12600, "Raka"], ["Tsukiji tasting", "Food & Drink", 9800, "Maya"]].map(([title, category, amount, paidBy], i) => ({ id: "e" + i, title, category, amount, paidBy, date: i ? day1 : "", ...(i ? { time: ["", "14:42", "11:50"][i] } : {}) })),
    log: [["09:05", "Incense smoke everywhere, and we had the main hall almost to ourselves."], ["12:20", "Best tamagoyaki of my life. The third stall on the left."], ["16:35", "Maya lost a sock in the water room."]].map(([t, text], i) => ({ id: "n" + i, at: at(t), text }))
  });
  [["08:41", "10:15"], ["10:55", "13:10"], ["14:38", "17:05"]].forEach(([a, l], i) => Object.assign(trip.days[0].stops[i], { arrived: at(a), left: at(l), visited: true }));
  return trip;
}
