// SPDX-FileCopyrightText: Copyright (C) 2023-2026 Bayerische Motoren Werke Aktiengesellschaft (BMW AG)<lichtblick@bmwgroup.com>
// SPDX-License-Identifier: MPL-2.0

import { useCallback, useRef, useState } from "react";

import { makeStyles } from "tss-react/mui";

import type { JoystickProps } from "./types";

const useStyles = makeStyles()((theme) => ({
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 4,
  },
  zone: {
    position: "relative",
    borderRadius: "50%",
    backgroundColor: theme.palette.action.hover,
    border: `2px solid ${theme.palette.divider}`,
    touchAction: "none",
    userSelect: "none",
    boxShadow: `inset 0 2px 6px ${theme.palette.action.disabledBackground}`,
  },
  crosshair: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    pointerEvents: "none",
    opacity: 0.2,
  },
  knob: {
    position: "absolute",
    borderRadius: "50%",
    backgroundColor: theme.palette.primary.main,
    boxShadow: `0 2px 6px ${theme.palette.primary.dark}`,
    transform: "translate(-50%, -50%)",
    pointerEvents: "none",
  },
  label: {
    fontSize: 11,
    color: theme.palette.text.secondary,
    textAlign: "center",
  },
}));

export function Joystick({
  label,
  disabled = false,
  onValue,
  lockX = false,
  lockY = false,
  size = 130,
}: JoystickProps): React.JSX.Element {
  const { classes } = useStyles();
  const zoneRef = useRef<HTMLDivElement>(null);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const activeRef = useRef(false);

  const knobSize = Math.round(size * 0.33);
  const maxOffset = size / 2 - knobSize / 2 - 2;
  const halfSize = size / 2;

  const computeAndEmit = useCallback(
    (clientX: number, clientY: number) => {
      const zone = zoneRef.current;
      if (!zone) return;
      const rect = zone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      let dx = lockX ? 0 : clientX - cx;
      let dy = lockY ? 0 : clientY - cy;

      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > maxOffset) {
        const scale = maxOffset / dist;
        dx *= scale;
        dy *= scale;
      }

      setKnobPos({ x: dx, y: dy });
      onValue({ x: dx / maxOffset, y: -(dy / maxOffset) });
    },
    [lockX, lockY, maxOffset, onValue],
  );

  const reset = useCallback(() => {
    activeRef.current = false;
    setKnobPos({ x: 0, y: 0 });
    onValue({ x: 0, y: 0 });
  }, [onValue]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (disabled) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      activeRef.current = true;
      computeAndEmit(e.clientX, e.clientY);
    },
    [disabled, computeAndEmit],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!activeRef.current) return;
      computeAndEmit(e.clientX, e.clientY);
    },
    [computeAndEmit],
  );

  const handlePointerUp = useCallback(() => {
    if (!activeRef.current) return;
    reset();
  }, [reset]);

  return (
    <div className={classes.container}>
      <div
        ref={zoneRef}
        className={classes.zone}
        style={{
          width: size,
          height: size,
          opacity: disabled ? 0.4 : 1,
          cursor: disabled ? "not-allowed" : "grab",
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* crosshair lines */}
        <svg
          className={classes.crosshair}
          width={size - 8}
          height={size - 8}
          viewBox={`0 0 ${size - 8} ${size - 8}`}
        >
          <line
            x1={halfSize - 4}
            y1={0}
            x2={halfSize - 4}
            y2={size - 8}
            stroke="currentColor"
            strokeWidth={1}
          />
          <line
            x1={0}
            y1={halfSize - 4}
            x2={size - 8}
            y2={halfSize - 4}
            stroke="currentColor"
            strokeWidth={1}
          />
        </svg>
        {/* knob */}
        <div
          className={classes.knob}
          style={{
            width: knobSize,
            height: knobSize,
            left: halfSize + knobPos.x,
            top: halfSize + knobPos.y,
          }}
        />
      </div>
      {label != undefined && <span className={classes.label}>{label}</span>}
    </div>
  );
}
