// SPDX-FileCopyrightText: Copyright (C) 2023-2026 Bayerische Motoren Werke Aktiengesellschaft (BMW AG)<lichtblick@bmwgroup.com>
// SPDX-License-Identifier: MPL-2.0

import { SettingsTreeNodes } from "@lichtblick/suite";

import { fullTopic, TeleopAdvancedConfig } from "./types";

export function buildSettingsTree(config: TeleopAdvancedConfig): SettingsTreeNodes {
  const ns = config.namespace;
  return {
    general: {
      label: "General",
      fields: {
        namespace: {
          label: "Namespace",
          input: "string",
          value: ns,
          help: 'ROS namespace prefix, e.g. "/harddev"',
        },
      },
    },
    publish: {
      label: "Publish topics",
      fields: {
        topicCmdVel: {
          label: "Velocity (Twist)",
          input: "string",
          value: config.topicCmdVel,
          help: `Full: ${fullTopic(ns, config.topicCmdVel)}`,
        },
        topicOrientation: {
          label: "Orientation (Vector3)",
          input: "string",
          value: config.topicOrientation,
          help: `Full: ${fullTopic(ns, config.topicOrientation)}`,
        },
        topicMotionMode: {
          label: "Motion mode",
          input: "string",
          value: config.topicMotionMode,
          help: `Full: ${fullTopic(ns, config.topicMotionMode)}`,
        },
        topicStart: {
          label: "Stand up",
          input: "string",
          value: config.topicStart,
          help: `Full: ${fullTopic(ns, config.topicStart)}`,
        },
        topicStop: {
          label: "Lie down",
          input: "string",
          value: config.topicStop,
          help: `Full: ${fullTopic(ns, config.topicStop)}`,
        },
      },
    },
    subscribe: {
      label: "Subscribe topics",
      fields: {
        topicLifeState: {
          label: "Life state",
          input: "string",
          value: config.topicLifeState,
          help: `Full: ${fullTopic(ns, config.topicLifeState)}`,
        },
        topicMotionModeState: {
          label: "Motion mode state",
          input: "string",
          value: config.topicMotionModeState,
          help: `Full: ${fullTopic(ns, config.topicMotionModeState)}`,
        },
        topicSpeedModeState: {
          label: "Speed mode state",
          input: "string",
          value: config.topicSpeedModeState,
          help: `Full: ${fullTopic(ns, config.topicSpeedModeState)}`,
        },
      },
    },
  };
}
