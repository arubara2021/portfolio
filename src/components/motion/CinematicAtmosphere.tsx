type CinematicAtmosphereProps = {
  variant?: "desktop" | "mobile";
};

// Sculpted topographic contour paths — flow gently across the hero and cradle the Portrait card
const PRIMARY_CONTOURS = [
  "M-80,540 C220,490 420,390 700,405 C960,420 1120,250 1520,210",
  "M-80,500 C210,445 430,348 708,365 C972,380 1140,214 1520,176",
  "M-80,460 C205,402 438,308 716,326 C984,344 1158,180 1520,144",
  "M-80,422 C198,362 444,270 726,288 C998,306 1175,148 1520,112",
  "M-80,384 C190,322 452,232 738,252 C1012,272 1192,118 1520,82",
  "M-80,348 C184,284 460,196 750,218 C1028,240 1208,90 1520,54",
  "M-80,312 C178,246 468,162 764,186 C1044,210 1226,64 1520,28",
] as const;

const SECONDARY_CONTOURS = [
  "M-60,590 C240,540 470,455 745,468 C1010,480 1185,332 1520,295",
  "M-60,628 C250,582 486,502 760,512 C1028,522 1202,380 1520,342",
  "M-60,666 C260,622 502,548 776,556 C1046,564 1220,428 1520,390",
  "M-60,266 C190,204 490,126 786,150 C1068,172 1245,36 1520,4",
  "M-60,224 C206,162 514,90 812,114 C1094,136 1270,8 1520,-24",
  "M-60,182 C220,122 538,56 838,80 C1120,102 1296,-20 1520,-50",
] as const;

// Closed elevation rings behind the right-side Portrait waveform card
const ELEVATION_RINGS = [
  "M940,340 C940,220 1055,142 1178,156 C1292,168 1365,256 1352,364 C1338,478 1224,548 1104,536 C990,524 940,442 940,340 Z",
  "M986,342 C986,252 1072,192 1166,204 C1252,214 1308,280 1298,360 C1288,444 1202,498 1110,488 C1024,478 986,418 986,342 Z",
  "M1032,344 C1032,282 1090,240 1154,248 C1214,256 1252,302 1244,358 C1236,414 1178,450 1116,442 C1058,434 1032,394 1032,344 Z",
] as const;

/**
 * Topographic Flow Contours background (Option 1):
 * Razor-sharp, zero-fog elevation lines echoing the Portrait waveform card,
 * with delicate traveling copper signal pulses and a crisp focal rim light.
 * Adapts automatically to light and dark modes via CSS tokens.
 */
export function CinematicAtmosphere({
  variant = "desktop",
}: CinematicAtmosphereProps) {
  return (
    <div
      className={`topo-atmo topo-atmo--${variant}`}
      aria-hidden="true"
    >
      {/* Tight focal rim light strictly behind the right-side Portrait card */}
      <span className="topo-rim-glow" />

      {/* Precision SVG topographic elevation field */}
      <svg
        viewBox="0 0 1440 720"
        preserveAspectRatio="xMidYMid slice"
        className="topo-svg"
        focusable="false"
      >
        {/* Closed elevation rings cradling the Portrait card */}
        <g className="topo-group topo-group--rings" data-decorative-motion={variant === "mobile" ? "" : undefined}>
          {ELEVATION_RINGS.map((d, i) => (
            <path key={`ring-${i}`} d={d} className="topo-ring" />
          ))}
        </g>

        {/* Secondary fine drift layer */}
        <g className="topo-group topo-group--secondary" data-decorative-motion={variant === "mobile" ? "" : undefined}>
          {SECONDARY_CONTOURS.map((d, i) => (
            <path key={`sec-${i}`} d={d} className="topo-line topo-line--dim" />
          ))}
        </g>

        {/* Primary crisp contour layer */}
        <g className="topo-group topo-group--primary" data-decorative-motion={variant === "mobile" ? "" : undefined}>
          {PRIMARY_CONTOURS.map((d, i) => (
            <path
              key={`pri-${i}`}
              d={d}
              className={
                i === 2 || i === 4
                  ? "topo-line topo-line--accent"
                  : "topo-line"
              }
            />
          ))}

          {/* Delicate traveling copper signal pulses along two hero contours */}
          <path
            d={PRIMARY_CONTOURS[2]}
            pathLength={100}
            className="topo-pulse topo-pulse--a"
          />
          <path
            d={PRIMARY_CONTOURS[4]}
            pathLength={100}
            className="topo-pulse topo-pulse--b"
          />
          <path
            d={ELEVATION_RINGS[0]}
            pathLength={100}
            className="topo-pulse topo-pulse--ring"
          />
        </g>
      </svg>

      {/* Whisper-fine static film grain */}
      <span className="topo-grain" />

      {/* Bottom crisp horizon hairline */}
      <span className="topo-horizon" />
    </div>
  );
}
