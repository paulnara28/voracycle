export default function MStripeDivider() {
  return (
    <div className="h-[4px] w-full flex" id="m-stripe-divider">
      <div className="h-full w-1/3 bg-[#2e7d32]" />
      <div className="h-full w-1/3 bg-[#388e3c]" />
      <div className="h-full w-1/3 bg-[#e22718]" />
    </div>
  );
}
