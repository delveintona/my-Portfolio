"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { PortfolioProject } from "@/data/portfolio";
import { cardColor } from "@/lib/contrast";

type Props = {
  project: PortfolioProject;
  offset: number; // 활성 카드 기준 위치 (0 = 중앙)
  total: number;
  position: number;
  hidden: boolean; // 상세로 날아간 동안 원래 카드는 숨김
  onSelect: (face: HTMLElement) => void;
};

const ICON_PROPS = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

/** 카테고리별 아이콘: 촬영=카메라, 기획=문서, vibe coding=코드 */
const CATEGORY_ICON: Record<string, React.ReactNode> = {
  촬영: (
    <svg {...ICON_PROPS}>
      <path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
      <circle cx="12" cy="13.2" r="3.6" />
    </svg>
  ),
  기획: (
    <svg {...ICON_PROPS}>
      <path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
      <path d="M14 3v4h4M9 12h6M9 16h6" />
    </svg>
  ),
  "vibe coding": (
    <svg {...ICON_PROPS}>
      <path d="M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M13.4 5.5l-2.8 13" />
    </svg>
  ),
};

/** 카드 왼쪽 위: 이 프로젝트가 속한 분야 아이콘 (여러 분야면 여러 개) */
function CategoryIcons({ project }: { project: PortfolioProject }) {
  const cats = [project.category, ...(project.alsoIn ?? [])];
  const awarded = (project.awards?.length ?? 0) > 0;
  return (
    <span className="fan-icons">
      {awarded && (
        <span className="fan-icon fan-icon-award" title="수상">
          <svg {...ICON_PROPS}>
            <path d="M3.5 8.5 7.6 12 12 5.5l4.4 6.5 4.1-3.5-1.7 9.5H5.2z" />
            <path d="M5.5 20.5h13" />
          </svg>
        </span>
      )}
      {cats.map((c) =>
        CATEGORY_ICON[c] ? (
          <span key={c} className="fan-icon" title={c}>
            {CATEGORY_ICON[c]}
          </span>
        ) : null,
      )}
    </span>
  );
}

/** 카드 앞면 (캐러셀 카드와 전환용 고스트 카드가 공유) */
export function CardFace({
  project,
  number,
  previewSrc,
}: {
  project: PortfolioProject;
  number: string;
  previewSrc?: string; // 가운데 카드일 때만: 소리 없이 자동 재생되는 미리보기
}) {
  const [ready, setReady] = useState(false);
  // 카드 면에 깔 콘텐츠: 지정한 이미지 > 영상 포스터 > 대표 사진(웹사이트 화면 등)
  const sceneSrc =
    project.cardImage ?? project.video?.poster ?? (project.video || project.category === "vibe coding" ? project.thumbnail : undefined);
  return (
    <span className={"face face-front" + (sceneSrc ? " has-scene" : "")}>
      {sceneSrc && (
        <>
          <Image
            src={sceneSrc}
            alt=""
            fill
            sizes="(max-width: 700px) 54vw, 420px"
            className="card-bg"
            draggable={false}
          />
          {previewSrc && (
            <iframe
              className="card-preview"
              data-ready={ready}
              src={previewSrc}
              title=""
              tabIndex={-1}
              aria-hidden="true"
              allow="autoplay; encrypted-media"
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={() => setTimeout(() => setReady(true), 900)}
            />
          )}
          <span className="card-tint" aria-hidden="true" />
        </>
      )}
      <CategoryIcons project={project} />
      <span className="fan-top">
        <span className="fan-cat">{project.eyebrow ?? project.category}</span>
        {project.period && <span className="fan-period">{project.period}</span>}
      </span>
      <span className="fan-mid">
        <span className="fan-title">{project.title}</span>
        {project.subtitle && <span className="fan-sub">{project.subtitle}</span>}
      </span>
      <span className="fan-num">{number}</span>
    </span>
  );
}

/** 유튜브 영상이면 소리 없는 반복 재생용 임베드 주소 */
function previewUrl(p: PortfolioProject) {
  const src = p.video?.src;
  if (!src) return undefined;
  try {
    const u = new URL(src);
    if (u.protocol !== "https:" || u.hostname !== "www.youtube-nocookie.com") return undefined;
    const id = u.pathname.split("/").pop();
    if (!id) return undefined;
    return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}&playsinline=1&modestbranding=1&rel=0&disablekb=1&iv_load_policy=3&fs=0`;
  } catch {
    return undefined;
  }
}

/** 메인 카드: 단색 면. 누르면 상세로 날아가며 뒤집혀 사진으로 바뀜 (CardMorph) */
export default function ProjectCard({ project, offset, total, position, hidden, onSelect }: Props) {
  const active = offset === 0;
  const number = String(position + 1).padStart(2, "0");

  // 가운데에 잠깐 머물면 소리 없이 영상 미리보기 재생 (빠르게 넘길 때는 만들지 않음)
  const [dwell, setDwell] = useState(false);
  useEffect(() => {
    if (!active || hidden) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setDwell(true), 700);
    return () => {
      clearTimeout(id);
      setDwell(false);
    };
  }, [active, hidden]);
  // 로고(cardImage)를 지정한 카드는 영상이 로고를 덮지 않도록 미리보기를 켜지 않음
  const previewSrc = dwell && !project.cardImage ? previewUrl(project) : undefined;

  return (
    <button
      type="button"
      className="fan-card"
      data-card-id={project.id}
      data-active={active}
      data-hidden={hidden}
      tabIndex={active ? 0 : -1}
      aria-current={active ? "true" : undefined}
      aria-label={
        active
          ? `${project.title}, ${position + 1}/${total}. 상세 보기`
          : `${project.title}로 이동, ${position + 1}/${total}`
      }
      style={
        {
          "--o": offset,
          "--ao": Math.abs(offset),
          ...(project.color ? { "--c": cardColor(project.color) } : {}),
          zIndex: 20 - Math.abs(offset),
        } as React.CSSProperties
      }
      onClick={(e) => onSelect(e.currentTarget.querySelector<HTMLElement>(".face-front") ?? e.currentTarget)}
    >
      <CardFace key={previewSrc ? "p" : "s"} project={project} number={number} previewSrc={previewSrc} />
    </button>
  );
}
