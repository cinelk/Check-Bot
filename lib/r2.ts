import { S3Client } from "@aws-sdk/client-s3";

const required = ["R2_ACCOUNT_ID","R2_ACCESS_KEY_ID","R2_SECRET_ACCESS_KEY","R2_BUCKET_NAME"] as const;
export function envReady() { return required.every((k) => !!process.env[k]); }
export function bucket() { const b=process.env.R2_BUCKET_NAME; if(!b) throw new Error("R2_BUCKET_NAME is not configured"); return b; }
export function r2() {
  if(!envReady()) throw new Error("Cloudflare R2 environment variables are missing");
  return new S3Client({ region:"auto", endpoint:`https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`, credentials:{accessKeyId:process.env.R2_ACCESS_KEY_ID!,secretAccessKey:process.env.R2_SECRET_ACCESS_KEY!} });
}
