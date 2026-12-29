import type { ReactNode } from "react";

/** A condensed headline with its handwritten word. Read together they make one sentence. */
export const Title = ({
  as: Tag = "h2",
  id,
  script,
  children,
  size = "lg",
  under,
  className = "",
}: {
  as?: "h1" | "h2" | "h3";
  id?: string;
  script?: string;
  children: ReactNode;
  size?: "lg" | "md";
  /** Colour behind the headline, so the handwriting keeps a clean edge. */
  under?: string;
  className?: string;
}) => (
  <Tag id={id} data-title className={`display ${size === "lg" ? "display-lg" : "display-md"} ${className}`} style={under ? ({ "--under": under } as React.CSSProperties) : undefined}>
    {script && <span data-script className="script">{script} </span>}
    <span data-words key={String(children)} className="block text-balance">{children}</span>
  </Tag>
);

/** Selection handles around the page's main action. */
export const Held = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <span data-held className={`held ${className}`}>
    {children}
    {["-left-1.5 -top-1.5", "-right-1.5 -top-1.5", "-bottom-1.5 -left-1.5", "-bottom-1.5 -right-1.5"].map((at) => (
      <i key={at} className={at} aria-hidden />
    ))}
  </span>
);

export const Window = ({
  name,
  action,
  children,
  className = "",
  body = "",
}: {
  name: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  body?: string;
}) => (
  <div className={`window flex flex-col ${className}`}>
    <div className="window-bar">
      <span className="flex gap-1.5" aria-hidden>
        {["#ff6b5e", "#ffc53d", "#58c96b"].map((c) => (
          <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />
        ))}
      </span>
      <span className="ml-2 min-w-0 truncate">{name}</span>
      {action && <span className="ml-auto">{action}</span>}
    </div>
    <div className={`flex-1 ${body}`}>{children}</div>
  </div>
);

export const FolderShape = ({ color, className = "" }: { color: string; className?: string }) => (
  <svg viewBox="0 0 120 92" className={className} aria-hidden>
    <path d="M4 14Q4 4 14 4H44Q50 4 53 9L58 17H106Q116 17 116 27V78Q116 88 106 88H14Q4 88 4 78Z" fill={color} />
    <path d="M4 14Q4 4 14 4H44Q50 4 53 9L58 17H106Q116 17 116 27V78Q116 88 106 88H14Q4 88 4 78Z" fill="#15171f" opacity={0.16} />
    <rect x={14} y={12} width={92} height={40} rx={4} fill="#fff" />
    <path d="M4 38Q4 28 14 28H106Q116 28 116 38V78Q116 88 106 88H14Q4 88 4 78Z" fill={color} />
  </svg>
);
