import { getRuntimeEnvironment } from "../../lib/runtime-config.js";
import { StudioWorkspace } from "../../components/studio-workspace.js";
export const dynamic = "force-dynamic";
export const metadata = { title: "3D Studio | HushOffice AI Visual Studio", description: "Interactive product visualization workspace with governed AI design review.", robots: { index: false, follow: false } };
export default function StudioPage() { return <StudioWorkspace environment={getRuntimeEnvironment()} />; }
