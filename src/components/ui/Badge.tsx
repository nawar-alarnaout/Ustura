import { cn } from "@/lib/cn";

type BadgeVariant = "default" | "amber" | "green" | "gray";

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-foreground/10 text-foreground",
  amber: "bg-accent/15 text-accent",
  green: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  gray: "bg-foreground/10 text-muted",
};

export function Badge({
  variant = "default",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}
