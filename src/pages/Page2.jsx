
const boxNames = {
  0: 'Image',
  1: 'Pencil Box',
  2: 'Computer',
  3: 'Phone Case',
  4: 'Plant',
  5: 'ID Card',
  12: 'Laptop Charger',
  13: 'Paper',
  14: 'Temple',
  15: 'Fan',
  16: 'No Name',
  17: 'Slipper'
}

export default function Page2({
  line,
  goToNextPage,
  togglePage
}) {
  return (
    <>
      {line.length > 1 && (
        <svg className="light-drawing" aria-hidden="true">
          <polyline
            className="light-path"
            points={line.map(
              point => `${point.x},${point.y}`
            ).join(' ')}
          />
        </svg>
      )}

      <div className="center-boxes" aria-label="18 boxes">
        {Array.from({ length: 18 }, (_, index) => (
          <button
            className="center-box"
            type="button"
            key={index}
            onPointerDown={(event) => event.stopPropagation()}
            onDoubleClick={(event) =>
              goToNextPage(event, index)
            }
          >
            {boxNames[index] || `Box ${index + 1}`}
          </button>
        ))}
      </div>

      <button
        className="page-button"
        type="button"
        aria-label="DON'T CLICK"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={togglePage}
      >
        DON'T CLICK
      </button>
    </>
  )
}
