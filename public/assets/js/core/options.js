/**
 * options.js - local dropdown values for the frontend-only showcase.
 */
import { DEFAULT_OPTIONS } from './defaults.js';
let cached = null;
export async function getOptions() {
 if (!cached) cached = {...DEFAULT_OPTIONS, guidance_types:[
  {value:'personal_statement',label:'Personal statement'},
  {value:'motivation_letter',label:'Motivation letter'},
  {value:'scholarship_essay',label:'Scholarship essay'},
  {value:'academic_cv',label:'Academic CV'},
  {value:'recommendation_request',label:'Recommendation letter request'},
  {value:'interview_prep',label:'Interview preparation'}
 ]};
 return cached;
}
export function optionsOffline(){ return null; }
