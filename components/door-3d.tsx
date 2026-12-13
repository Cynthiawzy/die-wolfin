'use client'

import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { cubicBezier } from 'framer-motion'

const DOOR_URL = '/models/door-entrance/scene.gltf'
const EYE_Y = 1.85
const CAMERA_FOV = 30
// A static camera distance only "covers" edge-to-edge at the one aspect
// ratio it was tuned for — a wider desktop window reopens a gap at the
// sides. CameraRig below recomputes the distance from the door's real
// (loaded) width and the canvas's live aspect every time either changes, the
// same math `object-fit: cover` does for an <img>, so it fills the frame on
// any desktop window size.
//
// On narrow/portrait (mobile) viewports that same formula pulls the camera
// back far enough to reveal the door's arched top — which, being rounded,
// then leaves the square top corners of the screen uncovered. Mobile keeps
// the old fixed, tighter framing instead (below this breakpoint, cropped
// above the arch entirely, same as before this dynamic fit was added).
const MOBILE_BREAKPOINT_PX = 768
const FALLBACK_CAMERA_Z = 2.6

// Same curve + timings as landing-view.tsx's doorEase/ARRIVE_MS/OPEN_MS, so
// the 3D leaves move on the identical schedule as the rest of the sequence.
const doorEase = cubicBezier(0.76, 0, 0.24, 1)
const ARRIVE_MS = 900
const OPEN_MS = 1600
const OPEN_ANGLE = (115 * Math.PI) / 180

type Phase = 'idle' | 'arriving' | 'opening'

/**
 * The source asset is a single merged mesh modeling a closed double door
 * (frame + both leaves baked together, no hinge rig) — there's no separate
 * "left leaf" / "right leaf" submesh to animate. Each leaf here is the SAME
 * full mesh, pivoted at its own outer (hinge) edge and clipped in real time
 * to just its half, so the two halves swing independently while still being
 * lit, shaded and shadowed as one real surface rather than a flat decal.
 */
function DoorLeaf({
  geometry,
  material,
  side,
  halfWidth,
  phase,
  phaseStartedAt,
}: {
  geometry: THREE.BufferGeometry
  material: THREE.MeshStandardMaterial
  side: 'left' | 'right'
  halfWidth: number
  phase: Phase
  phaseStartedAt: React.MutableRefObject<number>
}) {
  const pivotRef = useRef<THREE.Group>(null)
  const meshRef = useRef<THREE.Mesh>(null)

  const sign = side === 'left' ? -1 : 1

  const leafMaterial = useMemo(() => {
    const m = material.clone()
    m.clippingPlanes = [new THREE.Plane()]
    m.side = THREE.DoubleSide
    return m
  }, [material])

  // Defined in the mesh's own (un-rotated) local space: keep the half that
  // belongs to this leaf. Re-derived into world space every frame below, so
  // the cut travels with the leaf as it swings instead of staying fixed.
  const localPlane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(sign, 0, 0), 0),
    [sign],
  )

  useEffect(() => () => leafMaterial.dispose(), [leafMaterial])

  useFrame(() => {
    const pivot = pivotRef.current
    const mesh = meshRef.current
    if (!pivot || !mesh) return

    const elapsed = performance.now() - phaseStartedAt.current
    if (phase === 'idle') {
      pivot.position.y = -0.15
      pivot.rotation.y = 0
    } else if (phase === 'arriving') {
      const t = doorEase(Math.min(elapsed / ARRIVE_MS, 1))
      pivot.position.y = -0.15 * (1 - t)
      pivot.rotation.y = 0
    } else {
      pivot.position.y = 0
      const t = doorEase(Math.min(elapsed / OPEN_MS, 1))
      pivot.rotation.y = sign * OPEN_ANGLE * t
    }

    mesh.updateWorldMatrix(true, false)
    leafMaterial.clippingPlanes![0].copy(localPlane).applyMatrix4(mesh.matrixWorld)
  })

  const pivotX = sign * halfWidth
  const meshX = -pivotX

  return (
    <group ref={pivotRef} position={[pivotX, 0, 0]}>
      <mesh ref={meshRef} geometry={geometry} material={leafMaterial} position={[meshX, 0, 0]} />
    </group>
  )
}

