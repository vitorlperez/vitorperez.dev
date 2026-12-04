"use client";

import { Component, type ReactNode } from "react";

type Props = { message: string; children: ReactNode };
type State = { failed: boolean };

/** Captura falha de carregamento do chunk da demo (offline, deploy novo) e mostra aviso. */
export class DemoErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <p role="alert" className="text-sm text-papel-300">
          {this.props.message}
        </p>
      );
    }
    return this.props.children;
  }
}
