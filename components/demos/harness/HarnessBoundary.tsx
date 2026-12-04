"use client";

import { Component, type ReactNode } from "react";

type Props = { renderError: () => ReactNode; children: ReactNode };
type State = { failed: boolean };

/**
 * Captura a falha do chunk (offline, deploy novo) antes do boundary genérico do LazyDemo, para
 * mostrar a réplica + aviso + "Tentar de novo". O pai troca a `key` para remontar.
 */
export class HarnessBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.renderError() : this.props.children;
  }
}
