
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react'

import PageLayout from './PageLayout'
import SplitFlapText from './SplitFlapText'
import './NoName.css'
import henImage from '../../assets/hen.jpeg'

const photo = id =>
  `https://images.unsplash.com/${id}?w=900&q=80&auto=format&fit=max&sat=-100`

/* =========================================================
   CAROUSEL IMAGES
   ADD MORE IMAGES INSIDE THIS ARRAY
========================================================= */

const DEFAULT_ITEMS = [
  {
    src: henImage,
    alt: 'Hen',
    title: 'Hen',
    subtitle: 'Personal'
  },
  {
    src: photo('photo-1524504388940-b1c1722653e1'),
    alt: 'A woman with long hair in soft studio light',
    title: 'Portrait',
    subtitle: 'Studio'
  },
  {
    src: photo('photo-1486406146926-c627a92ad1ab'),
    alt: 'Glass towers seen from street level',
    title: 'Towers',
    subtitle: 'Architecture'
  },
  {
    src: photo('photo-1502680390469-be75c86b636f'),
    alt: 'A surfer carving inside a breaking wave',
    title: 'Swell',
    subtitle: 'Ocean'
  },
  {
    src: photo('photo-1487958449943-2429e8be8625'),
    alt: 'An angular white building against the sky',
    title: 'Facade',
    subtitle: 'Architecture'
  },
  {
    src: photo('photo-1509631179647-0177331693ae'),
    alt: 'A model in striped trousers leaning on a wall',
    title: 'Pose',
    subtitle: 'Editorial'
  },
  {
    src: photo('photo-1519681393784-d120267933ba'),
    alt: 'The Milky Way above snowy peaks',
    title: 'Night',
    subtitle: 'Sky'
  },
  {
    src: photo('photo-1485968579580-b6d095142e6e'),
    alt: 'A woman in a long coat on a city street',
    title: 'Street',
    subtitle: 'Editorial'
  },
  {
    src: photo('photo-1493246507139-91e8fad9978e'),
    alt: 'Mountains mirrored in a still lake',
    title: 'Mirror',
    subtitle: 'Landscape'
  },
  {
    src: photo('photo-1511818966892-d7d671e672a2'),
    alt: 'A glass skyscraper under a cloudy sky',
    title: 'Glass',
    subtitle: 'Architecture'
  }

  /* ADD MORE IMAGES HERE

  ,
  {
    src: photo('photo-1518837695005-2083093ee35b'),
    alt: 'Ocean waves',
    title: 'Ocean',
    subtitle: 'Nature'
  },
  {
    src: photo('photo-1470770841072-f978cf4d019e'),
    alt: 'Beautiful mountain landscape',
    title: 'Mountains',
    subtitle: 'Travel'
  }

  */
]

/* =========================================================
   CAROUSEL PRESETS
========================================================= */

const PRESETS = {
  cylinder: {
    axis: 'y',
    tilt: -5,
    perspective: 2500,
    curve: 1,
    spread: 1,
    inward: false,
    billboard: false,
    backfaces: true,
    window: 0
  },
  orbit: {
    axis: 'y',
    tilt: -16,
    perspective: 1500,
    curve: 0,
    spread: 1.45,
    inward: false,
    billboard: true,
    backfaces: false,
    window: 0
  },
  wheel: {
    axis: 'x',
    tilt: 0,
    perspective: 1800,
    curve: 0,
    spread: 1,
    inward: false,
    billboard: false,
    backfaces: true,
    window: 1.7
  },
  panorama: {
    axis: 'y',
    tilt: 0,
    perspective: 0,
    curve: 1,
    spread: 1,
    inward: true,
    billboard: false,
    backfaces: false,
    window: 0
  }
}

const INTRO_LENGTH = {
  assemble: 1500,
  rise: 1400,
  spin: 1800,
  none: 0
}

const TILES = 8
const OVERLAP = 2.5
const DRAG_THRESHOLD = 5
const SPRING = 118
const SETTLE_SPEED = 9
const CAPTION_SPACE = 76
const SWAP_LENGTH = 700
const SWAP_SPREAD = 420
const TO_RAD = Math.PI / 180

const clamp = (value, min, max) =>
  Math.min(max, Math.max(min, value))

const wrap = degrees =>
  ((((degrees + 180) % 360) + 360) % 360) - 180

const easeOut = t => 1 - Math.pow(1 - t, 4)
const easeOutQuint = t => 1 - Math.pow(1 - t, 5)

const rotateX = (p, degrees) => {
  const r = degrees * TO_RAD
  const c = Math.cos(r)
  const s = Math.sin(r)

  return [
    p[0],
    p[1] * c - p[2] * s,
    p[1] * s + p[2] * c
  ]
}

const rotateY = (p, degrees) => {
  const r = degrees * TO_RAD
  const c = Math.cos(r)
  const s = Math.sin(r)

  return [
    p[0] * c + p[2] * s,
    p[1],
    -p[0] * s + p[2] * c
  ]
}

/* =========================================================
   NUMBER DISPLAY
========================================================= */

const Digits = ({ value }) => (
  <span className="circular-carousel__digits">
    {String(value)
      .padStart(2, '0')
      .split('')
      .map((digit, index) => (
        <span
          key={index}
          className="circular-carousel__digit"
        >
          <span
            className="circular-carousel__reel"
            style={{
              transform: `translateY(${-Number(digit) * 10}%)`
            }}
          >
            {'0123456789'.split('').map(n => (
              <span key={n}>{n}</span>
            ))}
          </span>
        </span>
      ))}
  </span>
)

/* =========================================================
   REDUCED MOTION
========================================================= */

const usePrefersReducedMotion = () => {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const query = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    )

    if (!query) return undefined

    const update = () => setReduced(query.matches)

    update()
    query.addEventListener?.('change', update)

    return () => query.removeEventListener?.('change', update)
  }, [])

  return reduced
}

/* =========================================================
   CIRCULAR CAROUSEL
========================================================= */

