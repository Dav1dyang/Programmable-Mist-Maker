import { createBridge, redisStore } from '../../server/bridge.js';
const bridge = createBridge(process.env, redisStore(process.env));
export default function handler(req, res) { return bridge('control', req, res); }
