import { ProfileForm } from "@/components/student/profile-form";

export const metadata = { title: "Your details", robots: { index: false } };

export default function Page() {
  return <ProfileForm />;
}
