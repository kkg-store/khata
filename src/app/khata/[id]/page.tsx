import { redirect } from "next/navigation";

export default async function CustomerDetailRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/app/khata/${id}`);
}
