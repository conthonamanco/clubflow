// Starts the API on PORT, on every interface.
import { config } from './config.js';
import { createApp } from './app.js';

const server = createApp({ log: true }).listen(config.port, () => {
  console.log('ClubFlow API listening on port', server.address().port);
});
