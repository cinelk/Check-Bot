import type { Metadata } from "next";import "./globals.css";
export const metadata:Metadata={title:"SL LEAK | Video Library",description:"Video library and secure viewing"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}