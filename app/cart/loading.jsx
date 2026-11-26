export default function Loading() {
  return (
    <main className="d-flex align-items-center justify-content-center">
      <div className="loading-indicator" role="status" aria-live="polite">
        <div>
          <div className="position-relative">
            <div className="spinner" />
            <div className="delivery-loader">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img draggable="false" src="/imgs/delivery-loading.png" width="35" alt="" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}