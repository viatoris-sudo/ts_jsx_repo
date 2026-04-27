import React from "react";
// Заменяем сложные компоненты на обычные div/span для теста верстки, 
// если MUI еще не подключен, или используем MUI напрямую
import { Button, Slider, ToggleButton, ToggleButtonGroup, Tooltip, Typography } from "@mui/material";
import { Stack } from "@mui/material"; 
import { Joystick } from "./Joystick";
import { makeStyles } from "tss-react/mui";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { ControlMode } from "./types";

const useStyles = makeStyles()((theme) => ({
   mainControls: {
    display: "flex",
    flexWrap: "wrap", // ГЛАВНОЕ: позволяет элементам прыгать на новую строку
    gap: theme.spacing(2),
    alignItems: "flex-start",
  },
  
  // Группы внутри (кнопки отдельно, слайдеры отдельно)
  controlSection: {
    flex: "1 1 200px", // Расти, сжимайся, но старайся быть не меньше 300px
    minWidth: "100px", // Порог, после которого блок уйдет вниз
  },

  root: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
    padding: theme.spacing(1),
    gap: theme.spacing(0.75),
    overflow: "hidden",
    boxSizing: "border-box",
    border: "1px solid green"
    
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


export const TeleopAdvancedPanelView = () => {
 
    
  // Заглушки вместо хуков
  //const classes = { root: '', statusRow: '', statusChip: '', controlRow: '', sectionLabel: '', divider: '', sliderRow: '', sliderLine: '', sliderLabel: '', sliderValue: '', joystickRow: '' };
  const { classes } = useStyles();

  const motionMode = "WALK";

  //const controlMode = "movement";
  const [controlMode, setControlMode] = useState<ControlMode>("movement");

  const speedPreset = "low";
  const lifeState = "ALIVE";
  const lifeChipClass = ""; // пока можно оставить пустой строкой
  const movementOnly = true;
  const canPublish = true;
  const vxMax = 0.5, vyMax = 0.5, vyawMax = 0.5;
  const leftJoyRef = React.useRef({ x: 0, y: 0 });
  const rightJoyRef = React.useRef({ x: 0, y: 0 });

  // Заглушки вместо обработчиков
  const handleStandUp = () => {};
  const handleLieDown = () => {};
  const handleMotionMode = () => {};
  
  const handleControlMode = (_: React.MouseEvent, value: ControlMode | null) => {

      if (value == undefined) 
        return;

      setControlMode(value);

      leftJoyRef.current = { x: 0, y: 0 };
      rightJoyRef.current = { x: 0, y: 0 };

      // Re-publish gait mode when returning to movement so the robot
      // exits pose/orientation state and responds to velocity commands immediately.
      /*if (value === "movement") {
        const { namespace, topicMotionMode } = configRef.current;
        publishString(fullTopic(namespace, topicMotionMode), motionModeRef.current);
      }*/
    };

  const handleSpeedPreset = () => {};
  const handleVxChange = () => {};
  const handleVyChange = () => {};
  const handleVyawChange = () => {};

return (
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
        {/*----------------------------------------------------------------------------------*/}
        <div className={classes.mainControls}>
          <div className={classes.controlSection}>
            {/*──--------- Stand / Lie ─────────────────────────────────────────────── */}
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

            {/*── Gait mode ───────────────────────────────────────────────── */}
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


        
            {/*------------------- ── Control mode + Speed preset ─────────────────────────────── */}
            <div className={classes.controlSection}>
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
            </div>  
          </div>    

            {/*--------- ── Sliders ──────────────────────────────────────────────────── */}
            <div className={classes.divider} />
            <div className={classes.controlSection}>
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
            </div>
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
    );
}


  /*
  return (
    <div style={{ padding: 20 }}>
      {}
      <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
        <span>Status:</span>
        <span style={{ background: 'green', padding: '2px 8px' }}>ALIVE</span>
        <span style={{ background: '#333', padding: '2px 8px' }}>WALK</span>
      </div>

      <hr />

      {}
      <div style={{ margin: '10px 0' }}>
        <Button variant="contained" color="success" size="small">Stand Up</Button>
        <Button variant="outlined" color="warning" size="small" style={{ marginLeft: 8 }}>Lie Down</Button>
      </div>

      {}
      <div style={{ width: 300 }}>
        <Typography>Vx (Speed Forward)</Typography>
        <Slider value={0.5} min={0} max={2} step={0.1} />
      </div>

      {}
      <div style={{ display: 'flex', gap: 50, marginTop: 20 }}>
        <div style={{ width: 100, height: 100, borderRadius: '50%', border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          Joy 1
        </div>
        <div style={{ width: 100, height: 100, borderRadius: '50%', border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          Joy 2
        </div>
      </div>
    </div>
  );
};
*/