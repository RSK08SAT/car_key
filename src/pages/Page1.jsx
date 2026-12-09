
export default function Page1({ shots, togglePage }) {
  return (
    <>
      {shots.map((shot) => (
        <div className="shot" key={shot.id} aria-hidden="true">
          <span
            className="bullet"
            style={{
              '--start-x': `${shot.startX}px`,
              '--start-y': `${shot.startY}px`,
              '--target-x': `${shot.targetX}px`,
              '--target-y': `${shot.targetY}px`
            }}
          />

          {shot.blast && (
            <span
              className="impact"
              style={{
                left: shot.targetX,
                top: shot.targetY
              }}
            >
              <span className="blast-ring ring-one" />
              <span className="blast-ring ring-two" />
              <span className="blast-core" />
            </span>
          )}
        </div>
      ))}

      <button
        className="page-button"
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={togglePage}
      >
        DON'T CLICK
      </button>
    </>
  )
}
