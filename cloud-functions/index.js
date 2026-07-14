const functions = require('firebase-functions');
const admin = require('firebase-admin');
const twilio = require('twilio');

admin.initializeApp();

/**
 * Cloud Function triggered when the fire status transitions to true.
 * Fetches all registered emergency contact phone numbers from /FireDetection/AlertContacts,
 * dispatches Twilio SMS alerts with the current sensor telemetry and location,
 * and logs the outcome in /FireDetection/AlertHistory.
 */
exports.sendFireAlertSMS = functions.database.ref('/FireDetection/Live/fire')
  .onWrite(async (change, context) => {
    // Retrieve fire states before and after the database write
    const before = change.before.val();
    const after = change.after.val();

    // Trigger ONLY on false -> true transition (avoid firing when clear or already active)
    if (after !== true || before === true) {
      console.log('No state transition to active fire alarm. Skipping SMS dispatch.');
      return null;
    }

    const db = admin.database();

    // 1. Fetch Emergency Contacts list
    const contactsSnap = await db.ref('/FireDetection/AlertContacts').once('value');
    const contacts = contactsSnap.val();

    if (!contacts) {
      console.log('No emergency contacts found. Skipping SMS alert.');
      return null;
    }

    // 2. Fetch current telemetry for the alert message
    const liveSnap = await db.ref('/FireDetection/Live').once('value');
    const liveData = liveSnap.val() || {};

    const temp = liveData.temperature ?? 0;
    const gas = liveData.gas ?? 0;
    const gpsFix = liveData.gpsFix ?? false;
    const lat = liveData.latitude ?? 0;
    const lng = liveData.longitude ?? 0;

    // Use GPS coords if locked, otherwise default to campus fallback
    const locationStr = (gpsFix && lat !== 0 && lng !== 0)
      ? `${lat.toFixed(6)}° N, ${lng.toFixed(6)}° E`
      : 'Approximate Location (22.5726° N, 88.3639° E)';

    const timestamp = new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });

    // Format the competition alert text
    const messageBody = `🔥 FIRE ALERT: Detected at ${locationStr} at ${timestamp}. Temp: ${temp}°C, Gas Level: ${gas}. Please respond immediately.`;

    // 3. Extract Twilio Credentials
    // Supports either system environment variables OR firebase functions:config variables
    const twilioAccountSid = process.env.TWILIO_ACCOUNT_SID || (functions.config().twilio ? functions.config().twilio.sid : null);
    const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN || (functions.config().twilio ? functions.config().twilio.token : null);
    const twilioFromNumber = process.env.TWILIO_FROM_NUMBER || (functions.config().twilio ? functions.config().twilio.from : null);

    const notifiedContacts = Object.values(contacts).map(c => c.phone).filter(Boolean);

    if (!twilioAccountSid || !twilioAuthToken || !twilioFromNumber) {
      console.error('Twilio credentials not configured! Please configure them in your Firebase CLI.');
      
      // Log failure in history
      await db.ref('/FireDetection/AlertHistory').push({
        timestamp: Date.now(),
        message: messageBody,
        status: 'failed',
        contactsNotified: notifiedContacts
      });
      return null;
    }

    // 4. Initialize Twilio client and send messages
    const client = twilio(twilioAccountSid, twilioAuthToken);
    const smsPromises = notifiedContacts.map(phone => {
      return client.messages.create({
        body: messageBody,
        from: twilioFromNumber,
        to: phone
      });
    });

    try {
      const results = await Promise.allSettled(smsPromises);
      const successes = results.filter(r => r.status === 'fulfilled');
      
      console.log(`Dispatched SMS alerts. Success: ${successes.length}/${notifiedContacts.length}`);

      // Log success state to DB timeline
      await db.ref('/FireDetection/AlertHistory').push({
        timestamp: Date.now(),
        message: messageBody,
        status: successes.length > 0 ? 'success' : 'failed',
        contactsNotified: notifiedContacts
      });

    } catch (error) {
      console.error('Failed executing SMS send batch', error);
      
      // Log emergency execution exception
      await db.ref('/FireDetection/AlertHistory').push({
        timestamp: Date.now(),
        message: messageBody,
        status: 'failed',
        contactsNotified: notifiedContacts
      });
    }

    return null;
  });
