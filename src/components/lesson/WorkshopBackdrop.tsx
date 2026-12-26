// The interactive canvases are separate from the scenery, including in AR.
export function WorkshopBackdrop() {
  return (
    <div className="workshop" aria-hidden="true">
      <div className="workshop-light" />
      <span className="park-spark" />
      <span className="park-spark" />
    </div>
  );
}
