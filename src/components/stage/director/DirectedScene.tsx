import type { Shot } from "@/lib/perform/direction";
import type { PerformanceAction } from "@/lib/scene/mapping";
import { Figure } from "../theatre/Figure";
import { ItemTable, SetPiece } from "../theatre/Props";
import { PetBesideCast } from "../theatre/Pets";
import { Cues, type Head } from "./Cues";
import { RIGS, VehicleBody } from "./Vehicles";
import styles from "./director.module.css";

/**
 * One directed shot on the Perform stage. The drawing fills the whole area the planner gives
 * the cast, so height is part of the staging: a fall starts at a cliff edge near the top and
 * lands on the floor, a flight crosses the sky, a climb rises along a slope and fades out at
 * the top corner, and a journey enters at one corner and fades out at the other. Sizes follow
 * the story (a giant towers over an ordinary figure) and cartoon marks make feelings readable.
 */
interface DirectedSceneProps {
  shot: Shot;
  /** Size of the area in pixels, so the drawing keeps true proportions. */
  width: number;
  height: number;
  playing: boolean;
  ink: string;
  accent: string;
}

/** Figure height in drawing units at scale 1, from the feet to the top of the head. */
const FIGURE_HEIGHT = 25.4;
const FACE_TO_FACE = new Set<PerformanceAction>(["talk", "embrace", "fight", "dance", "gather"]);

function spacing(action: PerformanceAction): number {
  if (action === "embrace") return 9;
  if (action === "fight") return 15;
  return 13;
}

