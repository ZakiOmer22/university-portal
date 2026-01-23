// src/app/sitemap/page.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  description: "Explore the complete sitemap of our university portal...",
  keywords: "university sitemap, academic programs, departments, admissions, student resources",
  openGraph: {
    title: "University Portal Sitemap",
    description: "Complete navigation guide for our university portal",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function SitemapPage() {
  return <div>Your sitemap content here</div>;
}
