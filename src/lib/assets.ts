import "server-only";
import fs from "node:fs";
import path from "node:path";
import { gallerySlots } from "@/config/marketing";

/**
 * Detects real university assets dropped into /public at build/request time.
 * Nothing is fabricated: if a file is absent, the UI renders a clean fallback or hides the slot.
 *
 *   public/brand/sru-emblem.(png|svg|webp)   original circular emblem
 *   public/campus/hero.(jpg|jpeg|webp|png)    hero campus building photograph
 *   public/campus/<slot>.(jpg|jpeg|webp|png)  gallery: campus, library, classrooms, labs, sports, activities, cultural, transport, hostel
 *   public/innovation/innovation.(jpg|webp|png) student project / lab photograph
 *   public/campus/students.(jpg|webp|png)     optional authentic student photograph (hero overlay)
 */
export interface Assets {
  logo?: string;
  hero?: string;
  students?: string;
  innovation?: string;
  gallery: Record<string, string>;
}

const EXT = ["webp", "jpg", "jpeg", "png"];

function find(dir: string, base: string, exts = EXT): string | undefined {
  for (const e of exts) {
    const rel = `${dir}/${base}.${e}`;
    if (fs.existsSync(path.join(process.cwd(), "public", rel))) return `/${rel}`;
  }
  return undefined;
}

export function getAssets(): Assets {
  const gallery: Record<string, string> = {};
  for (const s of gallerySlots) {
    const f = find("campus", s.file);
    if (f) gallery[s.key] = f;
  }
  return {
    logo: find("brand", "sru-emblem", ["svg", "png", "webp"]),
    hero: find("campus", "hero"),
    students: find("campus", "students"),
    innovation: find("innovation", "innovation"),
    gallery,
  };
}
