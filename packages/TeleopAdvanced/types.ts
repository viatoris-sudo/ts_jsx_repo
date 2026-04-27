// SPDX-FileCopyrightText: Copyright (C) 2023-2026 Bayerische Motoren Werke Aktiengesellschaft (BMW AG)<lichtblick@bmwgroup.com>
// SPDX-License-Identifier: MPL-2.0

import { PanelExtensionContext } from "./mock/PanelExtensionContextMock";

export type TeleopAdvancedPanelProps = {
  context: PanelExtensionContext;
};

export type ControlMode = "movement" | "pose";
export type MotionMode = "WALK" | "PRECISE_WALK";
export type SpeedMode = "LOW" | "HIGH";
export type LifeState = "OFF" | "READY" | "EMERGENCY" | "UNKNOWN";

export type JoystickValue = { x: number; y: number };

export type JoystickProps = {
  label?: string;
  disabled?: boolean;
  onValue: (value: JoystickValue) => void;
  lockX?: boolean;
  lockY?: boolean;
  size?: number;
};

export type SpeedPreset = "low" | "high" | "custom";

export type TeleopAdvancedConfig = {
  namespace: string;
  // publish suffixes
  topicCmdVel: string;
  topicOrientation: string;
  topicMotionMode: string;
  topicStart: string;
  topicStop: string;
  // subscribe suffixes
  topicLifeState: string;
  topicMotionModeState: string;
  topicSpeedModeState: string;
};

export const DEFAULT_CONFIG: TeleopAdvancedConfig = {
  namespace: "/harddev",
  topicCmdVel: "robot_cmd_vel",
  topicOrientation: "robot_orientation",
  topicMotionMode: "robot_motion_mode",
  topicStart: "robot_start",
  topicStop: "robot_stop",
  topicLifeState: "robot_life_state",
  topicMotionModeState: "robot_motion_mode_state",
  topicSpeedModeState: "robot_speed_mode_state",
};

export const SPEED_PRESETS = {
  low:  { vx: 0.4, vy: 0.4, vyaw: 0.4 },
  high: { vx: 1.2, vy: 0.6, vyaw: 1.2 },
} as const;

/** Собирает полный топик из namespace и суффикса. */
export function fullTopic(namespace: string, suffix: string): string {
  const ns = namespace.endsWith("/") ? namespace.slice(0, -1) : namespace;
  const s = suffix.startsWith("/") ? suffix : `/${suffix}`;
  return `${ns}${s}`;
}
