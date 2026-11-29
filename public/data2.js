'use strict';
/**
 * Extended static content: per-group AQI thresholds, accessible colour tokens,
 * slot/block advice, pollutant tips, and share-card themes merged onto `window.D`.
 */
Object.assign(window.D, {
TH: { kids: [75, 125], teens: [100, 150], adults: [100, 150], seniors: [75, 125], pregnant: [60, 100], respiratory: [60, 100], outdoor: [100, 175] },
ZONE: { en: ['Safe', 'Careful', 'Avoid outdoors'], hi: ['सुरक्षित', 'सावधानी', 'बाहर से बचें'] },
ZCOL: ['#2ecc71', '#f39c12', '#e74c3c'],
COLORS_TX: {
  dark: ['#2ecc71', '#f1c40f', '#f39c12', '#ff7364', '#c78dff', '#ff7d93'],
  light: ['#0a733b', '#7d5d00', '#9a4e00', '#b82518', '#6d2899', '#8f1731']
},
ZCOL_TX: {
  dark: ['#2ecc71', '#f39c12', '#ff6b5b'],
  light: ['#0a733b', '#9a4e00', '#b82518']
},
SLOTZ: {
  en: [['Air is fine: open windows for 15 minutes and air the house.', 'Keep windows shut; check AQI again before heading out.', 'Keep windows sealed; start the purifier now.'],
    ['Best time outdoors: walk, play or exercise freely.', 'Go out only now, keep it short and wear an N95.', 'Even the cleanest hour is poor today: stay in and exercise indoors.'],
    ['Commute normally; metro, bus or cycling is fine.', 'Wear a sealed N95 and take the quieter route.', 'Avoid travel if you can; N95 and a closed vehicle if you must.'],
    ['Take breaks outside and get some sunlight.', 'Keep breaks indoors; limit outdoor errands.', 'Stay in a filtered indoor space; postpone errands.'],
    ['An evening walk is fine; ventilate while the air is clean.', 'Short walk only, with a mask; ventilate briefly or not at all.', 'No evening outings; damp-mop and run the purifier.'],
    ['Crack a window if it is quiet outside; sleep well.', 'Keep the bedroom closed and run the purifier.', 'Seal the bedroom and run the purifier on high all night.']],
  hi: [['हवा ठीक है: 15 मिनट खिड़कियां खोलकर घर में हवा आने दें।', 'खिड़कियां बंद रखें; निकलने से पहले AQI फिर देखें।', 'खिड़कियां पूरी तरह बंद रखें; प्यूरिफायर अभी चालू करें।'],
    ['बाहर का सबसे अच्छा समय: खुलकर टहलें, खेलें या व्यायाम करें।', 'सिर्फ़ अभी बाहर जाएं, कम समय के लिए और N95 के साथ।', 'आज सबसे साफ़ घंटा भी खराब है: अंदर रहें और घर में व्यायाम करें।'],
    ['सामान्य रूप से आएं-जाएं; मेट्रो, बस या साइकिल ठीक है।', 'फिट N95 पहनें और शांत रास्ता चुनें।', 'हो सके तो यात्रा टालें; ज़रूरी हो तो N95 और बंद वाहन।'],
    ['बाहर ब्रेक लें और धूप लें।', 'ब्रेक अंदर लें; बाहरी काम कम करें।', 'फ़िल्टर वाली अंदरूनी जगह में रहें; काम टालें।'],
    ['शाम की सैर ठीक है; हवा साफ़ हो तब वेंटिलेशन करें।', 'सिर्फ़ छोटी सैर, मास्क के साथ; वेंटिलेशन कम या बिल्कुल नहीं।', 'शाम को बाहर न जाएं; गीला पोछा लगाएं और प्यूरिफायर चलाएं।'],
    ['बाहर शांत हो तो खिड़की थोड़ी खोलें; अच्छी नींद लें।', 'बेडरूम बंद रखें और प्यूरिफायर चलाएं।', 'बेडरूम बंद करें और रात भर प्यूरिफायर तेज़ चलाएं।']]
},
BLOCK: {
  kids: { en: ['Outdoor play and school sports are fine.', 'Light play only, 30 minutes, with a child-size mask.', 'Indoor play only. Keep children inside.'], hi: ['बाहर खेलना और स्कूल के खेल ठीक हैं।', 'सिर्फ़ हल्का खेल, 30 मिनट, बच्चों के मास्क के साथ।', 'सिर्फ़ घर के अंदर खेलें। बच्चों को अंदर रखें।'] },
  teens: { en: ['Sports, cycling and outdoor study breaks are fine.', 'Easy, short workouts; carry an N95.', 'Work out indoors; skip outdoor sport.'], hi: ['खेल, साइकिल और बाहर की पढ़ाई ब्रेक ठीक हैं।', 'आसान, छोटा व्यायाम; N95 साथ रखें।', 'व्यायाम घर में करें; बाहर का खेल छोड़ें।'] },
  adults: { en: ['Run, walk or cycle freely; ventilate the home.', 'Short outdoor tasks with an N95; train lighter.', 'Stay indoors, work out inside, purifier on.'], hi: ['दौड़ें, चलें या साइकिल चलाएं; घर में हवा आने दें।', 'छोटे बाहरी काम N95 के साथ; व्यायाम हल्का रखें।', 'अंदर रहें, घर में व्यायाम करें, प्यूरिफायर चालू रखें।'] },
  seniors: { en: ['A gentle walk and sunlight are good now.', 'Short, slow walk near home with an N95.', 'Stay indoors, rest, keep medicines close.'], hi: ['हल्की सैर और धूप अभी अच्छी है।', 'घर के पास छोटी, धीमी सैर, N95 के साथ।', 'अंदर रहें, आराम करें, दवाइयां पास रखें।'] },
  pregnant: { en: ['A slow walk is fine; keep water handy.', 'Only a brief walk with an N95; avoid traffic.', 'Stay indoors in clean air; call your doctor if breathless.'], hi: ['धीमी सैर ठीक है; पानी पास रखें।', 'सिर्फ़ थोड़ी सैर, N95 के साथ; ट्रैफिक से बचें।', 'साफ़ हवा में अंदर रहें; सांस फूले तो डॉक्टर को बुलाएं।'] },
  respiratory: { en: ['Light activity is okay; keep the inhaler with you.', 'Limit time outside; inhaler ready, N95 if you step out.', "Stay in the clean-air room; follow your doctor's plan."], hi: ['हल्की गतिविधि ठीक है; इनहेलर साथ रखें।', 'बाहर कम रहें; इनहेलर तैयार, निकलें तो N95 पहनें।', 'साफ़ हवा वाले कमरे में रहें; डॉक्टर की योजना मानें।'] },
  outdoor: { en: ['Heavy work is fine; drink water often.', 'Do heavy work now; N95 and a 10-minute break every hour.', 'Delay heavy outdoor work; N95, shaded rests, indoor break every 30 minutes.'], hi: ['भारी काम ठीक है; बार-बार पानी पिएं।', 'भारी काम अभी करें; N95 और हर घंटे 10 मिनट ब्रेक।', 'भारी बाहरी काम टालें; N95, छांव में आराम, हर 30 मिनट अंदर ब्रेक।'] }
},
DOG: {
  kids: { en: ['Teach children to wear the mask snugly', 'Wash their face and hands after school'], hi: ['बच्चों को मास्क कसकर पहनना सिखाएं', 'स्कूल के बाद चेहरा-हाथ धुलवाएं'] },
  teens: { en: ['Carry a spare N95 in your bag', 'Pick indoor sport on high-AQI days'], hi: ['बैग में एक्स्ट्रा N95 रखें', 'ज़्यादा AQI वाले दिन इंडोर खेल चुनें'] },
  adults: { en: ['Plan workouts in the cleanest window', 'Check AQI before long outdoor tasks'], hi: ['व्यायाम सबसे साफ़ समय में रखें', 'लंबे बाहरी काम से पहले AQI देखें'] },
  seniors: { en: ['Keep medicines and water within reach', 'Ask family to run outdoor errands'], hi: ['दवाइयां और पानी पास रखें', 'बाहर के काम परिवार से करवाएं'] },
  pregnant: { en: ['Rest in the purifier room', 'Drink water and eat regular meals'], hi: ['प्यूरिफायर वाले कमरे में आराम करें', 'पानी पिएं और समय पर खाना खाएं'] },
  respiratory: { en: ["Keep your inhaler and doctor's plan handy", 'Track symptoms: cough, wheeze, tight chest'], hi: ['इनहेलर और डॉक्टर की योजना पास रखें', 'लक्षण देखें: खांसी, घरघराहट, सीने में जकड़न'] },
  outdoor: { en: ['Rinse face, nose and eyes after work', 'Carry water and a spare N95'], hi: ['काम के बाद चेहरा, नाक और आंखें धोएं', 'पानी और एक्स्ट्रा N95 रखें'] }
},
DONTG: {
  kids: { en: ['Let children play outdoors at the peak hour'], hi: ['पीक समय पर बच्चों को बाहर न खेलने दें'] },
  teens: { en: ['Cycle beside heavy traffic'], hi: ['भारी ट्रैफिक के पास साइकिल न चलाएं'] },
  adults: { en: ['Skip the mask because the trip is short'], hi: ['छोटी यात्रा है सोचकर मास्क न छोड़ें'] },
  seniors: { en: ['Walk outdoors in early-morning smog'], hi: ['सुबह के स्मॉग में बाहर सैर न करें'] },
  pregnant: { en: ['Visit crowded, dusty places'], hi: ['भीड़ और धूल वाली जगह न जाएं'] },
  respiratory: { en: ['Exercise outdoors on poor-air days'], hi: ['खराब हवा वाले दिन बाहर व्यायाम न करें'] },
  outdoor: { en: ['Work for hours without a break at peak AQI'], hi: ['पीक AQI पर बिना ब्रेक घंटों काम न करें'] }
},
POLL: {
  pm25: { th: 35, en: 'PM2.5 is high: only a sealed N95 filters it; avoid smoky areas.', hi: 'PM2.5 ज़्यादा है: सिर्फ़ फिट N95 इसे रोकता है; धुएं वाली जगह से बचें।' },
  pm10: { th: 100, en: 'Dust is high: avoid construction sites and damp-mop floors.', hi: 'धूल ज़्यादा है: निर्माण स्थलों से बचें और गीला पोछा लगाएं।' },
  no2: { th: 100, en: 'Traffic fumes are high: avoid busy roads, use quiet lanes.', hi: 'वाहनों का धुआं ज़्यादा है: व्यस्त सड़कों से बचें, शांत गलियां चुनें।' },
  o3: { th: 120, en: 'Ozone is high: skip outdoor exercise in the afternoon.', hi: 'ओज़ोन ज़्यादा है: दोपहर में बाहर व्यायाम न करें।' }
},
THEMES: [
  { id: 'forest', bg: ['#06201f', '#0b3b36', '#0e5a45'], acc: '#3ddc97', tx: '#ffffff', mu: '#cfe9e1' },
  { id: 'aqi', bg: ['#06201f', '#0b3b36', '#0e5a45'], acc: null, tx: '#ffffff', mu: '#cfe9e1' },
  { id: 'ocean', bg: ['#061a2e', '#0a3a5c', '#0e6b8f'], acc: '#38bdf8', tx: '#ffffff', mu: '#cfe3ee' },
  { id: 'sunset', bg: ['#2a0f1f', '#6b2230', '#c2571f'], acc: '#fdba74', tx: '#ffffff', mu: '#f6dccb' },
  { id: 'violet', bg: ['#160b2e', '#35177a', '#6d28d9'], acc: '#c4b5fd', tx: '#ffffff', mu: '#e0d7f7' },
  { id: 'night', bg: ['#05070a', '#0e1520', '#1b2636'], acc: '#f5c542', tx: '#ffffff', mu: '#b5c0cf' },
  { id: 'light', bg: ['#f4fbf7', '#e0f3ea', '#c9ecdc'], acc: '#08754e', tx: '#0c2a25', mu: '#3f5c55' }
]
});
