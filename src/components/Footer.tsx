import MStripeDivider from "./MStripeDivider";

interface FooterProps {
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
  onContactSupport?: () => void;
}

export default function Footer({ onOpenPrivacy, onOpenTerms, onContactSupport }: FooterProps) {
  return (
    <footer className="bg-[#fafafa] border-t border-[#e2e2e2] font-sans" id="footer">
      <MStripeDivider />
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Col 1 */}
          <div className="flex flex-col space-y-4">
            <div className="flex items-center space-x-2">
              <div className="flex space-x-[2px] h-4">
                <div className="w-[2px] h-3.5 bg-[#2e7d32] transform -skew-x-12" />
                <div className="w-[2px] h-3.5 bg-[#388e3c] transform -skew-x-12" />
                <div className="w-[2px] h-3.5 bg-[#e22718] transform -skew-x-12" />
              </div>
              <span className="font-display font-bold text-lg text-[#1a1a1a]">VORACYCLE</span>
            </div>
            <p className="text-xs text-[#555555] font-light leading-relaxed">
              Manajemen pangan ramah lingkungan di Indonesia. Kelola stok makanan di kulkas dengan mudah guna mengurangi pembuangan bahan masakan.
            </p>
          </div>

          {/* Col 2 */}
          <div className="flex flex-col space-y-3">
            <span className="text-xs font-display font-semibold tracking-[1px] text-[#1a1a1a]">FITUR UTAMA</span>
            <ul className="text-xs text-[#555555] space-y-2 font-light">
              <li className="hover:text-[#2e7d32] transition-colors cursor-pointer" onClick={onOpenPrivacy}>Kebijakan Privasi</li>
              <li className="hover:text-[#2e7d32] transition-colors cursor-pointer" onClick={onOpenTerms}>Syarat & Ketentuan</li>
              <li className="hover:text-[#2e7d32] transition-colors cursor-pointer">Lacak Hari Kedaluwarsa</li>
            </ul>
          </div>

          {/* Col 3 */}
          <div className="flex flex-col space-y-3">
            <span className="text-xs font-display font-semibold tracking-[1px] text-[#1a1a1a]">HUBUNGI KAMI</span>
            <p className="text-xs text-[#555555] font-light leading-relaxed">
              Ada pertanyaan atau butuh bantuan dalam menggunakan aplikasi VoraCycle? Hubungi tim support kami melalui Live Chat Bantuan di dalam platform.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  if (onContactSupport) {
                    onContactSupport();
                  }
                }}
                className="inline-block bg-[#2e7d32] border border-transparent hover:bg-[#2e7d32]/95 transition-colors text-[11px] font-display font-bold px-4 py-2.5 uppercase tracking-[1px] text-[#fbf5dd] cursor-pointer"
              >
                HUBUNGI ADMIN PLATFORM
              </button>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-[#e2e2e2] flex flex-col md:flex-row items-center justify-between text-[11px] text-[#7e7e7e]">
          <span>
            © 2026 VORACYCLE - GERAKAN CEGAH SAMPAH PANGAN. ALL RIGHTS RESERVED.
          </span>
          <div className="flex space-x-6 mt-4 md:mt-0 select-none">
            <span className="hover:text-[#2e7d32] cursor-pointer transition-colors font-mono font-medium" onClick={onOpenPrivacy}>KEBIJAKAN PRIVASI</span>
            <span className="hover:text-[#2e7d32] cursor-pointer transition-colors font-mono font-medium" onClick={onOpenTerms}>SYARAT & KETENTUAN</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
