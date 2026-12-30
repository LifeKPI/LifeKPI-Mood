import translations from "../translations"
import { useLanguage as useSiteLanguage } from "../../../contexts/language-context"
export function useLanguage() { const {language}=useSiteLanguage(); const t=(path:string, params?:Record<string,string|number>)=>{let v:any=translations[language];for(const part of path.split("."))v=v?.[part];if(typeof v!=="string")return path;return v.replace(/\{(\w+)\}/g,(_,k)=>String(params?.[k]??`{${k}}`))}; return {language,t} }
