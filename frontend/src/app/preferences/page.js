import RequireAuth from "@/components/auth/RequireAuth";
import PreferenceForm from "@/components/preferences/PreferenceForm";

export const metadata = { title: "Shopping preferences" };

export default function PreferencesPage() {
  return (
    <RequireAuth>
      <PreferenceForm />
    </RequireAuth>
  );
}
