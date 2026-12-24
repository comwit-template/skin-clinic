import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Doctors from "@/services/app/page/doctors";

export const metadata = buildMetadata({ title: "의료진", description: "의사마다 맡는 진료와 한 주 진료 시간표를 보고 예약하세요.", path: "/doctors" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Doctors />
    </Suspense>
  );
}
