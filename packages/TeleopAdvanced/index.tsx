// SPDX-FileCopyrightText: Copyright (C) 2023-2026 Bayerische Motoren Werke Aktiengesellschaft (BMW AG)<lichtblick@bmwgroup.com>
// SPDX-License-Identifier: MPL-2.0

import { useMemo } from "react";

import { useCrash } from "@lichtblick/hooks";
import { PanelExtensionContext } from "@lichtblick/suite";
import { CaptureErrorBoundary } from "@lichtblick/suite-base/components/CaptureErrorBoundary";
import Panel from "@lichtblick/suite-base/components/Panel";
import { PanelExtensionAdapter } from "@lichtblick/suite-base/components/PanelExtensionAdapter";
import { SaveConfig } from "@lichtblick/suite-base/types/panels";
import { createSyncRoot } from "@lichtblick/suite-base/panels/createSyncRoot";

import { TeleopAdvancedPanel } from "./_TeleopAdvancedPanel";
import { DEFAULT_CONFIG } from "./types";

type AdapterProps = {
  config: unknown;
  saveConfig: SaveConfig<unknown>;
};

function initPanel(crash: ReturnType<typeof useCrash>, context: PanelExtensionContext) {
  return createSyncRoot(
    <CaptureErrorBoundary onError={crash}>
      <TeleopAdvancedPanel context={context} />
    </CaptureErrorBoundary>,
    context.panelElement,
  );
}

function TeleopAdvancedPanelAdapter(props: Readonly<AdapterProps>) {
  const crash = useCrash();
  const boundInitPanel = useMemo(() => initPanel.bind(undefined, crash), [crash]);

  return (
    <PanelExtensionAdapter
      config={props.config}
      saveConfig={props.saveConfig}
      initPanel={boundInitPanel}
      highestSupportedConfigVersion={1}
    />
  );
}

TeleopAdvancedPanelAdapter.panelType = "TeleopAdvanced";
TeleopAdvancedPanelAdapter.defaultConfig = DEFAULT_CONFIG;

export default Panel(TeleopAdvancedPanelAdapter);
