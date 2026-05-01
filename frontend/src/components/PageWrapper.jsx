import React from 'react';

const defaultBg = "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1920&q=80";

const PageWrapper = ({ children, bgImage = defaultBg, overlayColor = "bg-gradient-to-b from-slate-950/70 via-slate-950/40 to-slate-950/70" }) => {
  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col">
      {/* Fixed Background Image */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat transition-all duration-700"
        style={{ backgroundImage: `url(${bgImage})` }}
      />
      
      {/* Gradient Overlay for Readability */}
      <div className={`fixed inset-0 z-0 ${overlayColor} transition-all duration-700`} />
      
      {/* Content */}
      <div className="relative z-10 flex-grow flex flex-col pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {children}
      </div>
    </div>
  );
};

export default PageWrapper;
