const base =
  "inline-flex items-center justify-center gap-2 border transition active:scale-[0.98] disabled:opacity-60 motion-reduce:transform-none";

const sizes = {
  small: "shrink-0 rounded-lg px-3 py-1.5 text-sm",
  normal: "rounded-xl px-4 py-2.5",
  large: "w-full rounded-xl px-5 py-3 text-lg",
};

const variants = {
  primary:
    "border-transparent bg-primary font-medium shadow-md shadow-black/20 hover:bg-primary-hover",
  secondary: "border-line bg-button hover:bg-border",
  danger: "border-transparent bg-red-700 font-medium hover:bg-red-600",
  // Opent alleen een bevestiging, dus mag minder opvallen
  quietDanger:
    "border-transparent text-red-300 hover:bg-red-400/10 hover:text-red-200",
};

// Eén plek voor hoe knoppen eruitzien
export const buttonClass = (variant = "secondary", size = "normal") =>
  `${base} ${sizes[size]} ${variants[variant]}`;
