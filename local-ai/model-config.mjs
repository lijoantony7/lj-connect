export const MODELS = Object.freeze({
 light: Object.freeze({label:'Qwen 0.5B',id:'Qwen2.5-0.5B-Instruct-q4f16_1-MLC',revision:'32ff081fe7e4dfe4ffb167b94c66fdf11e02b8ad',size:'0.5B',vram:944.62,configHash:'sha256-VDnAO99O58/g+Kl6ZYgBiwFE3BKAxxu66ihTzbq4dLk=',wasmHash:'sha256-KiA6qSgARP1LbSecLIvz7xHp5FBDW5c+9JTl1GHk8t0='}),
 balanced: Object.freeze({label:'Qwen 1.5B',id:'Qwen2.5-1.5B-Instruct-q4f16_1-MLC',revision:'9bd564b064631febf14deadcac492efb761d60c3',size:'1.5B',vram:1629.75,configHash:'sha256-faSVQhLT8hqRzD5pPRefYyE/1XNWeWhH9l1/lUeKH54=',wasmHash:'sha256-FV73NZyFn31kb0xa3FSNd5R12j4xlnAcep1LgoJ1Wag='})
});
const wasmRevision='b8abdcc3cf23f1ad9ad72c865377d246961ffdc4';
const tokenizerHash='sha256-wDghF+oynN8JcEETL21zWSS2l5JNb2/DlFcT6WzodTk=';
export const appConfig={model_list:Object.values(MODELS).map(m=>({
 model_id:m.id, model:'https://huggingface.co/mlc-ai/'+m.id+'/resolve/'+m.revision+'/',
 model_lib:'https://raw.githubusercontent.com/mlc-ai/binary-mlc-llm-libs/'+wasmRevision+'/web-llm-models/v0_2_87/base/Qwen2-'+m.size+'-Instruct-q4f16_1_cs1k-webgpu.wasm',
 vram_required_MB:m.vram,low_resource_required:true,overrides:{context_window_size:2048},
 integrity:{config:m.configHash,model_lib:m.wasmHash,tokenizer:{'tokenizer.json':tokenizerHash},onFailure:'error'}
}))};
export function buildMessages(history,question){
 const turns=history.slice(-4).map(turn=>({role:turn.role,content:String(turn.content).slice(0,600)}));
 return [{role:'system',content:'You are an on-device educational AI assistant, not the portfolio owner. Give clear, accurate and concise answers. Explain code with examples. You have no internet search, access to personal information, or ability to execute actions. Say when uncertain.'},...turns,{role:'user',content:String(question).trim().slice(0,1200)}];
}
