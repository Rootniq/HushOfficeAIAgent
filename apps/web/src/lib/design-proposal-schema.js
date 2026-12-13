export const DESIGN_LOCALES=["pl","en","de","fr"];
export const OPTION_CATEGORIES=["finish","material","accessory","layout","other"];
export const COMPONENT_OPERATIONS=["select_finish","select_material","add_accessory","set_scene_environment","modify_protected_geometry","change_dimensions","unknown"];
export const DESIGN_PROPOSAL_JSON_SCHEMA={type:"object",additionalProperties:false,properties:{
summary:{type:"string"},locale:{type:"string",enum:DESIGN_LOCALES},
requested_options:{type:"array",items:{type:"object",additionalProperties:false,properties:{category:{type:"string",enum:OPTION_CATEGORIES},requested_value:{type:"string"},source_term:{type:"string"}},required:["category","requested_value","source_term"]}},
component_operations:{type:"array",items:{type:"object",additionalProperties:false,properties:{operation:{type:"string",enum:COMPONENT_OPERATIONS},target_code:{type:"string"},requested_value:{type:"string"}},required:["operation","target_code","requested_value"]}},
assumptions:{type:"array",items:{type:"string"}},open_questions:{type:"array",items:{type:"string"}},render_prompt:{type:"string"}},
required:["summary","locale","requested_options","component_operations","assumptions","open_questions","render_prompt"]};
const MAX_ITEMS=24,MAX_TEXT=1200,text=(v)=>typeof v==="string"&&v.trim().length>0&&v.length<=MAX_TEXT;
export function validateDesignProposal(value){
 const errors=[];if(!value||typeof value!=="object"||Array.isArray(value))return{valid:false,errors:["Proposal must be an object."]};
 const expected=["summary","locale","requested_options","component_operations","assumptions","open_questions","render_prompt"];
 for(const k of expected)if(!(k in value))errors.push("Missing field: "+k);
 for(const k of Object.keys(value))if(!expected.includes(k))errors.push("Unexpected field: "+k);
 if(!text(value.summary))errors.push("summary must be a non-empty string.");
 if(!DESIGN_LOCALES.includes(value.locale))errors.push("locale must be pl, en, de or fr.");
 for(const k of ["requested_options","component_operations","assumptions","open_questions"])if(!Array.isArray(value[k])||value[k].length>MAX_ITEMS)errors.push(k+" must be an array with at most "+MAX_ITEMS+" items.");
 if(Array.isArray(value.requested_options))value.requested_options.forEach((item,i)=>{if(!item||!OPTION_CATEGORIES.includes(item.category)||!text(item.requested_value)||typeof item.source_term!=="string"||item.source_term.length>200)errors.push("requested_options["+i+"] is invalid.");if(item&&Object.keys(item).some(k=>!["category","requested_value","source_term"].includes(k)))errors.push("requested_options["+i+"] contains an unknown field.");});
 if(Array.isArray(value.component_operations))value.component_operations.forEach((item,i)=>{if(!item||!COMPONENT_OPERATIONS.includes(item.operation)||typeof item.target_code!=="string"||item.target_code.length>120||typeof item.requested_value!=="string"||item.requested_value.length>300)errors.push("component_operations["+i+"] is invalid.");if(item&&Object.keys(item).some(k=>!["operation","target_code","requested_value"].includes(k)))errors.push("component_operations["+i+"] contains an unknown field.");});
 for(const k of ["assumptions","open_questions"])if(Array.isArray(value[k]))value[k].forEach((item,i)=>{if(!text(item))errors.push(k+"["+i+"] must be a non-empty string.");});
 if(!text(value.render_prompt)&&value.render_prompt!=="")errors.push("render_prompt must be a string.");
 if(typeof value.render_prompt==="string"&&value.render_prompt.length>2000)errors.push("render_prompt is too long.");
 return{valid:errors.length===0,errors};
}
