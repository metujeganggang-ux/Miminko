// Rozesílá připomínky z families/{kód}/reminders na telefony v families/{kód}/devices.
// Běží každou minutu. Klíče pro Web Push si při prvním běhu vytvoří sama:
//   _server/vapid (soukromý, klient nevidí) a meta/push (veřejný klíč pro aplikaci).
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const webpush = require('web-push');

initializeApp();
const db = getFirestore();

async function vapidKeys() {
  const ref = db.doc('_server/vapid');
  let snap = await ref.get();
  let keys = snap.exists ? snap.data() : null;
  if (!keys) {
    keys = webpush.generateVAPIDKeys();
    await ref.set(keys);
  }
  const pub = await db.doc('meta/push').get();
  if (!pub.exists || pub.data().publicKey !== keys.publicKey) await db.doc('meta/push').set({ publicKey: keys.publicKey });
  return keys;
}

exports.sendReminders = onSchedule(
  { schedule: 'every 1 minutes', region: 'europe-west1', timeZone: 'Europe/Prague', memory: '256MiB', maxInstances: 1 },
  async () => {
    const keys = await vapidKeys();
    webpush.setVapidDetails('https://metujeganggang-ux.github.io/Miminko/', keys.publicKey, keys.privateKey);

    const due = await db.collectionGroup('reminders').where('at', '<=', Date.now() + 20000).limit(200).get();
    const devCache = new Map();
    for (const r of due.docs) {
      const famRef = r.ref.parent.parent;
      if (!famRef || famRef.parent.id !== 'families') continue;
      const rem = r.data();
      if (Date.now() - rem.at < 6 * 3600 * 1000) {   // starší než 6 h už neposílat
        if (!devCache.has(famRef.id)) devCache.set(famRef.id, (await famRef.collection('devices').get()).docs);
        const payload = JSON.stringify({ title: rem.title || 'Miminko', body: rem.body || '', tag: r.id });
        await Promise.all(devCache.get(famRef.id).map(async d => {
          try {
            await webpush.sendNotification(d.data().sub, payload, { TTL: 3600, urgency: 'high' });
          } catch (err) {
            if (err.statusCode === 404 || err.statusCode === 410) await d.ref.delete();   // telefon odběr zrušil
            else console.error('push', famRef.id, d.id, err.statusCode, err.body);
          }
        }));
      }
      await r.ref.delete();
    }
  }
);
