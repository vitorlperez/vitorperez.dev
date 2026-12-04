"use client";

import { Component, type ReactNode } from "react";

type Props = {
  /** Renderizado no erro (réplica + mensagem + "Tentar de novo"). */
  renderError: () => ReactNode;
  children: ReactNode;
};
type State = { failed: boolean };

/**
 * Captura a falha do chunk da demo (ChunkLoadError: offline, deploy novo, bloqueio) ANTES do
 * boundary genérico do LazyDemo, para mostrar a versão estática rica em vez de uma linha.
 * O retry é feito pelo pai, que troca a `key` (remonta) e cria um import() novo.
 */
export class ArquivioBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.renderError() : this.props.children;
  }
}
