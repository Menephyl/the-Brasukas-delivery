import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log do erro em desenvolvimento
    if (process.env.NODE_ENV === 'development') {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    // Aqui você poderia enviar para Sentry, LogRocket, etc
    if (typeof window !== 'undefined' && window.Sentry) {
      window.Sentry.captureException(error, { contexts: { react: errorInfo } });
    }

    this.setState({
      error,
      errorInfo,
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center p-4">
          <div className="max-w-md w-full">
            {/* Card de Erro */}
            <div className="bg-[#161616] border border-red-500/30 rounded-xl p-8 space-y-6">
              {/* Icon */}
              <div className="flex justify-center">
                <div className="bg-red-500/20 p-4 rounded-full">
                  <AlertTriangle className="w-8 h-8 text-red-400" />
                </div>
              </div>

              {/* Título */}
              <div className="text-center space-y-2">
                <h1 className="text-2xl font-bold text-white">
                  Oops! Algo deu errado
                </h1>
                <p className="text-sm text-gray-400">
                  Desculpe, ocorreu um erro inesperado. Tente novamente.
                </p>
              </div>

              {/* Detalhes do erro (apenas em desenvolvimento) */}
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <div className="bg-[#0c0c0c] border border-red-500/20 rounded-lg p-4 max-h-32 overflow-y-auto">
                  <p className="text-xs text-red-300 font-mono whitespace-pre-wrap">
                    {this.state.error.toString()}
                  </p>
                </div>
              )}

              {/* Botões */}
              <div className="space-y-3 pt-2">
                <button
                  onClick={this.handleReset}
                  className="w-full bg-brand hover:bg-brand/90 text-white font-bold py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Tentar Novamente
                </button>

                <button
                  onClick={() => window.location.href = '/'}
                  className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-3 px-4 rounded-lg transition-all"
                >
                  Voltar para Home
                </button>
              </div>

              {/* Informação de suporte */}
              <p className="text-xs text-gray-500 text-center">
                Se o problema persistir, entre em contato com o suporte.
              </p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
