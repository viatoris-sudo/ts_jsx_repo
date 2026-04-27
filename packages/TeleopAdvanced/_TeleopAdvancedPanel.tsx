// SPDX-FileCopyrightText: Copyright (C) 2023-2026 Bayerische Motoren Werke Aktiengesellschaft (BMW AG)<lichtblick@bmwgroup.com>
// SPDX-License-Identifier: MPL-2.0

import * as _ from "lodash-es";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { DeepPartial } from "ts-essentials";

import { ros1 } from "@lichtblick/rosmsg-msgs-common";
import { SettingsTreeAction } from "@lichtblick/suite";
import Stack from "@lichtblick/suite-base/components/Stack";
import ThemeProvider from "@lichtblick/suite-base/theme/ThemeProvider";
import { Button, Slider, ToggleButton, ToggleButtonGroup, Tooltip, Typography } from "@mui/material";
import { makeStyles } from "tss-react/mui";

import { buildSettingsTree } from "./buildSettingsTree";
import { Joystick } from "./Joystick";
import {
  ControlMode,
  DEFAULT_CONFIG,
  fullTopic,
  JoystickValue,
  LifeState,
  MotionMode,
  SPEED_PRESETS,
  SpeedPreset,
  TeleopAdvancedConfig,
  TeleopAdvancedPanelProps,
} from "./types";

// ── ROS datatypes ────────────────────────────────────────────────────────────

const TWIST_DATATYPES = new Map([
  ["geometry_msgs/Vector3", ros1["geometry_msgs/Vector3"]],
  ["geometry_msgs/Twist", ros1["geometry_msgs/Twist"]],
]);

const VECTOR3_DATATYPES = new Map([
  ["geometry_msgs/Vector3", ros1["geometry_msgs/Vector3"]],
]);

const STD_STRING_DATATYPES = new Map([
  ["std_msgs/String", { definitions: [{ name: "data", type: "string" }] }],
]);

const STD_BOOL_DATATYPES = new Map([
  ["std_msgs/Bool", { definitions: [{ name: "data", type: "bool" }] }],
]);

// ── Styles ───────────────────────────────────────────────────────────────────

const useStyles = makeStyles()((theme) => ({
  root: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
    padding: theme.spacing(1),
    gap: theme.spacing(0.75),
    overflow: "hidden",
    boxSizing: "border-box",
  },
  statusRow: {
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(1),
    flexShrink: 0,
  },
  statusChip: {
    fontSize: 11,
    fontWeight: 600,
    padding: "2px 8px",
    borderRadius: 4,
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.action.hover,
    color: theme.palette.text.secondary,
  },
  statusChipReady: {
    backgroundColor: theme.palette.success.dark,
    borderColor: theme.palette.success.main,
    color: theme.palette.common.white,
  },
  statusChipEmergency: {
    backgroundColor: theme.palette.error.dark,
    borderColor: theme.palette.error.main,
    color: theme.palette.common.white,
  },
  controlRow: {
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(0.75),
    flexShrink: 0,
    flexWrap: "wrap",
  },
  sectionLabel: {
    fontSize: 10,
    color: theme.palette.text.disabled,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    flexShrink: 0,
  },
  sliderRow: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    flexShrink: 0,
  },
  sliderLine: {
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(1),
  },
  sliderLabel: {
    fontSize: 11,
    color: theme.palette.text.secondary,
    width: 40,
    flexShrink: 0,
    fontFamily: "monospace",
  },
  sliderValue: {
    fontSize: 11,
    color: theme.palette.text.primary,
    width: 42,
    flexShrink: 0,
    textAlign: "right",
    fontFamily: "monospace",
  },
  joystickRow: {
    display: "flex",
    justifyContent: "space-around",
    alignItems: "center",
    flex: 1,
    minHeight: 0,
  },
  divider: {
    height: 1,
    backgroundColor: theme.palette.divider,
    flexShrink: 0,
  },
}));

