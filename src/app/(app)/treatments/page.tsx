import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Treatments from "@/services/app/page/treatments";

export const metadata = buildMetadata({ title: "진료 안내", description: "진료별 소요 시간과 대상, 진행 순서, 주의사항, 비급여 비용을 안내합니다.", path: "/treatments" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Treatments />
    </Suspense>
  );
}
