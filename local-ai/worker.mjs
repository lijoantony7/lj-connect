import {WebWorkerMLCEngineHandler} from './webllm-v0289.js';
const handler=new WebWorkerMLCEngineHandler();
self.onmessage=event=>handler.onmessage(event);
