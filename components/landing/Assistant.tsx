import { CopilotKit } from "@copilotkit/react-core";

import CopilotSideBarComponent from "@/components/ChatSideBar";

export default function Assistant() {
  return (
    <div
      className="relative z-30"
      style={
        { "--copilot-kit-primary-color": "#07230A" } as React.CSSProperties
      }
    >
      <CopilotKit runtimeUrl="/api/copilotkit">
        <CopilotSideBarComponent />
      </CopilotKit>
    </div>
  );
}
