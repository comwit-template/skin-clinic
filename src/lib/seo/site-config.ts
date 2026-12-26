/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "벨룸",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 병원 정보를 따른다. */
  wordmark: "VELLUM",
  title: "벨룸 VELLUM | 피부과 진료 예약",
  description: "피부 고민별 진료 내용과 소요 시간, 담당 의료진과 예약 가능한 일정을 확인할 수 있습니다.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