// ── Helpers ───────────────────────────────────────────────────────────────────

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function mergeConfig(partial: DeepPartial<TeleopAdvancedConfig>): TeleopAdvancedConfig {
  return {
    namespace: partial.namespace ?? DEFAULT_CONFIG.namespace,
    topicCmdVel: partial.topicCmdVel ?? DEFAULT_CONFIG.topicCmdVel,
    topicOrientation: partial.topicOrientation ?? DEFAULT_CONFIG.topicOrientation,
    topicMotionMode: partial.topicMotionMode ?? DEFAULT_CONFIG.topicMotionMode,
    topicStart: partial.topicStart ?? DEFAULT_CONFIG.topicStart,
    topicStop: partial.topicStop ?? DEFAULT_CONFIG.topicStop,
    topicLifeState: partial.topicLifeState ?? DEFAULT_CONFIG.topicLifeState,
    topicMotionModeState: partial.topicMotionModeState ?? DEFAULT_CONFIG.topicMotionModeState,
    topicSpeedModeState: partial.topicSpeedModeState ?? DEFAULT_CONFIG.topicSpeedModeState,
  };
}

// ── Panel ────────────────────────────────────────────────────────────────────

const PUBLISH_RATE_HZ = 20;

export function TeleopAdvancedPanel({ context }: TeleopAdvancedPanelProps): React.JSX.Element {
  const { classes, cx } = useStyles();

  // ── config ─────────────────────────────────────────────────────────────────
  const [config, setConfig] = useState<TeleopAdvancedConfig>(() =>
    mergeConfig(context.initialState as DeepPartial<TeleopAdvancedConfig>),
  );
  const configRef = useRef(config);
  useEffect(() => { configRef.current = config; }, [config]);

  // ── settings editor ────────────────────────────────────────────────────────
  const settingsActionHandler = useCallback(
    (action: SettingsTreeAction) => {
      if (action.action !== "update") return;
      setConfig((prev) => {
        const next = { ...prev };
        _.set(next, action.payload.path.slice(1), action.payload.value);
        return next;
      });
    },
    [],
  );

  useEffect(() => {
    context.updatePanelSettingsEditor({
      actionHandler: settingsActionHandler,
      nodes: buildSettingsTree(config),
    });
    context.saveState(config);
  }, [config, context, settingsActionHandler]);

  // ── UI state ───────────────────────────────────────────────────────────────
  const [colorScheme, setColorScheme] = useState<"dark" | "light">("dark");
  const [renderDone, setRenderDone] = useState<() => void>(() => () => {});

  const [controlMode, setControlMode] = useState<ControlMode>("movement");
  const [motionMode, setMotionMode] = useState<MotionMode>("WALK");
  const [lifeState, setLifeState] = useState<LifeState>("UNKNOWN");
  const [speedPreset, setSpeedPreset] = useState<SpeedPreset>("low");

  // speed sliders — init from LOW preset
  const [vxMax, setVxMax] = useState<number>(SPEED_PRESETS.low.vx);
  const [vyMax, setVyMax] = useState<number>(SPEED_PRESETS.low.vy);
  const [vyawMax, setVyawMax] = useState<number>(SPEED_PRESETS.low.vyaw);

  // joystick values — refs to avoid re-renders in publish loop
  const leftJoyRef = useRef<JoystickValue>({ x: 0, y: 0 });
  const rightJoyRef = useRef<JoystickValue>({ x: 0, y: 0 });

  const vxMaxRef = useRef(vxMax);
  const vyMaxRef = useRef(vyMax);
  const vyawMaxRef = useRef(vyawMax);
  const controlModeRef = useRef(controlMode);
  const motionModeRef = useRef(motionMode);

  useEffect(() => { vxMaxRef.current = vxMax; }, [vxMax]);
  useEffect(() => { vyMaxRef.current = vyMax; }, [vyMax]);
  useEffect(() => { vyawMaxRef.current = vyawMax; }, [vyawMax]);
  useEffect(() => { controlModeRef.current = controlMode; }, [controlMode]);
  useEffect(() => { motionModeRef.current = motionMode; }, [motionMode]);

  // ── advertise publish topics ───────────────────────────────────────────────
  useLayoutEffect(() => {
    const { namespace, topicCmdVel, topicOrientation, topicMotionMode, topicStart, topicStop } = config;
    const tCmdVel      = fullTopic(namespace, topicCmdVel);
    const tOrientation = fullTopic(namespace, topicOrientation);
    const tMotionMode  = fullTopic(namespace, topicMotionMode);
    const tStart       = fullTopic(namespace, topicStart);
    const tStop        = fullTopic(namespace, topicStop);

    context.advertise?.(tCmdVel, "geometry_msgs/Twist", { datatypes: TWIST_DATATYPES });
    context.advertise?.(tOrientation, "geometry_msgs/Vector3", { datatypes: VECTOR3_DATATYPES });
    context.advertise?.(tMotionMode, "std_msgs/String", { datatypes: STD_STRING_DATATYPES });
    context.advertise?.(tStart, "std_msgs/Bool", { datatypes: STD_BOOL_DATATYPES });
    context.advertise?.(tStop, "std_msgs/Bool", { datatypes: STD_BOOL_DATATYPES });

    return () => {
      context.unadvertise?.(tCmdVel);
      context.unadvertise?.(tOrientation);
      context.unadvertise?.(tMotionMode);
      context.unadvertise?.(tStart);
      context.unadvertise?.(tStop);
    };
  }, [
    context,
    config.namespace,
    config.topicCmdVel,
    config.topicOrientation,
    config.topicMotionMode,
    config.topicStart,
    config.topicStop,
  ]);

  // ── subscribe to state topics ──────────────────────────────────────────────
  useLayoutEffect(() => {
    context.watch("currentFrame");
    context.watch("colorScheme");

    context.subscribe([
      { topic: fullTopic(config.namespace, config.topicLifeState), preload: false },
      { topic: fullTopic(config.namespace, config.topicMotionModeState), preload: false },
      { topic: fullTopic(config.namespace, config.topicSpeedModeState), preload: false },
    ]);

    context.onRender = (renderState, done) => {
      setRenderDone(() => done);
      if (renderState.colorScheme) setColorScheme(renderState.colorScheme);

      if (renderState.currentFrame) {
        for (const msg of renderState.currentFrame) {
          const data = (msg.message as { data?: string }).data;
          if (data == undefined) continue;
          const { namespace, topicLifeState, topicMotionModeState } = configRef.current;

          if (msg.topic === fullTopic(namespace, topicLifeState)) {
            setLifeState(data as LifeState);
          } else if (msg.topic === fullTopic(namespace, topicMotionModeState)) {
            setMotionMode(data as MotionMode);
          }
        }
      }
    };

    return () => { context.unsubscribeAll(); };
  }, [context, config.namespace, config.topicLifeState, config.topicMotionModeState, config.topicSpeedModeState]);

  useEffect(() => { renderDone(); }, [renderDone]);

  // ── continuous publish loop ────────────────────────────────────────────────
  // Left joy:  Y → linear.x (forward/back),  X → angular.z (rotate)
  // Right joy: X → linear.y (strafe),        Y ignored
  // context.publish включён в deps — чтобы интервал перезапустился когда
  // соединение появляется после того как компонент уже смонтирован
  useEffect(() => {
    const interval = setInterval(() => {
      if (context.publish == undefined) return;

      const ly = leftJoyRef.current.y;   // forward / back
      const lx = leftJoyRef.current.x;   // rotate left / right
      const rx = rightJoyRef.current.x;  // strafe left / right

      const { namespace, topicCmdVel, topicOrientation } = configRef.current;

      try {
        if (controlModeRef.current === "movement") {
          context.publish(fullTopic(namespace, topicCmdVel), {
            linear: {
              x: clamp(ly * vxMaxRef.current, -vxMaxRef.current, vxMaxRef.current),
              y: clamp(-rx * vyMaxRef.current, -vyMaxRef.current, vyMaxRef.current),
              z: 0,
            },
            angular: {
              x: 0,
              y: 0,
              z: clamp(-lx * vyawMaxRef.current, -vyawMaxRef.current, vyawMaxRef.current),
            },
          });
        } else {
          // pose mode: left Y → pitch, left X → yaw, right X → roll
          context.publish(fullTopic(namespace, topicOrientation), {
            x: clamp(-rx * 0.3, -0.3, 0.3),
            y: clamp(ly * 0.3, -0.3, 0.3),
            z: clamp(-lx * 0.5, -0.5, 0.5),
          });
        }
      } catch {
        // topics not yet advertised — skip this tick
      }
    }, 1000 / PUBLISH_RATE_HZ);

    return () => { clearInterval(interval); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [context, context.publish]);

  // ── command helpers ────────────────────────────────────────────────────────
  const publishString = useCallback(
    (topic: string, value: string) => {
      try { context.publish?.(topic, { data: value }); } catch { /* ignore */ }
    },
    [context],
  );

  const publishBool = useCallback(
    (topic: string, value: boolean) => {
      try { context.publish?.(topic, { data: value }); } catch { /* ignore */ }
    },
    [context],
  );

  const handleMotionMode = useCallback(
    (_: React.MouseEvent, value: MotionMode | null) => {
      if (value == undefined) return;
      setMotionMode(value); // optimistic — corrected by subscription when robot responds
      const { namespace, topicMotionMode } = configRef.current;
      publishString(fullTopic(namespace, topicMotionMode), value);
    },
    [publishString],
  );

  const handleSpeedPreset = useCallback(
    (_: React.MouseEvent, value: SpeedPreset | null) => {
      if (value == undefined || value === "custom") return;
      const preset = SPEED_PRESETS[value];
      setVxMax(preset.vx);
      setVyMax(preset.vy);
      setVyawMax(preset.vyaw);
      setSpeedPreset(value);
    },
    [],
  );

  const handleControlMode = useCallback(
    (_: React.MouseEvent, value: ControlMode | null) => {
      if (value == undefined) return;
      setControlMode(value);
      leftJoyRef.current = { x: 0, y: 0 };
      rightJoyRef.current = { x: 0, y: 0 };
      // Re-publish gait mode when returning to movement so the robot
      // exits pose/orientation state and responds to velocity commands immediately.
      if (value === "movement") {
        const { namespace, topicMotionMode } = configRef.current;
        publishString(fullTopic(namespace, topicMotionMode), motionModeRef.current);
      }
    },
    [publishString],
  );

  const handleStandUp = useCallback(() => {
    const { namespace, topicStart } = configRef.current;
    publishBool(fullTopic(namespace, topicStart), true);
  }, [publishBool]);

  const handleLieDown = useCallback(() => {
    const { namespace, topicStop } = configRef.current;
    publishBool(fullTopic(namespace, topicStop), true);
  }, [publishBool]);

  // slider change marks preset as custom
  const handleVxChange = useCallback((_: Event, v: number | number[]) => {
    setVxMax(v as number);
    setSpeedPreset("custom");
  }, []);
  const handleVyChange = useCallback((_: Event, v: number | number[]) => {
    setVyMax(v as number);
    setSpeedPreset("custom");
  }, []);
  const handleVyawChange = useCallback((_: Event, v: number | number[]) => {
    setVyawMax(v as number);
    setSpeedPreset("custom");
  }, []);

  const canPublish = context.publish != undefined;
  const movementOnly = canPublish && controlMode !== "pose";

  const lifeChipClass = cx(classes.statusChip, {
    [classes.statusChipReady]: lifeState === "READY",
    [classes.statusChipEmergency]: lifeState === "EMERGENCY",
  });

  return (
    <ThemeProvider isDark={colorScheme === "dark"}>
      <div className={classes.root}>

        {/* ── Status ─────────────────────────────────────────────────── */}
        <div className={classes.statusRow}>
          <span className={classes.sectionLabel}>Status</span>
          <Tooltip title="Life state">
            <span className={lifeChipClass}>{lifeState}</span>
          </Tooltip>
          <Tooltip title="Gait mode">
            <span className={classes.statusChip}>{motionMode}</span>
          </Tooltip>
        </div>

        <div className={classes.divider} />

        {/* ── Stand / Lie ─────────────────────────────────────────────── */}
        <div className={classes.controlRow}>
          <span className={classes.sectionLabel}>Body</span>
          <Button
            size="small"
            variant="contained"
            color="success"
            disabled={!movementOnly}
            onClick={handleStandUp}
            sx={{ minWidth: 80, fontSize: 11 }}
          >
            Stand Up
          </Button>
          <Button
            size="small"
            variant="outlined"
            color="warning"
            disabled={!movementOnly}
            onClick={handleLieDown}
            sx={{ minWidth: 80, fontSize: 11 }}
          >
            Lie Down
          </Button>
        </div>

        {/* ── Gait mode ───────────────────────────────────────────────── */}
        <div className={classes.controlRow}>
          <span className={classes.sectionLabel}>Gait</span>
          <ToggleButtonGroup
            size="small"
            exclusive
            value={motionMode}
            onChange={handleMotionMode}
            disabled={!movementOnly}
          >
            <ToggleButton value="WALK" sx={{ fontSize: 10, px: 1 }}>Walk</ToggleButton>
            <ToggleButton value="PRECISE_WALK" sx={{ fontSize: 10, px: 1 }}>Precise Walk</ToggleButton>
          </ToggleButtonGroup>
        </div>

        {/* ── Control mode + Speed preset ─────────────────────────────── */}
        <div className={classes.controlRow}>
          <span className={classes.sectionLabel}>Mode</span>
          <ToggleButtonGroup
            size="small"
            exclusive
            value={controlMode}
            onChange={handleControlMode}
          >
            <ToggleButton value="movement" sx={{ fontSize: 10, px: 1.5 }}>Movement</ToggleButton>
            <ToggleButton value="pose" sx={{ fontSize: 10, px: 1.5 }}>Pose</ToggleButton>
          </ToggleButtonGroup>

          {controlMode === "movement" && (
            <>
              <span className={classes.sectionLabel} style={{ marginLeft: 4 }}>Speed</span>
              <ToggleButtonGroup
                size="small"
                exclusive
                value={speedPreset}
                onChange={handleSpeedPreset}
              >
                <ToggleButton value="low" sx={{ fontSize: 10, px: 1 }}>Low</ToggleButton>
                <ToggleButton value="high" sx={{ fontSize: 10, px: 1 }}>High</ToggleButton>
                {speedPreset === "custom" && (
                  <ToggleButton value="custom" sx={{ fontSize: 10, px: 1 }} disabled>
                    Custom
                  </ToggleButton>
                )}
              </ToggleButtonGroup>
            </>
          )}
        </div>

        <div className={classes.divider} />

        {/* ── Sliders ──────────────────────────────────────────────────── */}
        <div className={classes.sliderRow}>
          {controlMode === "movement" ? (
            <>
              <div className={classes.sliderLine}>
                <Typography className={classes.sliderLabel}>Vx</Typography>
                <Slider size="small" min={0.05} max={2.0} step={0.05} value={vxMax} onChange={handleVxChange} />
                <Typography className={classes.sliderValue}>{vxMax.toFixed(2)}</Typography>
              </div>
              <div className={classes.sliderLine}>
                <Typography className={classes.sliderLabel}>Vy</Typography>
                <Slider size="small" min={0.05} max={1.0} step={0.05} value={vyMax} onChange={handleVyChange} />
                <Typography className={classes.sliderValue}>{vyMax.toFixed(2)}</Typography>
              </div>
              <div className={classes.sliderLine}>
                <Typography className={classes.sliderLabel}>Yaw</Typography>
                <Slider size="small" min={0.05} max={2.0} step={0.05} value={vyawMax} onChange={handleVyawChange} />
                <Typography className={classes.sliderValue}>{vyawMax.toFixed(2)}</Typography>
              </div>
            </>
          ) : (
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10 }}>
              Pose mode: left joy → yaw / pitch · right joy → roll (fixed ±0.3 / ±0.5 rad)
            </Typography>
          )}
        </div>

        <div className={classes.divider} />

        {/* ── Joysticks ────────────────────────────────────────────────── */}
        <div className={classes.joystickRow}>
          <Stack alignItems="center" gap={0.5}>
            <Joystick
              label={controlMode === "movement" ? "Fwd / Rotate" : "Pitch / Yaw"}
              disabled={!canPublish}
              onValue={(v) => { leftJoyRef.current = v; }}
              size={130}
            />
          </Stack>
          <Stack alignItems="center" gap={0.5}>
            <Joystick
              label={controlMode === "movement" ? "Strafe" : "Roll"}
              disabled={!canPublish}
              onValue={(v) => { rightJoyRef.current = v; }}
              lockY={true}
              size={130}
            />
          </Stack>
        </div>

      </div>
    </ThemeProvider>
  );
}
