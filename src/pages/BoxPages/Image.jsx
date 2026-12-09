
import PageLayout from './PageLayout'
import './Image.css'

export default function Image({
  onBack,
  jumpLeft,
  randomImage,
  moveJumpButton
}) {
  return (
    <PageLayout onBack={onBack}>
      <div className="water-bottle-game">

        {/* CLICK ME BUTTON */}
        <button
          className="jump-button"
          type="button"
          style={{ left: `${jumpLeft}px` }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={moveJumpButton}
        >
          Click Me
        </button>

        {/* DOG PULLING IMAGE */}
        {randomImage && (
          <div
            key={randomImage.id}
            className={`drag-scene ${randomImage.direction}`}
          >

            {/* IMAGE */}
            <img
              className="dragged-image"
              src={randomImage.src}
              alt="Picture being pulled by dog"
            />

            {/* CHAIN */}
            <div className="drag-chain">
              {Array.from({ length: 8 }).map((_, index) => (
                <span key={index} className="chain-link" />
              ))}
            </div>

            {/* ANIMATED DOG */}
            <div className="dog-animation">
              <img
                src="/dog-walk.gif"
                className="drag-dog"
                alt="Dog walking"
              />
            </div>

          </div>
        )}

      </div>
    </PageLayout>
  )
}
