import GreenLoopLogo from "../../assets/GreenLoop-Banner.png";

export const Loading = () => {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-black/40 z-50">

      <div className="relative flex items-center justify-center">

        {/* Spinning green border */}
        <div className="w-20 h-20 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>

        {/* Logo (NOT spinning) */}
        <img
          src={GreenLoopLogo}
          className="absolute w-16 h-16 object-contain rounded-full"
          alt="Feedlink logo"
        />

      </div>

      {/* Loading text */}
      <p className="mt-1 text-sm tracking-wide text-white font-semibold loading-dots">
        Please wait
      </p>

    </div>
  )
};
