import { Joystick } from "./Joystick";

export default function DevPage() {
  return (
    <div style={{ padding: 40 }}>
      <Joystick
        label="Test joystick"
        onValue={(v) => console.log(v)}
      />
    </div>
  );
}
