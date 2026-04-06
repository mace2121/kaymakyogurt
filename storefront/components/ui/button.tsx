import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "secondary" | "outline" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
};

const variantStyles = {
  default:
    "bg-foreground text-background hover:bg-foreground/90 border border-foreground shadow-sm",
  secondary:
    "bg-card text-foreground hover:bg-accent/60 border border-border shadow-sm",
  outline: "border border-border bg-background hover:bg-accent/50 text-foreground",
  ghost: "border border-transparent bg-transparent hover:bg-accent/50 text-muted-foreground",
};

const sizeStyles = {
  default: "h-10 px-4 py-2",
  sm: "h-9 rounded-xl px-3",
  lg: "h-11 rounded-xl px-5",
  icon: "h-10 w-10",
};

export function buttonStyles({
  className,
  variant = "default",
  size = "default",
}: {
  className?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
}) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
    variantStyles[variant],
    sizeStyles[size],
    className,
  );
}

export function Button({
  className,
  variant = "default",
  size = "default",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      className={buttonStyles({ className, variant, size })}
      type={type}
      {...props}
    />
  );
}
