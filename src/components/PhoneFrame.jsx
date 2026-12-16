// A phone drawn around whatever is put inside it. Every measurement is a share of the phone's own
// width (cqw), so it keeps its shape at any size. `bar` and `foot` are the colours at the top and
// bottom of the screen, carried into the status bar and the home bar.
export default function PhoneFrame({ bar = '#f5f2ea', foot = '#ffffff', className = '', children }) {
  return (
    <span className={`block shrink-0 [container-type:inline-size] ${className}`}>
      <span className="relative block rounded-[14cqw] bg-[#0b0b0c] p-[2.6cqw] shadow-[0_12cqw_22cqw_-12cqw_rgba(15,23,42,0.5),inset_0_0_0_0.6cqw_#3f3f46]">
        <span aria-hidden="true" className="absolute -right-[0.9cqw] top-[46cqw] h-[20cqw] w-[1cqw] rounded-r-full bg-[#27272a]" />
        <span aria-hidden="true" className="absolute -left-[0.9cqw] top-[38cqw] h-[12cqw] w-[1cqw] rounded-l-full bg-[#27272a]" />
        <span aria-hidden="true" className="absolute -left-[0.9cqw] top-[54cqw] h-[12cqw] w-[1cqw] rounded-l-full bg-[#27272a]" />
        <span data-phone-screen="" className="relative block overflow-hidden rounded-[11.4cqw]" style={{ '--bar': bar, '--foot': foot, backgroundColor: 'var(--bar)' }}>
          <span aria-hidden="true" className="flex h-[10.5cqw] items-center justify-center">
            <span className="h-[5.4cqw] w-[24cqw] rounded-full bg-[#0b0b0c]" />
          </span>
          {children}
          <span aria-hidden="true" className="flex h-[5cqw] items-center justify-center" style={{ backgroundColor: 'var(--foot)' }}>
            <span className="h-[1.1cqw] w-[32cqw] rounded-full bg-black/70" />
          </span>
        </span>
      </span>
    </span>
  );
}
