export const STUDIO_PROTECTED_COMPONENTS = Object.freeze(["enclosure","structure","door","glazing","acoustic_system","technical_system","ventilation","mounting_interface","manufacturer_dimensions"]);
const GEOMETRY_MUTATIONS = new Set(["modify_geometry","modify_protected_geometry","change_dimensions","delete_component","replace_structure","alter_mounting_interface"]);
export function validateStudioOperation(operation = {}) {
 const name=String(operation.operation||""),target=String(operation.target_code||"").toLowerCase();
 if(GEOMETRY_MUTATIONS.has(name)||STUDIO_PROTECTED_COMPONENTS.includes(target))return{allowed:false,code:"PROTECTED_GEOMETRY_IMMUTABLE"};
 if(!["set_material_preview","set_camera_preset","set_lighting_preview"].includes(name))return{allowed:false,code:"UNSUPPORTED_STUDIO_OPERATION"};
 return{allowed:true,code:"DEMO_VIEW_ONLY"};
}
export function getDemoSceneDescriptor(){return Object.freeze({modelCode:"HUSHFREE-M-DEMO",geometryClass:"illustrative",manufacturerCertified:false,editableGeometry:false,persistence:"none",renderer:"browser-preview"});}
