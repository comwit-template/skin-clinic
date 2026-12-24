import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Treatments from "@/services/app/page/treatments";

export const metadata = buildMetadata({ title: "진료 안내", description: "진료마다 어떤 때 보는지, 걸리는 시간과 순서, 미리 알아 둘 점을 적었어요.", path: "/treatments" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Treatments />
    </Suspense>
  );
}
