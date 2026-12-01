"use client";

import React from "react";

/**
 * Error boundary isolating the WebGL Earth Canvas so failures gracefully
 * degrade to the CSS Earth horizon fallback without disrupting the homepage.
 */
export class EarthErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (typeof console !== "undefined") {
      console.warn("[EarthHero] 3D WebGL scene fell back to CSS horizon:", error?.message || error);
    }
    if (typeof this.props.onError === "function") {
      this.props.onError(error);
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}
