import type { Metadata } from "next";
import fs from "fs";
import path from "path";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photo gallery of the H2CI Lab at POSTECH.",
};

const CUSTOM_LABELS: Record<string, string> = {
  "2026_summer": "Summer, 2026",
  "2026_CHI": "CHI 2026, Apr 13-17",
  "2026_CSCW": "CSCW 2026, Oct 10-14",
};

// Override sort key for non-YYYYMMDD folders to control ordering
const CUSTOM_SORT_KEYS: Record<string, string> = {
  "2026_summer": "20260901",
  "2026_CHI": "20260415",
  "2026_CSCW": "20261015",
};

function formatDate(folder: string) {
  if (CUSTOM_LABELS[folder]) return CUSTOM_LABELS[folder];
  // folder: YYYYMMDD
  const year = folder.slice(0, 4);
  const month = Number(folder.slice(4, 6));
  const day = folder.slice(6, 8);
  const date = new Date(Number(year), month - 1, Number(day));
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

const CAPTIONS: Record<string, ReactNode> = {
  "2026_CHI": (
    <>
      Dr. Jo received{" "}
      <a
        href="https://medium.com/sigchi/2026-acm-sigchi-awards-and-special-recognitions-d942983d9228"
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:text-stone-600"
      >
        the 2026 ACM SIGCHI Outstanding Dissertation Award
      </a>{" "}
      at CHI 2026! 🎉
    </>
  ),
  "20260320": "Congratulations to Dr. Jo on receiving the 2026 ACM SIGCHI Outstanding Dissertation Award 🎉",
  "20260326": "Official lab photo shoot 📸",
  "20260402": "A spring day out enjoying the cherry blossoms in Gyeongju 🌸",
  "20260515": "Celebrating our first Teacher's Day together 🌼",
  "2026_summer": "A summer of workshops, team dinners, and birthday celebrations ☀️",
  "20260918": (
    <>
      Wonderful to have{" "}
      <a
        href="https://kyuhajung.notion.site/website"
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:text-stone-600"
      >
        Kyuha Jung
      </a>{" "}
      and{" "}
      <a
        href="https://rzehrung.name/"
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:text-stone-600"
      >
        Rachel Zehrung
      </a>{" "}
      from UC Irvine visit the lab! Thank you for the great conversations and lovely gifts 🎁
    </>
  ),
  "20261030": "H2CI Lab was selected as a Healthy Research Lab and received the Excellence Award! 🏆",
  "20261125": (
    <>
      Wonderful to have{" "}
      <a
        href="https://nursing.catholic.ac.kr/nursing/research/DFHN2.do?mode=view&proSeq=1286"
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:text-stone-600"
      >
        Prof. Hyunjoo Na
      </a>{" "}
      and her lab visit! Great conversations and a lovely time 🤝
    </>
  ),
  "20261223": "Eugene came back to celebrate the ReScene CHI 2027 paper acceptance with a dinner! 🎉",
  "2026_CSCW": (
    <>
      The H2CI Lab attended{" "}
      <a
        href="https://cscw.acm.org/2026/"
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:text-stone-600"
      >
        CSCW 2026
      </a>{" "}
      in Salt Lake City 🏔️ Great talks, great people, and great memories!
    </>
  ),
};

export default function GalleryPage() {
  const galleryRoot = path.join(process.cwd(), "public", "gallery");

  const allFolders = fs
    .readdirSync(galleryRoot)
    .filter((name) => {
      const full = path.join(galleryRoot, name);
      return fs.statSync(full).isDirectory() && (/^\d{8}$/.test(name) || name in CUSTOM_LABELS);
    });

  const groups = allFolders
    .map((folder) => {
      const dir = path.join(galleryRoot, folder);
      const images = fs
        .readdirSync(dir)
        .filter((f) => /\.(jpe?g|png|webp|gif)$/i.test(f))
        .sort((a, b) => a.localeCompare(b))
        .map((f) => `/gallery/${folder}/${f}`);

      return { folder, sortKey: CUSTOM_SORT_KEYS[folder] ?? folder, label: formatDate(folder), caption: CAPTIONS[folder] ?? "", images };
    })
    .sort((a, b) => b.sortKey.localeCompare(a.sortKey)); // newest first

  return (
    <div className="py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Page header */}
        <div className="mb-16 text-center">
          <div className="brand-divider w-24 mb-5 mx-auto" />
          <h1 className="font-rajdhani text-4xl sm:text-5xl font-extrabold text-stone-900 tracking-tight">
            Gallery
          </h1>
        </div>

        {/* Date groups */}
        <div className="space-y-12">
          {groups.map(({ folder, label, caption, images }) => (
            <section key={folder}>
              <h2 className="font-rajdhani text-2xl font-bold text-stone-800 mb-1">
                {label}
              </h2>
              {caption && (
                <p className="text-sm text-stone-400 font-normal mb-4">{caption}</p>
              )}
              {/* Horizontal scroll row */}
              <div className="overflow-x-auto">
                <div className="flex gap-3 pb-2" style={{ minWidth: "max-content" }}>
                  {images.map((src) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={src}
                      src={src}
                      alt={label}
                      style={{ height: "280px", width: "auto", flexShrink: 0 }}
                      className="rounded-lg object-cover"
                    />
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>

        {groups.length === 0 && (
          <p className="text-center text-stone-400 py-16">No photos yet.</p>
        )}
      </div>
    </div>
  );
}
