/**
 * Carrega o SDK do Facebook uma vez e resolve quando FB estiver pronto.
 * @param {string} appId - VITE_FACEBOOK_APP_ID
 * @returns {Promise<typeof window.FB>}
 */
export function loadFacebookSDK(appId) {
  if (typeof window === 'undefined' || !appId) {
    return Promise.reject(new Error('App ID do Facebook não configurado (VITE_FACEBOOK_APP_ID)'));
  }
  if (window.FB) {
    return Promise.resolve(window.FB);
  }
  return new Promise((resolve, reject) => {
    let settled = false;
    const done = (fn) => {
      if (settled) return;
      settled = true;
      fn();
    };
    const timeoutId = setTimeout(() => {
      done(() =>
        reject(
          new Error(
            'Facebook demorou para responder. Verifique: 1) conexão com a internet, 2) bloqueador de anúncios (desative para este site), 3) em developers.facebook.com o domínio (ex.: localhost) e a URI https://localhost:5173 nas configurações do Facebook Login.'
          )
        )
      );
    }, 15000);

    window.fbAsyncInit = () => {
      clearTimeout(timeoutId);
      try {
        window.FB.init({
          appId,
          cookie: true,
          xfbml: true,
          version: 'v18.0',
        });
        done(() => resolve(window.FB));
      } catch (e) {
        done(() => reject(e && e.message ? new Error(e.message) : new Error('Erro ao inicializar o Facebook')));
      }
    };
    const script = document.createElement('script');
    script.async = true;
    script.defer = true;
    script.crossOrigin = 'anonymous';
    script.src = 'https://connect.facebook.net/pt_BR/sdk.js';
    script.onload = () => {
      // fbAsyncInit é chamado pelo próprio script; se não for chamado em 15s, o timeout rejeita
    };
    script.onerror = () => {
      clearTimeout(timeoutId);
      done(() =>
        reject(
          new Error(
            'Não foi possível carregar o script do Facebook. Verifique a conexão ou desative bloqueador de anúncios para este site.'
          )
        )
      );
    };
    document.head.appendChild(script);
  });
}