export function DirectedScene({ shot, width, height, playing, ink, accent }: DirectedSceneProps) {
  if (width <= 0 || height <= 0) return null;
  const W = 100;
  const H = Math.max(30, (W * height) / width);
  const floor = H - 3;
  const { blocking, vehicle, cast, cues } = shot;
  const emotion = shot.performance.emotion ?? "neutral";
  const rig = vehicle ? RIGS[vehicle] : null;

  // Size: an ordinary figure takes about two fifths of the height, less in the sky, and the
  // tallest member of the cast always fits.
  const tallest = Math.max(...cast);
  const vehicleExtra = vehicle === "balloon" ? 2.6 : vehicle === "ship" ? 1.5 : 1;
  // On a short strip (a phone's floor below the text) figures take more of the height.
  let k = Math.min(H * (H < 60 ? 0.62 : 0.42), 30) / FIGURE_HEIGHT;
  if (blocking === "sky") k *= 0.7;
  if (blocking === "descent") k *= 0.8;
  k = Math.min(k, (floor - 2) / (FIGURE_HEIGHT * tallest * vehicleExtra));

  // Where the cast's feet stand at rest.
  const ground = blocking === "sky" ? H * (vehicle === "balloon" ? 0.92 : 0.45) : floor;
  const centre = blocking === "descent" ? 60 : blocking === "ascent" ? 22 : 50;

  // Each figure's action: riders sit (or stand in a balloon basket), fallers tumble.
  const actionFor = (): PerformanceAction => {
    if (rig) return rig.riderPose;
    if (blocking === "descent") return "fall";
    if (blocking === "ascent") return "climb";
    if (blocking === "sky") return "fly";
    return shot.performance.action;
  };
  const action = actionFor();

  // Cast positions in figure units around the centre.
  const positions: number[] = [];
  if (rig) cast.forEach((_, i) => positions.push(rig.seats[i]?.x ?? 0));
  else {
    let x = 0;
    cast.forEach((s, i) => {
      if (i > 0) x += spacing(action) * ((s + cast[i - 1]!) / 2);
      positions.push(x);
    });
    const mid = x / 2;
    for (let i = 0; i < positions.length; i++) positions[i]! -= mid;
  }

  const figures = cast.map((s, i) => {
    const facing: 1 | -1 = FACE_TO_FACE.has(action) && i % 2 === 1 ? -1 : 1;
    const seatY = rig ? (rig.seats[i]?.y ?? 0) : 0;
    return (
      <Figure
        key={i}
        x={positions[i]!}
        ground={seatY}
        facing={facing}
        action={action}
        emotion={emotion}
        delay={i * 0.37}
        scale={s}
        bundle={i === 0 && shot.performance.bundle === true}
      />
    );
  });

  const heads: Head[] = cast.map((s, i) => ({
    x: positions[i]!,
    y: (rig ? (rig.seats[i]?.y ?? 0) : 0) - FIGURE_HEIGHT * s - (rig?.riderPose === "sit" || action === "sit" ? -5 : 0),
    scale: s,
  }));
  const back = Math.min(...positions) - 6;
  const mirrored = shot.heading === -1 && (blocking === "journey" || blocking === "sky");

  // Movement across the stage, in drawing units, for the blocking keyframes.
  const rise = floor - H * 0.22;
  const moverStyle = {
    "--fall": `${-(floor - 10)}px`,
    "--rise-x": `${W * 0.55}px`,
    "--rise-y": `${-rise}px`,
  } as React.CSSProperties;
  const duration =
    blocking === "journey"
      ? action === "run" || vehicle
        ? "7s"
        : "12s"
      : blocking === "sky"
        ? "14s"
        : blocking === "ascent"
          ? "10s"
          : undefined;

  return (
    <svg
      className={`${styles.scene} ${playing ? styles.playing : ""}`}
      viewBox={`0 0 ${W} ${H}`}
      style={{ "--ink": ink, "--accent": accent } as React.CSSProperties}
      aria-hidden="true"
    >
      {/* Set: a cliff to fall from, a slope to climb, water to sail on. */}
      {blocking === "descent" ? (
        <path className={styles.set} d={`M0 ${10 + 2}H${centre - 6}L${centre - 9} ${floor}`} />
      ) : null}
      {blocking === "ascent" ? (
        <path className={styles.set} d={`M${centre - 14} ${floor}L${W - 6} ${H * 0.22 - 2}`} />
      ) : null}
      {vehicle === "ship" ? (
        <g className={styles.waves}>
          <path className={styles.water} d={`M-20 ${floor + 1}${"q4 -2.4 8 0t8 0".repeat(10)}`} />
        </g>
      ) : null}

      {/* On a journey, the things the passage names stay put in the scene as the cast passes them. */}
      {blocking === "journey" && !vehicle && shot.performance.items?.length ? (
        <g transform={`translate(${W * 0.68} ${floor}) scale(${k}) translate(0 -40)`}>
          <ItemTable
            items={shot.performance.items}
            start={0}
            end={0}
            action="stand"
            bounds={[-Infinity, Infinity]}
            outdoors={shot.atmosphere !== "hearth" && shot.atmosphere !== "none"}
          />
        </g>
      ) : null}

      <g transform={mirrored ? `translate(${W} 0) scale(-1 1)` : undefined}>
        <g
          className={`${styles.mover} ${styles[`block-${blocking}`]}`}
          style={{ ...moverStyle, animationDuration: duration }}
        >
          <g transform={`translate(${centre} ${ground}) scale(${k})`}>
            <g
              className={
                vehicle === "ship" ? styles.rock : vehicle === "plane" || blocking === "sky" ? styles.bob : undefined
              }
            >
              {/* A floor shot's set: a bench, a desk, a pillow. Drawn in the theatre's units, floor at 40. */}
              {blocking === "floor" && !vehicle ? (
                <g transform="translate(0 -40)">
                  <SetPiece
                    action={action}
                    start={Math.min(...positions)}
                    end={Math.max(...positions)}
                    bounds={[-Infinity, Infinity]}
                  />
                  {shot.performance.items?.length ? (
                    <ItemTable
                      items={shot.performance.items}
                      start={Math.min(...positions)}
                      end={Math.max(...positions)}
                      action={action}
                      bounds={[-Infinity, Infinity]}
                      outdoors={shot.atmosphere !== "hearth" && shot.atmosphere !== "none"}
                    />
                  ) : null}
                </g>
              ) : null}
              {vehicle && !rig?.enclosed ? <VehicleBody vehicle={vehicle} /> : null}
              {figures}
              {/* An animal the passage has stays with the cast, on the floor or on a journey. */}
              {shot.performance.pet && !vehicle && (blocking === "floor" || blocking === "journey") ? (
                <PetBesideCast
                  pet={shot.performance.pet}
                  action={action}
                  start={Math.min(...positions)}
                  end={Math.max(...positions)}
                  scale={cast[positions.indexOf(Math.min(...positions))] ?? 1}
                  ground={0}
                />
              ) : null}
              {vehicle && rig?.enclosed ? <VehicleBody vehicle={vehicle} /> : null}
              <Cues
                cues={cues}
                heads={heads}
                ground={0}
                back={back}
                smoke={rig?.smoke}
                mirrored={mirrored}
                falling={blocking === "descent"}
              />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
