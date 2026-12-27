// Starts the API on PORT, on every interface. Express 5 passes a listen error to the callback.
import { config } from './config.js';
import { createApp } from './app.js';

const server = createApp({ log: true }).listen(config.port, (error) => {
  if (error) {
    const inUse = error.code === 'EADDRINUSE';
    const reason = inUse ? 'port ' + config.port + ' is already in use' : error.message;
    console.error('ClubFlow server: ' + reason + '. Set PORT in server/.env' + (inUse ? ' or stop the other process.' : '.'));
    process.exit(1);
  }
  console.log('ClubFlow API listening on port', server.address().port);
});
