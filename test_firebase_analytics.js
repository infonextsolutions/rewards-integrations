require('dotenv').config();
const FirebaseService = require('./src/integrations/firebase/firebaseService');

async function testFirebaseAnalytics() {
  console.log('🧪 Testing Firebase Analytics Integration...\n');
  
  const firebaseService = new FirebaseService();
  
  // Check configuration
  console.log('📋 Configuration Check:');
  console.log(`API Secret: ${firebaseService.apiSecret ? firebaseService.apiSecret.substring(0, 15) + '...' : 'Not configured'}`);
  console.log(`Project ID: ${firebaseService.projectId || 'Not configured'}`);
  console.log(`Measurement ID: ${firebaseService.measurementId || 'Not configured'}\n`);
  
  if (!firebaseService.apiSecret || !firebaseService.measurementId) {
    console.log('❌ Configuration incomplete. Please set FIREBASE_MEASUREMENT_PROTOCOL_SECRET in .env file');
    console.log('\n📝 Instructions:');
    console.log('1. Go to Firebase Console → Analytics → Data Streams → Web');
    console.log('2. Click on your web stream');
    console.log('3. Scroll to "Measurement Protocol API secrets"');
    console.log('4. Create new secret and copy it to .env file');
    return;
  }
  
  try {
    // Test event tracking
    console.log('🚀 Testing event tracking...');
    const testEvent = {
      clientId: firebaseService.generateClientId('test_user'),
      eventName: 'test_event',
      parameters: {
        test_source: 'node_test_script',
        test_timestamp: new Date().toISOString(),
        custom_parameter: 'hello_firebase'
      },
      sessionId: 'test_session_' + Date.now()
    };
    
    const result = await firebaseService.trackEvent(testEvent);
    console.log('✅ Event tracking successful:', result);
    
    // Test purchase tracking
    console.log('\n💰 Testing purchase tracking...');
    const testPurchase = {
      clientId: firebaseService.generateClientId('test_user'),
      transactionId: 'test_tx_' + Date.now(),
      value: 9.99,
      currency: 'USD',
      items: [{
        item_id: 'test_item',
        item_name: 'Test Item',
        price: 9.99,
        quantity: 1
      }]
    };
    
    const purchaseResult = await firebaseService.trackPurchase(testPurchase);
    console.log('✅ Purchase tracking successful:', purchaseResult);
    
    console.log('\n🎉 All tests passed!');
    console.log('\n📊 Next steps:');
    console.log('1. Check Firebase Console → Analytics → Realtime reports (data appears within minutes)');
    console.log('2. Standard reports take 24-48 hours to update');
    console.log('3. Look for events: test_event, purchase');
    
  } catch (error) {
    console.log('❌ Test failed:', error.message);
    if (error.response) {
      console.log('Response status:', error.response.status);
      console.log('Response data:', error.response.data);
    }
  }
}

// Run the test
testFirebaseAnalytics();