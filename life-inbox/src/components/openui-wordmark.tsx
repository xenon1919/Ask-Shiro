type OpenUIWordmarkProps = { mode: "light" | "dark" };

// "Shiro" wordmark, text-based so it works without new image assets.
export function OpenUIWordmark({ mode: _mode }: OpenUIWordmarkProps) {
  return (
    <div
      className="openui-agent-sidebar-header__agent-name"
      style={{ fontWeight: 700, fontSize: 18, letterSpacing: "-0.01em" }}
    >
      Ask Shiro
    </div>
  );
}
