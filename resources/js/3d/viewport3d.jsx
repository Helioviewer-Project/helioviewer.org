import React, { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import Hv3D from "./helioviewer3d";
import { CameraControls } from "@react-three/drei";
import CanvasFallback from "./fallback";
import * as THREE from "three";

function Viewport3D({ active, visible, layers, date, coordinator, onFail, onLoadStart, onLoadFinish, dollySpeed }) {
  const controls = useRef(null);

  useEffect(() => {
    if (controls.current != null) {
      controls.current.zoomTo(150);

      // After any pan/rotation, reset target to (0,0,0) while maintaining the view
      const onControlEnd = () => {
        // Set both position and target
        controls.current.setOrbitPoint(0, 0, 0);
      };

      controls.current.addEventListener("controlend", onControlEnd);

      return () => {
        if (controls.current) {
          controls.current.removeEventListener("controlend", onControlEnd);
        }
      };
    }
  }, [controls.current]);

  /**
   * Move the camera to the given position
   * @param {Vector3} position
   */
  const setCameraPosition = ({ position, target }) => {
    controls.current.setLookAt(position.x, position.y, position.z, target.x, target.y, target.z);
  };

  /** Render the 3D canvas */
  return (
    <>
      <div className="solid-bg"></div>
      {/* If enabled, show the 3D viewport. This can be turned on and off anytime. */}
      <Canvas style={{ visibility: visible ? "visible" : "hidden" }} orthographic={true} fallback={<CanvasFallback />}>
        {/* Set up the camera controls */}
        {/* camera-controls >= 2.10 applies truckSpeed (default 2) to orthographic panning; 1 keeps the sun under the cursor. */}
        <CameraControls ref={controls} dollySpeed={dollySpeed} truckSpeed={1} />
        {/* Render the 3D viewport from the current state */}
        {/* This is only done if 3D mode is turned on, which happens once per session and cannot be turned off. */}
        {active ? (
          <Hv3D
            onLoadStart={onLoadStart}
            onLoadFinish={onLoadFinish}
            coordinator={coordinator}
            layers={layers}
            date={date}
            setCameraPosition={setCameraPosition}
            getCameraTarget={() => controls.current.getTarget()}
            onFail={onFail}
          />
        ) : (
          <></>
        )}
      </Canvas>
    </>
  );
}

export default Viewport3D;
