"use client";

import Image from "next/image";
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
const CATEGORY_ICON: Record<string, { tip: string; svg: React.ReactNode }> = {
  촬영: {
    tip: "촬영 · 영상 촬영·편집 작업",
    svg: (
      <svg {...ICON_PROPS}>
        <path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
        <circle cx="12" cy="13.2" r="3.6" />
      </svg>
    ),
  },
  기획: {
    tip: "기획 · 기획서·발표 자료 작업",
    svg: (
      <svg {...ICON_PROPS}>
        <path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
        <path d="M14 3v4h4M9 12h6M9 16h6" />
      </svg>
    ),
  },
  "vibe coding": {
    tip: "바이브 코딩 · AI와 함께 직접 개발한 웹·앱",
    svg: (
      <svg {...ICON_PROPS}>
        <path d="M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M13.4 5.5l-2.8 13" />
      </svg>
    ),
  },
};

/** 카드 왼쪽 위: 수상(왕관) · 유료($) · 분야 아이콘. 마우스를 올리면 뜻이 말풍선으로 나옴 */
function CardBadges({ project }: { project: PortfolioProject }) {
  const award = project.awards?.[0];
  const cats = [project.category, ...(project.alsoIn ?? [])].filter((c) => CATEGORY_ICON[c]);
  return (
    <span className="fan-icons">
      {award && (
        <span className="fan-icon fan-icon-award" data-tip={`수상 · ${award.text}`}>
          <svg {...ICON_PROPS}>
            <path d="M3.5 8.5 7.6 12 12 5.5l4.4 6.5 4.1-3.5-1.7 9.5H5.2z" />
            <path d="M5.5 20.5h13" />
          </svg>
        </span>
      )}
      {project.paid && (
        <span className="fan-icon fan-icon-paid" data-tip="유료 작업 · 보수를 받고 진행한 작업">
          <svg {...ICON_PROPS}>
            <path d="M12 3v18M16.5 7.5C15.6 6.4 14 5.8 12 5.8c-2.6 0-4.3 1.2-4.3 3s1.5 2.5 4.3 3.2 4.3 1.4 4.3 3.2-1.7 3-4.3 3c-2 0-3.7-.7-4.7-1.9" />
          </svg>
        </span>
      )}
      {cats.map((c) => (
        <span key={c} className="fan-icon" data-tip={CATEGORY_ICON[c].tip}>
          {CATEGORY_ICON[c].svg}
        </span>
      ))}
    </span>
  );
}

/** 카드 앞면 (캐러셀 카드와 전환용 고스트 카드가 공유) */
export function CardFace({ project, number }: { project: PortfolioProject; number: string }) {
  // 카드 면에 깔 이미지: 지정한 이미지 > 영상 포스터 > 대표 사진(웹사이트 화면 등)
  const sceneSrc =
    project.cardImage ?? project.video?.poster ?? (project.video || project.category === "vibe coding" ? project.thumbnail : undefined);
  const awarded = (project.awards?.length ?? 0) > 0;
  // 테두리 색: 유료+수상=금→초록 그라데이션, 수상=금색, 유료=초록
  const tier = awarded && project.paid ? "both" : awarded ? "award" : project.paid ? "paid" : undefined;
  return (
    <span className={"face face-front" + (sceneSrc ? " has-scene" : "")} data-tier={tier}>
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
          <span className="card-tint" aria-hidden="true" />
        </>
      )}
      <span className="card-dim" aria-hidden="true" />
      <CardBadges project={project} />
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

/** 메인 카드: 누르면 상세로 펼쳐짐 (CardMorph) */
export default function ProjectCard({ project, offset, total, position, hidden, onSelect }: Props) {
  const active = offset === 0;
  const number = String(position + 1).padStart(2, "0");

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
      <CardFace project={project} number={number} />
    </button>
  );
}
