import type { NextConfig } from "next";

// `NEXT_PUBLIC_PLAIN=1` builds a second version, without scroll animation, next to the main one.
const plain = process.env.NEXT_PUBLIC_PLAIN === "1";

const config: NextConfig = { poweredByHeader: false, distDir: plain ? ".next-plain" : ".next" };

export default config;
