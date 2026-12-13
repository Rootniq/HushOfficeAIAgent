const REVIEW="REVIEW_REQUIRED",REJECTED="REJECTED";
function addEvidence(evidence,code,severity,message,sourceReference=null,ruleVersion=null){if(!evidence.some(x=>x.code===code&&x.sourceReference===sourceReference))evidence.push({code,severity,message,sourceReference,ruleVersion});}
function findOption(list,value){const needle=String(value||"").trim().toLowerCase();if(!needle)return null;return(list||[]).find(x=>[x.code,x.name].some(v=>String(v||"").toLowerCase()===needle))||null;}
function selectedCodes(proposal){return new Set([...(proposal?.requested_options||[]).flatMap(x=>[x.requested_value,x.source_term]),...(proposal?.component_operations||[]).flatMap(x=>[x.target_code,x.requested_value])].map(v=>String(v||"").trim().toLowerCase()).filter(Boolean));}
function triggeredOutcome(rule,triggered){if(!triggered)return null;return rule.severity==="block"?"block":"review";}
function evaluatePredicate(rule,proposal){
 const p=rule.predicate||{},codes=selectedCodes(proposal);
 if(p.type==="block")return"block";
 if(p.type==="review_required")return rule.severity==="block"?"block":"review";
 if(p.type==="option_allowed"){const selected=codes.has(String(p.option_code||"").toLowerCase());if(!selected)return null;return rule.severity==="block"?"block":rule.severity==="review"?"review":null;}
 if(p.type==="option_not_allowed")return triggeredOutcome(rule,codes.has(String(p.option_code||"").toLowerCase()));
 if(p.type==="mutually_exclusive")return triggeredOutcome(rule,(p.option_codes||[]).filter(c=>codes.has(String(c).toLowerCase())).length>1);
 if(p.type==="requires_option")return triggeredOutcome(rule,codes.has(String(p.trigger_option_code||"").toLowerCase())&&!codes.has(String(p.required_option_code||"").toLowerCase()));
 if(p.type==="option_requires_review")return triggeredOutcome(rule,codes.has(String(p.option_code||"").toLowerCase()));
 return rule.severity==="block"?"block":"unsupported";
}
function hasProductMapping(category,record,product,rules){
 if(record.product_revision_id&&record.product_revision_id===product.revision_id)return true;
 return(rules||[]).some(r=>r.active&&r.severity==="info"&&r.predicate?.type==="option_allowed"&&r.predicate.option_category===category&&[record.code,record.name].some(v=>String(v||"").toLowerCase()===String(r.predicate.option_code||"").toLowerCase()));
}
function optionIsApproved(category,record,product,rules){return Boolean(record&&record.status==="approved"&&hasProductMapping(category,record,product,rules));}
export function evaluateDesignProposal({product,details,proposal}){
 const evidence=[],ruleVersions=[];let rejected=false,reviewRequired=false;
 if(!product||!product.revision_id){addEvidence(evidence,"PRODUCT_REVISION_UNAVAILABLE","block","A source-backed product revision is required.");return{status:REJECTED,evidence,ruleVersions,productRevisionId:null};}
 if(product.status!=="active"){reviewRequired=true;addEvidence(evidence,"PRODUCT_NOT_ACTIVE","review","The product is not active for customer configuration.");}
 if(product.approval_state!=="approved"){reviewRequired=true;addEvidence(evidence,"PRODUCT_REVISION_NOT_APPROVED","review","The product revision is not approved for manufacturer-certified configuration.",product.source_reference||null);}
 const rules=details?.rules||[];
 for(const rule of rules){if(!rule.active)continue;ruleVersions.push({code:rule.rule_code,version:rule.rule_version,sourceReference:rule.source_reference||null});const outcome=evaluatePredicate(rule,proposal);
 if(outcome==="block"){rejected=true;addEvidence(evidence,rule.rule_code,"block","An active compatibility rule blocks this proposal.",rule.source_reference||null,rule.rule_version);}
 else if(outcome==="review"){reviewRequired=true;addEvidence(evidence,rule.rule_code,"review",rule.predicate?.reason||"Compatibility evidence requires human review.",rule.source_reference||null,rule.rule_version);}
 else if(outcome==="unsupported"){reviewRequired=true;addEvidence(evidence,"UNSUPPORTED_RULE_PREDICATE","review","Rule '"+rule.rule_code+"' uses an unsupported predicate type and requires human review.",rule.source_reference||null,rule.rule_version);}}
 for(const option of proposal?.requested_options||[]){
 let record=null;if(option.category==="finish")record=findOption(details?.finishes,option.requested_value);else if(option.category==="material")record=findOption(details?.materials,option.requested_value);else if(option.category==="accessory")record=findOption(details?.accessories,option.requested_value);else{reviewRequired=true;addEvidence(evidence,"OPTION_CATEGORY_UNMAPPED","review","The requested "+option.category+" option has no approved product mapping.");continue;}
 if(!record){reviewRequired=true;addEvidence(evidence,option.category.toUpperCase()+"_NOT_IN_CATALOGUE","review","Requested "+option.category+" '"+option.requested_value+"' is not present in the governed catalogue.");}
 else if(record.status!=="approved"){reviewRequired=true;addEvidence(evidence,option.category.toUpperCase()+"_NOT_APPROVED","review","Requested "+option.category+" '"+option.requested_value+"' is not approved for configuration.",record.source_reference||null);}
 else if(!hasProductMapping(option.category,record,product,rules)){reviewRequired=true;addEvidence(evidence,option.category.toUpperCase()+"_PRODUCT_MAPPING_UNVERIFIED","review","Approved "+option.category+" '"+option.requested_value+"' has no product-revision mapping.",record.source_reference||null);}}
 for(const op of proposal?.component_operations||[]){
 if(["modify_protected_geometry","change_dimensions"].includes(op.operation)){rejected=true;addEvidence(evidence,"PROTECTED_GEOMETRY_IMMUTABLE","block","The proposal attempts to modify protected product geometry or manufacturer dimensions.");}
 else if(["select_finish","select_material","add_accessory"].includes(op.operation)){const category=op.operation==="select_finish"?"finish":op.operation==="select_material"?"material":"accessory";const record=findOption(details?.[category==="finish"?"finishes":category==="material"?"materials":"accessories"],op.target_code);if(!optionIsApproved(category,record,product,rules)){reviewRequired=true;addEvidence(evidence,category.toUpperCase()+"_OPERATION_UNVERIFIED","review","Operation '"+op.operation+"' has no approved product-scoped target record.");}}
 else if(op.operation==="set_scene_environment"){reviewRequired=true;addEvidence(evidence,"SCENE_ENVIRONMENT_NOT_EXECUTED","review","Scene environment is recorded as intent only; no renderer is connected in HO-AI-01.");}
 else if(op.operation==="unknown"){rejected=true;addEvidence(evidence,"UNKNOWN_COMPONENT_OPERATION","block","The proposal contains an operation outside the supported allowlist.");}}
 return{status:rejected?REJECTED:reviewRequired?REVIEW:"PASS",evidence,ruleVersions,productRevisionId:product.revision_id};
}
