import {WorkspaceKiosk} from "../../components/workspace-kiosk.js";

export const metadata = { title: "Kiosk klienta | HushOffice AI", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function KioskPage() {
  return <WorkspaceKiosk mode="kiosk" />;
}
