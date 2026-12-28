/** The public address of the site. Vercel fills the variable in, so a new domain needs no change here. */
export const siteUrl = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || "nurel-portfolio.vercel.app"}`;
