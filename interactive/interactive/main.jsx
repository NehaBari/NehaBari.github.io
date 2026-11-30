
import React, { useState, useRef } from "react";
import { createRoot } from "react-dom/client";

// ------------------------------------
// DISCOVERED PLANETS
// ------------------------------------

const initialPlanets = [
  {
    id: 1,
    x: 280,
    y: 200,
    title: "Ahch-To / ML",
    subtitle: "Machine Learning",
    note: "Revisiting the basics.",
    link: "https://github.com/NehaBari/ML-notes",
    type: "ocean",
    colors: ["#9ccbd6", "#386f89", "#101e36"],
    atmosphere: "#79b8cb",
  },
  {
    id: 2,
    x: 620,
    y: 290,
    title: "Tatooine / FE",
    subtitle: "Feature Engineering",
    note: "Finding value in raw data.",
    link: "https://github.com/NehaBari/ML-notes/tree/feature-engineering",
    type: "desert",
    colors: ["#f5dfad", "#c9a66b", "#795033"],
    atmosphere: "#e8bb78",
  },
];

// ------------------------------------
// GALAXY COMPONENT
// ------------------------------------

function Constellation() {
  const [planets, setPlanets] = useState(initialPlanets);
  const [selectedId, setSelectedId] = useState(null);

  const svgRef = useRef(null);
  const dragRef = useRef(null);

  const selectedPlanet = planets.find(
    (planet) => planet.id === selectedId
  );

  // ------------------------------------
  // SVG COORDINATES
  // ------------------------------------

  function getSVGPoint(event) {
    const svg = svgRef.current;

    if (!svg) return null;

    const matrix = svg.getScreenCTM();

    if (!matrix) return null;

    const point = svg.createSVGPoint();

    point.x = event.clientX;
    point.y = event.clientY;

    return point.matrixTransform(matrix.inverse());
  }

  // ------------------------------------
  // START DRAGGING
  // ------------------------------------

  function startDrag(event, id) {
    if (event.button !== 0 || dragRef.current) return;

    const point = getSVGPoint(event);

    const planet = planets.find(
      (planet) => planet.id === id
    );

    if (!point || !planet) return;

    dragRef.current = {
      id,
      pointerId: event.pointerId,
      startX: point.x,
      startY: point.y,
      offsetX: planet.x - point.x,
      offsetY: planet.y - point.y,
      moved: false,
    };

    svgRef.current.setPointerCapture(event.pointerId);
  }

  // ------------------------------------
  // MOVE PLANET
  // ------------------------------------

  function moveDrag(event) {
    const drag = dragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) return;

    const point = getSVGPoint(event);

    if (!point) return;

    const distance = Math.hypot(
      point.x - drag.startX,
      point.y - drag.startY
    );

    if (distance > 5) {
      drag.moved = true;
    }

    if (!drag.moved) return;

    setPlanets((previous) =>
      previous.map((planet) =>
        planet.id === drag.id
          ? {
              ...planet,
              x: Math.max(
                110,
                Math.min(790, point.x + drag.offsetX)
              ),
              y: Math.max(
                70,
                Math.min(380, point.y + drag.offsetY)
              ),
            }
          : planet
      )
    );
  }

  // ------------------------------------
  // SELECT PLANET
  // ------------------------------------

  function stopDrag(event) {
    const drag = dragRef.current;

    if (!drag || drag.pointerId !== event.pointerId) return;

    dragRef.current = null;

    if (
      svgRef.current &&
      svgRef.current.hasPointerCapture(event.pointerId)
    ) {
      svgRef.current.releasePointerCapture(event.pointerId);
    }

    if (!drag.moved) {
      setSelectedId(drag.id);
    }
  }

  function cancelDrag(event) {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  }

  // ------------------------------------
  // RENDER GALAXY
  // ------------------------------------

  return (
    <section
      style={{
        background: "#090e20",
        color: "#f4efff",
        borderRadius: "24px",
        padding: "24px",
        marginTop: "30px",
      }}
    >
      <p
        style={{
          color: "#b8a6eb",
          letterSpacing: "3px",
          fontSize: "13px",
        }}
      >
        AN UNFINISHED UNIVERSE
      </p>

      <p style={{ color: "#aeb8d3" }}>
        A galaxy of things I am discovering.
        Click a planet to explore its world.
      </p>

      <svg
        ref={svgRef}
        viewBox="0 0 900 500"
        onPointerMove={moveDrag}
        onPointerUp={stopDrag}
        onPointerCancel={cancelDrag}
        onLostPointerCapture={cancelDrag}
        style={{
          width: "100%",
          touchAction: "none",
          background:
            "radial-gradient(ellipse, #18243d, #070b17 80%)",
          borderRadius: "18px",
        }}
        aria-label="Interactive galaxy of discoveries"
      >
        {/* Planet gradients and atmospheres */}

        <defs>
          {planets.map((planet) => (
            <React.Fragment key={planet.id}>
              <radialGradient
                id={`surface-${planet.id}`}
                cx="30%"
                cy="25%"
                r="80%"
              >
                <stop
                  offset="0%"
                  stopColor={planet.colors[0]}
                />
                <stop
                  offset="50%"
                  stopColor={planet.colors[1]}
                />
                <stop
                  offset="100%"
                  stopColor={planet.colors[2]}
                />
              </radialGradient>

              <radialGradient
                id={`atmosphere-${planet.id}`}
              >
                <stop
                  offset="55%"
                  stopColor={planet.atmosphere}
                  stopOpacity="0.25"
                />
                <stop
                  offset="100%"
                  stopColor={planet.atmosphere}
                  stopOpacity="0"
                />
              </radialGradient>

              <clipPath id={`clip-${planet.id}`}>
                <circle cx="0" cy="0" r="44" />
              </clipPath>
            </React.Fragment>
          ))}
        </defs>

        {/* Distant background stars */}

        {Array.from({ length: 180 }, (_, i) => (
          <circle
            key={`background-${i}`}
            cx={(i * 139 + 17) % 900}
            cy={(i * 97 + 31) % 500}
            r={i % 7 === 0 ? 1.5 : 0.6}
            fill="#dcd6ff"
            opacity={0.15 + (i % 5) * 0.1}
          />
        ))}

        {/* Interactive planets */}

        {planets.map((planet) => {
          const isSelected = selectedId === planet.id;

          return (
            <g
              key={planet.id}
              transform={`translate(${planet.x}, ${planet.y})`}
              onPointerDown={(event) =>
                startDrag(event, planet.id)
              }
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" ||
                  event.key === " "
                ) {
                  event.preventDefault();
                  setSelectedId(planet.id);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`Explore ${planet.title}`}
              aria-pressed={isSelected}
              style={{ cursor: "grab" }}
            >
              {/* Atmosphere */}

              <circle
                r="65"
                fill={`url(#atmosphere-${planet.id})`}
              />

              {/* Planet surface */}

              <circle
                r="44"
                fill={`url(#surface-${planet.id})`}
                stroke={planet.atmosphere}
                strokeWidth="1"
              />

              {/* Surface details */}

              <g clipPath={`url(#clip-${planet.id})`}>

                {/* AHCH-TO: OCEAN AND ISLANDS */}

                {planet.type === "ocean" && (
                  <>
                    <path
                      d="
                        M -35 -28
                        L -20 -32 -8 -20 -15 -10
                        -28 -15 -38 -5 Z

                        M 5 -10
                        L 20 -18 30 -5 22 8 10 5 Z

                        M -24 15
                        L -10 8 -3 23 -15 35 -28 27 Z

                        M 27 20
                        L 40 12 48 35 25 40 Z
                      "
                      fill="#789681"
                      opacity="0.85"
                    />

                    <path
                      d="
                        M -50 -20 Q -10 -40 50 -15
                        M -50 5 Q -10 -10 50 10
                        M -50 30 Q 0 10 50 30
                      "
                      fill="none"
                      stroke="#e1e9e9"
                      strokeWidth="5"
                      opacity="0.22"
                    />
                  </>
                )}

                {/* TATOOINE: DESERT AND SAND DUNES */}

                {planet.type === "desert" && (
                  <>
                    <path
                      d="
                        M -55 -25
                        Q -20 -45 10 -25
                        T 55 -20
                        L 55 -5
                        Q 15 -20 -10 -5
                        T -55 -5 Z
                      "
                      fill="#e8c58a"
                      opacity="0.8"
                    />

                    <path
                      d="
                        M -55 0
                        Q -20 -15 5 5
                        T 55 5
                        L 55 25
                        Q 20 10 -10 25
                        T -55 20 Z
                      "
                      fill="#a87546"
                      opacity="0.6"
                    />

                    <path
                      d="
                        M -55 30
                        Q -15 10 15 30
                        T 55 25
                        L 55 55
                        L -55 55 Z
                      "
                      fill="#8f603c"
                      opacity="0.6"
                    />

                    <path
                      d="
                        M -45 -15 Q 0 -30 45 -10
                        M -45 12 Q 0 -5 45 15
                        M -45 35 Q 0 15 45 35
                      "
                      fill="none"
                      stroke="#f4d8a2"
                      strokeWidth="2"
                      opacity="0.4"
                    />
                  </>
                )}
              </g>

              {/* Selection ring */}

              {isSelected && (
                <circle
                  r="53"
                  fill="none"
                  stroke={planet.atmosphere}
                  strokeWidth="1"
                  strokeDasharray="3 6"
                  opacity="0.8"
                />
              )}

              {/* Planet name */}

              <text
                x="0"
                y="78"
                textAnchor="middle"
                fill="#e2dcf8"
                fontSize="18"
                letterSpacing="2"
                pointerEvents="none"
              >
                {planet.title}
              </text>

              {/* Discovery number */}

              <text
                x="0"
                y="100"
                textAnchor="middle"
                fill="#929db8"
                fontSize="11"
                letterSpacing="2"
                pointerEvents="none"
              >
                {String(planet.id).padStart(3, "0")} · DISCOVERY
              </text>
            </g>
          );
        })}
      </svg>

      {/* Selected planet information */}

      {selectedPlanet && (
        <div
          style={{
            marginTop: "24px",
            padding: "24px",
            background: "#151d30",
            borderRadius: "16px",
            border: "1px solid #303d55",
          }}
        >
          <p
            style={{
              color: selectedPlanet.atmosphere,
              letterSpacing: "2px",
              fontSize: "12px",
            }}
          >
            EXPLORATION ONGOING
          </p>

          <h2>{selectedPlanet.title}</h2>

          <p
            style={{
              color: selectedPlanet.atmosphere,
            }}
          >
            {selectedPlanet.subtitle}
          </p>

          <p
            style={{
              color: "#aeb8d3",
              lineHeight: 1.8,
            }}
          >
            {selectedPlanet.note}
          </p>

          <a
            href={selectedPlanet.link}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-block",
              background: "#24394e",
              color: "#d5e9f5",
              padding: "12px 20px",
              borderRadius: "8px",
              textDecoration: "none",
              marginTop: "10px",
            }}
          >
            Explore {selectedPlanet.subtitle} notes ↗
          </a>
        </div>
      )}

      {/* Discovery count */}

      <p
        style={{
          color: "#77829e",
          fontSize: "12px",
          letterSpacing: "2px",
          marginTop: "24px",
        }}
      >
        {planets.length} DISCOVERED · A UNIVERSE UNKNOWN
      </p>
    </section>
  );
}

// ------------------------------------
// MOUNT REACT INSIDE JOURNEY PAGE
// ------------------------------------

const rootElement = document.getElementById(
  "constellation-root"
);

if (rootElement) {
  createRoot(rootElement).render(
    <Constellation />
  );
}
