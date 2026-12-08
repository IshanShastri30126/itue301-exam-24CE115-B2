const parcelEvents = require('../events/parcelEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Registers background notification listeners on the shared parcelEvents emitter.
 * Simulates an asynchronous 2-second SMS dispatch without blocking the HTTP response.
 */
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start | ${new Date().toISOString()} | Sending booking SMS for ${trackingId} (${destinationCity}) to ${email || 'customer'}`
    );
    await delay(2000);
    console.log(
      `[NOTIFY] done  | ${new Date().toISOString()} | SMS delivered for ${trackingId}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error | ${new Date().toISOString()} | ${err.message}`);
  }
});
