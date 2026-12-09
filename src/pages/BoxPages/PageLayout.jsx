
export default function PageLayout({
  title,
  onBack,
  children,
  showContent = true
}) {
  // COMMON BACK BUTTON HANDLER
  const handleBackClick = (event) => {
    event.stopPropagation()

    if (typeof onBack === 'function') {
      onBack(event)
    }
  }

  return (
    <section className="individual-box-page">

      {/* PAGE TITLE */}
      {title && <h1>{title}</h1>}

      {/* PAGE CONTENT */}
      {showContent && (
        <div className="box-page-content">
          {children || (
            <p>Welcome to {title} page!</p>
          )}
        </div>
      )}

      {/* COMMON ORANGE BACK BUTTON */}
      <button
        className="page-button"
        type="button"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={handleBackClick}
      >
        BACK
      </button>

    </section>
  )
}
