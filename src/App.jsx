
import { useRef, useState } from 'react'
import './App.css'

// Existing images
import rajaAsset from './assets/Raja.jpeg'
import rutujaAsset from './assets/11zon_Rutuja.jpeg'
import harshalAsset from './assets/Harshal.jpeg'
import vidyasreeAsset from './assets/Vidyasree.jpeg'
import vasudevanAsset from './assets/Vasudevan.jpeg'

// Main page imports
import Page1 from './pages/Page1'
import Page2 from './pages/Page2'

// Individual box page imports
import Image from './pages/BoxPages/Image'
import Pencil from './pages/BoxPages/Pencil'
import Computer from './pages/BoxPages/Computer'
import PhoneCase from './pages/BoxPages/PhoneCase'
import Plant from './pages/BoxPages/Plant'
import IDCard from './pages/BoxPages/IDCard'
import Box7 from './pages/BoxPages/Box7'
import Box8 from './pages/BoxPages/Box8'
import Box9 from './pages/BoxPages/Box9'
import Box10 from './pages/BoxPages/Box10'
import Box11 from './pages/BoxPages/Box11'
import Box12 from './pages/BoxPages/Box12'
import LaptopCharger from './pages/BoxPages/LaptopCharger'
import Paper from './pages/BoxPages/Paper'
import Temple from './pages/BoxPages/Temple'
import Fan from './pages/BoxPages/Fan'
import NoName from './pages/BoxPages/NoName'
import Slipper from './pages/BoxPages/Slipper'

// Connect each box with its individual page
const boxPages = {
  0: Image,
  1: Pencil,
  2: Computer,
  3: PhoneCase,
  4: Plant,
  5: IDCard,
  6: Box7,
  7: Box8,
  8: Box9,
  9: Box10,
  10: Box11,
  11: Box12,
  12: LaptopCharger,
  13: Paper,
  14: Temple,
  15: Fan,
  16: NoName,
  17: Slipper,
}

