import React from "react";
import { Diamond } from "lucide-react";
import { ThemeProvider } from "@mui/material/styles";
import { coastal, coastalTheme } from "../../theme/coastalStone";
import CoastalIllustration from "./CoastalIllustration";

interface AuthLayoutProps {
  children: React.ReactNode;
  /** Override the large headline on the left branding panel. */
  headline?: string;
  /** Override the tagline below the headline. */
  tagline?: string;
  /** Choose the coastal artwork shown below the branding copy. */
  illustration?: "coast" | "crystal";
}

/**
 * Full-page two-column auth shell. Left side has branded content and an
 * illustration; right side renders the passed form panel.
 */
const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  headline = "Welcome back",
  tagline = "Sign in. Another rune. Another stone.",
  illustration = "coast",
}) => (
  <ThemeProvider theme={coastalTheme}>
    <div
      className="auth-page"
      style={{
        ...Object.fromEntries(Object.entries(coastal.colors).map(([name, value]) => [`--auth-${name}`, value])),
        "--primary-color": coastal.colors.focus,
        "--auth-heading-font": coastal.fonts.heading,
        "--auth-ui-font": coastal.fonts.ui,
        "--auth-panel-radius": coastal.radius.panel,
        "--auth-control-radius": coastal.radius.control,
        "--auth-small-radius": coastal.radius.small,
      } as React.CSSProperties}
    >
      <div className="auth-shell">
        {/* ── Left branding panel ─────────────────────────────────── */}
        <div className="auth-left">
          {/* Top-left wordmark */}
          <div className="auth-wordmark">
            <Diamond size={22} className="auth-brand-icon" />
            <span className="auth-wordmark-text">Runestone</span>
          </div>

          <div className="auth-left-content">
            {/* Brand badge */}
            <div className="auth-badge">
              <span className="auth-badge-icon">✦</span>
              <span>RUNESTONE</span>
            </div>

            <h1 className="auth-welcome">{headline}</h1>
            <p className="auth-tagline">{tagline}</p>

            <div className="auth-illustration">
              <CoastalIllustration variant={illustration} />
            </div>
          </div>
        </div>

        {/* ── Right form panel ────────────────────────────────────── */}
        <div className="auth-right">
          <div className="auth-card">{children}</div>
        </div>
      </div>
    </div>
  </ThemeProvider>
);

export default AuthLayout;
