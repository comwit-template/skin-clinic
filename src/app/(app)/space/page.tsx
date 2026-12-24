import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Space from "@/services/app/page/space";

export const metadata = buildMetadata({ title: "공간", description: "복도와 상담실, 시술실, 세안실을 사진으로 보세요.", path: "/space" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Space />
    </Suspense>
  );
}
