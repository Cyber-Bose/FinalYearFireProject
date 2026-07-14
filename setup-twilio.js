const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const envPath = path.join(__dirname, 'cloud-functions', '.env');

console.log('\n======================================================');
console.log('       IGNIS-GUARD Twilio Configuration Setup Helper');
console.log('======================================================\n');
console.log('This script will help you setup your Twilio environment');
console.log('credentials for the Fire SMS Alert Cloud Functions.\n');

function askQuestion(query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function main() {
  try {
    let sid = '';
    while (true) {
      sid = await askQuestion('🔑 Enter your Twilio Account SID (starts with AC): ');
      sid = sid.trim();
      if (/^AC[a-f0-8A-F]{32}$/.test(sid) || (sid.startsWith('AC') && sid.length > 20)) {
        break;
      }
      console.log('❌ Invalid Account SID format. It should start with "AC" and contain alphanumeric characters.\n');
    }

    let token = '';
    while (true) {
      token = await askQuestion('🔑 Enter your Twilio Auth Token: ');
      token = token.trim();
      if (token.length > 10) {
        break;
      }
      console.log('❌ Invalid Auth Token. Cannot be blank.\n');
    }

    let fromNumber = '';
    while (true) {
      fromNumber = await askQuestion('📞 Enter your Twilio Phone Number (e.g. +15017122661): ');
      fromNumber = fromNumber.trim().replace(/\s+/g, '');
      if (fromNumber.startsWith('+') && fromNumber.length > 8) {
        break;
      }
      console.log('❌ Invalid Twilio number. Must include "+" and country code (e.g. +15017122661).\n');
    }

    const envContent = `# Twilio configuration variables
TWILIO_ACCOUNT_SID=${sid}
TWILIO_AUTH_TOKEN=${token}
TWILIO_FROM_NUMBER=${fromNumber}
`;

    fs.writeFileSync(envPath, envContent, 'utf8');

    console.log('\n✅ Twilio credentials successfully configured!');
    console.log(`Saved variables under: ${envPath}\n`);
    console.log('------------------------------------------------------');
    console.log('👉 Next Steps:');
    console.log('   1. Navigate to: cd cloud-functions');
    console.log('   2. Deploy to Firebase: npm run deploy');
    console.log('------------------------------------------------------\n');

  } catch (error) {
    console.error('An error occurred during setup:', error);
  } finally {
    rl.close();
  }
}

main();