const CircularCarousel = ({
  items = DEFAULT_ITEMS,
  preset = 'cylinder',
  intro = 'rise',
  cardWidth = 220,
  aspectRatio = 1,
  gap = 25,
  curve,
  tilt,
  perspective,
  autoplay = 'drift',
  speed = 14,
  interval = 3,
  direction = 'left',
  draggable = true,
  momentum = 0.6,
  snap = true,
  pauseOnHover = true,
  focusOnClick = true,
  parallax = 0.3,
  stretch = 0.5,
  depthFade = 0.55,
  fadeColor = '#000000',
  innerShade = 0.6,
  cornerRadius = 12,
  captions = false,
  onChange,
  onItemClick,
  className = '',
  style
}) => {
  const incoming =
    items && items.length ? items : DEFAULT_ITEMS

  const [list, setList] = useState(incoming)
  const [leaving, setLeaving] = useState(null)

  const count = list.length
  const shape = PRESETS[preset] ? preset : 'cylinder'
  const layout = PRESETS[shape]
  const axis = layout.axis

  const tiltValue = tilt ?? layout.tilt

  const curveValue = layout.billboard
    ? 0
    : clamp(curve ?? layout.curve, 0, 1)

  const reduced = usePrefersReducedMotion()

  const cardW = Math.max(40, cardWidth)
  const cardH = cardW / clamp(aspectRatio, 0.2, 5)
  const along = axis === 'x' ? cardH : cardW
  const step = 360 / count

  const radius = useMemo(() => {
    const n = Math.max(count, 3)
    const pitch = (along + gap) * layout.spread
    const chord =
      pitch / (2 * Math.sin(Math.PI / n))
    const arc = (n * pitch) / (2 * Math.PI)

    return Math.max(
      chord + (arc - chord) * curveValue,
      along * 0.6
    )
  }, [
    count,
    along,
    gap,
    curveValue,
    layout.spread
  ])

  const tiles = useMemo(() => {
    const total = curveValue > 0.001 ? TILES : 1
    const length = along / total
    const bend = curveValue > 0.001
      ? radius / curveValue
      : 0

    return Array.from({ length: total }, (_, index) => {
      const start =
        index * length -
        (index > 0 ? OVERLAP / 2 : 0)

      const end =
        (index + 1) * length +
        (index < total - 1 ? OVERLAP / 2 : 0)

      const center = (start + end) / 2 - along / 2
      const alpha = bend ? center / bend : 0
      const shift = bend
        ? bend * Math.sin(alpha)
        : center

      const sink = bend
        ? bend * (1 - Math.cos(alpha))
        : 0

      const depth = layout.inward ? sink : -sink

      const turn =
        ((layout.inward ? -alpha : alpha) * 180) /
        Math.PI

      const move =
        axis === 'x'
          ? `translate3d(0px, ${shift}px, ${depth}px) rotateX(${-turn}deg)`
          : `translate3d(${shift}px, 0px, ${depth}px) rotateY(${turn}deg)`

      return {
        index,
        total,
        start,
        end,
        size: end - start,
        move
      }
    })
  }, [
    along,
    axis,
    curveValue,
    layout.inward,
    radius
  ])

  const rootRef = useRef(null)
  const stageRef = useRef(null)
  const cameraRef = useRef(null)
  const ringRef = useRef(null)
  const cardRefs = useRef([])
  const wakeRef = useRef(() => {})
  const measureRef = useRef(() => {})
  const activeRef = useRef(0)

  const [active, setActive] = useState(0)
  const [ready, setReady] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [isRolling, setIsRolling] = useState(false)

  const readyRef = useRef(false)

  useLayoutEffect(() => {
    readyRef.current = ready
  }, [ready])

  const stateRef = useRef({
    angle: 0,
    velocity: 0,
    target: null,
    dir: 0,
    press: null,
    drag: false,
    hover: false,
    rolling: false,
    pointer: {
      inside: false,
      x: 0,
      y: 0
    },
    yaw: 0,
    pitch: 0,
    intro: null,
    introDone: false,
    holdUntil: 0,
    stepAt: 0,
    suppressClick: false,
    wheelTimer: 0,
    fit: 1,
    shift: 0,
    drop: 0,
    last: 0
  })

  const settings = {
    count,
    step,
    radius,
    layout,
    axis,
    tilt: tiltValue,
    perspective: layout.inward
      ? radius
      : (perspective ?? layout.perspective),
    cardW,
    cardH,
    intro: reduced
      ? 'none'
      : intro in INTRO_LENGTH
        ? intro
        : 'rise',
    autoplay: reduced ? 'off' : autoplay,
    speed,
    interval: Math.max(0.5, interval),
    draggable,
    momentum: clamp(momentum, 0, 1),
    snap,
    pauseOnHover,
    parallax: reduced ? 0 : clamp(parallax, 0, 1),
    stretch: reduced ? 0 : clamp(stretch, 0, 1),
    depthFade: clamp(depthFade, 0, 1),
    captions,
    reduced
  }

  const settingsRef = useRef(settings)
  const onChangeRef = useRef(onChange)

  useLayoutEffect(() => {
    settingsRef.current = settings
    onChangeRef.current = onChange
  }, [settings, onChange])

  const dragSign = layout.inward ? -1 : 1

  const directionSign =
    (direction === 'right' ? 1 : -1) * dragSign

  useEffect(() => {
    stateRef.current.dir = directionSign
    wakeRef.current()
  }, [directionSign])

  const incomingRef = useRef(incoming)
  const listRef = useRef(list)

  useLayoutEffect(() => {
    incomingRef.current = incoming
    listRef.current = list
  }, [incoming, list])

  const sourcesKey = incoming.map(item => item.src).join('|')

  /* IMAGE PRELOADING */

  useEffect(() => {
    let cancelled = false

    const next = incomingRef.current

    const smooth =
      readyRef.current &&
      next.length === listRef.current.length

    if (!smooth) {
      setReady(false)
      setLeaving(null)
      setList(next)
    }

    const sources = next
      .slice(0, 16)
      .map(item => item.src)

    const load = src =>
      new Promise(resolve => {
        const image = new Image()

        image.decoding = 'async'

        image.onload = () =>
          image.decode
            ? image.decode().then(resolve, resolve)
            : resolve()

        image.onerror = resolve
        image.src = src
      })

    const timeout = new Promise(resolve =>
      setTimeout(resolve, 2400)
    )

    Promise.race([
      Promise.all(sources.map(load)),
      timeout
    ]).then(() => {
      if (cancelled) return

      const state = stateRef.current

      if (smooth) {
        const previous = listRef.current
        const s = settingsRef.current

        if (!s.reduced && previous !== next) {
          setLeaving(current => ({
            id: (current?.id || 0) + 1,
            items: previous,
            delays: previous.map(
              (_, index) =>
                (Math.abs(
                  wrap(index * s.step + state.angle)
                ) / 180) * SWAP_SPREAD
            )
          }))
        }

        setList(next)
        wakeRef.current()
        return
      }

      state.introDone = false
      state.intro = null

      setReady(true)
      wakeRef.current()
    })

    return () => {
      cancelled = true
    }
  }, [sourcesKey])

  useEffect(() => {
    if (!leaving) return undefined

    const timer = setTimeout(
      () => setLeaving(null),
      SWAP_LENGTH + SWAP_SPREAD + 80
    )

    return () => clearTimeout(timer)
  }, [leaving])

  /* =======================================================
     MAIN CAROUSEL ANIMATION
  ======================================================= */

  useLayoutEffect(() => {
    const root = rootRef.current
    const stage = stageRef.current
    const camera = cameraRef.current
    const ring = ringRef.current

    if (!root || !stage || !camera || !ring) {
      return undefined
    }

    const state = stateRef.current

    let raf = 0
    let visible = true

    const nearest = angle =>
      Math.round(angle / settingsRef.current.step) *
      settingsRef.current.step

    /* MEASURE CAROUSEL */

    const measure = () => {
      const s = settingsRef.current
      const rect = root.getBoundingClientRect()

      if (!rect.width || !rect.height) return

      const room = s.captions ? CAPTION_SPACE : 0
      const width = rect.width * 0.94

      // Reserve space below the carousel for the ROLL button.
      const height =
        (rect.height - room - 65) * 0.92

      const P = s.perspective

      let minX = Infinity
      let maxX = -Infinity
      let minY = Infinity
      let maxY = -Infinity

      if (s.layout.inward) {
        minX = -width / 2
        maxX = width / 2
        minY = -s.cardH / 2
        maxY = s.cardH / 2
      } else {
        const corners = [
          [-s.cardW / 2, -s.cardH / 2],
          [s.cardW / 2, -s.cardH / 2],
          [-s.cardW / 2, s.cardH / 2],
          [s.cardW / 2, s.cardH / 2]
        ]

        const limit = s.layout.window
          ? s.layout.window * s.step
          : 180

        for (
          let a = -limit;
          a <= limit;
          a += limit / 24
        ) {
          for (const [cx, cy] of corners) {
            let p

            if (s.axis === 'x') {
              p = rotateY(
                rotateX([cx, cy, s.radius], -a),
                s.tilt
              )
            } else if (s.layout.billboard) {
              const c = rotateY(
                [0, 0, s.radius],
                a
              )

              p = rotateX(
                [c[0] + cx, cy, c[2]],
                s.tilt
              )
            } else {
              p = rotateX(
                rotateY([cx, cy, s.radius], a),
                s.tilt
              )
            }

            p = [
              p[0],
              p[1],
              p[2] - s.radius
            ]

            if (p[2] >= P * 0.95) continue

            const k = P / (P - p[2])

            minX = Math.min(minX, p[0] * k)
            maxX = Math.max(maxX, p[0] * k)
            minY = Math.min(minY, p[1] * k)
            maxY = Math.max(maxY, p[1] * k)
          }
        }
      }

      const spanX = Math.max(maxX - minX, 1)
      const spanY = Math.max(maxY - minY, 1)

      const fit = Math.min(
        1,
        width / spanX,
        height / spanY
      )

      state.fit = fit

      state.shift =
        -((minY + maxY) / 2) * fit - room / 2

      state.drop =
        s.axis === 'x'
          ? (rect.width / fit) * 0.55 + s.cardW
          : (rect.height / fit) * 0.55 + s.cardH

      stage.style.perspective = `${P}px`

      stage.style.transform =
        `translate3d(0, ${state.shift}px, 0) scale(${fit})`
    }

    measureRef.current = measure

    /* INTRO ANIMATION */

    const introCard = (elapsed, landing) => {
      if (!state.intro) {
        return {
          radius: 1,
          lift: 0
        }
      }

      const type = state.intro.type

      const reach = Math.abs(
        wrap(landing + state.angle)
      )

      if (type === 'assemble') {
        const delay = (reach / 180) * 420

        const p = easeOut(
          clamp((elapsed - delay) / 1080, 0, 1)
        )

        return {
          radius: 1 + 0.6 * (1 - p),
          lift: 0
        }
      }

      if (type === 'rise') {
        const delay = (reach / 180) * 480

        const p = easeOutQuint(
          clamp((elapsed - delay) / 900, 0, 1)
        )

        return {
          radius: 1,
          lift: (1 - p) * state.drop
        }
      }

      if (type === 'spin') {
        const p = easeOut(
          clamp(elapsed / INTRO_LENGTH.spin, 0, 1)
        )

        return {
          radius: 1 + 0.28 * (1 - p),
          lift: 0
        }
      }

      return {
        radius: 1,
        lift: 0
      }
    }

    /* ADVANCE ANIMATION */

    const advance = (s, dt, now) => {
      if (!state.introDone && readyRef.current) {
        if (!state.intro) {
          if (s.intro === 'none') {
            state.introDone = true
          } else {
            state.intro = {
              type: s.intro,
              start: now
            }
          }
        }

        if (
          state.intro &&
          now - state.intro.start >=
            INTRO_LENGTH[state.intro.type]
        ) {
          state.intro = null
          state.introDone = true
        }
      }

      const paused =
        (s.pauseOnHover && state.hover) ||
        state.drag ||
        now < state.holdUntil

      const cruise =
        s.autoplay === 'drift' &&
        !paused &&
        !state.intro &&
        !state.rolling
          ? s.speed * state.dir
          : 0

      let busy = Boolean(state.intro) || state.drag

      if (state.drag || state.intro) {
        state.velocity = state.drag
          ? state.velocity
          : 0
      } else if (state.target !== null) {
        let remaining = dt
        const damping = 2 * Math.sqrt(SPRING)

        while (remaining > 0) {
          const h = Math.min(remaining, 1 / 240)

          const accel =
            SPRING * (state.target - state.angle) -
            damping * state.velocity

          state.velocity += accel * h
          state.angle += state.velocity * h

          remaining -= h
        }

        if (
          Math.abs(state.target - state.angle) < 0.004 &&
          Math.abs(state.velocity) < 0.03
        ) {
          state.angle = state.target
          state.velocity = 0
          state.target = null

          // ROLL FINISHED
          if (state.rolling) {
            state.rolling = false
            state.holdUntil = now + 1800
            setIsRolling(false)
          }
        }

        busy = true
      } else {
        const tau = 0.18 + s.momentum * 1.5

        state.velocity +=
          (cruise - state.velocity) *
          (1 - Math.exp(-dt / tau))

        state.angle += state.velocity * dt

        if (
          cruise === 0 &&
          s.snap &&
          Math.abs(state.velocity) < SETTLE_SPEED
        ) {
          state.target = nearest(state.angle)
        }

        busy =
          busy ||
          cruise !== 0 ||
          Math.abs(state.velocity) > 0.01 ||
          state.target !== null
      }

      if (
        s.autoplay === 'step' &&
        !paused &&
        !state.intro &&
        state.introDone &&
        !state.rolling
      ) {
        if (!state.stepAt) {
          state.stepAt = now + s.interval * 1000
        }

        if (now >= state.stepAt) {
          state.target =
            (state.target ?? nearest(state.angle)) +
            s.step * state.dir

          state.stepAt = now + s.interval * 1000
        }

        busy = true
      } else {
        state.stepAt = 0
      }

      if (now < state.holdUntil) {
        busy = true
      }

      const ease = 1 - Math.exp(-dt / 0.35)

      const aimYaw = state.pointer.inside
        ? state.pointer.x * s.parallax * 9
        : 0

      const aimPitch = state.pointer.inside
        ? -state.pointer.y * s.parallax * 6
        : 0

      state.yaw += (aimYaw - state.yaw) * ease
      state.pitch += (aimPitch - state.pitch) * ease

      if (
        Math.abs(aimYaw - state.yaw) > 0.01 ||
        Math.abs(aimPitch - state.pitch) > 0.01
      ) {
        busy = true
      }

      return busy
    }

    /* RENDER CAROUSEL */

    const render = (s, now) => {
      const elapsed = state.intro
        ? now - state.intro.start
        : 0

      const swell =
        1 +
        s.stretch *
          0.12 *
          Math.min(1, Math.abs(state.velocity) / 420)

      let spinOffset = 0

      if (state.intro?.type === 'spin') {
        const p = easeOut(
          clamp(elapsed / INTRO_LENGTH.spin, 0, 1)
        )

        spinOffset = -300 * state.dir * (1 - p)
      } else if (state.intro?.type === 'assemble') {
        const p = easeOut(
          clamp(elapsed / INTRO_LENGTH.assemble, 0, 1)
        )

        spinOffset = -32 * state.dir * (1 - p)
      }

      const angle = state.angle + spinOffset
      const R = s.radius * swell

      if (s.axis === 'x') {
        camera.style.transform =
          `translate3d(0, 0, ${-R}px) ` +
          `rotateY(${s.tilt + state.yaw}deg) ` +
          `rotateX(${state.pitch}deg)`

        ring.style.transform =
          `rotateX(${-angle}deg)`
      } else if (s.layout.inward) {
        camera.style.transform =
          `translate3d(0, 0, ${s.perspective - 1}px) ` +
          `rotateX(${s.tilt + state.pitch}deg) ` +
          `rotateY(${state.yaw}deg)`

        ring.style.transform =
          `rotateY(${angle}deg)`
      } else {
        camera.style.transform =
          `translate3d(0, 0, ${-R}px) ` +
          `rotateX(${s.tilt + state.pitch}deg) ` +
          `rotateY(${state.yaw}deg)`

        ring.style.transform =
          `rotateY(${angle}deg)`
      }

      for (let index = 0; index < s.count; index++) {
        const card = cardRefs.current[index]

        if (!card) continue

        const base = index * s.step
        const mod = introCard(elapsed, base)
        const r = R * mod.radius

        let transform

        if (s.axis === 'x') {
          transform =
            `rotateX(${-base}deg) translateZ(${r}px)`
        } else if (s.layout.inward) {
          transform =
            `rotateY(${base}deg) translateZ(${-r}px)`
        } else {
          transform =
            `rotateY(${base}deg) translateZ(${r}px)`

          if (s.layout.billboard) {
            transform +=
              ` rotateY(${-(base + angle)}deg)`
          }
        }

        if (mod.lift) {
          transform +=
            s.axis === 'x'
              ? ` translateX(${mod.lift}px)`
              : ` translateY(${mod.lift}px)`
        }

        card.style.transform = transform

        const world = wrap(base + angle)
        const facing = Math.cos(world * TO_RAD)

        if (s.layout.inward) {
          card.style.visibility =
            Math.abs(world) > 86 ? 'hidden' : ''
        }

        const fade =
          s.depthFade *
          Math.pow((1 - facing) / 2, 1.25)

        card.style.setProperty(
          '--cc-depth',
          fade.toFixed(3)
        )
      }

      const index =
        ((Math.round(-state.angle / s.step) % s.count) +
          s.count) %
          s.count || 0

      if (index !== activeRef.current) {
        activeRef.current = index
        setActive(index)
        onChangeRef.current?.(index)
      }
    }

    /* ANIMATION FRAME */

    const frame = now => {
      raf = 0

      const s = settingsRef.current

      const dt = state.last
        ? Math.min((now - state.last) / 1000, 0.05)
        : 1 / 60

      state.last = now

      const busy = advance(s, dt, now)

      render(s, now)

      if (busy && visible && !document.hidden) {
        raf = requestAnimationFrame(frame)
      } else {
        state.last = 0
      }
    }

    const wake = () => {
      if (!raf && visible && !document.hidden) {
        raf = requestAnimationFrame(frame)
      }
    }

    wakeRef.current = wake

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf)
        raf = 0
        state.last = 0
      } else {
        wake()
      }
    }

    const resize = new ResizeObserver(() => {
      measure()
      wake()
    })

    resize.observe(root)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting

      if (visible) {
        wake()
      } else {
        cancelAnimationFrame(raf)
        raf = 0
        state.last = 0
      }
    })

    io.observe(root)

    /* MOUSE WHEEL */

    const onWheel = event => {
      const s = settingsRef.current

      if (!s.draggable || state.rolling) return

      const delta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : 0

      if (!delta) return

      event.preventDefault()

      const perPixel =
        180 / (Math.PI * s.radius * state.fit)

      state.target = null

      state.angle -=
        delta *
        perPixel *
        (s.layout.inward ? -1 : 1)

      state.velocity =
        -delta *
        perPixel *
        (s.layout.inward ? -1 : 1) *
        30

      state.holdUntil = performance.now() + 1600

      clearTimeout(state.wheelTimer)

      state.wheelTimer = setTimeout(() => {
        if (settingsRef.current.snap) {
          state.target = nearest(
            state.angle + state.velocity * 0.12
          )
        }

        wake()
      }, 140)

      wake()
    }

    root.addEventListener('wheel', onWheel, {
      passive: false
    })

    document.addEventListener(
      'visibilitychange',
      onVisibility
    )

    measure()
    render(settingsRef.current, performance.now())
    wake()

    return () => {
      cancelAnimationFrame(raf)
      resize.disconnect()
      io.disconnect()
      clearTimeout(state.wheelTimer)

      root.removeEventListener('wheel', onWheel)

      document.removeEventListener(
        'visibilitychange',
        onVisibility
      )
    }
  }, [])

  /* RE-MEASURE WHEN SETTINGS CHANGE */

  useLayoutEffect(() => {
    measureRef.current()
    wakeRef.current()
  }, [
    radius,
    cardW,
    cardH,
    tiltValue,
    perspective,
    preset,
    captions,
    count
  ])

  useEffect(() => {
    wakeRef.current()
  })

  /* FOCUS IMAGE */

  const focusIndex = useCallback(index => {
    const state = stateRef.current
    const s = settingsRef.current

    if (state.rolling) return

    let target = -index * s.step

    target +=
      360 * Math.round((state.angle - target) / 360)

    state.target = target
    state.holdUntil = performance.now() + 2800

    wakeRef.current()
  }, [])

  /* NEXT / PREVIOUS */

  const stepBy = useCallback(delta => {
    const state = stateRef.current
    const s = settingsRef.current

    if (state.rolling) return

    const base =
      state.target ??
      Math.round(state.angle / s.step) * s.step

    state.target =
      base -
      delta *
        s.step *
        (s.layout.inward ? -1 : 1)

    state.holdUntil = performance.now() + 2800

    wakeRef.current()
  }, [])

  /* =======================================================
     ROLL BUTTON
     SPIN AT LEAST 4 FULL ROTATIONS AND STOP RANDOMLY
  ======================================================= */

  const rollToRandomImage = useCallback(() => {
    const state = stateRef.current
    const s = settingsRef.current

    if (!readyRef.current || state.rolling) return

    // Choose a random image.
    let randomIndex = Math.floor(
      Math.random() * s.count
    )

    // Avoid the currently selected image when possible.
    if (s.count > 1) {
      while (randomIndex === activeRef.current) {
        randomIndex = Math.floor(
          Math.random() * s.count
        )
      }
    }

    // Random spin direction.
    const spinDirection =
      Math.random() < 0.5 ? 1 : -1

    // Exact angle for the selected image.
    const destination = -randomIndex * s.step

    // Minimum four complete rotations.
    const minimumRotation = 360 * 16

    let finalTarget

    if (spinDirection === 1) {
      const turns = Math.ceil(
        (state.angle + minimumRotation - destination) /
          360
      )

      finalTarget =
        destination + turns * 360
    } else {
      const turns = Math.floor(
        (state.angle - minimumRotation - destination) /
          360
      )

      finalTarget =
        destination + turns * 360
    }

    // Start the roll.
    state.target = finalTarget
    state.velocity = spinDirection * 1100
    state.rolling = true
    state.stepAt = 0

    // Pause normal carousel movement.
    state.holdUntil = performance.now() + 1000

    setIsRolling(true)

    wakeRef.current()
  }, [])

  /* POINTER POSITION */

  const updatePointer = event => {
    const rect = rootRef.current.getBoundingClientRect()
    const pointer = stateRef.current.pointer

    pointer.x = clamp(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -1,
      1
    )

    pointer.y = clamp(
      ((event.clientY - rect.top) / rect.height) * 2 - 1,
      -1,
      1
    )
  }

  /* POINTER DOWN */

  const handlePointerDown = event => {
    const state = stateRef.current

    state.suppressClick = false

    if (
      !draggable ||
      state.rolling ||
      event.button !== 0
    ) {
      return
    }

    state.press = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      angle: state.angle,
      moved: false,
      origin: 0,
      samples: [
        {
          time: performance.now(),
          angle: state.angle
        }
      ]
    }
  }

  /* POINTER MOVE */

  const handlePointerMove = event => {
    const state = stateRef.current

    if (event.pointerType === 'mouse') {
      state.pointer.inside = true
      updatePointer(event)
    }

    const press = state.press

    if (!press || press.id !== event.pointerId) {
      wakeRef.current()
      return
    }

    const s = settingsRef.current

    const delta =
      s.axis === 'x'
        ? event.clientY - press.y
        : event.clientX - press.x

    const cross =
      s.axis === 'x'
        ? event.clientX - press.x
        : event.clientY - press.y

    if (!press.moved) {
      if (Math.abs(delta) < DRAG_THRESHOLD) return

      if (
        Math.abs(cross) > Math.abs(delta) * 1.2 &&
        event.pointerType !== 'mouse'
      ) {
        state.press = null
        return
      }

      press.moved = true
      press.origin = delta
      state.drag = true
      state.target = null
      state.velocity = 0

      setDragging(true)

      try {
        rootRef.current.setPointerCapture(
          event.pointerId
        )
      } catch (error) {
        void error
      }
    }

    const perPixel =
      180 / (Math.PI * s.radius * state.fit)

    state.angle =
      press.angle +
      (delta - press.origin) *
        perPixel *
        (s.layout.inward ? -1 : 1)

    const now = performance.now()

    press.samples.push({
      time: now,
      angle: state.angle
    })

    while (
      press.samples.length > 2 &&
      now - press.samples[0].time > 110
    ) {
      press.samples.shift()
    }

    wakeRef.current()
  }

  /* POINTER RELEASE */

  const releasePointer = event => {
    const state = stateRef.current
    const press = state.press

    if (!press || press.id !== event.pointerId) return

    state.press = null

    if (!press.moved) return

    state.drag = false
    setDragging(false)

    state.suppressClick = true

    const s = settingsRef.current

    const first = press.samples[0]
    const last = press.samples[press.samples.length - 1]

    const span = (last.time - first.time) / 1000

    const velocity =
      span > 0.008
        ? clamp(
            (last.angle - first.angle) / span,
            -1400,
            1400
          )
        : 0

    state.velocity = velocity

    if (Math.abs(velocity) > 60) {
      state.dir = Math.sign(velocity)
    }

    const coasting =
      s.autoplay === 'drift' &&
      !(s.pauseOnHover && state.hover &&
        event.pointerType === 'mouse')

    if (s.snap && !coasting) {
      const tau = 0.18 + s.momentum * 1.5

      state.target =
        Math.round(
          (state.angle + velocity * tau * 0.55) /
            s.step
        ) * s.step
    }

    wakeRef.current()
  }

  /* POINTER ENTER */

  const handlePointerEnter = event => {
    if (event.pointerType !== 'mouse') return

    stateRef.current.hover = true
    wakeRef.current()
  }

  /* POINTER LEAVE */

  const handlePointerLeave = event => {
    const state = stateRef.current

    if (event.pointerType === 'mouse') {
      state.hover = false
      state.pointer.inside = false
    }

    wakeRef.current()
  }

  /* CARD CLICK */

  const handleClick = event => {
    const state = stateRef.current

    if (state.suppressClick) {
      state.suppressClick = false
      return
    }

    if (state.rolling) return

    const card = event.target.closest?.(
      '[data-cc-index]'
    )

    if (!card) return

    const index = Number(
      card.getAttribute('data-cc-index')
    )

    if (focusOnClick) {
      focusIndex(index)
    }

    onItemClick?.(list[index], index)
  }

  /* KEYBOARD */

  const handleKeyDown = event => {
    const forward =
      axis === 'x' ? 'ArrowDown' : 'ArrowRight'

    const backward =
      axis === 'x' ? 'ArrowUp' : 'ArrowLeft'

    if (event.key === forward) {
      stepBy(1)
    } else if (event.key === backward) {
      stepBy(-1)
    } else if (event.key === 'Home') {
      focusIndex(0)
    } else if (event.key === 'End') {
      focusIndex(count - 1)
    } else if (
      event.key === 'Enter' ||
      event.key === ' '
    ) {
      if (!stateRef.current.rolling) {
        onItemClick?.(
          list[activeRef.current],
          activeRef.current
        )
      }
    } else {
      return
    }

    event.preventDefault()
  }

  const current = list[active] || list[0]

  const label = current
    ? current.title || current.alt || `Image ${active + 1}`
    : ''

  /* RENDER IMAGE TILES */

  const renderTile = (item, tile, back, index) => {
    const strip = back
      ? tile.total - 1 - tile.index
      : tile.index

    const first = strip === 0
    const last = strip === tile.total - 1
    const r = 'var(--cc-radius)'

    const frameRadius =
      axis === 'x'
        ? `${first ? r : 0} ${first ? r : 0} ${last ? r : 0} ${last ? r : 0}`
        : `${first ? r : 0} ${last ? r : 0} ${last ? r : 0} ${first ? r : 0}`

    const offset = back
      ? along - tile.end
      : tile.start

    const size = tile.size

    const box =
      axis === 'x'
        ? {
            left: -cardW / 2,
            top: -size / 2,
            width: cardW,
            height: size
          }
        : {
            left: -size / 2,
            top: -cardH / 2,
            width: size,
            height: cardH
          }

    const photoStyle =
      axis === 'x'
        ? {
            left: 0,
            top: -offset,
            width: cardW,
            height: cardH
          }
        : {
            left: -offset,
            top: 0,
            width: cardW,
            height: cardH
          }

    const flip =
      axis === 'x'
        ? ' rotateX(180deg)'
        : ' rotateY(180deg)'

    const gone = leaving?.items[index]

    return (
      <div
        key={`${back ? 'b' : 'f'}${tile.index}`}
        className="circular-carousel__tile"
        style={{
          ...box,
          transform: tile.move + (back ? flip : '')
        }}
        aria-hidden="true"
      >
        <div
          className="circular-carousel__frame"
          style={{
            height: axis === 'x' ? size : cardH,
            borderRadius: frameRadius
          }}
        >
          <img
            className="circular-carousel__photo"
            src={item.src}
            alt=""
            draggable={false}
            decoding="async"
            style={photoStyle}
          />

          {gone && (
            <img
              key={`leaving-${leaving.id}`}
              className="circular-carousel__photo circular-carousel__photo--leaving"
              src={gone.src}
              alt=""
              draggable={false}
              decoding="async"
              style={{
                ...photoStyle,
                animationDelay: `${Math.round(
                  leaving.delays[index]
                )}ms`
              }}
            />
          )}

          {back && (
            <div className="circular-carousel__inner" />
          )}

          <div className="circular-carousel__shade" />
        </div>
      </div>
    )
  }

  /* =======================================================
     CAROUSEL JSX
  ======================================================= */

  return (
    <div
      ref={rootRef}
      className={`circular-carousel ${className}`.trim()}
      style={{
        ...style,
        '--cc-fade': fadeColor,
        '--cc-radius': `${Math.max(0, cornerRadius)}px`,
        '--cc-inner': (
          1 - clamp(innerShade, 0, 1)
        ).toFixed(3)
      }}
      role="region"
      aria-roledescription="carousel"
      aria-label="Image carousel"
      tabIndex={0}
      data-axis={axis}
      data-shape={shape}
      data-ready={ready ? '' : undefined}
      data-draggable={draggable ? '' : undefined}
      data-dragging={dragging ? '' : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={releasePointer}
      onPointerCancel={releasePointer}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <div className="circular-carousel__view">
        <div
          ref={stageRef}
          className="circular-carousel__stage"
        >
          <div
            ref={cameraRef}
            className="circular-carousel__camera"
          >
            <div
              ref={ringRef}
              className="circular-carousel__ring"
            >
              {list.map((item, index) => (
                <div
                  key={index}
                  ref={element => {
                    cardRefs.current[index] = element
                  }}
                  className="circular-carousel__card"
                  data-cc-index={index}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${
                    item.title ||
                    item.alt ||
                    `Image ${index + 1}`
                  }, ${index + 1} of ${count}`}
                >
                  {tiles.map(tile =>
                    renderTile(item, tile, false, index)
                  )}

                  {layout.backfaces &&
                    tiles.map(tile =>
                      renderTile(item, tile, true, index)
                    )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ROLL BUTTON */}

      <div className="circular-carousel__controls">
        <button
          type="button"
          className="circular-carousel__roll-button"
          onPointerDown={event =>
            event.stopPropagation()
          }
          onClick={rollToRandomImage}
          disabled={!ready || isRolling}
        >
          {isRolling ? 'ROLLING...' : 'ROLL'}
        </button>
      </div>

      {captions && current && (
        <div
          className="circular-carousel__caption"
          aria-hidden="true"
        >
          <span
            key={active}
            className="circular-carousel__title"
          >
            {current.title || current.alt}

            {current.subtitle && (
              <span className="circular-carousel__subtitle">
                {current.subtitle}
              </span>
            )}
          </span>

          <span className="circular-carousel__count">
            <Digits value={active + 1} />

            <span className="circular-carousel__slash">
              /
            </span>

            <span>
              {String(count).padStart(2, '0')}
            </span>
          </span>
        </div>
      )}

      <div
        className="circular-carousel__live"
        aria-live="polite"
        aria-atomic="true"
      >
        {`${label}, ${active + 1} of ${count}`}
      </div>
    </div>
  )
}

/* =========================================================
   DOOR 7 QUIZ DATA
========================================================= */

const quizQuestions = [
  { text: 'Is the Earth round?', answer: 'yes' },
  { text: 'Does water freeze at 0°C?', answer: 'yes' },
  { text: 'Is fire cold?', answer: 'no' },
  { text: 'Can birds fly?', answer: 'yes' },
  { text: 'Do fish live on trees?', answer: 'no' },
  { text: 'Is the ocean made of sand?', answer: 'no' },
  { text: 'Can plants grow with sunlight?', answer: 'yes' },
  { text: 'Is the moon a star?', answer: 'no' },
  { text: 'Do humans need air to live?', answer: 'yes' },
  {
    text: 'Is winter usually hotter than summer?',
    answer: 'no'
  }
]

const shuffledIndexes = () =>
  quizQuestions
    .map((_, index) => index)
    .sort(() => Math.random() - 0.5)

/* =========================================================
   GLOW COLOURS
========================================================= */

const glowColors = [
  '#00e5ff',
  '#ff00cc',
  '#aaff00',
  '#ff9d00',
  '#8a5cff',
  '#00ff85',
  '#ff3333',
  '#ffff00',
  '#ff5c8a',
  '#00aaff'
]

const getNextGlowColor = currentColor => {
  const availableColors = glowColors.filter(
    color => color !== currentColor
  )

  return availableColors[
    Math.floor(Math.random() * availableColors.length)
  ]
}

/* =========================================================
   MAIN NONAME COMPONENT
========================================================= */

export default function NoName({ onBack }) {
  const [selectedDoor, setSelectedDoor] = useState(null)
  const [hoveredDoor, setHoveredDoor] = useState(null)

  const [searchText, setSearchText] = useState('')
  const [searchResult, setSearchResult] = useState('')
  const [usedResponses, setUsedResponses] = useState([])

  const [quizPosition, setQuizPosition] = useState({
    left: '50%',
    top: '58%'
  })

  const [quizStopped, setQuizStopped] = useState(false)

  const [quizQuestionOrder, setQuizQuestionOrder] =
    useState(shuffledIndexes)

  const [quizQuestionIndex, setQuizQuestionIndex] =
    useState(0)

  const [glowColor, setGlowColor] = useState('#00e5ff')

  const quizClickTimer = useRef(null)

  /* =======================================================
     DOOR 8 OPENING CONTROL
     CAROUSEL APPEARS AFTER DOOR TRANSITION
  ======================================================= */

  const [doorEightVisible, setDoorEightVisible] =
    useState(false)

  const doorEightTimer = useRef(null)

  useEffect(() => {
    return () => {
      window.clearTimeout(doorEightTimer.current)
      window.clearTimeout(quizClickTimer.current)
    }
  }, [])

  /* CHANGE GLOW COLOUR EVERY 4 SECONDS */

  useEffect(() => {
    const colorTimer = window.setInterval(() => {
      setGlowColor(currentColor =>
        getNextGlowColor(currentColor)
      )
    }, 4000)

    return () => window.clearInterval(colorTimer)
  }, [])

  const searchResponses = [
    'That is a wonderful choice to learn more about.',
    'This is an interesting search, with plenty of good things to discover.',
    'A thoughtful search like this can lead to something inspiring.',
    'There is always something valuable and positive to notice here.',
    'This name or object has its own special story and meaning.',
    'Exploring this topic is a great way to find something new.'
  ]

  /* ENTER DOOR ON DOUBLE CLICK */

  const handleDoorDoubleClick = (event, doorNumber) => {
    event.stopPropagation()

    window.clearTimeout(doorEightTimer.current)

    setDoorEightVisible(false)
    setSelectedDoor(doorNumber)
    setHoveredDoor(null)
    setSearchText('')
    setSearchResult('')
    setUsedResponses([])

    // Wait for the door-opening transition.
    // Then mount the carousel so its intro starts afterward.
    if (doorNumber === 8) {
      doorEightTimer.current = window.setTimeout(() => {
        setDoorEightVisible(true)
      }, 700)
    }
  }

  /* RETURN TO DOOR GRID */

  const returnToDoors = () => {
    window.clearTimeout(quizClickTimer.current)
    window.clearTimeout(doorEightTimer.current)

    setDoorEightVisible(false)
    setSelectedDoor(null)
    setHoveredDoor(null)
    setSearchText('')
    setSearchResult('')
    setUsedResponses([])

    setQuizPosition({
      left: '50%',
      top: '58%'
    })

    setQuizStopped(false)
    setQuizQuestionOrder(shuffledIndexes())
    setQuizQuestionIndex(0)
  }

  /* BACK BUTTON */

  const handleBack = event => {
    if (selectedDoor !== null) {
      returnToDoors()
    } else {
      onBack?.(event)
    }
  }

  /* DOOR 5 SEARCH */

  const search = event => {
    event.preventDefault()

    const query = searchText.trim()

    if (!query) {
      setSearchResult(
        'Please enter a name or object to search.'
      )
      return
    }

    const availableResponses = searchResponses
      .map((response, index) => ({
        response,
        index
      }))
      .filter(
        ({ index }) => !usedResponses.includes(index)
      )

    const choices = availableResponses.length
      ? availableResponses
      : searchResponses.map((response, index) => ({
          response,
          index
        }))

    const choice =
      choices[Math.floor(Math.random() * choices.length)]

    setSearchResult(
      `${query} has something positive and special about it.\n${choice.response}`
    )

    setUsedResponses(current =>
      availableResponses.length
        ? [...current, choice.index]
        : [choice.index]
    )
  }

  /* DOOR 7 QUIZ */

  const handleQuizClick = answer => {
    window.clearTimeout(quizClickTimer.current)

    quizClickTimer.current = window.setTimeout(() => {
      const currentQuestion =
        quizQuestions[
          quizQuestionOrder[quizQuestionIndex]
        ]

      if (answer !== currentQuestion.answer) return

      if (quizStopped) {
        const nextIndex = quizQuestionIndex + 1

        if (nextIndex >= quizQuestionOrder.length) {
          setQuizQuestionOrder(shuffledIndexes())
          setQuizQuestionIndex(0)
        } else {
          setQuizQuestionIndex(nextIndex)
        }

        setQuizStopped(false)
        return
      }

      setQuizPosition({
        left: `${5 + Math.random() * 90}%`,
        top: `${8 + Math.random() * 84}%`
      })
    }, 220)
  }

  const currentQuizQuestion =
    quizQuestions[quizQuestionOrder[quizQuestionIndex]]

  /* DOUBLE CLICK TO STOP QUIZ BUTTON MOVEMENT */

  const handleQuizDoubleClick = () => {
    window.clearTimeout(quizClickTimer.current)
    setQuizStopped(true)
  }

  return (
    <PageLayout onBack={handleBack}>
      {selectedDoor === 7 ? (
        /* DOOR 7 */

        <section
          className="door-seven-page"
          aria-label="Door 7 quiz"
        >
          <div className="quiz-panel quiz-panel-left">
            <svg
              className="quiz-border-animation"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <filter
                  id="glow-effect"
                  x="-100%"
                  y="-100%"
                  width="300%"
                  height="300%"
                >
                  <feGaussianBlur
                    stdDeviation="1.8"
                    result="blur"
                  />

                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <path
                className="quiz-border-track"
                d="M 2,2 H 98 V 98 H 2 Z"
                pathLength="400"
              />

              <path
                className="quiz-border-glow"
                d="M 2,2 H 98 V 98 H 2 Z"
                pathLength="400"
                stroke={glowColor}
                filter="url(#glow-effect)"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from="42"
                  to="-358"
                  dur="16s"
                  repeatCount="indefinite"
                />
              </path>

              {/* ANT - FIXED RED COLOUR */}

              <g className="quiz-ant">
                <g transform="scale(0.55)">
                  <ellipse
                    className="ant-body"
                    cx="0"
                    cy="0"
                    rx="2.8"
                    ry="1.7"
                  />

                  <circle
                    className="ant-head"
                    cx="2.8"
                    cy="0"
                    r="1.5"
                  />

                  <path
                    className="ant-antenna"
                    d="M 3.5,-1 L 4.8,-2.5 M 3.5,1 L 4.8,2.5"
                  />

                  <path
                    className="ant-leg ant-leg-one"
                    d="M -1,-1 L -3,-3"
                  />

                  <path
                    className="ant-leg ant-leg-two"
                    d="M 0,-1 L 0,-3"
                  />

                  <path
                    className="ant-leg ant-leg-three"
                    d="M 1,-1 L 2,-3"
                  />

                  <path
                    className="ant-leg ant-leg-four"
                    d="M -1,1 L -3,3"
                  />

                  <path
                    className="ant-leg ant-leg-five"
                    d="M 0,1 L 0,3"
                  />

                  <path
                    className="ant-leg ant-leg-six"
                    d="M 1,1 L 2,3"
                  />
                </g>

                <animateMotion
                  dur="16s"
                  repeatCount="indefinite"
                  rotate="auto"
                  path="M 2,2 H 98 V 98 H 2 Z"
                />
              </g>
            </svg>

            <div className="quiz-card">
              <p className="quiz-label">
                GENERAL QUIZ
              </p>

              <h2>{currentQuizQuestion.text}</h2>

              <div className="quiz-options">
                <button
                  className="quiz-answer quiz-yes"
                  type="button"
                  style={
                    currentQuizQuestion.answer === 'yes'
                      ? quizPosition
                      : undefined
                  }
                  onPointerDown={event =>
                    event.stopPropagation()
                  }
                  onClick={() => handleQuizClick('yes')}
                  onDoubleClick={event => {
                    event.stopPropagation()

                    if (
                      currentQuizQuestion.answer === 'no'
                    ) {
                      handleQuizDoubleClick()
                    }
                  }}
                >
                  YES
                </button>

                <button
                  className="quiz-answer quiz-no"
                  type="button"
                  style={
                    currentQuizQuestion.answer === 'no'
                      ? quizPosition
                      : undefined
                  }
                  onPointerDown={event =>
                    event.stopPropagation()
                  }
                  onClick={() => handleQuizClick('no')}
                  onDoubleClick={event => {
                    event.stopPropagation()

                    if (
                      currentQuizQuestion.answer === 'yes'
                    ) {
                      handleQuizDoubleClick()
                    }
                  }}
                >
                  NO
                </button>
              </div>
            </div>
          </div>

          <div
            className="quiz-panel quiz-panel-right"
            aria-label="Empty panel"
          />
        </section>
      ) : selectedDoor === 5 ? (
        /* DOOR 5 SEARCH PAGE */

        <section className="door-five-page page-black">
          <form
            className="door-five-search"
            onSubmit={search}
          >
            <input
              type="search"
              value={searchText}
              placeholder="Search"
              aria-label="Search"
              onChange={event =>
                setSearchText(event.target.value)
              }
            />

            <button type="submit">
              SEARCH
            </button>

            {searchResult && (
              <span
                className="door-five-result"
                role="status"
              >
                {searchResult
                  .split('\n')
                  .map((line, lineIndex, lines) => (
                    <span
                      className="door-five-result-line"
                      key={`${lineIndex}-${line}`}
                    >
                      <SplitFlapText
                        words={[line]}
                        flipDuration={0.12}
                        stagger={0.06}
                        cycleDelay={2400}
                        textColor="#4fbf33"
                        tileColor="#000000"
                        tileRadius={0}
                        gap={2}
                        fontSize={20}
                        loop={false}
                        padTo={0}
                        delay={
                          lineIndex === 0
                            ? 0
                            : lines[0].length * 0.06 + 0.12
                        }
                      />
                    </span>
                  ))}
              </span>
            )}
          </form>
        </section>
      ) : selectedDoor === 8 ? (
        /* DOOR 8 - CIRCULAR CAROUSEL */

        <section
          className="door-eight-page"
          aria-label="Door 8 image gallery"
        >
          {/* 
            Carousel is mounted only after the door-opening
            delay. Its rise intro starts after mounting.
          */}

          {doorEightVisible && (
            <div className="door-eight-carousel">
              <CircularCarousel
                items={DEFAULT_ITEMS}
                preset="panorama"
                intro="rise"
                cardWidth={202}
                aspectRatio={0.75}
                speed={14}
                captions={false}
                gap={25}
                tilt={0}
                curve={1}
                perspective={1800}
                autoplay="drift"
                interval={3}
                direction="left"
                momentum={0.6}
                snap
                pauseOnHover
                focusOnClick
                draggable
                parallax={0.3}
                stretch={0.5}
                fadeColor="#000000"
                depthFade={0.55}
                innerShade={0.6}
                cornerRadius={12}
              />
            </div>
          )}
        </section>
      ) : selectedDoor !== null ? (
        /* OTHER DOOR PAGES */

        <section className="hidden-door-page">
          <p className="hidden-door-label">
            DOOR {selectedDoor}
          </p>

          <h2>YOU FOUND A NEW PAGE</h2>

          <button
            className="hidden-door-back"
            type="button"
            onPointerDown={event =>
              event.stopPropagation()
            }
            onClick={returnToDoors}
          >
            RETURN TO DOORS
          </button>
        </section>
      ) : (
        /* MAIN DOOR GRID */

        <section
          className="hidden-doors"
          aria-label="Twelve hidden doors"
        >
          {Array.from(
            { length: 12 },
            (_, index) => index + 1
          ).map(doorNumber => (
            <button
              className={`hidden-door ${
                hoveredDoor === doorNumber
                  ? 'door-opened'
                  : ''
              }`}
              type="button"
              key={doorNumber}
              aria-label={`Door ${doorNumber}`}
              onPointerEnter={() =>
                setHoveredDoor(doorNumber)
              }
              onPointerLeave={() =>
                setHoveredDoor(null)
              }
              onFocus={() =>
                setHoveredDoor(doorNumber)
              }
              onBlur={() =>
                setHoveredDoor(null)
              }
              onDoubleClick={event =>
                handleDoorDoubleClick(
                  event,
                  doorNumber
                )
              }
            >
              <span className="hidden-door-frame">
                <span className="hidden-door-panel">
                  <span className="hidden-door-number">
                    {doorNumber}
                  </span>

                  <span className="hidden-door-window" />

                  <span className="hidden-door-knob" />
                </span>
              </span>
            </button>
          ))}
        </section>
      )}
    </PageLayout>
  )
}
