import fs from "node:fs";
import path from "node:path";
import Image from "next/image";

/**
 * public/images/<name>.webp 가 있으면 next/image 로, 없으면 같은 비율의 빈 면(톤 그라데이션)을 그린다.
 * 장면 이미지는 생성 이미지(실존 인물·단지 아님)만 넣고, 대표 사진(speaker)만 실제 사진을 쓴다.
 */
export function Photo({
  name,
  alt,
  ratio,
  priority = false,
  sizes = "100vw",
  className = "",
  tone = "light",
}: {
  name: string;
  alt: string;
  ratio: string; // 예: "4/5"
  priority?: boolean;
  sizes?: string;
  className?: string;
  tone?: "light" | "dark";
}) {
  const file = path.join(process.cwd(), "public", "images", `${name}.webp`);
  const exists = fs.existsSync(file);
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ aspectRatio: ratio }}>
      {exists ? (
        <Image src={`/images/${name}.webp`} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div
          aria-hidden
          className={`absolute inset-0 ${
            tone === "dark" ? "bg-gradient-to-b from-navy-2 to-[#0a1522]" : "bg-gradient-to-b from-line to-[#d9d2c4]"
          }`}
        />
      )}
    </div>
  );
}
