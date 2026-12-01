
import { getInvitationBySlugAction } from "@/actions/sample";
import InvitationClient, { INITIAL_DATA } from "./InvitationClient";

const EditInvitationPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) => {
  const { slug } = await searchParams;
  const cleanSlug = slug?.trim() || "";

  const savedData = cleanSlug
    ? await getInvitationBySlugAction(cleanSlug)
    : null;

  return (
    <InvitationClient
      initialSlug={cleanSlug}
      initialData={savedData ?? INITIAL_DATA}
    />
  );
};

export default EditInvitationPage;