function CameraRig({ doorWidth }: { doorWidth: number | null }) {
  const { camera, size } = useThree()

  useEffect(() => {
    if (size.width === 0 || size.height === 0) return
    const persp = camera as THREE.PerspectiveCamera

    // Mobile keeps the old fixed, tighter framing regardless of the loaded
    // door's width — set explicitly (not left as a no-op) so an in-session
    // resize across the breakpoint (e.g. rotating a tablet, or resizing a
    // desktop window down) always lands back on the right framing for the
    // new size.
    if (size.width < MOBILE_BREAKPOINT_PX) {
      persp.position.set(0, EYE_Y, FALLBACK_CAMERA_Z)
      persp.lookAt(0, EYE_Y, 0)
      persp.updateProjectionMatrix()
      return
    }
    if (!doorWidth) return

    const aspect = size.width / size.height
    const vFov = (CAMERA_FOV * Math.PI) / 180
    // Exact distance at which the visible width equals the door's real
    // width for this aspect ratio, pulled in ~3% closer as overscan so
    // antialiasing/rounding never leaves a hairline gap at the edges.
    const coverZ = doorWidth / (2 * Math.tan(vFov / 2) * aspect)
    persp.position.set(0, EYE_Y, coverZ * 0.97)
    persp.lookAt(0, EYE_Y, 0)
    persp.updateProjectionMatrix()
  }, [camera, doorWidth, size.width, size.height])

  return null
}

function DoorModel({ phase, onWidth }: { phase: Phase; onWidth: (width: number) => void }) {
  const gltf = useLoader(GLTFLoader, DOOR_URL)

  const phaseStartedAt = useRef(performance.now())
  const prevPhase = useRef<Phase>(phase)
  useEffect(() => {
    if (prevPhase.current !== phase) {
      prevPhase.current = phase
      phaseStartedAt.current = performance.now()
    }
  }, [phase])

  const { geometry, material, halfWidth } = useMemo(() => {
    gltf.scene.updateMatrixWorld(true)
    let mesh: THREE.Mesh | null = null
    gltf.scene.traverse((obj) => {
      if (!mesh && (obj as THREE.Mesh).isMesh) mesh = obj as THREE.Mesh
    })
    if (!mesh) throw new Error('door-3d: no mesh found in gltf')
    const doorMesh: THREE.Mesh = mesh

    // Bake the loader's Z-up -> Y-up ancestor transforms directly into the
    // geometry, so from here on its local space IS the final, upright space.
    const geo = (doorMesh.geometry as THREE.BufferGeometry).clone()
    geo.applyMatrix4(doorMesh.matrixWorld)
    geo.computeBoundingBox()
    const bbox = geo.boundingBox!
    const centerX = (bbox.max.x + bbox.min.x) / 2
    geo.translate(-centerX, -bbox.min.y, 0)
    geo.computeBoundingBox()
    const hw = (geo.boundingBox!.max.x - geo.boundingBox!.min.x) / 2

    const mat = (doorMesh.material as THREE.MeshStandardMaterial).clone()
    // The source texture is warm wood/iron browns. Multiply-tint it toward the
    // site's cool charcoal/silver palette (see app/globals.css --charcoal/--ash/
    // --silver) instead of leaving it to read warm and out of place.
    mat.color = new THREE.Color('#9aa0ab')

    return { geometry: geo, material: mat, halfWidth: hw }
  }, [gltf])

  useEffect(() => {
    onWidth(halfWidth * 2)
  }, [halfWidth, onWidth])

  return (
    <group>
      <DoorLeaf
        geometry={geometry}
        material={material}
        side="left"
        halfWidth={halfWidth}
        phase={phase}
        phaseStartedAt={phaseStartedAt}
      />
      <DoorLeaf
        geometry={geometry}
        material={material}
        side="right"
        halfWidth={halfWidth}
        phase={phase}
        phaseStartedAt={phaseStartedAt}
      />
    </group>
  )
}

export function Door3D({ phase, className }: { phase: Phase; className?: string }) {
  const [doorWidth, setDoorWidth] = useState<number | null>(null)

  return (
    <div className={className}>
      <Canvas
        camera={{ position: [0, EYE_Y, FALLBACK_CAMERA_Z], fov: CAMERA_FOV }}
        gl={{ antialias: true, localClippingEnabled: true }}
        dpr={[1, 2]}
        onCreated={({ camera }) => camera.lookAt(0, EYE_Y, 0)}
      >
        <ambientLight intensity={0.45} color="#c7cbd4" />
        <directionalLight position={[2.4, 4.5, 3.2]} intensity={1.3} color="#eef0f4" />
        <pointLight position={[0, 1.8, -1.4]} intensity={2.2} color="#e0b7c3" distance={7} decay={2} />
        <pointLight position={[-2, 1, 3]} intensity={0.5} color="#3f4450" distance={8} decay={2} />
        <CameraRig doorWidth={doorWidth} />
        <Suspense fallback={null}>
          <DoorModel phase={phase} onWidth={setDoorWidth} />
        </Suspense>
      </Canvas>
    </div>
  )
}

export default Door3D
