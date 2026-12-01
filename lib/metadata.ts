import type { Metadata } from "next";

const siteConfig = {
  name: "ni3rav",
  title: "niravv.me",
  description: "messing around and finding out, i guess ?",
  url: "https://niravv.me",
  author: {
    name: "Nirav Maheta",
    email: "niravv1405@gmail.com",
    github: "ni3rav",
    linkedin: "nirav-mht",
  },
  keywords: [
    "Nirav Maheta",
    "ni3rav",
    "fullstack developer",
    "web developer",
    "React developer",
    "Next.js developer",
    "TypeScript",
    "frontend developer",
    "backend developer",
    "computer science",
    "portfolio",
    "software engineer",
    "JavaScript developer",
    "Node.js",
    "MongoDB",
    "Express",
  ],
};

export const defaultMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: [
    {
      name: siteConfig.author.name,
      url: siteConfig.url,
    },
  ],
  creator: siteConfig.author.name,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: siteConfig.name,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
  manifest: "/site.webmanifest",
};

function lower(value: string) {
  return value.replace(/\s+/g, " ").trim().toLowerCase();
}

export function constructMetadata({
  title = siteConfig.title,
  description = siteConfig.description,
  url = siteConfig.url,
  image = "/og.png",
  imageAlt,
  absolute = false,
  ...rest
}: {
  title?: string;
  description?: string;
  url?: string;
  image?: string;
  imageAlt?: string;
  absolute?: boolean;
} & Metadata = {}): Metadata {
  const heading = lower(title);
  const summary = lower(description);
  const alt = lower(imageAlt || title);
  const picture = new URL(image, siteConfig.url).toString();

  return {
    title: absolute ? { absolute: heading } : heading,
    description: summary,
    openGraph: {
      type: "website",
      locale: "en_US",
      url,
      title: heading,
      description: summary,
      siteName: siteConfig.name,
      images: [
        {
          url: picture,
          secureUrl: picture,
          width: 1200,
          height: 630,
          alt,
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: heading,
      description: summary,
      images: [picture],
    },
    ...rest,
  };
}

export { siteConfig };