function App() {
  const [page, setPage] = useState(1)
  const [shots, setShots] = useState([])
  const [line, setLine] = useState([])
  const [openedBox, setOpenedBox] = useState(null)

  const [jumpLeft, setJumpLeft] = useState(
    20 + (2 * 96 / 2.54)
  )

  const [randomImage, setRandomImage] = useState(null)

  const clickCount = useRef(0)
  const clickTimer = useRef(null)
  const drawing = useRef(false)

  const clickMeCount = useRef(0)
  const lastClickTime = useRef(0)

  const randomImageTimer = useRef(null)
  const randomImageDelayTimer = useRef(null)

  // PAGE 1 - BULLET ANIMATION
  const fireBullet = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect()

    const targetX = event.clientX - bounds.left
    const targetY = event.clientY - bounds.top

    const distances = [
      targetX,
      bounds.width - targetX,
      targetY,
      bounds.height - targetY
    ]

    const nearestSide = distances.indexOf(
      Math.min(...distances)
    )

    const starts = [
      { x: 0, y: targetY },
      { x: bounds.width, y: targetY },
      { x: targetX, y: 0 },
      { x: targetX, y: bounds.height },
    ]

    const start = starts[nearestSide]

    const shot = {
      id: Date.now() + Math.random(),
      startX: start.x,
      startY: start.y,
      targetX,
      targetY,
      blast: false
    }

    setShots((current) => [...current, shot])

    window.setTimeout(() => {
      setShots((current) =>
        current.map((item) =>
          item.id === shot.id
            ? { ...item, blast: true }
            : item
        )
      )
    }, 360)

    window.setTimeout(() => {
      setShots((current) =>
        current.filter((item) => item.id !== shot.id)
      )
    }, 1100)
  }

  // PAGE 1 AND PAGE 2 - DOUBLE CLICK PAGE SWITCH
  const togglePage = (event) => {
    event.stopPropagation()

    clickCount.current += 1

    window.clearTimeout(clickTimer.current)

    if (clickCount.current === 2) {
      setPage((current) => current === 1 ? 2 : 1)

      setShots([])
      setLine([])
      setOpenedBox(null)
      setRandomImage(null)

      window.clearTimeout(randomImageTimer.current)
      window.clearTimeout(randomImageDelayTimer.current)

      clickCount.current = 0
    } else {
      clickTimer.current = window.setTimeout(() => {
        clickCount.current = 0
      }, 450)
    }
  }

  // POINTER DRAWING
  const getPoint = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect()

    return {
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top
    }
  }

  const startDrawing = (event) => {
    if (page !== 2) return

    event.preventDefault()

    drawing.current = true

    event.currentTarget.setPointerCapture?.(
      event.pointerId
    )

    setLine([getPoint(event)])
  }

  const continueDrawing = (event) => {
    if (page === 2 && drawing.current) {
      setLine((current) => [
        ...current,
        getPoint(event)
      ])
    }
  }

  const finishDrawing = () => {
    drawing.current = false
  }

  // OPEN INDIVIDUAL BOX PAGE
  const goToNextPage = (event, boxIndex) => {
    event.stopPropagation()

    setOpenedBox(boxIndex)
    setPage(3)
    setLine([])
    setRandomImage(null)

    clickMeCount.current = 0
    lastClickTime.current = 0

    window.clearTimeout(randomImageTimer.current)
    window.clearTimeout(randomImageDelayTimer.current)
  }

  // IMAGE PAGE - CLICK ME FUNCTION
  const moveJumpButton = (event) => {
    event.stopPropagation()

    const now = Date.now()

    // Reset count if user waits more than 1.5 seconds
    if (now - lastClickTime.current > 1500) {
      clickMeCount.current = 0
    }

    lastClickTime.current = now
    clickMeCount.current += 1

    // Images at selected click counts
    const imageByClickCount = {
      4: rajaAsset,
      6: rutujaAsset,
      7: harshalAsset,
      9: vidyasreeAsset,
      10: vasudevanAsset,
    }

    const selectedImage = imageByClickCount[
      clickMeCount.current
    ]

    if (selectedImage) {
      window.clearTimeout(randomImageDelayTimer.current)
      window.clearTimeout(randomImageTimer.current)

      // Wait 2 seconds before image appears
      randomImageDelayTimer.current = window.setTimeout(() => {

        const direction = Math.random() > 0.5
          ? 'left-to-right'
          : 'right-to-left'

        setRandomImage({
          id: Date.now(),
          src: selectedImage,
          direction,
        })

        // Remove animation after 5 seconds
        randomImageTimer.current = window.setTimeout(() => {
          setRandomImage(null)
        }, 5000)

      }, 2000)
    }

    // Reset after 10 clicks
    if (clickMeCount.current === 10) {
      clickMeCount.current = 0
    }

    // Move Click Me button randomly
    const buttonBounds =
      event.currentTarget.getBoundingClientRect()

    const pageElement =
      event.currentTarget.closest('.blast-page')

    if (pageElement) {
      const pageBounds = pageElement.getBoundingClientRect()

      const maxLeft = Math.max(
        0,
        pageBounds.width - buttonBounds.width
      )

      const randomLeft = Math.random() * maxLeft

      setJumpLeft(
        Math.abs(randomLeft - jumpLeft) < 1
          ? maxLeft - randomLeft
          : randomLeft
      )
    }
  }

  // BACK TO PAGE 2
  const goBackToBoxes = (event) => {
    // Optional event handling: supports calls with or without an event
    event?.stopPropagation()

    setPage(2)
    setOpenedBox(null)
    setLine([])
    setRandomImage(null)

    window.clearTimeout(randomImageTimer.current)
    window.clearTimeout(randomImageDelayTimer.current)

    clickMeCount.current = 0
    lastClickTime.current = 0
  }

  // SELECT INDIVIDUAL PAGE
  const SelectedPage = openedBox !== null
    ? boxPages[openedBox]
    : null

  return (
    <main
      className={`blast-page page-${page}`}

      onPointerDown={
        page === 1
          ? fireBullet
          : page === 2
            ? startDrawing
            : undefined
      }

      onPointerMove={
        page === 2
          ? continueDrawing
          : undefined
      }

      onPointerUp={
        page === 2
          ? finishDrawing
          : undefined
      }

      onPointerCancel={
        page === 2
          ? finishDrawing
          : undefined
      }
    >

      {/* PAGE 1 - BULLET CURSOR */}
      {page === 1 && (
        <Page1
          shots={shots}
          togglePage={togglePage}
        />
      )}

      {/* PAGE 2 - 18 BOXES */}
      {page === 2 && (
        <Page2
          line={line}
          goToNextPage={goToNextPage}
          togglePage={togglePage}
        />
      )}

      {/* PAGE 3 - INDIVIDUAL PAGES */}
      {page === 3 && SelectedPage && (
        <SelectedPage
          onBack={goBackToBoxes}
          jumpLeft={jumpLeft}
          randomImage={randomImage}
          moveJumpButton={moveJumpButton}
        />
      )}

      {/* FALLBACK */}
      {page === 3 && !SelectedPage && (
        <button
          className="page-button"
          type="button"
          onClick={goBackToBoxes}
        >
          BACK
        </button>
      )}

    </main>
  )
}

export default App
