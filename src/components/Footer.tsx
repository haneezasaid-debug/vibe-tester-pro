import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0a0e19] border-t border-[#434656]/30 mt-auto py-6">
      <div className="flex flex-col md:flex-row justify-between items-center px-4 md:px-6 max-w-[1440px] mx-auto gap-4">
        <div className="font-mono text-xs text-[#8d90a2]">
          © 2024 TradingView, Inc.
        </div>
        <nav className="flex flex-wrap gap-4 md:gap-6 text-xs text-[#c3c5d8]">
          <a href="#" className="hover:text-white underline underline-offset-4 transition-colors">
            About
          </a>
          <a href="#" className="hover:text-white underline underline-offset-4 transition-colors">
            Features
          </a>
          <a href="#" className="hover:text-white underline underline-offset-4 transition-colors">
            Pricing
          </a>
          <a href="#" className="hover:text-white underline underline-offset-4 transition-colors">
            Help Center
          </a>
          <a href="#" className="hover:text-white underline underline-offset-4 transition-colors">
            Terms of Use
          </a>
        </nav>
      </div>
    </footer>
  );
};
