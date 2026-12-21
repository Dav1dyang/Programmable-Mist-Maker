import {liveServer} from '../../server/socket.js';
import {redisStore} from '../../server/bridge.js';
export default liveServer(process.env,redisStore(process.env));
