import Profile from "@/views/Profile";

export const metadata = {
  title: "My Profile | Human Health Project",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Profile />;
}
