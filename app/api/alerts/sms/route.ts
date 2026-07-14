import { NextResponse } from 'next/server';
import twilio from 'twilio';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { firestore } from '@/lib/firebase/config';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      location,
      temperature,
      gasLevel,
      severityText,
      fireType,
      alarmDuration,
      deviceId
    } = body;

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_FROM_NUMBER;
    const fallbackToNumber = process.env.TWILIO_TO_NUMBER;

    // Resolve contacts registered in sms_alert_routing for this device
    const recipients: string[] = [];

    try {
      const routingColRef = collection(firestore, 'sms_alert_routing');
      let q;
      if (deviceId && deviceId !== 'all') {
        q = query(routingColRef, where('deviceId', '==', deviceId), where('enabled', '==', true));
      } else {
        q = query(routingColRef, where('enabled', '==', true));
      }

      const snapshot = await getDocs(q);
      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        if (data.emergencyContact) {
          const contact = data.emergencyContact.trim().replace(/\s+/g, '');
          if (contact && !recipients.includes(contact)) {
            recipients.push(contact);
          }
        }
      });
    } catch (e) {
      console.warn("Could not query SMS routing rules from Firestore:", e);
    }

    // Fallback if no matching contacts found
    if (recipients.length === 0 && fallbackToNumber) {
      recipients.push(fallbackToNumber.trim().replace(/\s+/g, ''));
    }

    // Determine Fire Type based on sensors if not provided
    let derivedFireType = fireType;
    if (!derivedFireType) {
      if (temperature > 50 && gasLevel > 1100) {
        derivedFireType = "Extreme Heat & Smoke Combustion";
      } else if (temperature > 50) {
        derivedFireType = "High Heat Thermal Outbreak";
      } else if (gasLevel > 1100) {
        derivedFireType = "Heavy Gas/Smoke Outbreak";
      } else {
        derivedFireType = "General Fire Outbreak";
      }
    }

    const durationStr = alarmDuration || "0s (Initial Trigger)";

    const messageText = `IGNIS-GUARD ALERT
Fire Type: ${derivedFireType}
Location: ${location || 'Main Command Center'}
Duration: ${durationStr}
Temperature: ${temperature || 'N/A'} C
Gas Level: ${gasLevel || 'N/A'} PPM
Severity: ${severityText || 'Critical'}
Immediate response required.`;

    if (!accountSid || !authToken || !fromNumber) {
      console.warn("--- TWILIO SMS GATEWAY (SIMULATED MODE - CREDENTIALS MISSING) ---");
      console.log(`Recipients: ${recipients.join(', ') || 'None'}`);
      console.log(`Message:\n${messageText}`);
      console.warn("Configure TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_FROM_NUMBER in .env.local.");

      return NextResponse.json({
        success: true,
        mode: 'simulated',
        message: 'SMS credentials missing. Simulated in system logs.',
        payload: messageText,
        recipients
      });
    }

    if (recipients.length === 0) {
      console.warn("--- TWILIO SMS GATEWAY (NO RECIPIENTS SIGNED UP) ---");
      console.log(`Message:\n${messageText}`);

      return NextResponse.json({
        success: true,
        mode: 'simulated',
        message: 'No active recipient contacts registered for this node.',
        payload: messageText,
        recipients: []
      });
    }

    console.log(`Initializing Twilio gateway. Dispatches queued for ${recipients.length} recipient(s)...`);
    const client = twilio(accountSid, authToken);

    // Broadcast in parallel using settled promises to aggregate results
    const results = await Promise.allSettled(
      recipients.map(async (recipient) => {
        try {
          const res = await client.messages.create({
            body: messageText,
            from: fromNumber,
            to: recipient
          });
          return { recipient, success: true, sid: res.sid };
        } catch (err: any) {
          console.error(`Twilio send failed for recipient ${recipient}:`, err.message || err);
          return { recipient, success: false, error: err.message || 'Unknown send error.' };
        }
      })
    );

    const succeeded = results.filter(r => r.status === 'fulfilled' && r.value.success).map(r => (r as any).value);
    const failed = results.filter(r => r.status === 'rejected' || (r.status === 'fulfilled' && !(r as any).value.success)).map(r => {
      if (r.status === 'rejected') return { error: r.reason };
      return (r as any).value;
    });

    console.log(`Twilio gateway broadcast summary: ${succeeded.length} succeeded, ${failed.length} failed.`);

    if (succeeded.length === 0 && failed.length > 0) {
      throw new Error(`Failed to transmit SMS alerts to any contacts. Errors: ${JSON.stringify(failed)}`);
    }

    return NextResponse.json({
      success: true,
      mode: 'live',
      dispatched: succeeded,
      failed,
      message: `Twilio SMS Alerts dispatched: ${succeeded.length} sent successfully, ${failed.length} failed.`
    });

  } catch (error: any) {
    console.error("Twilio Gateway Error:", error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Twilio transmission failed.'
    }, { status: 500 });
  }
}

