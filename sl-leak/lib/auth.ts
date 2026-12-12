import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
const COOKIE="sl_admin";
function secret(){const s=process.env.APP_SECRET;if(!s)throw new Error("APP_SECRET is not configured");return s;}
function sign(v:string){return createHmac("sha256",secret()).update(v).digest("hex");}
export function validPassword(p:string){return !!process.env.ADMIN_PASSWORD && p===process.env.ADMIN_PASSWORD;}
export function makeToken(){const v=`admin:${Date.now()+7*24*60*60*1000}`;return v+"."+sign(v);}
export function verifyToken(t:string){try{const [v,s]=t.split(".");const expected=sign(v);return v.startsWith("admin:") && Number(v.slice(6))>Date.now() && timingSafeEqual(Buffer.from(s),Buffer.from(expected));}catch{return false;}}
export async function isAdmin(){const jar=await cookies();return verifyToken(jar.get(COOKIE)?.value||"");}
export const cookieName=COOKIE;
